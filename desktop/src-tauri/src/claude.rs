//! The Claude driver: the user's own `claude` binary, run as one long-lived
//! child per chat session in print mode with stream-json on both pipes.
//!
//! No adapter sits in the middle, so the app owns the whole contract: the
//! nurb tools are handed to the CLI as an http MCP server pointed at the
//! serve, everything else is switched off, and the CLI's event lines map onto
//! the same ChatEvent channel the ACP agents use.

use std::collections::HashMap;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, AtomicI32, Ordering};
use std::sync::{Arc, Mutex};

use serde_json::Value;
use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
use tokio::process::{Child, ChildStdin};
use tokio::sync::oneshot;

use crate::acp::events::{capped, ChatEvent, Sink};
use crate::acp::sandbox;
use crate::agents::AgentKind;
use crate::prefs::{ConfigChoice, ConfigRow, PrefStore};

/// The oldest CLI whose print mode waits for its MCP servers before the first
/// turn. Older ones can start turn 1 with no nurb tools at all.
const MINIMUM: (u32, u32, u32) = (2, 1, 221);

/// The models the picker offers. The CLI resolves an alias against the user's
/// plan, which is why there is no hardcoded model id here.
const MODELS: [(&str, &str); 4] = [
    ("default", "Default"),
    ("fable", "Fable"),
    ("opus", "Opus"),
    ("sonnet", "Sonnet"),
];

/// How hard the model thinks, the CLI's `--effort` levels. Default leaves the
/// flag off and lets the CLI decide.
const EFFORTS: [(&str, &str); 6] = [
    ("default", "Default"),
    ("low", "Low"),
    ("medium", "Medium"),
    ("high", "High"),
    ("xhigh", "Extra high"),
    ("max", "Max"),
];

/// Fast mode. The CLI bills it as extra usage on top of the plan, so the
/// picker says so beside the switch.
const SPEEDS: [(&str, &str); 2] = [("off", "Off"), ("on", "On")];

pub struct Drivers {
    sessions: Mutex<HashMap<String, Arc<Session>>>,
}

type Picks = Vec<(String, String)>;

pub(crate) struct Session {
    pub(crate) project: PathBuf,
    pgid: AtomicI32,
    pipe: tokio::sync::Mutex<Pipe>,
    turn: Mutex<Option<oneshot::Sender<Result<String, String>>>>,
    /// Set by cancel, so the exit that follows reads as a stop, not a crash.
    stopped: AtomicBool,
    /// The model and speed this child runs with, by category. The picks are shared
    /// by every Claude chat and read at spawn, so a pick made in another chat since
    /// does not reach this one: the picker reads these, not the store.
    picks: Mutex<Picks>,
}

/// The child's stdin and the prompt it has not answered yet. One lock, so a
/// prompt is either in the child being replaced, and gets sent again, or waits
/// and goes to the new one. It is never lost or doubled.
struct Pipe {
    stdin: ChildStdin,
    unanswered: Option<Value>,
}

impl Pipe {
    async fn write(&mut self, line: &Value) -> Result<(), String> {
        self.stdin
            .write_all(format!("{line}\n").as_bytes())
            .await
            .map_err(|e| format!("Claude stopped listening: {e}"))?;
        self.stdin
            .flush()
            .await
            .map_err(|e| format!("Claude stopped listening: {e}"))
    }
}

impl Drivers {
    pub fn new() -> Self {
        Self {
            sessions: Mutex::new(HashMap::new()),
        }
    }

    pub(crate) fn get(&self, session_id: &str) -> Option<Arc<Session>> {
        self.sessions.lock().unwrap().get(session_id).cloned()
    }

    pub(crate) fn remove(&self, session_id: &str) {
        if let Some(session) = self.sessions.lock().unwrap().remove(session_id) {
            session.signal(crate::process::TERM);
        }
    }

    /// Synchronous kill of every driver, for app exit where the async
    /// teardown may never run.
    pub fn shutdown(&self) {
        for session in std::mem::take(&mut *self.sessions.lock().unwrap()).values() {
            session.signal(crate::process::TERM);
        }
    }
}

impl Session {
    fn signal(&self, signal: i32) {
        // A pgid of 0 would be the app's own group.
        let pgid = self.pgid.load(Ordering::SeqCst);
        if pgid > 0 {
            crate::process::signal_tree(pgid, signal);
        }
    }

    /// One user turn: the prompt goes in as a single stream-json line, and the
    /// turn ends when the CLI's `result` line arrives.
    pub(crate) async fn prompt(&self, content: Value) -> Result<String, String> {
        let (done, wait) = oneshot::channel();
        {
            let mut turn = self.turn.lock().unwrap();
            if turn.is_some() {
                return Err("Claude is still answering; wait for that to finish".into());
            }
            *turn = Some(done);
        }
        let line = serde_json::json!({
            "type": "user",
            "message": { "role": "user", "content": content },
        });
        {
            let mut pipe = self.pipe.lock().await;
            if let Err(error) = pipe.write(&line).await {
                // Nobody will answer it, and a turn left waiting refuses every later one.
                self.turn.lock().unwrap().take();
                return Err(error);
            }
            pipe.unanswered = Some(line);
        }
        wait.await
            .map_err(|_| "Claude stopped unexpectedly".to_string())?
    }

    /// Switches the running child, so the picker never names a model this
    /// chat is not on. The CLI takes it between turns or mid-turn alike.
    pub(crate) async fn set_model(&self, model: &str) -> Result<(), String> {
        let mut pipe = self.pipe.lock().await;
        pipe.write(&set_model_line(model)).await?;
        self.picked("model", model);
        Ok(())
    }

    /// Fast mode also lands on the running child, from its next request on.
    pub(crate) async fn set_fast(&self, on: bool) -> Result<(), String> {
        let mut pipe = self.pipe.lock().await;
        pipe.write(&set_fast_line(on)).await?;
        self.picked("fast", if on { "on" } else { "off" });
        Ok(())
    }

    fn picked(&self, category: &str, value: &str) {
        let mut picks = self.picks.lock().unwrap();
        picks.retain(|(key, _)| key != category);
        picks.push((category.into(), value.into()));
    }

    /// SIGINT: measured on 2.1.272, the CLI answers with an
    /// `error_during_execution` result and exits, so a stop ends the child.
    /// The session itself survives on disk and the next message resumes it.
    pub(crate) fn cancel(&self) {
        self.stopped.store(true, Ordering::SeqCst);
        self.signal(crate::process::INTERRUPT);
    }
}

/// The CLI's own control request. "default" is an alias it understands, and
/// resets the child to the plan's default model.
pub(crate) fn set_model_line(model: &str) -> Value {
    serde_json::json!({
        "type": "control_request",
        "request_id": uuid::Uuid::new_v4().to_string(),
        "request": { "subtype": "set_model", "model": model },
    })
}

/// The same settings `--settings` carries at spawn. Fast mode in print mode is
/// opt-in through flag settings only; the user's own settings file is not read
/// for it.
pub(crate) fn set_fast_line(on: bool) -> Value {
    serde_json::json!({
        "type": "control_request",
        "request_id": uuid::Uuid::new_v4().to_string(),
        "request": { "subtype": "apply_flag_settings", "settings": { "fastMode": on } },
    })
}

/// How the CLI words a `--resume` of a session it has no transcript of.
const LOST_SESSION: &str = "No conversation found";

/// The ACP path says the same when its restore fails.
const RESTORE_FAILED: &str = "Couldn't restore this conversation, so this is a fresh one.";

/// More text than this would crowd out the conversation it was attached to.
pub(crate) const TEXT_LIMIT: usize = 100 * 1024;

/// What one turn says: the user's words, then each file as a block the model
/// reads itself. Every built-in tool is off, so a link to a path would be a
/// file the CLI has no way to open.
/// `content` with a text block after the user's own words. The transcript shows
/// what the user typed, so a note here reaches the agent and nobody else.
pub(crate) fn with_note(content: Value, note: &str) -> Value {
    let note = serde_json::json!({ "type": "text", "text": note });
    match content {
        Value::String(text) if text.trim().is_empty() => Value::Array(vec![note]),
        Value::String(text) => Value::Array(vec![serde_json::json!({ "type": "text", "text": text }), note]),
        Value::Array(mut blocks) => {
            blocks.push(note);
            Value::Array(blocks)
        }
        other => other,
    }
}

pub(crate) fn user_content(
    text: String,
    attachments: &[String],
    meshes: &crate::acp::Meshes,
) -> Result<Value, String> {
    use base64::Engine;
    if attachments.is_empty() {
        return Ok(Value::String(text));
    }
    let mut blocks = Vec::new();
    if !text.trim().is_empty() {
        blocks.push(serde_json::json!({ "type": "text", "text": text }));
    }
    for path in attachments {
        // A mesh goes as the picture and measurements the serve made of it.
        if let Some((description, png)) = meshes.get(path) {
            if png.is_empty() {
                blocks.push(serde_json::json!({ "type": "text", "text": description }));
                continue;
            }
            blocks.push(serde_json::json!({
                "type": "image",
                "source": {
                    "type": "base64",
                    "media_type": "image/png",
                    "data": base64::engine::general_purpose::STANDARD.encode(png),
                },
            }));
            blocks.push(serde_json::json!({ "type": "text", "text": description }));
            continue;
        }
        blocks.push(attachment_block(Path::new(path))?);
    }
    Ok(Value::Array(blocks))
}

fn attachment_block(path: &Path) -> Result<Value, String> {
    use base64::Engine;
    let encode = |data: Vec<u8>| base64::engine::general_purpose::STANDARD.encode(data);
    let name = crate::acp::attachment_name(path)?;
    if path.is_dir() {
        return Err(format!("{name} is a folder. Attach the files in it instead."));
    }
    if let Some((mime, data)) = crate::acp::attached_image(path, &name)? {
        return Ok(serde_json::json!({
            "type": "image",
            "source": { "type": "base64", "media_type": mime, "data": encode(data) },
        }));
    }
    let data = crate::acp::read_attachment(path, &name)?;
    if crate::acp::attachment_extension(path).as_deref() == Some("pdf") {
        return Ok(serde_json::json!({
            "type": "document",
            "title": name,
            "source": { "type": "base64", "media_type": "application/pdf", "data": encode(data) },
        }));
    }
    let text = String::from_utf8(data)
        .ok()
        .filter(|text| !text.contains('\0'))
        .ok_or_else(|| format!("Claude can't open {name}. It reads photos, PDFs, text files, and 3MF, STL or OBJ models, so attach a screenshot of it instead."))?;
    if text.len() > TEXT_LIMIT {
        return Err(format!("{name} is too long to attach (over 100KB of text)"));
    }
    Ok(serde_json::json!({
        "type": "text",
        "text": format!("Attached file \"{name}\":\n\n{text}"),
    }))
}

/// What one stdout line means. Events go straight to the webview; the other
/// two drive the session's own state.
pub(crate) enum Signal {
    Event(ChatEvent),
    Init {
        session_id: String,
        tools_ready: bool,
        detail: String,
    },
    Result {
        stop: String,
        is_error: bool,
        text: String,
        /// Why fast mode did not run although it was asked for. The CLI
        /// says `sdk_opt_in_required` when it simply was not asked.
        fast_blocked: Option<String>,
    },
}

/// The whole mapping from the CLI's stream-json to what the chat column
/// renders. Pure, so the shapes are testable against recorded lines.
pub(crate) fn map_line(line: &Value) -> Vec<Signal> {
    match line.get("type").and_then(Value::as_str) {
        Some("stream_event") => delta_signal(line.get("event")).into_iter().collect(),
        // A limit, an outage or a sign-in problem in the CLI's own words. The result repeats
        // them, and here they would read as nurb's reply, about a limit of its own.
        Some("assistant") if line["error"].is_string() && line["message"]["model"] == "<synthetic>" => Vec::new(),
        Some("assistant") => content_of(line)
            .iter()
            .filter_map(assistant_block)
            .map(Signal::Event)
            .collect(),
        Some("user") => content_of(line)
            .iter()
            .filter_map(tool_result)
            .map(Signal::Event)
            .collect(),
        Some("result") => vec![Signal::Result {
            stop: string_of(line, "stop_reason")
                .or_else(|| string_of(line, "subtype"))
                .unwrap_or_else(|| "end_turn".into()),
            is_error: line
                .get("is_error")
                .and_then(Value::as_bool)
                .unwrap_or(false),
            // A turn that never ran has no `result`, only the CLI's `errors`.
            text: string_of(line, "result").unwrap_or_else(|| {
                line.get("errors")
                    .and_then(Value::as_array)
                    .map(|errors| {
                        errors
                            .iter()
                            .filter_map(Value::as_str)
                            .collect::<Vec<_>>()
                            .join("\n")
                    })
                    .unwrap_or_default()
            }),
            fast_blocked: string_of(line, "fast_mode_disabled_reason")
                .filter(|reason| reason != "sdk_opt_in_required"),
        }],
        Some("system") if line.get("subtype").and_then(Value::as_str) == Some("init") => {
            let servers = line
                .get("mcp_servers")
                .and_then(Value::as_array)
                .cloned()
                .unwrap_or_default();
            let nurb = servers
                .iter()
                .find(|server| server.get("name").and_then(Value::as_str) == Some("nurb"));
            let status = nurb
                .and_then(|server| string_of(server, "status"))
                .unwrap_or_else(|| "missing".into());
            vec![Signal::Init {
                session_id: string_of(line, "session_id").unwrap_or_default(),
                tools_ready: matches!(status.as_str(), "connected" | "pending"),
                detail: status,
            }]
        }
        _ => Vec::new(),
    }
}

fn content_of(line: &Value) -> Vec<Value> {
    line.get("message")
        .and_then(|message| message.get("content"))
        .and_then(Value::as_array)
        .cloned()
        .unwrap_or_default()
}

fn string_of(value: &Value, key: &str) -> Option<String> {
    value
        .get(key)
        .and_then(Value::as_str)
        .map(str::to_string)
        .filter(|text| !text.is_empty())
}

fn delta_signal(event: Option<&Value>) -> Option<Signal> {
    let event = event?;
    if event.get("type").and_then(Value::as_str) != Some("content_block_delta") {
        return None;
    }
    let delta = event.get("delta")?;
    match delta.get("type").and_then(Value::as_str) {
        Some("text_delta") => Some(Signal::Event(ChatEvent::AgentText {
            text: string_of(delta, "text")?,
        })),
        Some("thinking_delta") => Some(Signal::Event(ChatEvent::AgentThought {
            text: string_of(delta, "thinking")?,
        })),
        // input_json_delta: the tool_use block arrives complete later.
        _ => None,
    }
}

/// A finished assistant block. Text arrives twice (as deltas and then whole),
/// so the complete copy is sent as prose for the webview to swap in.
fn assistant_block(block: &Value) -> Option<ChatEvent> {
    match block.get("type").and_then(Value::as_str) {
        Some("text") => Some(ChatEvent::Prose {
            text: string_of(block, "text")?,
        }),
        Some("tool_use") => {
            let title = string_of(block, "name")?
                .trim_start_matches("mcp__nurb__")
                .to_string();
            let input = block.get("input");
            Some(ChatEvent::ToolCall {
                id: string_of(block, "id")?,
                part_write: crate::acp::PartWrite::from_input(Some(&title), input),
                kind: if LOOKS_UP.split(',').any(|tool| tool == title) { "fetch" } else { "nurb" }.into(),
                title,
                status: "in_progress".into(),
                input: input.and_then(|input| capped(input.to_string())),
                output: None,
                locations: Vec::new(),
            })
        }
        _ => None,
    }
}

fn tool_result(block: &Value) -> Option<ChatEvent> {
    if block.get("type").and_then(Value::as_str) != Some("tool_result") {
        return None;
    }
    let failed = block
        .get("is_error")
        .and_then(Value::as_bool)
        .unwrap_or(false);
    Some(ChatEvent::ToolCallUpdate {
        id: string_of(block, "tool_use_id")?,
        title: None,
        status: Some(if failed { "failed" } else { "completed" }.into()),
        part_write: None,
        input: None,
        output: capped(result_text(block.get("content"))),
        locations: Vec::new(),
    })
}

/// The text of a tool result. Renders are pictures the chat column does not
/// show, so they become a word rather than a wall of base64.
fn result_text(content: Option<&Value>) -> String {
    match content {
        Some(Value::String(text)) => text.clone(),
        Some(Value::Array(blocks)) => blocks
            .iter()
            .map(|block| match block.get("type").and_then(Value::as_str) {
                Some("image") => "[image]".to_string(),
                _ => string_of(block, "text").unwrap_or_default(),
            })
            .filter(|text| !text.is_empty())
            .collect::<Vec<_>>()
            .join("\n"),
        _ => String::new(),
    }
}

/// Of Claude's own tools it gets the two that look things up: a search, and reading one public page. A board nobody
/// at nurb has heard of is only known on its maker's page.
const LOOKS_UP: &str = "WebSearch,WebFetch";

/// The argv after the binary. The tool switches are the whole security story: every built-in tool that reaches this
/// computer stays off, the terminal and files above all, and only the nurb MCP server and the web are allowed. The page
/// reader refuses localhost and speaks only https, so it can't read the engine beside the tools.
pub(crate) fn spawn_args(
    mcp_url: &str,
    token: &str,
    project_id: &str,
    model: Option<&str>,
    effort: Option<&str>,
    fast: bool,
    session: &str,
    resume: bool,
) -> Vec<String> {
    let mut url = format!("{}/mcp", mcp_url.trim_end_matches('/'));
    if project_id == crate::turns::LIBRARY {
        url.push_str(&format!("?library={}", crate::turns::library_origin()));
    }
    let mcp = serde_json::json!({
        "mcpServers": {
            "nurb": {
                "type": "http",
                "url": url,
                "headers": { "Authorization": format!("Bearer {token}") },
            }
        }
    });
    let mut args: Vec<String> = [
        "-p",
        "--output-format",
        "stream-json",
        "--input-format",
        "stream-json",
        "--verbose",
        "--include-partial-messages",
        "--strict-mcp-config",
        "--mcp-config",
    ]
    .iter()
    .map(|arg| (*arg).to_string())
    .collect();
    args.push(mcp.to_string());
    args.extend(
        ["--tools", LOOKS_UP, "--allowedTools", &format!("mcp__nurb__*,{LOOKS_UP}")]
            .iter()
            .map(|arg| (*arg).to_string()),
    );
    if let Some(model) = model.filter(|model| *model != "default") {
        args.push("--model".into());
        args.push(model.to_string());
    }
    if let Some(effort) = effort.filter(|effort| *effort != "default") {
        args.push("--effort".into());
        args.push(effort.to_string());
    }
    if fast {
        args.push("--settings".into());
        args.push(r#"{"fastMode":true}"#.into());
    }
    // The CLI says nothing, not even init, until the first prompt arrives on
    // stdin, so the session id is minted here and handed to it rather than
    // read back. A resume carries the id it was born with.
    args.push(if resume { "--resume" } else { "--session-id" }.into());
    args.push(session.to_string());
    args.push("--append-system-prompt".into());
    if project_id == crate::turns::LIBRARY {
        args.push(format!("{}{}{}{}{}{}", crate::acp::LIBRARY_CONTEXT, crate::acp::FIRST_WORD, crate::acp::SMALL_CHANGE, crate::acp::LOOK_UP, crate::acp::IN_CHAT, sandbox::OPENS_NOTHING));
        return args;
    }
    args.push(format!(
        "You are inside the nurb desktop app, working on nurb project_id \"{project_id}\". \
         Everything about the design goes through the nurb tools; there are no files to edit. \
         Call read_guide once before writing or redesigning a part. \
         The user is a hobbyist who makes things with the tools on their list: plain words, no code and no file names unless asked.{}{}{}{}{}",
        crate::acp::FIRST_WORD, crate::acp::SMALL_CHANGE, crate::acp::LOOK_UP, crate::acp::IN_CHAT, sandbox::OPENS_NOTHING
    ));
    args
}

/// The child, under the same Seatbelt profile every agent runs in.
pub(crate) fn spawn(
    bin: &Path,
    args: Vec<String>,
    project: &Path,
    launcher: &crate::env::Launcher,
) -> Result<Child, String> {
    let (program, args) = sandbox::wrap(
        bin.to_string_lossy().into_owned(),
        args,
        project,
        launcher,
    );
    let mut command = crate::process::async_command(program);
    #[cfg(unix)]
    command.process_group(0);
    #[cfg(windows)]
    command.creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW);
    command.args(args)
        // An npm install of claude is a node script, and the agent runs git
        // and friends: neither is on the bare PATH a Finder launch gets.
        .env("PATH", crate::env::user_path())
        .current_dir(project)
        .stdin(std::process::Stdio::piped())
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped())
        .spawn()
        .map_err(|e| format!("could not start Claude: {e}"))
}

/// Installed, current enough, and signed in. All three are cheap, and each
/// error string is one the chat column knows how to explain.
fn ready_binary() -> Result<PathBuf, String> {
    let bin = AgentKind::Claude.native_bin().ok_or("claude_missing")?;
    let version = crate::process::command(&bin)
        .arg("--version")
        .env("PATH", crate::env::user_path())
        .output()
        .ok()
        .and_then(|out| String::from_utf8(out.stdout).ok())
        .ok_or("claude_missing")?;
    let version = version.split_whitespace().next().unwrap_or("").to_string();
    if !is_current(&version) {
        return Err(format!("claude_outdated: {version}"));
    }
    let signed_in = crate::process::command(&bin)
        .args(["auth", "status"])
        .env("PATH", crate::env::user_path())
        .output()
        .map(|out| out.status.success())
        .unwrap_or(false);
    if !signed_in {
        return Err("auth_required".into());
    }
    Ok(bin)
}

fn is_current(version: &str) -> bool {
    let mut parts = version.split('.').map(|part| part.parse::<u32>().ok());
    let found = (
        parts.next().flatten().unwrap_or(0),
        parts.next().flatten().unwrap_or(0),
        parts.next().flatten().unwrap_or(0),
    );
    found >= MINIMUM
}

pub(crate) async fn start(
    app: tauri::AppHandle,
    project: PathBuf,
    channel: Sink,
    resume: Option<String>,
) -> Result<String, String> {
    use tauri::Manager;
    let bin = ready_binary()?;
    let serve = {
        let app = app.clone();
        tauri::async_runtime::spawn_blocking(move || {
            app.state::<crate::supervisor::Supervisor>().ensure()
        })
        .await
        .map_err(|e| e.to_string())??
    };
    let project_id = crate::acp::project_key(&project);
    let launcher = app.state::<crate::env::Launcher>().inner().clone();
    // The picks are read per spawn: one made since the last child still counts.
    let launch = {
        let app = app.clone();
        let project = project.clone();
        move |session: &str, resume: bool| {
            let chosen = app.state::<PrefStore>().chosen(AgentKind::Claude.id());
            let pick = |category: &str| {
                chosen
                    .iter()
                    .find(|(key, _)| key == category)
                    .map(|(_, value)| value.as_str())
            };
            let args = spawn_args(
                &serve.url,
                &serve.token,
                &project_id,
                pick("model"),
                pick("thought_level"),
                pick("fast") == Some("on"),
                session,
                resume,
            );
            let child = spawn(&bin, args, &project, &launcher)?;
            let picks = chosen.into_iter().filter(|(key, _)| key == "model" || key == "fast").collect();
            Ok::<_, String>((child, picks))
        }
    };
    let session_id = resume
        .clone()
        .unwrap_or_else(|| uuid::Uuid::new_v4().to_string());
    let (mut child, picks) = launch(&session_id, resume.is_some())?;
    let pgid = child.id().unwrap_or_default() as i32;
    let stdin = child.stdin.take().ok_or("Claude has no input pipe")?;
    let stdout = child.stdout.take().ok_or("Claude has no output pipe")?;
    drain_stderr(child.stderr.take());

    let session = Arc::new(Session {
        project,
        pgid: AtomicI32::new(pgid),
        pipe: tokio::sync::Mutex::new(Pipe {
            stdin,
            unanswered: None,
        }),
        turn: Mutex::new(None),
        stopped: AtomicBool::new(false),
        picks: Mutex::new(picks),
    });
    app.state::<Drivers>()
        .sessions
        .lock()
        .unwrap()
        .insert(session_id.clone(), session.clone());
    let id = session_id.clone();
    tauri::async_runtime::spawn(async move {
        let fresh = || launch(&id, false);
        read_stream(child, stdout, &channel, &session, &id, resume.is_some(), fresh).await;
        // A quick resume reuses the id, and that newer session is not this one's to drop.
        let drivers = app.state::<Drivers>();
        let mut sessions = drivers.sessions.lock().unwrap();
        if sessions.get(&id).is_some_and(|current| Arc::ptr_eq(current, &session)) {
            sessions.remove(&id);
        }
    });
    Ok(session_id)
}

/// One session's stdout, start to grave: events to the webview, and every
/// turn resolved even when the process dies.
async fn read_stream(
    mut child: Child,
    stdout: tokio::process::ChildStdout,
    channel: &Sink,
    session: &Session,
    session_id: &str,
    resumed: bool,
    fresh: impl Fn() -> Result<(Child, Picks), String>,
) {
    // One session error per session: the column forgets the session on it.
    let mut reported = false;
    let mut resumed = resumed;
    // Said once per reason, not once per turn.
    let mut fast_said: Option<String> = None;
    let mut lines = BufReader::new(stdout).lines();
    'stream: while let Ok(Some(line)) = lines.next_line().await {
        let Ok(value) = serde_json::from_str::<Value>(&line) else {
            continue;
        };
        for signal in map_line(&value) {
            match signal {
                Signal::Event(event) => channel.send(event),
                Signal::Init {
                    session_id: id,
                    tools_ready,
                    detail,
                } => {
                    // The child is alive either way; a note says what it lacks.
                    if !tools_ready {
                        channel.send(ChatEvent::Note {
                                text: format!("The nurb tools did not connect ({detail}). Claude can talk, but it cannot touch the project until they do."),
                            },
                        );
                    }
                    if id != session_id {
                        diagnostic!("[claude] session {id} answered for {session_id}");
                    }
                }
                Signal::Result {
                    stop,
                    is_error,
                    text,
                    fast_blocked,
                } => {
                    if let Some(reason) = fast_blocked.filter(|r| fast_said.as_ref() != Some(r)) {
                        channel.send(ChatEvent::Note { text: fast_note(&reason) });
                        fast_said = Some(reason);
                    }
                    let stopped = session.stopped.load(Ordering::SeqCst);
                    if std::mem::take(&mut resumed)
                        && is_error
                        && !stopped
                        && text.contains(LOST_SESSION)
                    {
                        let note = match start_over(&mut child, session, &fresh).await {
                            Ok(stdout) => {
                                lines = BufReader::new(stdout).lines();
                                RESTORE_FAILED.to_string()
                            }
                            Err(error) => error,
                        };
                        channel.send(ChatEvent::Note { text: note });
                        continue 'stream;
                    }
                    // A failed turn leaves the child alive and waiting, so it ends
                    // the turn and not the session. Being signed out is the
                    // exception: nothing more can happen in this child.
                    let outcome = if is_error && looks_signed_out(&text) {
                        reported = true;
                        channel.send(ChatEvent::SessionError { message: "auth_required".into() });
                        session.signal(crate::process::TERM);
                        Err("auth_required".to_string())
                    } else if is_error && !stopped {
                        // A usage limit lands here: the turn failed, so nothing
                        // queued behind it may go out and fail the same way.
                        Err(failed_turn(text))
                    } else {
                        Ok(stop)
                    };
                    let failure = outcome.as_ref().err().filter(|_| !reported).cloned();
                    if !finish(session, outcome) {
                        if let Some(text) = failure {
                            channel.send(ChatEvent::Note { text });
                        }
                    }
                }
            }
        }
    }
    let code = child
        .wait()
        .await
        .ok()
        .and_then(|status| status.code())
        .unwrap_or(-1);
    // Every exit reaches the column, or a child that died before its first
    // turn leaves the column holding an id that answers nothing.
    let message = if session.stopped.load(Ordering::SeqCst) {
        "Stopped. The next message picks the conversation back up.".to_string()
    } else {
        format!("Claude stopped unexpectedly (exit {code})")
    };
    if !reported {
        channel.send(ChatEvent::SessionError {
            message: message.clone(),
        });
    }
    finish(session, Err(message));
}

/// Replaces a child whose resume found no transcript, which the CLI deletes
/// after 30 days by default. The new one takes the same id, so the column's
/// session stays good, and answers whatever the old one was sent. The dead
/// child would otherwise wait on stdin for its first line before it exits.
async fn start_over(
    child: &mut Child,
    session: &Session,
    fresh: &impl Fn() -> Result<(Child, Picks), String>,
) -> Result<tokio::process::ChildStdout, String> {
    let mut pipe = session.pipe.lock().await;
    session.signal(crate::process::TERM);
    let _ = child.wait().await;
    let (mut next, picks) = fresh()?;
    let stdin = next.stdin.take().ok_or("Claude has no input pipe")?;
    let stdout = next.stdout.take().ok_or("Claude has no output pipe")?;
    drain_stderr(next.stderr.take());
    session
        .pgid
        .store(next.id().unwrap_or_default() as i32, Ordering::SeqCst);
    *child = next;
    pipe.stdin = stdin;
    *session.picks.lock().unwrap() = picks;
    if let Some(line) = pipe.unanswered.take() {
        pipe.write(&line).await?;
    }
    Ok(stdout)
}

/// Ends the turn that is waiting, and says whether one was.
fn finish(session: &Session, outcome: Result<String, String>) -> bool {
    match session.turn.lock().unwrap().take() {
        Some(turn) => turn.send(outcome).is_ok(),
        None => false,
    }
}

/// The model the account can't use, from the CLI's own words. They go on to suggest `--model`, which means nothing in nurb.
fn refused_model(text: &str) -> Option<&str> {
    let (_, rest) = text.split_once("There's an issue with the selected model")?;
    Some(rest.split_once('(').and_then(|(_, name)| name.split_once(')')).map_or("", |(name, _)| name))
}

/// Why a turn failed, naming Claude: the chat speaks as nurb, and "You have hit your limit"
/// alone would be nurb's limit.
fn failed_turn(text: String) -> String {
    if let Some(model) = refused_model(&text) {
        return format!("{}: {model}", crate::acp::MODEL_REFUSED);
    }
    if text.is_empty() {
        "Claude hit an error and stopped this turn.".into()
    } else if text.contains("Claude") {
        text
    } else {
        format!("Claude says: {text}")
    }
}

/// Fast mode was picked but the CLI ran at normal speed. Without this the
/// switch reads as working.
fn fast_note(reason: &str) -> String {
    match reason {
        "extra_usage_disabled" => "Fast mode didn't turn on. Claude charges it as extra usage, which is off for your Claude account. Turn on extra usage in Claude's settings to use it.".into(),
        "model_not_allowed" => "Fast mode didn't turn on, because this model doesn't offer it. Pick another model to use it.".into(),
        other => format!("Fast mode didn't turn on ({other}), so Claude is running at normal speed."),
    }
}

// "failed to authenticate" is the CLI's wording for a token revoked or
// expired server-side, which local `claude auth status` cannot see (#390).
fn looks_signed_out(text: &str) -> bool {
    let text = text.to_ascii_lowercase();
    text.contains("invalid api key")
        || text.contains("failed to authenticate")
        || text.contains("/login")
        || text.contains("authentication method")
}

fn drain_stderr(stderr: Option<tokio::process::ChildStderr>) {
    let Some(stderr) = stderr else { return };
    tauri::async_runtime::spawn(async move {
        use std::io::Write;
        let mut lines = BufReader::new(stderr).lines();
        while let Ok(Some(line)) = lines.next_line().await {
            let _ = writeln!(std::io::stderr(), "[claude] {line}");
        }
    });
}

/// The driver's picker: the model, how hard it thinks, and fast mode, all
/// passed at spawn. A model or fast pick also switches the running child;
/// thinking waits for the next session.
pub(crate) fn config_rows(prefs: &PrefStore) -> Vec<ConfigRow> {
    rows_for(prefs.chosen(AgentKind::Claude.id()))
}

/// The picker's rows for one running chat: what its child runs with, which a pick
/// made since in another chat has not changed.
pub(crate) fn session_rows(prefs: &PrefStore, session: &Session) -> Vec<ConfigRow> {
    let mut chosen = prefs.chosen(AgentKind::Claude.id());
    chosen.retain(|(key, _)| key == "thought_level");
    chosen.extend(session.picks.lock().unwrap().iter().cloned());
    rows_for(chosen)
}

fn rows_for(chosen: Vec<(String, String)>) -> Vec<ConfigRow> {
    let pick = |category: &str, fallback: &str| {
        chosen
            .iter()
            .find(|(key, _)| key == category)
            .map(|(_, value)| value.clone())
            .unwrap_or_else(|| fallback.into())
    };
    // `noted` is the one option that gets a word beside it.
    let row = |category: &str, name: &str, options: &[(&str, &str)], noted: Option<(&str, &str)>, fallback: &str| ConfigRow {
        id: category.into(),
        category: category.into(),
        name: name.into(),
        value: pick(category, fallback),
        options: options
            .iter()
            .map(|(value, label)| ConfigChoice {
                value: (*value).into(),
                name: (*label).into(),
                description: noted.filter(|(id, _)| id == value).map(|(_, note)| note.into()),
            })
            .collect(),
    };
    vec![
        row("model", "Model", &MODELS, None, "default"),
        row("thought_level", "Thinking", &EFFORTS, Some(("default", "recommended")), "default"),
        row("fast", "Fast mode", &SPEEDS, Some(("on", "extra usage")), "off"),
    ]
}

#[cfg(test)]
mod tests {
    use super::{
        is_current, map_line, read_stream, set_fast_line, set_model_line, spawn, spawn_args,
        user_content, with_note, Pipe, Session, Signal,
    };
    use crate::acp::Meshes;

    #[test]
    fn no_model_is_recommended_over_another() {
        let rows = super::rows_for(vec![]);
        assert!(rows[0].options.iter().all(|choice| choice.description.is_none()));
        assert_eq!(rows[1].options[0].description.as_deref(), Some("recommended"));
    }

    #[test]
    fn a_note_follows_the_users_words_and_never_replaces_them() {
        let note = "nurb was updated";
        assert_eq!(
            with_note(Value::String("make it red".into()), note),
            serde_json::json!([{ "type": "text", "text": "make it red" }, { "type": "text", "text": note }])
        );
        assert_eq!(with_note(Value::String(" ".into()), note), serde_json::json!([{ "type": "text", "text": note }]));
        let blocks = with_note(serde_json::json!([{ "type": "image" }]), note);
        assert_eq!(blocks.as_array().unwrap().last().unwrap()["text"], note);
    }
    use serde_json::Value;
    #[cfg(unix)]
    use std::path::Path;
    use std::sync::atomic::{AtomicBool, AtomicI32};
    use std::sync::{Arc, Mutex};

    const STREAM: &str = include_str!("../tests/fixtures/claude-stream.jsonl");

    fn events(stream: &str) -> Vec<Value> {
        stream
            .lines()
            .filter(|line| !line.trim().is_empty())
            .flat_map(|line| map_line(&serde_json::from_str::<Value>(line).unwrap()))
            .map(|signal| match signal {
                Signal::Event(event) => serde_json::to_value(event).unwrap(),
                Signal::Init {
                    session_id,
                    tools_ready,
                    detail,
                } => serde_json::json!({ "type": "init", "id": session_id, "ready": tools_ready, "detail": detail }),
                Signal::Result { stop, is_error, .. } => {
                    serde_json::json!({ "type": "result", "stop": stop, "error": is_error })
                }
            })
            .collect()
    }

    #[test]
    fn the_stream_maps_onto_chat_events_in_order() {
        let mapped = events(STREAM);
        assert_eq!(mapped.len(), 6, "{mapped:#?}");
        assert_eq!(mapped[0]["type"], "init");
        assert_eq!(mapped[0]["ready"], true);
        assert_eq!(mapped[0]["id"], "01998e7a-1111-2222-3333-444455556666");
        assert_eq!(mapped[1]["type"], "agent_text");
        assert_eq!(mapped[1]["text"], "Making the shelf");
        // The complete block arrives as prose, not as a second agent_text.
        assert_eq!(mapped[2]["type"], "prose");
        assert_eq!(mapped[2]["text"], "Making the shelf taller.");
        assert_eq!(mapped[3]["type"], "tool_call");
        assert_eq!(mapped[3]["id"], "toolu_01");
        assert_eq!(mapped[3]["title"], "write_part_source");
        assert_eq!(mapped[3]["status"], "in_progress");
        assert_eq!(mapped[4]["type"], "tool_call_update");
        assert_eq!(mapped[4]["id"], "toolu_01");
        assert_eq!(mapped[4]["status"], "completed");
        assert_eq!(mapped[4]["output"], "built shelf in 1.2s\n[image]");
        assert_eq!(mapped[5]["type"], "result");
        assert_eq!(mapped[5]["stop"], "end_turn");
    }

    #[test]
    fn large_part_source_keeps_its_write_identity_when_detail_is_capped() {
        let line = serde_json::json!({
            "type": "assistant",
            "message": {"content": [{
                "type": "tool_use", "id": "write-1", "name": "mcp__nurb__write_part_source",
                "input": {"project_id": "project", "part_name": "ring", "source": "x".repeat(25_000)}
            }]}
        });
        let mapped = events(&line.to_string());
        assert_eq!(mapped[0]["part_write"], serde_json::json!({"project_id": "project", "part_name": "ring"}));
        assert!(mapped[0]["input"].as_str().unwrap().ends_with("(truncated)"));
    }

    #[test]
    fn a_turn_carries_its_files_as_blocks_the_model_reads() {
        let dir = std::env::temp_dir().join(format!("nurb-claude-files-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let file = |name: &str, bytes: &[u8]| {
            let path = dir.join(name);
            std::fs::write(&path, bytes).unwrap();
            path.to_string_lossy().into_owned()
        };

        // No files is the plain turn it has always been.
        assert_eq!(user_content("taller".into(), &[], &Meshes::new()).unwrap(), Value::String("taller".into()));

        let sent = user_content(
            "fit this".into(),
            &[file("photo.PNG", b"pixels"), file("manual.pdf", b"%PDF-1.4"), file("notes.txt", b"lip is 3mm")],
            &Meshes::new(),
        )
        .unwrap();
        let blocks = sent.as_array().unwrap();
        assert_eq!(blocks[0]["text"], "fit this");
        assert_eq!(blocks[1]["type"], "image");
        assert_eq!(blocks[1]["source"]["media_type"], "image/png");
        assert_eq!(blocks[1]["source"]["data"], "cGl4ZWxz");
        assert_eq!(blocks[2]["type"], "document");
        assert_eq!(blocks[2]["title"], "manual.pdf");
        assert_eq!(blocks[2]["source"]["media_type"], "application/pdf");
        assert_eq!(blocks[3]["type"], "text");
        assert!(blocks[3]["text"].as_str().unwrap().contains("notes.txt"));
        assert!(blocks[3]["text"].as_str().unwrap().contains("lip is 3mm"));

        std::fs::create_dir_all(dir.join("Photos")).unwrap();
        let folder = dir.join("Photos").to_string_lossy().into_owned();
        assert_eq!(user_content("fit this".into(), &[folder], &Meshes::new()).unwrap_err(), "Photos is a folder. Attach the files in it instead.");

        // A photo alone is a message, and it stays a photo with no empty words.
        let alone = user_content("  ".into(), &[file("hook.jpg", b"pixels")], &Meshes::new()).unwrap();
        assert_eq!(alone.as_array().unwrap().len(), 1);
        assert_eq!(alone[0]["type"], "image");

        // A mesh goes as the picture and the words the serve made of it.
        let mesh = file("bracket.3mf", b"PK\x03\x04\xff\xfe");
        let described = Meshes::from([(mesh.clone(), ("20 x 30 x 40 mm".to_string(), b"png".to_vec()))]);
        let sent = user_content("hi".into(), &[mesh.clone()], &described).unwrap();
        assert_eq!(sent[1]["source"]["media_type"], "image/png");
        assert_eq!(sent[2]["text"], "20 x 30 x 40 mm");

        // What Claude has no way to read is refused by name, never dropped.
        let binary = file("bracket.step", b"ISO\x00\xff");
        assert!(user_content("hi".into(), &[binary], &Meshes::new()).unwrap_err().contains("bracket.step"));
        let long = file("huge.txt", &vec![b'a'; super::TEXT_LIMIT + 1]);
        assert!(user_content("hi".into(), &[long], &Meshes::new()).unwrap_err().contains("too long"));

        std::fs::remove_dir_all(&dir).unwrap();
    }

    #[test]
    fn the_cli_has_to_be_new_enough_to_wait_for_its_tools() {
        assert!(!is_current("2.1.220"));
        assert!(is_current("2.1.221"));
        assert!(is_current("2.2.0"));
        assert!(is_current("2.1.272"));
        assert!(!is_current("2.0.9"));
    }

    /// The shape 2.1.316 answers with a success and the new model on the
    /// next turn: issue #303, where the menu moved and the chat did not.
    #[test]
    fn a_model_pick_is_a_control_request_to_the_running_child() {
        let line = set_model_line("haiku");
        assert_eq!(line["type"], "control_request");
        assert_eq!(line["request"]["subtype"], "set_model");
        assert_eq!(line["request"]["model"], "haiku");
        assert!(line["request_id"].as_str().is_some_and(|id| !id.is_empty()));
        assert_ne!(line["request_id"], set_model_line("haiku")["request_id"]);
    }

    #[test]
    fn the_tools_are_the_nurb_server_and_looking_things_up() {
        let args = spawn_args("http://127.0.0.1:7373", "secret", "box", Some("opus"), Some("high"), false, "sid", false);
        let library = spawn_args("http://x", "t", crate::turns::LIBRARY, None, None, false, "sid", false).join(" ");
        assert!(library.contains(&format!("/mcp?library={}", crate::turns::library_origin())));
        assert!(library.contains("list_printers") && !library.contains("working on nurb project_id"));
        let joined = args.join(" ");
        assert!(joined.contains("--strict-mcp-config"));
        assert!(joined.contains("http://127.0.0.1:7373/mcp"));
        assert!(joined.contains("Bearer secret"));
        assert!(joined.contains("--tools WebSearch,WebFetch --allowedTools mcp__nurb__*,WebSearch,WebFetch "));
        assert!(joined.contains("--model opus"));
        assert!(joined.contains("project_id \"box\""));
        assert!(joined.contains("--session-id sid"));
        // The default alias is the CLI's own choice, so it is never passed.
        let default = spawn_args("http://x", "t", "box", Some("default"), Some("default"), false, "sid", true);
        assert!(!default.join(" ").contains("--model"));
        assert!(default.join(" ").contains("--resume sid"));
        assert!(!default.join(" ").contains("fastMode"));
        // Print mode reads fast mode from flag settings only.
        let fast = spawn_args("http://x", "t", "box", None, None, true, "sid", false);
        assert!(fast.join(" ").contains(r#"--settings {"fastMode":true}"#));
    }

    /// Measured on 2.1.325: a success, and the next result's
    /// `fast_mode_disabled_reason` moves off `sdk_opt_in_required`.
    #[test]
    fn a_fast_pick_is_flag_settings_on_the_running_child() {
        let line = set_fast_line(true);
        assert_eq!(line["request"]["subtype"], "apply_flag_settings");
        assert_eq!(line["request"]["settings"]["fastMode"], true);
        assert_eq!(set_fast_line(false)["request"]["settings"]["fastMode"], false);
    }

    /// Off reads `sdk_opt_in_required`, which is no news. Any other reason is
    /// a fast pick the CLI did not honour.
    #[test]
    fn only_a_refused_fast_pick_is_reported() {
        let blocked = |line: &str| match map_line(&serde_json::from_str(line).unwrap()).pop() {
            Some(Signal::Result { fast_blocked, .. }) => fast_blocked,
            _ => panic!("not a result"),
        };
        assert_eq!(blocked(r#"{"type":"result","fast_mode_state":"off","fast_mode_disabled_reason":"sdk_opt_in_required"}"#), None);
        assert_eq!(
            blocked(r#"{"type":"result","fast_mode_state":"off","fast_mode_disabled_reason":"extra_usage_disabled"}"#).as_deref(),
            Some("extra_usage_disabled")
        );
        assert_eq!(blocked(r#"{"type":"result","fast_mode_state":"on"}"#), None);
    }

    /// What 2.1.318 prints for a session it has no transcript of, before it has
    /// read any input. It then sits waiting on stdin: issue #331.
    const GONE: &str = r#"{"type":"result","subtype":"error_during_execution","is_error":true,"num_turns":0,"stop_reason":null,"session_id":"sid","errors":["No conversation found with session ID: sid"]}"#;

    /// A driver session on a fake CLI, with the events it sends collected.
    #[cfg(unix)]
    async fn fake_session(
        dir: &Path,
        script: &str,
        resumed: bool,
    ) -> (Arc<Session>, Arc<Mutex<Vec<Value>>>, tokio::task::JoinHandle<()>) {
        std::fs::create_dir_all(dir).unwrap();
        let bin = dir.join("claude");
        crate::process::write_script(&bin, script);
        let launch = {
            let (bin, dir) = (bin.clone(), dir.to_path_buf());
            move |resume: bool| {
                let model = if resume { "opus" } else { "sonnet" };
                let args = spawn_args("http://x", "t", "box", Some(model), None, false, "sid", resume);
                spawn(&bin, args, &dir, &crate::env::Launcher::Checkout { repo: dir.clone() }).map(|child| (child, vec![("model".into(), model.into())]))
            }
        };
        let (mut child, picks) = launch(resumed).unwrap();
        let stdout = child.stdout.take().unwrap();
        let session = Arc::new(Session {
            project: dir.to_path_buf(),
            pgid: AtomicI32::new(child.id().unwrap() as i32),
            pipe: tokio::sync::Mutex::new(Pipe {
                stdin: child.stdin.take().unwrap(),
                unanswered: None,
            }),
            turn: Mutex::new(None),
            stopped: AtomicBool::new(false),
            picks: Mutex::new(picks),
        });
        let seen = Arc::new(Mutex::new(Vec::new()));
        let channel = {
            let seen = seen.clone();
            crate::acp::Sink::new(move |event| seen.lock().unwrap().push(serde_json::to_value(event).unwrap()))
        };
        let task = {
            let session = session.clone();
            tokio::spawn(async move {
                read_stream(child, stdout, &channel, &session, "sid", resumed, || launch(false)).await;
            })
        };
        (session, seen, task)
    }

    /// A Claude chat's tab named the model last picked in any Claude chat, while
    /// its own child ran on the one it started with. Each running chat now reads
    /// its own model and speed; thinking, which lands at the next spawn, reads the store.
    #[tokio::test]
    #[cfg(unix)]
    async fn a_running_chat_names_its_own_model_not_the_last_one_picked() {
        let dir = std::env::temp_dir().join(format!("nurb-claude-picks-{}", std::process::id()));
        let (session, _, task) = fake_session(&dir, "#!/bin/sh\ncat > /dev/null\n", false).await;
        session.picks.lock().unwrap().clear();
        let prefs = crate::prefs::PrefStore::load(&dir);
        prefs.remember(crate::agents::AgentKind::Claude.id(), "model", "fable");
        prefs.remember(crate::agents::AgentKind::Claude.id(), "thought_level", "high");
        let value = |rows: &[crate::prefs::ConfigRow], category: &str| rows.iter().find(|r| r.category == category).unwrap().value.clone();
        prefs.remember(crate::agents::AgentKind::Claude.id(), "fast", "on");
        let defaults = super::session_rows(&prefs, &session);
        assert_eq!(value(&defaults, "model"), "default");
        assert_eq!(value(&defaults, "fast"), "off");
        session.set_model("opus").await.unwrap();
        let running = super::session_rows(&prefs, &session);
        assert_eq!(value(&running, "model"), "opus");
        assert_eq!(value(&running, "thought_level"), "high");
        assert_eq!(value(&super::config_rows(&prefs), "model"), "fable");
        session.set_model("sonnet").await.unwrap();
        assert_eq!(value(&super::session_rows(&prefs, &session), "model"), "sonnet");
        session.signal(crate::process::TERM);
        task.await.unwrap();
        std::fs::remove_dir_all(&dir).unwrap();
    }

    fn notes(seen: &Mutex<Vec<Value>>) -> Vec<String> {
        seen.lock()
            .unwrap()
            .iter()
            .filter(|event| event["type"] == "note")
            .map(|event| event["text"].as_str().unwrap().to_string())
            .collect()
    }

    /// Issue #331: every send failed forever once the transcript was cleaned
    /// up. The resume fails, a fresh child takes the same id, and the prompt
    /// that was waiting is the one it answers.
    #[tokio::test]
    #[cfg(unix)]
    async fn a_resume_of_a_lost_session_starts_fresh_and_answers_the_prompt() {
        let dir = std::env::temp_dir().join(format!("nurb-claude-gone-{}", std::process::id()));
        let script = format!(
            "#!/bin/sh\ncase \" $* \" in\n*' --resume '*) echo '{GONE}'; read line; exit 1;;\n*) echo \"$*\" | grep -q -- '--session-id sid' && read line && printf '%s\\n' \"$line\" > {received}; echo '{{\"type\":\"result\",\"is_error\":false,\"result\":\"hello\"}}'; cat > /dev/null;;\nesac\n",
            received = dir.join("received").display(),
        );
        let (session, seen, task) = fake_session(&dir, &script, true).await;
        let answer = tokio::time::timeout(
            std::time::Duration::from_secs(20),
            session.prompt(Value::String("taller".into())),
        )
        .await
        .expect("the turn never finished");
        assert_eq!(answer.unwrap(), "end_turn");
        let received = std::fs::read_to_string(dir.join("received")).unwrap();
        assert_eq!(serde_json::from_str::<Value>(&received).unwrap()["message"]["content"], "taller");
        assert_eq!(notes(&seen), vec![super::RESTORE_FAILED.to_string()]);
        assert_eq!(*session.picks.lock().unwrap(), vec![("model".to_string(), "sonnet".to_string())]);
        assert!(!seen.lock().unwrap().iter().any(|event| event["type"] == "session_error"), "{seen:?}");
        session.signal(crate::process::TERM);
        task.await.unwrap();
        std::fs::remove_dir_all(&dir).unwrap();
    }

    /// Issue #390: a token revoked on claude.ai still passes `claude auth
    /// status`, so the first sign of it is a failed turn. It has to reach the
    /// column as signed out, or the person gets the raw error and no way on.
    #[tokio::test]
    #[cfg(unix)]
    async fn a_revoked_token_ends_the_session_as_signed_out() {
        let dir = std::env::temp_dir().join(format!("nurb-claude-revoked-{}", std::process::id()));
        let script = "#!/bin/sh\necho '{\"type\":\"result\",\"is_error\":true,\"result\":\"Failed to authenticate. API Error: 401 OAuth token revoked. Please log in again or contact your administrator.\"}'\ncat > /dev/null\n";
        let (session, seen, task) = fake_session(&dir, script, false).await;
        tokio::time::timeout(std::time::Duration::from_secs(20), task)
            .await
            .expect("the session never ended")
            .unwrap();
        let errors: Vec<_> = seen
            .lock()
            .unwrap()
            .iter()
            .filter(|event| event["type"] == "session_error")
            .map(|event| event["message"].clone())
            .collect();
        assert_eq!(errors, vec![Value::String("auth_required".into())]);
        assert!(notes(&seen).is_empty(), "{:?}", notes(&seen));
        drop(session);
        std::fs::remove_dir_all(&dir).unwrap();
    }

    /// A limit fails the turn. Read as done, it would send everything queued behind it.
    #[tokio::test]
    #[cfg(unix)]
    async fn a_usage_limit_fails_the_turn_and_names_claude() {
        let dir = std::env::temp_dir().join(format!("nurb-claude-limit-{}", std::process::id()));
        let script = "#!/bin/sh\nread line\necho '{\"type\":\"assistant\",\"error\":\"rate_limit\",\"message\":{\"model\":\"<synthetic>\",\"content\":[{\"type\":\"text\",\"text\":\"You have hit your limit. It resets at 3pm.\"}]}}'\necho '{\"type\":\"result\",\"is_error\":true,\"result\":\"You have hit your limit. It resets at 3pm.\"}'\ncat > /dev/null\n";
        let (session, seen, task) = fake_session(&dir, script, false).await;
        let answer = session.prompt(Value::String("taller".into())).await;
        assert_eq!(answer.unwrap_err(), "Claude says: You have hit your limit. It resets at 3pm.");
        // The CLI says it as a reply too, and that one would be signed nurb.
        assert!(!seen.lock().unwrap().iter().any(|event| event["type"] == "prose"), "{seen:?}");
        assert_eq!(super::failed_turn("Claude usage limit reached.".into()), "Claude usage limit reached.");
        let refusal = "There's an issue with the selected model (claude-old-1). It may not exist or you may not have access to it. Run --model to pick a different model.";
        assert_eq!(super::failed_turn(refusal.into()), "model_refused: claude-old-1");
        assert!(notes(&seen).is_empty(), "{:?}", notes(&seen));
        session.signal(crate::process::TERM);
        task.await.unwrap();
        std::fs::remove_dir_all(&dir).unwrap();
    }

    /// The same words from a child that was not resuming are not a lost
    /// transcript, and starting over there would loop for good.
    #[tokio::test]
    #[cfg(unix)]
    async fn only_a_resume_starts_over() {
        let dir = std::env::temp_dir().join(format!("nurb-claude-noloop-{}", std::process::id()));
        let script = format!("#!/bin/sh\necho x >> {count}; echo '{GONE}'; exit 1\n", count = dir.join("count").display());
        let (session, seen, task) = fake_session(&dir, &script, false).await;
        task.await.unwrap();
        assert_eq!(std::fs::read_to_string(dir.join("count")).unwrap().lines().count(), 1);
        // The note carries the CLI's own words rather than a generic line.
        assert_eq!(notes(&seen), vec!["Claude says: No conversation found with session ID: sid".to_string()]);
        drop(session);
        std::fs::remove_dir_all(&dir).unwrap();
    }

    /// The spawn path end to end against a fake CLI: the sandbox wrapper, the
    /// stdin line, and the recorded stream back out as events.
    #[tokio::test]
    #[cfg(unix)]
    async fn a_turn_runs_against_a_fake_cli() {
        use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
        let dir = std::env::temp_dir().join(format!("nurb-claude-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let fixture = dir.join("stream.jsonl");
        std::fs::write(&fixture, STREAM).unwrap();
        let script = dir.join("claude");
        let body = format!(
            "#!/bin/sh\ncase \"$1\" in\n--version) echo '2.1.272 (Claude Code)';;\nauth) exit 0;;\n*) read line; cat {};;\nesac\n",
            fixture.display()
        );
        #[cfg(unix)]
        crate::process::write_script(&script, body);
        #[cfg(not(unix))]
        std::fs::write(&script, body).unwrap();
        let args = spawn_args("http://127.0.0.1:7373", "t", "box", None, None, false, "sid", false);
        let mut child = spawn(&script, args, &dir, &crate::env::Launcher::Checkout { repo: dir.clone() }).unwrap();
        let mut stdin = child.stdin.take().unwrap();
        stdin.write_all(b"{\"type\":\"user\"}\n").await.unwrap();
        stdin.flush().await.unwrap();
        let mut lines = BufReader::new(child.stdout.take().unwrap()).lines();
        let mut stream = String::new();
        while let Some(line) = lines.next_line().await.unwrap() {
            stream.push_str(&line);
            stream.push('\n');
        }
        let mapped = events(&stream);
        assert_eq!(mapped.len(), 6, "{mapped:#?}");
        assert_eq!(mapped[5]["stop"], "end_turn");
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
