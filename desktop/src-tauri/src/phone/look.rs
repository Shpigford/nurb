//! Looking at one part together. An invitation lets people open that part in a browser,
//! turn it themselves and point at it. `relay/PROTOCOL.md` is the contract.
//!
//! Each invitation has a room, a token and a secret of its own, made when it is made and
//! kept only in memory. Nothing a guest can say names a part, so there is nothing here to
//! ask about the rest of the library. Pointers belong to one build and go when it does.

use std::collections::{HashMap, VecDeque};
use std::io::Write;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use futures_util::StreamExt;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use tokio::sync::{mpsc, oneshot};
use tokio_tungstenite::tungstenite::Message;

use super::book::{b64, hex, random};
use super::channel::{Channel, Greeting, Heard, Key, Say, CHUNK};
use super::host::{now, tidy, Desk, Put};
use super::ops;
use super::relay::{dial, put, send, Socket, MOST, PING, PONG, SLEPT_MS, TICK};

const PROTO: u64 = 1;
/// An invitation ends by itself after this long.
const LASTS_MS: u64 = 24 * 60 * 60 * 1000;
/// People looking at once, besides the owner.
const GUESTS: usize = 4;
/// Parts with an invitation out at once.
const INVITATIONS: usize = 5;
const GREETING_MS: u64 = 8_000;
/// A guest's page says it is there every 20 seconds, or once a minute from a tab in the background.
const QUIET_MS: u64 = 150_000;
/// What one guest may say in a second. Its page sends a handful.
const CHATTER: u32 = 40;
/// The longest the first link waits for the relay.
const FIRST: Duration = Duration::from_secs(20);
/// Pieces of a shape on their way at once. The relay answers for every half of them, so on a
/// slow connection an end or an answer waits behind half a megabyte and not a whole shape.
const AHEAD: usize = 8;
/// The owner's place in the list of people. Guests count up from it.
const OWNER: u32 = 0;

type Spot = [f64; 3];

#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Point {
    pub run: String,
    pub at: Spot,
    /// What the owner called the feature it is on.
    pub label: Option<String>,
}

/// Where someone looks from, in the viewer's own terms.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Camera {
    position: Spot,
    target: Spot,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    up: Option<Spot>,
}

#[derive(Debug, Clone, Serialize)]
pub struct Person {
    id: u32,
    name: String,
    owner: bool,
    point: Option<Point>,
    camera: Option<Camera>,
}

impl Person {
    fn new(id: u32, name: String) -> Self {
        Self { id, name, owner: id == OWNER, point: None, camera: None }
    }
}

/// The part as guests see it: one build, its name, its size and its labels.
#[derive(Debug, Clone, PartialEq)]
struct Shown {
    run: String,
    title: String,
    size: Value,
    labels: Vec<(String, Spot)>,
    glb: Arc<Vec<u8>>,
}

impl Shown {
    fn said(&self, with_shape: bool) -> Value {
        let labels: Vec<Value> = self.labels.iter().map(|(name, point)| json!({ "name": name, "point": point })).collect();
        json!({ "ev": "part", "proto": PROTO, "run": self.run, "title": self.title, "size": self.size, "labels": labels,
                "bytes": if with_shape { json!(self.glb.len()) } else { Value::Null } })
    }
}

#[derive(Debug, Clone, Copy, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
enum Link {
    Connecting,
    Online,
    /// The relay could not be reached. Trying again on its own.
    Waiting,
}

/// What the owner's window shows about one invitation.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Look {
    part: String,
    url: String,
    expires_at: u64,
    link: Link,
    most: usize,
    people: Vec<Person>,
}

/// What an invitation is made of. The secret goes in the link and the rest is worked out.
struct Keys {
    token: String,
    secret: Key,
    room: Key,
}

impl Keys {
    fn new() -> Result<Self, String> {
        let token = b64(&random()?);
        Ok(Self { room: Sha256::digest(token.as_bytes()).into(), secret: random()?, token })
    }

    fn label(&self, label: &str) -> Key {
        Sha256::new().chain_update(label).chain_update(self.secret).finalize().into()
    }

    /// What the relay knows a guest by. The key is not in it.
    fn join(&self) -> String {
        hex(&Sha256::digest(b64(&self.label("nurb-look-join-1"))))
    }

    fn key(&self) -> Key {
        self.label("nurb-look-key-1")
    }
}

enum Conn {
    Greeting { greeting: Greeting, since: u64 },
    Open { channel: Box<Channel>, since: u64, guest: Option<u32>, spoke: (u64, u32) },
}

/// A spot to find the name of, once the engine has looked.
#[derive(Debug, PartialEq)]
struct Asking {
    person: u32,
    run: String,
    at: Spot,
    /// Where they look from. A click in a hole meets what is behind it, and this tells the two apart.
    from: Option<Spot>,
    /// Where a click that met nothing went, far past the part. `at` is then only the edge nearest to it on screen.
    to: Option<Spot>,
}

/// Everyone looking at one part, with no socket involved, so the tests can be the guests.
struct Session {
    key: Key,
    room: Key,
    conns: HashMap<u32, (Conn, u64)>,
    people: Vec<Person>,
    next: u32,
    shown: Shown,
    out: Vec<Put>,
    /// Who still needs some of the shape, and how much each has had. Sent a piece at a time,
    /// so a big shape on a slow connection holds up nothing else.
    owed: VecDeque<(u32, usize)>,
    /// At most one spot per person, the newest.
    asking: Vec<Asking>,
    /// The engine is looking one up. One at a time, so pointing a lot is not a lot of work.
    naming: bool,
    /// The owner's window has something new to show.
    changed: bool,
}

fn finite(spot: &Spot) -> bool {
    spot.iter().all(|v| v.is_finite() && v.abs() < 1e6)
}

/// How far the relay is behind with a shape. Every ping says how many pieces went before it,
/// because one answer may stand for several pings.
#[derive(Default)]
struct Pace {
    sent: usize,
    taken: usize,
}

impl Pace {
    fn clear(&self) -> bool {
        self.sent - self.taken < AHEAD
    }

    fn ping(&self) -> Message {
        Message::Ping(self.sent.to_string().into_bytes().into())
    }

    fn answered(&mut self, pong: &[u8]) {
        if let Some(taken) = std::str::from_utf8(pong).ok().and_then(|taken| taken.parse().ok()) {
            self.taken = self.sent.min(taken);
        }
    }
}

impl Session {
    fn new(key: Key, room: Key, shown: Shown) -> Self {
        Self {
            key,
            room,
            conns: HashMap::new(),
            people: vec![Person::new(OWNER, "Owner".into())],
            next: OWNER + 1,
            shown,
            out: Vec::new(),
            owed: VecDeque::new(),
            asking: Vec::new(),
            naming: false,
            changed: true,
        }
    }

    fn open(&mut self, conn: u32, at: u64) {
        if let Ok(greeting) = Greeting::guest(&self.key, &self.room) {
            self.conns.insert(conn, (Conn::Greeting { greeting, since: at }, at));
        }
    }

    fn close(&mut self, conn: u32) {
        self.owed.retain(|(owed, _)| *owed != conn);
        if let Some((Conn::Open { guest: Some(guest), .. }, _)) = self.conns.remove(&conn) {
            self.people.retain(|person| person.id != guest);
            self.gather();
        }
    }

    fn drop_conn(&mut self, conn: u32, why: &str) {
        let _ = writeln!(std::io::stderr(), "[look] dropped a guest: {why}");
        self.out.push(Put::Drop(conn));
        self.close(conn);
    }

    fn say(&mut self, conn: u32, say: &Say) {
        let Some((Conn::Open { channel, .. }, _)) = self.conns.get_mut(&conn) else { return };
        match channel.seal(say) {
            Ok(frames) => self.out.extend(frames.into_iter().map(|frame| Put::Frame(conn, frame))),
            Err(error) => self.drop_conn(conn, &error),
        }
    }

    fn joined(&self) -> Vec<(u32, u32)> {
        self.conns
            .iter()
            .filter_map(|(conn, (state, _))| match state {
                Conn::Open { guest: Some(guest), .. } => Some((*conn, *guest)),
                _ => None,
            })
            .collect()
    }

    /// Tells everyone who is here, where they point and where they look from.
    fn gather(&mut self) {
        self.changed = true;
        for (conn, you) in self.joined() {
            let said = json!({ "ev": "people", "you": you, "people": self.people });
            self.say(conn, &Say::Json(said));
        }
    }

    fn send_part(&mut self, conn: u32, with_shape: bool) {
        self.say(conn, &Say::Json(self.shown.said(with_shape)));
        if with_shape {
            self.owed.retain(|(owed, _)| *owed != conn);
            self.owed.push_back((conn, 0));
        }
    }

    /// The next piece of the shape, for whoever has waited longest.
    fn piece(&mut self) {
        let Some((conn, from)) = self.owed.pop_front() else { return };
        let glb = self.shown.glb.clone();
        let to = glb.len().min(from + CHUNK);
        if to < glb.len() {
            self.owed.push_back((conn, to));
        }
        self.say(conn, &Say::Chunk { id: 0, bytes: glb[from..to].to_vec() });
    }

    /// A new build, or new words about the same one. Pointers from the build before are gone
    /// before anyone can see the new shape.
    fn show(&mut self, shown: Shown) {
        if shown == self.shown {
            return;
        }
        let new_shape = shown.run != self.shown.run;
        if new_shape {
            self.asking.clear();
            for person in &mut self.people {
                person.point = None;
            }
        }
        self.shown = shown;
        for (conn, _) in self.joined() {
            self.send_part(conn, new_shape);
        }
        if new_shape {
            return self.gather();
        }
        // A label that was renamed or removed while someone points at it.
        let mut renamed = false;
        for person in &mut self.people {
            let Some(point) = &mut person.point else { continue };
            if point.label.as_ref().is_some_and(|label| !self.shown.labels.iter().any(|(name, _)| name == label)) {
                point.label = None;
                renamed = true;
                self.asking.retain(|asking| asking.person != person.id);
                self.asking.push(Asking { person: person.id, run: point.run.clone(), at: point.at, from: None, to: None });
            }
        }
        if renamed {
            self.gather();
        }
    }

    fn frame(&mut self, conn: u32, frame: &[u8], at: u64) {
        let Some((state, _)) = self.conns.remove(&conn) else { return };
        match state {
            Conn::Greeting { greeting, .. } => match greeting.answer_guest(frame) {
                Ok((answer, channel)) => {
                    let open = Conn::Open { channel: Box::new(channel), since: at, guest: None, spoke: (at, 0) };
                    self.conns.insert(conn, (open, at));
                    self.out.push(Put::Frame(conn, answer));
                }
                Err(error) => self.drop_conn(conn, &error),
            },
            Conn::Open { mut channel, since, guest, mut spoke } => {
                let heard = channel.open(frame);
                spoke = if at.saturating_sub(spoke.0) > 1000 { (at, 1) } else { (spoke.0, spoke.1 + 1) };
                self.conns.insert(conn, (Conn::Open { channel, since, guest, spoke }, at));
                match heard {
                    _ if spoke.1 > CHATTER => self.drop_conn(conn, "it said too much"),
                    Err(error) => self.drop_conn(conn, &error),
                    Ok(Some(Heard::Json(said))) => self.heard(conn, guest, &said),
                    Ok(Some(Heard::Chunk { .. })) => self.drop_conn(conn, "a guest sends no files"),
                    Ok(None) => {}
                }
            }
        }
    }

    /// Everything a guest can say. None of it names a part, a project or a path.
    fn heard(&mut self, conn: u32, guest: Option<u32>, said: &Value) {
        let Some(guest) = guest else {
            if said["op"] != "join" {
                return self.drop_conn(conn, "it did not join first");
            }
            if said["min"].as_u64().unwrap_or(1) > PROTO {
                self.say(conn, &Say::Json(json!({ "ev": "old" })));
                return self.drop_conn(conn, "its page is newer than this app");
            }
            let id = self.next;
            self.next += 1;
            let name = said["name"].as_str().unwrap_or_default();
            let blank = name.chars().all(|c| c.is_control() || c.is_whitespace());
            self.people.push(Person::new(id, if blank { format!("Guest {id}") } else { tidy(name) }));
            if let Some((Conn::Open { guest, .. }, _)) = self.conns.get_mut(&conn) {
                *guest = Some(id);
            }
            self.send_part(conn, true);
            return self.gather();
        };
        match said["op"].as_str() {
            Some("point") => self.point(guest, said),
            Some("camera") => self.look_from(guest, serde_json::from_value(said["camera"].clone()).ok()),
            // It wants to know this computer is still awake.
            Some("here") => self.say(conn, &Say::Json(json!({ "ev": "here" }))),
            _ => {}
        }
    }

    /// Someone points at a spot, at something by its name, or at nothing any more. A spot on
    /// any build but the one on show is dropped, because the part may have moved under it.
    fn point(&mut self, person: u32, said: &Value) {
        let named = said["label"].as_str();
        let point = if named.is_none() && said["at"].is_null() {
            None
        } else if said["run"].as_str() != Some(&self.shown.run) {
            return;
        } else if let Some(name) = named {
            let Some((name, at)) = self.shown.labels.iter().find(|(label, _)| label == name) else { return };
            Some(Point { run: self.shown.run.clone(), at: *at, label: Some(name.clone()) })
        } else {
            let Some(at) = serde_json::from_value(said["at"].clone()).ok().filter(finite) else { return };
            self.asking.retain(|asking| asking.person != person);
            if !self.shown.labels.is_empty() {
                let spot = |key: &str| serde_json::from_value(said[key].clone()).ok().filter(finite);
                self.asking.push(Asking { person, run: self.shown.run.clone(), at, from: spot("from"), to: spot("to") });
            }
            Some(Point { run: self.shown.run.clone(), at, label: None })
        };
        let Some(person) = self.people.iter_mut().find(|known| known.id == person) else { return };
        if person.point != point {
            person.point = point;
            self.gather();
        }
    }

    /// The next spot to look up, unless one is being looked up now.
    fn ask(&mut self) -> Option<Asking> {
        if self.naming || self.asking.is_empty() {
            return None;
        }
        self.naming = true;
        Some(self.asking.remove(0))
    }

    /// The engine knows what the owner calls the feature a spot is on. The spot may have
    /// moved on, or the build may have, while it looked. A spot seen through a named hole
    /// goes to the hole.
    fn named(&mut self, Asking { person, run, at, .. }: Asking, label: &str, through: bool) {
        let Some(point) = self.people.iter_mut().find(|known| known.id == person).and_then(|person| person.point.as_mut()) else { return };
        let Some((name, on)) = self.shown.labels.iter().find(|(name, _)| name == label) else { return };
        if point.run == run && point.at == at {
            point.label = Some(name.clone());
            if through {
                point.at = *on;
            }
            self.gather();
        }
    }

    fn look_from(&mut self, person: u32, camera: Option<Camera>) {
        let Some(camera) = camera.filter(|c| finite(&c.position) && finite(&c.target) && c.up.as_ref().is_none_or(finite)) else { return };
        let Some(person) = self.people.iter_mut().find(|known| known.id == person) else { return };
        if person.camera.as_ref() != Some(&camera) {
            person.camera = Some(camera);
            self.gather();
        }
    }

    /// Says goodbye, so a page can tell an ended invitation from a computer that went away.
    fn end(&mut self) {
        for (conn, _) in self.joined() {
            self.say(conn, &Say::Json(json!({ "ev": "end" })));
        }
        self.conns.clear();
        self.owed.clear();
    }

    fn sweep(&mut self, at: u64) {
        let late: Vec<u32> = self
            .conns
            .iter()
            .filter(|(_, (state, heard))| match state {
                Conn::Greeting { since, .. } | Conn::Open { guest: None, since, .. } => at.saturating_sub(*since) > GREETING_MS,
                Conn::Open { .. } => at.saturating_sub(*heard) > QUIET_MS,
            })
            .map(|(conn, _)| *conn)
            .collect();
        for conn in late {
            self.drop_conn(conn, "it went quiet");
        }
    }

    /// The relay is gone and took every connection with it. The people come back by themselves.
    fn lost(&mut self) {
        self.conns.clear();
        self.owed.clear();
        self.people.truncate(1);
        self.changed = true;
    }
}

/// An assembly names each piece after the part it is. Guests see the shapes and colors, and
/// not what the rest of the library is called, nor anything a file it came from said.
fn without_names(glb: Vec<u8>) -> Vec<u8> {
    let renamed = || {
        let length = u32::from_le_bytes(glb.get(12..16)?.try_into().ok()?) as usize;
        let mut head: Value = serde_json::from_slice(glb.get(20..20 + length)?).ok()?;
        for kind in ["scenes", "nodes", "meshes"] {
            for item in head.get_mut(kind).and_then(Value::as_array_mut).into_iter().flatten() {
                item.as_object_mut()?.remove("extras");
                let Some(name) = item["name"].as_str() else { continue };
                let pieces: Vec<&str> = name.split('@').collect();
                if let [paint, _, rest @ ..] = pieces.as_slice() {
                    item["name"] = json!([&[*paint, ""], rest].concat().join("@"));
                }
            }
        }
        let mut head = serde_json::to_vec(&head).ok()?;
        head.resize(head.len().next_multiple_of(4), b' ');
        let tail = glb.get(20 + length..)?;
        let total = u32::try_from(20 + head.len() + tail.len()).ok()?;
        let size = u32::try_from(head.len()).ok()?;
        Some([&glb[..8], &total.to_le_bytes(), &size.to_le_bytes(), &glb[16..20], &head, tail].concat())
    };
    renamed().unwrap_or_default()
}

/// The part as the library has it now. It may have moved to another project since.
async fn find(desk: &Arc<dyn Desk>, project: &str, part: &str) -> Result<Option<Value>, String> {
    let parts = async |path: String| match desk.read(path).await {
        Ok(whole) => serde_json::from_slice::<Value>(&whole).map(|mut whole| whole["parts"].take()).map_err(|error| error.to_string()),
        Err(error) if error.code == "gone" => Ok(Value::Null),
        Err(error) => Err(error.message),
    };
    let pick = |parts: Value| parts.as_array().and_then(|parts| parts.iter().find(|known| known["id"] == part).cloned());
    if let Some(found) = pick(parts(format!("/api/projects/{project}")).await?) {
        return Ok(Some(found));
    }
    let Some(moved) = pick(parts("/api/parts?view=cards".into()).await?) else { return Ok(None) };
    let project = moved["project_id"].as_str().unwrap_or_default();
    Ok(pick(parts(format!("/api/projects/{project}")).await?))
}

/// Reads the one part an invitation is for. `Ok(None)` when it is not there any more.
async fn read(desk: &Arc<dyn Desk>, project: &str, part: &str, before: Option<&Shown>) -> Result<Option<Shown>, String> {
    let Some(found) = find(desk, project, part).await? else { return Ok(None) };
    let url = found["build"]["glb_url"].as_str().ok_or("Build this part once before you invite someone.")?;
    let run = url.rsplit_once("?run=").map(|(_, run)| run.to_string()).ok_or("This part has no shape to show yet.")?;
    let before = before.filter(|before| before.run == run);
    let glb = match before {
        Some(before) => before.glb.clone(),
        None => {
            let glb = without_names(desk.read(url.to_string()).await.map_err(|error| error.message)?);
            if glb.is_empty() {
                return Err("nurb could not read this part's shape.".into());
            }
            Arc::new(glb)
        }
    };
    let labels = found["labels"].as_array().into_iter().flatten().filter(|label| label["on_part"] != false);
    Ok(Some(Shown {
        run,
        title: found["title"].as_str().map_or_else(|| ops::words(found["name"].as_str().unwrap_or_default()), str::to_string),
        // A build that failed since has no size, and the one on show keeps its own.
        size: before.map_or_else(|| found["build"]["stats"]["bbox"].clone(), |before| before.size.clone()),
        labels: labels
            .filter_map(|label| Some((label["name"].as_str()?.to_string(), serde_json::from_value(label["point"].clone()).ok()?)))
            .collect(),
        glb,
    }))
}

enum Cmd {
    Point(Value),
    Camera(Camera),
    /// Something in the library changed.
    Stir,
    Read(Result<Option<Shown>, String>),
    Named(Asking, Value),
    End(Option<oneshot::Sender<()>>),
}

struct Out {
    shown: Look,
    say: mpsc::UnboundedSender<Cmd>,
    /// Tells one invitation from a later one for the same part.
    room: Key,
}

pub struct Looks {
    desk: Arc<dyn Desk>,
    relay: String,
    /// Where a guest's page is.
    page: String,
    show: Box<dyn Fn(Vec<Look>) + Send + Sync>,
    out: Mutex<HashMap<String, Out>>,
}

impl Looks {
    pub fn new(desk: Arc<dyn Desk>, relay: String, page: String, show: impl Fn(Vec<Look>) + Send + Sync + 'static) -> Arc<Self> {
        Arc::new(Self { desk, relay, page, show: Box::new(show), out: Mutex::new(HashMap::new()) })
    }

    pub fn state(&self) -> Vec<Look> {
        self.out.lock().unwrap().values().map(|out| out.shown.clone()).collect()
    }

    fn tell(&self, part: &str, cmd: Cmd) {
        if let Some(out) = self.out.lock().unwrap().get(part) {
            let _ = out.say.send(cmd);
        }
    }

    /// The library changed, so every part on show is read again.
    pub fn stir(&self) {
        for out in self.out.lock().unwrap().values() {
            let _ = out.say.send(Cmd::Stir);
        }
    }

    pub fn point(&self, part: &str, point: Value) {
        self.tell(part, Cmd::Point(point));
    }

    pub fn camera(&self, part: &str, camera: Camera) {
        self.tell(part, Cmd::Camera(camera));
    }

    /// Makes the link, once the relay will let someone in by it.
    pub async fn invite(self: &Arc<Self>, project: String, part: String) -> Result<(), String> {
        let shown = read(&self.desk, &project, &part, None).await?.ok_or("That part is no longer in your library.")?;
        let keys = Keys::new()?;
        let (say, heard) = mpsc::unbounded_channel();
        let expires_at = now() + LASTS_MS;
        let room = keys.room;
        {
            let mut out = self.out.lock().unwrap();
            if out.contains_key(&part) {
                return Ok(());
            }
            if out.len() >= INVITATIONS {
                return Err("Five parts have an invitation out, which is the most. End one to make another.".into());
            }
            let url = format!("{}/look#1.{}.{}", self.page, b64(&room), b64(&keys.secret));
            let look = Look { part: part.clone(), url, expires_at, link: Link::Connecting, most: GUESTS, people: Vec::new() };
            out.insert(part.clone(), Out { shown: look, say: say.clone(), room });
        }
        let (ready, waiting) = oneshot::channel();
        let run = Run { looks: self.clone(), project, part: part.clone(), keys, expires_at, say, ready: Some(ready), done: None };
        tokio::spawn(run.go(heard, shown));
        if tokio::time::timeout(FIRST, waiting).await.is_ok_and(|ready| ready.is_ok()) {
            return Ok(());
        }
        self.take(&part, Some(room));
        Err("nurb could not make an invitation. Check this computer's internet connection, or try again in a few minutes.".into())
    }

    /// Takes the invitation back. Its guests hear it is over, and the relay lets nobody in.
    pub fn end(&self, part: &str) {
        self.take(part, None);
    }

    /// `room` is for ending one invitation and not a later one for the same part.
    fn take(&self, part: &str, room: Option<Key>) {
        let ended = {
            let mut out = self.out.lock().unwrap();
            let this = out.get(part).is_some_and(|out| room.is_none_or(|room| out.room == room));
            this.then(|| out.remove(part)).flatten()
        };
        if let Some(out) = ended {
            let _ = out.say.send(Cmd::End(None));
        }
        (self.show)(self.state());
    }

    /// Ends them all, and gives the relay a moment to hear it before the app is gone.
    pub async fn close(&self) {
        let all: Vec<Out> = self.out.lock().unwrap().drain().map(|(_, out)| out).collect();
        let waits = all.into_iter().map(|out| {
            let (done, wait) = oneshot::channel();
            let _ = out.say.send(Cmd::End(Some(done)));
            wait
        });
        let _ = tokio::time::timeout(Duration::from_secs(1), futures_util::future::join_all(waits)).await;
    }

    /// Puts one invitation's state on screen, unless it has been ended.
    fn update(&self, part: &str, room: &Key, change: impl FnOnce(&mut Look)) {
        {
            let mut out = self.out.lock().unwrap();
            let Some(out) = out.get_mut(part).filter(|out| out.room == *room) else { return };
            change(&mut out.shown);
        }
        (self.show)(self.state());
    }
}

/// One invitation, from its link to its end.
struct Run {
    looks: Arc<Looks>,
    project: String,
    part: String,
    keys: Keys,
    expires_at: u64,
    say: mpsc::UnboundedSender<Cmd>,
    /// Held until the relay first lets guests in.
    ready: Option<oneshot::Sender<()>>,
    /// Held until the goodbye is out, for an app that is closing.
    done: Option<oneshot::Sender<()>>,
}

impl Run {
    async fn go(mut self, mut heard: mpsc::UnboundedReceiver<Cmd>, shown: Shown) {
        let mut session = Session::new(self.keys.key(), self.keys.room, shown);
        let mut wait = Duration::from_secs(1);
        let mut reading = Reading::default();
        let mut over = false;
        while now() < self.expires_at {
            let began = Instant::now();
            let mut asked = None;
            match dial(&self.looks.relay, &self.keys.token).await {
                Ok(mut socket) => {
                    if !over {
                        over = self.serve(&mut socket, &mut session, &mut heard, &mut reading).await;
                    }
                    if over {
                        self.gone();
                        if self.goodbye(&mut socket, &mut session).await {
                            return;
                        }
                    }
                }
                Err((error, after)) => {
                    let _ = writeln!(std::io::stderr(), "[look] could not reach the relay: {error}");
                    asked = after;
                }
            }
            session.lost();
            self.show(&mut session, Some(Link::Waiting));
            if began.elapsed() > MOST {
                wait = Duration::from_secs(1);
            }
            let until = tokio::time::Instant::now() + asked.unwrap_or(wait);
            wait = (wait * 2).min(MOST);
            // An end is an end for the owner at once. Guests still have the part on screen
            // and the relay still lets people in, so this stays until the relay has heard.
            loop {
                tokio::select! {
                    cmd = heard.recv(), if !over => if self.act(&mut session, &mut reading, cmd) {
                        over = true;
                        self.gone();
                        break;
                    },
                    () = tokio::time::sleep_until(until) => break,
                }
            }
            // The relay never let anyone in, so nobody has to be told.
            if over && self.ready.is_some() {
                return;
            }
        }
        self.gone();
    }

    /// Takes it off the owner's screen. It may be off already.
    fn gone(&self) {
        self.looks.take(&self.part, Some(self.keys.room));
    }

    /// Whether the relay has closed the room.
    async fn goodbye(&mut self, socket: &mut Socket, session: &mut Session) -> bool {
        session.out.clear();
        session.end();
        let closed = send(socket, std::mem::take(&mut session.out)).await
            && put(socket, Message::text(json!({ "t": "guests", "join": null }).to_string())).await
            && tokio::time::timeout(PONG, async {
                while let Some(Ok(message)) = socket.next().await {
                    let Message::Text(text) = message else { continue };
                    let said: Value = serde_json::from_str(&text).unwrap_or_default();
                    if said["t"] == "guests" && said["on"] == false {
                        return true;
                    }
                }
                false
            })
            .await
            .unwrap_or(false);
        self.done = None;
        let _ = tokio::time::timeout(PONG, socket.close(None)).await;
        closed
    }

    /// Shows the part until the connection is lost, or until the invitation is over: `true`.
    async fn serve(&mut self, socket: &mut Socket, session: &mut Session, heard: &mut mpsc::UnboundedReceiver<Cmd>, reading: &mut Reading) -> bool {
        let left = self.expires_at.saturating_sub(now()).div_ceil(1000);
        let list = json!({ "t": "guests", "join": self.keys.join(), "ttl": left, "most": GUESTS });
        if !put(socket, Message::text(list.to_string())).await {
            return false;
        }
        // Whatever changed while the relay was away.
        let _ = self.say.send(Cmd::Stir);
        let mut tick = tokio::time::interval(TICK);
        tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
        let (mut clock, mut last, mut pinged, mut link) = (now(), Instant::now(), None::<Instant>, None);
        let mut pace = Pace::default();
        loop {
            let mut count = false;
            tokio::select! {
                message = socket.next() => {
                    last = Instant::now();
                    match message {
                        Some(Ok(Message::Binary(bytes))) if bytes.len() > 4 => {
                            let (conn, frame) = bytes.split_at(4);
                            session.frame(u32::from_be_bytes(conn.try_into().expect("four bytes")), frame, now());
                        }
                        Some(Ok(Message::Text(text))) => {
                            let said: Value = serde_json::from_str(&text).unwrap_or_default();
                            let conn = said["conn"].as_u64().and_then(|conn| u32::try_from(conn).ok());
                            match (said["t"].as_str(), conn) {
                                (Some("guests"), _) if said["on"] == true => {
                                    link = Some(Link::Online);
                                    if let Some(ready) = self.ready.take() {
                                        let _ = ready.send(());
                                    }
                                }
                                (Some("open"), Some(conn)) => session.open(conn, now()),
                                (Some("close"), Some(conn)) => session.close(conn),
                                _ => {}
                            }
                        }
                        Some(Ok(Message::Pong(of))) => pace.answered(&of),
                        Some(Ok(Message::Close(_)) | Err(_)) | None => return false,
                        Some(Ok(_)) => {}
                    }
                }
                cmd = heard.recv() => if self.act(session, reading, cmd) {
                    return true;
                },
                () = std::future::ready(()), if !session.owed.is_empty() && pace.clear() => {
                    session.piece();
                    pace.sent += 1;
                    count = pace.sent.is_multiple_of(AHEAD / 2);
                }
                _ = tick.tick() => {
                    let at = now();
                    if at >= self.expires_at {
                        return true;
                    }
                    if at.saturating_sub(clock) > SLEPT_MS || pinged.is_some_and(|at| at > last && at.elapsed() > PONG) {
                        return false;
                    }
                    clock = at;
                    if pinged.is_none_or(|at| at.elapsed() > PING) {
                        pinged = Some(Instant::now());
                        if !put(socket, pace.ping()).await {
                            return false;
                        }
                    }
                    session.sweep(at);
                }
            }
            if let Some(asking) = session.ask() {
                self.ask(asking);
            }
            if session.changed || link.is_some() {
                self.show(session, link.take());
            }
            if !send(socket, std::mem::take(&mut session.out)).await || count && !put(socket, pace.ping()).await {
                return false;
            }
        }
    }

    fn show(&self, session: &mut Session, link: Option<Link>) {
        session.changed = false;
        let people = session.people.clone();
        self.looks.update(&self.part, &self.keys.room, |look| {
            look.people = people;
            look.link = link.unwrap_or(look.link);
        });
    }

    /// Does what the app asked. Whether the invitation is over.
    fn act(&mut self, session: &mut Session, reading: &mut Reading, cmd: Option<Cmd>) -> bool {
        match cmd {
            None => return true,
            Some(Cmd::End(done)) => {
                self.done = done;
                return true;
            }
            Some(Cmd::Point(point)) => session.point(OWNER, &point),
            Some(Cmd::Camera(camera)) => session.look_from(OWNER, Some(camera)),
            Some(Cmd::Named(asking, answer)) => {
                session.naming = false;
                if let Some(label) = answer["label"].as_str() {
                    session.named(asking, label, answer["through"] == true);
                }
            }
            Some(Cmd::Stir) => {
                if reading.start() {
                    self.read(session);
                }
            }
            Some(Cmd::Read(read)) => {
                match read {
                    Ok(Some(shown)) => session.show(shown),
                    Ok(None) => return true,
                    Err(error) => {
                        let _ = writeln!(std::io::stderr(), "[look] kept the last build on show: {error}");
                    }
                }
                if reading.done() {
                    self.read(session);
                }
            }
        }
        false
    }

    /// Away from the socket, because a read waits for a running build.
    fn read(&self, session: &Session) {
        let (desk, project, part, before) = (self.looks.desk.clone(), self.project.clone(), self.part.clone(), session.shown.clone());
        let say = self.say.clone();
        tokio::spawn(async move {
            let _ = say.send(Cmd::Read(read(&desk, &project, &part, Some(&before)).await));
        });
    }

    fn ask(&self, asking: Asking) {
        let asked = self.looks.desk.post(
            format!("/api/parts/{}/labels", self.part),
            json!({ "preview": true, "run_id": asking.run, "point": asking.at, "from": asking.from, "to": asking.to }),
        );
        let say = self.say.clone();
        tokio::spawn(async move {
            let answer = asked.await.unwrap_or_default();
            let _ = say.send(Cmd::Named(asking, answer));
        });
    }
}

/// One read at a time, and one more after it when something changed meanwhile.
#[derive(Default)]
struct Reading {
    busy: bool,
    again: bool,
}

impl Reading {
    fn start(&mut self) -> bool {
        self.again = self.busy;
        !std::mem::replace(&mut self.busy, true)
    }

    fn done(&mut self) -> bool {
        self.busy = std::mem::take(&mut self.again);
        self.busy
    }
}

#[cfg(test)]
#[path = "look_tests.rs"]
mod tests;
