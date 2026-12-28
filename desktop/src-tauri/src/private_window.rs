//! The app's own small window, for what only a person may say yes to and for words that
//! nobody else may read.
//!
//! What it shows comes from the engine over the private line and never from the page that
//! asked for it, so a page can't put other words on it. What is typed goes back the same
//! way. Its page is a file of its own with nothing else in it: no chat, no crash reports.
//! Tauri lets every window of the app call every command of the app, so each command here
//! looks at who calls.

use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use serde_json::{json, Value};
use tauri::{AppHandle, Manager, State, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

use crate::private_line::Line;

pub const LABEL: &str = "private";
/// To say what a press would do. The engine may have to look for a board first.
const LOOK: Duration = Duration::from_secs(20);
/// To do it. Putting a program on a board can wait for the person to press its button.
const DO: Duration = Duration::from_secs(15 * 60);
/// A second click, or an Enter still held down, was meant for the page that opened this.
const SETTLE: Duration = Duration::from_millis(600);

#[derive(Default)]
pub struct Private(Mutex<Option<Open>>);

struct Open {
    line: Arc<Line>,
    shows: Value,
    ticket: Value,
    /// When its page was first there to be read. No press counts before that.
    seen: Option<Instant>,
}

/// Asks the engine what a press would do, and shows that. `kind` is one of `serve.PRIVATE`.
/// Blocks, so never on the main thread.
#[cfg_attr(not(debug_assertions), allow(dead_code))] // nothing uses it yet
pub fn open(app: &AppHandle, kind: &str, about: Value) -> Result<(), String> {
    let line = app.state::<crate::supervisor::Supervisor>().private_line()?;
    let said = line.ask(json!({ "what": "look", "kind": kind, "about": about }), LOOK)?;
    if let Some(before) = app.get_webview_window(LABEL) {
        // What stands there may be about something else, or on its way.
        let _ = before.set_focus();
        return Err("Finish the other question first.".into());
    }
    let title = said["shows"]["title"].as_str().unwrap_or("nurb").to_string();
    *app.state::<Private>().0.lock().unwrap() = Some(Open { line, shows: said["shows"].clone(), ticket: said["ticket"].clone(), seen: None });
    let mut window = WebviewWindowBuilder::new(app, LABEL, WebviewUrl::App("private.html".into()))
        .title(title)
        .inner_size(420.0, 360.0)
        .resizable(false)
        .minimizable(false)
        .maximizable(false)
        .center()
        // Nothing of it is kept, and it goes nowhere else.
        .incognito(true)
        .on_navigation(|url| url.path() == "/private.html");
    if let Some(main) = app.get_webview_window("main") {
        window = window.parent(&main).map_err(|e| e.to_string())?;
    }
    // A test must not take the screen from the person who works on this computer.
    #[cfg(debug_assertions)]
    if std::env::var_os("NURB_TEST_HOOK_PORT").is_some() {
        window = window.focused(false).visible(false);
    }
    window.build().map(|_| ()).map_err(|e| {
        app.state::<Private>().0.lock().unwrap().take();
        e.to_string()
    })
}

fn own(window: &WebviewWindow) -> Result<(), String> {
    if window.label() == LABEL { Ok(()) } else { Err("Only nurb’s own window may do this.".into()) }
}

/// What the window shows, for its page.
#[tauri::command]
pub fn private_shows(window: WebviewWindow, private: State<Private>) -> Result<Value, String> {
    own(&window)?;
    let mut open = private.0.lock().unwrap();
    let open = open.as_mut().ok_or("Start again.")?;
    open.seen.get_or_insert_with(Instant::now);
    Ok(open.shows.clone())
}

/// The press, with what was typed. The window closes when it is done, and stays with the
/// sentence when it isn't: its ticket is used up then, so the page offers only to close.
#[tauri::command]
pub async fn private_press(window: WebviewWindow, private: State<'_, Private>, words: Value) -> Result<bool, String> {
    own(&window)?;
    let (line, ticket) = {
        let mut held = private.0.lock().unwrap();
        let open = held.as_ref().ok_or("Start again.")?;
        if open.seen.is_none_or(|seen| seen.elapsed() < SETTLE) {
            return Ok(false);
        }
        let open = held.take().expect("looked at above");
        (open.line, open.ticket)
    };
    tauri::async_runtime::spawn_blocking(move || line.ask(json!({ "what": "do", "ticket": ticket, "words": words }), DO))
        .await
        .map_err(|_| "That didn’t work. Close this and try again.".to_string())??;
    let _ = window.close();
    Ok(true)
}

#[tauri::command]
pub fn private_leave(window: WebviewWindow) -> Result<(), String> {
    own(&window)?;
    window.close().map_err(|e| e.to_string())
}

/// The window is gone, however it went.
pub fn closed(app: &AppHandle) {
    app.state::<Private>().0.lock().unwrap().take();
}
