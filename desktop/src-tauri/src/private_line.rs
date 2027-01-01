//! The line to the engine this app started, for what only a person may do.
//!
//! A request over HTTP doesn't show who sent it: any program on this computer can send
//! one. This line is the engine's standard input, so nothing else holds its other end.
//! The engine's half, and what a ticket is, are in `private_line.py`.
//!
//! On Unix it is a pair of sockets and not a pipe: Linux lets a person's other programs
//! open a pipe of this one's by its name under /proc, and never a socket.

use std::collections::HashMap;
use std::io::{BufRead, Read, Write};
use std::process::{Child, Command, Stdio};
use std::sync::{mpsc, Arc, Mutex};
use std::time::Duration;

use serde_json::{json, Value};

/// Tells the engine that its standard input is the line.
const ASKED: &str = "NURB_PRIVATE_LINE";
/// Begins each answer among the engine's other output.
const MARK: &[u8] = b"\x1enurb ";
/// Under this word the engine asks for what somebody owns, whenever it needs to: on_hand.rs, which lets it read and nothing else.
/// Whatever the engine starts could write this too, and never hears the answer.
const PARTS: &str = "parts";

/// What the site said to a request of the engine's, with its status. None without an answer.
pub type Site = Arc<dyn Fn(&Value) -> Option<(u16, Value)> + Send + Sync>;

pub struct Line {
    /// Taken from the child once it runs. `None` after a write failed.
    to: Arc<Mutex<Option<Box<dyn Write + Send>>>>,
    /// Who asks nurb.app for the engine, which has no session. It may only while a request
    /// of the app's own runs.
    pub site: Mutex<Option<Site>>,
    /// Who asks the app that lists somebody's parts.
    pub parts: Mutex<Option<Site>>,
    /// Who waits, by the word only that request and its answer know.
    waiting: Mutex<HashMap<String, mpsc::Sender<Value>>>,
}

/// The app's end, before the engine has started.
pub struct End(#[cfg(unix)] std::os::unix::net::UnixStream);

/// Gives the engine that `command` will start its end of a line.
pub fn attach(command: &mut Command) -> std::io::Result<End> {
    command.env(ASKED, "1");
    #[cfg(unix)]
    {
        let (ours, theirs) = std::os::unix::net::UnixStream::pair()?;
        command.stdin(Stdio::from(std::os::fd::OwnedFd::from(theirs)));
        Ok(End(ours))
    }
    #[cfg(not(unix))]
    {
        command.stdin(Stdio::piped());
        Ok(End())
    }
}

impl End {
    #[cfg_attr(unix, allow(unused_variables))]
    pub fn line(self, child: &mut Child) -> Line {
        #[cfg(unix)]
        let to: Option<Box<dyn Write + Send>> = Some(Box::new(self.0));
        #[cfg(not(unix))]
        let to = child.stdin.take().map(|stdin| Box::new(stdin) as Box<dyn Write + Send>);
        Line { to: Arc::new(Mutex::new(to)), site: Mutex::default(), parts: Mutex::default(), waiting: Mutex::default() }
    }
}

impl Line {
    /// Sends one request and waits for its answer. The sentence in an error is for the person.
    pub fn ask(&self, request: Value, patience: Duration) -> Result<Value, String> {
        let said = self.answer(request, patience)?;
        match said.get("no").and_then(Value::as_str) {
            Some(why) => Err(why.into()),
            None => Ok(said),
        }
    }

    /// The same with the engine's whole answer: also beside a "no" it says what is true by now.
    pub fn answer(&self, mut request: Value, patience: Duration) -> Result<Value, String> {
        let back = uuid::Uuid::new_v4().simple().to_string();
        request["back"] = json!(back);
        let (answered, answer) = mpsc::channel();
        self.waiting.lock().unwrap().insert(back.clone(), answered);
        let said = if send(&self.to, &request) { answer.recv_timeout(patience).ok() } else { None };
        self.waiting.lock().unwrap().remove(&back);
        said.ok_or_else(|| "nurb’s engine didn’t answer. Restart nurb and try again.".into())
    }

    /// Passes the engine's output on to `log`, and keeps every answer out of it.
    pub fn hear(&self, output: impl Read, log: &mut impl Write) {
        let mut output = std::io::BufReader::new(output);
        let mut line = Vec::new();
        let mut logs = true;
        loop {
            line.clear();
            match output.read_until(b'\n', &mut line) {
                Ok(0) | Err(_) => return,
                Ok(_) => {}
            }
            if let Some(answer) = line.strip_prefix(MARK) {
                self.answered(answer);
            } else if logs {
                // Keep dev output visible, and keep draining if the terminal goes away.
                logs = log.write_all(&line).is_ok();
            }
        }
    }

    fn answered(&self, answer: &[u8]) {
        let Some((back, said)) = std::str::from_utf8(answer).ok().and_then(|answer| answer.split_once(' ')) else { return };
        let Ok(said) = serde_json::from_str::<Value>(said) else { return };
        if said["ask"].is_object() {
            let site = if back == PARTS { self.parts.lock().unwrap().clone() } else { self.site.lock().unwrap().clone().filter(|_| self.waiting.lock().unwrap().contains_key(back)) };
            let to = self.to.clone();
            // On its own: what the engine says meanwhile has to be heard.
            std::thread::spawn(move || {
                let answer = site.and_then(|site| site(&said["ask"]));
                let (status, answer) = answer.unzip();
                send(&to, &json!({ "what": "answer", "n": said["n"], "status": status, "answer": answer }));
            });
            return;
        }
        if let Some(waiting) = self.waiting.lock().unwrap().remove(back) {
            let _ = waiting.send(said);
        }
    }
}

fn send(to: &Mutex<Option<Box<dyn Write + Send>>>, said: &Value) -> bool {
    let mut to = to.lock().unwrap();
    let sent = to.as_mut().is_some_and(|to| to.write_all(format!("{said}\n").as_bytes()).and_then(|()| to.flush()).is_ok());
    if !sent {
        *to = None;
    }
    sent
}

#[cfg(test)]
pub(crate) mod tests {
    use super::*;
    use std::sync::Arc;

    /// The engine's own half, without the engine: its file needs nothing but Python.
    pub(crate) fn engine(script: &str) -> (Arc<Line>, Child, std::thread::JoinHandle<Vec<u8>>) {
        let nurb = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../engine/src/nurb");
        let python = if cfg!(windows) { "python" } else { "python3" };
        let mut command = crate::process::command(python);
        command.args(["-u", "-c", &format!("import sys; sys.path.insert(0, sys.argv[1])\nimport os, subprocess, time, private_line\nline = private_line.take()\n{script}\ntime.sleep(30)")]).arg(nurb).stdout(Stdio::piped());
        let end = attach(&mut command).unwrap();
        let mut child = command.spawn().unwrap();
        // It holds the engine's end of the sockets, too.
        drop(command);
        let line = Arc::new(end.line(&mut child));
        let (heard, output) = (line.clone(), child.stdout.take().unwrap());
        let log = std::thread::spawn(move || {
            let mut log = Vec::new();
            heard.hear(output, &mut log);
            log
        });
        (line, child, log)
    }

    const PATIENCE: Duration = Duration::from_secs(20);

    #[test]
    fn a_press_reaches_the_engine_and_nothing_it_says_is_logged() {
        let (line, mut child, log) = engine(
            "shows = {'title': 'Put it on?', 'fields': [{'name': 'WIFI', 'label': 'Password'}], 'buttons': [{'act': 'go'}]}\n\
             def do(exactly, act, words, stop, thing):\n    assert words == {'WIFI': 'corr\\u00e9ct \"horse\"'}, 'not that'\n\
             private_line.Line({'load': (lambda about: ({**shows, 'about': about}, None), do)}).listen(line)\n\
             print('an ordinary line'); print('half a line', end='', flush=True)",
        );
        let look = || line.ask(json!({ "what": "look", "kind": "load", "about": "freezer" }), PATIENCE).unwrap();
        let seen = look();
        assert_eq!(seen["shows"]["about"], "freezer");
        let press = |ticket: &Value, word: &str| line.ask(json!({ "what": "do", "act": "go", "ticket": ticket, "words": { "WIFI": word } }), PATIENCE);
        assert_eq!(press(&seen["ticket"], "corréct \"horse\"").unwrap()["done"], true);
        assert!(press(&seen["ticket"], "corréct \"horse\"").unwrap_err().contains("Start again"), "a ticket works once");
        // What goes wrong inside is said without the word.
        assert_eq!(press(&look()["ticket"], "s3cret").unwrap_err(), "That didn't work. Close this and try again.");
        child.kill().unwrap();
        child.wait().unwrap();
        assert!(line.ask(json!({ "what": "look" }), Duration::from_secs(2)).unwrap_err().contains("Restart nurb"));
        let log = String::from_utf8(log.join().unwrap()).unwrap();
        assert!(log.contains("an ordinary line") && log.contains("half a line"), "{log}");
        assert!(!log.contains("freezer") && !log.contains("ticket") && !log.contains('\u{1e}'), "{log}");
    }

    #[test]
    fn the_engine_asks_the_site_through_the_app_and_only_while_it_was_asked() {
        let (line, mut child, _log) = engine(
            "def state(about):\n    \
                 status, said = private_line.ask('POST', '/projects', {'design': 'x'}, 'key')\n    \
                 sent = private_line.ask('PUT', '/projects/a/files/b', b'\\x00\\xff' * 40000)[1]\n    \
                 try: private_line.ask('GET', '/nowhere')\n    \
                 except OSError: return [status, said, sent]\n\
             line_ = private_line.Line({}, now={'state': state})\n\
             line_.listen(line)\n\
             line_.write('\\x1enurb guess {\"ask\": {\"path\": \"/projects\"}, \"n\": \"1\"}\\n')",
        );
        let asked = Arc::new(Mutex::new(0));
        let counts = asked.clone();
        *line.site.lock().unwrap() = Some(Arc::new(move |asks: &Value| {
            *counts.lock().unwrap() += 1;
            match asks["path"].as_str()? {
                "/projects" => Some((201, json!({ "id": asks["json"]["design"], "key": asks["key"] }))),
                "/nowhere" => None,
                _ => Some((200, json!({ "long": std::fs::read(asks["file"].as_str()?).ok()?.len() }))),
            }
        }));
        let said = line.ask(json!({ "what": "now", "kind": "state", "about": {} }), PATIENCE).unwrap();
        assert_eq!(said["said"], json!([201, { "id": "x", "key": "key" }, { "long": 80000 }]));
        assert_eq!(*asked.lock().unwrap(), 3, "nothing is asked for a word nobody waits for");
        child.kill().unwrap();
        child.wait().unwrap();
    }

    #[test]
    fn what_the_engine_starts_neither_hears_the_line_nor_answers_for_it() {
        // A build is such a process, and its code can be somebody else's.
        let (line, mut child, log) = engine(
            "child = subprocess.Popen([sys.executable, '-c', 'import sys; print(\"child heard\", repr(sys.stdin.read()), flush=True); print(\"\\\\x1enurb guess {\\\\\"shows\\\\\": 1}\", flush=True)'])\n\
             child.wait()\n\
             private_line.Line({'load': (lambda about: ({'title': 'real'}, None), None)}).listen(line)",
        );
        let seen = line.ask(json!({ "what": "look", "kind": "load", "about": 1 }), PATIENCE).unwrap();
        assert_eq!(seen["shows"]["title"], "real");
        child.kill().unwrap();
        child.wait().unwrap();
        assert!(String::from_utf8(log.join().unwrap()).unwrap().contains("child heard ''"));
    }
}
