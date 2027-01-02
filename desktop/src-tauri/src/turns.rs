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

mod drawing;
mod photos;
mod review;

use crate::acp::{ChatEvent, PartWrite, PermissionChoice, Sink, PROJECT_CHAT};

/// How long an agent nobody is watching stays up after its last turn. Its
/// conversation is on disk, so the next message picks it back up.
const IDLE: Duration = Duration::from_secs(600);

/// A stopped Claude exits, and the next turn must not go to the one still leaving.
const LEAVING: Duration = Duration::from_secs(5);

pub(crate) const LIBRARY: &str = "library";

// The change bus reaches every connected desktop. Only this one should open
// a part made from this window's library conversation.
pub(crate) fn library_origin() -> &'static str {
    static ORIGIN: std::sync::OnceLock<String> = std::sync::OnceLock::new();
    ORIGIN.get_or_init(new_id)
}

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
    fn check_files(&self, project: &str, agent: &str, files: Vec<String>) -> Later<Result<(), String>>;
    fn thumbnails(&self, files: Vec<String>) -> Later<Vec<Option<String>>>;
    fn scan(&self, agent: &str, session: Option<String>, files: Vec<String>, ask: &str) -> Later<Result<String, String>>;
    fn model(&self, agent: &str, session: &str) -> Option<String>;
    /// That model by the name its menu gives it.
    fn model_name(&self, agent: &str, session: &str) -> Option<String> {
        self.model(agent, session)
    }
    fn inspect(&self, agent: &str, model: String, image: crate::hardware::Image, ask: String) -> Later<Option<String>>;
    fn name(&self, agent: &str, text: String) -> Later<Option<String>>;
    fn post(&self, path: String, body: Value) -> Later<Result<Value, String>>;
    /// Resolves once the library's agent is no longer on this message.
    fn library_done(&self, _message: String) -> Later<()> {
        Box::pin(async {})
    }
    /// The session and agent that last answered in this chat.
    fn saved(&self, project: &str, chat: &str) -> Option<(String, String)>;
    fn select(&self, project: &str, chat: &str, session: Option<String>);
    fn is_stored(&self, session: &str) -> bool;
    fn mark_stored(&self, session: &str);
    fn activity(&self, activity: Activity);
    /// Something a person who is not looking would want to know.
    fn news(&self, _project: &str, _news: News) {}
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
    /// Stable part or assembly id, the project id for Overview, or None for standalone and legacy chats.
    #[serde(default)]
    pub(crate) chat_id: Option<String>,
    /// In a folder, tell the agent which part is visible, including assembly pieces.
    #[serde(default)]
    pub(crate) whole_project: bool,
    #[serde(default)]
    pub(crate) on_stage: Option<String>,
    /// The phone that sent it, or none for this window. What a stopped turn leaves
    /// unsent goes back to whoever wrote it.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub(crate) from: Option<String>,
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
    pub(crate) id: u32,
    pub(crate) title: String,
    pub(crate) options: Vec<PermissionChoice>,
}

/// Everything about a turn except what the agent is saying.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Status {
    pub(crate) chat_id: Option<String>,
    pub(crate) agent: Option<String>,
    pub(crate) session: Option<String>,
    pub(crate) phase: Phase,
    pub(crate) scanning: bool,
    /// Milliseconds since the epoch, when this phase began.
    pub(crate) since: u64,
    /// The message this turn is about, for a screen to show before its row lands.
    pub(crate) current: Option<Message>,
    pub(crate) queue: Vec<Message>,
    /// Messages of this window's wait to go back to its composer.
    pub(crate) paused: bool,
    pub(crate) permissions: Vec<Permission>,
    /// Why the last turn did not finish, in the agent's or the app's own words.
    pub(crate) trouble: Option<String>,
    /// The last message is in the transcript and unanswered, so signing in can
    /// send it again without saying it twice.
    pub(crate) retry: bool,
}

#[derive(Clone, Serialize)]
pub(crate) struct Entry {
    pub(crate) at: u64,
    /// The transcript row a finished block of prose is being written to.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub(crate) row: Option<String>,
    pub(crate) event: ChatEvent,
}

#[derive(Clone, Serialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub(crate) enum Update {
    Snapshot { status: Status, entries: Vec<Entry> },
    Status { status: Status },
    Event { entry: Entry },
    /// A folder's new part has its row, so a screen can show it.
    PartStarted { name: String, chat_id: Option<String> },
}

/// What the rest of the app hears, for the library's cards and the finishing sound.
#[derive(Clone, Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Activity {
    pub(crate) project_id: String,
    pub(crate) chat_id: Option<String>,
    /// The message being answered, or the one that was. Its row says which part this is about,
    /// after the conversation has moved.
    pub(crate) message: Option<String>,
    pub(crate) agent: String,
    pub(crate) busy: bool,
    pub(crate) completed: bool,
    /// Somebody stopped it, which is not the same as the agent giving up.
    pub(crate) stopped: bool,
}

#[derive(Clone, Debug, PartialEq)]
pub(crate) enum News {
    /// The agent cannot go on until somebody answers.
    Asked,
    /// Every message was answered. `since` is the first of them, and what was built after it
    /// is in the transcript, whichever agent it was. `part` is the one that was on screen.
    Done { since: String, part: Option<String> },
    /// It ended some other way, and nobody stopped it.
    Failed { since: String, part: Option<String> },
    /// Somebody stopped it, so nobody is waiting to hear.
    Stopped,
}

pub(crate) type Watcher = Box<dyn Fn(Update) + Send + Sync>;

enum Job {
    Post { path: String, body: Value },
    /// Bookkeeping that nobody in the chat asked for, so a refusal isn't said there: a turn that ended, or the link to a
    /// part that has another name by now. An engine on another computer may be older and not know the route.
    Quiet { path: String, body: Value },
    Flush(oneshot::Sender<()>),
}

/// How a turn ended.
enum End {
    Done,
    /// The message was already in the transcript, from before the app last closed.
    Repeated,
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
    /// The model answering this turn, so what it says can be traced to it later.
    model: Option<String>,
    /// The folder part the current message started, by the name it has now.
    started: Option<String>,
    writes: HashMap<String, Option<PartWrite>>,
    linked: HashSet<String>,
    /// The message the last turn answered.
    answered: Option<String>,
    /// The message that ended the last quiet moment.
    first: String,
    last: Option<Message>,
    extras: photos::Extras,
    seen: VecDeque<String>,
    /// The last agent that actually ran a turn (or owned the saved session) in
    /// this project, so switching to another agent mid-project can warn the user
    /// and brief the new agent on its first turn.
    last_agent: Option<String>,
    /// Set when `fresh` switches away from `last_agent`, cleared once a turn
    /// lands on the new agent.
    switched_from: Option<String>,
    /// What a stopped or failed turn left unsent, until whoever wrote it takes it back.
    /// Nothing here runs, whatever is sent next.
    returned: Vec<Message>,
    /// Sent once and then taken back, so a copy that arrives late does nothing.
    dropped: VecDeque<String>,
}

pub(crate) struct Project {
    providers: ProviderLocks,
    id: String,
    host: Arc<dyn Host>,
    live: Mutex<Live>,
    jobs: mpsc::UnboundedSender<Job>,
    /// Rings when a session ends.
    gone: Notify,
    stop_scan: Notify,
}

// Model selection is shared across projects, including conversations that have no session yet.
type ProviderLocks = HashMap<&'static str, Arc<tokio::sync::RwLock<()>>>;
type ProviderChange = tokio::sync::OwnedRwLockWriteGuard<()>;

pub struct Turns {
    providers: ProviderLocks,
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

    /// Only a turn that finished sends the next one. What waited behind any other is the
    /// business of whoever wrote it.
    fn set_aside(&mut self) {
        self.returned.append(&mut self.status.queue);
        self.status.paused = self.returned.iter().any(|message| message.from.is_none());
    }

    fn see(&mut self, id: &str) {
        self.seen.push_back(id.into());
        if self.seen.len() > SEEN {
            self.seen.pop_front();
        }
    }

    fn drop_id(&mut self, id: &str) {
        if !self.seen.iter().any(|seen| seen == id) {
            self.see(id);
        }
        self.dropped.push_back(id.into());
        if self.dropped.len() > SEEN {
            self.dropped.pop_front();
        }
    }

    /// ChatGPT streams why it failed as a reply, and then fails with the same words. The
    /// failure names the service, and the reply would be signed nurb, so the reply goes.
    fn unsay(&mut self, trouble: &str) {
        let why = trouble.split_once(" error: ").map_or(trouble, |(_, why)| why).trim();
        let Some(kept) = self.text.trim_end().strip_suffix(why).filter(|_| !why.is_empty()).map(str::len) else { return };
        self.text.truncate(kept);
        if self.text.trim().is_empty() {
            self.settle_prose();
            let snapshot = self.snapshot();
            self.tell(snapshot);
        }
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
        ChatEvent::PartWritten { part_write, .. } => return Some(part_write.clone()),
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
    fn open(id: &str, host: Arc<dyn Host>, providers: ProviderLocks) -> Arc<Self> {
        let saved = host.saved(id, PROJECT_CHAT);
        let saved_agent = saved.as_ref().map(|(_, agent)| agent.clone());
        let (jobs, waiting) = mpsc::unbounded_channel();
        let project = Arc::new(Self {
            id: id.to_string(),
            providers,
            host,
            live: Mutex::new(Live {
                status: Status {
                    chat_id: None,
                    agent: saved_agent.clone(),
                    session: None,
                    phase: Phase::Idle,
                    scanning: false,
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
                model: None,
                started: None,
                writes: HashMap::new(),
                linked: HashSet::new(),
                answered: None,
                first: String::new(),
                last: None,
                extras: photos::Extras::default(),
                seen: VecDeque::new(),
                last_agent: saved_agent,
                switched_from: None,
                returned: Vec::new(),
                dropped: VecDeque::new(),
            }),
            jobs,
            gone: Notify::new(),
            stop_scan: Notify::new(),
        });
        tauri::async_runtime::spawn(write_down(Arc::downgrade(&project), waiting));
        project
    }

    // Never held across an await or a call into the host: an agent's events arrive
    // here with the agent's own locks held.
    fn live(&self) -> MutexGuard<'_, Live> {
        self.live.lock().unwrap()
    }

    /// What a new screen would be shown.
    pub(crate) fn now(&self) -> (Status, Vec<Entry>) {
        let live = self.live();
        (live.status.clone(), live.entries.clone())
    }

    /// The agent that answers in `chat`: the loaded one when this is the chat on screen,
    /// otherwise the one that last ran it. None means a new conversation, on the default.
    pub(crate) fn agent_for(&self, chat: Option<&str>) -> Option<String> {
        {
            let live = self.live();
            if live.status.chat_id.as_deref() == chat {
                return live.status.agent.clone();
            }
        }
        self.host.saved(&self.id, chat.unwrap_or(PROJECT_CHAT)).map(|(_, agent)| agent)
    }

    /// Whether this message has already come in.
    pub(crate) fn knows(&self, id: &str) -> bool {
        self.live().seen.iter().any(|seen| seen == id)
    }

    /// Whether this message was sent, or still will be.
    pub(crate) fn has(&self, id: &str) -> bool {
        let live = self.live();
        live.seen.iter().any(|seen| seen == id)
            && !live.dropped.iter().any(|dropped| dropped == id)
            && !live.returned.iter().any(|message| message.id == id)
    }

    pub(crate) fn busy(&self) -> bool {
        !matches!(self.live().status.phase, Phase::Idle | Phase::Restoring)
    }

    /// Whether the message that starts this part is here, waiting or just sent.
    pub(crate) fn starts(&self, part: &str) -> bool {
        let live = self.live();
        live.status.queue.iter().chain(&live.status.current).any(|message| message.new_part && message.chat_id.as_deref() == Some(part))
    }

    pub(crate) fn waiting(&self) -> usize {
        self.live().status.queue.len()
    }

    /// The messages a phone should take back.
    pub(crate) fn returned(&self, phone: &str) -> Vec<String> {
        self.live().returned.iter().filter(|m| m.from.as_deref() == Some(phone)).map(|m| m.id.clone()).collect()
    }

    fn path(&self, rest: &str) -> String {
        format!("/api/projects/{}/{rest}", self.id)
    }

    fn report(&self, busy: bool, completed: bool) {
        let (agent, chat_id, message, stopped) = {
            let live = self.live();
            let message = live.status.current.as_ref().map(|message| message.id.clone()).or_else(|| live.answered.clone());
            (live.status.agent.clone().unwrap_or_default(), live.status.chat_id.clone(), message, live.stopped)
        };
        self.host.activity(Activity { project_id: self.id.clone(), chat_id, message, agent, busy, completed, stopped: !busy && stopped });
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
            if part.project_id == self.id && live.extras.review {
                live.extras.review_key = review::write_key(&event);
                live.extras.captured = matches!(event, ChatEvent::PartWritten { .. });
            }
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
                let _ = self.jobs.send(Job::Quiet { path: self.path("part-links"), body });
            }
        }
        let driver = live.status.agent.as_deref() == Some("claude");
        // Hold the closing block until its review. Claude repeats streamed text as Prose.
        let reviewing = live.linked.len() == 1 && live.extras.review;
        match event {
            ChatEvent::AgentText { text } if reviewing => {
                if !driver { live.text.push_str(&text); }
            }
            ChatEvent::Prose { text } if reviewing => {
                if !live.text.is_empty() {
                    live.text.push_str("\n\n");
                }
                live.text.push_str(&text);
            }
            // Titles have no home in the app, and a live turn's own words are known.
            ChatEvent::SessionInfo { .. } | ChatEvent::UserText { .. } | ChatEvent::PartWritten { .. } => {}
            ChatEvent::PermissionRequest { id, title, options } => {
                self.settle(&mut live);
                live.status.permissions.push(Permission { id, title, options });
                live.tell_status();
                drop(live);
                self.host.news(&self.id, News::Asked);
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
                if turns_away && (!driver || reviewing) {
                    self.settle(&mut live);
                }
                live.log(other, None);
            }
        }
    }

    // Overview has its own session, but the engine files project messages without a part.
    fn part_chat<'a>(&self, chat: Option<&'a str>) -> Option<&'a str> {
        chat.filter(|id| *id != self.id)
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
        let mut body = json!({
            "id": row, "role": "assistant", "content": text,
            "agent": live.status.agent, "chat_id": self.part_chat(live.status.chat_id.as_deref()),
        });
        if let Some(model) = &live.model {
            body["model"] = json!(model);
        }
        let _ = self.jobs.send(Job::Post { path: self.path("messages"), body });
    }

    // --------------------------------------------------------------- what is done

    pub(crate) fn send(self: &Arc<Self>, message: Message) {
        {
            let mut live = self.live();
            if live.seen.contains(&message.id) {
                return;
            }
            let _provider = if self.pins_model(&message) {
                let Some(guard) = self.providers.get(message.agent.as_str()).and_then(|lock| lock.try_read().ok()) else {
                    live.see(&message.id);
                    live.status.paused |= message.from.is_none();
                    live.returned.push(message);
                    live.status.trouble = Some("Your model is changing. Send the message again once it’s ready.".into());
                    live.tell_status();
                    return;
                };
                Some(guard)
            } else {
                None
            };
            live.see(&message.id);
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
                Some(message) if live.status.retry && live.last.as_ref().is_some_and(|last| last.id == message.id) => message,
                Some(_) => return,
                None if live.status.queue.is_empty() => return,
                None => live.status.queue.remove(0),
            };
            if !stored {
                live.started = None;
            }
            live.stopped = false;
            live.first = message.id.clone();
            // Reserved before anything is awaited: a second Enter must queue, not
            // start a second agent.
            self.begin(&mut live, &message);
            message
        };
        self.focus(message.chat_id.as_deref(), true);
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
            if let End::Failed(Some(trouble)) = &end {
                live.unsay(trouble);
            }
            self.settle(&mut live);
            // Its conversation may have moved while it ran.
            message.chat_id = live.status.chat_id.clone();
            live.status.permissions.clear();
            live.writes.clear();
            let completed = matches!(end, End::Done);
            // One that never reached the agent leaves what the library's is drawing alone.
            if matches!(end, End::Done | End::Failed(_)) && live.turn_id.as_ref() == Some(&message.id) {
                let said = json!({ "turn": message.id, "chat_id": live.status.chat_id, "completed": completed });
                let _ = self.jobs.send(Job::Quiet { path: self.path("turn-ended"), body: said });
            }
            let clear = completed || matches!(end, End::Repeated);
            let failed = !clear && !live.stopped;
            match end {
                End::Done | End::Repeated => {
                    live.switched_from = None;
                    live.last_agent = live.status.agent.clone();
                }
                End::Unsent(trouble) => {
                    live.status.queue.insert(0, message.clone());
                    live.status.trouble = trouble.or(live.status.trouble.take());
                }
                End::Failed(trouble) => {
                    let refused = trouble.as_ref().is_some_and(|said| said.contains(crate::acp::MODEL_REFUSED));
                    live.extras.refused = refused;
                    // Claude goes on with the same conversation on another model.
                    if refused && live.status.agent.as_deref() == Some("codex") {
                        // Codex has the old model sum up the conversation before another one goes on with it, and
                        // that is turned down as well. So the next model starts a session of its own.
                        live.epoch += 1;
                        live.resume = None;
                        if live.answered.is_some() {
                            // It starts without the earlier messages, like another agent would.
                            live.switched_from = live.status.agent.clone();
                        }
                        if let Some(session) = live.status.session.take() {
                            self.host.close(&session);
                        }
                        self.host.select(&self.id, message.chat_id.as_deref().unwrap_or(PROJECT_CHAT), None);
                    }
                    let retry = refused || trouble.as_ref().is_some_and(|said| said.contains("auth_required"));
                    live.status.retry = retry;
                    if !retry {
                        live.switched_from = None;
                        live.last_agent = live.status.agent.clone();
                    }
                    live.last = Some(message.clone());
                    live.status.trouble = trouble.or(live.status.trouble.take());
                }
            }
            if clear && !live.stopped && !live.status.queue.is_empty() {
                message = live.status.queue.remove(0);
                stored = false;
                live.started = None;
                self.begin(&mut live, &message);
                if self.id == LIBRARY {
                    // A part the last message made is done with, whatever this one is about.
                    drop(live);
                    self.report(false, true);
                    self.report(true, false);
                } else if live.status.chat_id != message.chat_id {
                    drop(live);
                    self.report(false, completed);
                    self.focus(message.chat_id.as_deref(), true);
                    self.report(true, false);
                }
                continue;
            }
            live.set_aside();
            live.status.current = None;
            live.answered = Some(message.id.clone());
            live.enter(Phase::Idle);
            let (since, part) = (live.first.clone(), message.on_stage);
            drop(live);
            self.report(false, completed);
            let news = if completed {
                News::Done { since, part }
            } else if failed {
                News::Failed { since, part }
            } else {
                News::Stopped
            };
            self.host.news(&self.id, news);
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

    /// One queue serializes edits to shared geometry. Only change sessions when
    /// idle or when a queued message actually reaches the front.
    fn focus(&self, chat: Option<&str>, starting: bool) {
        if self.live().status.chat_id.as_deref() == chat {
            return;
        }
        let saved = self.host.saved(&self.id, chat.unwrap_or(PROJECT_CHAT));
        let previous = {
            let mut live = self.live();
            if (!starting && live.status.phase != Phase::Idle) || live.status.chat_id.as_deref() == chat {
                return;
            }
            live.epoch += 1;
            live.model = None;
            live.resume = saved.as_ref().map(|(session, _)| session.clone());
            live.last_agent = saved.map(|(_, agent)| agent);
            live.status.agent = live.last_agent.clone().or_else(|| live.status.current.as_ref().map(|m| m.agent.clone()));
            live.status.chat_id = chat.map(str::to_owned);
            live.status.trouble = None;
            live.status.retry = false;
            live.switched_from = None;
            live.told = None;
            live.last = None;
            live.entries.clear();
            live.text.clear();
            live.turn_id = None;
            let previous = live.status.session.take();
            live.tell(live.snapshot());
            previous
        };
        if let Some(previous) = previous {
            self.host.close(&previous);
        }
    }

    /// The conversation is filed under another id now: its part became one of a project's, or went into an
    /// assembly. The turn, what waits behind it and the agent's session go on under the new one. With no turn
    /// running, the new id keeps a session of its own, and one from before the app opened stays where it was.
    pub(crate) fn moved(&self, from: Option<&str>, to: &str) {
        let new = to.to_string();
        let taken = self.host.saved(&self.id, to).is_some();
        let session = {
            let mut live = self.live();
            let stays = live.status.phase == Phase::Idle && (taken || live.answered.is_none());
            if self.id == LIBRARY || from == Some(to) || live.status.chat_id.as_deref() != from || live.status.phase == Phase::Restoring {
                return;
            }
            let Live { status, returned, last, .. } = &mut *live;
            for message in status.queue.iter_mut().chain(returned).chain(&mut status.current).chain(last) {
                if message.chat_id.as_deref() == from {
                    message.chat_id = Some(new.clone());
                }
            }
            if stays {
                None
            } else {
                live.status.chat_id = Some(new);
                live.tell_status();
                Some(live.status.session.clone().or_else(|| live.resume.clone()))
            }
        };
        match session {
            None => self.focus(Some(to), false),
            Some(None) => {}
            Some(session) => self.host.select(&self.id, to, session),
        }
    }

    fn pins_model(&self, message: &Message) -> bool {
        !message.files.is_empty() || (self.id != LIBRARY && review::consequential(&message.text)
            && std::env::var_os("NURB_DISABLE_REVIEW").is_none())
    }

    async fn turn(self: &Arc<Self>, message: &Message, stored: bool) -> End {
        let agent = self.live().status.agent.clone().unwrap_or_else(|| message.agent.clone());
        // Never redirect queued review evidence, attachments or a phone message to another agent.
        if (message.from.is_some() || self.pins_model(message)) && message.agent != agent {
            return End::Unsent(Some("That message was written for another agent. Send it again if this one should have it.".into()));
        }
        if !message.files.is_empty() {
            if let Err(refused) = self.host.check_files(&self.id, &agent, message.files.clone()).await {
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
            match self.store(message, &agent).await {
                Err(refused) => return End::Unsent(Some(refused)),
                Ok(false) => return End::Repeated,
                Ok(true) => {}
            }
        }
        if stored {
            let mut live = self.live();
            // The account turned the pinned model down, and the person chose this one for the same message.
            if std::mem::take(&mut live.extras.refused) && live.extras.model.is_some() {
                live.extras.model = self.host.model(&agent, &session);
            }
            let pinned = live.extras.model.clone();
            drop(live);
            if pinned.is_some() && self.host.model(&agent, &session) != pinned {
                return End::Failed(Some("Your model changed during sign-in. Send the message again to use this model.".into()));
            }
        }
        // The library's agent may still be making this part, and two at once would write over each other.
        let library = self.live().extras.library_turn.clone();
        if let Some(library) = library {
            let stopped = self.stop_scan.notified();
            if !self.live().stopped {
                tokio::select! {
                    _ = stopped => {}
                    _ = self.host.library_done(library) => {}
                }
            }
        }
        let text = {
            let mut live = self.live();
            live.extras.review_key = None;
            if live.stopped {
                return End::Failed(Some("Stopped before the agent saw that message. Send it again if you still want it.".into()));
            }
            let started = live.started.clone();
            live.turn_id = Some(message.id.clone());
            live.linked.clear();
            let looking = if message.new_part { started.clone() } else { message.on_stage.clone() };
            let mut notes = Vec::new();
            if let Some(question) = &live.extras.followup {
                notes.push(question.clone());
            }
            if let Some(story) = &live.extras.library {
                notes.push(story.clone());
            }
            if let Some(did) = &live.extras.by_person {
                notes.push(did.clone());
            }
            if let Some(from) = live.switched_from.as_deref().filter(|_| self.id != LIBRARY) {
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
            if notes.is_empty() {
                message.text.clone()
            } else {
                // For the agent only: the transcript holds what the person typed.
                format!("{}\n\n{}", message.text, notes.join("\n\n"))
            }
        };
        let model = self.host.model_name(&agent, &session);
        self.live().model = model;
        let stopped = self.stop_scan.notified();
        if self.live().stopped {
            return End::Failed(None);
        }
        let text = tokio::select! {
            biased;
            _ = stopped => None,
            result = self.prepare_attachments(&agent, message, stored, text) => Some(result),
        };
        {
            let mut live = self.live();
            if live.status.scanning {
                live.status.scanning = false;
                live.tell_status();
            }
            if live.stopped {
                return End::Failed(None);
            }
            live.enter(Phase::Running);
        }
        let (text, files) = match text {
            None => return End::Failed(None),
            Some(Err(reply)) => {
                let mut live = self.live();
                live.text = reply;
                self.settle(&mut live);
                return End::Done;
            }
            Some(Ok(text)) => text,
        };
        match self.host.prompt(&session, text, files).await {
            Ok(_) if self.live().stopped => End::Failed(None),
            Ok(_) => {
                self.review(message, &agent).await;
                let mut live = self.live();
                live.extras.reviewing = false;
                if live.stopped { End::Failed(None) } else { End::Done }
            }
            Err(_) if self.live().stopped => End::Failed(None),
            Err(trouble) => End::Failed(Some(trouble)),
        }
    }

    /// Writes what the person said, which is also what puts a new part in the
    /// library. False when it was there already.
    async fn store(self: &Arc<Self>, message: &Message, agent: &str) -> Result<bool, String> {
        // The last turn's words come first, however long they waited on a build.
        self.flush().await;
        let chat = self.live().status.chat_id.clone();
        let mut body = json!({
            "id": message.id,
            "role": "user",
            "chat_id": self.part_chat(chat.as_deref()),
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
                .map(|path| path.rsplit(['/', '\\']).next().unwrap_or(path).to_string())
                .collect();
            let thumbnails = self.host.thumbnails(message.files.clone()).await;
            body["files"] = json!(names);
            if thumbnails.iter().any(Option::is_some) {
                body["thumbnails"] = json!(thumbnails);
            }
        }
        let said = self.host.post(self.path("messages"), body).await?;
        if said["repeated"] == json!(true) {
            return Ok(false);
        }
        let part = said["part"].as_str().map(str::to_string);
        let drafted = said["drafted"] == json!(true);
        self.prepare(message, agent, drafted);
        if let Some(context) = said["drawing_followup"].as_object() {
            self.live().extras.followup = Some(format!(
                "(Earlier drawing request and clarification: {}. If answering it, read get_project for that part and pin the chosen callout with its matching float default.)", json!(context)
            ));
        }
        if let Some(story) = said["library"].as_object() {
            let mut live = self.live();
            live.extras.library_turn = story["turn"].as_str().map(str::to_string);
            let new = story["said"].as_array().is_some_and(|said| !said.is_empty());
            live.extras.library = new.then(|| format!(
                "(The person talked about this part in the library chat, which you did not see. It was: {}. \
                The part may have changed since, so call get_project before you change it.)", story["said"]
            ));
        }
        if let Some(did) = said["by_person"].as_array().filter(|did| !did.is_empty()) {
            let did: Vec<_> = did.iter().filter_map(serde_json::Value::as_str).collect();
            self.live().extras.by_person = Some(format!(
                "(Since your last turn the person changed this part themselves, in the app. \"You\" is the person: {} \
                The source has changed, so call get_project before you change it, and keep what they did.)", did.join(" ")
            ));
        }
        // Leave both slots for photos or review. A draft already has a usable title.
        if drafted && !drawing::requested(message) && (!message.files.is_empty() || !self.live().extras.review) && !message.text.trim().is_empty()
            && !message.files.iter().any(|file| crate::acp::photo_type(std::path::Path::new(file)).is_some())
            && self.reserve(message, agent)
        {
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
                    if waiting.chat_id == message.chat_id && waiting.whole_project && !waiting.new_part && waiting.on_stage.is_none() {
                        waiting.on_stage = Some(name.clone());
                    }
                }
                live.tell(Update::PartStarted { name, chat_id: message.chat_id.clone() });
            }
        }
        Ok(true)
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
                if resume.is_some_and(|asked| asked != session) {
                    // The old conversation could not go on, so this one has to read the saved part first.
                    live.switched_from = Some(agent.to_string());
                }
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
        let chat = self.live().status.chat_id.clone();
        self.host.select(&self.id, chat.as_deref().unwrap_or(PROJECT_CHAT), Some(session.clone()));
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
                    live.set_aside();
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
                // The main session is idle during the photo read and the final review.
                Phase::Running if live.extras.reviewing => {
                    live.stopped = true;
                    self.stop_scan.notify_waiters();
                    return;
                }
                Phase::Starting => {
                    live.stopped = true;
                    self.stop_scan.notify_waiters();
                    return;
                }
                Phase::Running | Phase::Stopping => {}
            }
            live.stopped = true;
            live.enter(Phase::Stopping);
            live.status.session.clone()
        };
        self.stop_scan.notify_waiters();
        if let Some(session) = session {
            self.host.cancel(&session);
        }
    }

    /// Takes one queued message back, to change or to drop.
    pub(crate) fn unqueue(&self, id: &str) -> Option<Message> {
        let mut live = self.live();
        let at = live.status.queue.iter().position(|message| message.id == id)?;
        let message = live.status.queue.remove(at);
        live.drop_id(id);
        live.tell_status();
        Some(message)
    }

    /// Takes back one phone's message, from the line or from what came back. True when it
    /// will not run, also when it never arrived, so asking again is safe.
    pub(crate) fn take_back(&self, id: &str, phone: &str) -> bool {
        let mut live = self.live();
        let mine = |message: &Message| message.id == id && message.from.as_deref() == Some(phone);
        let queued = live.status.queue.len();
        live.status.queue.retain(|message| !mine(message));
        let returned = live.returned.len();
        live.returned.retain(|message| !mine(message));
        if live.status.queue.len() < queued {
            live.tell_status();
        } else if live.returned.len() == returned
            && live.seen.iter().any(|seen| seen == id)
            && !live.dropped.iter().any(|dropped| dropped == id)
        {
            // It is running, or it has.
            return false;
        }
        live.drop_id(id);
        true
    }

    /// Takes back what a stopped or failed turn left of this window's own, in order.
    pub(crate) fn reclaim(&self, chat: Option<&str>) -> Vec<Message> {
        let mut live = self.live();
        let (unsent, others) = std::mem::take(&mut live.returned)
            .into_iter()
            .partition(|message| message.from.is_none() && message.chat_id.as_deref() == chat);
        live.returned = others;
        if live.status.paused {
            live.status.paused = live.returned.iter().any(|m| m.from.is_none());
            live.tell_status();
        }
        unsent
    }

    /// A new conversation, with another agent when one is named.
    pub(crate) fn fresh(&self, agent: Option<String>, chat: Option<&str>) -> Result<(), String> {
        let session = {
            let mut live = self.live();
            if live.status.phase != Phase::Idle || live.status.chat_id.as_deref() != chat {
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
                        text: if self.id == LIBRARY {
                            format!("Switched to {next_label}. This starts a fresh conversation about your library.")
                        } else {
                            format!("Switched to {next_label}. This starts a fresh conversation, so {next_label} will read the saved part rather than the earlier chat.")
                        },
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
        self.host.select(&self.id, chat.unwrap_or(PROJECT_CHAT), None);
        // Whoever asked for these sizes is not the one who would hear them.
        if self.id != LIBRARY {
            let _ = self.jobs.send(Job::Post { path: self.path("asks"), body: json!({ "chat_id": self.part_chat(chat) }) });
        }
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

    /// The person's answer to a card that asked for a size. It is recorded at once, and the
    /// first one wins. `message` goes to the agent when it was the last one missing, with
    /// every answer in it. Saying it again is safe: the message's id names the answer too.
    pub(crate) async fn answer_size(self: &Arc<Self>, ask: &str, size: Value, mut message: Message) -> Result<Option<String>, String> {
        {
            // The agent may be about to ask for another one, and they go back together.
            let live = self.live();
            let busy = !matches!(live.status.phase, Phase::Idle | Phase::Restoring);
            if busy && !live.seen.contains(&message.id) {
                return Err("Answer when this turn is done. What you typed stays here.".into());
            }
        }
        let mut body = size;
        body["id"] = json!(message.id);
        let said = self.host.post(self.path(&format!("asks/{ask}")), body).await?;
        let Some(say) = said["say"].as_str() else { return Ok(None) };
        message.text = say.into();
        self.send(message);
        Ok(Some(say.into()))
    }

    /// The agent is signed in now, so whatever waited on that goes ahead.
    pub(crate) fn signed_in(self: &Arc<Self>) {
        let again = {
            let mut live = self.live();
            if live.status.phase != Phase::Idle {
                return;
            }
            live.status.trouble = None;
            // Keep the provider pinned until begin takes ownership of the replay.
            let retry = live.status.retry;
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
        self.stop_scan.notify_waiters();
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
        self.release(|live| live.turns == turns && live.watchers.is_empty() && live.status.phase == Phase::Idle);
    }

    /// Ends the agent's process when `now` says so, keeping the conversation to resume.
    fn release(&self, now: impl FnOnce(&Live) -> bool) {
        let session = {
            let mut live = self.live();
            if !now(&live) {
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
            Job::Quiet { path, body } => {
                let _ = project.host.post(path, body).await;
            }
            Job::Flush(done) => {
                let _ = done.send(());
            }
        }
    }
}

impl Turns {
    pub(crate) fn new(host: Arc<dyn Host>) -> Self {
        let providers = crate::agents::ALL.into_iter().map(|kind| (kind.id(), Default::default())).collect();
        Self { host, providers, projects: Mutex::new(HashMap::new()) }
    }

    pub(crate) fn project(&self, id: &str) -> Arc<Project> {
        let mut projects = self.projects.lock().unwrap();
        projects
            .entry(id.to_string())
            .or_insert_with(|| Project::open(id, self.host.clone(), self.providers.clone()))
            .clone()
    }

    pub(crate) fn working(&self) -> Vec<Activity> {
        let projects: Vec<_> = self.projects.lock().unwrap().values().cloned().collect();
        projects
            .iter()
            .filter_map(|project| {
                let live = project.live();
                let busy = !matches!(live.status.phase, Phase::Idle | Phase::Restoring);
                busy.then(|| Activity {
                    project_id: project.id.clone(),
                    chat_id: live.status.chat_id.clone(),
                    message: live.status.current.as_ref().map(|message| message.id.clone()),
                    agent: live.status.agent.clone().unwrap_or_default(),
                    busy,
                    completed: false,
                    stopped: false,
                })
            })
            .collect()
    }

    /// Hold through both the preference write and the live session update. A photo
    /// either enters the queue before this check or comes back to the composer.
    pub(crate) fn provider_change(&self, agent: &str, refreshing_key: bool) -> Result<ProviderChange, String> {
        let guard = self.providers[agent].clone().try_write_owned()
            .map_err(|_| "The model is changing. Try again in a moment.".to_string())?;
        let projects: Vec<_> = self.projects.lock().unwrap().values().cloned().collect();
        for project in projects {
            let live = project.live();
            let pinned = |m: &Message| m.agent == agent && project.pins_model(m);
            if live.status.queue.iter().any(pinned) || live.status.current.as_ref().is_some_and(pinned) {
                return Err("Wait for the agent to finish your message, then try again.".into());
            }
            // After a refusal, another model is what gets the message answered.
            if !refreshing_key && live.status.retry && !live.extras.refused && live.last.as_ref().is_some_and(pinned) {
                return Err("Sign in to the same model to retry your message, or start a new conversation before switching.".into());
            }
        }
        Ok(guard)
    }

    pub(crate) fn let_go_of(&self, agent: &str) -> Result<ProviderChange, String> {
        self.release_agent(agent, agent != "own")
    }

    /// Idle conversations drop their processes before an account changes.
    pub(crate) fn release_agent(&self, agent: &str, refreshing_key: bool) -> Result<ProviderChange, String> {
        let guard = self.provider_change(agent, refreshing_key)?;
        let projects: Vec<_> = self.projects.lock().unwrap().values().cloned().collect();
        let theirs = |project: &Arc<Project>| project.live().status.agent.as_deref() == Some(agent);
        if projects.iter().any(|project| theirs(project) && project.live().status.phase != Phase::Idle) {
            return Err("Wait for the agent to finish answering, then try again.".into());
        }
        for project in projects.iter().filter(|project| theirs(project)) {
            project.release(|live| live.status.phase == Phase::Idle);
        }
        Ok(guard)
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
        let dir = crate::project_path(&app, project);
        Box::pin(async move { crate::acp::start(app, dir?, kind?, sink, resume).await })
    }

    fn prompt(&self, session: &str, text: String, files: Vec<String>) -> Later<Result<String, String>> {
        let (app, session) = (self.0.clone(), session.to_string());
        Box::pin(async move { crate::acp::prompt(&app, session, text, files).await })
    }

    fn cancel(&self, session: &str) {
        if let Err(error) = crate::acp::cancel(&self.0, session) {
            diagnostic!("[turns] could not stop {session}: {error}");
        }
    }

    fn close(&self, session: &str) {
        crate::acp::close(&self.0, session);
    }

    fn answer(&self, session: &str, request: u32, option: String) -> Result<(), String> {
        crate::acp::respond_permission(&self.0, session, request, option)
    }

    fn check_files(&self, project: &str, agent: &str, files: Vec<String>) -> Later<Result<(), String>> {
        Box::pin(crate::acp::read_attachments(self.0.clone(), project.to_string(), files, agent == "claude", crate::phone::using_remote(&self.0)))
    }

    fn scan(&self, agent: &str, session: Option<String>, files: Vec<String>, ask: &str) -> Later<Result<String, String>> {
        let model = session.as_deref().and_then(|id| self.model(agent, id));
        let Some(model) = model else {
            return Box::pin(async { Err("No image model selected.".into()) });
        };
        let read = self.inspect(agent, model, crate::hardware::Image::Files(files), ask.into());
        Box::pin(async move { read.await.ok_or_else(|| "Couldn’t read the photos with this model.".into()) })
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

    fn model(&self, agent: &str, session: &str) -> Option<String> {
        crate::acp::session_model(&self.0, crate::agents::AgentKind::parse(agent).ok()?, session)
    }

    fn model_name(&self, agent: &str, session: &str) -> Option<String> {
        crate::acp::session_model_name(&self.0, crate::agents::AgentKind::parse(agent).ok()?, session)
    }

    fn inspect(&self, agent: &str, model: String, image: crate::hardware::Image, ask: String) -> Later<Option<String>> {
        let launcher = self.0.state::<crate::env::Launcher>().inner().clone();
        let kind = crate::agents::AgentKind::parse(agent).ok();
        Box::pin(async move { crate::hardware::inspect(&launcher, kind?, model, image, &ask).await })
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

    fn library_done(&self, message: String) -> Later<()> {
        let library = self.0.state::<Turns>().project(LIBRARY);
        Box::pin(async move {
            while library.now().0.current.is_some_and(|current| current.id == message) {
                tokio::time::sleep(Duration::from_millis(300)).await;
            }
        })
    }

    fn saved(&self, project: &str, chat: &str) -> Option<(String, String)> {
        // A chat with an agent the app no longer offers (Gemini) starts over on the default.
        self.0
            .state::<crate::sessions::SessionStore>()
            .saved_chat(&crate::phone::chat_key(&self.0, project), chat)
            .filter(|(_, agent)| crate::agents::AgentKind::parse(agent).is_ok())
    }

    fn select(&self, project: &str, chat: &str, session: Option<String>) {
        self.0
            .state::<crate::sessions::SessionStore>()
            .select_part_chat(&crate::phone::chat_key(&self.0, project), chat, session);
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
        crate::phone::stir(&self.0);
        crate::background::settle(&self.0);
    }

    fn news(&self, project: &str, news: News) {
        if project != LIBRARY {
            crate::phone::news(&self.0, project, news);
        }
    }
}

#[tauri::command]
pub fn turn_focus(turns: State<Turns>, project_id: String, chat_id: Option<String>) {
    turns.project(&project_id).focus(chat_id.as_deref(), false);
}

#[tauri::command]
pub fn turn_moved(turns: State<Turns>, project_id: String, from: Option<String>, to: String) {
    turns.project(&project_id).moved(from.as_deref(), &to);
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
pub fn turn_reclaim(turns: State<Turns>, project_id: String, chat_id: Option<String>) -> Vec<Message> {
    turns.project(&project_id).reclaim(chat_id.as_deref())
}

#[tauri::command]
pub fn turn_fresh(turns: State<Turns>, project_id: String, agent: Option<String>, chat_id: Option<String>) -> Result<(), String> {
    turns.project(&project_id).fresh(agent, chat_id.as_deref())
}

#[tauri::command]
pub fn turn_answer(turns: State<Turns>, project_id: String, request: u32, option: String) -> Result<(), String> {
    turns.project(&project_id).answer(request, option)
}

#[tauri::command]
pub async fn turn_size(turns: State<'_, Turns>, project_id: String, ask: String, size: Value, message: Message) -> Result<(), String> {
    let project = turns.project(&project_id);
    project.answer_size(&ask, size, message).await.map(|_| ())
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
