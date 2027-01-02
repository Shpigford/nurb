//! A phone made of the real channel, talking to the real host with no socket between.

use std::collections::HashMap;

use serde_json::{json, Value};

use super::super::channel::testing::{heard, Caller};
use super::super::channel::{new_identity, CHUNK};
use super::*;
use crate::acp::{ChatEvent, Sink, PROJECT_CHAT};
use crate::turns::{self, Turns};

struct FakeDesk {
    reads: Mutex<HashMap<String, Vec<u8>>>,
    asked: Mutex<Vec<String>>,
    posts: Arc<Mutex<Vec<(String, Value)>>>,
    turns: Turns,
    agent: Arc<Agent>,
    firsts: Mutex<usize>,
    /// What a paired computer asked the engine for: method, path, headers, body.
    tunneled: Mutex<Vec<(String, String, Vec<(String, String)>, Vec<u8>)>>,
}

/// An agent that writes down what it is asked, and finishes when the test says so.
#[derive(Default)]
struct Agent {
    asked: Mutex<Vec<(String, Vec<String>)>>,
    waiting: Mutex<Vec<tokio::sync::oneshot::Sender<()>>>,
    stopped: Mutex<usize>,
    sink: Mutex<Option<Sink>>,
    /// The agent each conversation last ran with, by chat.
    saved: Mutex<HashMap<String, String>>,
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
    fn check_files(&self, _: &str, _: &str, _: Vec<String>) -> Later<Result<(), String>> {
        Box::pin(async { Ok(()) })
    }
    fn model(&self, agent: &str, _: &str) -> Option<String> {
        Some(format!("{agent}/picked"))
    }
    fn inspect(&self, agent: &str, model: String, _: crate::hardware::Image, _: String) -> Later<Option<String>> {
        assert_eq!(model, format!("{agent}/picked"));
        Box::pin(async { Some("left".into()) })
    }
    fn scan(&self, _: &str, _: Option<String>, _: Vec<String>, _: &str) -> Later<Result<String, String>> {
        Box::pin(async { Ok("[]".into()) })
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
    fn saved(&self, _: &str, chat: &str) -> Option<(String, String)> {
        self.0.saved.lock().unwrap().get(chat).map(|agent| (format!("session-{chat}"), agent.clone()))
    }
    fn select(&self, _: &str, _: &str, _: Option<String>) {}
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
        let said = self.reads.lock().unwrap().get(&path).map_or(json!({}), |said| serde_json::from_slice(said).unwrap());
        self.posts.lock().unwrap().push((path, body));
        Box::pin(async move { Ok(said) })
    }
    fn unlink(&self, part: &str) -> Later<Result<(), Trouble>> {
        self.posts.lock().unwrap().push((format!("unlink {part}"), Value::Null));
        Box::pin(async { Ok(()) })
    }
    fn export(&self, part: &str, values: Value) -> Later<Result<Vec<u8>, Trouble>> {
        self.posts.lock().unwrap().push((format!("export {part}"), values));
        Box::pin(async { Ok(vec![7; CHUNK + 1]) })
    }
    fn open(&self, name: String, file: Vec<u8>, app: String) -> Later<Result<(), Trouble>> {
        self.posts.lock().unwrap().push((format!("open {name} in {app}"), json!(file.len())));
        Box::pin(async { Ok(()) })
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
    fn show(&self, _: State) {}
    fn first_phone(&self) {
        *self.firsts.lock().unwrap() += 1;
    }
    fn http(&self, method: String, path: String, headers: Vec<(String, String)>, body: Vec<u8>) -> Later<Result<Answer, Trouble>> {
        let echo = [body.as_slice(), body.as_slice()].concat();
        self.tunneled.lock().unwrap().push((method, path, headers, body));
        Box::pin(async move { Ok(Answer { status: 201, headers: vec![("content-type".into(), "application/octet-stream".into())], body: echo }) })
    }
    fn listen(&self, heard: mpsc::Sender<Option<String>>) -> Later<()> {
        Box::pin(async move {
            heard.send(None).await.unwrap();
            for said in ["one", "two"] {
                heard.send(Some(said.into())).await.unwrap();
            }
        })
    }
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
                ("/glb/a/hook.glb?run=r1&colored=1".to_string(), shape),
            ])),
            asked: Mutex::default(),
            firsts: Mutex::default(),
            tunneled: Mutex::default(),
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
    assert_eq!(*computer.desk.firsts.lock().unwrap(), 1);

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
    // Only the first phone turns on opening at login.
    assert_eq!(*computer.desk.firsts.lock().unwrap(), 1);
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
    // A phone offers the camera for a size only when the computer says it takes one.
    assert_eq!(hello["ok"]["how"], json!(["calipers", "ruler", "camera", "lookup"]));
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
    assert_eq!(shape, computer.desk.reads.lock().unwrap()["/glb/a/hook.glb?run=r1&colored=1"]);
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
        self.upload_as(computer, "photo", photo, sha256).await
    }

    /// Sends a photo or a scan the way the app does: `kind` is `photo` or `scan`.
    async fn upload_as(&mut self, computer: &mut Computer, kind: &str, photo: &[u8], sha256: &str) -> Value {
        let begun =
            self.get(computer, &format!("{kind}.begin"), json!({ kind: PHOTO_ID, "size": photo.len(), "sha256": sha256 })).await;
        let Some(start) = begun["ok"]["offset"].as_u64() else { return begun };
        let mut at = start as usize;
        loop {
            assert!(self.send(computer, &format!("{kind}.put"), json!({ kind: PHOTO_ID, "offset": at }), 0).is_empty());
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

    /// Sends a file the way the app does, with its filename.
    async fn upload_file(&mut self, computer: &mut Computer, id: &str, name: &str, bytes: &[u8], sha256: &str) -> Value {
        let begun = self
            .get(computer, "file.begin", json!({ "file": id, "name": name, "size": bytes.len(), "sha256": sha256 }))
            .await;
        let Some(start) = begun["ok"]["offset"].as_u64() else { return begun };
        let mut at = start as usize;
        loop {
            assert!(self.send(computer, "file.put", json!({ "file": id, "offset": at }), 0).is_empty());
            let piece = bytes[at..(at + CHUNK).min(bytes.len())].to_vec();
            let frame = self.channel.as_mut().unwrap().seal(&Say::Chunk { id: 1, bytes: piece }).unwrap().remove(0);
            let out = computer.line.frame(self.conn, &frame, 0);
            let said = self.hear(&out[0]);
            at = said["ok"]["offset"].as_u64().unwrap_or(bytes.len() as u64) as usize;
            if at == bytes.len() {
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
    assert!(asked[0].0.starts_with("a clip for this") && asked[0].0.contains("opening left"));
    assert_eq!(std::fs::read(&asked[0].1[0]).unwrap(), photo);
    let posts = computer.desk.posts.lock().unwrap();
    assert_eq!(posts[0], ("/api/projects".into(), json!({ "id": CHAT, "folder": false })));
    assert_eq!(posts.iter().filter(|(path, _)| path.ends_with("/messages")).map(|(_, body)| &body["id"]).collect::<Vec<_>>(), [MSG]);
}

#[tokio::test]
async fn paired_photo_keeps_the_selected_agent_and_message() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let agent = computer.desk.agent.clone();
    let project = computer.desk.project(CHAT);
    project.fresh(Some("codex".into()), None).unwrap();
    let photo = [0xff, 0xd8, 0xff, 1, 2, 3];
    let hash = hex(&Sha256::digest(photo));
    assert_eq!(phone.upload(&mut computer, &photo, &hash).await["ok"]["offset"], photo.len());
    let mut message = sent("Copy this clip");
    message["agent"] = json!("codex");
    message["photos"] = json!([PHOTO_ID]);
    assert_eq!(phone.get(&mut computer, "chat.send", message).await["ok"], json!({}));
    until("main prompt", || !agent.asked.lock().unwrap().is_empty()).await;
    let asked = agent.asked.lock().unwrap().clone();
    assert!(asked[0].0.contains("opening left"));
    assert_eq!(std::fs::read(&asked[0].1[0]).unwrap(), photo);
    agent.waiting.lock().unwrap().remove(0).send(()).unwrap();
    until("it finished", || project.now().0.phase == turns::Phase::Idle).await;
    let posts = computer.desk.posts.lock().unwrap();
    let (_, body) = posts.iter().find(|(path, _)| path.ends_with("/photo-readings")).unwrap();
    assert_eq!(body["id"], MSG);
    assert_eq!(body["readings"][0]["reader"], "codex-v1");
    assert_eq!(body["readings"][0]["sha256"], hash);
}

/// A binary STL with `count` triangles, the shape the phone sends.
fn stl(count: u32) -> Vec<u8> {
    let mut out = vec![0u8; 80];
    out.extend_from_slice(&count.to_le_bytes());
    out.extend((0..count as usize * 50).map(|i| i as u8));
    out
}

#[tokio::test]
async fn a_scan_rides_with_a_message_and_reaches_the_agent_as_a_mesh_file() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let agent = computer.desk.agent.clone();
    let scan = stl(3000);

    let mut message = sent("a wall mount for this");
    message["scans"] = json!([PHOTO_ID]);
    assert_eq!(phone.get(&mut computer, "chat.send", message.clone()).await["err"]["code"], "scan_gone");
    // Bytes that are not a whole STL are refused once they are all here, whatever the hash.
    let torn = &scan[..scan.len() - 7];
    assert_eq!(phone.upload_as(&mut computer, "scan", torn, &hex(&Sha256::digest(torn))).await["err"]["code"], "scan_bad");
    let big = json!({ "scan": PHOTO_ID, "size": 41 << 20, "sha256": "0".repeat(64) });
    assert_eq!(phone.get(&mut computer, "scan.begin", big).await["err"]["code"], "scan_size");
    let good = phone.upload_as(&mut computer, "scan", &scan, &hex(&Sha256::digest(&scan))).await;
    assert_eq!(good["ok"]["offset"], scan.len());
    // A scan is not a photo: the same id as a photo has nothing here.
    let mut as_photo = sent("a wall mount for this");
    as_photo["photos"] = json!([PHOTO_ID]);
    as_photo["msg"] = json!("33333333333333333333333333333333");
    assert_eq!(phone.get(&mut computer, "chat.send", as_photo).await["err"]["code"], "photo_gone");

    assert_eq!(phone.get(&mut computer, "chat.send", message).await["ok"], json!({}));
    until("the agent was asked", || !agent.asked.lock().unwrap().is_empty()).await;
    let asked = agent.asked.lock().unwrap().clone();
    assert!(std::path::Path::new(&asked[0].1[0]).ends_with("scan.stl"), "{:?}", asked[0].1);
    assert_eq!(std::fs::read(&asked[0].1[0]).unwrap(), scan);
}

#[tokio::test]
async fn a_file_rides_with_a_message_and_reaches_the_agent_with_its_name() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let agent = computer.desk.agent.clone();
    let spec = b"# Bracket Spec\n\n- Width: 42 mm\n- Wall: 3 mm\n".to_vec();

    // Missing upload is refused cleanly.
    let mut message = sent("");
    message["files"] = json!([PHOTO_ID]);
    assert_eq!(phone.get(&mut computer, "chat.send", message.clone()).await["err"]["code"], "file_gone");

    // Path traversal, empty files, oversized files, and bad hashes are refused.
    let bad_path = json!({ "file": PHOTO_ID, "name": "../etc/passwd", "size": spec.len(), "sha256": hex(&Sha256::digest(&spec)) });
    assert_eq!(phone.get(&mut computer, "file.begin", bad_path).await["err"]["code"], "bad_request");
    let empty = json!({ "file": PHOTO_ID, "name": "empty.md", "size": 0, "sha256": hex(&Sha256::digest(b"")) });
    assert_eq!(phone.get(&mut computer, "file.begin", empty).await["err"]["code"], "file_size");
    let big = json!({ "file": PHOTO_ID, "name": "huge.stl", "size": 41 << 20, "sha256": "0".repeat(64) });
    assert_eq!(phone.get(&mut computer, "file.begin", big).await["err"]["code"], "file_size");
    assert_eq!(
        phone.upload_file(&mut computer, PHOTO_ID, "spec.md", &spec, &"0".repeat(64)).await["err"]["code"],
        "file_bad"
    );

    // A valid file uploads and cannot be referenced as a photo.
    let good = phone.upload_file(&mut computer, PHOTO_ID, "bracket-spec.md", &spec, &hex(&Sha256::digest(&spec))).await;
    assert_eq!(good["ok"]["offset"], spec.len());
    let mut as_photo = sent("build this");
    as_photo["photos"] = json!([PHOTO_ID]);
    as_photo["msg"] = json!("33333333333333333333333333333333");
    assert_eq!(phone.get(&mut computer, "chat.send", as_photo).await["err"]["code"], "photo_gone");

    // A file-only message (empty text) sends and hands the file to the agent with its real name.
    assert_eq!(phone.get(&mut computer, "chat.send", message).await["ok"], json!({}));
    until("the agent was asked", || !agent.asked.lock().unwrap().is_empty()).await;
    let asked = agent.asked.lock().unwrap().clone();
    assert_eq!(std::path::Path::new(&asked[0].1[0]).file_name().unwrap(), "bracket-spec.md");
    assert_eq!(std::fs::read(&asked[0].1[0]).unwrap(), spec);
    // And Claude's attachment reader accepts the temp file as a text block.
    let content = crate::claude::user_content(String::new(), &asked[0].1, &Default::default()).unwrap();
    assert!(content.to_string().contains("Bracket Spec"));
}

#[tokio::test]
async fn phone_part_names_and_ids_route_to_the_same_assembly_chat() {
    for key in ["lid", PART] {
        let mut computer = Computer::new();
        let mut phone = paired(&mut computer, 1);
        let library = json!({ "parts": [
            { "id": "other", "project_id": "another", "name": "lid", "folder": true },
            { "id": PART, "project_id": CHAT, "name": "lid", "folder": true, "assembly": "box" },
            { "id": PHOTO_ID, "project_id": CHAT, "name": "box", "folder": true }
        ] });
        computer.desk.reads.lock().unwrap().insert("/api/parts?view=cards".into(), library.to_string().into_bytes());
        let mut message = sent("make it deeper");
        message["new"] = json!(false);
        message["part"] = json!(key);
        assert_eq!(phone.get(&mut computer, "chat.send", message).await["ok"], json!({}));
        let agent = &computer.desk.agent;
        until("the agent was asked", || !agent.asked.lock().unwrap().is_empty()).await;
        assert!(agent.asked.lock().unwrap()[0].0.contains("the \"lid\" part"));
        assert_eq!(computer.desk.posts.lock().unwrap()[0].1["chat_id"], PHOTO_ID);
        agent.waiting.lock().unwrap().remove(0).send(()).unwrap();
    }
}

/// A project of two parts, and one that somebody else made.
fn with_projects(computer: &Computer) {
    let parts = json!([
        { "id": PART, "project_id": CHAT, "name": "tray", "folder": true },
        { "id": PHOTO_ID, "project_id": CHAT, "name": "cup", "folder": true },
        { "id": "theirs", "project_id": THEIRS, "name": "tile", "folder": true },
        { "id": "alone", "project_id": ALONE, "name": "hook", "folder": false },
    ]);
    let all = json!({ "parts": parts, "projects": [{ "id": CHAT, "main": [PART] }, { "id": THEIRS, "main": ["theirs"], "needs_approval": true }] });
    let mut reads = computer.desk.reads.lock().unwrap();
    reads.insert("/api/parts".into(), all.to_string().into_bytes());
    reads.insert("/api/parts?view=cards".into(), json!({ "parts": parts }).to_string().into_bytes());
}

const THEIRS: &str = "77777777777777777777777777777777";
const ALONE: &str = "88888888888888888888888888888888";
const STARTED: &str = "99999999999999999999999999999999";

fn stored(computer: &Computer) -> Vec<Value> {
    computer.desk.posts.lock().unwrap().iter().filter(|(path, _)| path.ends_with("/messages")).map(|(_, body)| body.clone()).collect()
}

#[tokio::test]
async fn a_phone_starts_a_part_in_a_project_that_is_there() {
    let mut computer = Computer::new();
    with_projects(&computer);
    let mut phone = paired(&mut computer, 1);
    let agent = computer.desk.agent.clone();
    let mut message = sent("a stand for my glasses");
    message["part"] = json!(STARTED);
    for _ in 0..2 {
        assert_eq!(phone.get(&mut computer, "chat.send", message.clone()).await["ok"], json!({}));
    }
    until("the agent was asked", || !agent.asked.lock().unwrap().is_empty()).await;
    // Another one waits behind it, and so does what is said about that one meanwhile.
    let (second, third) = ("33333333333333333333333333333333", "44444444444444444444444444444444");
    let other = "12121212121212121212121212121212";
    (message["part"], message["msg"], message["text"]) = (json!(other), json!(second), json!("a dish"));
    assert_eq!(phone.get(&mut computer, "chat.send", message.clone()).await["ok"], json!({}));
    (message["new"], message["msg"], message["text"]) = (json!(false), json!(third), json!("a round one"));
    assert_eq!(phone.get(&mut computer, "chat.send", message).await["ok"], json!({}));

    // Each conversation knows only its own, and that the turn is in another one.
    let open = phone.get(&mut computer, "chat.open", json!({ "chat": CHAT, "part": other, "own": true })).await["ok"].clone();
    assert_eq!((&open["phase"], &open["elsewhere"], &open["current"]), (&json!("idle"), &json!(true), &Value::Null));
    assert_eq!(open["queue"].as_array().unwrap().iter().map(|one| &one["id"]).collect::<Vec<_>>(), [second, third]);
    let open = phone.get(&mut computer, "chat.open", json!({ "chat": CHAT, "part": STARTED, "own": true })).await["ok"].clone();
    assert_eq!((&open["phase"], &open["elsewhere"], &open["current"]["id"], &open["queue"]), (&json!("working"), &json!(false), &json!(MSG), &json!([])));
    phone.get(&mut computer, "chat.close", json!({})).await;
    phone.send(&mut computer, "hello", json!({ "proto": 1 }), 0);
    assert_eq!(phone.hear(&computer.finish().await[0])["ok"]["working"], json!([{ "chat": CHAT, "agent": "ChatGPT", "part": STARTED }]));

    for at in 1..=3 {
        until("the next one", || agent.asked.lock().unwrap().len() == at && !agent.waiting.lock().unwrap().is_empty()).await;
        agent.waiting.lock().unwrap().remove(0).send(()).unwrap();
    }
    let rows = stored(&computer);
    let about: Vec<_> = rows.iter().map(|row| (&row["chat_id"], &row["new_part"])).collect();
    assert_eq!(about, [(&json!(STARTED), &json!(true)), (&json!(other), &json!(true)), (&json!(other), &Value::Null)]);
    assert!(computer.desk.posts.lock().unwrap().iter().all(|(path, _)| path != "/api/projects"), "no project of its own");
}

#[tokio::test]
async fn a_part_starts_only_where_it_can_be_made() {
    let mut computer = Computer::new();
    with_projects(&computer);
    let mut phone = paired(&mut computer, 1);
    for (chat, part, code) in [(THEIRS, STARTED, "trust"), (ALONE, STARTED, "gone"), (PHOTO_ID, STARTED, "gone"), (CHAT, "../api", "bad_request")] {
        let mut message = sent("a stand");
        (message["chat"], message["part"]) = (json!(chat), json!(part));
        assert_eq!(phone.get(&mut computer, "chat.send", message).await["err"]["code"], code);
    }
    assert!(computer.desk.posts.lock().unwrap().is_empty() && computer.desk.agent.asked.lock().unwrap().is_empty());
    let library = phone.get(&mut computer, "library.list", json!({})).await["ok"]["projects"].clone();
    assert_eq!((&library[0]["new"], &library[1]["new"]), (&json!("yes"), &json!("trust")));
}

#[tokio::test]
async fn a_question_in_a_project_names_the_part_it_is_about() {
    let mut computer = Computer::new();
    with_projects(&computer);
    let mut phone = paired(&mut computer, 1);
    phone.get(&mut computer, "alerts.set", json!({ "token": TOKEN, "env": "sandbox" })).await;
    let mut message = sent("a stand");
    message["part"] = json!(STARTED);
    phone.get(&mut computer, "chat.send", message).await;
    until("the turn", || !computer.desk.agent.waiting.lock().unwrap().is_empty()).await;
    // Somebody who reads about another part sees nothing of it, so they are told.
    phone.get(&mut computer, "chat.open", json!({ "chat": CHAT, "part": PART, "own": true })).await;
    computer.phones.news(CHAT, News::Asked).await;
    let out = computer.line.alerts(0);
    let [Put::Push(push)] = out.as_slice() else { panic!("{out:?}") };
    let push: Value = serde_json::from_str(push).unwrap();
    assert_eq!((&push["kind"], &push["ref"]), (&json!("question"), &json!(ops::alert_ref(STARTED))));
    for open in [json!({ "chat": CHAT, "part": STARTED, "own": true }), json!({ "chat": CHAT, "part": PART })] {
        phone.get(&mut computer, "chat.open", open).await;
        computer.phones.news(CHAT, News::Asked).await;
        assert!(computer.line.alerts(0).is_empty(), "it is on the screen");
        computer.phones.inner().alerts.clear();
    }
}

#[tokio::test]
async fn a_phone_talks_about_the_whole_project_in_its_own_conversation() {
    let mut computer = Computer::new();
    with_projects(&computer);
    let mut phone = paired(&mut computer, 1);
    let agent = computer.desk.agent.clone();
    phone.get(&mut computer, "alerts.set", json!({ "token": TOKEN, "env": "sandbox" })).await;
    let mut message = sent("all of them 2 mm thicker");
    (message["new"], message["part"]) = (json!(false), json!(CHAT));
    assert_eq!(phone.get(&mut computer, "chat.send", message).await["ok"], json!({}));
    until("the agent was asked", || !agent.asked.lock().unwrap().is_empty()).await;
    // The same as from the computer's own window.
    assert!(agent.asked.lock().unwrap()[0].0.contains("(On screen: the whole project, no one part.)"));
    let row = &stored(&computer)[0];
    assert!(row.as_object().unwrap().contains_key("chat_id") && row["chat_id"].is_null() && row["new_part"].is_null());
    assert_eq!(computer.desk.project(CHAT).now().0.chat_id.as_deref(), Some(CHAT));

    for (part, phase, elsewhere) in [(CHAT, "working", false), (PART, "idle", true)] {
        let open = phone.get(&mut computer, "chat.open", json!({ "chat": CHAT, "part": part, "own": true })).await["ok"].clone();
        assert_eq!((&open["phase"], &open["elsewhere"]), (&json!(phase), &json!(elsewhere)));
    }
    // A question there is on no part's screen, so somebody who reads about a part is told.
    computer.phones.news(CHAT, News::Asked).await;
    let out = computer.line.alerts(0);
    let [Put::Push(push)] = out.as_slice() else { panic!("{out:?}") };
    assert_eq!(serde_json::from_str::<Value>(push).unwrap()["ref"], json!(ops::alert_ref(CHAT)));
    phone.get(&mut computer, "chat.open", json!({ "chat": CHAT, "part": CHAT, "own": true })).await;
    computer.phones.news(CHAT, News::Asked).await;
    assert!(computer.line.alerts(0).is_empty(), "it is on the screen");
}

/// What the released iPhone apps 1.10 and 1.11 and Android 1.0 send, to the letter, and what they have always got.
#[tokio::test]
async fn phones_from_before_parts_in_projects_get_what_they_always_got() {
    let mut computer = Computer::new();
    with_projects(&computer);
    let project = json!({ "folder": true, "parts": [{ "id": PART, "name": "tray" }, { "id": PHOTO_ID, "name": "cup" }], "messages": [
        { "id": "a", "sequence_number": 1, "role": "user", "content": "a tray", "part": "tray" },
        { "id": "b", "sequence_number": 2, "role": "user", "content": "a cup", "part": "cup" }] });
    computer.desk.reads.lock().unwrap().insert(format!("/api/projects/{CHAT}"), project.to_string().into_bytes());
    let mut phone = paired(&mut computer, 1);
    let agent = computer.desk.agent.clone();

    // A message on a part's screen goes to that part's own conversation.
    let about = json!({ "chat": CHAT, "msg": MSG, "text": "deeper", "agent": "codex", "photos": [], "new": false, "part": "tray" });
    assert_eq!(phone.get(&mut computer, "chat.send", about).await["ok"], json!({}));
    until("the agent was asked", || !agent.asked.lock().unwrap().is_empty()).await;
    assert!(agent.asked.lock().unwrap()[0].0.contains("(On screen: the \"tray\" part.)"));
    assert_eq!((&stored(&computer)[0]["chat_id"], &stored(&computer)[0]["new_part"]), (&json!(PART), &Value::Null));

    // Every part's screen shows the turn that runs in the project and all that was said there.
    let open = phone.get(&mut computer, "chat.open", json!({ "chat": CHAT, "part": PHOTO_ID })).await["ok"].clone();
    assert_eq!((&open["phase"], &open["current"]["id"]), (&json!("working"), &json!(MSG)));
    let fields: Vec<_> = open.as_object().unwrap().keys().map(String::as_str).collect();
    assert_eq!(fields, ["chat", "agent", "phase", "doing", "quiet_s", "current", "queue", "returned", "questions", "trouble", "retry", "said", "text", "notes"]);
    phone.get(&mut computer, "chat.close", json!({})).await;
    let rows = phone.get(&mut computer, "chat.history", json!({ "chat": CHAT, "after": 0, "sent": [] })).await["ok"]["rows"].clone();
    assert_eq!(rows.as_array().unwrap().iter().map(|row| &row["id"]).collect::<Vec<_>>(), ["a", "b"]);

    // A new part from the library is still a project of its own.
    let fresh = "34343434343434343434343434343434";
    let new = json!({ "chat": fresh, "msg": "56565656565656565656565656565656", "text": "a clip", "agent": "codex", "photos": [], "new": true, "part": null });
    assert_eq!(phone.get(&mut computer, "chat.send", new).await["ok"], json!({}));
    assert!(computer.desk.posts.lock().unwrap().contains(&("/api/projects".into(), json!({ "id": fresh, "folder": false }))));
    until("both were asked", || agent.waiting.lock().unwrap().len() == 2).await;
    assert_eq!(stored(&computer)[1]["chat_id"], Value::Null);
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
async fn a_part_in_a_project_answers_with_the_agent_of_its_own_conversation() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let library = json!({ "parts": [{ "id": PART, "project_id": CHAT, "name": "lid", "folder": true }] });
    computer.desk.reads.lock().unwrap().insert("/api/parts?view=cards".into(), library.to_string().into_bytes());
    // The project's Overview ran on Antigravity, and the lid's own conversation on ChatGPT.
    let agent = computer.desk.agent.clone();
    agent.saved.lock().unwrap().extend([(PROJECT_CHAT.to_string(), "antigravity".to_string()), (PART.to_string(), "codex".to_string())]);

    let open = phone.get(&mut computer, "chat.open", json!({ "chat": CHAT, "part": PART })).await;
    assert_eq!(open["ok"]["agent"]["id"], "codex");
    // An older phone names no part, and follows the conversation the computer has on screen.
    let older = phone.get(&mut computer, "chat.open", json!({ "chat": CHAT })).await;
    assert_eq!(older["ok"]["agent"]["id"], "antigravity");
    phone.get(&mut computer, "chat.close", json!({})).await;

    let mut message = sent("make it deeper");
    (message["new"], message["part"], message["agent"]) = (json!(false), json!(PART), json!("antigravity"));
    let said = phone.get(&mut computer, "chat.send", message.clone()).await;
    assert_eq!((&said["err"]["code"], &said["err"]["message"]), (&json!("agent_changed"), &json!("ChatGPT answers here now.")));
    message["agent"] = json!("codex");
    assert_eq!(phone.get(&mut computer, "chat.send", message).await["ok"], json!({}));
    until("the agent was asked", || !agent.asked.lock().unwrap().is_empty()).await;
    assert_eq!(computer.desk.project(CHAT).now().0.agent.as_deref(), Some("codex"));
    agent.waiting.lock().unwrap().remove(0).send(()).unwrap();
}

#[tokio::test]
async fn an_open_that_another_replaces_still_gets_an_answer() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    // The library read never finishes before the next open, so the first is answered as closed.
    assert!(phone.send(&mut computer, "chat.open", json!({ "chat": CHAT, "part": PART }), 0).is_empty());
    assert!(phone.send(&mut computer, "chat.open", json!({ "chat": CHAT }), 0).is_empty());
    let mut codes = Vec::new();
    for _ in 0..2 {
        let out = computer.finish().await;
        let said = phone.hear(&out[0]);
        codes.push(said["err"]["code"].as_str().map(str::to_owned));
    }
    codes.sort();
    assert_eq!(codes, [None, Some("closed".to_string())]);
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
    assert!(project.reclaim(None).is_empty(), "the window does not take a phone's words");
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

const TOKEN: &str = "abababababababababababababababababababababababababababababababab";

const PART: &str = "33333333333333333333333333333333";

/// The project this phone talks to, with one built part that has a link.
fn project(computer: &Computer, more: Value) {
    let mut messages = vec![
        json!({ "id": MSG, "role": "user", "content": "a hook" }),
        json!({ "id": "b", "role": "assistant", "payload": { "type": "build", "build": { "part_name": "hook" } } }),
        json!({ "id": "later", "role": "user", "content": "thanks" }),
    ];
    messages.extend(more.as_array().unwrap().iter().cloned());
    let part = json!({ "id": PART, "name": "hook", "title": null, "project_id": CHAT, "project_name": "hook", "folder": false,
        "source": "x", "revision": 1, "overrides": { "width": 4.0 }, "share": { "url": "https://nurb.app/s/x", "current": true },
        "build": { "status": "ok", "finished_at": "t", "findings": [], "stats": { "bbox": [1, 2, 3] }, "glb_url": "/glb/a/hook.glb?run=r1" } });
    let mut reads = computer.desk.reads.lock().unwrap();
    for (path, read) in [
        ("/api/parts".to_string(), json!({ "parts": [part] })),
        (format!("/api/projects/{CHAT}"), json!({ "parts": [part], "messages": messages, "printer": { "name": "bambu_a1" } })),
        ("/api/printers?printer=bambu_a1".to_string(), json!({ "opener": { "name": "BambuStudio", "path": "/Applications/BambuStudio.app/Contents/MacOS/BambuStudio" } })),
    ] {
        reads.insert(path, read.to_string().into_bytes());
    }
}

/// A phone that asked for alerts, with a message of its own being answered.
async fn waiting_phone(computer: &mut Computer) -> TestPhone {
    let mut phone = paired(computer, 1);
    let said = phone.get(computer, "alerts.set", json!({ "token": TOKEN, "env": "sandbox" })).await;
    assert_eq!(said["ok"], json!({}));
    let said = phone.get(computer, "chat.send", sent("a hook")).await;
    assert_eq!(said["ok"], json!({}));
    until("the turn", || !computer.desk.agent.waiting.lock().unwrap().is_empty()).await;
    phone
}

/// Ends the turn, and gives what goes out about it.
async fn ended(computer: &mut Computer) -> Vec<Value> {
    let done = computer.desk.agent.waiting.lock().unwrap().remove(0);
    let _ = done.send(());
    until("the turn", || !computer.desk.project(CHAT).busy()).await;
    told(computer, News::Done { since: MSG.into(), part: None }).await
}

async fn told(computer: &mut Computer, news: News) -> Vec<Value> {
    computer.phones.news(CHAT, news).await;
    computer.line.alerts(now()).into_iter().map(|put| match put {
        Put::Push(push) => serde_json::from_str(&push).unwrap(),
        other => panic!("{other:?}"),
    }).collect()
}

#[tokio::test]
async fn a_phone_that_looked_away_is_told_once_and_nothing_about_the_part_is_in_it() {
    let mut computer = Computer::new();
    project(&computer, json!([]));
    waiting_phone(&mut computer).await;
    let pushes = ended(&mut computer).await;
    assert_eq!(pushes, [json!({ "t": "push", "id": 1, "token": TOKEN, "env": "sandbox", "kind": "ready", "ref": ops::alert_ref(PART) })]);
    assert!(!pushes[0].to_string().contains("hook") && !pushes[0].to_string().contains(PART));
    assert!(told(&mut computer, News::Done { since: MSG.into(), part: None }).await.is_empty(), "nobody waits for the next one");
}

#[tokio::test]
async fn a_phone_that_shows_the_conversation_is_not_told_and_one_that_went_quiet_is() {
    let mut computer = Computer::new();
    project(&computer, json!([]));
    let mut phone = waiting_phone(&mut computer).await;
    let at = now();
    assert!(phone.greet(&mut computer, at));
    phone.send(&mut computer, "chat.open", json!({ "chat": CHAT }), at);
    let out = computer.finish().await;
    phone.hear(&out[0]);
    assert!(ended(&mut computer).await.is_empty());
    // It says something, so it saw the end, and leaving later brings no alert.
    phone.send(&mut computer, "hello", json!({ "proto": 1 }), at + 1);
    computer.finish().await;
    assert!(computer.line.alerts(at + 2 * LOOKING_MS).is_empty());
    // The same, with a phone that lost its network: nothing closes, and nothing is heard.
    let id = computer.phones.state().phones[0].id.clone();
    computer.phones.await_end(&id, CHAT);
    computer.phones.news(CHAT, News::Failed { since: MSG.into(), part: None }).await;
    assert!(computer.line.alerts(at + 2).is_empty());
    assert_eq!(computer.line.alerts(at + 1 + LOOKING_MS).len(), 1);
    // One that only watched a turn from the computer is waiting too, once it went quiet.
    computer.desk.project(CHAT).send(Message { id: "d".into(), text: "from the desk".into(), files: vec![], agent: "codex".into(),
        new_part: false, chat_id: None, whole_project: false, on_stage: None, from: None });
    computer.line.sweep(at + 2);
    assert!(computer.phones.inner().waiting.is_empty());
    computer.line.sweep(at + 1 + LOOKING_MS);
    assert!(computer.phones.inner().waiting.contains(&(id, CHAT.to_string())));
}

#[tokio::test]
async fn an_alert_that_a_dead_socket_took_is_sent_on_the_next_one() {
    let mut computer = Computer::new();
    project(&computer, json!([]));
    waiting_phone(&mut computer).await;
    let first = ended(&mut computer).await;
    let (tx, _answers) = mpsc::unbounded_channel();
    computer.line = Line::new(computer.phones.clone(), computer.phones.identity().unwrap(), tx);
    let Put::Push(again) = &computer.line.alerts(now())[0] else { panic!() };
    assert_eq!(serde_json::from_str::<Value>(again).unwrap()["ref"], first[0]["ref"]);
    computer.line.pushed(1, 200);
    let (tx, _answers) = mpsc::unbounded_channel();
    computer.line = Line::new(computer.phones.clone(), computer.phones.identity().unwrap(), tx);
    assert!(computer.line.alerts(now()).is_empty());
    // A turn somebody stopped tells nobody, and nobody waits for the next one either.
    computer.phones.await_end(&computer.phones.state().phones[0].id, CHAT);
    computer.phones.news(CHAT, News::Stopped).await;
    assert!(told(&mut computer, News::Asked).await.is_empty());
}

#[tokio::test]
async fn looking_at_a_turn_and_then_away_is_enough_to_be_told() {
    let mut computer = Computer::new();
    project(&computer, json!([]));
    let mut phone = paired(&mut computer, 1);
    phone.get(&mut computer, "alerts.set", json!({ "token": TOKEN, "env": "sandbox" })).await;
    computer.desk.project(CHAT).send(Message { id: "d".into(), text: "from the desk".into(), files: vec![], agent: "codex".into(),
        new_part: false, chat_id: None, whole_project: false, on_stage: None, from: None });
    until("the turn", || !computer.desk.agent.waiting.lock().unwrap().is_empty()).await;
    assert!(told(&mut computer, News::Asked).await.is_empty(), "it never looked");
    phone.send(&mut computer, "chat.open", json!({ "chat": CHAT }), now());
    computer.line.close(1);
    assert_eq!(told(&mut computer, News::Asked).await[0]["kind"], "question");
    assert_eq!(ended(&mut computer).await[0]["kind"], "ready");
}

#[tokio::test]
async fn an_alert_says_what_happened_and_one_apple_refuses_for_good_is_the_last() {
    let mut computer = Computer::new();
    project(&computer, json!([{ "id": "q", "payload": { "type": "ask", "ask": { "state": "open" } } }]));
    waiting_phone(&mut computer).await;
    assert_eq!(ended(&mut computer).await[0]["kind"], "question", "a size is missing");
    let id = computer.phones.state().phones[0].id.clone();
    let mut kinds = Vec::new();
    for (asks, news) in [
        (json!([]), News::Done { since: "later".into(), part: None }),
        (json!([]), News::Failed { since: MSG.into(), part: None }),
    ] {
        project(&computer, asks);
        computer.phones.await_end(&id, CHAT);
        kinds.push(told(&mut computer, news).await[0]["kind"].clone());
    }
    assert_eq!(kinds, ["reply", "failed"]);
    computer.line.pushed(3, 410);
    computer.phones.await_end(&id, CHAT);
    assert!(told(&mut computer, News::Asked).await.is_empty());
    assert!(Book::load(&computer.dir).phones[0].alerts.is_none());
}

#[tokio::test]
async fn alerts_wait_for_the_relay_and_not_for_a_phone_that_came_to_look() {
    let mut computer = Computer::new();
    project(&computer, json!([]));
    let mut phone = waiting_phone(&mut computer).await;
    computer.phones.news(CHAT, News::Failed { since: MSG.into(), part: None }).await;
    phone.get(&mut computer, "chat.open", json!({ "chat": CHAT })).await;
    phone.get(&mut computer, "chat.close", json!({})).await;
    assert!(computer.line.alerts(now()).is_empty());
    let said = phone.get(&mut computer, "alerts.set", json!({ "token": "../x", "env": "sandbox" })).await;
    assert_eq!(said["err"]["code"], "bad_request");
    phone.get(&mut computer, "alerts.set", json!({})).await;
    assert!(told(&mut computer, News::Asked).await.is_empty(), "turned off");
}

#[tokio::test]
async fn a_panel_reaches_a_phone_with_the_size_of_the_checked_plan() {
    let mut computer = Computer::new();
    project(&computer, json!([]));
    let sheets = format!("/api/parts/{PART}/sheets");
    {
        let mut reads = computer.desk.reads.lock().unwrap();
        let mut library: Value = serde_json::from_slice(&reads["/api/parts"]).unwrap();
        library["parts"][0]["build"]["stats"]["making"] = json!({ "printed": 0, "rows": [{ "how": "sheet", "name": "Seat", "count": 1, "material": "3/4 in plywood", "letter": "A" }] });
        reads.insert("/api/parts".into(), library.to_string().into_bytes());
        let plan = json!({ "plan": { "unit": "in", "panels": [{ "letter": "A", "name": "Seat", "count": 1, "size": "16 × 10-1/2" }] } });
        reads.insert(sheets.clone(), plan.to_string().into_bytes());
    }
    let mut phone = paired(&mut computer, 1);
    let said = phone.get(&mut computer, "part.get", json!({ "part": PART })).await;
    assert_eq!(said["ok"]["hardware"], json!([{ "kind": "sheet", "name": "Seat", "count": 1, "note": "Cut from 3/4 in plywood, 16 × 10-1/2 in" }]));
    // The plan of the values on screen, and not of the defaults.
    assert_eq!(*computer.desk.posts.lock().unwrap(), [(sheets, json!({ "values": { "width": 4.0 } }))]);
}

#[test]
fn nothing_is_made_from_a_size_the_computer_did_not_save() {
    let part = json!({ "id": "p", "overrides": { "wall_height": 90.0 }, "not_saved": ["wall_height"] });
    let said = ops::kept(&part).unwrap_err();
    assert_eq!((said.code, said.message.as_str()), ("not_saved", "Wall height isn’t saved on your computer. Undo it there first."));
    assert_eq!(ops::kept(&json!({ "overrides": { "wall_height": 60.0 } })).unwrap(), json!({ "wall_height": 60.0 }));
}

#[tokio::test]
async fn a_part_is_handed_over_as_it_was_built() {
    let mut computer = Computer::new();
    project(&computer, json!([]));
    let mut phone = paired(&mut computer, 1);
    let about = json!({ "part": PART });
    let detail = phone.get(&mut computer, "part.get", about.clone()).await;
    assert_eq!((&detail["ok"]["slicer"], &detail["ok"]["link"]["url"]), (&json!("Bambu Studio"), &json!("https://nurb.app/s/x")));
    assert_eq!(phone.get(&mut computer, "part.open", about.clone()).await["ok"]["app"], "Bambu Studio");
    let file = phone.get(&mut computer, "part.file", about.clone()).await["ok"].clone();
    assert_eq!(file["name"], "hook.3mf");
    phone.send(&mut computer, "blob.get", json!({ "blob": file["blob"], "offset": CHUNK }), 0);
    let out = computer.finish().await;
    let Put::Frame(_, frame) = &out[0] else { panic!() };
    assert_eq!(heard(phone.channel.as_mut().unwrap(), frame).1[4..], [7]);
    phone.get(&mut computer, "part.review", about.clone()).await;
    phone.get(&mut computer, "part.link", json!({"part": PART, "digest": "checked"})).await;
    phone.get(&mut computer, "part.unlink", about).await;
    let values = json!({ "width": 4.0 });
    let posts = computer.desk.posts.lock().unwrap().clone();
    assert_eq!(posts, [
        (format!("export {PART}"), values.clone()),
        ("open hook.3mf in BambuStudio".to_string(), json!(CHUNK + 1)),
        (format!("export {PART}"), values.clone()),
        (format!("/api/parts/{PART}/share/review"), json!({ "values": values.clone(), "offer_fixed": true })),
        (format!("/api/parts/{PART}/share"), json!({ "values": values, "digest": "checked" })),
        (format!("unlink {PART}"), Value::Null),
    ]);
    let said = phone.get(&mut computer, "part.open", json!({ "part": "../../etc" })).await;
    assert_eq!(said["err"]["code"], "bad_request");
}

/// Pairs another computer, which says so when it pairs.
fn paired_computer(computer: &mut Computer, conn: u32) -> TestPhone {
    computer.phones.offer(0).unwrap();
    let (mut mac, secret) = (TestPhone::new(conn), computer.secret());
    assert!(mac.greet(computer, 0));
    let proof = b64(&label("nurb-pair-1", &secret));
    let out = mac.send(computer, "pair", json!({ "proof": proof, "name": "Studio Mac", "kind": "computer" }), 0);
    let paired = mac.hear(&out[0]);
    assert_eq!(paired["ok"]["name"], "Sam's MacBook");
    assert_eq!(paired["ok"]["computer"], true);
    mac
}

impl TestPhone {
    fn seal(&mut self, say: &Say) -> Vec<Vec<u8>> {
        self.channel.as_mut().unwrap().seal(say).unwrap()
    }

    /// Opens one frame: a JSON message, or a piece of a body as `(id, bytes)`.
    fn open(&mut self, put: &Put) -> Result<Value, (u32, Vec<u8>)> {
        let Put::Frame(_, frame) = put else { panic!("{put:?}") };
        let (kind, body) = heard(self.channel.as_mut().unwrap(), frame);
        if kind == 2 {
            return Err((u32::from_be_bytes(body[..4].try_into().unwrap()), body[4..].to_vec()));
        }
        Ok(serde_json::from_slice(&body).unwrap())
    }
}

#[tokio::test]
async fn a_paired_computer_uses_the_engine_and_a_phone_cannot() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let out = phone.send(&mut computer, "http", json!({ "method": "GET", "path": "/api/parts" }), 0);
    assert_eq!(phone.hear(&out[0])["err"]["code"], "bad_request");
    let out = phone.send(&mut computer, "ws.open", json!({}), 0);
    assert_eq!(phone.hear(&out[0])["err"]["code"], "bad_request");
    assert!(computer.desk.tunneled.lock().unwrap().is_empty());
    let hello = phone.get(&mut computer, "hello", json!({ "proto": 1 })).await;
    assert!(!hello["ok"]["ops"].as_array().unwrap().iter().any(|op| op == "http" || op == "ws.open"));

    let mut mac = paired_computer(&mut computer, 2);
    let state = computer.phones.state();
    assert_eq!((state.phones[0].computer, state.phones[1].computer), (false, true));

    // The body goes ahead of its request, in pieces, and the answer's body comes back the same way.
    let body: Vec<u8> = (0..CHUNK + 10).map(|i| i as u8).collect();
    for piece in body.chunks(CHUNK) {
        let frame = mac.seal(&Say::Chunk { id: 5, bytes: piece.to_vec() }).remove(0);
        assert!(computer.line.frame(2, &frame, 0).is_empty());
    }
    let headers = json!([["Content-Type", "application/json"], ["Mcp-Protocol-Version", "2026-07-28"], ["Mcp-Method", "tools/list"], ["Cookie", "taste=1"], ["Host", "evil.example"]]);
    let request = json!({ "id": 5, "op": "http", "args": { "method": "POST", "path": "/api/projects", "headers": headers, "size": body.len() } });
    for frame in mac.seal(&Say::Json(request)) {
        assert!(computer.line.frame(2, &frame, 0).is_empty());
    }
    let mut back = Vec::new();
    let reply = loop {
        let out = computer.finish().await;
        match mac.open(&out[0]) {
            Err((id, bytes)) => {
                assert_eq!(id, 5);
                back.extend_from_slice(&bytes);
            }
            Ok(reply) => break reply,
        }
    };
    assert_eq!(reply["id"], 5);
    assert_eq!((&reply["ok"]["status"], &reply["ok"]["size"]), (&json!(201), &json!(body.len() * 2)));
    assert_eq!(back, [body.as_slice(), body.as_slice()].concat());
    let tunneled = computer.desk.tunneled.lock().unwrap().remove(0);
    assert_eq!((tunneled.0.as_str(), tunneled.1.as_str()), ("POST", "/api/projects"));
    // Only what the engine needs goes on: never a cookie, and never a host to reach.
    assert_eq!(tunneled.2, [("Content-Type".into(), "application/json".into()), ("Mcp-Protocol-Version".into(), "2026-07-28".into()), ("Mcp-Method".into(), "tools/list".into())]);
    assert_eq!(tunneled.3, body);

    // A path that would reach somewhere else is refused before the engine sees it.
    for path in ["http://evil.example/", "//evil.example/x", "/a b"] {
        let request = json!({ "id": 6, "op": "http", "args": { "method": "GET", "path": path } });
        let frame = mac.seal(&Say::Json(request)).remove(0);
        let out = computer.line.frame(2, &frame, 0);
        assert_eq!(mac.hear(&out[0])["err"]["code"], "bad_request");
    }
    assert!(computer.desk.tunneled.lock().unwrap().is_empty());
}

#[tokio::test]
async fn a_paired_computer_hears_the_change_bus_until_it_ends() {
    let mut computer = Computer::new();
    let mut mac = paired_computer(&mut computer, 2);
    let out = mac.send(&mut computer, "ws.open", json!({}), 0);
    assert_eq!(mac.hear(&out[0])["ok"], json!({}));
    let mut heard = Vec::new();
    for _ in 0..4 {
        let out = computer.finish().await;
        heard.push(mac.hear(&out[0]));
    }
    assert_eq!(heard, [json!({ "ev": "ws.ready" }), json!({ "ev": "ws", "data": "one" }), json!({ "ev": "ws", "data": "two" }), json!({ "ev": "ws.end" })]);
}

#[test]
fn sweeping_a_connection_survives_a_broken_stderr_pipe() {
    use std::io::Write;
    use std::process::{Command, Stdio};

    const CHILD: &str = "NURB_BROKEN_STDERR_CHILD";
    if std::env::var_os(CHILD).is_some() {
        // Stderr is intentionally closed in this child, so mirror any panic onto stdout.
        std::panic::set_hook(Box::new(|info| {
            let _ = writeln!(std::io::stdout(), "{info}");
        }));
        let mut computer = Computer::new();
        computer.line.open(1, 0).unwrap();
        assert_eq!(computer.line.sweep(GREETING_MS + 1), [Put::Drop(1)]);
        return;
    }

    let (reader, writer) = std::io::pipe().unwrap();
    drop(reader);
    let test_name = std::thread::current()
        .name()
        .filter(|name| *name != "main")
        .map(str::to_owned)
        .unwrap_or_else(|| {
            let module = module_path!().split_once("::").map_or(module_path!(), |(_, rest)| rest);
            format!("{module}::sweeping_a_connection_survives_a_broken_stderr_pipe")
        });
    let child = Command::new(std::env::current_exe().unwrap())
        .args(["--exact", &test_name, "--nocapture"])
        .env(CHILD, "1")
        .stdout(Stdio::piped())
        .stderr(writer)
        .spawn()
        .unwrap();
    let output = child.wait_with_output().unwrap();
    let stdout = String::from_utf8_lossy(&output.stdout);
    assert!(
        output.status.success() && stdout.contains("1 passed"),
        "child failed ({:?}): {stdout}",
        output.status
    );
}

#[tokio::test]
async fn printers_only_expose_status_and_send_to_every_subscriber_without_chat() {
    let mut computer = Computer::new();
    let mut a = paired(&mut computer, 1);
    let mut b = paired(&mut computer, 2);
    let _off = paired(&mut computer, 3);
    computer.desk.reads.lock().unwrap().insert("/api/printers".into(), json!({
        "printers": [{"name":"bambu_a1"}],
        "machines": [{"id":"one","name":"Desk","host":"private","status":{"state":"printing","percent":62,"minutes_left":40,"file_name":"private"}}]
    }).to_string().into_bytes());
    assert_eq!(a.get(&mut computer, "printers.list", json!({})).await["ok"], json!({
        "printers": [{"id":"one","name":"Desk","status":{"state":"printing","percent":62,"minutes_left":40}}]
    }));
    for (phone, token) in [(&mut a, TOKEN.to_owned()), (&mut b, "bb".repeat(32))] {
        assert_eq!(phone.get(&mut computer, "alerts.set", json!({"token":token,"env":"sandbox"})).await["ok"], json!({}));
    }
    computer.phones.print_ended(true);
    assert!(computer.line.alerts(now()).is_empty());
    computer.line.print_alerts = Some(false);
    assert!(computer.line.alerts(now()).is_empty());
    computer.line.print_alerts = Some(true);
    for finished in [true, false] {
        computer.phones.print_ended(finished);
        let pushes = computer.line.alerts(now());
        assert_eq!(pushes.len(), 2);
        for push in pushes {
            let Put::Push(body) = push else { panic!() };
            let alert: Value = serde_json::from_str(&body).unwrap();
            assert_eq!(alert["kind"], if finished { "print_finished" } else { "print_stopped" });
            assert_eq!(alert["ref"].as_str().unwrap().len(), 32);
        }
    }
}

#[tokio::test]
async fn an_android_phone_gets_alerts_only_from_a_relay_that_reaches_it() {
    const GOOGLE: &str = "cT5_x-9aQkS0:APA91bHun4MxP5egoKMwt2KZFBaFUH-1RYqx_0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let mut computer = Computer::new();
    computer.phones.reaches(&json!({ "push": ["production"], "android": true }));
    let mut phone = paired(&mut computer, 1);
    let hello = phone.get(&mut computer, "hello", json!({ "proto": 1, "min": 1, "app": "1.0.0", "epoch": "", "after": 0 })).await;
    assert_eq!(hello["ok"]["alerts"], json!(["production", "android"]));
    // What an older relay says has no Android in it, and a list never does.
    computer.phones.reaches(&json!({ "push": ["production"] }));
    let hello = phone.get(&mut computer, "hello", json!({ "proto": 1, "min": 1, "app": "1.0.0", "epoch": "", "after": 0 })).await;
    assert_eq!(hello["ok"]["alerts"], json!(["production"]));
    for bad in [json!({ "token": GOOGLE, "env": "sandbox" }), json!({ "token": format!("{GOOGLE}/x"), "env": "android" }), json!({ "token": "short", "env": "android" }), json!({ "token": "a".repeat(1025), "env": "android" })] {
        assert_eq!(phone.get(&mut computer, "alerts.set", bad).await["err"]["code"], "bad_request");
    }
    for good in ["cXz5b0kMTe6-_x9aQkS0Wd", GOOGLE] {
        assert_eq!(phone.get(&mut computer, "alerts.set", json!({ "token": good, "env": "android" })).await["ok"], json!({}));
    }
    computer.phones.print_ended(true);
    computer.line.print_alerts = Some(true);
    assert!(computer.line.alerts(now()).is_empty(), "the relay has not said yet");
    computer.line.android = Some(true);
    let pushes = computer.line.alerts(now());
    let [Put::Push(body)] = &pushes[..] else { panic!() };
    let push: Value = serde_json::from_str(body).unwrap();
    assert_eq!((&push["env"], &push["token"], &push["kind"]), (&json!("android"), &json!(GOOGLE), &json!("print_finished")));
    // An older relay would end the connection over it, so nothing goes there and nothing waits.
    computer.line.android = Some(false);
    computer.phones.print_ended(false);
    assert!(computer.line.alerts(now()).is_empty());
    computer.line.android = Some(true);
    assert!(computer.line.alerts(now()).is_empty());
}

fn freezer(says: &[&str]) -> things::Offer {
    things::Offer {
        project: "p".into(),
        board: "pico".into(),
        name: "Freezer alarm".into(),
        called: "the freezer  alarm".into(),
        says: says.iter().map(|said| said.to_string()).collect(),
    }
}

const WARM: &[&str] = &["The freezer is getting warm.", "The freezer is cold again."];

impl Computer {
    /// What the relay hears about things now, each message as it is.
    fn relay_hears(&self, at: u64) -> Vec<Value> {
        self.phones.things.outgoing(at).iter().map(|text| serde_json::from_str(text).unwrap()).collect()
    }

    /// The relay takes the list that is due, and gives it back.
    fn relay_takes(&self) -> Value {
        let heard = self.relay_hears(now());
        let [list] = &heard[..] else { panic!("{heard:?}") };
        self.phones.answered(&json!({ "t": "senders", "id": list["id"], "status": 200 }), now());
        list["things"].clone()
    }
}

#[tokio::test]
async fn a_phone_is_offered_things_only_where_the_relay_passes_their_messages_on() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    let hello = json!({ "proto": 1 });
    let offers = |said: &Value| said["ok"]["ops"].as_array().unwrap().iter().filter(|op| op.as_str().unwrap().starts_with("things.")).count();
    let (thing, list) = computer.phones.thing_offer(freezer(WARM)).unwrap();
    assert_eq!(offers(&phone.get(&mut computer, "hello", hello.clone()).await), 0);
    // An older relay would end the connection over words it doesn't know.
    computer.phones.things.greeted(false);
    assert!(computer.relay_hears(now()).is_empty());
    assert_eq!(offers(&phone.get(&mut computer, "hello", hello.clone()).await), 0);

    computer.phones.things.lost();
    computer.phones.things.greeted(true);
    assert_eq!(offers(&phone.get(&mut computer, "hello", hello).await), 2);
    // Nobody is asked before the relay knows these very words.
    assert_eq!(phone.get(&mut computer, "things.list", json!({})).await["ok"], json!({ "things": [] }));
    let sent = computer.relay_takes();
    assert_eq!((&sent[0]["thing"], &sent[0]["list"], sent[0]["key"].as_str().unwrap().len()), (&json!(thing), &json!(list), 64));
    assert_eq!(
        phone.get(&mut computer, "things.list", json!({})).await["ok"]["things"],
        json!([{ "thing": thing, "list": list, "name": "Freezer alarm", "called": "the freezer alarm", "says": WARM }])
    );
    assert!(computer.relay_hears(now() + 1_000_000).is_empty(), "it is said once");
}

#[tokio::test]
async fn an_answer_counts_for_the_words_it_was_given_to() {
    let mut computer = Computer::new();
    let mut phone = paired(&mut computer, 1);
    computer.phones.things.greeted(true);
    let (thing, list) = computer.phones.thing_offer(freezer(WARM)).unwrap();
    computer.relay_takes();
    let shown = |computer: &Computer| {
        let things = computer.phones.state().things;
        (things[0].ready, things[0].yes.clone(), things[0].no.clone())
    };
    let sam = || vec!["Sam's iPhone".to_string()];
    let yes = json!({ "thing": thing, "list": list, "yes": true });
    for _ in 0..2 {
        assert_eq!(phone.get(&mut computer, "things.answer", yes.clone()).await["ok"], json!({}));
        assert_eq!(shown(&computer), (true, sam(), vec![]));
    }
    // Stopped on the phone later.
    phone.get(&mut computer, "things.answer", json!({ "thing": thing, "list": list, "yes": false })).await;
    assert_eq!(shown(&computer), (true, vec![], sam()));
    phone.get(&mut computer, "things.answer", yes.clone()).await;

    // The same words again are nothing new. Others are another question.
    assert_eq!(computer.phones.thing_offer(freezer(WARM)).unwrap(), (thing.clone(), list.clone()));
    assert!(computer.relay_hears(now()).is_empty());
    let (same, other) = computer.phones.thing_offer(freezer(&["The freezer is cold again.", "The freezer is getting warm."])).unwrap();
    assert!(same == thing && other != list, "the order is what the numbers mean");
    assert_eq!(phone.get(&mut computer, "things.list", json!({})).await["ok"], json!({ "things": [] }));
    phone.get(&mut computer, "things.answer", yes).await;
    assert_eq!(shown(&computer), (false, vec![], vec![]));
    let key = computer.relay_takes()[0]["key"].clone();
    phone.get(&mut computer, "things.answer", json!({ "thing": thing, "list": other, "yes": true })).await;
    assert_eq!(shown(&computer), (true, sam(), vec![]));

    // All of it is there after a restart, and the board's key is still the one it has.
    let again = Phones::new(computer.desk.clone(), Vault::File(computer.dir.join("key.json")), &computer.dir);
    again.things.greeted(true);
    let sent: Value = serde_json::from_str(&again.things.outgoing(now())[0]).unwrap();
    assert_eq!((&sent["things"][0]["key"], &sent["things"][0]["list"]), (&key, &json!(other)));
    assert_eq!(again.state().things[0].yes, sam());
    // And gone with the phone.
    let id = again.state().phones[0].id.clone();
    again.remove(&id).unwrap();
    assert!(again.state().things[0].yes.is_empty());
}

#[tokio::test]
async fn a_board_gets_its_key_once_the_relay_has_it_and_a_copy_that_failed_changes_nothing() {
    let mut computer = Computer::new();
    paired(&mut computer, 1);
    computer.phones.things.greeted(true);
    let (thing, _) = computer.phones.thing_offer(freezer(WARM)).unwrap();
    let first = computer.relay_takes()[0]["key"].clone();
    let give = |computer: &Computer| {
        let (phones, thing) = (computer.phones.clone(), thing.clone());
        tokio::spawn(async move { phones.thing_key(&thing).await })
    };
    let asked = give(&computer);
    until("the new key's hash", || computer.phones.things.inner_due()).await;
    assert!(!asked.is_finished());
    let sent = computer.relay_takes()[0]["key"].clone();
    let given = asked.await.unwrap().unwrap();
    assert_eq!(sent, json!(hex(&Sha256::digest(&given.key))));
    assert_eq!((given.key.len(), given.room), (43, hex(&computer.phones.identity().unwrap().room())));
    let kept = std::fs::read_to_string(computer.dir.join("things.json")).unwrap();
    assert!(!kept.contains(&given.key), "only its hash stays here");

    // A second try before the first one was settled, and neither got onto the board.
    let asked = give(&computer);
    until("another hash", || computer.phones.things.inner_due()).await;
    computer.relay_takes();
    asked.await.unwrap().unwrap();
    computer.phones.things.settle(&thing, false);
    assert_eq!(computer.relay_takes()[0]["key"], first);
    // This one did, and what is settled stays so.
    let asked = give(&computer);
    until("a third hash", || computer.phones.things.inner_due()).await;
    let third = computer.relay_takes()[0]["key"].clone();
    asked.await.unwrap().unwrap();
    computer.phones.things.settle(&thing, true);
    computer.phones.things.settle(&thing, false);
    assert!(computer.relay_hears(now()).is_empty());
    computer.phones.things.lost();
    computer.phones.things.greeted(true);
    assert_eq!(computer.relay_takes()[0]["key"], third);
}

#[tokio::test]
async fn without_the_relay_no_key_is_given_out() {
    let mut computer = Computer::new();
    paired(&mut computer, 1);
    let (thing, _) = computer.phones.thing_offer(freezer(WARM)).unwrap();
    let soon = std::time::Duration::from_millis(20);
    assert!(computer.phones.things.key(&thing, String::new(), soon).await.err().unwrap().contains("internet"));
    computer.phones.things.greeted(false);
    assert!(computer.phones.thing_key(&thing).await.err().unwrap().contains("right now"));
    assert!(computer.phones.thing_key("nothing").await.is_err());
}

#[test]
fn a_thing_taken_off_offline_is_told_to_the_relay_later_even_with_no_phone_left() {
    let mut computer = Computer::new();
    paired(&mut computer, 1);
    computer.phones.things.greeted(true);
    let (thing, _) = computer.phones.thing_offer(freezer(WARM)).unwrap();
    computer.relay_takes();
    computer.phones.things.lost();
    computer.phones.thing_off(&thing).unwrap();
    let id = computer.phones.state().phones[0].id.clone();
    computer.phones.remove(&id).unwrap();
    // nurb is closed before it is online again.
    let again = Phones::new(computer.desk.clone(), Vault::File(computer.dir.join("key.json")), &computer.dir);
    again.settled();
    assert!(again.wanted(), "it connects only to say so");
    // Not to a relay that doesn't take them now, where nothing is sent either.
    again.things.greeted(false);
    again.things.lost();
    assert!(!again.wanted());
    again.things.greeted(true);
    let hears = |at| again.things.outgoing(at).iter().map(|text| serde_json::from_str::<Value>(text).unwrap()).collect::<Vec<_>>();
    let sent = hears(0);
    assert_eq!(sent[0]["things"], json!([]));
    // One the relay couldn't take is sent again after a while, and one it never answered too.
    again.answered(&json!({ "t": "senders", "id": sent[0]["id"], "status": 502 }), 0);
    assert!(hears(29_000).is_empty() && again.wanted());
    assert_eq!(hears(700_000).len(), 1);
    assert_eq!(hears(1_400_000).len(), 1);
    again.answered(&json!({ "t": "senders", "id": sent[0]["id"], "status": 200 }), 0);
    assert!(!again.wanted() && hears(9_000_000).is_empty());
    let third = Phones::new(computer.desk.clone(), Vault::File(computer.dir.join("key.json")), &computer.dir);
    assert!(!third.wanted());
}

#[tokio::test]
async fn a_test_message_says_what_became_of_it() {
    let mut computer = Computer::new();
    paired(&mut computer, 1);
    let (thing, _) = computer.phones.thing_offer(freezer(WARM)).unwrap();
    assert_eq!(computer.phones.things.test(&thing).await.came, "failed", "not connected");
    computer.phones.things.greeted(true);
    computer.relay_takes();
    for (said, tells) in [
        (json!({ "status": 200, "phones": 2 }), "sent"),
        (json!({ "status": 200, "phones": 0 }), "nobody"),
        (json!({ "status": 409 }), "quiet"),
        (json!({ "status": 429 }), "failed"),
        (json!({ "status": 502 }), "failed"),
    ] {
        let (phones, id) = (computer.phones.clone(), thing.clone());
        let asked = tokio::spawn(async move { phones.things.test(&id).await });
        let mut heard = Vec::new();
        while heard.is_empty() {
            tokio::task::yield_now().await;
            heard = computer.relay_hears(now());
        }
        assert_eq!((&heard[0]["t"], &heard[0]["thing"]), (&json!("test"), &json!(thing)));
        let mut answer = said;
        (answer["t"], answer["id"]) = (json!("tested"), heard[0]["id"].clone());
        computer.phones.answered(&answer, now());
        assert_eq!(asked.await.unwrap(), things::Tested { came: tells, phones: if tells == "sent" { 2 } else { 0 } });
    }
}

#[test]
fn what_a_phone_could_not_show_whole_is_never_offered() {
    let computer = Computer::new();
    let long = "a".repeat(121);
    for says in [&[][..], &[" "], &[long.as_str()], &["x"; 21]] {
        assert!(computer.phones.thing_offer(freezer(says)).is_err());
    }
    assert!(computer.phones.thing_offer(things::Offer { name: "b".repeat(41), ..freezer(WARM) }).is_err());
    for board in 0..10 {
        computer.phones.thing_offer(things::Offer { board: board.to_string(), ..freezer(WARM) }).unwrap();
    }
    assert!(computer.phones.thing_offer(freezer(WARM)).unwrap_err().contains("Ten"));
    assert_eq!(computer.phones.state().things.len(), 10);
}

/// The window's press on one side, the engine's own half on the other, and the relay by hand.
#[tokio::test(flavor = "multi_thread")]
async fn a_press_brings_the_key_and_what_the_board_has_by_then_is_what_counts() {
    let (line, mut child, _log) = crate::private_line::tests::engine(
        "shows = {'title': 'Wi-Fi', 'fields': [{'name': 'password'}], 'buttons': [{'act': a, 'empty': True} for a in ('connect', 'off', 'test')]}\n\
         def do(exactly, act, words, stop, thing):\n    \
             if act == 'test': return {**shows, 'fields': [], 'title': f'{thing.came} {thing.phones}'}\n    \
             if act == 'connect': assert len(thing.key) == 43 and len(thing.room) == 64\n    \
             if words['password'] == 'early': raise private_line.No('The cable is out.')\n    \
             if act == 'connect': thing.there = True\n    \
             if words['password'] == 'late': raise private_line.No('No Wi-Fi.')\n\
         private_line.Line({'wifi': (lambda about: (shows, None), do)}).listen(line)",
    );
    let mut computer = Computer::new();
    paired(&mut computer, 1);
    computer.phones.things.greeted(true);
    let (thing, _) = computer.phones.thing_offer(freezer(WARM)).unwrap();
    let first = computer.relay_takes()[0]["key"].clone();
    let seen = |line: &crate::private_line::Line| line.ask(json!({ "what": "look", "kind": "wifi", "about": null }), std::time::Duration::from_secs(20)).unwrap()["ticket"].clone();
    let press = |act: &str, words: Value, wanted: bool| {
        let (line, phones, thing, ticket, act) = (line.clone(), computer.phones.clone(), thing.clone(), seen(&line), act.to_string());
        tokio::spawn(async move {
            crate::private_window::pressed(&line, Some((phones, thing)), json!({ "what": "do", "ticket": ticket, "act": act, "words": words }), || wanted).await
        })
    };
    for (word, wanted, says, there) in [("early", true, "The cable is out.", false), ("right", false, "Stopped.", false), ("late", true, "No Wi-Fi.", true), ("right", true, "", true)] {
        let pressed = press("connect", json!({ "password": word }), wanted);
        until("the key's hash", || computer.phones.things.inner_due()).await;
        let new = computer.relay_takes()[0]["key"].clone();
        let said = pressed.await.unwrap();
        assert_eq!(said.err().unwrap_or_default(), says);
        // What the relay believes after it is what the board has.
        if there {
            assert!(computer.relay_hears(now()).is_empty(), "{word}");
            computer.phones.things.lost();
            computer.phones.things.greeted(true);
            assert_eq!(computer.relay_takes()[0]["key"], new);
        } else {
            assert_eq!(computer.relay_takes()[0]["key"], first, "{word}");
        }
    }
    // A test goes to the relay from here, and the engine only finds the words for it.
    let pressed = press("test", json!({ "password": "" }), true);
    until("a test", || computer.phones.things.inner_asks()).await;
    let asked = computer.relay_hears(now()).remove(0);
    computer.phones.answered(&json!({ "t": "tested", "id": asked["id"], "status": 200, "phones": 2 }), now());
    assert_eq!(pressed.await.unwrap().unwrap()["shows"]["title"], "sent 2");
    // nurb.app hasn't heard from the board lately. It says hello, and the message goes out with the same press.
    let pressed = press("test", json!({ "password": "" }), true);
    for (status, phones) in [(409, 0), (200, 1)] {
        until("a test", || computer.phones.things.inner_asks()).await;
        let asked = computer.relay_hears(now()).remove(0);
        computer.phones.answered(&json!({ "t": "tested", "id": asked["id"], "status": status, "phones": phones }), now());
    }
    assert_eq!(pressed.await.unwrap().unwrap()["shows"]["title"], "sent 1");
    assert_eq!(computer.phones.things.find("p", "pico"), Some(thing.clone()));
    // Its Wi-Fi didn't come off, and then it did.
    assert!(press("off", json!({ "password": "early" }), true).await.unwrap().is_err());
    assert_eq!(computer.phones.state().things.len(), 1);
    press("off", json!({ "password": "" }), true).await.unwrap().unwrap();
    assert!(computer.phones.state().things.is_empty());
    assert_eq!(computer.relay_takes(), json!([]));
    child.kill().unwrap();
    child.wait().unwrap();
}
