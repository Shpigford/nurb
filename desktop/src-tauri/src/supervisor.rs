//! The one serve the app talks to: a Starlette process with the database
//! behind it, on loopback, shared by every project in the window.

use std::collections::VecDeque;
use std::io::{BufRead, BufReader, Read, Write};
use std::net::{SocketAddr, TcpListener, TcpStream};
use std::path::PathBuf;
use std::process::{Child, ChildStderr, ExitStatus, Stdio};
use std::sync::{Arc, Condvar, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use crate::crash;
use crate::engine_files::{patiently, FileFault, Held};
use crate::private_line::Line;

const DEFAULT_PORT: u16 = 7373;
// The first request absorbs the cold OCCT import, which alone takes ~45 seconds
// on an idle machine and stretched past two minutes on a loaded one (issue
// #202), so the deadline leaves room for a busy machine rather than killing a
// nearly-ready server.
const READY_TIMEOUT: Duration = Duration::from_secs(300);
// A health probe talks to a process on this machine, so anything slower than
// this is a wedged or dead serve, not a slow one.
const HEALTH_TIMEOUT: Duration = Duration::from_millis(500);
// Except for a serve we started whose process is still running: a missed quick
// probe there is far more often a loaded machine than a wedged serve, and
// replacing it throws away whatever it was building (NURB-DESKTOP-3).
const BUSY_TIMEOUT: Duration = Duration::from_secs(10);
// A serve on its way out takes 0.75s from SIGTERM to exit on an idle machine.
const EXIT_GRACE: Duration = Duration::from_secs(3);
/// How a probe that connected and heard nothing back begins.
const NO_ANSWER: &str = "no answer within";
/// How much of the engine's stderr a crash report carries: room for the stacks of
/// every thread a hung serve has, idle ones included, without losing what came before.
/// Sentry keeps 256KB of extra per event, and this is a few dozen.
const TAIL_LINES: usize = 400;

/// What the webview needs to reach the serve: it fetches and opens its
/// websocket against this URL directly.
/// Deserialized straight from the serve's own serve.json, so the file and the
/// shape the webview receives cannot drift.
#[derive(Clone, serde::Serialize, serde::Deserialize)]
pub struct ServeInfo {
    pub url: String,
    pub port: u16,
    pub pid: u32,
    pub token: String,
    #[serde(default)]
    pub remote: bool,
    /// The app that started this engine, by process id, as the engine says it. 0 for one
    /// a person started, and nothing for an engine from before this was said.
    #[serde(default, skip_serializing)]
    #[cfg_attr(windows, allow(dead_code))]
    pub app: Option<u32>,
}

pub struct Supervisor {
    state: Mutex<SupervisorState>,
    changed: Condvar,
    launcher: crate::env::Launcher,
    /// This app's version, which the bundled engine shares.
    version: String,
    /// Set only for a debug test run, which gets its own home so it never
    /// touches the developer's library.
    home: Option<PathBuf>,
    /// The last lines our serves wrote to stderr, across restarts, for a crash
    /// report to say what the engine said before it died.
    tail: Arc<Mutex<Tail>>,
    /// Another computer's engine, reached at a loopback port, used instead of our own.
    remote: Mutex<Option<ServeInfo>>,
}

struct SupervisorState {
    phase: Phase,
    shutting_down: bool,
    /// Set while one of the engine's files is gone or blocked.
    held: Option<Held>,
}

#[derive(Default)]
struct Tail {
    lines: VecDeque<String>,
    /// When the last line came. A report has no other way to tell a line written a
    /// moment before a hang from one written hours earlier.
    at: Option<Instant>,
}

enum Phase {
    Idle,
    /// Carries the child as soon as it exists, so shutting the app down during
    /// a cold start still takes the serve with it.
    Starting(Option<Arc<ManagedChild>>),
    Running(Running),
}

struct Running {
    info: ServeInfo,
    /// `None` for a serve we adopted. Another process owns that one, so quitting
    /// never kills it.
    child: Option<Arc<ManagedChild>>,
}

struct ManagedChild {
    state: Mutex<ChildState>,
    line: Option<Arc<Line>>,
}

struct ChildState {
    process: Child,
    stopped: bool,
}

impl Supervisor {
    pub fn new(launcher: crate::env::Launcher, data: PathBuf, version: String) -> Self {
        Self {
            state: Mutex::new(SupervisorState {
                phase: Phase::Idle,
                shutting_down: false,
                held: None,
            }),
            changed: Condvar::new(),
            launcher,
            version,
            home: home_override(data),
            tail: Arc::default(),
            remote: Mutex::new(None),
        }
    }

    /// From now on the engine is another computer's, and none is started here.
    pub fn use_remote(&self, info: ServeInfo) {
        *self.remote.lock().unwrap() = Some(info);
    }


    /// The serve's address, starting one if nothing is listening.
    ///
    /// Idempotent: a `Starting` phase makes concurrent callers wait for the
    /// first rather than spawn a second serve. A remembered serve that no
    /// longer answers is dropped and replaced, which is how the page recovers
    /// after a crash: its websocket drops and it asks again.
    ///
    /// Every page reconnect, chat and phone comes through here, so an engine whose
    /// file is gone is started again only a couple of times.
    pub fn ensure(&self) -> Result<ServeInfo, String> {
        self.serve(false)
    }

    /// The same when the person asked, which always tries.
    pub fn ensure_asked(&self) -> Result<ServeInfo, String> {
        self.serve(true)
    }

    /// Why the engine cannot start, when one of its files is the reason.
    pub fn file_fault(&self) -> Option<FileFault> {
        self.state.lock().unwrap().held.as_ref().map(|held| held.fault)
    }

    fn serve(&self, asked: bool) -> Result<ServeInfo, String> {
        if let Some(info) = self.remote.lock().unwrap().clone() {
            return Ok(info);
        }
        loop {
            let mut state = self.state.lock().unwrap();
            if state.shutting_down || session_shutting_down() {
                return Err("app is shutting down".into());
            }
            let probe = match &state.phase {
                Phase::Running(running) if alive(&running.info) => Ok(()),
                Phase::Running(running) => busy(running),
                _ => Ok(()),
            };
            match &state.phase {
                Phase::Running(running) if probe.is_ok() => {
                    return Ok(running.info.clone());
                }
                Phase::Running(_) => {
                    let Phase::Running(dead) =
                        std::mem::replace(&mut state.phase, Phase::Idle)
                    else {
                        unreachable!()
                    };
                    drop(state);
                    if let Some(child) = dead.child {
                        // Read before the stacks arrive, which are output too.
                        let quiet = self.tail.lock().unwrap().at.map(|at| at.elapsed());
                        // Only a serve whose port took the probe and never answered
                        // is hung. One shutting down has closed its port, and a
                        // signal landing after Python drops the handler would turn
                        // its clean exit into a crash. The grace `failure` gives a
                        // hung serve to exit is what lets the stacks reach the tail.
                        if probe.as_ref().is_err_and(|error| error.starts_with(NO_ANSWER)) {
                            ask_for_stacks(&child, dead.info.pid);
                        }
                        let outcome = failure(&child);
                        let shutting_down = self.is_shutting_down();
                        let session_terminated = outcome == ExitOutcome::SessionTerminated;
                        if !shutting_down && !session_terminated {
                            match outcome {
                                ExitOutcome::Unexpected(title) => crash::engine_error(
                                    &title,
                                    &self.tail_text(),
                                    probe.err().map(|error| with_quiet(error, quiet)).as_deref(),
                                ),
                                ExitOutcome::Clean => {
                                    let _ = writeln!(
                                        std::io::stderr(),
                                        "the engine was stopped from outside the app; starting another"
                                    );
                                }
                                ExitOutcome::SessionTerminated => unreachable!(),
                            }
                        }
                        kill_tree(&child);
                        if shutting_down {
                            return Err("app is shutting down".into());
                        }
                        if session_terminated {
                            // Do not latch state.shutting_down from 0x40010004 alone:
                            // Microsoft also documents it for debugger termination while
                            // the desktop session stays active, so a later ensure() must
                            // still be able to recover once Windows is not shutting down.
                            return Err("the engine was terminated by Windows".into());
                        }
                    }
                }
                Phase::Starting(_) => {
                    let state = self.changed.wait(state).unwrap();
                    drop(state);
                }
                Phase::Idle => {
                    if let Some(held) = state.held.as_ref().filter(|held| !asked && !held.due()) {
                        // One already running, started by something else, needs no file of ours.
                        if !self.published().is_some_and(|info| alive(&info)) {
                            return Err(held.fault.message());
                        }
                    }
                    state.phase = Phase::Starting(None);
                    break;
                }
            }
        }

        let result = self.start();
        let mut kill = None;
        let mut state = self.state.lock().unwrap();
        let response = match result {
            Ok(running) if !state.shutting_down => {
                let info = running.info.clone();
                state.phase = Phase::Running(running);
                state.held = None;
                Ok(info)
            }
            Ok(running) => {
                kill = running.child;
                state.phase = Phase::Idle;
                Err("app is shutting down".into())
            }
            Err(error) => {
                state.phase = Phase::Idle;
                let report = !state.shutting_down && error.should_report();
                let message = error.message();
                if let NotReady::File(fault, said) = &error {
                    state.held = Some(Held::after(state.held.as_ref().filter(|_| !asked), *fault));
                    if report {
                        crash::file_fault(*fault, "start", said);
                    }
                } else {
                    state.held = None;
                }
                if report && state.held.is_none() {
                    crash::engine_error(
                        "The engine did not start",
                        &format!("{message}\n\n{}", self.tail_text()),
                        None,
                    );
                }
                Err(message)
            }
        };
        self.changed.notify_all();
        drop(state);
        if let Some(child) = kill {
            kill_tree(&child);
        }
        response
    }

    fn start(&self) -> Result<Running, NotReady> {
        // Whatever already holds this home's lock wins, including a serve
        // another process started against the same home. The exception is one a
        // crashed app left behind: nothing else will ever stop it, so it makes way
        // for one of our own, which quitting stops. When somebody still uses it, or
        // it cannot be told, it stays.
        if let Some(info) = self.published().filter(alive) {
            #[cfg(unix)]
            let replace = self.left_behind(&info) && unused(&info);
            // An engine ends with its app there (process.rs), so none is left behind.
            #[cfg(windows)]
            let replace = false;
            if !replace {
                return Ok(Running {
                    info,
                    child: None,
                });
            }
            #[cfg(unix)]
            stop_serve(info.pid);
        }
        let first = match self.attempt() {
            Ok(running) => return Ok(running),
            // A timed-out serve is almost always a slow one, not a dead one
            // (issue #202), so starting over just pays the same cost again.
            // A logoff or app shutdown kills any retry the same way (NURB-DESKTOP-5).
            // A file that is gone is still gone a moment later.
            Err(error @ (NotReady::TimedOut | NotReady::ShuttingDown | NotReady::File(..))) => return Err(error),
            Err(NotReady::Exited(reason)) => reason,
        };
        if self.is_shutting_down() {
            return Err(NotReady::ShuttingDown);
        }
        // A port taken between our probe and the serve's bind is a hard exit,
        // so one retry on a fresh port covers the race.
        match self.attempt() {
            Ok(running) => Ok(running),
            Err(error @ (NotReady::ShuttingDown | NotReady::File(..))) => Err(error),
            Err(second) => match second.message() {
                // The same reason twice is one reason.
                second if second == first => Err(NotReady::Exited(first)),
                second => Err(NotReady::Exited(format!("{first}; retry: {second}"))),
            },
        }
    }

    /// Spawn one serve and wait for it to publish serve.json.
    fn attempt(&self) -> Result<Running, NotReady> {
        let port = self.preferred_port().map_err(NotReady::Exited)?;
        let child = self.spawn(port).map_err(NotReady::from_words)?;
        self.publish_child(&child).map_err(NotReady::Exited)?;
        let deadline = Instant::now() + READY_TIMEOUT;
        loop {
            // Ours only once it names our port; a serve.json naming another
            // port belongs to the process holding the lock, and our child is
            // about to exit 0 for that reason.
            if let Some(info) = self.published().filter(|info| info.port == port) {
                if alive(&info) {
                    return Ok(Running {
                        info,
                        child: Some(child),
                    });
                }
            }
            if let Some(status) = exited(&child) {
                if status.success() {
                    if let Some(info) = self.published().filter(alive) {
                        return Ok(Running {
                            info,
                            child: None,
                        });
                    }
                }
                if self.is_shutting_down() || is_logoff_startup_exit(status) {
                    return Err(NotReady::ShuttingDown);
                }
                // The engine says why on its way out, and that sentence is what
                // the person should read. The reader thread may still be draining
                // the pipe, so give it a moment.
                thread::sleep(Duration::from_millis(200));
                let tail = self.tail.lock().unwrap();
                let last = tail.lines.iter().rev().find(|line| !line.trim().is_empty());
                let exit = format!("the serve exited: {status}");
                if let error @ NotReady::File(..) = NotReady::from_words(format!("{exit}: {}", last.map_or("", String::as_str))) {
                    return Err(error);
                }
                let said = last_words(&tail.lines);
                return Err(NotReady::Exited(
                    said.unwrap_or(exit),
                ));
            }
            if Instant::now() >= deadline {
                kill_tree(&child);
                return Err(NotReady::TimedOut);
            }
            // A look costs a few microseconds, and somebody waits for this.
            thread::sleep(Duration::from_millis(5));
        }
    }

    /// The port this home's connect.json remembers, when it is still free, so a
    /// command a user pasted into an agent keeps naming the right port across
    /// launches; otherwise the first free one from the default.
    fn preferred_port(&self) -> Result<u16, String> {
        let remembered = patiently(|| std::fs::read_to_string(self.home().join("connect.json")))
            .ok()
            .and_then(|text| serde_json::from_str::<serde_json::Value>(&text).ok())
            .and_then(|saved| saved.get("port")?.as_u64())
            .and_then(|port| u16::try_from(port).ok())
            .filter(|port| *port > 0 && TcpListener::bind(("127.0.0.1", *port)).is_ok());
        match remembered {
            Some(port) => Ok(port),
            None => free_port(),
        }
    }

    fn spawn(&self, port: u16) -> Result<Arc<ManagedChild>, String> {
        let mut command = self.launcher.serve();
        command
            .args(["--port", &port.to_string()])
            // The engine writes it into serve.json, for `left_behind`.
            .env("NURB_APP_PID", std::process::id().to_string())
            // Python's first print aborts startup if it inherits a broken pipe.
            .stdout(Stdio::piped())
            .stderr(Stdio::piped());
        if let Some(home) = &self.home {
            std::fs::create_dir_all(home)
                .map_err(|e| format!("could not create {}: {e}", home.display()))?;
            command.env("NURB_HOME", home);
        }
        let end = crate::private_line::attach(&mut command).map_err(|e| format!("could not start the serve: {e}"))?;
        let mut process = command
            .spawn()
            .map_err(|e| format!("could not start the serve: {e}"))?;
        let line = Arc::new(end.line(&mut process));
        crate::on_hand::attach(&line);
        if let Some(stdout) = process.stdout.take() {
            let line = line.clone();
            thread::spawn(move || line.hear(stdout, &mut std::io::stdout()));
        }
        if let Some(stderr) = process.stderr.take() {
            watch_stderr(stderr, Arc::clone(&self.tail));
        }
        Ok(Arc::new(ManagedChild {
            state: Mutex::new(ChildState {
                process,
                stopped: false,
            }),
            line: Some(line),
        }))
    }

    /// The private line to our own engine. One that something else started has none, and
    /// neither has another computer's.
    pub fn private_line(&self) -> Result<Arc<Line>, String> {
        if self.remote.lock().unwrap().is_some() {
            return Err("Do this in nurb on the computer that makes the parts.".into());
        }
        let state = self.state.lock().unwrap();
        let line = match &state.phase {
            Phase::Running(running) => running.child.as_ref().and_then(|child| child.line.clone()),
            _ => None,
        };
        line.ok_or_else(|| "Restart nurb first, then try again.".into())
    }

    /// Hand the new child to the shared state so shutdown can reach it.
    fn publish_child(&self, child: &Arc<ManagedChild>) -> Result<(), String> {
        let mut state = self.state.lock().unwrap();
        match &mut state.phase {
            Phase::Starting(slot) => {
                *slot = Some(Arc::clone(child));
                Ok(())
            }
            _ => {
                drop(state);
                kill_tree(child);
                Err("app is shutting down".into())
            }
        }
    }

    fn is_shutting_down(&self) -> bool {
        self.state.lock().unwrap().shutting_down || session_shutting_down()
    }

    /// The serve if one is already answering, without starting one. For
    /// callers that want the tools when they are there and must not pay a
    /// cold start when they are not.
    pub fn published_live(&self) -> Option<ServeInfo> {
        self.running().or_else(|| self.published()).filter(alive)
    }

    /// The same once this app has settled on a serve, and not one it only found. Whoever
    /// stays connected asks here, or the app would take its own connection for somebody
    /// else's when it looks at an engine that a crash left behind.
    pub fn running_live(&self) -> Option<ServeInfo> {
        self.running().filter(alive)
    }

    fn running(&self) -> Option<ServeInfo> {
        if let Some(info) = self.remote.lock().unwrap().clone() {
            return Some(info);
        }
        match &self.state.lock().unwrap().phase {
            Phase::Running(running) => Some(running.info.clone()),
            _ => None,
        }
    }

    /// The serve.json this home currently advertises, live or stale.
    fn published(&self) -> Option<ServeInfo> {
        let text = std::fs::read_to_string(self.home().join("serve.json")).ok()?;
        serde_json::from_str(&text).ok()
    }

    fn tail_text(&self) -> String {
        let tail = self.tail.lock().unwrap();
        tail.lines.iter().map(String::as_str).collect::<Vec<_>>().join("\n")
    }

    /// The serve's last lines for a person: without the reports that go to Sentry in one line each.
    pub fn said(&self) -> String {
        let tail = self.tail.lock().unwrap();
        tail.lines.iter().map(String::as_str).filter(|line| !line.starts_with(crash::REPORT_MARK)).collect::<Vec<_>>().join("\n")
    }

    pub fn home(&self) -> PathBuf {
        if let Some(home) = &self.home {
            return home.clone();
        }
        default_home()
    }

    /// Whether a nurb app started this engine and has ended since.
    #[cfg(unix)]
    fn left_behind(&self, info: &ServeInfo) -> bool {
        match info.app {
            Some(0) => false,
            // What the app started leads the engine's process group (the engine itself, or
            // uv in a checkout), and its parent is the app for exactly as long as the app
            // runs, so another parent is proof. Looking for a process with the app's id
            // would not be: the system gives ids out again.
            Some(app) => {
                let started = unsafe { libc::getpgid(info.pid as i32) };
                started > 0 && parent_pid(started as u32).is_some_and(|parent| parent != app)
            }
            // An engine from before they said who started them. The app's own Python runs it,
            // and no app or terminal is its parent. One on this version is a developer's.
            None => {
                let version = health(info.port, HEALTH_TIMEOUT).and_then(|health| Some(health.get("version")?.as_str()?.to_string()));
                let python = self.launcher.paths().map(|paths| format!("{} ", paths.venv_python().display()));
                version.as_ref() != Some(&self.version)
                    && orphaned(info.pid)
                    && python.is_some_and(|python| ps(info.pid, "args=").is_some_and(|args| args.starts_with(&python)))
            }
        }
    }

    pub fn shutdown(&self) {
        let (child, _info) = {
            let mut state = self.state.lock().unwrap();
            state.shutting_down = true;
            let owned = match std::mem::replace(&mut state.phase, Phase::Idle) {
                Phase::Starting(child) => (child, None),
                Phase::Running(running) => (running.child, Some(running.info)),
                Phase::Idle => (None, None),
            };
            self.changed.notify_all();
            owned
        };
        if let Some(child) = child {
            // TerminateProcess cannot run Python's lifespan cleanup. Finish
            // the owned engine's snapshot first, with a deadline even if the
            // sync folder or server stops responding. Adopted engines stay up.
            #[cfg(windows)]
            if let Some(info) = _info {
                if let Err(error) = crate::engine_shutdown::push(info.port, &info.token, Duration::from_secs(5)) {
                    diagnostic!("[shutdown] could not finish syncing: {error}");
                }
            }
            kill_tree(&child);
        }
    }
}

/// The message of the exception that ended the serve: the last stderr line,
/// when it is Python's `SomeError: message` line.
fn last_words(tail: &VecDeque<String>) -> Option<String> {
    let line = tail.iter().rev().find(|line| !line.trim().is_empty())?;
    let (name, message) = line.split_once(": ")?;
    let exception = !name.starts_with(char::is_whitespace)
        && name.chars().all(|c| c.is_alphanumeric() || c == '_' || c == '.')
        && (name.ends_with("Error") || name.ends_with("Exception"));
    exception.then(|| message.trim().to_string())
}

/// Passes the serve's stderr through to ours, keeps its tail, and reports each
/// traceback uvicorn logs for an exception the serve did not handle. Reads
/// bytes rather than lines: a line that is not UTF-8 must not stop the reader,
/// or the pipe fills and the serve blocks on its next write.
fn watch_stderr(stderr: ChildStderr, tail: Arc<Mutex<Tail>>) -> thread::JoinHandle<()> {
    thread::spawn(move || {
        let mut reader = BufReader::new(stderr);
        let mut buf = Vec::new();
        let mut traceback = Traceback::default();
        loop {
            buf.clear();
            match reader.read_until(b'\n', &mut buf) {
                Ok(0) | Err(_) => break,
                Ok(_) => {}
            }
            let line = String::from_utf8_lossy(&buf).trim_end().to_string();
            diagnostic!("{line}");
            {
                let mut tail = tail.lock().unwrap();
                if tail.lines.len() == TAIL_LINES {
                    tail.lines.pop_front();
                }
                tail.lines.push_back(line.clone());
                tail.at = Some(Instant::now());
            }
            if let Some(report) = line.strip_prefix(crash::REPORT_MARK) {
                crash::engine_report(report);
                continue;
            }
            if let Some((title, text)) = traceback.feed(&line) {
                crash::engine_error(&title, &text, None);
            }
        }
    })
}

/// Asks a serve that stopped answering to write every thread's stack to stderr,
/// which the serve registers for on SIGUSR1 (NURB-DESKTOP-3). Only while `pid` is
/// still in the process group we started: SIGUSR1 ends any process that has not
/// registered for it, and a serve that exited may have left its pid to another.
fn ask_for_stacks(child: &ManagedChild, pid: u32) {
    #[cfg(unix)]
    {
        let group = child.state.lock().unwrap().process.id() as i32;
        if unsafe { libc::getpgid(pid as i32) } == group {
            crate::process::signal_pid(pid as i32, libc::SIGUSR1);
        }
    }
    #[cfg(not(unix))]
    let _ = (child, pid);
}

/// How the probe failed, and how long the engine had been quiet by then.
fn with_quiet(error: String, quiet: Option<Duration>) -> String {
    match quiet {
        Some(quiet) => format!("{error}; its last output was {}s earlier", quiet.as_secs()),
        None => format!("{error}; it had written nothing"),
    }
}

/// Collects one unhandled-exception traceback out of uvicorn's log. The block
/// ends at the first unindented line after the header, which is the
/// `KeyError: 'x'` line that names the exception, and that line is the title.
#[derive(Default)]
struct Traceback {
    lines: Option<Vec<String>>,
}

impl Traceback {
    fn feed(&mut self, line: &str) -> Option<(String, String)> {
        if line.contains("Exception in ASGI application") {
            self.lines = Some(Vec::new());
            return None;
        }
        let lines = self.lines.as_mut()?;
        lines.push(line.to_string());
        let last = !line.is_empty()
            && !line.starts_with(char::is_whitespace)
            && !line.starts_with("Traceback");
        if !last && lines.len() < 200 {
            return None;
        }
        let lines = self.lines.take()?;
        Some((line.to_string(), lines.join("\n")))
    }
}

#[cfg(debug_assertions)]
fn home_override(data: PathBuf) -> Option<PathBuf> {
    // Only a test run redirects the app data dir, and that run must not write
    // into the developer's real nurb home. The shipped app keeps the default
    // home on purpose: one database for the app and for any MCP client
    // connected over HTTP.
    std::env::var_os("NURB_DESKTOP_DATA").map(|_| data.join("home"))
}

#[cfg(not(debug_assertions))]
fn home_override(_data: PathBuf) -> Option<PathBuf> {
    None
}

/// Where the serve keeps serve.json, mirroring the engine's own rule.
pub(crate) fn default_home() -> PathBuf {
    if let Some(home) = std::env::var_os("NURB_HOME").filter(|value| !value.is_empty()) {
        return PathBuf::from(home);
    }
    if let Some(base) = std::env::var_os("XDG_CONFIG_HOME").filter(|value| !value.is_empty()) {
        return PathBuf::from(base).join("nurb");
    }
    let profile = crate::env::home_dir().unwrap_or_default();
    let legacy = profile.join(".config").join("nurb");
    #[cfg(windows)]
    {
        // Read connect.json before the engine moves the library, then follow
        // it to serve.json. Keep in sync with platform_support.user_config_dir.
        let roaming = std::env::var_os("APPDATA")
            .filter(|value| !value.is_empty())
            .map(PathBuf::from)
            .unwrap_or_else(|| profile.join("AppData").join("Roaming"))
            .join("nurb");
        if !legacy.is_dir() || roaming.join("nurb.db").is_file() {
            return roaming;
        }
    }
    legacy
}

/// A killed serve leaves serve.json behind, and another home's serve can take
/// the same port, so only a matching pid from /health proves this one is up.
fn alive(info: &ServeInfo) -> bool {
    health_pid(info.port, HEALTH_TIMEOUT) == Some(info.pid)
}

/// Our own serve, still running and answering, only slowly. The error says how
/// the last probe failed, which is all a "stopped answering" report has to go
/// on (NURB-DESKTOP-3).
fn busy(running: &Running) -> Result<(), String> {
    match running.child.as_deref() {
        None => return Err("not our serve, so not waited on".into()),
        Some(child) => {
            if let Some(status) = exited(child) {
                return Err(format!("the process exited ({status})"));
            }
        }
    }
    let health = health_answer(running.info.port, BUSY_TIMEOUT)?;
    match health.get("pid").and_then(|pid| pid.as_u64()) {
        Some(pid) if pid == u64::from(running.info.pid) => Ok(()),
        Some(pid) => Err(format!("the port answered as pid {pid}, not {}", running.info.pid)),
        None => Err(format!("the health answer named no pid: {health}")),
    }
}

fn health(port: u16, timeout: Duration) -> Option<serde_json::Value> {
    health_answer(port, timeout).ok()
}

fn health_answer(port: u16, timeout: Duration) -> Result<serde_json::Value, String> {
    let body = loopback_get(port, "/health", timeout)?;
    serde_json::from_str(&body).map_err(|e| format!("unreadable health answer: {e}"))
}

fn health_pid(port: u16, timeout: Duration) -> Option<u32> {
    health(port, timeout)?.get("pid")?.as_u64().map(|pid| pid as u32)
}

/// Whether no page is on the engine, and it says that it neither builds nor had
/// an AI use its tools lately (an AI has no connection between two calls). Every nurb window
/// holds a connection for as long as it is open, of any version, and so does a browser tab.
/// Nothing has to be there for a second on end, because a window can be between two
/// connections, and a moment is allowed for those of a window that just crashed.
#[cfg(unix)]
fn unused(info: &ServeInfo) -> bool {
    let mut quiet = 0;
    for _ in 0..15 {
        thread::sleep(Duration::from_millis(200));
        quiet = if watched(info) == Some(false) { quiet + 1 } else { 0 };
        if quiet == 5 {
            return health(info.port, HEALTH_TIMEOUT).is_some_and(|health| {
                health.get("pid").and_then(|pid| pid.as_u64()) == Some(info.pid.into())
                    && health.get("busy").and_then(|busy| busy.as_bool()) != Some(true)
            });
        }
    }
    false
}

/// Whether a window or a tab is on the engine. One that counts its open pages is asked, because a
/// program can keep a connection for later without using it, and those stay open now.
#[cfg(unix)]
fn watched(info: &ServeInfo) -> Option<bool> {
    match health(info.port, HEALTH_TIMEOUT)?.get("pages").and_then(|pages| pages.as_u64()) {
        Some(pages) => Some(pages > 0),
        None => connected(info),
    }
}

/// Nothing when the system does not show the engine's own port, so the answer is unknown.
#[cfg(target_os = "macos")]
fn connected(info: &ServeInfo) -> Option<bool> {
    // Not netstat, which on macOS 27 shows nothing to an app that is only signed ad hoc.
    let out = crate::process::command("/usr/sbin/lsof")
        .args(["-nP", "-a", "-p", &info.pid.to_string(), &format!("-iTCP:{}", info.port)])
        .output()
        .ok()?;
    let sockets = String::from_utf8_lossy(&out.stdout);
    sockets.contains("(LISTEN)").then(|| sockets.contains("->"))
}

#[cfg(target_os = "linux")]
fn connected(info: &ServeInfo) -> Option<bool> {
    let table = std::fs::read_to_string("/proc/net/tcp").ok()?;
    let own = format!("0100007F:{:04X}", info.port);
    // "0: 0100007F:1CCD 00000000:0000 0A ...": 0A is listening, and 06 is over and only remembered.
    let states: Vec<&str> = table
        .lines()
        .map(|line| line.split_whitespace().collect::<Vec<_>>())
        .filter(|fields| fields.get(1) == Some(&own.as_str()))
        .filter_map(|fields| fields.get(3).copied())
        .collect();
    states.contains(&"0A").then(|| states.iter().any(|state| !["0A", "06"].contains(state)))
}

#[cfg(target_os = "macos")]
fn orphaned(pid: u32) -> bool {
    parent_pid(pid) == Some(1)
}

/// Linux reparents an orphan to the nearest subreaper, which on a desktop is
/// usually the user's `systemd --user` rather than pid 1.
#[cfg(target_os = "linux")]
fn orphaned(pid: u32) -> bool {
    match parent_pid(pid) {
        Some(1) => true,
        Some(parent) => std::fs::read_to_string(format!("/proc/{parent}/comm"))
            .is_ok_and(|comm| comm.trim() == "systemd"),
        None => false,
    }
}

/// The fourth field of /proc/<pid>/stat, read after the parenthesised command
/// name, which may itself hold spaces or parentheses.
#[cfg(target_os = "linux")]
fn parent_pid(pid: u32) -> Option<u32> {
    let stat = std::fs::read_to_string(format!("/proc/{pid}/stat")).ok()?;
    let (_, rest) = stat.rsplit_once(')')?;
    rest.split_whitespace().nth(1)?.parse().ok()
}

#[cfg(target_os = "macos")]
fn parent_pid(pid: u32) -> Option<u32> {
    ps(pid, "ppid=")?.parse().ok()
}

#[cfg(unix)]
fn ps(pid: u32, what: &str) -> Option<String> {
    let out = crate::process::command("ps").args(["-ww", "-o", what, "-p", &pid.to_string()]).output().ok()?;
    Some(String::from_utf8(out.stdout).ok()?.trim().to_string())
}

/// Waits for the exit, not just a closed port, because the file lock is what a
/// replacement needs and it goes with the process. If this somehow fails, the
/// replacement exits at the lock and the old serve is adopted, as before.
#[cfg(unix)]
fn stop_serve(pid: u32) {
    let pid = pid as i32;
    let gone_within = |tries: u32| {
        (0..tries).any(|_| {
            thread::sleep(Duration::from_millis(100));
            !crate::process::alive(pid)
        })
    };
    crate::process::signal_pid(pid, crate::process::TERM);
    if !gone_within(20) {
        crate::process::signal_pid(pid, crate::process::KILL);
        gone_within(20);
    }
}

/// A minimal loopback GET. The serve always answers with Content-Length and
/// honours Connection: close, so read-to-end is the whole protocol.
/// Reads one route of the serve as JSON.
pub(crate) fn ask<T: serde::de::DeserializeOwned>(port: u16, path: &str) -> Result<T, String> {
    serde_json::from_str(&loopback_get(port, path, BUSY_TIMEOUT)?).map_err(|e| format!("unreadable answer: {e}"))
}

fn loopback_get(port: u16, path: &str, timeout: Duration) -> Result<String, String> {
    let address = SocketAddr::from(([127, 0, 0, 1], port));
    let mut stream = TcpStream::connect_timeout(&address, timeout)
        .map_err(|e| format!("connect to the serve: {e}"))?;
    stream.set_read_timeout(Some(timeout)).ok();
    stream.set_write_timeout(Some(timeout)).ok();
    write!(
        stream,
        "GET {path} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n"
    )
    .map_err(|e| format!("request: {e}"))?;
    let mut response = String::new();
    stream.read_to_string(&mut response).map_err(|e| match e.kind() {
        // macOS reports a read timeout as EAGAIN, which reads like something else.
        std::io::ErrorKind::WouldBlock | std::io::ErrorKind::TimedOut => {
            format!("{NO_ANSWER} {:?}", timeout)
        }
        _ => format!("response: {e}"),
    })?;
    let (head, body) = response
        .split_once("\r\n\r\n")
        .ok_or("malformed response from the serve")?;
    let status = head.lines().next().unwrap_or_default();
    if !status.contains(" 200 ") {
        return Err(format!("the serve answered: {status}"));
    }
    Ok(body.to_string())
}

fn free_port() -> Result<u16, String> {
    for port in DEFAULT_PORT..DEFAULT_PORT + 40 {
        if TcpListener::bind(("127.0.0.1", port)).is_ok() {
            return Ok(port);
        }
    }
    Err("no free port between 7373 and 7412".into())
}

/// Windows NTSTATUS `STATUS_DLL_INIT_FAILED_LOGOFF` (0xc000026b): a newly
/// spawned child failed DLL initialization because the window station is
/// shutting down (NURB-DESKTOP-5).
#[cfg(windows)]
const STATUS_DLL_INIT_FAILED_LOGOFF: u32 = 0xC000_026B;

#[cfg(windows)]
fn windows_logoff_startup_exit_code(code: i32) -> bool {
    code as u32 == STATUS_DLL_INIT_FAILED_LOGOFF
}

fn is_logoff_startup_exit(status: ExitStatus) -> bool {
    #[cfg(windows)]
    {
        status.code().is_some_and(windows_logoff_startup_exit_code)
    }
    #[cfg(not(windows))]
    {
        let _ = status;
        false
    }
}

#[derive(Debug, PartialEq, Eq)]
enum NotReady {
    /// The child died before publishing serve.json: a port race or a broken env.
    Exited(String),
    /// One of the engine's files is gone or blocked, and what the system said about it.
    File(FileFault, String),
    /// Still alive, just not ready yet.
    TimedOut,
    /// The app is shutting down or Windows rejected child DLL init during logoff,
    /// so starting a serve must not be retried or reported.
    ShuttingDown,
}

impl NotReady {
    fn from_words(said: String) -> Self {
        match FileFault::read(&said) {
            Some(fault) => Self::File(fault, said),
            None => Self::Exited(said),
        }
    }

    fn should_report(&self) -> bool {
        !matches!(self, Self::ShuttingDown)
    }

    fn message(&self) -> String {
        match self {
            Self::Exited(reason) => reason.clone(),
            Self::File(fault, _) => fault.message(),
            Self::TimedOut => format!(
                "the serve did not become ready within {}s",
                READY_TIMEOUT.as_secs()
            ),
            Self::ShuttingDown => "app is shutting down".into(),
        }
    }
}

fn exited(child: &ManagedChild) -> Option<ExitStatus> {
    child.state.lock().unwrap().process.try_wait().ok().flatten()
}

/// Windows terminates background and console processes with
/// DBG_TERMINATE_PROCESS (0x40010004 / 1073807364) during user logoff and OS
/// shutdown, before a GUI app's WM_ENDSESSION arrives (NURB-DESKTOP-N).
/// Microsoft also documents this code for debugger termination while the
/// desktop session stays active, so seeing it skips the crash report and
/// immediate restart without latching `shutting_down`.
const WINDOWS_SESSION_TERMINATED: i32 = 0x4001_0004;

#[derive(Debug, PartialEq, Eq)]
enum ExitOutcome {
    Clean,
    SessionTerminated,
    Unexpected(String),
}

fn classify_exit(status: ExitStatus) -> ExitOutcome {
    classify_exit_code(status.success(), status.code(), &status.to_string())
}

fn classify_exit_code(success: bool, code: Option<i32>, display: &str) -> ExitOutcome {
    if success {
        return ExitOutcome::Clean;
    }
    if code == Some(WINDOWS_SESSION_TERMINATED) {
        return ExitOutcome::SessionTerminated;
    }
    // Windows has no signals. A `kill` in Git Bash ends a program with the number a shell gives for one, 128 and the
    // signal's, and nothing in the engine ends with those.
    if cfg!(windows) && matches!(code, Some(130 | 137 | 143)) {
        return ExitOutcome::Clean;
    }
    ExitOutcome::Unexpected(format!("The engine exited unexpectedly ({display})"))
}

#[cfg(windows)]
fn session_shutting_down() -> bool {
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetSystemMetrics, SM_SHUTTINGDOWN};
    unsafe { GetSystemMetrics(SM_SHUTTINGDOWN) != 0 }
}

#[cfg(not(windows))]
fn session_shutting_down() -> bool {
    false
}

/// What happened to a serve of ours that failed its probe. A serve told to stop
/// (macOS logging out, a `kill`) closes its port first and exits under a second
/// later, so a probe in that gap finds it running with nothing listening. It
/// gets that second to finish exiting, and a clean exit was asked for by
/// someone, not a failure (NURB-DESKTOP-3). On Windows, user logoff and OS
/// shutdown terminate the engine with DBG_TERMINATE_PROCESS (0x40010004 /
/// 1073807364) before WM_ENDSESSION reaches the app, which is neither a crash
/// nor safe to restart into (NURB-DESKTOP-N).
fn failure(child: &ManagedChild) -> ExitOutcome {
    let deadline = Instant::now() + EXIT_GRACE;
    loop {
        match exited(child) {
            Some(status) => return classify_exit(status),
            None if Instant::now() >= deadline => {
                return ExitOutcome::Unexpected("The engine stopped answering".into())
            }
            None => thread::sleep(Duration::from_millis(50)),
        }
    }
}

fn kill_tree(child: &ManagedChild) {
    let mut state = child.state.lock().unwrap();
    if state.stopped {
        return;
    }
    let pgid = state.process.id() as i32;
    crate::process::signal_tree(pgid, crate::process::TERM);
    for _ in 0..20 {
        if matches!(state.process.try_wait(), Ok(Some(_))) {
            state.stopped = true;
            return;
        }
        thread::sleep(Duration::from_millis(100));
    }
    crate::process::signal_tree(pgid, crate::process::KILL);
    let _ = state.process.wait();
    state.stopped = true;
}

#[cfg(all(test, windows))]
#[path = "windows_home_tests.rs"]
mod windows_home_tests;

#[cfg(all(test, unix))]
mod tests {
    #[test]
    fn the_exception_that_ended_the_serve_is_its_last_words() {
        let tail = |lines: &[&str]| lines.iter().map(|l| l.to_string()).collect::<std::collections::VecDeque<_>>();
        let said = super::last_words(&tail(&[
            "Traceback (most recent call last):",
            "  File \"serve.py\", line 3, in run",
            "RuntimeError: Your library was saved by a newer nurb. Update nurb to open it.",
            "",
        ]));
        assert_eq!(said.as_deref(), Some("Your library was saved by a newer nurb. Update nurb to open it."));
        assert_eq!(super::last_words(&tail(&["  serving http://127.0.0.1:7373"])), None);
        assert_eq!(super::last_words(&tail(&["    raise ValueError: inside a frame"])), None);
    }

    use super::*;
    use std::process::Command;
    use std::sync::atomic::AtomicU64;

    static FAKE_ID: AtomicU64 = AtomicU64::new(0);

    fn supervisor() -> Supervisor {
        Supervisor::new(
            crate::env::Launcher::Checkout {
                repo: PathBuf::from("."),
            },
            PathBuf::from("/test/data"),
            "1.2.0".into(),
        )
    }

    #[test]
    fn the_log_a_person_sees_is_what_the_serve_said_without_its_reports() {
        let supervisor = supervisor();
        let report = format!("{}{{}}", crash::REPORT_MARK);
        supervisor.tail.lock().unwrap().lines.extend(["  waking".into(), report, "OSError: disk full".into()]);
        assert_eq!(supervisor.said(), "  waking\nOSError: disk full");
    }

    #[test]
    fn engine_diagnostics_survive_a_broken_stderr_pipe() {
        const CHILD: &str = "NURB_ENGINE_BROKEN_STDERR";
        if std::env::var_os(CHILD).is_some() {
            // Mirror panics to the one pipe that still has a reader.
            std::panic::set_hook(Box::new(|info| {
                let _ = writeln!(std::io::stdout(), "{info}");
            }));
            let mut engine = Command::new("sh")
                .args(["-c", "echo starting >&2; echo 'RuntimeError: stopped' >&2"])
                .stderr(Stdio::piped())
                .spawn().unwrap();
            let tail = Arc::default();
            let reader = watch_stderr(engine.stderr.take().unwrap(), Arc::clone(&tail));
            assert!(engine.wait().unwrap().success());
            reader.join().unwrap();
            assert_eq!(last_words(&tail.lock().unwrap().lines).as_deref(), Some("stopped"));
            return;
        }

        let (reader, writer) = std::io::pipe().unwrap();
        drop(reader);
        let output = Command::new(std::env::current_exe().unwrap())
            .args(["--exact", "supervisor::tests::engine_diagnostics_survive_a_broken_stderr_pipe", "--nocapture"])
            .env(CHILD, "1")
            .stderr(writer)
            .output().unwrap();
        let stdout = String::from_utf8_lossy(&output.stdout);
        assert!(output.status.success() && stdout.contains("1 passed"), "{stdout}");
    }

    #[test]
    fn a_logged_traceback_becomes_one_report_titled_by_its_exception() {
        let mut traceback = super::Traceback::default();
        let log = [
            "  serving http://127.0.0.1:7373",
            "ERROR:    Exception in ASGI application",
            "Traceback (most recent call last):",
            "  File \"serve.py\", line 10, in parts",
            "    return rows[name]",
            "KeyError: 'bracket'",
            "INFO:     after the block",
        ];
        let reports: Vec<_> = log.iter().filter_map(|line| traceback.feed(line)).collect();
        assert_eq!(reports.len(), 1);
        assert_eq!(reports[0].0, "KeyError: 'bracket'");
        assert!(reports[0].1.starts_with("Traceback"));
        assert!(!reports[0].1.contains("serving"));
    }

    #[test]
    fn the_remembered_port_wins_while_it_is_free() {
        let home = std::env::temp_dir().join(format!("nurb-supervisor-{}", std::process::id()));
        std::fs::create_dir_all(&home).unwrap();
        let supervisor = Supervisor {
            home: Some(home.clone()),
            ..supervisor()
        };
        let free = free_port().unwrap() + 5;
        std::fs::write(home.join("connect.json"), format!("{{\"token\": \"t\", \"port\": {free}}}")).unwrap();
        assert_eq!(supervisor.preferred_port().unwrap(), free);

        // Retried because another test spawning a process can briefly keep the
        // port that preferred_port just probed.
        let held = (0..50)
            .find_map(|_| {
                let bound = TcpListener::bind(("127.0.0.1", free)).ok();
                if bound.is_none() {
                    thread::sleep(Duration::from_millis(20));
                }
                bound
            })
            .unwrap();
        assert_ne!(supervisor.preferred_port().unwrap(), free);
        drop(held);

        std::fs::write(home.join("connect.json"), "{\"token\": \"t\", \"port\": 99999}").unwrap();
        assert!(supervisor.preferred_port().is_ok());
        std::fs::remove_dir_all(&home).unwrap();
    }

    // Two computers sent 3,966 reports, because every page reconnect started the engine
    // again with its python.exe gone (NURB-DESKTOP-5).
    #[test]
    fn an_engine_whose_file_is_gone_starts_again_only_when_asked() {
        use std::os::unix::fs::PermissionsExt;
        let data = std::env::temp_dir().join(format!("nurb-gone-{}", uuid::Uuid::new_v4()));
        let launcher = crate::env::Launcher::Provisioned { paths: crate::env::Paths::new(data.clone()) };
        let supervisor = Supervisor { home: Some(data.join("home")), launcher: launcher.clone(), ..supervisor() };
        let message = supervisor.ensure().err().unwrap();
        assert_eq!(message, FileFault::Missing.message());
        assert_eq!(supervisor.file_fault(), Some(FileFault::Missing));

        // A Python that only notes it was started.
        let python = launcher.paths().unwrap().venv_python();
        std::fs::create_dir_all(python.parent().unwrap()).unwrap();
        let put_python = || {
            std::fs::write(&python, format!("#!/bin/sh\necho >> '{}/started'\necho 'RuntimeError: other trouble' >&2\nexit 1\n", data.display())).unwrap();
            std::fs::set_permissions(&python, std::fs::Permissions::from_mode(0o755)).unwrap();
        };
        put_python();
        for _ in 0..20 {
            assert_eq!(supervisor.ensure().err().unwrap(), message);
        }
        assert!(!data.join("started").exists());

        // An engine something else started is used all the same.
        let (pid, port) = fake_serve(Some("1.2.0"), false, false);
        std::fs::write(data.join("home/serve.json"), serde_json::to_string(&info(pid, port)).unwrap()).unwrap();
        assert_eq!(supervisor.ensure().ok().unwrap().pid, pid);
        assert_eq!(supervisor.file_fault(), None);
        crate::process::signal_pid(pid as i32, crate::process::KILL);
        std::fs::remove_file(data.join("home/serve.json")).unwrap();
        std::fs::remove_file(&python).unwrap();
        let deadline = Instant::now() + Duration::from_secs(5);
        while supervisor.file_fault().is_none() && Instant::now() < deadline {
            let _ = supervisor.ensure();
        }
        assert_eq!(supervisor.ensure().err().unwrap(), message);
        put_python();

        assert_eq!(supervisor.ensure_asked().err().unwrap(), "other trouble");
        assert!(data.join("started").exists());
        // Another reason is handled as it always was.
        assert_eq!(supervisor.file_fault(), None);
        std::fs::remove_dir_all(data).unwrap();
    }

    #[test]
    fn a_stale_serve_json_is_not_mistaken_for_a_live_serve() {
        let port = free_port().unwrap();
        let info = ServeInfo {
            url: format!("http://127.0.0.1:{port}"),
            port,
            pid: 1,
            token: "t".into(),
            remote: false,
            app: None,
        };

        assert!(!alive(&info));
    }

    /// A stand-in serve answering /health, its port returned once it is listening.
    /// `orphan` leaves it with launchd as its parent, as a crashed app does.
    fn fake_serve(version: Option<&str>, orphan: bool, ignores_term: bool) -> (u32, u16) {
        fake_serve_on("python3", version, orphan, ignores_term, false)
    }

    fn fake_serve_on(python: &str, version: Option<&str>, orphan: bool, ignores_term: bool, busy: bool) -> (u32, u16) {
        fake_serve_counting(python, version, orphan, ignores_term, busy, None)
    }

    fn fake_serve_counting(python: &str, version: Option<&str>, orphan: bool, ignores_term: bool, busy: bool, pages: Option<u32>) -> (u32, u16) {
        let dir = std::env::temp_dir().join(format!(
            "nurb-fake-serve-{}-{}",
            std::process::id(),
            FAKE_ID.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
        ));
        std::fs::create_dir_all(&dir).unwrap();
        let version = version.map_or("None".to_string(), |v| format!("{v:?}"));
        std::fs::write(
            dir.join("serve.py"),
            format!(
                r#"
import http.server, json, os, signal, sys
if {ignores_term}: signal.signal(signal.SIGTERM, signal.SIG_IGN)
if {orphan}: os.setpgrp()  # as the app starts an engine, whose group it then leads
health = {{"ok": True, "pid": os.getpid(), "busy": {busy}}}
if {version} is not None: health["version"] = {version}
if {pages} is not None: health["pages"] = {pages}
class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        body = json.dumps(health).encode()
        self.send_response(200)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)
    def log_message(self, *args): pass
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
with open("port.tmp", "w") as f: f.write(str(server.server_port))
os.rename("port.tmp", "port")
server.serve_forever()
"#,
                ignores_term = if ignores_term { "True" } else { "False" },
                orphan = if orphan { "True" } else { "False" },
                busy = if busy { "True" } else { "False" },
                pages = pages.map_or("None".to_string(), |pages| pages.to_string()),
            ),
        )
        .unwrap();
        let line = format!("'{python}' serve.py >/dev/null 2>&1 </dev/null");
        if orphan {
            let status = crate::process::command("sh")
                .args(["-c", &format!("{line} &")])
                .current_dir(&dir)
                .status()
                .unwrap();
            assert!(status.success());
        } else {
            let child = crate::process::command("sh")
                .args(["-c", &format!("exec {line}")])
                .current_dir(&dir)
                .spawn()
                .unwrap();
            // Held open for the rest of the test run: this process stays its parent.
            std::mem::forget(child);
        }
        let deadline = Instant::now() + Duration::from_secs(10);
        let port: u16 = loop {
            if let Ok(text) = std::fs::read_to_string(dir.join("port")) {
                break text.parse().unwrap();
            }
            assert!(Instant::now() < deadline, "the fake serve never listened");
            thread::sleep(Duration::from_millis(25));
        };
        let pid = health_pid(port, HEALTH_TIMEOUT).unwrap();
        std::fs::remove_dir_all(dir).unwrap();
        (pid, port)
    }

    fn info(pid: u32, port: u16) -> ServeInfo {
        ServeInfo {
            url: format!("http://127.0.0.1:{port}"),
            port,
            pid,
            token: "t".into(),
            remote: false,
            app: None,
        }
    }

    fn running(pid: u32) -> bool {
        crate::process::alive(pid as i32)
    }

    /// The process id of an app that has ended.
    fn ended_app() -> u32 {
        let mut app = crate::process::command("true").spawn().unwrap();
        app.wait().unwrap();
        app.id()
    }

    /// An app with its own Python, which only notes that it was started.
    fn app_with_python() -> (PathBuf, Supervisor) {
        let data = std::env::temp_dir().join(format!("nurb-leftover-{}", uuid::Uuid::new_v4()));
        let paths = crate::env::Paths::new(data.clone());
        std::fs::create_dir_all(paths.venv_python().parent().unwrap()).unwrap();
        std::fs::create_dir_all(data.join("home")).unwrap();
        let launcher = crate::env::Launcher::Provisioned { paths };
        let supervisor = Supervisor { home: Some(data.join("home")), launcher, ..supervisor() };
        (data, supervisor)
    }

    // Only one that a nurb app started and lost makes way. Any other belongs to someone: a
    // terminal, or another nurb app sharing this home.
    #[test]
    fn only_an_engine_whose_app_ended_is_left_behind() {
        let (data, nurb) = app_with_python();
        let own = nurb.launcher.paths().unwrap().venv_python().display().to_string();
        let out = Command::new("python3").args(["-c", "import sys; print(sys.executable)"]).output().unwrap();
        std::os::unix::fs::symlink(String::from_utf8(out.stdout).unwrap().trim(), &own).unwrap();
        let this = Some(std::process::id());
        let serves = [
            ("python3", Some("1.2.0"), true, Some(ended_app()), true),
            ("python3", Some("1.1.0"), true, Some(ended_app()), true),
            ("python3", Some("1.2.0"), false, this, false),
            // A person's own, also when its terminal is gone.
            ("python3", Some("1.1.0"), true, Some(0), false),
            ("python3", Some("1.1.0"), false, Some(0), false),
            // From before engines said who started them.
            // Homebrew's Python hides the path it was started by, so only Linux can stand in here.
            #[cfg(target_os = "linux")]
            (&own, Some("1.1.0"), true, None, true),
            #[cfg(target_os = "linux")]
            (&own, None, true, None, true),
            (&own, Some("1.2.0"), true, None, false),
            (&own, Some("1.1.0"), false, None, false),
            ("python3", Some("1.1.0"), true, None, false),
        ];
        for (python, version, orphan, app, left) in serves {
            let (pid, port) = fake_serve_on(python, version, orphan, false, false);
            // Reparenting to launchd is not instant once the shell exits.
            if orphan {
                let deadline = Instant::now() + Duration::from_secs(5);
                while !orphaned(pid) && Instant::now() < deadline {
                    thread::sleep(Duration::from_millis(25));
                }
            }
            let found = nurb.left_behind(&ServeInfo { app, ..info(pid, port) });
            crate::process::signal_pid(pid as i32, crate::process::KILL);
            assert_eq!(found, left, "{python} {version:?} orphan={orphan} app={app:?}");
        }
        std::fs::remove_dir_all(data).unwrap();
    }

    #[test]
    fn a_left_behind_engine_is_replaced_only_when_nobody_uses_it() {
        let app = ended_app();
        // An engine from before they counted their pages is judged by its connections.
        for (which, connect, busy, pages) in [
            ("a window", true, false, None),
            ("a build or an AI", false, true, None),
            ("nobody", false, false, None),
            ("a page, counted", false, false, Some(1)),
            ("a connection kept for later", true, false, Some(0)),
        ] {
            let (data, nurb) = app_with_python();
            let python = nurb.launcher.paths().unwrap().venv_python();
            crate::process::write_script(&python, format!("#!/bin/sh\necho >> '{}/started'\nexit 1\n", data.display()));
            let (pid, port) = fake_serve_counting("python3", Some("1.2.0"), true, false, busy, pages);
            let state = serde_json::json!({"url": "", "port": port, "pid": pid, "token": "t", "app": app});
            std::fs::write(data.join("home/serve.json"), state.to_string()).unwrap();
            let _window = connect.then(|| TcpStream::connect(("127.0.0.1", port)).unwrap());

            let used = nurb.ensure().is_ok_and(|info| info.pid == pid);
            nurb.shutdown();

            let stays = busy || pages.map_or(connect, |pages| pages > 0);
            assert_eq!((used, running(pid), data.join("started").exists()), (stays, stays, !stays), "{which}");
            crate::process::signal_pid(pid as i32, crate::process::KILL);
            std::fs::remove_dir_all(data).unwrap();
        }
    }

    #[test]
    fn stopping_a_serve_outlasts_one_that_ignores_sigterm() {
        let (polite, _) = fake_serve(None, true, false);
        stop_serve(polite);
        assert!(!running(polite));

        let (stubborn, _) = fake_serve(None, true, true);
        stop_serve(stubborn);
        assert!(!running(stubborn));
    }

    #[test]
    fn a_failed_probe_says_how_it_failed() {
        // A port that accepts and never answers: the probe times out, and says so
        // rather than macOS's EAGAIN (NURB-DESKTOP-3).
        let silent = TcpListener::bind(("127.0.0.1", 0)).unwrap();
        let port = silent.local_addr().unwrap().port();
        let error = loopback_get(port, "/health", Duration::from_millis(200)).unwrap_err();
        assert_eq!(error, "no answer within 200ms");
        drop(silent);

        // Our child is running, but another process answers on its port.
        let (other, port) = fake_serve(None, false, false);
        let process = crate::process::command("sh")
            .args(["-c", "sleep 60"])
            .stdin(Stdio::null())
            .spawn()
            .unwrap();
        let pid = process.id();
        let child = Arc::new(ManagedChild {
            state: Mutex::new(ChildState {
                process,
                stopped: false,
            }),
            line: None,
        });
        let running = Running {
            info: info(pid, port),
            child: Some(Arc::clone(&child)),
        };
        assert_eq!(
            busy(&running),
            Err(format!("the port answered as pid {other}, not {pid}"))
        );
        kill_tree(&child);
        stop_serve(other);
    }

    #[test]
    fn a_slow_answer_from_our_own_serve_does_not_get_it_killed() {
        // A health server that takes a second to answer, longer than one probe
        // allows, as a serve on a loaded machine does (NURB-DESKTOP-3).
        let listener = TcpListener::bind(("127.0.0.1", 0)).unwrap();
        let port = listener.local_addr().unwrap().port();
        let process = crate::process::command("sh")
            .args(["-c", "sleep 60"])
            .stdin(Stdio::null())
            .spawn()
            .unwrap();
        let pid = process.id();
        thread::spawn(move || {
            for stream in listener.incoming() {
                let mut stream = stream.unwrap();
                let _ = stream.read(&mut [0; 1024]);
                thread::sleep(Duration::from_secs(1));
                let body = format!("{{\"ok\": true, \"pid\": {pid}}}");
                let _ = write!(
                    stream,
                    "HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                    body.len()
                );
            }
        });
        let child = Arc::new(ManagedChild {
            state: Mutex::new(ChildState {
                process,
                stopped: false,
            }),
            line: None,
        });
        let home = std::env::temp_dir().join(format!("nurb-slow-serve-{}", std::process::id()));
        let supervisor = Supervisor {
            home: Some(home.clone()),
            ..supervisor()
        };
        supervisor.state.lock().unwrap().phase = Phase::Running(Running {
            info: info(pid, port),
            child: Some(Arc::clone(&child)),
        });

        let answer = supervisor.ensure();

        assert_eq!(answer.map(|info| info.pid), Ok(pid));
        assert!(!child.state.lock().unwrap().stopped);
        kill_tree(&child);
        let _ = std::fs::remove_dir_all(home);
    }

    fn managed(script: &str) -> Arc<ManagedChild> {
        let process = crate::process::command("sh")
            .args(["-c", script])
            .stdin(Stdio::null())
            .spawn()
            .unwrap();
        Arc::new(ManagedChild {
            state: Mutex::new(ChildState {
                process,
                stopped: false,
            }),
            line: None,
        })
    }

    #[test]
    fn a_serve_caught_shutting_down_is_reported_by_how_it_ended() {
        // A serve told to stop closes its port first and exits a moment later, so
        // a probe in between finds it running with nothing listening
        // (NURB-DESKTOP-3). A clean exit was asked for by someone, not a failure.
        assert_eq!(failure(&managed("sleep 0.5; exit 0")), ExitOutcome::Clean);
        assert_eq!(
            failure(&managed("sleep 0.5; exit 3")),
            ExitOutcome::Unexpected("The engine exited unexpectedly (exit status: 3)".into())
        );
        let wedged = managed("sleep 60");
        assert_eq!(
            failure(&wedged),
            ExitOutcome::Unexpected("The engine stopped answering".into())
        );
        kill_tree(&wedged);
    }

    #[test]
    fn a_hung_serve_leaves_its_stacks_in_the_report() {
        // Stuck in C with the GIL held, as a long OCCT call on a serve thread is, and
        // registered for SIGUSR1 the way the serve is (NURB-DESKTOP-3).
        let script = "import faulthandler, re, signal, sys\n\
            faulthandler.register(signal.SIGUSR1, all_threads=True)\n\
            print('ready', file=sys.stderr, flush=True)\n\
            re.match(r'(a+)+$', 'a' * 64 + 'b')\n";
        let mut process = crate::process::command("python3")
            .args(["-c", script])
            .stdin(Stdio::null())
            .stderr(Stdio::piped())
            .spawn()
            .unwrap();
        let pid = process.id();
        let tail = Arc::<Mutex<Tail>>::default();
        watch_stderr(process.stderr.take().unwrap(), Arc::clone(&tail));
        let child = ManagedChild { state: Mutex::new(ChildState { process, stopped: false }), line: None };
        let deadline = Instant::now() + Duration::from_secs(10);
        while !tail.lock().unwrap().lines.contains(&"ready".to_string()) && Instant::now() < deadline {
            thread::sleep(Duration::from_millis(20));
        }

        ask_for_stacks(&child, pid);

        assert_eq!(failure(&child), ExitOutcome::Unexpected("The engine stopped answering".into()));
        let log = tail.lock().unwrap().lines.iter().cloned().collect::<Vec<_>>().join("\n");
        assert!(log.contains("most recent call first") && log.contains("in <module>"), "{log}");
        kill_tree(&child);
    }

    #[test]
    fn stacks_are_asked_only_of_a_process_in_our_group() {
        // SIGUSR1 ends a process that has not registered for it, so a pid that is no
        // longer our serve's must never get one.
        let ours = managed("sleep 60");
        let stranger = managed("sleep 60");
        let pid = stranger.state.lock().unwrap().process.id();

        ask_for_stacks(&ours, pid);

        thread::sleep(Duration::from_millis(300));
        assert!(exited(&stranger).is_none());
        // Its own group does get one, and it is the end of it.
        ask_for_stacks(&stranger, pid);
        thread::sleep(Duration::from_millis(300));
        assert!(exited(&stranger).is_some());
        kill_tree(&ours);
        kill_tree(&stranger);
    }

    #[test]
    fn windows_session_termination_code_is_classified_without_crash_report() {
        assert_eq!(
            classify_exit_code(false, Some(WINDOWS_SESSION_TERMINATED), "exit code: 1073807364"),
            ExitOutcome::SessionTerminated
        );
        assert_eq!(
            classify_exit_code(true, Some(0), "exit code: 0"),
            ExitOutcome::Clean
        );
        assert_eq!(
            classify_exit_code(false, Some(3), "exit code: 3"),
            ExitOutcome::Unexpected("The engine exited unexpectedly (exit code: 3)".into())
        );
        assert_eq!(
            classify_exit_code(false, None, "signal: 9 (SIGKILL)"),
            ExitOutcome::Unexpected("The engine exited unexpectedly (signal: 9 (SIGKILL))".into())
        );
    }

    #[test]
    fn shutdown_kills_a_serve_that_is_still_starting() {
        let process = crate::process::command("sh")
            .args(["-c", "sleep 60"])
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .unwrap();
        let child = Arc::new(ManagedChild {
            state: Mutex::new(ChildState {
                process,
                stopped: false,
            }),
            line: None,
        });
        let supervisor = supervisor();
        supervisor.state.lock().unwrap().phase = Phase::Starting(Some(Arc::clone(&child)));

        let started = Instant::now();
        supervisor.shutdown();

        assert!(started.elapsed() < Duration::from_secs(3));
        assert!(child.state.lock().unwrap().stopped);
    }
}

#[cfg(all(test, windows))]
mod windows_termination_tests {
    use super::*;
    use std::process::Command;

    fn exited_child(code: i32) -> (u32, Arc<ManagedChild>) {
        let process = Command::new("cmd.exe")
            .args(["/C", "exit", &code.to_string()])
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .unwrap();
        let pid = process.id();
        let child = Arc::new(ManagedChild {
            state: Mutex::new(ChildState {
                process,
                stopped: false,
            }),
            line: None,
        });
        let deadline = Instant::now() + Duration::from_secs(5);
        let status = loop {
            if let Some(status) = exited(&child) {
                break status;
            }
            assert!(Instant::now() < deadline, "test child never exited");
            thread::sleep(Duration::from_millis(10));
        };
        assert_eq!(status.code(), Some(code));
        (pid, child)
    }

    #[test]
    fn windows_session_termination_is_classified_without_reporting_crash() {
        assert!(!session_shutting_down());
        let (_, terminated) = exited_child(WINDOWS_SESSION_TERMINATED);
        assert_eq!(failure(&terminated), ExitOutcome::SessionTerminated);

        let (_, clean) = exited_child(0);
        assert_eq!(failure(&clean), ExitOutcome::Clean);

        // What `kill` in Git Bash leaves, where nothing went wrong in the engine.
        let (_, killed) = exited_child(143);
        assert_eq!(failure(&killed), ExitOutcome::Clean);

        let (_, crashed) = exited_child(3);
        assert_eq!(
            failure(&crashed),
            ExitOutcome::Unexpected("The engine exited unexpectedly (exit code: 3)".into())
        );
    }

    #[test]
    fn windows_session_termination_skips_immediate_restart_but_recovers_when_session_is_active() {
        let home = std::env::temp_dir().join(format!(
            "nurb-win-session-term-{}",
            uuid::Uuid::new_v4()
        ));
        assert!(!home.exists());

        let (pid, child) = exited_child(WINDOWS_SESSION_TERMINATED);
        let port = TcpListener::bind(("127.0.0.1", 0))
            .unwrap()
            .local_addr()
            .unwrap()
            .port();
        let supervisor = Supervisor {
            home: Some(home.clone()),
            ..Supervisor::new(
                crate::env::Launcher::Provisioned {
                    paths: crate::env::Paths::new(home.join("missing-runtime")),
                },
                home.clone(),
                "1.32.0".into(),
            )
        };
        supervisor.state.lock().unwrap().phase = Phase::Running(Running {
            info: ServeInfo {
                url: format!("http://127.0.0.1:{port}"),
                port,
                pid,
                token: "t".into(),
                remote: false,
                app: None,
            },
            child: Some(Arc::clone(&child)),
        });

        // First ensure() sees 0x40010004: cleans up the dead child, skips the
        // immediate restart, and does NOT permanently latch shutting_down.
        let first = supervisor.ensure();
        let created_on_first = home.exists();
        assert_eq!(
            first.err().as_deref(),
            Some("the engine was terminated by Windows")
        );
        assert!(
            !created_on_first,
            "supervisor must not attempt to spawn a replacement engine immediately after 0x40010004"
        );
        assert!(child.state.lock().unwrap().stopped);
        {
            let state = supervisor.state.lock().unwrap();
            assert!(!state.shutting_down, "0x40010004 alone must not permanently latch shutting_down");
            assert!(matches!(state.phase, Phase::Idle));
        }

        // A later ensure() while the Windows desktop session is still active
        // must still attempt recovery (reaches start()/spawn()).
        let second = supervisor.ensure();
        let created_on_second = home.exists();
        assert_ne!(second.err().as_deref(), Some("app is shutting down"));
        assert!(
            created_on_second,
            "a later ensure() while Windows is still active must attempt to start the engine"
        );

        // And once a live serve is available, a subsequent ensure() recovers back to Running.
        let listener = TcpListener::bind(("127.0.0.1", 0)).unwrap();
        let recovered_port = listener.local_addr().unwrap().port();
        let recovered_pid = std::process::id();
        thread::spawn(move || {
            for stream in listener.incoming().flatten() {
                let mut stream = stream;
                let mut request = Vec::new();
                let mut byte = [0];
                while !request.ends_with(b"\r\n\r\n") {
                    if stream.read_exact(&mut byte).is_err() {
                        break;
                    }
                    request.push(byte[0]);
                }
                let body = format!(
                    "{{\"ok\": true, \"pid\": {recovered_pid}, \"version\": \"1.32.0\"}}"
                );
                let _ = write!(
                    stream,
                    "HTTP/1.1 200 OK\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                    body.len()
                );
                let _ = stream.flush();
            }
        });
        let serve_json = ServeInfo {
            url: format!("http://127.0.0.1:{recovered_port}"),
            port: recovered_port,
            pid: recovered_pid,
            token: "recovered-token".into(),
            remote: false,
            app: None,
        };
        std::fs::write(
            home.join("serve.json"),
            serde_json::to_string(&serve_json).unwrap(),
        )
        .unwrap();

        let third = supervisor.ensure();
        let _ = std::fs::remove_dir_all(&home);

        let recovered = third.expect("supervisor should recover on a later ensure() while Windows is active");
        assert_eq!(recovered.port, recovered_port);
        assert_eq!(recovered.pid, recovered_pid);
        assert!(matches!(
            supervisor.state.lock().unwrap().phase,
            Phase::Running(_)
        ));
    }

    #[test]
    fn non_zero_runtime_crash_still_attempts_recovery() {
        let home = std::env::temp_dir().join(format!(
            "nurb-win-crash-recover-{}",
            uuid::Uuid::new_v4()
        ));
        assert!(!home.exists());

        let (pid, child) = exited_child(3);
        let port = TcpListener::bind(("127.0.0.1", 0))
            .unwrap()
            .local_addr()
            .unwrap()
            .port();
        let supervisor = Supervisor {
            home: Some(home.clone()),
            ..Supervisor::new(
                crate::env::Launcher::Provisioned {
                    paths: crate::env::Paths::new(home.join("missing-runtime")),
                },
                home.clone(),
                "1.32.0".into(),
            )
        };
        supervisor.state.lock().unwrap().phase = Phase::Running(Running {
            info: ServeInfo {
                url: format!("http://127.0.0.1:{port}"),
                port,
                pid,
                token: "t".into(),
                remote: false,
                app: None,
            },
            child: Some(Arc::clone(&child)),
        });

        let result = supervisor.ensure();
        let created_home = home.exists();
        let _ = std::fs::remove_dir_all(&home);

        assert_ne!(result.err().as_deref(), Some("app is shutting down"));
        assert!(
            created_home,
            "a genuine runtime crash should still attempt to restart the engine"
        );
    }
}
