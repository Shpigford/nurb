//! The computer's side of every phone: who may connect, and what happens to each frame.
//! The socket to the relay is `relay.rs`; this has none, so the tests can be the phone.

use std::collections::{HashMap, HashSet, VecDeque};
use std::future::Future;
use std::io::Write;
use std::path::Path;
use std::pin::Pin;
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::{SystemTime, UNIX_EPOCH};

use serde::Serialize;
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use tokio::sync::{mpsc, watch, Notify};

use super::book::{b64, code_find, code_secret, hex, new_code, unb64, Book, Identity, Phone, Vault};
use super::channel::{Channel, Greeting, Heard, Key, Say, CHUNK};
use super::chat::{self, Watching, Who};
use super::ops::{self, reply, trouble, Id, Op, Sent, Size, Trouble, Went};
use super::things::{self, Things};
use crate::turns::{Activity, Message, News, Project};

pub type Later<T> = Pin<Box<dyn Future<Output = T> + Send>>;

/// The app around this: its name, its engine, and the screen that shows the phones.
pub trait Desk: Send + Sync {
    fn name(&self) -> String;
    fn version(&self) -> String;
    /// One read of the local engine.
    fn read(&self, path: String) -> Later<Result<Vec<u8>, Trouble>>;
    /// One write to the local engine.
    fn post(&self, path: String, body: Value) -> Later<Result<Value, Trouble>>;
    /// Takes back a part's public link.
    fn unlink(&self, part: &str) -> Later<Result<(), Trouble>>;
    /// The part's 3MF, the same file this computer's own window saves.
    fn export(&self, part: &str, values: Value) -> Later<Result<Vec<u8>, Trouble>>;
    /// Puts a file where downloads go, and opens it in this app.
    fn open(&self, name: String, file: Vec<u8>, app: String) -> Later<Result<(), Trouble>>;
    /// The conversation of a project, which this computer's own window shares.
    fn project(&self, id: &str) -> Arc<Project>;
    /// The projects with a turn running.
    fn working(&self) -> Vec<Activity>;
    /// Who answers a new part.
    fn default_agent(&self) -> String;
    fn show(&self, state: State);
    /// The first phone was paired.
    fn first_phone(&self) {}
    /// For a paired computer: one request to the engine, as this computer's own.
    fn http(&self, _method: String, _path: String, _headers: Vec<(String, String)>, _body: Vec<u8>) -> Later<Result<Answer, Trouble>> {
        Box::pin(async { Err(trouble("engine", "nurb on your computer did not answer.")) })
    }
    /// For a paired computer: what the engine says on its change bus, until it stops.
    fn listen(&self, _heard: mpsc::Sender<Option<String>>) -> Later<()> {
        Box::pin(async {})
    }
}

/// The engine's answer to one request through the tunnel.
pub struct Answer {
    pub status: u16,
    pub headers: Vec<(String, String)>,
    pub body: Vec<u8>,
}

/// How long a code works. The relay keeps the same time.
pub const CODE_MS: u64 = 5 * 60 * 1000;
const PHONES: usize = 5;
const GREETING_MS: u64 = 8_000;
const SESSION_MS: u64 = 24 * 60 * 60 * 1000;
/// Requests one phone may have running. The app asks for eight pieces at a time.
const BUSY: usize = 24;
/// A photo the phone already made smaller.
const PHOTO: usize = 10 << 20;
/// A 3D scan the phone made, as a binary STL. The phone's own reconstruction is far smaller.
const SCAN: usize = 40 << 20;
/// A file chosen on the phone (Markdown spec, PDF, SVG, mesh, etc.).
const FILE: usize = 40 << 20;
/// Scans a message may carry: one object at a time.
const SCANS: usize = 1;
/// Files a message may carry.
const FILES: usize = 5;
/// What a message may carry, which is also as many as the agent looks at.
const PHOTOS: usize = 3;
/// Messages in line behind one turn.
const WAITING: usize = 20;
/// Uploads on their way or waiting for their message, for every phone together.
const UPLOADS: usize = 16;
const TEXT: usize = 20_000;
/// Shapes and pictures kept while a phone reads them piece by piece.
const BLOBS: usize = 16;
/// The most one request through the tunnel may carry to the engine: a big mesh to import.
const BODY: usize = 256 << 20;
/// Alerts kept for a relay that is out of reach.
const ALERTS: usize = 20;
/// A phone in front says hello every 20 seconds. One quiet for longer is not looking,
/// whatever its socket says.
const LOOKING_MS: u64 = 30_000;

/// A binary STL whose triangle count matches its length, the only kind the phone makes.
fn is_stl(bytes: &[u8]) -> bool {
    let Some(count) = bytes.get(80..84) else { return false };
    let count = u32::from_le_bytes([count[0], count[1], count[2], count[3]]) as usize;
    count > 0 && bytes.len() == 84 + 50 * count
}

/// Puts a scan where the turn can attach it. Named for what it is, so the agent and the
/// project call the object "scan" until somebody says otherwise.
fn write_scan(bytes: &[u8]) -> Result<std::path::PathBuf, String> {
    let dir = std::env::temp_dir().join(format!(
        "nurb-scan-{}-{}",
        std::process::id(),
        uuid::Uuid::new_v4().simple()
    ));
    std::fs::create_dir_all(&dir).map_err(|e| format!("could not save the scan: {e}"))?;
    let path = dir.join("scan.stl");
    std::fs::write(&path, bytes).map_err(|e| format!("could not save the scan: {e}"))?;
    Ok(path)
}

/// Puts an attached file from a phone in its own temp directory under its sanitized name, so
/// the turn runner and agent read it with its real extension without collisions.
fn write_attached_file(name: &str, bytes: &[u8]) -> Result<std::path::PathBuf, String> {
    let dir = std::env::temp_dir().join(format!(
        "nurb-file-{}-{}",
        std::process::id(),
        uuid::Uuid::new_v4().simple()
    ));
    std::fs::create_dir_all(&dir).map_err(|e| format!("could not save {name}: {e}"))?;
    let path = dir.join(name);
    std::fs::write(&path, bytes).map_err(|e| format!("could not save {name}: {e}"))?;
    Ok(path)
}

pub fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_millis() as u64
}

/// A code on screen, waiting for one phone.
struct Offer {
    code: String,
    /// This computer's public key, for a device that finds it by the code.
    key: String,
    secret: Key,
    join: String,
    expires: u64,
    /// The relay has it, so a phone that scans it now is let in.
    ready: bool,
    link: String,
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Link {
    Off,
    Connecting,
    Online,
    /// The relay could not be reached. Trying again on its own.
    Waiting,
    /// Another copy of nurb is using this computer's identity.
    Replaced,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct State {
    pub computer: String,
    pub link: Link,
    pub phones: Vec<Shown>,
    pub code: Option<Code>,
    /// The code was used by this phone, so the screen can say so.
    pub joined: Option<String>,
    /// What somebody made that sends messages, and which phones said yes to it.
    pub things: Vec<things::Shown>,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Shown {
    pub id: String,
    pub name: String,
    pub paired_at: u64,
    pub last_seen: u64,
    pub connected: bool,
    pub computer: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Code {
    /// Six letters to type on a device that cannot scan the squares.
    pub code: String,
    /// What the squares say. Never shown, but the end-to-end checks scan it this way.
    pub link: String,
    /// The QR code, a row of 0s and 1s for each line of squares.
    pub rows: Vec<String>,
    pub expires_at: u64,
    pub ready: bool,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum UploadKind {
    Photo,
    Scan,
    File,
}

/// A photo, scan, or file arriving in pieces.
struct Upload {
    phone: String,
    id: Id,
    kind: UploadKind,
    name: Option<String>,
    size: usize,
    sha256: String,
    bytes: Vec<u8>,
}

/// Something to tell a phone that is not looking.
#[derive(Clone)]
struct Alert {
    phone: String,
    chat: String,
    kind: &'static str,
    about: String,
}

impl Alert {
    /// Whether a screen shows what this is about: a conversation, or `only` one part's of it.
    fn on(&self, chat: &str, only: Option<&str>) -> bool {
        self.chat == chat && only.is_none_or(|part| self.about == part)
    }
}

struct Inner {
    /// Who wants to know how a conversation's turn ends: whoever wrote to it, or looked at
    /// it while it ran.
    waiting: HashSet<(String, String)>,
    alerts: VecDeque<Alert>,
    /// Where somebody is in the steps of a part now, for the phones to hear.
    places: VecDeque<Value>,
    /// The kinds of app the relay can alert, as it last said.
    reaches: Vec<String>,
    uploads: VecDeque<Upload>,
    book: Book,
    identity: Option<Identity>,
    offer: Option<Offer>,
    link: Link,
    joined: Option<String>,
    online: HashSet<String>,
    blobs: VecDeque<(String, Arc<Vec<u8>>)>,
    /// How many changes phones have been told of since the app started.
    seq: u64,
}

pub struct Phones {
    desk: Arc<dyn Desk>,
    pub things: Things,
    vault: Vault,
    /// New every launch, so a phone knows when the count of events began again.
    epoch: String,
    inner: Mutex<Inner>,
    /// Counts changes to who may connect. The socket sends the relay a new list on each.
    lists: watch::Sender<u64>,
    /// Rings when a turn starts or ends, which no engine event says.
    stirred: Notify,
    /// Rings when there is an alert to send.
    alerted: Notify,
    /// Rings when somebody went to another step.
    placed: Notify,
}

fn label(label: &str, secret: &Key) -> Key {
    Sha256::new().chain_update(label).chain_update(secret).finalize().into()
}

/// Takes the same time whatever differs.
pub(super) fn same(a: &[u8], b: &[u8]) -> bool {
    a.len() == b.len() && a.iter().zip(b).fold(0, |found, (a, b)| found | (a ^ b)) == 0
}

/// What a phone calls itself, fit to put on screen.
fn tidy(name: &str) -> String {
    let name: String = name.chars().filter(|c| !c.is_control()).take(40).collect();
    let name = name.trim();
    if name.is_empty() { "Phone".into() } else { name.into() }
}

impl Phones {
    pub fn new(desk: Arc<dyn Desk>, vault: Vault, dir: &Path) -> Arc<Self> {
        Arc::new(Self {
            desk,
            things: Things::load(dir),
            vault,
            epoch: uuid::Uuid::new_v4().simple().to_string(),
            inner: Mutex::new(Inner {
                book: Book::load(dir),
                identity: None,
                offer: None,
                link: Link::Off,
                joined: None,
                online: HashSet::new(),
                uploads: VecDeque::new(),
                blobs: VecDeque::new(),
                waiting: HashSet::new(),
                alerts: VecDeque::new(),
                places: VecDeque::new(),
                reaches: Vec::new(),
                seq: 0,
            }),
            lists: watch::channel(0).0,
            stirred: Notify::new(),
            alerted: Notify::new(),
            placed: Notify::new(),
        })
    }

    pub fn stir(&self) {
        self.stirred.notify_one();
    }

    pub async fn stirred(&self) {
        self.stirred.notified().await;
    }

    pub async fn alerted(&self) {
        self.alerted.notified().await;
    }

    /// Somebody went to another step of putting a part together, here or on a phone.
    pub fn place(&self, part: &Value, place: &Value) {
        let mut inner = self.inner();
        // Only the last word about a part counts, also when the relay was out of reach for a while.
        inner.places.retain(|said| said["part"] != *part);
        inner.places.push_back(json!({ "ev": "place", "part": part, "place": place }));
        drop(inner);
        self.placed.notify_one();
    }

    pub async fn placed(&self) {
        self.placed.notified().await;
    }

    /// What the relay said it can alert. Android has a field of its own there, because an
    /// older nurb would offer it to the phone and then refuse its token.
    pub fn reaches(&self, said: &Value) {
        let mut kinds: Vec<String> = serde_json::from_value(said["push"].clone()).unwrap_or_default();
        if said["android"] == true {
            kinds.push("android".into());
        }
        self.inner().reaches = kinds;
    }

    /// It was looking when it was said, so there is nothing to tell it.
    fn looked(&self, phone: &str, chat: &str, only: Option<&str>) {
        self.inner().alerts.retain(|alert| alert.phone != phone || !alert.on(chat, only));
    }

    /// This phone will want to know how it ends.
    fn await_end(&self, phone: &str, chat: &str) {
        self.inner().waiting.insert((phone.into(), chat.into()));
    }

    /// A turn ended, or cannot go on. Says so to the phones that wait for it, and the
    /// socket decides which of them are looking already.
    pub async fn news(&self, chat: &str, news: News) {
        let waiting: Vec<String> = {
            let mut inner = self.inner();
            let here = inner.waiting.iter().filter(|(_, of)| of == chat).map(|(phone, _)| phone.clone()).collect();
            if news != News::Asked {
                inner.waiting.retain(|(_, of)| of != chat);
            }
            here
        };
        if waiting.is_empty() || news == News::Stopped {
            return;
        }
        let (kind, about) = match news {
            News::Asked | News::Stopped => {
                let at = self.desk.project(chat).now().0.chat_id;
                ("question", at.unwrap_or_else(|| chat.to_string()))
            }
            News::Failed { ref since, ref part } | News::Done { ref since, ref part } => {
                // Waits behind a build, so what it says about the part is true.
                let read = self.desk.read(format!("/api/projects/{chat}")).await.ok();
                let read: Value = read.and_then(|read| serde_json::from_slice(&read).ok()).unwrap_or_default();
                let (kind, about) = ops::ended(&read, chat, since, part.as_deref());
                (if matches!(news, News::Failed { .. }) { "failed" } else { kind }, about)
            }
        };
        {
            let mut inner = self.inner();
            for phone in waiting {
                inner.alerts.push_back(Alert { phone, chat: chat.into(), kind, about: about.clone() });
            }
            while inner.alerts.len() > ALERTS {
                inner.alerts.pop_front();
            }
        }
        self.alerted.notify_one();
    }

    pub fn print_ended(&self, finished: bool) {
        let kind = if finished { "print_finished" } else { "print_stopped" };
        let about = uuid::Uuid::new_v4().to_string();
        let mut inner = self.inner();
        let Inner { book, alerts, .. } = &mut *inner;
        for phone in &book.phones {
            if !phone.computer && phone.alerts.is_some() {
                alerts.push_back(Alert { phone: phone.id.clone(), chat: String::new(), kind, about: about.clone() });
            }
        }
        while alerts.len() > ALERTS {
            alerts.pop_front();
        }
        self.alerted.notify_one();
    }

    /// Apple or Google no longer knows this phone by that name.
    fn unreachable(&self, id: &str, token: &str) {
        let mut inner = self.inner();
        let Some(phone) = inner.book.phones.iter_mut().find(|phone| phone.id == id) else { return };
        if phone.alerts.as_ref().is_some_and(|alerts| alerts.token == token) {
            phone.alerts = None;
            if let Err(error) = inner.book.save() {
                let _ = writeln!(std::io::stderr(), "[phones] {error}");
            }
        }
    }

    fn set_alerts(&self, id: &str, token: Option<String>, env: String) -> Result<Value, Trouble> {
        let alerts = match token {
            Some(token) => Some(ops::alerts(token, env).ok_or_else(|| trouble("bad_request", "Alerts can't be sent to that phone."))?),
            None => None,
        };
        let mut inner = self.inner();
        if let Some(phone) = inner.book.phones.iter_mut().find(|phone| phone.id == id).filter(|phone| phone.alerts != alerts) {
            phone.alerts = alerts;
            inner.book.save().map_err(|error| Trouble { code: "not_saved", message: error })?;
        }
        Ok(json!({}))
    }

    pub fn paired(&self) -> bool {
        !self.inner().book.phones.is_empty()
    }

    fn inner(&self) -> MutexGuard<'_, Inner> {
        self.inner.lock().unwrap()
    }

    pub fn lists(&self) -> watch::Receiver<u64> {
        self.lists.subscribe()
    }

    /// Who may connect changed: the relay hears it, then the screen.
    fn relist(&self) {
        self.lists.send_modify(|n| *n += 1);
        self.show();
    }

    fn show(&self) {
        self.desk.show(self.state());
    }

    pub fn state(&self) -> State {
        let inner = self.inner();
        let named = |id: &str| inner.book.phones.iter().find(|phone| phone.id == id).map(|phone| phone.name.clone());
        State {
            things: self.things.shown(named),
            computer: self.desk.name(),
            link: inner.link,
            joined: inner.joined.clone(),
            phones: inner
                .book
                .phones
                .iter()
                .map(|phone| Shown {
                    id: phone.id.clone(),
                    name: phone.name.clone(),
                    paired_at: phone.paired_at,
                    last_seen: phone.last_seen,
                    connected: inner.online.contains(&phone.id),
                    computer: phone.computer,
                })
                .collect(),
            code: inner.offer.as_ref().map(|offer| Code {
                code: offer.code.clone(),
                link: offer.link.clone(),
                rows: squares(&offer.link),
                expires_at: offer.expires,
                ready: offer.ready,
            }),
        }
    }

    pub fn set_link(&self, link: Link) {
        {
            let mut inner = self.inner();
            if inner.link == link {
                return;
            }
            inner.link = link;
            if link != Link::Online {
                inner.online.clear();
                if let Some(offer) = &mut inner.offer {
                    offer.ready = false;
                }
            }
        }
        self.show();
    }

    /// Read once and kept: the Keychain may ask the person, and should ask only once.
    pub fn identity(&self) -> Result<Identity, String> {
        let mut inner = self.inner();
        if inner.identity.is_none() {
            inner.identity = Some(self.vault.identity()?);
        }
        Ok(inner.identity.clone().expect("just filled"))
    }

    /// Whether there is anyone to be connected for.
    pub fn wanted(&self) -> bool {
        let inner = self.inner();
        !inner.book.phones.is_empty() || inner.offer.is_some() || inner.book.owed || self.things.owed()
    }

    /// The relay has the list as it is now, so it knows of every removal.
    pub fn settled(&self) {
        let mut inner = self.inner();
        if std::mem::take(&mut inner.book.owed) {
            if let Err(error) = inner.book.save() {
                let _ = writeln!(std::io::stderr(), "[phones] {error}");
            }
        }
    }

    /// Puts a new code up. The one before it stops working.
    pub fn offer(&self, at: u64) -> Result<(), String> {
        let identity = self.identity()?;
        let code = new_code()?;
        let secret = code_secret(&code);
        {
            let mut inner = self.inner();
            if inner.book.phones.len() >= PHONES {
                return Err("Five phones are connected, which is the most. Remove one to add another.".into());
            }
            inner.joined = None;
            inner.offer = Some(Offer {
                key: b64(&identity.public),
                code,
                secret,
                join: hex(&Sha256::digest(b64(&label("nurb-join-1", &secret)))),
                expires: at + CODE_MS,
                ready: false,
                link: format!(
                    "https://nurb.app/pair#1.{}.{}.{}",
                    b64(&identity.room()),
                    b64(&identity.public),
                    b64(&secret)
                ),
            });
        }
        self.relist();
        Ok(())
    }

    pub fn withdraw(&self) {
        let (offered, joined) = {
            let mut inner = self.inner();
            (inner.offer.take().is_some(), inner.joined.take().is_some())
        };
        if offered {
            self.relist();
        } else if joined {
            self.show();
        }
    }

    pub fn expire(&self, at: u64) {
        if self.inner().offer.as_ref().is_some_and(|offer| offer.expires <= at) {
            self.withdraw();
        }
    }

    /// Puts something up for the phones to be asked about. Its id, and the list its board's program needs.
    pub fn thing_offer(&self, offer: things::Offer) -> Result<(String, String), String> {
        let made = self.things.offer(offer)?;
        self.show();
        Ok(made)
    }

    /// A new key for a thing's board. Worth trying the relay again for at once.
    pub async fn thing_key(&self, id: &str) -> Result<things::Given, String> {
        let room = hex(&self.identity()?.room());
        let offline = self.inner().link != Link::Online;
        if offline {
            self.relist();
        }
        self.things.key(id, room, things::PATIENCE).await
    }

    /// Takes a thing off. The relay hears it now, or as soon as it can, also with no phone left.
    pub fn thing_off(&self, id: &str) -> Result<(), String> {
        let saved = self.things.off(id);
        self.relist();
        self.stir();
        saved
    }

    /// The relay answered about the things.
    pub fn answered(&self, said: &Value, at: u64) {
        if self.things.answered(said, at) {
            self.stir();
            self.show();
        }
    }

    /// Forgets a phone. Its next frame is already refused when this returns; the relay
    /// then closes its connection and turns it away.
    pub fn remove(&self, id: &str) -> Result<(), String> {
        let saved = {
            let mut inner = self.inner();
            inner.book.phones.retain(|phone| phone.id != id);
            inner.book.owed = true;
            // It may be the one the page still says has just connected.
            inner.joined = None;
            inner.online.remove(id);
            inner.uploads.retain(|upload| upload.phone != id);
            inner.waiting.retain(|(phone, _)| phone != id);
            inner.alerts.retain(|alert| alert.phone != id);
            self.things.forget(id);
            inner.book.save()
        };
        self.relist();
        saved
    }

    /// The whole list, every time: a phone removed while this computer was offline is
    /// then gone from the relay on the next connect. Also the offer it carries.
    pub fn allowed(&self, at: u64) -> (String, Option<String>) {
        let inner = self.inner();
        let mut allow: Vec<Value> =
            inner.book.phones.iter().map(|phone| json!({ "join": phone.join, "ttl": null })).collect();
        let offer = inner.offer.as_ref().filter(|offer| offer.expires > at);
        if let Some(offer) = offer {
            let ttl = (offer.expires - at).div_ceil(1000);
            allow.push(json!({ "join": offer.join, "ttl": ttl, "find": code_find(&offer.code), "key": offer.key }));
        }
        (json!({ "t": "phones", "allow": allow }).to_string(), offer.map(|offer| offer.join.clone()))
    }

    /// The relay took a list that carried this offer, so its code can be shown.
    pub fn ready(&self, join: &str) {
        if let Some(offer) = self.inner().offer.as_mut().filter(|offer| offer.join == join) {
            offer.ready = true;
        }
        self.show();
    }

    fn computer(&self, id: &str) -> bool {
        self.inner().book.phones.iter().any(|phone| phone.id == id && phone.computer)
    }

    fn known(&self, key: &Key) -> Option<String> {
        let key = b64(key);
        self.inner().book.phones.iter().find(|phone| phone.key == key).map(|phone| phone.id.clone())
    }

    fn seen(&self, id: &str, online: bool) {
        {
            let mut inner = self.inner();
            let Some(phone) = inner.book.phones.iter_mut().find(|phone| phone.id == id) else { return };
            phone.last_seen = now();
            if let Err(error) = inner.book.save() {
                let _ = writeln!(std::io::stderr(), "[phones] {error}");
            }
            if online { inner.online.insert(id.into()) } else { inner.online.remove(id) };
        }
        self.show();
    }

    /// The one thing an unknown phone may do, once, while its code is up.
    fn pair(&self, key: &Key, proof: &str, name: &str, computer: bool, at: u64) -> Result<(String, Value), Trouble> {
        let used = || trouble("code_used", "That code no longer works. Make a new one on your computer.");
        let id = uuid::Uuid::new_v4().simple().to_string();
        let first = {
            let mut inner = self.inner();
            let right = inner.offer.as_ref().is_some_and(|offer| {
                offer.expires > at && same(&unb64(proof).unwrap_or_default(), &label("nurb-pair-1", &offer.secret))
            });
            let Some(offer) = inner.offer.take_if(|_| right) else { return Err(used()) };
            inner.book.phones.push(Phone {
                id: id.clone(),
                name: tidy(name),
                key: b64(key),
                join: offer.join,
                paired_at: at,
                last_seen: at,
                alerts: None,
                computer,
            });
            if let Err(error) = inner.book.save() {
                inner.book.phones.pop();
                return Err(Trouble { code: "not_saved", message: error });
            }
            inner.joined = Some(tidy(name));
            inner.book.phones.len() == 1
        };
        if first {
            self.desk.first_phone();
        }
        self.relist();
        Ok((id, json!({ "name": self.desk.name(), "computer": computer })))
    }

    fn working(&self) -> Value {
        self.desk
            .working()
            .iter()
            .filter(|at| at.project_id != crate::turns::LIBRARY)
            .map(|at| {
                // Which part it is about, when that is known: an assembly for all of its pieces.
                let part = at.chat_id.as_ref().filter(|id| **id != at.project_id);
                json!({ "chat": at.project_id, "agent": chat::agent(&at.agent)["label"], "part": part })
            })
            .collect()
    }

    fn who(&self) -> Who {
        Who { computer: self.desk.name(), agent: self.desk.default_agent() }
    }

    /// Makes room for a photo, scan, or file, and says how much of it is already here.
    fn begin(&self, phone: &str, id: Id, size: usize, sha256: String, kind: UploadKind, name: Option<String>) -> Result<Value, Trouble> {
        let name = match kind {
            UploadKind::Photo => {
                if !(1..=PHOTO).contains(&size) {
                    return Err(trouble("photo_size", "That photo is too big. Try a smaller one."));
                }
                None
            }
            UploadKind::Scan => {
                if !(84..=SCAN).contains(&size) {
                    return Err(trouble("scan_size", "That scan is too big to send. Scan a smaller area around the object."));
                }
                None
            }
            UploadKind::File => {
                let clean = ops::safe_file_name(name.as_deref().unwrap_or(""))?;
                if size == 0 {
                    return Err(trouble("file_size", "That file is empty."));
                }
                if size > FILE {
                    return Err(trouble("file_size", "That file is too big to send. Try one under 40 MB."));
                }
                Some(clean)
            }
        };
        let mut inner = self.inner();
        let known = |upload: &Upload| upload.phone == phone && upload.id == id;
        if let Some(upload) = inner.uploads.iter().find(|upload| {
            known(upload) && upload.kind == kind && upload.name == name && upload.size == size && upload.sha256 == sha256
        }) {
            return Ok(json!({ "offset": upload.bytes.len() }));
        }
        inner.uploads.retain(|upload| !known(upload));
        if inner.uploads.len() >= UPLOADS {
            inner.uploads.pop_front();
        }
        inner.uploads.push_back(Upload { phone: phone.into(), id, kind, name, size, sha256, bytes: Vec::new() });
        Ok(json!({ "offset": 0 }))
    }

    /// The next piece of a photo, scan, or file. The last one is checked before it counts as here.
    fn put(&self, phone: &str, id: &Id, offset: usize, piece: &[u8], kind: UploadKind) -> Result<Value, Trouble> {
        // The codes are fixed words, so each kind has its own.
        let ([gone, order, bad], what) = match kind {
            UploadKind::Photo => (["photo_gone", "photo_offset", "photo_bad"], "photo"),
            UploadKind::Scan => (["scan_gone", "scan_offset", "scan_bad"], "scan"),
            UploadKind::File => (["file_gone", "file_offset", "file_bad"], "file"),
        };
        let mut inner = self.inner();
        let at = inner.uploads.iter().position(|upload| upload.phone == phone && upload.id == *id && upload.kind == kind);
        let Some(at) = at else { return Err(trouble(gone, &format!("That {what} has to be sent again."))) };
        let upload = &mut inner.uploads[at];
        if offset != upload.bytes.len() || piece.is_empty() || offset + piece.len() > upload.size {
            return Err(trouble(order, &format!("That {what} did not arrive in order.")));
        }
        upload.bytes.extend_from_slice(piece);
        let had = upload.bytes.len();
        let shaped = match kind {
            UploadKind::Photo => upload.bytes.starts_with(&[0xff, 0xd8, 0xff]),
            UploadKind::Scan => is_stl(&upload.bytes),
            UploadKind::File => true,
        };
        if had == upload.size && (hex(&Sha256::digest(&upload.bytes)) != upload.sha256 || !shaped) {
            inner.uploads.remove(at);
            return Err(trouble(bad, &format!("That {what} did not arrive whole.")));
        }
        Ok(json!({ "offset": had }))
    }

    /// Nothing goes to an agent its sender did not agree to.
    fn agreed(&self, project: &Project, chat_id: Option<&str>, agent: &str) -> Result<(), Trouble> {
        let answering = project.agent_for(chat_id).unwrap_or_else(|| self.desk.default_agent());
        if answering == agent {
            return Ok(());
        }
        let label = chat::agent(&answering)["label"].as_str().unwrap_or_default().to_string();
        Err(trouble("agent_changed", &format!("{label} answers here now.")))
    }

    // iOS sends the part name and Android sends its id. The desktop resumes
    // the same session either way, including the shared chat of an assembly.
    async fn part_chat(&self, project: &Id, part: Option<&str>) -> Result<(Option<String>, Option<String>), Trouble> {
        let Some(part) = part else { return Ok((None, None)) };
        let library = self.json("/api/parts?view=cards".into()).await?;
        let mut members = library["parts"].as_array().into_iter().flatten().filter(|p| p["project_id"] == project.as_str());
        let gone = || trouble("gone", "That part is no longer in this project.");
        let row = members.clone().find(|p| p["id"] == part).or_else(|| members.clone().find(|p| p["name"] == part)).ok_or_else(gone)?;
        if row["folder"] != true {
            return Ok((None, None));
        }
        let owner = match row["assembly"].as_str() {
            Some(name) => members.find(|p| p["name"] == name).ok_or_else(gone)?,
            None => row,
        };
        Ok((Some(owner["id"].as_str().ok_or_else(gone)?.into()), Some(row["name"].as_str().ok_or_else(gone)?.into())))
    }

    /// Where a message goes: the conversation it belongs to, and the part that is on the screen.
    /// A part whose first message still waits for its turn is not in the library yet. The project's
    /// own id in the place of a part is the project's own conversation.
    async fn goes_to(&self, project: &Project, id: &Id, part: Option<&str>) -> Result<(Option<String>, Option<String>), Trouble> {
        if part == Some(id.as_str()) {
            return Ok((part.map(str::to_owned), None));
        }
        let found = self.part_chat(id, part).await;
        match part {
            Some(part) if found.is_err() && project.starts(part) => Ok((Some(part.into()), None)),
            _ => found,
        }
    }

    /// A new part goes only in a project that is there, and not in one whose code nobody trusted.
    async fn new_part_in(&self, project: &Id, part: &str) -> Result<String, Trouble> {
        let part = Id::try_from(part.to_string()).map_err(|_| trouble("bad_request", "That part can't be made."))?;
        let read = self.library().await?;
        let here = |row: &&Value| row["project_id"] == project.as_str() && row["folder"] == true;
        if !read["parts"].as_array().into_iter().flatten().any(|row| here(&row)) {
            return Err(trouble("gone", "That project is no longer on your computer."));
        }
        if read["projects"].as_array().into_iter().flatten().any(|row| row["id"] == project.as_str() && row["needs_approval"] == true) {
            return Err(trouble("trust", "Somebody else made this project. Open it in nurb on your computer and press Trust and build first."));
        }
        Ok(part.as_str().into())
    }

    /// Records a size. `say` is what goes to the agent, when this was the last one missing.
    async fn size(&self, phone: &str, size: Size) -> Result<Value, Trouble> {
        let project = self.desk.project(size.chat.as_str());
        let (chat_id, on_stage) = self.goes_to(&project, &size.chat, size.part.as_deref()).await?;
        self.agreed(&project, chat_id.as_deref(), &size.agent)?;
        let answer = json!({ "size": size.size, "unit": size.unit, "how": size.how, "guess": size.size.is_none() && !size.skip, "skip": size.skip });
        let message = Message {
            id: size.msg.as_str().into(),
            text: String::new(),
            files: Vec::new(),
            agent: size.agent,
            new_part: false,
            chat_id,
            whole_project: on_stage.is_some(),
            on_stage,
            from: Some(phone.into()),
        };
        self.await_end(phone, size.chat.as_str());
        let said = project.answer_size(size.ask.as_str(), answer, message).await;
        said.map(|say| json!({ "say": say })).map_err(|said| trouble("size", &said))
    }

    /// Hands a message to the conversation, the way this computer's own window would.
    /// Saying it again is safe: the message's id is the transcript row's.
    async fn send(&self, phone: &str, sent: Sent) -> Result<Value, Trouble> {
        let project = self.desk.project(sent.chat.as_str());
        if project.knows(sent.msg.as_str()) {
            return Ok(json!({}));
        }
        if project.waiting() >= WAITING {
            return Err(trouble("busy", "Too many messages are waiting here already."));
        }
        if sent.text.len() > TEXT
            || sent.photos.len() > PHOTOS
            || sent.scans.len() > SCANS
            || sent.files.len() > FILES
            || (sent.text.trim().is_empty() && sent.photos.is_empty() && sent.scans.is_empty() && sent.files.is_empty())
        {
            return Err(trouble("bad_request", "That message can't be sent as it is. Make it shorter."));
        }
        // A phone names the part it starts only when that goes in a project.
        let new_part = sent.new && sent.part.is_some();
        let (chat_id, on_stage) = match sent.part.as_deref() {
            Some(part) if new_part => (Some(self.new_part_in(&sent.chat, part).await?), None),
            part => self.goes_to(&project, &sent.chat, part).await?,
        };
        self.agreed(&project, chat_id.as_deref(), &sent.agent)?;
        let photos: Option<Vec<Vec<u8>>> = {
            let inner = self.inner();
            let whole = |id: &Id| {
                inner.uploads.iter().find(|u| u.phone == phone && u.id == *id && u.kind == UploadKind::Photo && u.bytes.len() == u.size)
            };
            sent.photos.iter().map(|id| whole(id).map(|upload| upload.bytes.clone())).collect()
        };
        let photos = photos.ok_or_else(|| trouble("photo_gone", "The photos have to be sent again."))?;
        let scans: Option<Vec<Vec<u8>>> = {
            let inner = self.inner();
            let whole = |id: &Id| {
                inner.uploads.iter().find(|u| u.phone == phone && u.id == *id && u.kind == UploadKind::Scan && u.bytes.len() == u.size)
            };
            sent.scans.iter().map(|id| whole(id).map(|upload| upload.bytes.clone())).collect()
        };
        let scans = scans.ok_or_else(|| trouble("scan_gone", "The scan has to be sent again."))?;
        let attached: Option<Vec<(String, Vec<u8>)>> = {
            let inner = self.inner();
            let whole = |id: &Id| {
                inner.uploads.iter().find(|u| u.phone == phone && u.id == *id && u.kind == UploadKind::File && u.bytes.len() == u.size)
            };
            sent.files
                .iter()
                .map(|id| whole(id).and_then(|upload| upload.name.clone().map(|name| (name, upload.bytes.clone()))))
                .collect()
        };
        let attached = attached.ok_or_else(|| trouble("file_gone", "The files have to be sent again."))?;
        if sent.new && !new_part {
            self.desk.post("/api/projects".into(), json!({ "id": sent.chat.as_str(), "folder": false })).await?;
        }
        let mut files = Vec::new();
        for photo in &photos {
            let path = crate::write_pasted_image(Some("image/jpeg"), photo).map_err(|error| trouble("photo_bad", &error))?;
            files.push(path.to_string_lossy().into_owned());
        }
        for scan in &scans {
            let path = write_scan(scan).map_err(|error| trouble("scan_bad", &error))?;
            files.push(path.to_string_lossy().into_owned());
        }
        for (name, bytes) in &attached {
            let path = write_attached_file(name, bytes).map_err(|error| trouble("file_bad", &error))?;
            files.push(path.to_string_lossy().into_owned());
        }
        self.await_end(phone, sent.chat.as_str());
        project.send(Message {
            id: sent.msg.as_str().into(),
            text: sent.text,
            files,
            agent: sent.agent,
            new_part,
            // The same as the computer's own window sends it, with or without a part on the stage.
            whole_project: chat_id.is_some(),
            chat_id,
            on_stage,
            from: Some(phone.into()),
        });
        self.inner().uploads.retain(|upload| {
            upload.phone != phone
                || !(sent.photos.contains(&upload.id) || sent.scans.contains(&upload.id) || sent.files.contains(&upload.id))
        });
        Ok(json!({}))
    }

    async fn library(&self) -> Result<Value, Trouble> {
        self.json(ops::library_path()).await
    }

    async fn blob(&self, name: String) -> Result<Arc<Vec<u8>>, Trouble> {
        if let Some((_, kept)) = self.inner().blobs.iter().find(|(kept, _)| *kept == name) {
            return Ok(kept.clone());
        }
        let path = ops::blob_path(&name).ok_or_else(|| trouble("gone", "That version of the part is no longer on your computer."))?;
        let bytes = Arc::new(self.desk.read(path).await?);
        self.keep(name, bytes.clone());
        Ok(bytes)
    }

    /// Keeps a blob while a phone reads it piece by piece.
    fn keep(&self, name: String, bytes: Arc<Vec<u8>>) {
        let mut inner = self.inner();
        if inner.blobs.len() >= BLOBS {
            inner.blobs.pop_front();
        }
        inner.blobs.push_back((name, bytes));
    }

    async fn json(&self, path: String) -> Result<Value, Trouble> {
        let read = self.desk.read(path).await?;
        serde_json::from_slice(&read).map_err(|_| trouble("engine", "nurb on your computer gave an answer it could not read."))
    }

    /// The slicer this part's printer opens in. A Prusa's is not a Bambu's.
    async fn slicer(&self, project: &str) -> Option<(String, String)> {
        let read = self.json(format!("/api/projects/{project}")).await.ok()?;
        let printer = read["printer"]["name"].as_str().filter(|name| name.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-'));
        let path = printer.map_or("/api/printers".into(), |name| format!("/api/printers?printer={name}"));
        ops::slicer(&self.json(path).await.ok()?)
    }

    /// The part as it was last built, as a file to print, and what to call it.
    async fn export(&self, part: &Id) -> Result<(String, Vec<u8>, Value), Trouble> {
        let library = self.library().await?;
        let row = ops::row(&library, part.as_str())?.clone();
        let file = self.desk.export(part.as_str(), ops::kept(&row)?).await?;
        Ok((format!("{}.3mf", row["file_name"].as_str().or(row["name"].as_str()).unwrap_or("part")), file, row))
    }

    async fn open_part(&self, part: &Id) -> Result<Value, Trouble> {
        let (name, file, row) = self.export(part).await?;
        let found = self.slicer(row["project_id"].as_str().unwrap_or_default()).await;
        let (app, label) = found.ok_or_else(|| trouble("no_slicer", "There is no slicer on your computer to open this in."))?;
        self.desk.open(name, file, app).await?;
        Ok(json!({ "app": label }))
    }

    async fn file(&self, part: &Id) -> Result<Value, Trouble> {
        let (name, file, _) = self.export(part).await?;
        let blob = format!("file.{}", uuid::Uuid::new_v4().simple());
        self.keep(blob.clone(), Arc::new(file));
        Ok(json!({ "blob": blob, "name": name }))
    }

    async fn review(&self, part: &Id) -> Result<Value, Trouble> {
        let library = self.library().await?;
        let values = ops::kept(ops::row(&library, part.as_str())?)?;
        let path = format!("/api/parts/{}/share/review", part.as_str());
        let review = self.desk.post(path, json!({ "values": values, "offer_fixed": true })).await?;
        Ok(ops::link_review(&review))
    }

    async fn link(&self, part: &Id, digest: Option<String>) -> Result<Value, Trouble> {
        let library = self.library().await?;
        let values = ops::kept(ops::row(&library, part.as_str())?)?;
        let mut body = json!({ "values": values });
        if let Some(digest) = digest {
            body["digest"] = json!(digest);
        }
        let said = self.desk.post(format!("/api/parts/{}/share", part.as_str()), body).await?;
        Ok(json!({ "url": said["share"]["url"] }))
    }

    async fn steps(&self, part: &Id) -> Result<Value, Trouble> {
        let library = self.library().await?;
        let values = ops::kept(ops::row(&library, part.as_str())?)?;
        let read = self.desk.post(format!("/api/parts/{}/steps/phone", part.as_str()), json!({ "values": values })).await?;
        Ok(ops::steps(read, part.as_str()))
    }

    async fn place_of(&self, part: &Id, to: Went) -> Result<Value, Trouble> {
        let path = format!("/api/parts/{}/place", part.as_str());
        if to.step.is_empty() {
            return self.json(path).await;
        }
        self.desk.post(path, json!(to)).await
    }

    async fn detail(&self, part: &str) -> Result<Value, Trouble> {
        let mut library = self.library().await?;
        if let Some((path, values)) = ops::cut_plan(&library, part) {
            // Without a plan the panels go without a size.
            if let Ok(laid) = self.desk.post(path, values).await {
                ops::sized(&mut library, part, &laid);
            }
        }
        let mut said = ops::part(&library, part)?;
        let project = said["project"]["id"].as_str().unwrap_or_default().to_string();
        said["slicer"] = json!(self.slicer(&project).await.map(|(_, label)| label));
        Ok(said)
    }

    /// Answers one request from a paired phone.
    async fn run(&self, id: u32, phone: &str, op: Op) -> Say {
        let seq = self.inner().seq;
        let chat = |id: &Id| self.desk.project(id.as_str());
        let said = match op {
            Op::Hello { proto, epoch, after } if proto >= ops::PROTO => Ok(json!({
                "proto": ops::PROTO,
                "min": ops::PROTO,
                "app": self.desk.version(),
                "name": self.desk.name(),
                "epoch": self.epoch,
                "seq": seq,
                // Nothing is kept to replay yet, so a phone that missed any event reads again.
                "reset": epoch != self.epoch || after != seq,
                "ops": ops::OPS.iter().filter(|op| match **op {
                    "http" | "ws.open" => self.computer(phone),
                    // Only where the relay passes such messages on.
                    "things.list" | "things.answer" => self.things.on(),
                    _ => true,
                }).collect::<Vec<_>>(),
                // The ways a size can be measured that this engine takes, so a newer phone
                // offers only those.
                "how": ["calipers", "ruler", "camera", "lookup"],
                "alerts": self.inner().reaches,
                "agent": chat::agent(&self.desk.default_agent()),
                "working": self.working(),
            })),
            Op::Hello { .. } => Err(trouble("too_old", "Update nurb on this phone to connect.")),
            Op::Printers {} => self.json("/api/printers".into()).await.map(|read| ops::printers(&read)),
            Op::Library {} => self.library().await.map(|read| ops::library(&read)),
            Op::Part { part } => self.detail(&part).await,
            Op::Blob { blob, offset } => match self.blob(blob).await {
                Ok(bytes) => return ops::chunk(id, &bytes, offset),
                Err(error) => Err(error),
            },
            Op::History { chat: id, after, sent, part } => {
                let project = chat(&id);
                // Asked before the read, so one that is stored meanwhile is in the rows.
                let lost: Vec<&str> = sent.iter().map(Id::as_str).filter(|id| !project.has(id)).collect();
                match self.desk.read(format!("/api/projects/{}", id.as_str())).await {
                    Ok(read) => serde_json::from_slice(&read)
                        .map(|read| chat::history(&read, after, &lost, part.as_deref()))
                        .map_err(|_| trouble("engine", "nurb on your computer gave an answer it could not read.")),
                    // The part is gone, and what was never stored with it.
                    Err(error) if error.code == "gone" => Ok(chat::history(&json!({}), after, &lost, part.as_deref())),
                    Err(error) => Err(error),
                }
            }
            Op::Send(sent) => self.send(phone, sent).await,
            Op::Size(size) => self.size(phone, size).await,
            Op::Stop { chat: id } => {
                chat(&id).stop();
                Ok(json!({}))
            }
            Op::Answer { chat: id, question, option } => {
                chat(&id).answer(question, option).map(|()| json!({})).map_err(|said| trouble("answered", &said))
            }
            // Only what this phone wrote. The rest belongs to whoever wrote it.
            Op::Unsend { chat: id, msg } => Ok(json!({ "taken": chat(&id).take_back(msg.as_str(), phone) })),
            Op::Retry { chat: id } => {
                chat(&id).signed_in();
                Ok(json!({}))
            }
            Op::Begin { photo, size, sha256 } => self.begin(phone, photo, size, sha256, UploadKind::Photo, None),
            Op::ScanBegin { scan, size, sha256 } => self.begin(phone, scan, size, sha256, UploadKind::Scan, None),
            Op::FileBegin { file, name, size, sha256 } => self.begin(phone, file, size, sha256, UploadKind::File, Some(name)),
            Op::Alerts { token, env } => self.set_alerts(phone, token, env),
            Op::Things {} => Ok(self.things.list()),
            Op::AnswerThing { thing, list, yes } => {
                self.things.answer(phone, &thing, &list, yes);
                self.show();
                Ok(json!({}))
            }
            Op::OpenPart { part } => self.open_part(&part).await,
            Op::File { part } => self.file(&part).await,
            Op::Review { part } => self.review(&part).await,
            Op::Link { part, digest } => self.link(&part, digest).await,
            Op::Steps { part } => self.steps(&part).await,
            Op::Place { part, to } => self.place_of(&part, to).await,
            Op::Unlink { part } => self.desk.unlink(part.as_str()).await.map(|()| json!({})),
            // Answered where they arrive, in order.
            Op::Open { .. } | Op::Close {} | Op::Put { .. } | Op::ScanPut { .. } | Op::FilePut { .. } => {
                Err(trouble("bad_request", "That can't be asked like this."))
            }
            Op::Pair { .. } | Op::Unpair {} => Err(trouble("bad_request", "This phone is already connected.")),
            Op::Http { .. } | Op::WsOpen {} => Err(trouble("bad_request", "That can't be asked like this.")),
        };
        reply(id, said)
    }
}

/// The code as squares. Medium correction, so a smudge on the screen still scans.
fn squares(link: &str) -> Vec<String> {
    let Ok(code) = qrcode::QrCode::new(link) else { return Vec::new() };
    code.to_colors()
        .chunks(code.width())
        .map(|row| row.iter().map(|square| square.select('1', '0')).collect())
        .collect()
}

enum Conn {
    Greeting { greeting: Greeting, since: u64 },
    Open(Box<Open>),
}

struct Open {
    channel: Channel,
    key: Key,
    /// The paired phone, or none while it may only pair.
    phone: Option<String>,
    since: u64,
    /// When it last said anything.
    heard: u64,
    busy: usize,
    /// It said hello, so it wants to hear what changes.
    listening: bool,
    /// The conversation on its screen.
    watching: Option<Watching>,
    /// Requests whose piece of a photo, scan, or file is the next thing to come.
    pieces: HashMap<u32, (Id, usize, UploadKind)>,
    /// Another computer, which may use the engine itself.
    computer: bool,
    /// Bodies of its requests to the engine, arriving ahead of them.
    bodies: HashMap<u32, Vec<u8>>,
    /// Passing the engine's change bus on to it.
    ws: Option<tokio::task::AbortHandle>,
}

/// Something to say to a phone, and whether it answers one of its requests.
pub struct Out {
    pub conn: u32,
    pub say: Say,
    pub answers: bool,
}

/// What to put on the socket.
#[derive(Debug, PartialEq)]
pub enum Put {
    Frame(u32, Vec<u8>),
    Drop(u32),
    /// Something for the relay itself, like an alert to hand to Apple.
    Push(String),
}

/// Every phone on one connection to the relay.
pub struct Line {
    phones: Arc<Phones>,
    identity: Identity,
    conns: HashMap<u32, Conn>,
    answers: mpsc::UnboundedSender<Out>,
    /// Alerts the relay has not answered for, and where they went.
    pushed: HashMap<u32, (Alert, String)>,
    pushes: u32,
    pub print_alerts: Option<bool>,
    pub android: Option<bool>,
}

impl Drop for Line {
    fn drop(&mut self) {
        for conn in self.conns.keys().copied().collect::<Vec<_>>() {
            self.gone(conn);
        }
        // A socket that died may have taken these with it. One that did arrive is replaced
        // by its copy on the phone.
        let unsure: Vec<Alert> = self.pushed.drain().map(|(_, (alert, _))| alert).collect();
        if !unsure.is_empty() {
            self.phones.inner().alerts.extend(unsure);
            self.phones.alerted.notify_one();
        }
    }
}

impl Line {
    pub fn new(phones: Arc<Phones>, identity: Identity, answers: mpsc::UnboundedSender<Out>) -> Self {
        Self { phones, identity, conns: HashMap::new(), answers, pushed: HashMap::new(), pushes: 0, print_alerts: None, android: None }
    }

    /// Sends the alerts that are waiting, except to a phone that shows that conversation. One
    /// that seems to may have lost its network, so its alert is kept until it says something
    /// or has been quiet too long.
    pub fn alerts(&mut self, at: u64) -> Vec<Put> {
        let waiting = std::mem::take(&mut self.phones.inner().alerts);
        let mut out = Vec::new();
        for alert in waiting {
            let to = self.phones.inner().book.phones.iter().find(|known| known.id == alert.phone).and_then(|phone| phone.alerts.clone());
            let Some(to) = to else { continue };
            // Older relays close the socket on a kind or a phone they don't know. Wait for this socket's greeting.
            let print = if alert.kind.starts_with("print_") { self.print_alerts } else { Some(true) };
            let android = if to.env == "android" { self.android } else { Some(true) };
            if print != Some(true) || android != Some(true) {
                if print.is_none() || android.is_none() {
                    self.phones.inner().alerts.push_back(alert);
                }
                continue;
            }
            let looking = self.conns.values().any(|conn| match conn {
                Conn::Open(open) => {
                    open.phone.as_ref() == Some(&alert.phone)
                        && open.watching.as_ref().is_some_and(|watching| alert.on(&watching.chat, watching.only.as_deref()))
                        && at.saturating_sub(open.heard) < LOOKING_MS
                }
                Conn::Greeting { .. } => false,
            });
            if looking {
                self.phones.inner().alerts.push_back(alert);
                continue;
            }
            self.pushes += 1;
            let push = json!({ "t": "push", "id": self.pushes, "token": to.token, "env": to.env, "kind": alert.kind, "ref": ops::alert_ref(&alert.about) });
            self.pushed.insert(self.pushes, (alert, to.token));
            out.push(Put::Push(push.to_string()));
        }
        out
    }

    /// What Apple or Google said about one.
    pub fn pushed(&mut self, id: u32, status: u64) {
        let Some((alert, token)) = self.pushed.remove(&id) else { return };
        if status == 410 {
            self.phones.unreachable(&alert.phone, &token);
        } else if status != 200 {
            let _ = writeln!(std::io::stderr(), "[phones] an alert was not sent ({status})");
        }
    }

    /// A phone stops looking at a conversation. If a turn is running there, it will want
    /// to know how that ends.
    fn look_away(phones: &Phones, open: &mut Open) {
        let (Some(watching), Some(phone)) = (open.watching.take(), &open.phone) else { return };
        if watching.project.busy() {
            phones.await_end(phone, &watching.chat);
        }
    }

    pub fn open(&mut self, conn: u32, at: u64) -> Result<(), String> {
        let greeting = Greeting::new(&self.identity.private, &self.identity.room())?;
        self.conns.insert(conn, Conn::Greeting { greeting, since: at });
        Ok(())
    }

    pub fn close(&mut self, conn: u32) {
        // It closed this itself, so it was there until now.
        if let Some(Conn::Open(open)) = self.conns.get(&conn) {
            if let (Some(phone), Some(watching)) = (&open.phone, &open.watching) {
                self.phones.looked(phone, &watching.chat, watching.only.as_deref());
            }
        }
        self.gone(conn);
    }

    fn gone(&mut self, conn: u32) {
        let Some(Conn::Open(mut open)) = self.conns.remove(&conn) else { return };
        if let Some(ws) = open.ws.take() {
            ws.abort();
        }
        Self::look_away(&self.phones, &mut open);
        let Some(phone) = open.phone else { return };
        // A phone that reconnected is still here, on its newer connection.
        let here = self.conns.values().any(|conn| matches!(conn, Conn::Open(open) if open.phone.as_ref() == Some(&phone) && open.listening));
        self.phones.seen(&phone, here);
    }

    fn drop_conn(&mut self, conn: u32, why: &str) -> Vec<Put> {
        let _ = writeln!(std::io::stderr(), "[phones] dropped a connection: {why}");
        self.close(conn);
        vec![Put::Drop(conn)]
    }

    /// One frame from a phone.
    pub fn frame(&mut self, conn: u32, frame: &[u8], at: u64) -> Vec<Put> {
        match self.conns.remove(&conn) {
            None => Vec::new(),
            Some(Conn::Greeting { greeting, .. }) => match greeting.answer(frame) {
                Err(error) => self.drop_conn(conn, &error),
                Ok((key, answer, channel)) => {
                    let phone = self.phones.known(&key);
                    if phone.is_none() && self.phones.inner().offer.is_none() {
                        return self.drop_conn(conn, "a phone nobody paired");
                    }
                    let computer = phone.as_deref().is_some_and(|phone| self.phones.computer(phone));
                    let open = Open {
                        channel,
                        key,
                        phone,
                        since: at,
                        heard: at,
                        busy: 0,
                        listening: false,
                        watching: None,
                        pieces: HashMap::new(),
                        computer,
                        bodies: HashMap::new(),
                        ws: None,
                    };
                    self.conns.insert(conn, Conn::Open(Box::new(open)));
                    vec![Put::Frame(conn, answer)]
                }
            },
            Some(Conn::Open(mut open)) => {
                let heard = open.channel.open(frame);
                open.heard = at;
                let (key, phone) = (open.key, open.phone.clone());
                if let (Ok(_), Some(phone), Some(watching)) = (&heard, &phone, &open.watching) {
                    self.phones.looked(phone, &watching.chat, watching.only.as_deref());
                }
                self.conns.insert(conn, Conn::Open(open));
                match heard {
                    Err(error) => self.drop_conn(conn, &error),
                    Ok(None) => Vec::new(),
                    // Checked on every request, not only at the greeting, so a phone
                    // removed a moment ago gets nothing more.
                    Ok(Some(_)) if phone.is_some() && self.phones.known(&key) != phone => {
                        self.drop_conn(conn, "a removed phone")
                    }
                    Ok(Some(Heard::Chunk { id, bytes })) => self.piece(conn, id, &bytes, phone),
                    Ok(Some(Heard::Json(request))) => match ops::parse(request) {
                        Err(error) => self.drop_conn(conn, &error),
                        Ok((id, op)) => self.request(conn, id, op, phone, &key, at),
                    },
                }
            }
        }
    }

    /// A piece of a photo, which follows the request that said where it goes.
    fn piece(&mut self, conn: u32, id: u32, bytes: &[u8], phone: Option<String>) -> Vec<Put> {
        let Some(Conn::Open(open)) = self.conns.get_mut(&conn) else { return Vec::new() };
        if open.computer && phone.is_some() && !open.pieces.contains_key(&id) {
            let body = open.bodies.entry(id).or_default();
            body.extend_from_slice(bytes);
            let carried: usize = open.bodies.values().map(Vec::len).sum();
            return if carried > BODY { self.drop_conn(conn, "a request too big for the engine") } else { Vec::new() };
        }
        let (Some((upload, offset, kind)), Some(phone)) = (open.pieces.remove(&id), phone) else {
            return self.drop_conn(conn, "a piece nobody asked to send");
        };
        self.say(conn, &reply(id, self.phones.put(&phone, &upload, offset, bytes, kind)))
    }

    fn request(&mut self, conn: u32, id: u32, op: Result<Op, Trouble>, phone: Option<String>, key: &Key, at: u64) -> Vec<Put> {
        let op = match (op, &phone) {
            (Ok(Op::Pair { proof, name, kind }), None) => {
                let computer = kind == "computer";
                let said = self.phones.pair(key, &proof, &name, computer, at);
                let Ok((phone, said)) = said else {
                    let mut out = self.say(conn, &reply(id, said.map(|(_, said)| said)));
                    out.extend(self.drop_conn(conn, "a pairing that did not match"));
                    return out;
                };
                if let Some(Conn::Open(open)) = self.conns.get_mut(&conn) {
                    open.phone = Some(phone);
                    open.computer = computer;
                }
                return self.say(conn, &reply(id, Ok(said)));
            }
            (_, None) => return self.drop_conn(conn, "a request before pairing"),
            (Ok(Op::Unpair {}), Some(phone)) => {
                let out = self.say(conn, &reply(id, Ok(json!({}))));
                if let Err(error) = self.phones.remove(phone) {
                    let _ = writeln!(std::io::stderr(), "[phones] {error}");
                }
                return out;
            }
            (Err(error), _) => return self.say(conn, &reply(id, Err(error))),
            (Ok(op), Some(_)) => op,
        };
        let phone = phone.expect("matched above");
        let Some(Conn::Open(open)) = self.conns.get_mut(&conn) else { return Vec::new() };
        let kind = match op {
            Op::ScanPut { .. } => UploadKind::Scan,
            Op::FilePut { .. } => UploadKind::File,
            _ => UploadKind::Photo,
        };
        match op {
            Op::Put { photo: upload, offset } | Op::ScanPut { scan: upload, offset } | Op::FilePut { file: upload, offset } => {
                open.pieces.insert(id, (upload, offset, kind));
                if open.pieces.len() > BUSY {
                    return self.drop_conn(conn, "too many pieces at once");
                }
                return Vec::new();
            }
            // Here rather than beside the others, so the first view of a conversation is
            // on the socket before anything that changes in it.
            Op::Open { chat, part, own } => {
                Self::look_away(&self.phones, open);
                // It is being looked at, so there is nothing to tell about it any more.
                let only = part.clone().filter(|_| own);
                self.phones.looked(&phone, chat.as_str(), only.as_deref());
                let project = self.phones.desk.project(chat.as_str());
                let (phones, of) = (self.phones.clone(), chat.clone());
                // The part's own conversation says which agent answers there. A phone that
                // names no part follows the one on the computer's screen.
                let part_chat: Later<Option<Option<String>>> = Box::pin(async move {
                    let part = part?;
                    match phones.part_chat(&of, Some(&part)).await {
                        Ok((chat_id, _)) => Some(chat_id),
                        // One the phone just asked for, whose message has not come or still waits.
                        Err(_) => own.then_some(Some(part)),
                    }
                });
                open.busy += 1;
                let who = self.phones.who();
                open.watching = Some(Watching::start(project, chat.as_str().into(), part_chat, only, phone, who, conn, id, self.answers.clone()));
                return Vec::new();
            }
            Op::Close {} => {
                Self::look_away(&self.phones, open);
                return self.say(conn, &reply(id, Ok(json!({}))));
            }
            Op::Http { .. } | Op::WsOpen {} if !open.computer => {
                return self.say(conn, &reply(id, Err(trouble("bad_request", "Only a computer can ask for that."))));
            }
            Op::WsOpen {} => {
                if let Some(ws) = open.ws.take() {
                    ws.abort();
                }
                open.ws = Some(Self::listen(&self.phones, conn, self.answers.clone()));
                return self.say(conn, &reply(id, Ok(json!({}))));
            }
            _ => {}
        }
        open.busy += 1;
        if open.busy > BUSY {
            return self.drop_conn(conn, "too many requests at once");
        }
        if matches!(op, Op::Hello { .. }) && !std::mem::replace(&mut open.listening, true) {
            self.phones.seen(&phone, true);
        }
        let (phones, answers) = (self.phones.clone(), self.answers.clone());
        if let Op::Http { method, path, headers, size } = op {
            let body = open.bodies.remove(&id).unwrap_or_default();
            if body.len() != size || !ops::method(&method) || !ops::engine_path(&path) {
                open.busy -= 1;
                return self.say(conn, &reply(id, Err(trouble("bad_request", "nurb on your computer could not read that request."))));
            }
            let headers = headers.into_iter().filter(|(name, _)| ops::asked(&name.to_ascii_lowercase())).collect();
            tokio::spawn(async move {
                let say = match phones.desk.http(method, path, headers, body).await {
                    Ok(answer) => {
                        // The body first, in pieces, so the answer that follows says it is all here.
                        for piece in answer.body.chunks(CHUNK) {
                            let _ = answers.send(Out { conn, say: Say::Chunk { id, bytes: piece.to_vec() }, answers: false });
                        }
                        reply(id, Ok(json!({ "status": answer.status, "headers": answer.headers, "size": answer.body.len() })))
                    }
                    Err(error) => reply(id, Err(error)),
                };
                let _ = answers.send(Out { conn, say, answers: true });
            });
            return Vec::new();
        }
        tokio::spawn(async move {
            let say = phones.run(id, &phone, op).await;
            let _ = answers.send(Out { conn, say, answers: true });
        });
        Vec::new()
    }

    /// Passes the engine's change bus on to a computer until it closes, then says so,
    /// so the other computer's pages read everything again when it comes back.
    fn listen(phones: &Arc<Phones>, conn: u32, answers: mpsc::UnboundedSender<Out>) -> tokio::task::AbortHandle {
        let (heard, mut said) = mpsc::channel(64);
        let listening = phones.desk.listen(heard);
        tokio::spawn(async move {
            let forward = async {
                while let Some(data) = said.recv().await {
                    let event = Say::Json(match data { Some(data) => json!({ "ev": "ws", "data": data }), None => json!({ "ev": "ws.ready" }) });
                    if answers.send(Out { conn, say: event, answers: false }).is_err() {
                        return;
                    }
                }
            };
            tokio::join!(listening, forward);
            let _ = answers.send(Out { conn, say: Say::Json(json!({ "ev": "ws.end" })), answers: false });
        })
        .abort_handle()
    }

    /// A request finished, or the conversation on a phone's screen moved on. The phone may
    /// have gone, or been removed, meanwhile.
    pub fn out(&mut self, Out { conn, say, answers }: Out) -> Vec<Put> {
        let Some(Conn::Open(open)) = self.conns.get_mut(&conn) else { return Vec::new() };
        if answers {
            open.busy = open.busy.saturating_sub(1);
        } else if open.watching.is_none() && !open.computer {
            return Vec::new();
        }
        let (key, phone) = (open.key, open.phone.clone());
        if self.phones.known(&key) != phone {
            return self.drop_conn(conn, "a removed phone");
        }
        self.say(conn, &say)
    }

    fn say(&mut self, conn: u32, say: &Say) -> Vec<Put> {
        let Some(Conn::Open(open)) = self.conns.get_mut(&conn) else { return Vec::new() };
        match open.channel.seal(say) {
            Ok(frames) => frames.into_iter().map(|frame| Put::Frame(conn, frame)).collect(),
            Err(error) => self.drop_conn(conn, &error),
        }
    }

    /// Tells the phones that are listening where somebody went. One from before this reads past it.
    pub fn places(&mut self) -> Vec<Put> {
        let moved = std::mem::take(&mut self.phones.inner().places);
        moved.into_iter().flat_map(|said| self.tell(&Say::Json(said))).collect()
    }

    /// The library changed, or a turn started or ended. Phones that said hello read it again.
    pub fn changed(&mut self) -> Vec<Put> {
        let seq = {
            let mut inner = self.phones.inner();
            inner.seq += 1;
            inner.seq
        };
        self.tell(&Say::Json(json!({ "ev": "library", "seq": seq, "working": self.phones.working() })))
    }

    fn tell(&mut self, said: &Say) -> Vec<Put> {
        let listening: Vec<u32> = self
            .conns
            .iter()
            .filter(|(_, conn)| matches!(conn, Conn::Open(open) if open.listening && open.phone.is_some()))
            .map(|(id, _)| *id)
            .collect();
        listening.into_iter().flat_map(|conn| self.say(conn, said)).collect()
    }

    /// Ends what has no place here any more: a greeting that stalled, a session a day
    /// old, a phone that was removed, and one still trying a code that is gone.
    pub fn sweep(&mut self, at: u64) -> Vec<Put> {
        // A phone that lost its network closes nothing, and is not looking all the same.
        for conn in self.conns.values() {
            let Conn::Open(open) = conn else { continue };
            let (Some(phone), Some(watching)) = (&open.phone, &open.watching) else { continue };
            if at.saturating_sub(open.heard) >= LOOKING_MS && watching.project.busy() {
                self.phones.await_end(phone, &watching.chat);
            }
        }
        let offering = self.phones.inner().offer.is_some();
        let done: Vec<u32> = self
            .conns
            .iter()
            .filter(|(_, conn)| match conn {
                Conn::Greeting { since, .. } => at.saturating_sub(*since) > GREETING_MS,
                Conn::Open(open) => {
                    at.saturating_sub(open.since) > SESSION_MS
                        || match &open.phone {
                            Some(_) => self.phones.known(&open.key) != open.phone,
                            None => !offering,
                        }
                }
            })
            .map(|(id, _)| *id)
            .collect();
        done.into_iter().flat_map(|conn| self.drop_conn(conn, "nothing more to say")).collect()
    }
}

#[cfg(test)]
#[path = "host_tests.rs"]
mod tests;
