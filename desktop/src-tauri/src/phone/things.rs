//! Things somebody made that send messages to a phone, like an alarm for a freezer. This
//! computer names them and their sentences, tells the relay which there are, and hears what
//! the person said on the phone. `relay/PROTOCOL.md`, "Things somebody made".
//!
//! A board's key is handed out once and only its hash stays here. Nothing else in the file
//! is secret.

use std::collections::{BTreeMap, HashMap};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::sync::{Mutex, MutexGuard};
use std::time::Duration;

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use tokio::sync::{oneshot, watch, Notify};

use super::book::{b64, hex, random};
use super::ops::Id;

const THINGS: usize = 10;
const SAYS: usize = 20;
/// What a phone shows of a name and of a sentence. It cuts longer ones, so none is sent.
const NAME: usize = 40;
const SENTENCE: usize = 120;
/// How long somebody waits for the relay.
pub const PATIENCE: Duration = Duration::from_secs(20);
/// Before the list is sent again, longer each time, up to the last.
const AGAIN_MS: u64 = 30_000;
const SELDOM_MS: u64 = 600_000;

const NOT_ONLINE: &str = "nurb can’t reach nurb.app right now. Check this computer’s internet connection, then try again.";
const NOT_NOW: &str = "Messages to a phone don’t work right now. Try again later.";
const GONE: &str = "This doesn’t send messages to a phone any more. Set it up again.";

/// What sends, and every sentence it can send, in the order of their numbers.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct Offer {
    pub project: String,
    /// The board in that project's design. One project can have two.
    pub board: String,
    /// How it stands alone, like "Freezer alarm".
    pub name: String,
    /// How it stands in a sentence, like "the freezer alarm".
    pub called: String,
    pub says: Vec<String>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct Thing {
    id: String,
    /// Names these words. Another one whenever any of them changes.
    list: String,
    #[serde(flatten)]
    offer: Offer,
    /// The hash of its board's key.
    key: String,
    /// The one before, until it is known which of the two the board has.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    was: Option<String>,
    /// The relay has it with exactly this list, so a phone can be asked.
    #[serde(default)]
    taken: bool,
    /// What was said on each phone, and about which list.
    #[serde(default)]
    answers: BTreeMap<String, Answer>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
struct Answer {
    list: String,
    yes: bool,
}

/// What a board needs to speak to the relay. Never in a log, an answer or a file here.
#[derive(Serialize)]
pub struct Given {
    pub key: String,
    pub room: String,
}

/// "sent" to so many phones, "nobody" when none has said yes, "quiet" when the relay hasn't
/// heard from the board in the last 10 minutes, or "failed".
#[derive(Debug, Clone, PartialEq, Serialize)]
pub struct Tested {
    pub came: &'static str,
    pub phones: u64,
}

pub const FAILED: Tested = Tested { came: "failed", phones: 0 };

/// One of them, for this computer's own screen.
#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Shown {
    pub id: String,
    pub list: String,
    pub project: String,
    pub board: String,
    pub name: String,
    /// The phones can be asked.
    pub ready: bool,
    /// The phones whose person said yes to these very sentences, and those where they said no.
    pub yes: Vec<String>,
    pub no: Vec<String>,
}

#[derive(Default, Serialize, Deserialize)]
struct Page {
    things: Vec<Thing>,
    /// One was taken off and the relay has not heard yet. Until it does, a phone would be
    /// told that something fell silent which was switched off on purpose.
    #[serde(default)]
    owed: bool,
}

#[derive(Default)]
struct Inner {
    page: Page,
    /// Whether the relay takes them, as it said on this connection.
    on: Option<bool>,
    /// It said no the last time, so nobody connects only for this.
    refused: bool,
    /// The relay has not got the list as it is now, and when to send it.
    due: Option<u64>,
    tries: u32,
    /// Counts changes to the list. Its answer names the one it is for.
    version: u32,
    asks: Vec<String>,
    /// Tests on their way.
    tests: HashMap<u32, oneshot::Sender<(u64, u64)>>,
    test: u32,
}

pub struct Things {
    file: PathBuf,
    inner: Mutex<Inner>,
    /// Rings when there is something for the relay.
    moved: Notify,
    /// The newest version the relay has.
    has: watch::Sender<u32>,
}

fn hash(key: &str) -> String {
    hex(&Sha256::digest(key))
}

fn new_id() -> String {
    uuid::Uuid::new_v4().simple().to_string()
}

impl Offer {
    fn tidy(mut self) -> Result<Self, String> {
        let line = |text: &str| text.split_whitespace().collect::<Vec<_>>().join(" ");
        (self.name, self.called) = (line(&self.name), line(&self.called));
        self.says = self.says.iter().map(|said| line(said)).collect();
        let fits = |text: &String, most| (1..=most).contains(&text.chars().count());
        if !fits(&self.name, NAME) || !fits(&self.called, NAME) {
            return Err(format!("Its name has to have 1 to {NAME} letters."));
        }
        if !(1..=SAYS).contains(&self.says.len()) || !self.says.iter().all(|said| fits(said, SENTENCE)) {
            return Err(format!("It can send 1 to {SAYS} sentences of up to {SENTENCE} letters each."));
        }
        Ok(self)
    }
}

impl Inner {
    fn find(&mut self, id: &str) -> Result<&mut Thing, String> {
        self.page.things.iter_mut().find(|thing| thing.id == id).ok_or_else(|| GONE.into())
    }

    /// The relay has to hear the list again.
    fn changed(&mut self) -> u32 {
        self.version += 1;
        (self.due, self.tries) = (Some(0), 0);
        self.version
    }
}

impl Things {
    pub fn load(dir: &Path) -> Self {
        let file = dir.join("things.json");
        let page = match std::fs::read(&file) {
            Ok(text) => serde_json::from_slice(&text).unwrap_or_else(|error| {
                // An empty list would end every message. Without a list nothing is sent to the relay.
                let _ = writeln!(std::io::stderr(), "[things] {} can't be read: {error}", file.display());
                Page::default()
            }),
            Err(_) => Page::default(),
        };
        Self { file, inner: Mutex::new(Inner { page, ..Inner::default() }), moved: Notify::new(), has: watch::channel(0).0 }
    }

    fn inner(&self) -> MutexGuard<'_, Inner> {
        self.inner.lock().unwrap()
    }

    fn save(&self, inner: &Inner) -> Result<(), String> {
        let text = serde_json::to_vec_pretty(&inner.page).map_err(|error| error.to_string())?;
        let next = self.file.with_extension("json.new");
        std::fs::write(&next, text)
            .and_then(|()| std::fs::rename(&next, &self.file))
            .map_err(|error| format!("nurb could not save what sends messages: {error}"))
    }

    fn kept(&self, inner: &Inner) {
        if let Err(error) = self.save(inner) {
            let _ = writeln!(std::io::stderr(), "[things] {error}");
        }
    }

    /// Whether the relay is to hear the list.
    #[cfg(test)]
    pub fn inner_due(&self) -> bool {
        self.inner().due == Some(0)
    }

    #[cfg(test)]
    pub fn inner_asks(&self) -> bool {
        !self.inner().asks.is_empty()
    }

    pub async fn moved(&self) {
        self.moved.notified().await;
    }

    // What this computer does with them.

    /// Puts something up for the phones to be asked about, or gives it other words. The same
    /// words again change nothing. Gives its id and its list, which the board's program needs.
    pub fn offer(&self, offer: Offer) -> Result<(String, String), String> {
        let offer = offer.tidy()?;
        let mut inner = self.inner();
        let at = inner.page.things.iter().position(|thing| (&thing.offer.project, &thing.offer.board) == (&offer.project, &offer.board));
        if let Some(thing) = at.map(|at| &inner.page.things[at]).filter(|thing| thing.offer == offer) {
            return Ok((thing.id.clone(), thing.list.clone()));
        }
        let before = at.map(|at| inner.page.things[at].clone());
        let list = new_id();
        let id = match at {
            Some(at) => {
                let thing = &mut inner.page.things[at];
                (thing.offer, thing.list, thing.taken) = (offer, list.clone(), false);
                thing.answers.clear();
                thing.id.clone()
            }
            None if inner.page.things.len() >= THINGS => {
                return Err("Ten things can send messages, which is the most. Take your Wi-Fi off one to add another.".into());
            }
            None => {
                let id = new_id();
                // A key nobody has, until a board gets one.
                let key = hash(&b64(&random()?));
                inner.page.things.push(Thing { id: id.clone(), list: list.clone(), offer, key, was: None, taken: false, answers: BTreeMap::new() });
                id
            }
        };
        if let Err(error) = self.save(&inner) {
            match (at, before) {
                (Some(at), Some(before)) => inner.page.things[at] = before,
                _ => drop(inner.page.things.pop()),
            }
            return Err(error);
        }
        inner.changed();
        self.moved.notify_one();
        Ok((id, list))
    }

    /// The number of what this board of a project sends messages as.
    pub fn find(&self, project: &str, board: &str) -> Option<String> {
        self.inner().page.things.iter().find(|thing| thing.offer.project == project && thing.offer.board == board).map(|thing| thing.id.clone())
    }

    /// A new key for its board, once the relay knows it. The one before counts again unless
    /// `settle` says that the board has this one.
    pub async fn key(&self, id: &str, room: String, patience: Duration) -> Result<Given, String> {
        let key = b64(&random()?);
        let (version, on) = {
            let mut inner = self.inner();
            let thing = inner.find(id)?;
            let old = std::mem::replace(&mut thing.key, hash(&key));
            thing.was.get_or_insert(old);
            self.save(&inner)?;
            (inner.changed(), inner.on)
        };
        self.moved.notify_one();
        let mut has = self.has.subscribe();
        if on != Some(false) && tokio::time::timeout(patience, has.wait_for(|has| *has >= version)).await.is_ok_and(|has| has.is_ok()) {
            return Ok(Given { key, room });
        }
        self.settle(id, false);
        Err(if self.inner().on == Some(false) { NOT_NOW } else { NOT_ONLINE }.into())
    }

    /// Whether the key given out last is on the board.
    pub fn settle(&self, id: &str, there: bool) {
        let mut inner = self.inner();
        let Ok(thing) = inner.find(id) else { return };
        let Some(was) = thing.was.take() else { return };
        if !there {
            thing.key = was;
            inner.changed();
            self.moved.notify_one();
        }
        self.kept(&inner);
    }

    /// Its Wi-Fi is off, so it sends nothing more, and its silence is nothing to tell.
    pub fn off(&self, id: &str) -> Result<(), String> {
        let mut inner = self.inner();
        let before = inner.page.things.len();
        inner.page.things.retain(|thing| thing.id != id);
        if inner.page.things.len() == before {
            return Ok(());
        }
        inner.page.owed = true;
        inner.changed();
        self.moved.notify_one();
        self.save(&inner)
    }

    /// Sends a test message through the relay, and says what came of it. The words for each are
    /// the engine's (`wifi_words.tested`).
    pub async fn test(&self, id: &str) -> Tested {
        let answer = {
            let mut inner = self.inner();
            if inner.on != Some(true) || inner.find(id).is_err() {
                return FAILED;
            }
            inner.test += 1;
            let test = inner.test;
            let (tell, answer) = oneshot::channel();
            inner.tests.insert(test, tell);
            inner.asks.push(json!({ "t": "test", "id": test, "thing": id }).to_string());
            answer
        };
        self.moved.notify_one();
        match tokio::time::timeout(PATIENCE, answer).await {
            Ok(Ok((200, 0))) => Tested { came: "nobody", phones: 0 },
            Ok(Ok((200, phones))) => Tested { came: "sent", phones },
            Ok(Ok((409, _))) => Tested { came: "quiet", phones: 0 },
            _ => FAILED,
        }
    }

    // What the phones ask.

    /// Whether phones are offered any of this.
    pub fn on(&self) -> bool {
        self.inner().on == Some(true)
    }

    /// The things whose words the relay has as they are now.
    pub fn list(&self) -> Value {
        let inner = self.inner();
        let things = inner.page.things.iter().filter(|thing| thing.taken);
        json!({ "things": things.map(|thing| json!({
            "thing": thing.id, "list": thing.list, "name": thing.offer.name, "called": thing.offer.called, "says": thing.offer.says,
        })).collect::<Vec<_>>() })
    }

    /// What the person said on a phone. One about words that changed meanwhile is no answer.
    pub fn answer(&self, phone: &str, id: &Id, list: &Id, yes: bool) {
        let mut inner = self.inner();
        let Ok(thing) = inner.find(id.as_str()) else { return };
        if thing.list == list.as_str() {
            thing.answers.insert(phone.into(), Answer { list: list.as_str().into(), yes });
            self.kept(&inner);
        }
    }

    pub fn forget(&self, phone: &str) {
        let mut inner = self.inner();
        let mut had = false;
        for thing in &mut inner.page.things {
            had |= thing.answers.remove(phone).is_some();
        }
        if had {
            self.kept(&inner);
        }
    }

    pub fn shown(&self, name: impl Fn(&str) -> Option<String>) -> Vec<Shown> {
        let inner = self.inner();
        inner.page.things.iter().map(|thing| {
            let said = |yes| thing.answers.iter().filter(|(_, answer)| answer.yes == yes && answer.list == thing.list).filter_map(|(phone, _)| name(phone)).collect();
            Shown {
                id: thing.id.clone(),
                list: thing.list.clone(),
                project: thing.offer.project.clone(),
                board: thing.offer.board.clone(),
                name: thing.offer.name.clone(),
                ready: thing.taken,
                yes: said(true),
                no: said(false),
            }
        }).collect()
    }

    // The relay.

    /// It has yet to hear that one is gone, and takes such news.
    pub fn owed(&self) -> bool {
        let inner = self.inner();
        inner.page.owed && !inner.refused
    }

    /// The relay greeted, or took a new list of phones. A connection begins with the whole list.
    pub fn greeted(&self, takes: bool) {
        let mut inner = self.inner();
        if inner.on.replace(takes).is_none() && (inner.page.owed || !inner.page.things.is_empty()) {
            (inner.due, inner.tries) = (Some(0), 0);
        }
        inner.refused = !takes;
    }

    /// The connection is gone, and with it the answers that were still to come.
    pub fn lost(&self) {
        let mut inner = self.inner();
        inner.on = None;
        inner.tests.clear();
        inner.asks.clear();
    }

    /// What the relay is to hear now. Another one than ours ends the connection over words it
    /// doesn't know, so it hears nothing before it said that it takes them.
    pub fn outgoing(&self, at: u64) -> Vec<String> {
        let mut inner = self.inner();
        if inner.on != Some(true) {
            return Vec::new();
        }
        let mut out = Vec::new();
        if inner.due.is_some_and(|due| due <= at) {
            let things: Vec<Value> = inner.page.things.iter().map(|thing| json!({ "thing": thing.id, "key": thing.key, "list": thing.list })).collect();
            out.push(json!({ "t": "senders", "id": inner.version, "things": things }).to_string());
            // Until it answers. No answer at all counts as a no.
            inner.due = Some(at + pause(inner.tries));
            inner.tries += 1;
        }
        out.append(&mut inner.asks);
        out
    }

    /// The relay answered. True when what phones may be asked, or its words, changed with that.
    pub fn answered(&self, said: &Value, at: u64) -> bool {
        let (id, status) = (said["id"].as_u64().and_then(|id| u32::try_from(id).ok()), said["status"].as_u64().unwrap_or(0));
        let mut inner = self.inner();
        if said["t"] == "tested" {
            if let Some(tell) = id.and_then(|id| inner.tests.remove(&id)) {
                let _ = tell.send((status, said["phones"].as_u64().unwrap_or(0)));
            }
            return false;
        }
        // One about a list from before says nothing about this one, which is on its way.
        if id != Some(inner.version) || inner.due.is_none() {
            return false;
        }
        if status != 200 {
            let _ = writeln!(std::io::stderr(), "[things] the relay did not take the list ({status})");
            inner.due = Some(at + pause(inner.tries));
            return false;
        }
        inner.due = None;
        let gone = std::mem::take(&mut inner.page.owed);
        let mut news = gone;
        for thing in &mut inner.page.things {
            news |= !std::mem::replace(&mut thing.taken, true);
        }
        if news {
            self.kept(&inner);
        }
        let version = inner.version;
        drop(inner);
        self.has.send_replace(version);
        news
    }
}

fn pause(tries: u32) -> u64 {
    (AGAIN_MS << tries.min(8)).min(SELDOM_MS)
}
