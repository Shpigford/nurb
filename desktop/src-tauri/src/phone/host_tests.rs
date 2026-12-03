//! A phone made of the real channel, talking to the real host with no socket between.

use std::collections::HashMap;

use serde_json::{json, Value};

use super::super::channel::testing::{heard, Caller};
use super::super::channel::{new_identity, CHUNK};
use super::*;
use crate::acp::{ChatEvent, Sink};
use crate::turns::{self, Turns};

struct FakeDesk {
    reads: Mutex<HashMap<String, Vec<u8>>>,
    asked: Mutex<Vec<String>>,
    posts: Arc<Mutex<Vec<(String, Value)>>>,
    turns: Turns,
    agent: Arc<Agent>,
}

/// An agent that writes down what it is asked, and finishes when the test says so.
#[derive(Default)]
struct Agent {
    asked: Mutex<Vec<(String, Vec<String>)>>,
    waiting: Mutex<Vec<tokio::sync::oneshot::Sender<()>>>,
    stopped: Mutex<usize>,
    sink: Mutex<Option<Sink>>,
}

struct FakeHost(Arc<Agent>, Arc<Mutex<Vec<(String, Value)>>>);

impl turns::Host for FakeHost {
    fn start(&self, _: &str, _: &str, _: Option<String>, sink: Sink) -> Later<Result<String, String>> {
        *self.0.sink.lock().unwrap() = Some(sink);
        Box::pin(async { Ok("s1".into()) })
    }
    fn prompt(&self, _: &str, text: String, files: Vec<String>) -> Later<Result<String, String>> {
        let (done, wait) = tokio::sync::oneshot::channel();
        self.0.waiting.lock().unwrap().push(done);
        self.0.asked.lock().unwrap().push((text, files));
        Box::pin(async move { wait.await.map(|()| "end_turn".into()).map_err(|_| "it went away".into()) })
    }
    fn cancel(&self, _: &str) {
        *self.0.stopped.lock().unwrap() += 1;
        self.0.waiting.lock().unwrap().clear();
    }
    fn close(&self, _: &str) {}
    fn answer(&self, _: &str, _: u32, _: String) -> Result<(), String> {
        Ok(())
    }
    fn check_files(&self, _: &str, _: Vec<String>) -> Later<Result<(), String>> {
        Box::pin(async { Ok(()) })
    }
    fn thumbnails(&self, files: Vec<String>) -> Later<Vec<Option<String>>> {
        Box::pin(async move { files.iter().map(|_| None).collect() })
    }
    fn name(&self, _: &str, _: String) -> Later<Option<String>> {
        Box::pin(async { None })
    }
    fn post(&self, path: String, body: Value) -> Later<Result<Value, String>> {
        let say = path.contains("/asks/").then_some("Rail width: 25 mm, measured.");
        self.1.lock().unwrap().push((path, body));
        Box::pin(async move { Ok(json!({ "say": say })) })
    }
    fn saved(&self, _: &str) -> Option<(String, String)> {
        None
    }
    fn select(&self, _: &str, _: Option<String>) {}
    fn is_stored(&self, _: &str) -> bool {
        true
    }
    fn mark_stored(&self, _: &str) {}
    fn activity(&self, _: Activity) {}
}

impl Desk for FakeDesk {
    fn name(&self) -> String {
        "Sam's MacBook".into()
    }
    fn version(&self) -> String {
        "9.9.9".into()
    }
    fn read(&self, path: String) -> Later<Result<Vec<u8>, Trouble>> {
        let found = self.reads.lock().unwrap().get(&path).cloned();
        self.asked.lock().unwrap().push(path);
        Box::pin(async move { found.ok_or_else(|| trouble("gone", "gone")) })
    }
    fn post(&self, path: String, body: Value) -> Later<Result<Value, Trouble>> {
        self.posts.lock().unwrap().push((path, body));
        Box::pin(async { Ok(json!({})) })
    }
    fn project(&self, id: &str) -> Arc<Project> {
        self.turns.project(id)
    }
    fn working(&self) -> Vec<Activity> {
        self.turns.working()
    }
    fn default_agent(&self) -> String {
        "codex".into()
    }
    fn watch(&self, _: mpsc::Sender<()>) -> Later<()> {
        Box::pin(std::future::pending())
    }
    fn show(&self, _: State) {}
}

struct Computer {
    phones: Arc<Phones>,
    desk: Arc<FakeDesk>,
    line: Line,
    answers: mpsc::UnboundedReceiver<Out>,
    dir: std::path::PathBuf,
}

impl Computer {
    fn new() -> Self {
        let dir = std::env::temp_dir().join(format!("nurb-phones-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        let library = json!({ "parts": [{ "id": "p1", "name": "hook", "title": null, "project_id": "a", "project_name": "hook",
            "folder": false, "source": "x", "revision": 1, "build": { "status": "ok", "finished_at": "t", "findings": [],
            "stats": { "bbox": [1, 2, 3] }, "glb_url": "/glb/a/hook.glb?run=r1" } }] });
        let shape: Vec<u8> = (0..150_000u32).map(|i| i as u8).collect();
        let (agent, posts) = (Arc::<Agent>::default(), Arc::default());
        let desk = Arc::new(FakeDesk {
            turns: Turns::new(Arc::new(FakeHost(agent.clone(), Arc::clone(&posts)))),
            agent,
            posts,
            reads: Mutex::new(HashMap::from([
                ("/api/parts".to_string(), library.to_string().into_bytes()),
                ("/glb/a/hook.glb?run=r1".to_string(), shape),
            ])),
            asked: Mutex::default(),
        });
        let phones = Phones::new(desk.clone(), Vault::File(dir.join("key.json")), &dir);
        let (tx, answers) = mpsc::unbounded_channel();
        let line = Line::new(phones.clone(), phones.identity().unwrap(), tx);
        Self { phones, desk, line, answers, dir }
    }

    fn secret(&self) -> Key {
        self.phones.inner().offer.as_ref().unwrap().secret
    }

    fn allowed(&self, at: u64) -> Vec<Value> {
        let said: Value = serde_json::from_str(&self.phones.allowed(at).0).unwrap();
        said["allow"].as_array().unwrap().clone()
    }

    /// Runs the requests that are waiting and gives back what went on the socket.
    async fn finish(&mut self) -> Vec<Put> {
        let out = self.answers.recv().await.unwrap();
        self.line.out(out)
    }
}

impl Drop for Computer {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.dir);
    }
}

struct TestPhone {
    private: Key,
    conn: u32,
    channel: Option<Channel>,
}

impl TestPhone {
    fn new(conn: u32) -> Self {
        Self { private: new_identity().unwrap().0, conn, channel: None }
    }

    /// Greets the computer. False when it would not answer.
    fn greet(&mut self, computer: &mut Computer, at: u64) -> bool {
        let identity = computer.phones.identity().unwrap();
        let mut caller = Caller::new(&self.private, &identity.public, &identity.room());
        computer.line.open(self.conn, at).unwrap();
        let out = computer.line.frame(self.conn, &caller.first(), at);
        let [Put::Frame(_, answer)] = out.as_slice() else {
            assert_eq!(out, vec![Put::Drop(self.conn)]);
            return false;
        };
        self.channel = Some(caller.second(answer));
        true
    }

    fn ask(&mut self, op: &str, args: Value) -> Vec<u8> {
        let say = Say::Json(json!({ "id": 1, "op": op, "args": args }));
        self.channel.as_mut().unwrap().seal(&say).unwrap().remove(0)
    }

    fn send(&mut self, computer: &mut Computer, op: &str, args: Value, at: u64) -> Vec<Put> {
        let frame = self.ask(op, args);
        computer.line.frame(self.conn, &frame, at)
    }

    fn hear(&mut self, put: &Put) -> Value {
        let Put::Frame(conn, frame) = put else { panic!("{put:?}") };
        assert_eq!(*conn, self.conn);
        let (kind, body) = heard(self.channel.as_mut().unwrap(), frame);
        assert_eq!(kind, 0);
        serde_json::from_slice(&body).unwrap()
    }

    fn pair(&mut self, computer: &mut Computer, secret: &Key, at: u64) -> Vec<Put> {
        let proof = b64(&label("nurb-pair-1", secret));
        self.send(computer, "pair", json!({ "proof": proof, "name": " Sam's iPhone\n" }), at)
    }
}

fn paired(computer: &mut Computer, conn: u32) -> TestPhone {
    computer.phones.offer(0).unwrap();
    let (mut phone, secret) = (TestPhone::new(conn), computer.secret());
    assert!(phone.greet(computer, 0));
    let out = phone.pair(computer, &secret, 0);
    assert_eq!(phone.hear(&out[0])["ok"]["name"], "Sam's MacBook");
    phone
}

#[test]
fn a_code_pairs_one_phone_and_then_the_relay_keeps_letting_it_in() {
    let mut computer = Computer::new();
    assert!(!computer.phones.wanted());
    computer.phones.offer(0).unwrap();
    let code = computer.allowed(0);
    assert_eq!((code.len(), &code[0]["ttl"]), (1, &json!(300)));

    let (mut first, secret) = (TestPhone::new(1), computer.secret());
    assert!(first.greet(&mut computer, 0));
    let out = first.pair(&mut computer, &secret, 0);
    assert_eq!(first.hear(&out[0])["ok"]["name"], "Sam's MacBook");
    assert_eq!(computer.allowed(0), [json!({ "join": code[0]["join"], "ttl": null })]);
    let state = computer.phones.state();
    assert_eq!((state.phones[0].name.as_str(), state.joined.as_deref()), ("Sam's iPhone", Some("Sam's iPhone")));
    assert!(state.code.is_none());

    // The same code again, from another phone, does not even get an answer.
    assert!(!TestPhone::new(2).greet(&mut computer, 0));
    // And one that had greeted before it was used is told, then dropped.
    computer.phones.offer(0).unwrap();
    let (mut a, mut b, secret) = (TestPhone::new(3), TestPhone::new(4), computer.secret());
    assert!(a.greet(&mut computer, 0) && b.greet(&mut computer, 0));
    a.pair(&mut computer, &secret, 0);
    let out = b.pair(&mut computer, &secret, 0);
    assert_eq!(b.hear(&out[0])["err"]["code"], "code_used");
    assert_eq!(out[1], Put::Drop(4));
    assert_eq!(computer.phones.state().phones.len(), 2);
}

#[test]
fn a_code_stops_working_after_five_minutes() {
    let mut computer = Computer::new();
    computer.phones.offer(0).unwrap();
    let (mut phone, secret) = (TestPhone::new(1), computer.secret());
    assert!(phone.greet(&mut computer, CODE_MS - 1));
    let out = phone.pair(&mut computer, &secret, CODE_MS);
    assert_eq!(phone.hear(&out[0])["err"]["code"], "code_used");
    assert!(computer.allowed(CODE_MS).is_empty());
    computer.phones.expire(CODE_MS);
    assert!(computer.phones.state().code.is_none() && !computer.phones.wanted());
}

#[test]
fn a_phone_must_know_the_code_and_pair_before_anything_else() {
    let mut computer = Computer::new();
    computer.phones.offer(0).unwrap();
    let mut guesser = TestPhone::new(1);
    assert!(guesser.greet(&mut computer, 0));
    let out = guesser.pair(&mut computer, &[9; 32], 0);
    assert_eq!(guesser.hear(&out[0])["err"]["code"], "code_used");
    assert!(computer.phones.state().code.is_some(), "a wrong guess does not use up the code");

    let mut early = TestPhone::new(2);
    assert!(early.greet(&mut computer, 0));
    assert_eq!(early.send(&mut computer, "library.list", json!({}), 0), [Put::Drop(2)]);
    assert!(computer.desk.asked.lock().unwrap().is_empty());
}

#[tokio::test]
async fn a_paired_phone_reads_the_library_and_a_shape_in_pieces() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    phone.send(&mut computer, "hello", json!({ "proto": 1, "epoch": "", "after": 0 }), 0);
    let hello = phone.hear(&computer.finish().await[0]);
    assert_eq!((&hello["ok"]["app"], &hello["ok"]["reset"]), (&json!("9.9.9"), &json!(true)));
    phone.send(&mut computer, "library.list", json!({}), 0);
    let library = phone.hear(&computer.finish().await[0]);
    let blob = library["ok"]["parts"][0]["glb"].clone();

    let mut shape = Vec::new();
    while shape.len() % CHUNK == 0 {
        phone.send(&mut computer, "blob.get", json!({ "blob": blob, "offset": shape.len() }), 0);
        let out = computer.finish().await;
        let Put::Frame(_, frame) = &out[0] else { panic!() };
        let (kind, body) = heard(phone.channel.as_mut().unwrap(), frame);
        assert_eq!((kind, &body[..4]), (2, [0, 0, 0, 1].as_slice()));
        shape.extend_from_slice(&body[4..]);
    }
    assert_eq!(shape, computer.desk.reads.lock().unwrap()["/glb/a/hook.glb?run=r1"]);
    let shape_reads = computer.desk.asked.lock().unwrap().iter().filter(|path| path.starts_with("/glb")).count();
    assert_eq!(shape_reads, 1, "later pieces come from memory");

    phone.send(&mut computer, "blob.get", json!({ "blob": "glb.a/../api.b.c", "offset": 0 }), 0);
    assert_eq!(phone.hear(&computer.finish().await[0])["err"]["code"], "gone");
}

#[tokio::test]
async fn a_change_is_told_to_phones_that_said_hello() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    assert!(computer.line.changed().is_empty());
    phone.send(&mut computer, "hello", json!({ "proto": 1 }), 0);
    let hello = phone.hear(&computer.finish().await[0]);
    assert_eq!(hello["ok"]["seq"], 1);
    let out = computer.line.changed();
    assert_eq!(phone.hear(&out[0]), json!({ "ev": "library", "seq": 2, "working": [] }));
}

#[tokio::test]
async fn a_removed_phone_gets_nothing_more_and_cannot_return() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let mut other = paired(&mut computer, 2);
    phone.send(&mut computer, "library.list", json!({}), 0);
    let id = computer.phones.state().phones[0].id.clone();
    computer.phones.remove(&id).unwrap();

    assert_eq!(computer.finish().await, [Put::Drop(1)], "an answer that was still being read");
    assert!(!phone.greet(&mut computer, 0));
    assert_eq!(computer.allowed(0).len(), 1);
    // Still out after a restart, and the other phone is untouched.
    assert!(Book::load(&computer.dir).owed, "and the relay is still to be told");
    let again = Phones::new(computer.desk.clone(), Vault::File(computer.dir.join("key.json")), &computer.dir);
    assert_eq!(again.state().phones.len(), 1);
    assert!(other.greet(&mut computer, 0));
}

#[test]
fn removing_a_phone_ends_a_connection_that_is_saying_nothing() {
    let mut computer = Computer::new();
    paired(&mut computer, 1);
    assert!(computer.line.sweep(0).is_empty());
    let id = computer.phones.state().phones[0].id.clone();
    computer.phones.remove(&id).unwrap();
    assert_eq!(computer.line.sweep(0), [Put::Drop(1)]);
}

#[test]
fn removing_the_last_phone_offline_still_reaches_the_relay() {
    let mut computer = Computer::new();
    paired(&mut computer, 1);
    let id = computer.phones.state().phones[0].id.clone();
    computer.phones.remove(&id).unwrap();
    // nurb is closed before it is online again.
    let again = Phones::new(computer.desk.clone(), Vault::File(computer.dir.join("key.json")), &computer.dir);
    assert!(again.wanted(), "it connects to say nobody is allowed");
    assert_eq!(serde_json::from_str::<Value>(&again.allowed(0).0).unwrap(), json!({ "t": "phones", "allow": [] }));
    again.settled();
    assert!(!again.wanted() && !Book::load(&computer.dir).owed);
}

#[test]
fn a_phone_can_remove_itself() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let out = phone.send(&mut computer, "unpair", json!({}), 0);
    assert_eq!(phone.hear(&out[0])["ok"], json!({}));
    assert!(computer.phones.state().phones.is_empty() && computer.allowed(0).is_empty());
}

#[test]
fn a_repeated_or_altered_frame_ends_the_connection() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let frame = phone.ask("unknown.op", json!({}));
    assert_eq!(computer.line.frame(1, &frame, 0).len(), 1);
    assert_eq!(computer.line.frame(1, &frame, 0), [Put::Drop(1)]);

    assert!(phone.greet(&mut computer, 0));
    let mut frame = phone.ask("library.list", json!({}));
    *frame.last_mut().unwrap() ^= 1;
    assert_eq!(computer.line.frame(1, &frame, 0), [Put::Drop(1)]);
    assert!(computer.line.frame(1, &frame, 0).is_empty(), "and it stays ended");
}

#[test]
fn a_stalled_greeting_and_a_day_old_session_end() {
    let mut computer = Computer::new();
    paired(&mut computer, 1);
    computer.line.open(2, 0).unwrap();
    assert!(computer.line.sweep(GREETING_MS).is_empty());
    assert_eq!(computer.line.sweep(GREETING_MS + 1), [Put::Drop(2)]);
    assert_eq!(computer.line.sweep(SESSION_MS + 1), [Put::Drop(1)]);
}

#[test]
fn five_phones_is_the_most() {
    let mut computer = Computer::new();
    for conn in 1..=5 {
        paired(&mut computer, conn);
    }
    assert!(computer.phones.offer(0).unwrap_err().contains("Five phones"));
}

const CHAT: &str = "0123456789abcdef0123456789abcdef";
const MSG: &str = "11111111111111111111111111111111";
const PHOTO_ID: &str = "22222222222222222222222222222222";

fn sent(text: &str) -> Value {
    json!({ "chat": CHAT, "msg": MSG, "text": text, "agent": "codex", "new": true })
}

impl TestPhone {
    /// Asks, and hears the answer.
    async fn get(&mut self, computer: &mut Computer, op: &str, args: Value) -> Value {
        let mut out = self.send(computer, op, args, 0);
        if out.is_empty() {
            out = computer.finish().await;
        }
        self.hear(&out[0])
    }

    async fn upload(&mut self, computer: &mut Computer, photo: &[u8], sha256: &str) -> Value {
        let begun = self.get(computer, "photo.begin", json!({ "photo": PHOTO_ID, "size": photo.len(), "sha256": sha256 })).await;
        let mut at = begun["ok"]["offset"].as_u64().unwrap() as usize;
        loop {
            assert!(self.send(computer, "photo.put", json!({ "photo": PHOTO_ID, "offset": at }), 0).is_empty());
            let bytes = photo[at..(at + CHUNK).min(photo.len())].to_vec();
            let frame = self.channel.as_mut().unwrap().seal(&Say::Chunk { id: 1, bytes }).unwrap().remove(0);
            let out = computer.line.frame(self.conn, &frame, 0);
            let said = self.hear(&out[0]);
            at = said["ok"]["offset"].as_u64().unwrap_or(photo.len() as u64) as usize;
            if at == photo.len() {
                return said;
            }
        }
    }
}

async fn until(what: &str, found: impl Fn() -> bool) {
    for _ in 0..400 {
        if found() {
            return;
        }
        tokio::time::sleep(std::time::Duration::from_millis(5)).await;
    }
    panic!("never happened: {what}");
}

#[tokio::test]
async fn a_message_with_a_photo_starts_a_part_and_only_once() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let agent = computer.desk.agent.clone();
    let photo: Vec<u8> = [0xff, 0xd8, 0xff].into_iter().chain((0..150_000u32).map(|i| i as u8)).collect();

    let mut message = sent("a clip for this");
    message["photos"] = json!([PHOTO_ID]);
    let early = phone.get(&mut computer, "chat.send", message.clone()).await;
    assert_eq!(early["err"]["code"], "photo_gone");
    let bad = phone.upload(&mut computer, &photo, &"0".repeat(64)).await;
    assert_eq!(bad["err"]["code"], "photo_bad");
    let good = phone.upload(&mut computer, &photo, &hex(&Sha256::digest(&photo))).await;
    assert_eq!(good["ok"]["offset"], photo.len());

    for _ in 0..2 {
        assert_eq!(phone.get(&mut computer, "chat.send", message.clone()).await["ok"], json!({}));
    }
    until("the agent was asked", || !agent.asked.lock().unwrap().is_empty()).await;
    agent.waiting.lock().unwrap().remove(0).send(()).unwrap();
    let project = computer.desk.project(CHAT);
    until("it finished", || project.now().0.phase == turns::Phase::Idle).await;
    let asked = agent.asked.lock().unwrap().clone();
    assert_eq!(asked.len(), 1, "a message sent again is the same message");
    assert_eq!(asked[0].0, "a clip for this");
    assert_eq!(std::fs::read(&asked[0].1[0]).unwrap(), photo);
    let posts = computer.desk.posts.lock().unwrap();
    assert_eq!(posts[0], ("/api/projects".into(), json!({ "id": CHAT, "folder": false })));
    assert_eq!(posts.iter().filter(|(path, _)| path.ends_with("/messages")).map(|(_, body)| &body["id"]).collect::<Vec<_>>(), [MSG]);
}

#[tokio::test]
async fn nothing_goes_to_an_agent_the_person_did_not_agree_to() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let mut message = sent("a clip");
    message["agent"] = json!("claude");
    let said = phone.get(&mut computer, "chat.send", message).await;
    assert_eq!(said["err"]["code"], "agent_changed");
    assert!(computer.desk.posts.lock().unwrap().is_empty() && computer.desk.agent.asked.lock().unwrap().is_empty());
}

#[tokio::test]
async fn a_size_from_a_phone_is_recorded_and_goes_to_the_agent_it_agreed_to() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let (ask, msg) = ("55555555555555555555555555555555", "66666666666666666666666666666666");
    let mut size = json!({ "chat": CHAT, "ask": ask, "msg": msg, "size": "25", "unit": "mm", "how": "calipers", "agent": "claude" });
    assert_eq!(phone.get(&mut computer, "chat.size", size.clone()).await["err"]["code"], "agent_changed");
    assert!(computer.desk.posts.lock().unwrap().is_empty());
    size["agent"] = json!("codex");
    for _ in 0..2 {
        let said = phone.get(&mut computer, "chat.size", size.clone()).await;
        assert_eq!(said["ok"]["say"], "Rail width: 25 mm, measured.");
    }
    let agent = computer.desk.agent.clone();
    until("the agent was told", || !agent.asked.lock().unwrap().is_empty()).await;
    assert_eq!(*agent.asked.lock().unwrap(), [("Rail width: 25 mm, measured.".to_string(), Vec::new())], "once");
    let (path, body) = computer.desk.posts.lock().unwrap()[0].clone();
    assert_eq!(path, format!("/api/projects/{CHAT}/asks/{ask}"));
    assert_eq!(body, json!({ "id": msg, "size": "25", "unit": "mm", "how": "calipers", "guess": false, "skip": false }));
}

#[tokio::test]
async fn a_phone_follows_a_turn_and_stops_it() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let agent = computer.desk.agent.clone();
    phone.get(&mut computer, "chat.send", sent("a clip")).await;
    until("the agent was asked", || !agent.asked.lock().unwrap().is_empty()).await;
    let open = phone.get(&mut computer, "chat.open", json!({ "chat": CHAT })).await;
    assert_eq!((&open["ok"]["phase"], &open["ok"]["current"]["mine"]), (&json!("working"), &json!(true)));

    let sink = agent.sink.lock().unwrap().clone().unwrap();
    for word in ["Making ", "it."] {
        sink.send(ChatEvent::AgentText { text: word.into() });
    }
    let out = computer.finish().await;
    let event = phone.hear(&out[0]);
    assert_eq!((&event["ev"], &event["data"]["text"]), (&json!("chat"), &json!("Making it.")), "words are gathered");
    sink.send(ChatEvent::Plan { entries: Vec::new() });
    let out = computer.finish().await;
    let event = phone.hear(&out[0]);
    assert_eq!((&event["data"]["text"], &event["data"]["said"][0]["text"]), (&json!(""), &json!("Making it.")));

    // Another message waits its turn, and a stop gives it back to the phone that wrote it.
    let next = "33333333333333333333333333333333";
    let more = json!({ "chat": CHAT, "msg": next, "text": "red", "agent": "codex" });
    phone.get(&mut computer, "chat.close", json!({})).await;
    phone.get(&mut computer, "chat.send", more.clone()).await;
    phone.get(&mut computer, "chat.stop", json!({ "chat": CHAT })).await;
    assert_eq!(*agent.stopped.lock().unwrap(), 1);
    let project = computer.desk.project(CHAT);
    until("it stopped", || project.now().0.phase == turns::Phase::Idle).await;
    assert!(project.reclaim().is_empty(), "the window does not take a phone's words");
    let taken = phone.get(&mut computer, "chat.unsend", json!({ "chat": CHAT, "msg": next })).await;
    assert_eq!(taken["ok"]["taken"], true);
    let again = phone.get(&mut computer, "chat.unsend", json!({ "chat": CHAT, "msg": next })).await;
    assert_eq!(again["ok"]["taken"], true, "an answer that got lost can be asked for again");
    computer.desk.reads.lock().unwrap().insert(format!("/api/projects/{CHAT}"), json!({ "messages": [] }).to_string().into_bytes());
    let history = phone.get(&mut computer, "chat.history", json!({ "chat": CHAT, "sent": [MSG, next] })).await;
    assert_eq!(history["ok"]["lost"], json!([next]), "the first one ran");
    let mut more = more;
    more["msg"] = json!("44444444444444444444444444444444");
    phone.get(&mut computer, "chat.send", more).await;
    until("it was sent after all", || agent.asked.lock().unwrap().len() == 2).await;
}

#[tokio::test]
async fn a_piece_nobody_asked_to_send_ends_the_connection() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let frame = phone.channel.as_mut().unwrap().seal(&Say::Chunk { id: 9, bytes: vec![1] }).unwrap().remove(0);
    assert_eq!(computer.line.frame(1, &frame, 0), [Put::Drop(1)]);
}
