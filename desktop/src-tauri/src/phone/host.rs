//! The computer's side of every phone: who may connect, and what happens to each frame.
//! The socket to the relay is `relay.rs`; this has none, so the tests can be the phone.

use std::collections::{HashMap, HashSet, VecDeque};
use std::future::Future;
use std::path::Path;
use std::pin::Pin;
use std::sync::{Arc, Mutex, MutexGuard};
use std::time::{SystemTime, UNIX_EPOCH};

use serde::Serialize;
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use tokio::sync::{mpsc, watch};

use super::book::{b64, hex, random, unb64, Book, Identity, Phone, Vault};
use super::channel::{Channel, Greeting, Key, Say};
use super::ops::{self, reply, trouble, Op, Trouble};

pub type Later<T> = Pin<Box<dyn Future<Output = T> + Send>>;

/// The app around this: its name, its engine, and the screen that shows the phones.
pub trait Desk: Send + Sync {
    fn name(&self) -> String;
    fn version(&self) -> String;
    /// One read of the local engine.
    fn read(&self, path: String) -> Later<Result<Vec<u8>, Trouble>>;
    /// Says when the library changed, until dropped.
    fn watch(&self, changed: mpsc::Sender<()>) -> Later<()>;
    fn show(&self, state: State);
}

/// How long a code works. The relay keeps the same time.
pub const CODE_MS: u64 = 5 * 60 * 1000;
const PHONES: usize = 5;
const GREETING_MS: u64 = 8_000;
const SESSION_MS: u64 = 24 * 60 * 60 * 1000;
/// Requests one phone may have running. The app asks for eight pieces at a time.
const BUSY: usize = 24;
/// Shapes and pictures kept while a phone reads them piece by piece.
const BLOBS: usize = 16;

pub fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_millis() as u64
}

/// A code on screen, waiting for one phone.
struct Offer {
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
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Shown {
    pub id: String,
    pub name: String,
    pub paired_at: u64,
    pub last_seen: u64,
    pub connected: bool,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Code {
    pub link: String,
    /// The QR code, a row of 0s and 1s for each line of squares.
    pub rows: Vec<String>,
    pub expires_at: u64,
    pub ready: bool,
}

struct Inner {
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
    vault: Vault,
    /// New every launch, so a phone knows when the count of events began again.
    epoch: String,
    inner: Mutex<Inner>,
    /// Counts changes to who may connect. The socket sends the relay a new list on each.
    lists: watch::Sender<u64>,
}

fn label(label: &str, secret: &Key) -> Key {
    Sha256::new().chain_update(label).chain_update(secret).finalize().into()
}

/// Takes the same time whatever differs.
fn same(a: &[u8], b: &[u8]) -> bool {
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
            vault,
            epoch: uuid::Uuid::new_v4().simple().to_string(),
            inner: Mutex::new(Inner {
                book: Book::load(dir),
                identity: None,
                offer: None,
                link: Link::Off,
                joined: None,
                online: HashSet::new(),
                blobs: VecDeque::new(),
                seq: 0,
            }),
            lists: watch::channel(0).0,
        })
    }

    fn inner(&self) -> MutexGuard<'_, Inner> {
        self.inner.lock().unwrap()
    }

    pub fn desk(&self) -> &Arc<dyn Desk> {
        &self.desk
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
        State {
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
                })
                .collect(),
            code: inner.offer.as_ref().map(|offer| Code {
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
        !inner.book.phones.is_empty() || inner.offer.is_some() || inner.book.owed
    }

    /// The relay has the list as it is now, so it knows of every removal.
    pub fn settled(&self) {
        let mut inner = self.inner();
        if std::mem::take(&mut inner.book.owed) {
            if let Err(error) = inner.book.save() {
                eprintln!("[phones] {error}");
            }
        }
    }

    /// Puts a new code up. The one before it stops working.
    pub fn offer(&self, at: u64) -> Result<(), String> {
        let identity = self.identity()?;
        let secret = random()?;
        {
            let mut inner = self.inner();
            if inner.book.phones.len() >= PHONES {
                return Err("Five phones are connected, which is the most. Remove one to add another.".into());
            }
            inner.joined = None;
            inner.offer = Some(Offer {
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

    /// Forgets a phone. Its next frame is already refused when this returns; the relay
    /// then closes its connection and turns it away.
    pub fn remove(&self, id: &str) -> Result<(), String> {
        let saved = {
            let mut inner = self.inner();
            inner.book.phones.retain(|phone| phone.id != id);
            inner.book.owed = true;
            inner.online.remove(id);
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
            allow.push(json!({ "join": offer.join, "ttl": (offer.expires - at).div_ceil(1000) }));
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
                eprintln!("[phones] {error}");
            }
            if online { inner.online.insert(id.into()) } else { inner.online.remove(id) };
        }
        self.show();
    }

    /// The one thing an unknown phone may do, once, while its code is up.
    fn pair(&self, key: &Key, proof: &str, name: &str, at: u64) -> Result<(String, Value), Trouble> {
        let used = || trouble("code_used", "That code no longer works. Make a new one on your computer.");
        let id = uuid::Uuid::new_v4().simple().to_string();
        {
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
            });
            if let Err(error) = inner.book.save() {
                inner.book.phones.pop();
                return Err(Trouble { code: "not_saved", message: error });
            }
            inner.joined = Some(tidy(name));
        }
        self.relist();
        Ok((id, json!({ "name": self.desk.name() })))
    }

    async fn library(&self) -> Result<Value, Trouble> {
        let bytes = self.desk.read(ops::library_path()).await?;
        serde_json::from_slice(&bytes).map_err(|_| trouble("engine", "nurb on your computer gave an answer it could not read."))
    }

    async fn blob(&self, name: String) -> Result<Arc<Vec<u8>>, Trouble> {
        let gone = || trouble("gone", "That version of the part is no longer on your computer.");
        let path = ops::blob_path(&name).ok_or_else(gone)?;
        if let Some((_, kept)) = self.inner().blobs.iter().find(|(kept, _)| *kept == name) {
            return Ok(kept.clone());
        }
        let bytes = Arc::new(self.desk.read(path).await?);
        let mut inner = self.inner();
        if inner.blobs.len() >= BLOBS {
            inner.blobs.pop_front();
        }
        inner.blobs.push_back((name, bytes.clone()));
        Ok(bytes)
    }

    /// Answers one request from a paired phone.
    async fn run(&self, id: u32, op: Op) -> Say {
        let seq = self.inner().seq;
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
                "ops": ops::OPS,
            })),
            Op::Hello { .. } => Err(trouble("too_old", "Update nurb on this phone to connect.")),
            Op::Library {} => self.library().await.map(|read| ops::library(&read)),
            Op::Part { part } => self.library().await.and_then(|read| ops::part(&read, &part)),
            Op::Blob { blob, offset } => match self.blob(blob).await {
                Ok(bytes) => return ops::chunk(id, &bytes, offset),
                Err(error) => Err(error),
            },
            Op::Pair { .. } | Op::Unpair {} => Err(trouble("bad_request", "This phone is already connected.")),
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
    busy: usize,
    /// It said hello, so it wants to hear what changes.
    listening: bool,
}

/// What to put on the socket.
#[derive(Debug, PartialEq)]
pub enum Put {
    Frame(u32, Vec<u8>),
    Drop(u32),
}

/// Every phone on one connection to the relay.
pub struct Line {
    phones: Arc<Phones>,
    identity: Identity,
    conns: HashMap<u32, Conn>,
    answers: mpsc::UnboundedSender<(u32, Say)>,
}

impl Line {
    pub fn new(phones: Arc<Phones>, identity: Identity, answers: mpsc::UnboundedSender<(u32, Say)>) -> Self {
        Self { phones, identity, conns: HashMap::new(), answers }
    }

    pub fn open(&mut self, conn: u32, at: u64) -> Result<(), String> {
        let greeting = Greeting::new(&self.identity.private, &self.identity.room())?;
        self.conns.insert(conn, Conn::Greeting { greeting, since: at });
        Ok(())
    }

    pub fn close(&mut self, conn: u32) {
        let Some(Conn::Open(open)) = self.conns.remove(&conn) else { return };
        let Some(phone) = open.phone else { return };
        // A phone that reconnected is still here, on its newer connection.
        let here = self.conns.values().any(|conn| matches!(conn, Conn::Open(open) if open.phone.as_ref() == Some(&phone) && open.listening));
        self.phones.seen(&phone, here);
    }

    fn drop_conn(&mut self, conn: u32, why: &str) -> Vec<Put> {
        eprintln!("[phones] dropped a connection: {why}");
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
                    let open = Open { channel, key, phone, since: at, busy: 0, listening: false };
                    self.conns.insert(conn, Conn::Open(Box::new(open)));
                    vec![Put::Frame(conn, answer)]
                }
            },
            Some(Conn::Open(mut open)) => {
                let heard = open.channel.open(frame);
                let (key, phone) = (open.key, open.phone.clone());
                self.conns.insert(conn, Conn::Open(open));
                match heard {
                    Err(error) => self.drop_conn(conn, &error),
                    Ok(None) => Vec::new(),
                    // Checked on every request, not only at the greeting, so a phone
                    // removed a moment ago gets nothing more.
                    Ok(Some(_)) if phone.is_some() && self.phones.known(&key) != phone => {
                        self.drop_conn(conn, "a removed phone")
                    }
                    Ok(Some(request)) => match ops::parse(request) {
                        Err(error) => self.drop_conn(conn, &error),
                        Ok((id, op)) => self.request(conn, id, op, phone, &key, at),
                    },
                }
            }
        }
    }

    fn request(&mut self, conn: u32, id: u32, op: Result<Op, Trouble>, phone: Option<String>, key: &Key, at: u64) -> Vec<Put> {
        let op = match (op, &phone) {
            (Ok(Op::Pair { proof, name }), None) => {
                let said = self.phones.pair(key, &proof, &name, at);
                let Ok((phone, said)) = said else {
                    let mut out = self.say(conn, &reply(id, said.map(|(_, said)| said)));
                    out.extend(self.drop_conn(conn, "a pairing that did not match"));
                    return out;
                };
                if let Some(Conn::Open(open)) = self.conns.get_mut(&conn) {
                    open.phone = Some(phone);
                }
                return self.say(conn, &reply(id, Ok(said)));
            }
            (_, None) => return self.drop_conn(conn, "a request before pairing"),
            (Ok(Op::Unpair {}), Some(phone)) => {
                let out = self.say(conn, &reply(id, Ok(json!({}))));
                if let Err(error) = self.phones.remove(phone) {
                    eprintln!("[phones] {error}");
                }
                return out;
            }
            (Err(error), _) => return self.say(conn, &reply(id, Err(error))),
            (Ok(op), Some(_)) => op,
        };
        let Some(Conn::Open(open)) = self.conns.get_mut(&conn) else { return Vec::new() };
        open.busy += 1;
        if open.busy > BUSY {
            return self.drop_conn(conn, "too many requests at once");
        }
        if matches!(op, Op::Hello { .. }) && !std::mem::replace(&mut open.listening, true) {
            self.phones.seen(phone.as_deref().expect("matched above"), true);
        }
        let (phones, answers) = (self.phones.clone(), self.answers.clone());
        tokio::spawn(async move {
            let said = phones.run(id, op).await;
            let _ = answers.send((conn, said));
        });
        Vec::new()
    }

    /// A request finished. Its phone may have gone, or been removed, while it ran.
    pub fn answered(&mut self, conn: u32, say: &Say) -> Vec<Put> {
        let Some(Conn::Open(open)) = self.conns.get_mut(&conn) else { return Vec::new() };
        open.busy = open.busy.saturating_sub(1);
        let (key, phone) = (open.key, open.phone.clone());
        if self.phones.known(&key) != phone {
            return self.drop_conn(conn, "a removed phone");
        }
        self.say(conn, say)
    }

    fn say(&mut self, conn: u32, say: &Say) -> Vec<Put> {
        let Some(Conn::Open(open)) = self.conns.get_mut(&conn) else { return Vec::new() };
        match open.channel.seal(say) {
            Ok(frames) => frames.into_iter().map(|frame| Put::Frame(conn, frame)).collect(),
            Err(error) => self.drop_conn(conn, &error),
        }
    }

    /// The library changed. Phones that said hello read it again.
    pub fn changed(&mut self) -> Vec<Put> {
        let seq = {
            let mut inner = self.phones.inner();
            inner.seq += 1;
            inner.seq
        };
        let said = Say::Json(json!({ "ev": "library", "seq": seq }));
        let listening: Vec<u32> = self
            .conns
            .iter()
            .filter(|(_, conn)| matches!(conn, Conn::Open(open) if open.listening && open.phone.is_some()))
            .map(|(id, _)| *id)
            .collect();
        listening.into_iter().flat_map(|conn| self.say(conn, &said)).collect()
    }

    /// Ends what has no place here any more: a greeting that stalled, a session a day
    /// old, a phone that was removed, and one still trying a code that is gone.
    pub fn sweep(&mut self, at: u64) -> Vec<Put> {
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
