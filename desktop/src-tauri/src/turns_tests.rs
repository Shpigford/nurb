use super::*;

/// One prompt the fake agent was given, and how the test ends it.
struct Asked {
    files: Vec<String>,
    text: String,
    done: oneshot::Sender<Result<String, String>>,
}

#[derive(Default)]
struct Fake {
    saved: Mutex<Option<(String, String)>>,
    parts: Mutex<HashMap<String, (String, String)>>,
    stored: Mutex<HashSet<String>>,
    /// What the next starts answer. Empty means a new session each time.
    starts: Mutex<VecDeque<Result<String, String>>>,
    /// Said through the sink before a start resolves.
    replay: Mutex<Vec<ChatEvent>>,
    started: Mutex<Vec<(String, Option<String>)>>,
    /// Holds a start open until the test lets it go.
    gate: Mutex<Option<oneshot::Receiver<()>>>,
    sinks: Mutex<Vec<Sink>>,
    asked: Mutex<VecDeque<Asked>>,
    cancelled: Mutex<Vec<String>>,
    closed: Mutex<Vec<String>>,
    selected: Mutex<Vec<Option<String>>>,
    posts: Mutex<Vec<(String, Value)>>,
    /// Every turn the engine was told is over.
    ended: Mutex<Vec<(String, Value)>>,
    refuse: Mutex<Option<String>>,
    /// What a user message's write answers.
    answer: Mutex<Value>,
    slow_prose: Mutex<Option<Duration>>,
    activity: Mutex<Vec<Activity>>,
    news: Mutex<Vec<News>>,
    title: Mutex<Option<String>>,
    bad_file: Mutex<Option<String>>,
    snapshot: Mutex<Value>,
    pdf: Mutex<serde_json::Value>,
    committing: Mutex<Option<oneshot::Receiver<()>>>,
    live_model: Option<String>,
    scans: Mutex<VecDeque<Result<String, String>>>,
    calls: Mutex<Vec<(String, Vec<String>, String)>>,
    scan_wait: Mutex<Option<oneshot::Receiver<()>>>,
    /// The library message its agent is still on, until the test lets it go.
    library: Mutex<Option<(String, oneshot::Receiver<()>)>>,
    /// What an answered size gives to tell the agent.
    say: Mutex<Option<String>>,
}

struct FakeHost(Arc<Fake>);

impl Host for FakeHost {
    fn start(&self, _: &str, agent: &str, resume: Option<String>, sink: Sink) -> Later<Result<String, String>> {
        let fake = self.0.clone();
        fake.started.lock().unwrap().push((agent.into(), resume));
        fake.sinks.lock().unwrap().push(sink.clone());
        let gate = fake.gate.lock().unwrap().take();
        Box::pin(async move {
            if let Some(gate) = gate {
                let _ = gate.await;
            }
            for event in std::mem::take(&mut *fake.replay.lock().unwrap()) {
                sink.send(event);
            }
            let count = fake.started.lock().unwrap().len();
            fake.starts.lock().unwrap().pop_front().unwrap_or(Ok(format!("session-{count}")))
        })
    }
    fn prompt(&self, _: &str, text: String, files: Vec<String>) -> Later<Result<String, String>> {
        let (done, wait) = oneshot::channel();
        self.0.asked.lock().unwrap().push_back(Asked { text, files, done });
        Box::pin(async move { wait.await.unwrap_or(Err("the agent went away".into())) })
    }
    fn cancel(&self, session: &str) {
        self.0.cancelled.lock().unwrap().push(session.into());
    }
    fn close(&self, session: &str) {
        self.0.closed.lock().unwrap().push(session.into());
    }
    fn answer(&self, _: &str, _: u32, _: String) -> Result<(), String> {
        Ok(())
    }
    fn check_files(&self, _: &str, _: &str, _: Vec<String>) -> Later<Result<(), String>> {
        let bad = self.0.bad_file.lock().unwrap().clone();
        Box::pin(async move { bad.map_or(Ok(()), Err) })
    }
    fn scan(&self, agent: &str, _: Option<String>, files: Vec<String>, ask: &str) -> Later<Result<String, String>> {
        self.0.calls.lock().unwrap().push((agent.into(), files.clone(), ask.into()));
        let wait = self.0.scan_wait.lock().unwrap().take();
        let fake = self.0.clone();
        Box::pin(async move {
            if let Some(wait) = wait {
                let _ = wait.await;
            }
            fake.scans.lock().unwrap().pop_front().unwrap_or(Ok("[]".into()))
        })
    }
    fn model(&self, agent: &str, _: &str) -> Option<String> {
        Some(self.0.live_model.clone().unwrap_or_else(|| format!("{agent}/picked")))
    }
    fn inspect(&self, agent: &str, model: String, image: crate::hardware::Image, ask: String) -> Later<Option<String>> {
        let files = match &image {
            crate::hardware::Image::Files(paths) => paths.clone(),
            crate::hardware::Image::Pages(pages) => pages.clone(),
            crate::hardware::Image::Render(_) => vec![],
        };
        self.0.calls.lock().unwrap().push((agent.into(), files, ask.clone()));
        let kind = crate::agents::AgentKind::parse(agent).unwrap();
        let fake = self.0.clone();
        let wait = fake.scan_wait.lock().unwrap().take();
        Box::pin(async move {
            if fake.live_model.is_some() {
                return crate::hardware::inspect(&crate::env::Launcher::resolve(std::env::temp_dir()), kind, model, image, &ask).await;
            }
            assert_eq!(model, format!("{}/picked", kind.id()));
            if let Some(wait) = wait { let _ = wait.await; }
            fake.scans.lock().unwrap().pop_front()?.ok()
        })
    }
    fn thumbnails(&self, files: Vec<String>) -> Later<Vec<Option<String>>> {
        Box::pin(async move { files.iter().map(|_| Some("data:image/png;base64,x".into())).collect() })
    }
    fn name(&self, agent: &str, text: String) -> Later<Option<String>> {
        self.0.calls.lock().unwrap().push((agent.into(), vec![], text));
        let title = self.0.title.lock().unwrap().clone();
        Box::pin(async move { title })
    }
    fn library_done(&self, message: String) -> Later<()> {
        let held = self.0.library.lock().unwrap().take();
        Box::pin(async move {
            if let Some((busy, wait)) = held {
                assert_eq!(busy, message);
                let _ = wait.await;
            }
        })
    }
    fn post(&self, path: String, body: Value) -> Later<Result<Value, String>> {
        let fake = self.0.clone();
        Box::pin(async move {
            if let Some(refused) = fake.refuse.lock().unwrap().clone() {
                return Err(refused);
            }
            if path.ends_with("/turn-ended") {
                fake.ended.lock().unwrap().push((path, body));
                return Err("an older engine has no such route".into());
            }
            if path.ends_with("/part-links") {
                fake.posts.lock().unwrap().push((path, body));
                return Err("no part called hook in this project".into());
            }
            let wait = if body["role"] == "assistant" { *fake.slow_prose.lock().unwrap() } else { None };
            if let Some(wait) = wait {
                tokio::time::sleep(wait).await;
            }
            if path.contains("/asks/") {
                let say = fake.say.lock().unwrap().clone();
                fake.posts.lock().unwrap().push((path, body));
                return Ok(json!({ "say": say }));
            }
            if path == "/api/pdf" {
                let pdf = fake.pdf.lock().unwrap().clone();
                return if pdf.is_null() { Err("this PDF can't be opened".into()) } else { Ok(pdf) };
            }
            if path.ends_with("/drawing") {
                fake.posts.lock().unwrap().push((path, body.clone()));
                return Ok(if body["files"].is_array() {
                    json!({"pages":["page1", "page2"],"ticket":"ticket","prompt":"Inspect the drawing."})
                } else {
                    fake.snapshot.lock().unwrap().clone()
                });
            }
            if path.ends_with("/review") {
                fake.posts.lock().unwrap().push((path, body.clone()));
                if !body["ticket"].is_null() {
                    let waiting = fake.committing.lock().unwrap().take();
                    if let Some(wait) = waiting { let _ = wait.await; }
                }
                return Ok(if body["stamp"].is_null() {
                    fake.snapshot.lock().unwrap().clone()
                } else if body["repair"] == true && body["ticket"].is_null() {
                    json!({"ticket":"verified"})
                } else {
                    json!({"note":body["verdict"]})
                });
            }
            if path == "/api/hardware/import" {
                let report = json!({"additions": body["items"], "duplicates": 1, "skipped": 2,
                    "clarify": [{"label":"untrusted label","reason":"What size?"}],
                    "unsupported": [{"label":"untrusted component","reason":"Unknown type"}]});
                fake.posts.lock().unwrap().push((path, body));
                return Ok(report);
            }
            let user = body["role"] == "user";
            fake.posts.lock().unwrap().push((path, body));
            Ok(if user { fake.answer.lock().unwrap().clone() } else { json!({}) })
        })
    }
    fn saved(&self, _: &str, chat: &str) -> Option<(String, String)> {
        if chat != PROJECT_CHAT { return self.0.parts.lock().unwrap().get(chat).cloned(); }
        self.0.saved.lock().unwrap().clone()
    }
    fn select(&self, _: &str, chat: &str, session: Option<String>) {
        if chat != PROJECT_CHAT {
            let mut parts = self.0.parts.lock().unwrap();
            if let Some(id) = &session {
                let agent = self.0.started.lock().unwrap().last().unwrap().0.clone();
                parts.insert(chat.into(), (id.clone(), agent));
                self.0.stored.lock().unwrap().insert(id.clone());
            } else {
                parts.remove(chat);
            }
        }
        self.0.selected.lock().unwrap().push(session);
    }
    fn is_stored(&self, session: &str) -> bool {
        self.0.stored.lock().unwrap().contains(session)
    }
    fn mark_stored(&self, session: &str) {
        self.0.stored.lock().unwrap().insert(session.into());
    }
    fn activity(&self, activity: Activity) {
        self.0.activity.lock().unwrap().push(activity);
    }
    fn news(&self, _: &str, news: News) {
        self.0.news.lock().unwrap().push(news);
    }
}

fn bench() -> (Arc<Fake>, Turns) {
    let fake = Arc::new(Fake::default());
    let turns = Turns::new(Arc::new(FakeHost(fake.clone())));
    (fake, turns)
}

fn said(text: &str, agent: &str) -> Message {
    Message {
        id: new_id(),
        text: text.into(),
        files: Vec::new(),
        agent: agent.into(),
        new_part: false,
        chat_id: None,
        whole_project: false,
        on_stage: None,
        from: None,
    }
}

async fn until<T>(what: &str, mut found: impl FnMut() -> Option<T>) -> T {
    for _ in 0..400 {
        if let Some(value) = found() {
            return value;
        }
        tokio::time::sleep(Duration::from_millis(5)).await;
    }
    panic!("never happened: {what}");
}

impl Fake {
    async fn next(&self) -> Asked {
        until("the agent was asked", || self.asked.lock().unwrap().pop_front()).await
    }
    fn say(&self, event: ChatEvent) {
        let sink = self.sinks.lock().unwrap().last().unwrap().clone();
        sink.send(event);
    }
    fn rows(&self) -> Vec<(String, String)> {
        self.posts
            .lock()
            .unwrap()
            .iter()
            .filter(|(path, _)| path.ends_with("/messages"))
            .map(|(_, body)| (body["role"].as_str().unwrap().into(), body["content"].as_str().unwrap().into()))
            .collect()
    }
}

async fn idle(project: &Project) {
    until("the project went idle", || (project.live().status.phase == Phase::Idle).then_some(())).await
}

fn text(text: &str) -> ChatEvent {
    ChatEvent::AgentText { text: text.into() }
}

fn tool(id: &str, title: &str, status: &str, part: Option<&str>) -> ChatEvent {
    ChatEvent::ToolCall {
        id: id.into(),
        title: title.into(),
        kind: "nurb".into(),
        status: status.into(),
        part_write: part.map(|name| PartWrite { project_id: "p1".into(), part_name: name.into() }),
        input: None,
        output: None,
        locations: Vec::new(),
    }
}

fn pair(role: &str, content: &str) -> (String, String) {
    (role.into(), content.into())
}

#[tokio::test]
async fn a_turn_and_its_queue_finish_with_nobody_watching() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    let watcher = project.watch(Box::new(|_| {}));
    project.send(said("a hook", "codex"));
    let first = fake.next().await;
    project.send(said("make it red", "codex"));
    project.unwatch(watcher);

    fake.say(text("Making "));
    fake.say(text("it."));
    first.done.send(Ok("end_turn".into())).unwrap();
    let second = fake.next().await;
    assert_eq!(second.text, "make it red");
    second.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    project.flush().await;
    assert_eq!(fake.rows(), [pair("user", "a hook"), pair("assistant", "Making it."), pair("user", "make it red")]);
    // One agent for both, and the library hears one stretch of work.
    assert_eq!(fake.started.lock().unwrap().len(), 1);
    let activity: Vec<_> = fake.activity.lock().unwrap().iter().map(|a| (a.busy, a.completed)).collect();
    assert_eq!(activity, [(true, false), (false, true)]);
}

#[tokio::test]
async fn a_screen_that_opens_mid_turn_sees_what_it_missed() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("a hook", "codex"));
    let asked = fake.next().await;
    fake.say(text("Making "));
    fake.say(text("it."));
    let seen = Arc::new(Mutex::new(Vec::new()));
    let hear = seen.clone();
    project.watch(Box::new(move |update| hear.lock().unwrap().push(serde_json::to_value(update).unwrap())));
    let first = seen.lock().unwrap()[0].clone();
    assert_eq!(first["type"], "snapshot");
    assert_eq!(first["status"]["phase"], "running");
    assert_eq!(first["entries"][0]["event"]["text"], "Making it.");
    fake.say(text(" Done."));
    assert_eq!(seen.lock().unwrap()[1]["entry"]["event"]["text"], " Done.");
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    // The finished block names its row, so a screen can hand over without a blink.
    let prose = seen.lock().unwrap().iter().find(|u| u["entry"]["event"]["type"] == "prose").cloned().unwrap();
    project.flush().await;
    let posts = fake.posts.lock().unwrap();
    assert_eq!(posts.last().unwrap().1["id"], prose["entry"]["row"]);
    assert_eq!(posts.last().unwrap().1["agent"], "codex");
    // And which model said it, for someone who switches between them.
    assert_eq!(posts.last().unwrap().1["model"], "codex/picked");
}

#[tokio::test]
async fn two_sends_at_once_start_one_agent() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    project.send(said("two", "codex"));
    fake.next().await.done.send(Ok("end_turn".into())).unwrap();
    assert_eq!(fake.next().await.text, "two");
    assert_eq!(fake.started.lock().unwrap().len(), 1);
}

#[tokio::test]
async fn a_repeated_send_is_one_turn() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    let message = said("a hook", "codex");
    project.send(message.clone());
    project.send(message.clone());
    fake.next().await.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    project.send(message);
    tokio::time::sleep(Duration::from_millis(30)).await;
    assert!(fake.asked.lock().unwrap().is_empty());
    assert_eq!(fake.rows(), [pair("user", "a hook")]);
}

#[tokio::test]
async fn a_signed_out_agent_leaves_no_message_and_no_part() {
    let (fake, turns) = bench();
    fake.starts.lock().unwrap().push_back(Err("auth_required: Codex is not signed in on this Mac".into()));
    let project = turns.project("p1");
    project.send(said("a hook", "codex"));
    until("the refusal", || project.live().status.trouble.clone()).await;
    idle(&project).await;
    assert!(fake.posts.lock().unwrap().is_empty());
    let back = project.reclaim(None);
    assert_eq!(back.len(), 1);
    assert_eq!(back[0].text, "a hook");
    assert!(project.reclaim(None).is_empty());
}

#[tokio::test]
async fn a_failed_turn_holds_the_queue() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "claude"));
    let asked = fake.next().await;
    project.send(said("two", "claude"));
    project.send(said("three", "claude"));
    asked.done.send(Err("You have hit your limit.".into())).unwrap();
    idle(&project).await;
    tokio::time::sleep(Duration::from_millis(30)).await;
    assert!(fake.asked.lock().unwrap().is_empty());
    {
        let live = project.live();
        assert_eq!(live.status.trouble.as_deref(), Some("You have hit your limit."));
        assert!(live.status.paused);
    }
    let back: Vec<_> = project.reclaim(None).into_iter().map(|m| m.text).collect();
    assert_eq!(back, ["two", "three"]);
    assert_eq!(fake.rows(), [pair("user", "one")]);
}

/// codex-acp sends a usage limit as a reply and then as the error, and a reply is signed nurb.
#[tokio::test]
async fn a_limit_said_as_a_reply_is_kept_only_as_the_named_failure() {
    let why = "You've hit your usage limit. Try again at 3pm.";
    for (before, kept) in [("", None), ("I'll make it taller.\n\n", Some("I'll make it taller."))] {
        let (fake, turns) = bench();
        let project = turns.project("p1");
        project.send(said("one", "codex"));
        let asked = fake.next().await;
        fake.say(ChatEvent::AgentText { text: format!("{before}{why}\n\n") });
        asked.done.send(Err(format!("ChatGPT error: {why}"))).unwrap();
        idle(&project).await;
        assert_eq!(project.live().status.trouble, Some(format!("ChatGPT error: {why}")));
        assert!(!project.now().1.iter().any(|entry| matches!(&entry.event, ChatEvent::AgentText { .. })));
        project.flush().await;
        let said: Vec<_> = fake.rows().into_iter().filter(|row| row.0 == "assistant").map(|row| row.1.trim().to_string()).collect();
        assert_eq!(said, kept.into_iter().collect::<Vec<_>>());
    }
}

#[tokio::test]
async fn stop_returns_the_queue_and_starts_nothing() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    let asked = fake.next().await;
    project.send(said("two", "codex"));
    project.send(said("three", "codex"));
    project.stop();
    assert_eq!(*fake.cancelled.lock().unwrap(), ["session-1"]);
    // An agent can finish cleanly in the moment it is stopped.
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    let back: Vec<_> = project.reclaim(None).into_iter().map(|m| m.text).collect();
    assert_eq!(back, ["two", "three"]);
    assert!(fake.asked.lock().unwrap().is_empty());
}

#[tokio::test]
async fn stop_before_the_agent_is_up_sends_nothing() {
    let (fake, turns) = bench();
    let (open, gate) = oneshot::channel();
    *fake.gate.lock().unwrap() = Some(gate);
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    until("the start", || fake.started.lock().unwrap().first().cloned()).await;
    project.stop();
    open.send(()).unwrap();
    idle(&project).await;
    assert!(fake.posts.lock().unwrap().is_empty());
    assert!(fake.asked.lock().unwrap().is_empty());
    assert_eq!(project.reclaim(None)[0].text, "one");
}

#[tokio::test]
async fn a_stopped_claude_is_gone_before_the_next_turn() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "claude"));
    let asked = fake.next().await;
    project.stop();
    asked.done.send(Ok("error_during_execution".into())).unwrap();
    tokio::time::sleep(Duration::from_millis(30)).await;
    assert_eq!(project.live().status.phase, Phase::Stopping);
    fake.say(ChatEvent::SessionError { message: "Stopped. The next message picks the conversation back up.".into() });
    idle(&project).await;
    project.send(said("two", "claude"));
    fake.next().await;
    assert_eq!(fake.started.lock().unwrap()[1], ("claude".into(), Some("session-1".into())));
}

#[tokio::test]
async fn a_dead_sessions_last_words_do_not_reach_the_next_one() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    let asked = fake.next().await;
    let old = fake.sinks.lock().unwrap()[0].clone();
    old.send(ChatEvent::SessionError { message: "Codex stopped unexpectedly.".into() });
    asked.done.send(Err("gone".into())).unwrap();
    idle(&project).await;
    project.send(said("two", "codex"));
    fake.next().await;
    old.send(text("late words"));
    old.send(ChatEvent::SessionError { message: "again".into() });
    let live = project.live();
    assert_eq!(live.status.session.as_deref(), Some("session-2"));
    assert!(live.text.is_empty());
    // Not a transcript the app can trust to resume: it crashed.
    assert_eq!(fake.started.lock().unwrap()[1].1, None);
}

#[tokio::test]
async fn earlier_words_land_before_the_next_message() {
    let (fake, turns) = bench();
    *fake.slow_prose.lock().unwrap() = Some(Duration::from_millis(80));
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    let asked = fake.next().await;
    project.send(said("two", "codex"));
    fake.say(text("first answer"));
    asked.done.send(Ok("end_turn".into())).unwrap();
    fake.next().await;
    assert_eq!(fake.rows(), [pair("user", "one"), pair("assistant", "first answer"), pair("user", "two")]);
}

#[tokio::test]
async fn prose_is_split_where_the_agent_turns_to_a_tool() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    let asked = fake.next().await;
    fake.say(text("Planning."));
    fake.say(tool("t1", "write_part_source", "in_progress", Some("hook")));
    fake.say(tool("t1", "write_part_source", "completed", Some("hook")));
    fake.say(tool("t1", "write_part_source", "completed", Some("hook")));
    fake.say(text("Built."));
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    project.flush().await;
    assert_eq!(fake.rows(), [pair("user", "one"), pair("assistant", "Planning."), pair("assistant", "Built.")]);
    let posts = fake.posts.lock().unwrap();
    let links: Vec<_> = posts.iter().filter(|(path, _)| path.ends_with("part-links")).collect();
    // Once per part and turn, filed under the message that asked for it. The engine refuses it, because the part has
    // another name by now, and the chat says nothing of that.
    assert!(!project.live().entries.iter().any(|entry| matches!(entry.event, ChatEvent::Note { .. })));
    assert_eq!(links.len(), 1);
    assert_eq!(links[0].1["part_name"], "hook");
    assert_eq!(links[0].1["turn_id"], posts[0].1["id"]);
    drop(posts);
    // The finished step goes with the words after it, so it cannot pile up.
    assert!(project.live().entries.iter().all(|entry| entry.row.is_some()));
}

#[tokio::test]
async fn the_driver_says_when_its_own_blocks_are_done() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "claude"));
    let asked = fake.next().await;
    fake.say(text("Making the shel"));
    fake.say(ChatEvent::Prose { text: "Making the shelf.".into() });
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    project.flush().await;
    assert_eq!(fake.rows(), [pair("user", "one"), pair("assistant", "Making the shelf.")]);
}

#[tokio::test]
async fn an_old_conversation_comes_over_once() {
    let (fake, turns) = bench();
    *fake.saved.lock().unwrap() = Some(("old".into(), "codex".into()));
    fake.starts.lock().unwrap().push_back(Ok("old".into()));
    *fake.replay.lock().unwrap() = vec![
        ChatEvent::UserText { text: "a hook".into() },
        text("Made "),
        tool("t1", "write_part_source", "completed", Some("hook")),
        text("it."),
        ChatEvent::UserText { text: "taller".into() },
    ];
    let project = turns.project("p1");
    project.watch(Box::new(|_| {}));
    // Typed while it comes over, so it waits its turn behind the old words.
    project.send(said("now red", "codex"));
    fake.next().await;
    {
        let posts = fake.posts.lock().unwrap();
        assert_eq!(posts[0].0, "/api/projects/p1/messages/import");
        assert_eq!(
            posts[0].1["messages"],
            json!([
                { "role": "user", "content": "a hook" },
                { "role": "assistant", "content": "Made it." },
                { "role": "user", "content": "taller" },
            ])
        );
        // A replayed write belongs to a turn long over, so it files no link.
        assert_eq!(posts.len(), 2);
        assert_eq!(posts[1].1["content"], "now red");
    }
    // The next launch finds it stored, and starts nothing until there is a message.
    let again = Turns::new(Arc::new(FakeHost(fake.clone())));
    again.project("p1").watch(Box::new(|_| {}));
    tokio::time::sleep(Duration::from_millis(30)).await;
    assert_eq!(fake.started.lock().unwrap().len(), 1);
}

#[tokio::test]
async fn a_resumed_stored_conversation_replays_nothing() {
    let (fake, turns) = bench();
    *fake.saved.lock().unwrap() = Some(("kept".into(), "codex".into()));
    fake.stored.lock().unwrap().insert("kept".into());
    fake.starts.lock().unwrap().push_back(Ok("kept".into()));
    *fake.replay.lock().unwrap() = vec![ChatEvent::UserText { text: "a hook".into() }, text("Made it.")];
    let project = turns.project("p1");
    project.send(said("red", "claude"));
    fake.next().await;
    // The agent that ran it answers, whatever the default is now.
    assert_eq!(fake.started.lock().unwrap()[0], ("codex".into(), Some("kept".into())));
    assert_eq!(fake.rows(), [pair("user", "red")]);
    assert!(project.live().entries.is_empty());
}

#[tokio::test]
async fn an_import_that_fails_is_tried_again() {
    let (fake, turns) = bench();
    *fake.saved.lock().unwrap() = Some(("old".into(), "codex".into()));
    fake.starts.lock().unwrap().push_back(Ok("old".into()));
    *fake.replay.lock().unwrap() = vec![text("Made it.")];
    *fake.refuse.lock().unwrap() = Some("the disk is full".into());
    let project = turns.project("p1");
    project.watch(Box::new(|_| {}));
    until("the refusal", || project.live().status.trouble.clone()).await;
    assert!(fake.stored.lock().unwrap().is_empty());
    assert_eq!(*fake.closed.lock().unwrap(), ["old"]);
    *fake.refuse.lock().unwrap() = None;
    fake.starts.lock().unwrap().push_back(Ok("old".into()));
    *fake.replay.lock().unwrap() = vec![text("Made it.")];
    project.send(said("red", "codex"));
    fake.next().await;
    assert!(fake.stored.lock().unwrap().contains("old"));
}

#[tokio::test]
async fn the_agent_is_told_what_is_on_screen_when_it_changes() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    let looking = |part: Option<&str>| Message {
        whole_project: true,
        on_stage: part.map(str::to_string),
        ..said("change it", "codex")
    };
    let mut heard = Vec::new();
    for part in [Some("bin"), Some("bin"), Some("lid"), None] {
        project.send(looking(part));
        let asked = fake.next().await;
        heard.push(asked.text.clone());
        asked.done.send(Ok("end_turn".into())).unwrap();
        idle(&project).await;
    }
    assert_eq!(heard[0], "change it\n\n(On screen: the \"bin\" part.)");
    assert_eq!(heard[1], "change it");
    assert_eq!(heard[2], "change it\n\n(On screen: the \"lid\" part.)");
    assert_eq!(heard[3], "change it\n\n(On screen: the whole project, no one part.)");
    // The transcript holds only what the person typed.
    assert!(fake.rows().iter().all(|(_, said)| said == "change it"));
}

#[tokio::test]
async fn a_new_part_is_named_and_shown() {
    let (fake, turns) = bench();
    *fake.answer.lock().unwrap() = json!({ "part": "new_part_2", "drafted": true });
    *fake.title.lock().unwrap() = Some("Drawer Bin".into());
    let project = turns.project("p1");
    let shown = Arc::new(Mutex::new(Vec::new()));
    let hear = shown.clone();
    project.watch(Box::new(move |update| {
        if let Update::PartStarted { name, .. } = update {
            hear.lock().unwrap().push(name);
        }
    }));
    project.send(Message { new_part: true, whole_project: true, ..said("a bin", "codex") });
    let asked = fake.next().await;
    assert!(asked.text.contains("filed as \"new_part_2\""));
    assert_eq!(*shown.lock().unwrap(), ["new_part_2"]);
    let titled = until("the title", || {
        fake.posts.lock().unwrap().iter().find(|(path, _)| path.ends_with("draft/title")).cloned()
    })
    .await;
    assert_eq!(titled.1, json!({ "part": "new_part_2", "title": "Drawer Bin" }));
}

#[tokio::test]
async fn signing_in_answers_the_message_already_said() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("a hook", "cursor"));
    fake.next().await.done.send(Err("auth_required: Cursor is not signed in on this Mac".into())).unwrap();
    idle(&project).await;
    assert!(project.live().status.retry);
    project.signed_in();
    assert_eq!(fake.next().await.text, "a hook");
    assert_eq!(fake.rows(), [pair("user", "a hook")]);
}

#[tokio::test]
async fn another_model_answers_the_message_the_first_one_refused() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("a hook", "codex"));
    fake.next().await.done.send(Err("model_refused: 5.5".into())).unwrap();
    idle(&project).await;
    assert!(turns.provider_change("codex", false).is_ok());
    // The refused model is not asked to sum the conversation up for the next one.
    assert!(project.live().status.session.is_none());
    project.signed_in();
    assert_eq!(fake.next().await.text, "a hook");
    assert_eq!(fake.rows(), [pair("user", "a hook")]);
    assert_eq!(fake.started.lock().unwrap().len(), 2);
}

#[tokio::test]
async fn a_model_lost_mid_conversation_hands_over_like_another_agent() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("a hook", "codex"));
    fake.next().await.done.send(Ok("done".into())).unwrap();
    idle(&project).await;
    project.send(said("wider", "codex"));
    fake.next().await.done.send(Err("model_refused: 5.5".into())).unwrap();
    idle(&project).await;
    project.signed_in();
    let again = fake.next().await;
    assert!(again.text.starts_with("wider") && again.text.contains("get_project"), "{}", again.text);
}

#[tokio::test]
async fn a_refused_file_goes_back_with_its_message() {
    let (fake, turns) = bench();
    *fake.bad_file.lock().unwrap() = Some("huge.png is too large to attach (over 10MB)".into());
    let project = turns.project("p1");
    project.send(Message { files: vec!["/tmp/huge.png".into()], ..said("this", "claude") });
    until("the refusal", || project.live().status.trouble.clone()).await;
    idle(&project).await;
    assert!(fake.started.lock().unwrap().is_empty());
    assert_eq!(project.reclaim(None)[0].files, ["/tmp/huge.png"]);
    *fake.bad_file.lock().unwrap() = None;
    project.send(Message { files: vec!["/tmp/hook.png".into()], ..said("this", "claude") });
    fake.next().await;
    let posts = fake.posts.lock().unwrap();
    assert_eq!(posts[0].1["files"], json!(["hook.png"]));
    assert_eq!(posts[0].1["thumbnails"], json!(["data:image/png;base64,x"]));
}

#[tokio::test]
async fn attachment_history_keeps_names_without_either_platforms_private_paths() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(Message {
        files: vec![
            r"C:\Users\Ada\Pictures\hook ü.png".into(),
            r"\\server\designs\bin.step".into(),
            "/Users/Ada/Pictures/bracket.png".into(),
            "loose.3mf".into(),
        ],
        ..said("these references", "claude")
    });
    let asked = fake.next().await;
    let posts = fake.posts.lock().unwrap();
    assert_eq!(posts[0].1["files"], json!(["hook ü.png", "bin.step", "bracket.png", "loose.3mf"]));
    drop(posts);
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
}

#[tokio::test]
async fn a_fresh_conversation_forgets_the_agent_and_waits_for_the_turn() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    let asked = fake.next().await;
    assert!(project.fresh(None, None).is_err());
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    project.fresh(Some("claude".into()), None).unwrap();
    assert_eq!(*fake.closed.lock().unwrap(), ["session-1"]);
    assert_eq!(fake.selected.lock().unwrap().last(), Some(&None));
    project.send(said("two", "codex"));
    fake.next().await;
    assert_eq!(fake.started.lock().unwrap()[1], ("claude".into(), None));
}

#[tokio::test]
async fn a_permission_is_answered_once() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    let _asked = fake.next().await;
    fake.say(ChatEvent::PermissionRequest { id: 7, title: "Run it".into(), options: Vec::new() });
    assert!(project.answer(7, "yes".into()).is_ok());
    assert!(project.live().status.permissions.is_empty());
    assert!(project.answer(7, "no".into()).is_err());
}

#[tokio::test]
async fn an_unwatched_agent_is_let_go_and_picked_back_up() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    fake.next().await.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    let turn = project.live().turns;
    // Something happened since, so this timer is stale.
    project.let_go(turn - 1);
    assert!(fake.closed.lock().unwrap().is_empty());
    let watcher = project.watch(Box::new(|_| {}));
    project.let_go(turn);
    assert!(fake.closed.lock().unwrap().is_empty());
    project.unwatch(watcher);
    project.let_go(turn);
    assert_eq!(*fake.closed.lock().unwrap(), ["session-1"]);
    project.send(said("two", "codex"));
    fake.next().await;
    assert_eq!(fake.started.lock().unwrap()[1].1.as_deref(), Some("session-1"));
}

#[tokio::test]
async fn signing_out_lets_go_of_that_agent_and_waits_for_a_running_turn() {
    let (fake, turns) = bench();
    let (codex, claude) = (turns.project("p1"), turns.project("p2"));
    codex.send(said("one", "codex"));
    fake.next().await.done.send(Ok("end_turn".into())).unwrap();
    idle(&codex).await;
    claude.send(said("two", "claude"));
    let running = fake.next().await;
    // A watched screen keeps it too: the account it started with is the reason to go.
    let _watcher = codex.watch(Box::new(|_| {}));

    assert!(turns.let_go_of("claude").is_err());
    assert!(fake.closed.lock().unwrap().is_empty());
    drop(turns.let_go_of("codex").unwrap());
    assert_eq!(*fake.closed.lock().unwrap(), ["session-1"]);

    running.done.send(Ok("end_turn".into())).unwrap();
    idle(&claude).await;
    drop(turns.let_go_of("claude").unwrap());
    assert_eq!(*fake.closed.lock().unwrap(), ["session-1", "session-2"]);
    codex.send(said("three", "codex"));
    fake.next().await;
    assert_eq!(fake.started.lock().unwrap()[2].1.as_deref(), Some("session-1"));
}

#[tokio::test]
async fn a_queued_message_can_be_taken_back() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    let asked = fake.next().await;
    let (second, third) = (said("two", "codex"), said("three", "codex"));
    project.send(second.clone());
    project.send(third);
    assert_eq!(project.unqueue(&second.id).unwrap().text, "two");
    assert!(project.unqueue(&second.id).is_none());
    asked.done.send(Ok("end_turn".into())).unwrap();
    assert_eq!(fake.next().await.text, "three");
}

#[tokio::test]
async fn a_deleted_project_ends_its_agent() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "codex"));
    let _asked = fake.next().await;
    assert_eq!(turns.working().len(), 1);
    turns.forget("p1");
    assert_eq!(*fake.closed.lock().unwrap(), ["session-1"]);
    assert!(turns.working().is_empty());
}

/// The tool's detail can be capped or come late, and the link must not depend on it.
#[test]
fn a_part_write_is_known_when_it_completes() {
    let update = |status: Option<&str>, part: Option<&str>| ChatEvent::ToolCallUpdate {
        id: "t1".into(),
        title: None,
        status: status.map(str::to_string),
        part_write: part.map(|name| PartWrite { project_id: "p1".into(), part_name: name.into() }),
        input: None,
        output: None,
        locations: Vec::new(),
    };
    let mut writes = HashMap::new();
    assert!(finished_write(&mut writes, &tool("t1", "write_part_source", "in_progress", None)).is_none());
    assert!(finished_write(&mut writes, &update(None, Some("stand"))).is_none());
    assert_eq!(finished_write(&mut writes, &update(Some("completed"), None)).unwrap().part_name, "stand");
    assert!(finished_write(&mut writes, &update(Some("completed"), None)).is_none());
    assert!(finished_write(&mut writes, &tool("t1", "mcp__nurb__edit_part_source", "in_progress", Some("lid"))).is_none());
    assert!(finished_write(&mut writes, &update(Some("failed"), None)).is_none());
    assert!(finished_write(&mut writes, &tool("t2", "run_build", "completed", Some("lid"))).is_none());
}

#[tokio::test]
async fn a_project_deleted_while_its_agent_starts_leaves_no_process() {
    let (fake, turns) = bench();
    let (open, gate) = oneshot::channel();
    *fake.gate.lock().unwrap() = Some(gate);
    turns.project("p1").send(said("one", "codex"));
    until("the start", || fake.started.lock().unwrap().first().cloned()).await;
    turns.forget("p1");
    open.send(()).unwrap();
    until("the close", || fake.closed.lock().unwrap().first().cloned()).await;
    assert!(fake.posts.lock().unwrap().is_empty());
}

#[tokio::test]
async fn letting_go_of_an_agent_that_already_left_keeps_its_conversation() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("one", "claude"));
    fake.next().await.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    fake.say(ChatEvent::SessionError { message: "Claude stopped unexpectedly (exit 1)".into() });
    let turn = project.live().turns;
    project.let_go(turn);
    assert_eq!(project.live().resume.as_deref(), Some("session-1"));
}

#[tokio::test]
async fn a_new_part_asked_for_again_is_still_a_new_part() {
    let (fake, turns) = bench();
    *fake.answer.lock().unwrap() = json!({ "part": "new_part", "drafted": true });
    let project = turns.project("p1");
    project.send(Message { new_part: true, whole_project: true, ..said("a lid", "cursor") });
    fake.next().await.done.send(Err("auth_required: Cursor is not signed in on this Mac".into())).unwrap();
    idle(&project).await;
    project.signed_in();
    assert!(fake.next().await.text.contains("filed as \"new_part\""));
}

#[tokio::test]
async fn what_waits_behind_a_new_part_is_about_it() {
    let (fake, turns) = bench();
    let (open, gate) = oneshot::channel();
    *fake.gate.lock().unwrap() = Some(gate);
    *fake.answer.lock().unwrap() = json!({ "part": "new_part", "drafted": true });
    let project = turns.project("p1");
    project.send(Message { new_part: true, whole_project: true, ..said("a hook", "codex") });
    project.send(Message { whole_project: true, ..said("make it 40", "codex") });
    open.send(()).unwrap();
    let first = fake.next().await;
    assert_eq!(project.live().status.queue[0].on_stage.as_deref(), Some("new_part"));
    // The agent's first write names the part, and the message follows the name.
    fake.say(tool("t1", "write_part_source", "completed", Some("hook")));
    first.done.send(Ok("end_turn".into())).unwrap();
    assert_eq!(fake.next().await.text, "make it 40\n\n(On screen: the \"hook\" part.)");
}

#[tokio::test]
async fn words_that_trail_a_turn_stay_out_of_the_next_answer() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("a", "codex"));
    fake.next().await.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    fake.say(text("late tail."));
    project.send(said("b", "codex"));
    let second = fake.next().await;
    fake.say(text("Answer b."));
    second.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    project.flush().await;
    assert_eq!(
        fake.rows(),
        [pair("user", "a"), pair("assistant", "late tail."), pair("user", "b"), pair("assistant", "Answer b.")]
    );
}

#[tokio::test]
async fn a_message_shows_from_the_moment_it_is_sent() {
    let (fake, turns) = bench();
    let (_open, gate) = oneshot::channel::<()>();
    *fake.gate.lock().unwrap() = Some(gate);
    let project = turns.project("p1");
    project.send(said("a hook", "codex"));
    assert_eq!(project.live().status.current.as_ref().unwrap().text, "a hook");
}

#[tokio::test]
async fn switching_agents_mid_chat_warns_the_user_and_briefs_the_new_agent_once() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("make a strip", "codex"));
    fake.next().await.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;

    let seen = Arc::new(Mutex::new(Vec::new()));
    let hear = seen.clone();
    project.watch(Box::new(move |update| hear.lock().unwrap().push(serde_json::to_value(update).unwrap())));

    project.fresh(Some("claude".into()), None).unwrap();
    let snapshot = seen.lock().unwrap().last().cloned().unwrap();
    assert_eq!(snapshot["type"], "snapshot");
    assert_eq!(snapshot["entries"][0]["event"]["type"], "note");
    assert!(snapshot["entries"][0]["event"]["text"]
        .as_str()
        .unwrap()
        .contains("Switched to Claude. This starts a fresh conversation"));

    // First turn to Claude carries the hidden handoff note; the stored user row does not.
    project.send(said("continue the strip", "claude"));
    let first = fake.next().await;
    assert!(first.text.starts_with("continue the strip\n\n"));
    assert!(first.text.contains("switched to you from ChatGPT"));
    assert!(first.text.contains("Call get_project and read_guide first"));
    first.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;

    // Second turn to Claude does not repeat the handoff note.
    project.send(said("make it thicker", "claude"));
    let second = fake.next().await;
    assert_eq!(second.text, "make it thicker");
    second.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    project.flush().await;
    assert_eq!(
        fake.rows(),
        [
            pair("user", "make a strip"),
            pair("user", "continue the strip"),
            pair("user", "make it thicker"),
        ]
    );
}

#[tokio::test]
async fn switching_agents_before_any_turn_emits_no_handoff() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.fresh(Some("codex".into()), None).unwrap();
    project.fresh(Some("claude".into()), None).unwrap();
    assert!(project.live().entries.is_empty());

    project.send(said("a hook", "claude"));
    let asked = fake.next().await;
    assert_eq!(asked.text, "a hook");
}

#[tokio::test]
async fn a_switch_handoff_survives_signing_in_to_the_new_agent() {
    let (fake, turns) = bench();
    *fake.saved.lock().unwrap() = Some(("old".into(), "codex".into()));
    fake.stored.lock().unwrap().insert("old".into());
    let project = turns.project("p1");

    project.fresh(Some("claude".into()), None).unwrap();
    project.send(said("keep going", "claude"));
    fake.next()
        .await
        .done
        .send(Err("auth_required: Claude is not signed in on this Mac".into()))
        .unwrap();
    idle(&project).await;

    project.signed_in();
    let retried = fake.next().await;
    assert!(retried.text.contains("switched to you from ChatGPT"));
}

#[tokio::test]
async fn a_message_already_in_the_transcript_is_not_asked_again() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    // The app closed on this one's answer, and the phone that wrote it sent it again.
    *fake.answer.lock().unwrap() = json!({ "repeated": true });
    let mut again = said("a hook", "codex");
    again.from = Some("phone".into());
    project.send(again);
    idle_after(&project).await;
    assert!(fake.asked.lock().unwrap().is_empty());
    let (status, _) = project.now();
    assert!(status.queue.is_empty() && status.trouble.is_none());
    // The project is idle a moment before it says so.
    let last = until("the end was told", || fake.activity.lock().unwrap().last().filter(|a| !a.busy).cloned()).await;
    assert!(!last.completed);
}

#[tokio::test]
async fn a_phones_message_never_reaches_an_agent_it_was_not_written_for() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("a hook", "codex"));
    let first = fake.next().await;
    let mut phones = said("in red", "claude");
    phones.from = Some("phone".into());
    let id = phones.id.clone();
    project.send(phones);
    first.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    assert!(fake.asked.lock().unwrap().is_empty());
    let (status, _) = project.now();
    assert!(!status.paused && status.trouble.is_some(), "nothing of this window's to take back");
    assert_eq!(project.returned("phone"), [id.clone()]);
    assert!(project.reclaim(None).is_empty() && !project.take_back(&id, "another phone"));
    assert!(!project.has(&id) && project.take_back(&id, "phone") && project.take_back(&id, "phone"));

    // What nobody took back never runs, whoever sends next and to whatever agent.
    let mut left = said("left behind", "codex");
    left.from = Some("phone".into());
    project.send(said("another", "codex"));
    let second = fake.next().await;
    project.send(left);
    project.stop();
    second.done.send(Ok("cancelled".into())).unwrap();
    idle(&project).await;
    project.fresh(Some("claude".into()), None).unwrap();
    project.send(said("start over", "claude"));
    let third = fake.next().await;
    assert!(third.text.starts_with("start over\n\n"), "the switch from Codex briefs Claude");
    third.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    assert!(fake.asked.lock().unwrap().is_empty());
}

#[tokio::test]
async fn a_message_taken_back_does_not_run_when_a_copy_arrives_late() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    let mut late = said("a hook", "codex");
    late.from = Some("phone".into());
    assert!(project.take_back(&late.id, "phone"), "it never arrived, so it will not run");
    project.send(late.clone());
    tokio::time::sleep(Duration::from_millis(30)).await;
    assert!(fake.asked.lock().unwrap().is_empty() && !project.has(&late.id));
    late.id = new_id();
    project.send(late.clone());
    fake.next().await;
    assert!(!project.take_back(&late.id, "phone"), "this one is running");
}

#[tokio::test]
async fn the_agent_hears_of_the_sizes_when_the_last_one_is_answered() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("a hook", "codex"));
    let first = fake.next().await;
    let answer = |message: Message| project.answer_size("ask", json!({ "size": "25", "unit": "mm" }), message);
    // It may still be asking, and an answer now would go back without the others.
    assert!(answer(said("", "codex")).await.is_err() && !fake.posts.lock().unwrap().iter().any(|(path, _)| path.contains("/asks/")));
    first.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    // One answer is written down, and others are still missing.
    assert_eq!(answer(said("", "codex")).await, Ok(None));
    assert_eq!(project.now().0.phase, Phase::Idle);
    // The last one goes to the agent, and nobody has to write. Again, for a reply that got lost.
    *fake.say.lock().unwrap() = Some("Rail width: 25 mm.".into());
    let last = said("", "codex");
    for _ in 0..2 {
        answer(last.clone()).await.unwrap();
    }
    let told = fake.next().await;
    assert_eq!(told.text, "Rail width: 25 mm.");
    told.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    let posts = fake.posts.lock().unwrap();
    assert!(posts.iter().any(|(_, body)| body["role"] == "user" && body["id"] == last.id.as_str() && body["content"] == "Rail width: 25 mm."));
}

/// Idle again, once something has started.
async fn idle_after(project: &Project) {
    until("a turn came and went", || (project.live().turns > 0 && project.live().status.phase == Phase::Idle).then_some(())).await
}

#[tokio::test]
async fn what_became_of_a_turn_is_said_once_and_a_stop_is_not_news() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    // Two messages and one part are one thing to tell.
    let one = said("a hook", "codex");
    project.send(one.clone());
    let first = fake.next().await;
    project.send(said("thanks", "codex"));
    fake.say(ChatEvent::PermissionRequest { id: 7, title: "Run it".into(), options: Vec::new() });
    first.done.send(Ok("end_turn".into())).unwrap();
    fake.next().await.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    let two = Message { on_stage: Some("hook".into()), ..said("how tall is it", "codex") };
    project.send(two.clone());
    fake.next().await.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    let three = said("taller", "codex");
    project.send(three.clone());
    fake.next().await.done.send(Err("You have hit your limit.".into())).unwrap();
    idle(&project).await;
    project.send(said("wider", "codex"));
    let stopped = fake.next().await;
    project.stop();
    stopped.done.send(Ok("cancelled".into())).unwrap();
    idle(&project).await;
    until("the news", || (fake.news.lock().unwrap().len() >= 5).then_some(())).await;
    assert_eq!(*fake.news.lock().unwrap(), [
        News::Asked,
        News::Done { since: one.id, part: None },
        News::Done { since: two.id, part: two.on_stage },
        News::Failed { since: three.id, part: None },
        News::Stopped,
    ]);
}

#[tokio::test]
async fn a_queued_new_part_starts_a_clean_session_only_when_its_turn_arrives() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("change the clip", "claude"));
    let prior = fake.next().await;
    fake.say(text("Clip adjusted."));
    project.send(Message { new_part: true, chat_id: Some("hook-id".into()), whole_project: true, ..said("make a hook", "claude") });
    assert!(fake.closed.lock().unwrap().is_empty());
    *fake.answer.lock().unwrap() = json!({ "part": "new_part", "drafted": true });
    prior.done.send(Ok("end_turn".into())).unwrap();
    let first = fake.next().await;
    assert!(first.text.contains("filed as \"new_part\""));
    assert_eq!(fake.activity.lock().unwrap().last().unwrap().chat_id.as_deref(), Some("hook-id"));
    assert_eq!(*fake.closed.lock().unwrap(), ["session-1"]);
    assert_eq!(fake.started.lock().unwrap()[1], ("claude".into(), None));
    assert!(project.now().1.is_empty());
    assert!(fake.rows().contains(&pair("assistant", "Clip adjusted.")));
    project.send(Message { chat_id: Some("hook-id".into()), ..said("make it taller", "claude") });
    first.done.send(Ok("end_turn".into())).unwrap();
    let next = fake.next().await;
    assert_eq!(next.text, "make it taller");
    assert_eq!(fake.started.lock().unwrap().len(), 2);
    next.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
}

#[tokio::test]
async fn a_starter_skips_the_saved_session_without_creating_a_second_part() {
    let (fake, turns) = bench();
    *fake.saved.lock().unwrap() = Some(("old".into(), "codex".into()));
    let project = turns.project("p1");
    project.send(Message {
        chat_id: Some("bin-id".into()), whole_project: true, on_stage: Some("bin".into()), ..said("taller", "codex")
    });
    let first = fake.next().await;
    assert!(first.text.contains("On screen: the \"bin\" part"));
    assert_eq!(fake.started.lock().unwrap()[0].1, None);
    assert!(fake.posts.lock().unwrap()[0].1.get("new_part").is_none());
    first.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
}

#[tokio::test]
async fn overview_starts_apart_from_legacy_chat_and_posts_without_a_part() {
    let (fake, turns) = bench();
    *fake.saved.lock().unwrap() = Some(("legacy".into(), "claude".into()));
    let project = turns.project("p1");
    for resume in [None, Some("session-1".to_string())] {
        project.send(Message { chat_id: Some("p1".into()), whole_project: true, ..said("all parts", "codex") });
        let turn = fake.next().await;
        assert_eq!(fake.started.lock().unwrap().last().unwrap(), &("codex".into(), resume));
        fake.say(text("Done."));
        turn.done.send(Ok("end_turn".into())).unwrap();
        idle(&project).await;
        project.flush().await;
        assert!(fake.posts.lock().unwrap().iter().rev().take(2).all(|(_, body)| body.get("chat_id") == Some(&Value::Null)));
        project.focus(Some("hook"), false);
    }
}

#[tokio::test]
async fn reopening_a_part_resumes_its_agent_and_files_both_sides_together() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    for (id, agent) in [("hook", "claude"), ("bin", "codex"), ("hook", "codex")] {
        project.send(Message { chat_id: Some(id.into()), ..said("adjust", agent) });
        let turn = fake.next().await;
        project.focus(Some("other"), false);
        assert_eq!(project.now().0.chat_id.as_deref(), Some(id));
        fake.say(text("Done."));
        turn.done.send(Ok("end_turn".into())).unwrap();
        idle(&project).await;
        project.flush().await;
        let posts = fake.posts.lock().unwrap();
        assert!(posts.iter().rev().take(2).all(|(_, body)| body["chat_id"] == id));
    }
    assert_eq!(fake.started.lock().unwrap()[2], ("claude".into(), Some("session-1".into())));
    assert!(project.fresh(None, Some("bin")).is_err());
    project.fresh(None, Some("hook")).unwrap();
    assert!(fake.parts.lock().unwrap().contains_key("bin"));
    assert!(!fake.parts.lock().unwrap().contains_key("hook"));
}

#[tokio::test]
async fn stopping_one_part_returns_each_draft_to_its_own_composer() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("mounts", "codex"));
    let turn = fake.next().await;
    project.send(Message { chat_id: Some("hook".into()), ..said("taller", "codex") });
    project.send(said("change spacing", "codex"));
    project.stop();
    turn.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    assert_eq!(project.reclaim(None)[0].text, "change spacing");
    assert!(project.now().0.paused);
    assert_eq!(project.reclaim(Some("hook"))[0].text, "taller");
    assert!(!project.now().0.paused);
}

#[tokio::test]
async fn library_keeps_its_exchange_separate_from_part_chats() {
    let (fake, turns) = bench();
    let library = turns.project(LIBRARY);
    let watcher = library.watch(Box::new(|_| {}));
    library.send(said("make a clip", "codex"));
    let asked = fake.next().await;
    assert_eq!(asked.text, "make a clip");
    library.unwatch(watcher);
    fake.say(tool("a", "create_project", "completed", None));
    fake.say(tool("b", "write_part_source", "completed", Some("clip")));
    fake.say(text("Made a clip."));
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&library).await;
    library.flush().await;
    assert_eq!(fake.rows(), [pair("user", "make a clip"), pair("assistant", "Made a clip.")]);
    assert!(fake.posts.lock().unwrap().iter().all(|(path, _)| path.ends_with("/library/messages")));
    assert!(turns.project("p1").live().entries.is_empty());
}

#[tokio::test]
async fn each_library_message_ends_before_the_next_one_starts() {
    let (fake, turns) = bench();
    let library = turns.project(LIBRARY);
    library.send(said("make a clip", "codex"));
    let first = fake.next().await;
    library.send(said("which printers?", "codex"));
    first.done.send(Ok("end_turn".into())).unwrap();
    let second = fake.next().await;
    // A part the first one made stops showing the library's turn here.
    let heard: Vec<_> = fake.activity.lock().unwrap().iter().map(|a| (a.busy, a.completed)).collect();
    assert_eq!(heard, [(true, false), (false, true), (true, false)]);
    second.done.send(Ok("end_turn".into())).unwrap();
    idle(&library).await;
}

#[tokio::test]
async fn the_engine_hears_how_each_turn_ended() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("make a clip", "codex"));
    fake.next().await.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    project.send(said("thicker", "codex"));
    let asked = fake.next().await;
    project.stop();
    asked.done.send(Ok("cancelled".into())).unwrap();
    idle(&project).await;
    project.flush().await;
    let library = turns.project(LIBRARY);
    library.send(said("make a hook", "codex"));
    fake.next().await.done.send(Err("limit".into())).unwrap();
    idle(&library).await;
    library.flush().await;
    let ended = fake.ended.lock().unwrap().clone();
    let told: Vec<_> = ended.iter().map(|(path, body)| (path.as_str(), body["completed"] == true)).collect();
    assert_eq!(told, [
        ("/api/projects/p1/turn-ended", true),
        ("/api/projects/p1/turn-ended", false),
        ("/api/projects/library/turn-ended", false),
    ]);
    // Each under the message it answered, which is what the engine knows a sketch by.
    let first = fake.posts.lock().unwrap()[0].1["id"].clone();
    assert_eq!(ended[0].1["turn"], first);
    // The window tells a stop from a failure.
    let stops: Vec<_> = fake.activity.lock().unwrap().iter().filter(|a| !a.busy).map(|a| (a.completed, a.stopped)).collect();
    assert_eq!(stops, [(true, false), (false, true), (false, false)]);
    // An engine too old to know the route is no trouble of the person's.
    assert!(!project.now().1.iter().any(|entry| matches!(entry.event, ChatEvent::Note { .. })));
}

#[tokio::test]
async fn a_part_waits_for_the_library_and_hears_what_was_said_there() {
    let (fake, turns) = bench();
    let (done, wait) = oneshot::channel();
    *fake.library.lock().unwrap() = Some(("lib1".into(), wait));
    *fake.answer.lock().unwrap() = json!({ "library": { "turn": "lib1", "said": [{ "role": "user", "content": "make a clip" }] } });
    let project = turns.project("p1");
    project.send(said("make it red", "codex"));
    // Kept at once, and not sent while the library's agent is still on the part.
    until("the row", || (!fake.rows().is_empty()).then_some(())).await;
    tokio::time::sleep(Duration::from_millis(50)).await;
    assert!(fake.asked.lock().unwrap().is_empty());
    done.send(()).unwrap();
    let asked = fake.next().await;
    assert!(asked.text.starts_with("make it red") && asked.text.contains("make a clip"));
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;

    // Stop works while it waits.
    let (_hold, wait) = oneshot::channel();
    *fake.library.lock().unwrap() = Some(("lib1".into(), wait));
    project.send(said("and blue", "codex"));
    until("the second row", || (fake.rows().len() > 1).then_some(())).await;
    tokio::time::sleep(Duration::from_millis(50)).await;
    project.stop();
    idle(&project).await;
    assert!(fake.asked.lock().unwrap().is_empty());
}

#[tokio::test]
async fn an_agent_hears_what_the_person_did_to_the_part_since_its_last_turn() {
    let (fake, turns) = bench();
    *fake.answer.lock().unwrap() = json!({ "by_person": ["You added a 4 mm hole on the top."] });
    let project = turns.project("p1");
    project.send(said("make it wider", "codex"));
    let asked = fake.next().await;
    assert!(asked.text.starts_with("make it wider") && asked.text.contains("You added a 4 mm hole on the top."));
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    *fake.answer.lock().unwrap() = json!({});
    project.send(said("and taller", "codex"));
    let asked = fake.next().await;
    assert!(!asked.text.contains("4 mm hole"));
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
}

#[tokio::test]
async fn chat_imports_labeled_photos_before_prompt_even_if_one_batch_failed() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    let item = json!({"kind":"washer","size":"M3","style":"lock"});
    fake.scans.lock().unwrap().extend([Err("unreadable".into()), Ok(json!([item]).to_string())]);
    project.send(Message {
        files: (0..5).map(|i| format!("{i}.JPG")).collect(),
        ..said("my kit", "codex")
    });
    let asked = fake.next().await;
    assert!(!project.live().status.scanning);
    assert!(asked.text.contains("Added 1 size"));
    assert!(asked.text.contains("Skipped 2"));
    assert!(!asked.text.contains("untrusted"));
    assert!(project.live().entries.iter().any(|entry| matches!(
        &entry.event,
        ChatEvent::Note { text } if text.contains("Needs clarification (1)")
            && text.contains("untrusted label. What size?")
            && text.contains("Unsupported (1)")
            && text.contains("untrusted component. Unknown type")
    )));
    assert!(asked.text.contains("already saved"));
    assert!(asked.text.contains("Retry in Settings"));
    assert!(fake.posts.lock().unwrap().contains(&("/api/hardware/import".into(), json!({"items":[item],"save":true}))));
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
}

#[tokio::test]
async fn stopping_during_a_scan_neither_imports_nor_prompts() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    let (_hold, wait) = oneshot::channel();
    *fake.scan_wait.lock().unwrap() = Some(wait);
    fake.scans.lock().unwrap().push_back(Ok(json!([{"kind":"nut","size":"M3"}]).to_string()));
    project.send(Message { files: vec!["kit.jpg".into()], ..said("my kit", "codex") });
    until("scan", || fake.scan_wait.lock().unwrap().is_none().then_some(())).await;
    assert!(project.live().status.scanning);
    project.stop();
    idle(&project).await;
    assert!(fake.asked.lock().unwrap().is_empty());
    assert!(!fake.posts.lock().unwrap().iter().any(|(path, _)| path == "/api/hardware/import"));
}

#[path = "turns/photo_tests.rs"]
mod photo_tests;

#[path = "turns/review_tests.rs"]
mod review_tests;

#[tokio::test]
async fn a_turn_goes_on_under_its_conversations_new_id() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("a clicker", "codex"));
    let turn = fake.next().await;
    project.send(said("rounder", "codex"));
    // The agent wrote a second part, so the part on its own is one of a project's now.
    project.moved(None, "badge");
    // Then an assembly took both in. A late word about the old id changes nothing.
    project.moved(Some("badge"), "clicker");
    project.moved(None, "badge");
    let (status, _) = project.now();
    assert_eq!((status.chat_id.as_deref(), status.phase), (Some("clicker"), Phase::Running));
    fake.say(text("Done."));
    turn.done.send(Ok("end_turn".into())).unwrap();
    let next = fake.next().await;
    assert_eq!(fake.started.lock().unwrap().len(), 1, "what waited goes to the same agent, which remembers");
    project.flush().await;
    {
        let posts = fake.posts.lock().unwrap();
        let filed: Vec<_> = posts.iter().map(|(_, body)| (body["content"].clone(), body["chat_id"].clone())).collect();
        assert_eq!(filed[1..], [(json!("Done."), json!("clicker")), (json!("rounder"), json!("clicker"))]);
    }
    project.stop();
    next.done.send(Ok("cancelled".into())).unwrap();
    idle(&project).await;
    // The project is idle a moment before it says so.
    let last = until("the end was told", || fake.activity.lock().unwrap().last().filter(|a| !a.busy).cloned()).await;
    assert_eq!((last.chat_id.as_deref(), last.busy, last.stopped), (Some("clicker"), false, true));
    assert!(last.message.is_some());
    assert!(turns.working().is_empty());
}

#[tokio::test]
async fn an_idle_conversation_takes_its_agent_along_unless_the_new_id_has_one() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    // One from before the app opened belongs to nobody in particular.
    project.moved(None, "hook");
    assert!(!fake.parts.lock().unwrap().contains_key("hook"));
    for (from, to, agent) in [("badge", "clicker", "session-1"), ("star", "clicker", "session-1")] {
        project.send(Message { chat_id: Some(from.into()), ..said("rounder", "codex") });
        fake.next().await.done.send(Ok("end_turn".into())).unwrap();
        idle(&project).await;
        project.moved(Some(from), to);
        assert_eq!(project.now().0.chat_id.as_deref(), Some(to));
        assert_eq!(fake.parts.lock().unwrap()[to].0, agent);
    }
}
