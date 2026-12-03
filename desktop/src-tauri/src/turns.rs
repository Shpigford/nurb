//! Who runs a chat turn. One runner per project owns the conversation from the
//! send to the last word: the session, the queue, what the agent is saying right
//! now, and writing both sides into the project's transcript.
//!
//! A screen is only a client. It asks for a snapshot, hears what changes after it,
//! and can go away mid-turn without ending anything. The project's transcript is
//! the record; a snapshot holds only what has not reached it yet.

use std::collections::{HashMap, HashSet, VecDeque};
use std::future::Future;
use std::pin::Pin;
use std::sync::{Arc, Mutex, MutexGuard, Weak};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use tauri::ipc::Channel;
use tauri::{AppHandle, Manager, State};
use tokio::sync::{mpsc, oneshot, Notify};

use crate::acp::{ChatEvent, PartWrite, PermissionChoice, Sink, PROJECT_CHAT};

/// How long an agent nobody is watching stays up after its last turn. Its
/// conversation is on disk, so the next message picks it back up.
const IDLE: Duration = Duration::from_secs(600);

/// A stopped Claude exits, and the next turn must not go to the one still leaving.
const LEAVING: Duration = Duration::from_secs(5);

/// How many sent ids are remembered, to know a repeat.
const SEEN: usize = 200;

pub(crate) type Later<T> = Pin<Box<dyn Future<Output = T> + Send>>;

/// Everything a turn needs from the rest of the app, so the runner's rules can be
/// tested against an agent and a serve that are not there.
pub(crate) trait Host: Send + Sync + 'static {
    fn start(&self, project: &str, agent: &str, resume: Option<String>, sink: Sink) -> Later<Result<String, String>>;
    fn prompt(&self, session: &str, text: String, files: Vec<String>) -> Later<Result<String, String>>;
    fn cancel(&self, session: &str);
    fn close(&self, session: &str);
    fn answer(&self, session: &str, request: u32, option: String) -> Result<(), String>;
    fn check_files(&self, agent: &str, files: Vec<String>) -> Later<Result<(), String>>;
    fn thumbnails(&self, files: Vec<String>) -> Later<Vec<Option<String>>>;
    fn name(&self, agent: &str, text: String) -> Later<Option<String>>;
    fn post(&self, path: String, body: Value) -> Later<Result<Value, String>>;
    /// The conversation this project was last in, and the agent that ran it.
    fn saved(&self, project: &str) -> Option<(String, String)>;
    fn select(&self, project: &str, session: Option<String>);
    fn is_stored(&self, session: &str) -> bool;
    fn mark_stored(&self, session: &str);
    fn activity(&self, activity: Activity);
}

/// One thing a person sent. The id is made by whoever sent it and becomes the
/// transcript row's, so a send repeated after a lost answer is one message.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Message {
    pub(crate) id: String,
    pub(crate) text: String,
    #[serde(default)]
    pub(crate) files: Vec<String>,
    /// Who answers when this project has no conversation yet.
    pub(crate) agent: String,
    /// Starts a new part in a folder.
    #[serde(default)]
    pub(crate) new_part: bool,
    /// A folder's conversation covers all its parts, so the agent is told which one
    /// was on screen whenever that changes.
    #[serde(default)]
    pub(crate) whole_project: bool,
    #[serde(default)]
    pub(crate) on_stage: Option<String>,
}

#[derive(Clone, Copy, PartialEq, Debug, Serialize)]
#[serde(rename_all = "lowercase")]
pub(crate) enum Phase {
    Idle,
    /// Bringing over a conversation the agent kept for itself.
    Restoring,
    /// The message is being checked and the agent started. Nothing is out yet.
    Starting,
    Running,
    Stopping,
}

#[derive(Clone, Serialize)]
pub(crate) struct Permission {
    id: u32,
    title: String,
    options: Vec<PermissionChoice>,
}

/// Everything about a turn except what the agent is saying.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Status {
    agent: Option<String>,
    session: Option<String>,
    phase: Phase,
    /// Milliseconds since the epoch, when this phase began.
    since: u64,
    /// The message this turn is about, for a screen to show before its row lands.
    current: Option<Message>,
    queue: Vec<Message>,
    /// The queue waits for a person: the turn ahead of it was stopped or failed.
    paused: bool,
    permissions: Vec<Permission>,
    /// Why the last turn did not finish, in the agent's or the app's own words.
    trouble: Option<String>,
    /// The last message is in the transcript and unanswered, so signing in can
    /// send it again without saying it twice.
    retry: bool,
}

#[derive(Clone, Serialize)]
pub(crate) struct Entry {
    at: u64,
    /// The transcript row a finished block of prose is being written to.
    #[serde(skip_serializing_if = "Option::is_none")]
    row: Option<String>,
    event: ChatEvent,
}

#[derive(Clone, Serialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub(crate) enum Update {
    Snapshot { status: Status, entries: Vec<Entry> },
    Status { status: Status },
    Event { entry: Entry },
    /// A folder's new part has its row, so a screen can show it.
    PartStarted { name: String },
}

/// What the rest of the app hears, for the library's cards and the finishing sound.
#[derive(Clone, Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Activity {
    pub(crate) project_id: String,
    pub(crate) agent: String,
    pub(crate) busy: bool,
    pub(crate) completed: bool,
}

type Watcher = Box<dyn Fn(Update) + Send + Sync>;

enum Job {
    Post { path: String, body: Value },
    Flush(oneshot::Sender<()>),
}

/// How a turn ended.
enum End {
    Done,
    /// Nothing reached the transcript or the agent, so the message goes back.
    Unsent(Option<String>),
    /// The message is in the transcript, and the agent did not finish with it.
    Failed(Option<String>),
}

struct Live {
    status: Status,
    entries: Vec<Entry>,
    watchers: HashMap<u32, Watcher>,
    next_watcher: u32,
    /// Which session may speak. A dead one's last words must not reach the next.
    epoch: u64,
    /// Counts turns, so an idle timer knows whether anything happened since.
    turns: u64,
    resume: Option<String>,
    stopped: bool,
    /// Prose streamed and not yet written down.
    text: String,
    /// What a resuming agent replays. Some only while one is starting.
    replay: Option<Vec<(&'static str, String)>>,
    /// The part the agent was last told is on screen.
    told: Option<Option<String>>,
    turn_id: Option<String>,
    /// The folder part the current message started, by the name it has now.
    started: Option<String>,
    writes: HashMap<String, Option<PartWrite>>,
    linked: HashSet<String>,
    last: Option<Message>,
    seen: VecDeque<String>,
    /// The last agent that actually ran a turn (or owned the saved session) in
    /// this project, so switching to another agent mid-project can warn the user
    /// and brief the new agent on its first turn.
    last_agent: Option<String>,
    /// Set when `fresh` switches away from `last_agent`, cleared once a turn
    /// lands on the new agent.
    switched_from: Option<String>,
}

pub(crate) struct Project {
    id: String,
    host: Arc<dyn Host>,
    live: Mutex<Live>,
    jobs: mpsc::UnboundedSender<Job>,
    /// Rings when a session ends.
    gone: Notify,
}

pub struct Turns {
    host: Arc<dyn Host>,
    projects: Mutex<HashMap<String, Arc<Project>>>,
}

fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap_or_default().as_millis() as u64
}

fn new_id() -> String {
    uuid::Uuid::new_v4().simple().to_string()
}

fn agent_label(id: &str) -> &str {
    crate::agents::AgentKind::parse(id)
        .map(crate::agents::AgentKind::label)
        .unwrap_or(id)
}

impl Live {
    fn tell(&self, update: Update) {
        for watcher in self.watchers.values() {
            watcher(update.clone());
        }
    }

    fn tell_status(&self) {
        self.tell(Update::Status { status: self.status.clone() });
    }

    fn snapshot(&self) -> Update {
        Update::Snapshot { status: self.status.clone(), entries: self.entries.clone() }
    }

    fn enter(&mut self, phase: Phase) {
        self.status.phase = phase;
        self.status.since = now();
        self.tell_status();
    }

    /// Adds one event to what a new screen will be shown, and tells the others.
    fn log(&mut self, event: ChatEvent, row: Option<String>) {
        let entry = Entry { at: now(), row, event };
        self.tell(Update::Event { entry: entry.clone() });
        // Deltas are one block to a screen that arrives later.
        if let Some(last) = self.entries.last_mut() {
            match (&mut last.event, &entry.event) {
                (ChatEvent::AgentText { text }, ChatEvent::AgentText { text: more })
                | (ChatEvent::AgentThought { text }, ChatEvent::AgentThought { text: more }) => {
                    text.push_str(more);
                    last.at = entry.at;
                    return;
                }
                _ => {}
            }
        }
        self.entries.push(entry);
    }

    /// A finished block replaces its own streamed copy and the finished steps before
    /// it, the way `applyChatEvent` folds the same event on a screen.
    fn settle_prose(&mut self) {
        if matches!(self.entries.last().map(|e| &e.event), Some(ChatEvent::AgentText { .. })) {
            self.entries.pop();
        }
        let done: HashSet<String> = self
            .entries
            .iter()
            .filter_map(|entry| match &entry.event {
                ChatEvent::ToolCall { id, status, .. } if status == "completed" => Some(id.clone()),
                ChatEvent::ToolCallUpdate { id, status: Some(status), .. } if status == "completed" => Some(id.clone()),
                _ => None,
            })
            .collect();
        self.entries.retain(|entry| match &entry.event {
            ChatEvent::ToolCall { id, .. } | ChatEvent::ToolCallUpdate { id, .. } => !done.contains(id),
            _ => true,
        });
    }
}

const WRITE_TOOLS: [&str; 2] = ["write_part_source", "edit_part_source"];

/// The part a tool call finished writing, if that is what it did.
fn finished_write(writes: &mut HashMap<String, Option<PartWrite>>, event: &ChatEvent) -> Option<PartWrite> {
    let (id, title, status, part) = match event {
        ChatEvent::ToolCall { id, title, status, part_write, .. } => (id, Some(title), Some(status), part_write),
        ChatEvent::ToolCallUpdate { id, title, status, part_write, .. } => (id, title.as_ref(), status.as_ref(), part_write),
        ChatEvent::PartWritten { part_write } => return Some(part_write.clone()),
        _ => return None,
    };
    let writing = title.is_some_and(|title| {
        let bare = title.strip_prefix("mcp__nurb__").unwrap_or(title);
        WRITE_TOOLS.contains(&bare)
    });
    if !writes.contains_key(id) && !writing {
        return None;
    }
    let part = part.clone().or_else(|| writes.get(id).cloned().flatten());
    match status.map(String::as_str) {
        Some("completed") => {
            writes.remove(id);
            part
        }
        Some("failed") => {
            writes.remove(id);
            None
        }
        _ => {
            writes.insert(id.clone(), part);
            None
        }
    }
}

impl Project {
    fn open(id: &str, host: Arc<dyn Host>) -> Arc<Self> {
        let saved = host.saved(id);
        let saved_agent = saved.as_ref().map(|(_, agent)| agent.clone());
        let (jobs, waiting) = mpsc::unbounded_channel();
        let project = Arc::new(Self {
            id: id.to_string(),
            host,
            live: Mutex::new(Live {
                status: Status {
                    agent: saved_agent.clone(),
                    session: None,
                    phase: Phase::Idle,
                    since: now(),
                    current: None,
                    queue: Vec::new(),
                    paused: false,
                    permissions: Vec::new(),
                    trouble: None,
                    retry: false,
                },
                entries: Vec::new(),
                watchers: HashMap::new(),
                next_watcher: 1,
                epoch: 0,
                turns: 0,
                resume: saved.map(|(session, _)| session),
                stopped: false,
                text: String::new(),
                replay: None,
                told: None,
                turn_id: None,
                started: None,
                writes: HashMap::new(),
                linked: HashSet::new(),
                last: None,
                seen: VecDeque::new(),
                last_agent: saved_agent,
                switched_from: None,
            }),
            jobs,
            gone: Notify::new(),
        });
        tauri::async_runtime::spawn(write_down(Arc::downgrade(&project), waiting));
        project
    }

    // Never held across an await or a call into the host: an agent's events arrive
    // here with the agent's own locks held.
    fn live(&self) -> MutexGuard<'_, Live> {
        self.live.lock().unwrap()
    }

    fn path(&self, rest: &str) -> String {
        format!("/api/projects/{}/{rest}", self.id)
    }

    fn report(&self, busy: bool, completed: bool) {
        let agent = self.live().status.agent.clone().unwrap_or_default();
        self.host.activity(Activity { project_id: self.id.clone(), agent, busy, completed });
    }

    /// Every write queued so far has landed, or failed and said so.
    async fn flush(&self) {
        let (done, wait) = oneshot::channel();
        if self.jobs.send(Job::Flush(done)).is_ok() {
            let _ = wait.await;
        }
    }

    // ------------------------------------------------------------- what is said

    fn hear(&self, epoch: u64, event: ChatEvent) {
        let mut live = self.live();
        if live.epoch != epoch {
            return;
        }
        if let Some(replay) = live.replay.as_mut() {
            let said = match &event {
                ChatEvent::UserText { text } => Some(("user", text)),
                ChatEvent::AgentText { text } => Some(("assistant", text)),
                _ => None,
            };
            if let Some((role, text)) = said {
                match replay.last_mut() {
                    Some((last, whole)) if *last == role => whole.push_str(text),
                    _ => replay.push((role, text.clone())),
                }
            }
            if !matches!(event, ChatEvent::Note { .. } | ChatEvent::SessionError { .. } | ChatEvent::PermissionRequest { .. }) {
                return;
            }
        }
        if let Some(part) = finished_write(&mut live.writes, &event) {
            if part.project_id == self.id && live.turn_id.is_some() && live.linked.insert(part.part_name.clone()) {
                // The first write gives a new part its name, and what waits behind it
                // was about that part.
                if live.linked.len() == 1 {
                    if let Some(was) = live.started.replace(part.part_name.clone()) {
                        for waiting in live.status.queue.iter_mut().filter(|m| m.on_stage.as_ref() == Some(&was)) {
                            waiting.on_stage = Some(part.part_name.clone());
                        }
                    } else {
                        live.started = None;
                    }
                }
                let body = json!({ "part_name": part.part_name, "turn_id": live.turn_id });
                let _ = self.jobs.send(Job::Post { path: self.path("part-links"), body });
            }
        }
        let driver = live.status.agent.as_deref() == Some("claude");
        match event {
            // Titles have no home in the app, and a live turn's own words are known.
            ChatEvent::SessionInfo { .. } | ChatEvent::UserText { .. } | ChatEvent::PartWritten { .. } => {}
            ChatEvent::PermissionRequest { id, title, options } => {
                self.settle(&mut live);
                live.status.permissions.push(Permission { id, title, options });
                live.tell_status();
            }
            ChatEvent::PermissionResolved { id } => {
                live.status.permissions.retain(|permission| permission.id != id);
                live.tell_status();
            }
            ChatEvent::SessionError { message } => {
                self.settle(&mut live);
                let session = live.status.session.take();
                // The driver's conversation is on disk, so its next start resumes it.
                if driver {
                    live.resume = session.or_else(|| live.resume.take());
                }
                live.epoch += 1;
                live.status.permissions.clear();
                live.status.trouble = Some(message);
                live.tell_status();
                self.gone.notify_waiters();
            }
            ChatEvent::AgentText { text } => {
                live.text.push_str(&text);
                live.log(ChatEvent::AgentText { text }, None);
            }
            // Only the driver says when a block is finished.
            ChatEvent::Prose { text } => {
                live.text = text;
                self.settle(&mut live);
            }
            other => {
                // For every other agent a block ends where it turns to something else.
                let turns_away = matches!(
                    other,
                    ChatEvent::ToolCall { .. } | ChatEvent::AgentThought { .. } | ChatEvent::Plan { .. }
                );
                if turns_away && !driver {
                    self.settle(&mut live);
                }
                live.log(other, None);
            }
        }
    }

    /// Writes the prose so far into the transcript. A screen keeps showing it until
    /// the row it names arrives, so the words never blink out between the two.
    fn settle(&self, live: &mut Live) {
        let text = std::mem::take(&mut live.text);
        if text.trim().is_empty() {
            return;
        }
        let row = new_id();
        live.settle_prose();
        live.log(ChatEvent::Prose { text: text.clone() }, Some(row.clone()));
        let body = json!({ "id": row, "role": "assistant", "content": text, "agent": live.status.agent });
        let _ = self.jobs.send(Job::Post { path: self.path("messages"), body });
    }

    // --------------------------------------------------------------- what is done

    pub(crate) fn send(self: &Arc<Self>, message: Message) {
        {
            let mut live = self.live();
            if live.seen.contains(&message.id) {
                return;
            }
            live.seen.push_back(message.id.clone());
            if live.seen.len() > SEEN {
                live.seen.pop_front();
            }
            live.status.queue.push(message);
            if live.status.phase != Phase::Idle {
                live.tell_status();
                return;
            }
        }
        self.drive(None);
    }

    /// Takes the conversation from idle to its next quiet moment. `first` is a turn
    /// already in the transcript, being asked again.
    fn drive(self: &Arc<Self>, first: Option<Message>) {
        let stored = first.is_some();
        let message = {
            let mut live = self.live();
            if live.status.phase != Phase::Idle {
                return;
            }
            let message = match first {
                Some(message) => message,
                None if live.status.queue.is_empty() => return,
                None => live.status.queue.remove(0),
            };
            if !stored {
                live.started = None;
            }
            live.stopped = false;
            live.status.paused = false;
            // Reserved before anything is awaited: a second Enter must queue, not
            // start a second agent.
            self.begin(&mut live, &message);
            message
        };
        self.report(true, false);
        let project = self.clone();
        tauri::async_runtime::spawn(async move { project.run(message, stored).await });
    }

    fn begin(&self, live: &mut Live, message: &Message) {
        live.turns += 1;
        live.status.trouble = None;
        live.status.retry = false;
        live.status.current = Some(message.clone());
        // A chunk that trailed in after the last turn ended belongs to that turn.
        self.settle(live);
        if live.status.agent.is_none() {
            live.status.agent = Some(message.agent.clone());
        }
        // Prose stays until its row is on the screen, which the row itself decides.
        live.entries.retain(|entry| entry.row.is_some());
        let from = live.entries.len().saturating_sub(8);
        live.entries.drain(..from);
        live.status.phase = Phase::Starting;
        live.status.since = now();
        let snapshot = live.snapshot();
        live.tell(snapshot);
    }

    async fn run(self: Arc<Self>, mut message: Message, mut stored: bool) {
        loop {
            let end = self.turn(&message, stored).await;
            self.leave().await;
            let mut live = self.live();
            self.settle(&mut live);
            live.status.permissions.clear();
            live.writes.clear();
            let completed = matches!(end, End::Done);
            match end {
                End::Done => {
                    live.switched_from = None;
                    live.last_agent = live.status.agent.clone();
                }
                End::Unsent(trouble) => {
                    live.status.queue.insert(0, message.clone());
                    live.status.trouble = trouble.or(live.status.trouble.take());
                }
                End::Failed(trouble) => {
                    let retry = trouble.as_ref().is_some_and(|said| said.contains("auth_required"));
                    live.status.retry = retry;
                    if !retry {
                        live.switched_from = None;
                        live.last_agent = live.status.agent.clone();
                    }
                    live.last = Some(message.clone());
                    live.status.trouble = trouble.or(live.status.trouble.take());
                }
            }
            // Only a turn that finished sends the next one: a stopped or failed turn
            // is the person's move, and nothing queued fires into it.
            if completed && !live.stopped && !live.status.queue.is_empty() {
                message = live.status.queue.remove(0);
                stored = false;
                live.started = None;
                self.begin(&mut live, &message);
                continue;
            }
            live.status.paused = !live.status.queue.is_empty();
            live.status.current = None;
            live.enter(Phase::Idle);
            drop(live);
            self.report(false, completed);
            self.rest();
            return;
        }
    }

    /// Waits out a stopped Claude, which exits on a stop and resumes on a send.
    async fn leave(&self) {
        let gone = self.gone.notified();
        tokio::pin!(gone);
        gone.as_mut().enable();
        {
            let live = self.live();
            if !live.stopped || live.status.agent.as_deref() != Some("claude") || live.status.phase != Phase::Stopping {
                return;
            }
            if live.status.session.is_none() {
                return;
            }
        }
        let _ = tokio::time::timeout(LEAVING, gone).await;
    }

    async fn turn(self: &Arc<Self>, message: &Message, stored: bool) -> End {
        let agent = self.live().status.agent.clone().unwrap_or_else(|| message.agent.clone());
        if !message.files.is_empty() {
            if let Err(refused) = self.host.check_files(&agent, message.files.clone()).await {
                return End::Unsent(Some(refused));
            }
        }
        // The agent first, the transcript second: one that is signed out leaves
        // neither a message nor an empty part behind.
        let session = match self.session(&agent).await {
            Ok(session) => session,
            Err(trouble) => return if stored { End::Failed(Some(trouble)) } else { End::Unsent(Some(trouble)) },
        };
        if self.live().stopped {
            return if stored { End::Failed(None) } else { End::Unsent(None) };
        }
        if !stored {
            if let Err(refused) = self.store(message, &agent).await {
                return End::Unsent(Some(refused));
            }
        }
        let text = {
            let mut live = self.live();
            if live.stopped {
                return End::Failed(Some("Stopped before the agent saw that message. Send it again if you still want it.".into()));
            }
            let started = live.started.clone();
            live.turn_id = Some(message.id.clone());
            live.linked.clear();
            let looking = if message.new_part { started.clone() } else { message.on_stage.clone() };
            let mut notes = Vec::new();
            if let Some(from) = live.switched_from.as_deref() {
                let prev = agent_label(from);
                notes.push(format!(
                    "(The user switched to you from {prev}, starting a fresh conversation. \
                    You do not have {prev}'s earlier chat memory or any local files or Python \
                    environment outside nurb. Call get_project and read_guide first to inspect \
                    the current parts, spec, and measurements before changing anything, and \
                    build only through the nurb tools using nurb's built-in packages.)"
                ));
            }
            let stage_note = match (&started, message.new_part) {
                (Some(part), true) => Some(format!(
                    "(This starts a new part in the project, filed as \"{part}\". Write it as that part.)"
                )),
                _ if message.whole_project && live.told.as_ref() != Some(&looking) => Some(match &looking {
                    Some(part) => format!("(On screen: the \"{part}\" part.)"),
                    None => "(On screen: the whole project, no one part.)".into(),
                }),
                _ => None,
            };
            if let Some(note) = stage_note {
                notes.push(note);
            }
            live.told = message.whole_project.then_some(looking);
            live.enter(Phase::Running);
            if notes.is_empty() {
                message.text.clone()
            } else {
                // For the agent only: the transcript holds what the person typed.
                format!("{}\n\n{}", message.text, notes.join("\n\n"))
            }
        };
        match self.host.prompt(&session, text, message.files.clone()).await {
            Ok(_) if self.live().stopped => End::Failed(None),
            Ok(_) => End::Done,
            Err(_) if self.live().stopped => End::Failed(None),
            Err(trouble) => End::Failed(Some(trouble)),
        }
    }

    /// Writes what the person said, which is also what puts a new part in the
    /// library.
    async fn store(self: &Arc<Self>, message: &Message, agent: &str) -> Result<(), String> {
        // The last turn's words come first, however long they waited on a build.
        self.flush().await;
        let mut body = json!({
            "id": message.id,
            "role": "user",
            "content": message.text,
            "agent": agent,
        });
        if message.new_part {
            body["new_part"] = json!(true);
        }
        if !message.files.is_empty() {
            let names: Vec<_> = message
                .files
                .iter()
                .map(|path| path.rsplit('/').next().unwrap_or(path).to_string())
                .collect();
            let thumbnails = self.host.thumbnails(message.files.clone()).await;
            body["files"] = json!(names);
            if thumbnails.iter().any(Option::is_some) {
                body["thumbnails"] = json!(thumbnails);
            }
        }
        let said = self.host.post(self.path("messages"), body).await?;
        let part = said["part"].as_str().map(str::to_string);
        if said["drafted"] == json!(true) && !message.text.trim().is_empty() {
            // A short name from the same agent, while the real turn thinks. Best
            // effort: without one the card keeps the prompt's opening words.
            let project = self.clone();
            let (agent, text, part) = (agent.to_string(), message.text.clone(), part.clone());
            tauri::async_runtime::spawn(async move {
                if let Some(title) = project.host.name(&agent, text).await {
                    let body = json!({ "part": part, "title": title });
                    let _ = project.host.post(project.path("draft/title"), body).await;
                }
            });
        }
        if message.new_part {
            if let Some(name) = part {
                let mut live = self.live();
                live.started = Some(name.clone());
                // Typed before the new part had a row, so about it all the same.
                for waiting in &mut live.status.queue {
                    if waiting.whole_project && !waiting.new_part && waiting.on_stage.is_none() {
                        waiting.on_stage = Some(name.clone());
                    }
                }
                live.tell(Update::PartStarted { name });
            }
        }
        Ok(())
    }

    /// The running session, or a new one, picking up the saved conversation.
    async fn session(self: &Arc<Self>, agent: &str) -> Result<String, String> {
        let (epoch, resume) = {
            let mut live = self.live();
            if let Some(session) = &live.status.session {
                return Ok(session.clone());
            }
            live.epoch += 1;
            live.replay = Some(Vec::new());
            live.text.clear();
            (live.epoch, live.resume.clone())
        };
        let listener = Arc::downgrade(self);
        let sink = Sink::new(move |event| {
            if let Some(project) = listener.upgrade() {
                project.hear(epoch, event);
            }
        });
        let started = self.host.start(&self.id, agent, resume.clone(), sink).await;
        let replay = self.live().replay.take().unwrap_or_default();
        let session = started?;
        if resume.as_deref() == Some(&session) && agent != "claude" && !self.host.is_stored(&session) {
            if let Err(refused) = self.bring_over(agent, &session, replay).await {
                self.host.close(&session);
                return Err(refused);
            }
        }
        let dead = {
            let mut live = self.live();
            if live.epoch == epoch {
                live.resume = None;
                live.told = None;
                live.status.session = Some(session.clone());
                live.tell_status();
                None
            } else {
                Some(live.status.trouble.clone().unwrap_or_else(|| "The agent stopped before it started.".into()))
            }
        };
        if let Some(trouble) = dead {
            // The project was deleted, or the agent died, while this was starting.
            self.host.close(&session);
            return Err(trouble);
        }
        self.host.select(&self.id, Some(session.clone()));
        Ok(session)
    }

    /// A conversation from before the app stored every agent's turns.
    async fn bring_over(&self, agent: &str, session: &str, replay: Vec<(&'static str, String)>) -> Result<(), String> {
        let messages: Vec<_> = replay
            .into_iter()
            .filter(|(_, text)| !text.trim().is_empty())
            .map(|(role, text)| json!({ "role": role, "content": text }))
            .collect();
        if !messages.is_empty() {
            let body = json!({ "session": session, "agent": agent, "messages": messages });
            self.host.post(self.path("messages/import"), body).await?;
        }
        self.host.mark_stored(session);
        Ok(())
    }

    /// An old conversation has to come over before it can be read, and its words are
    /// only in the agent's own store, so this one start does not wait for a message.
    fn restore(self: &Arc<Self>) {
        let (agent, session) = {
            let live = self.live();
            let (Some(agent), Some(session)) = (live.status.agent.clone(), live.resume.clone()) else { return };
            (agent, session)
        };
        if agent == "claude" || self.host.is_stored(&session) {
            return;
        }
        {
            let mut live = self.live();
            if live.status.phase != Phase::Idle || live.resume.as_deref() != Some(&session) {
                return;
            }
            live.stopped = false;
            live.status.trouble = None;
            live.enter(Phase::Restoring);
        }
        let project = self.clone();
        tauri::async_runtime::spawn(async move {
            let restored = project.session(&agent).await;
            {
                let mut live = project.live();
                if let Err(trouble) = &restored {
                    live.status.trouble = Some(trouble.clone());
                    live.status.paused = !live.status.queue.is_empty();
                }
                live.enter(Phase::Idle);
            }
            if restored.is_ok() {
                project.drive(None);
            }
            project.rest();
        });
    }

    pub(crate) fn stop(&self) {
        let session = {
            let mut live = self.live();
            match live.status.phase {
                Phase::Idle | Phase::Restoring => return,
                // Nothing is out yet, so the turn stands down on its own.
                Phase::Starting => {
                    live.stopped = true;
                    return;
                }
                Phase::Running | Phase::Stopping => {}
            }
            live.stopped = true;
            live.enter(Phase::Stopping);
            live.status.session.clone()
        };
        if let Some(session) = session {
            self.host.cancel(&session);
        }
    }

    /// Takes one queued message back, to change or to drop.
    pub(crate) fn unqueue(&self, id: &str) -> Option<Message> {
        let mut live = self.live();
        let at = live.status.queue.iter().position(|message| message.id == id)?;
        let message = live.status.queue.remove(at);
        live.status.paused = live.status.paused && !live.status.queue.is_empty();
        live.tell_status();
        Some(message)
    }

    /// Takes back everything a stopped or failed turn left unsent, in order.
    pub(crate) fn reclaim(&self) -> Vec<Message> {
        let mut live = self.live();
        if !live.status.paused {
            return Vec::new();
        }
        live.status.paused = false;
        let unsent = std::mem::take(&mut live.status.queue);
        live.tell_status();
        unsent
    }

    /// A new conversation, with another agent when one is named.
    pub(crate) fn fresh(&self, agent: Option<String>) -> Result<(), String> {
        let session = {
            let mut live = self.live();
            if live.status.phase != Phase::Idle {
                return Err("Wait for this turn to finish, or stop it first.".into());
            }
            let switched_from = match (live.last_agent.as_deref(), agent.as_deref()) {
                (Some(from), Some(to)) if from != to => Some(from.to_string()),
                _ => None,
            };
            live.epoch += 1;
            live.turns += 1;
            live.resume = None;
            live.last = None;
            live.entries.clear();
            live.text.clear();
            live.switched_from = switched_from.clone();
            if let (Some(_), Some(next)) = (&switched_from, agent.as_deref()) {
                let next_label = agent_label(next);
                live.entries.push(Entry {
                    at: now(),
                    row: None,
                    event: ChatEvent::Note {
                        text: format!(
                            "Switched to {next_label}. This starts a fresh conversation, so {next_label} will read the saved part rather than the earlier chat."
                        ),
                    },
                });
            }
            live.status.agent = agent;
            live.status.trouble = None;
            live.status.retry = false;
            live.status.session.take()
        };
        if let Some(session) = session {
            self.host.close(&session);
        }
        self.host.select(&self.id, None);
        let live = self.live();
        live.tell(live.snapshot());
        Ok(())
    }

    /// The first answer wins, whichever screen it came from.
    pub(crate) fn answer(&self, request: u32, option: String) -> Result<(), String> {
        let session = {
            let mut live = self.live();
            if !live.status.permissions.iter().any(|permission| permission.id == request) {
                return Err("That question was already answered.".into());
            }
            live.status.permissions.retain(|permission| permission.id != request);
            live.tell_status();
            live.status.session.clone().ok_or("The agent is no longer running.")?
        };
        self.host.answer(&session, request, option)
    }

    /// The agent is signed in now, so whatever waited on that goes ahead.
    pub(crate) fn signed_in(self: &Arc<Self>) {
        let again = {
            let mut live = self.live();
            if live.status.phase != Phase::Idle {
                return;
            }
            live.status.trouble = None;
            let retry = std::mem::take(&mut live.status.retry);
            live.tell_status();
            live.last.clone().filter(|_| retry)
        };
        match again {
            Some(message) => self.drive(Some(message)),
            None => self.restore(),
        }
    }

    /// Ends everything. The project is gone.
    fn end(&self) {
        let session = {
            let mut live = self.live();
            live.stopped = true;
            live.epoch += 1;
            live.status.queue.clear();
            live.resume = None;
            live.status.session.take()
        };
        self.gone.notify_waiters();
        if let Some(session) = session {
            self.host.close(&session);
        }
    }

    // ----------------------------------------------------------------- who listens

    /// The snapshot and the subscription are one step, so nothing falls between.
    pub(crate) fn watch(self: &Arc<Self>, watcher: Watcher) -> u32 {
        let id = {
            let mut live = self.live();
            let id = live.next_watcher;
            live.next_watcher += 1;
            watcher(live.snapshot());
            live.watchers.insert(id, watcher);
            id
        };
        self.restore();
        id
    }

    pub(crate) fn unwatch(self: &Arc<Self>, id: u32) {
        self.live().watchers.remove(&id);
        self.rest();
    }

    /// Lets an agent go once nobody has watched or asked for anything in a while.
    fn rest(self: &Arc<Self>) {
        let turns = {
            let live = self.live();
            if !live.watchers.is_empty() || live.status.phase != Phase::Idle || live.status.session.is_none() {
                return;
            }
            live.turns
        };
        let project = Arc::downgrade(self);
        tauri::async_runtime::spawn(async move {
            tokio::time::sleep(IDLE).await;
            if let Some(project) = project.upgrade() {
                project.let_go(turns);
            }
        });
    }

    fn let_go(&self, turns: u64) {
        let session = {
            let mut live = self.live();
            if live.turns != turns || !live.watchers.is_empty() || live.status.phase != Phase::Idle {
                return;
            }
            // One that left on its own has already said how to resume it.
            let Some(session) = live.status.session.take() else { return };
            live.epoch += 1;
            live.resume = Some(session.clone());
            session
        };
        self.host.close(&session);
    }
}

/// One project's transcript writes, one at a time and in the order they were said.
/// Holds the project only while it has something to write, so a forgotten one goes.
async fn write_down(project: Weak<Project>, mut waiting: mpsc::UnboundedReceiver<Job>) {
    while let Some(job) = waiting.recv().await {
        let Some(project) = project.upgrade() else { return };
        match job {
            Job::Post { path, body } => {
                if let Err(error) = project.host.post(path, body).await {
                    project.live().log(ChatEvent::Note { text: error }, None);
                }
            }
            Job::Flush(done) => {
                let _ = done.send(());
            }
        }
    }
}

impl Turns {
    pub(crate) fn new(host: Arc<dyn Host>) -> Self {
        Self { host, projects: Mutex::new(HashMap::new()) }
    }

    pub(crate) fn project(&self, id: &str) -> Arc<Project> {
        let mut projects = self.projects.lock().unwrap();
        projects
            .entry(id.to_string())
            .or_insert_with(|| Project::open(id, self.host.clone()))
            .clone()
    }

    fn working(&self) -> Vec<Activity> {
        let projects: Vec<_> = self.projects.lock().unwrap().values().cloned().collect();
        projects
            .iter()
            .filter_map(|project| {
                let live = project.live();
                let busy = !matches!(live.status.phase, Phase::Idle | Phase::Restoring);
                busy.then(|| Activity {
                    project_id: project.id.clone(),
                    agent: live.status.agent.clone().unwrap_or_default(),
                    busy,
                    completed: false,
                })
            })
            .collect()
    }

    fn forget(&self, id: &str) {
        let project = self.projects.lock().unwrap().remove(id);
        if let Some(project) = project {
            project.end();
        }
    }
}

// ----------------------------------------------------------------------- the app

/// The real agents, the real serve.
pub(crate) struct AppHost(pub(crate) AppHandle);

impl Host for AppHost {
    fn start(&self, project: &str, agent: &str, resume: Option<String>, sink: Sink) -> Later<Result<String, String>> {
        let app = self.0.clone();
        let kind = crate::agents::AgentKind::parse(agent);
        let dir = crate::project_path(&app.state::<crate::AppData>().0, project);
        Box::pin(async move { crate::acp::start(app, dir?, kind?, sink, resume).await })
    }

    fn prompt(&self, session: &str, text: String, files: Vec<String>) -> Later<Result<String, String>> {
        let (app, session) = (self.0.clone(), session.to_string());
        Box::pin(async move { crate::acp::prompt(&app, session, text, files).await })
    }

    fn cancel(&self, session: &str) {
        if let Err(error) = crate::acp::cancel(&self.0, session) {
            eprintln!("[turns] could not stop {session}: {error}");
        }
    }

    fn close(&self, session: &str) {
        crate::acp::close(&self.0, session);
    }

    fn answer(&self, session: &str, request: u32, option: String) -> Result<(), String> {
        crate::acp::respond_permission(&self.0, session, request, option)
    }

    fn check_files(&self, agent: &str, files: Vec<String>) -> Later<Result<(), String>> {
        Box::pin(crate::acp::check_attachments(files, agent == "claude"))
    }

    fn thumbnails(&self, files: Vec<String>) -> Later<Vec<Option<String>>> {
        Box::pin(async move {
            let mut made = Vec::with_capacity(files.len());
            for path in files {
                made.push(crate::acp::attachment_thumbnail(path).await.ok().flatten());
            }
            made
        })
    }

    fn name(&self, agent: &str, text: String) -> Later<Option<String>> {
        Box::pin(crate::naming::name_part(self.0.clone(), agent.to_string(), text))
    }

    fn post(&self, path: String, body: Value) -> Later<Result<Value, String>> {
        let app = self.0.clone();
        Box::pin(async move {
            let serve = tauri::async_runtime::spawn_blocking(move || {
                app.state::<crate::supervisor::Supervisor>().ensure()
            })
            .await
            .map_err(|error| error.to_string())??;
            crate::acp::mcp::post(&serve, path, body).await
        })
    }

    fn saved(&self, project: &str) -> Option<(String, String)> {
        self.0.state::<crate::sessions::SessionStore>().saved_chat(project, PROJECT_CHAT)
    }

    fn select(&self, project: &str, session: Option<String>) {
        self.0
            .state::<crate::sessions::SessionStore>()
            .select_part_chat(project, PROJECT_CHAT, session);
    }

    fn is_stored(&self, session: &str) -> bool {
        self.0.state::<crate::sessions::SessionStore>().is_stored(session)
    }

    fn mark_stored(&self, session: &str) {
        self.0.state::<crate::sessions::SessionStore>().mark_stored(session);
    }

    fn activity(&self, activity: Activity) {
        use tauri::Emitter;
        let _ = self.0.emit("turn-activity", activity);
    }
}

#[tauri::command]
pub fn turn_watch(turns: State<Turns>, project_id: String, on_update: Channel<Update>) -> u32 {
    turns.project(&project_id).watch(Box::new(move |update| {
        let _ = on_update.send(update);
    }))
}

#[tauri::command]
pub fn turn_unwatch(turns: State<Turns>, project_id: String, watcher: u32) {
    turns.project(&project_id).unwatch(watcher);
}

#[tauri::command]
pub fn turn_send(turns: State<Turns>, project_id: String, message: Message) {
    turns.project(&project_id).send(message);
}

#[tauri::command]
pub fn turn_stop(turns: State<Turns>, project_id: String) {
    turns.project(&project_id).stop();
}

#[tauri::command]
pub fn turn_unqueue(turns: State<Turns>, project_id: String, id: String) -> Option<Message> {
    turns.project(&project_id).unqueue(&id)
}

#[tauri::command]
pub fn turn_reclaim(turns: State<Turns>, project_id: String) -> Vec<Message> {
    turns.project(&project_id).reclaim()
}

#[tauri::command]
pub fn turn_fresh(turns: State<Turns>, project_id: String, agent: Option<String>) -> Result<(), String> {
    turns.project(&project_id).fresh(agent)
}

#[tauri::command]
pub fn turn_answer(turns: State<Turns>, project_id: String, request: u32, option: String) -> Result<(), String> {
    turns.project(&project_id).answer(request, option)
}

#[tauri::command]
pub fn turn_signed_in(turns: State<Turns>, project_id: String) {
    turns.project(&project_id).signed_in();
}

/// The projects with a turn running, for a page that has just loaded.
#[tauri::command]
pub fn turn_list(turns: State<Turns>) -> Vec<Activity> {
    turns.working()
}

/// The project was deleted, so its turn has nowhere to go.
#[tauri::command]
pub fn turn_forget(turns: State<Turns>, project_id: String) {
    turns.forget(&project_id);
}

#[cfg(test)]
#[path = "turns_tests.rs"]
mod tests;
