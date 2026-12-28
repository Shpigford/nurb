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
use std::sync::{mpsc, Mutex};
use std::time::Duration;

use serde_json::{json, Value};

/// Tells the engine that its standard input is the line.
const ASKED: &str = "NURB_PRIVATE_LINE";
/// Begins each answer among the engine's other output.
const MARK: &[u8] = b"\x1enurb ";

pub struct Line {
    /// Taken from the child once it runs. `None` after a write failed.
    to: Mutex<Option<Box<dyn Write + Send>>>,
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
        Line { to: Mutex::new(to), waiting: Mutex::default() }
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
        let sent = {
            let mut to = self.to.lock().unwrap();
            let sent = to.as_mut().is_some_and(|to| to.write_all(format!("{request}\n").as_bytes()).and_then(|()| to.flush()).is_ok());
            if !sent {
                *to = None;
            }
            sent
        };
        let said = if sent { answer.recv_timeout(patience).ok() } else { None };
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
        let Ok(said) = serde_json::from_str(said) else { return };
        if let Some(waiting) = self.waiting.lock().unwrap().remove(back) {
            let _ = waiting.send(said);
        }
    }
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
