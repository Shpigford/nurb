//! The app's own small window, for what only a person may say yes to and for words that
//! nobody else may read.
//!
//! What it shows comes from the engine over the private line, or for signing in from
//! `people.rs`, and never from the page that asked for it, so a page can't put other words
//! on it. What is typed goes back the same way. Its page is a file of its own with nothing
//! else in it: no chat, no crash reports. Tauri lets every window of the app call every
//! command of the app, so each command here looks at who calls.

use std::io::Write;
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use serde_json::{json, Value};
use tauri::{AppHandle, Manager, State, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

use crate::people::{self, Step};
use crate::phone::Things;
use crate::private_line::Line;

pub const LABEL: &str = "private";
/// To say what a press would do. The engine may have to look for a board first.
const LOOK: Duration = Duration::from_secs(20);
/// To do it. Putting a program on a board can wait for the person to press its button.
const DO: Duration = Duration::from_secs(15 * 60);
const WIDE: f64 = 440.0;
/// A second click, or an Enter still held down, was meant for the page that opened this.
const SETTLE: Duration = Duration::from_millis(600);

#[derive(Default)]
pub struct Private {
    open: Mutex<Option<Open>>,
    /// What a press started, for somebody who doesn't want to wait.
    doing: Mutex<Option<Doing>>,
}

/// Whose screens these are, with what a press on this one is about.
enum By {
    Engine {
        line: Arc<Line>,
        ticket: Value,
        /// The thing it is about, when that sends messages to a phone.
        thing: Option<String>,
    },
    People(Step),
}

enum Doing {
    Engine(Arc<Line>, Value),
    People,
}

struct Open {
    by: By,
    shows: Value,
    /// When its page was first there to be read. No press counts before that.
    seen: Option<Instant>,
}

/// Asks the engine what a press would do, and shows that. `kind` is one of `serve.PRIVATE`,
/// and `about` names the thing with its number, when it sends messages.
/// Blocks, so never on the main thread.
pub fn open(app: &AppHandle, kind: &str, about: Value) -> Result<(), String> {
    let line = app.state::<crate::supervisor::Supervisor>().private_line()?;
    let thing = about["thing"].as_str().map(str::to_string);
    let said = line.ask(json!({ "what": "look", "kind": kind, "about": about }), LOOK)?;
    put(app, By::Engine { line, ticket: said["ticket"].clone(), thing }, said["shows"].clone())
}

/// Asks the phones whether this board's thing may send them messages, with the sentences as
/// the engine has them. False for a design that says nothing on a phone.
#[tauri::command]
pub async fn wifi_messages(app: AppHandle, project: String, board: String) -> Result<bool, String> {
    Ok(crate::phone::offered(&app, &project, &board).await?.is_some())
}

/// Opens the window for the Wi-Fi of a project's board: `wifi` puts its program on with it,
/// `wifi_online` sends a test message and `wifi_off` takes it off. The page hears
/// `private-closed` when it is gone.
#[tauri::command]
pub async fn wifi_window(app: AppHandle, kind: String, project: String, board: String) -> Result<(), String> {
    let mut about = json!({ "project": project, "board": board });
    match kind.as_str() {
        "wifi" | "wifi_online" => {
            // Once more, because a sentence may have changed since the phone was asked.
            if let Some((thing, list)) = crate::phone::offered(&app, &project, &board).await? {
                (about["thing"], about["list"]) = (json!(thing), json!(list));
            }
        }
        "wifi_off" => about["thing"] = json!(crate::phone::things(&app).and_then(|phones| phones.things.find(&project, &board))),
        _ => return Err("nurb has no such window.".into()),
    }
    tauri::async_runtime::spawn_blocking(move || open(&app, &kind, about)).await.map_err(|error| error.to_string())?
}

/// Shows a screen of signing in.
pub fn open_people(app: &AppHandle, shows: Value, step: Step) -> Result<(), String> {
    put(app, By::People(step), shows)
}

#[cfg(debug_assertions)]
fn test_place() -> Option<(f64, f64)> {
    let at = std::env::var("NURB_TEST_PRIVATE_AT").ok()?;
    let (x, y) = at.split_once(',')?;
    Some((x.parse().ok()?, y.parse().ok()?))
}

fn put(app: &AppHandle, by: By, shows: Value) -> Result<(), String> {
    if let Some(before) = app.get_webview_window(LABEL) {
        // What stands there may be about something else, or on its way.
        let _ = before.set_focus();
        return Err("Finish the other question first.".into());
    }
    *app.state::<Private>().open.lock().unwrap() = Some(Open { by, shows, seen: None });
    let mut window = WebviewWindowBuilder::new(app, LABEL, WebviewUrl::App("private.html".into()))
        .title("nurb")
        .inner_size(WIDE, 420.0)
        .resizable(false)
        .minimizable(false)
        .maximizable(false)
        .center()
        // Nothing of it is kept, and it goes nowhere else.
        .incognito(true)
        .on_navigation(|url| url.path() == "/private.html");
    if let Some(main) = app.get_webview_window("main") {
        // Light or dark as the app is, which can differ from the system.
        window = window.theme(main.theme().ok()).parent(&main).map_err(|e| e.to_string())?;
    }
    // A test must not take the screen from the person who works on this computer.
    #[cfg(debug_assertions)]
    if std::env::var_os("NURB_TEST_HOOK_PORT").is_some() {
        // "x,y" puts it there instead, for pictures of it.
        window = match test_place() {
            Some(_) => window.focused(false),
            None => window.focused(false).visible(false),
        };
    }
    window.build().map(|_built| {
        #[cfg(debug_assertions)]
        if let Some((x, y)) = test_place() {
            let _ = _built.set_position(tauri::LogicalPosition::new(x, y));
        }
    }).map_err(|e| {
        app.state::<Private>().open.lock().unwrap().take();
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
    let mut open = private.open.lock().unwrap();
    let open = open.as_mut().ok_or("Start again.")?;
    open.seen.get_or_insert_with(Instant::now);
    Ok(open.shows.clone())
}

/// As high as what it shows, which only its page can tell.
#[tauri::command]
pub fn private_high(window: WebviewWindow, high: f64) -> Result<(), String> {
    own(&window)?;
    window.set_size(tauri::LogicalSize::new(WIDE, high.clamp(160.0, 760.0))).map_err(|e| e.to_string())
}

/// A press on one of its buttons, with what was typed. The window closes when all is done,
/// and otherwise gets what it shows next. It stays with the sentence when something went
/// wrong: the ticket is used up then, so the page offers only to close.
#[tauri::command]
pub async fn private_press(window: WebviewWindow, private: State<'_, Private>, act: String, words: Value) -> Result<Value, String> {
    own(&window)?;
    let by = {
        let mut held = private.open.lock().unwrap();
        let open = held.as_ref().ok_or("Start again.")?;
        if open.seen.is_none_or(|seen| seen.elapsed() < SETTLE) {
            return Ok(json!({ "soon": true }));
        }
        held.take().expect("looked at above").by
    };
    *private.doing.lock().unwrap() = Some(match &by {
        By::Engine { line, ticket, .. } => Doing::Engine(line.clone(), ticket.clone()),
        By::People(_) => Doing::People,
    });
    let app = window.app_handle();
    let signing_in = matches!(by, By::People(_));
    let wanted = || private.doing.lock().unwrap().is_some();
    let said = match by {
        By::Engine { line, ticket, thing } => {
            let things = thing.clone().and_then(|id| Some((crate::phone::things(app)?, id)));
            pressed(&line, things, json!({ "what": "do", "ticket": ticket, "act": act, "words": words }), wanted).await.map(|said| {
                said.get("shows").map(|shows| (shows.clone(), By::Engine { line, ticket: said["ticket"].clone(), thing }))
            })
        }
        By::People(step) => match app.state::<people::Door>().open() {
            Ok(people) => people.press(step, &act, &words, wanted).await.map(|next| next.map(|(shows, step)| (shows, By::People(step)))),
            Err(why) => Err(why),
        },
    };
    let stopped = private.doing.lock().unwrap().take().is_none();
    let Some((shows, by)) = said?.filter(|_| !stopped) else {
        let _ = window.close();
        if signing_in {
            people::changed(app);
        }
        return Ok(json!({ "shows": null }));
    };
    // Its first moment: the person has been looking at this window all along.
    *private.open.lock().unwrap() = Some(Open { by, shows: shows.clone(), seen: Some(Instant::now()) });
    Ok(json!({ "shows": shows }))
}

/// What is known of a name while somebody types it. Null when there is nothing to say.
#[tauri::command]
pub async fn private_check(window: WebviewWindow, private: State<'_, Private>, name: String, shown: String) -> Result<Value, String> {
    own(&window)?;
    if !matches!(private.open.lock().unwrap().as_ref(), Some(Open { by: By::People(Step::Name { .. }), .. })) {
        return Ok(Value::Null);
    }
    Ok(window.state::<people::Door>().open()?.check(&name, &shown).await)
}

/// Opens a link of the screen in the browser. The page says only which one.
#[tauri::command]
pub fn private_link(window: WebviewWindow, private: State<Private>, which: String) -> Result<(), String> {
    own(&window)?;
    let people = window.state::<people::Door>().open()?;
    let to = match private.open.lock().unwrap().as_ref() {
        Some(Open { by: By::People(step), .. }) => people.link(step, &which),
        _ => None,
    };
    use tauri_plugin_opener::OpenerExt;
    window.opener().open_url(to.ok_or("There is no such link.")?, None::<&str>).map_err(|e| e.to_string())
}

/// Sends the press to the engine. A test message goes out only when nurb.app heard from the
/// board lately. When it hasn't, the engine has the board say hello, and it is tried once more.
pub(crate) async fn pressed(line: &Arc<Line>, thing: Option<(Things, String)>, asked: Value, wanted: impl Fn() -> bool) -> Result<Value, String> {
    let testing = asked["act"] == "test" && thing.is_some();
    let mut tested = match &thing {
        Some((things, id)) if testing => Some(things.things.test(id).await),
        _ => None,
    };
    let quiet = tested.as_ref().is_some_and(|tested| tested.came == "quiet");
    let said = press(line, &thing, asked.clone(), json!(tested), &wanted).await?;
    let on = said["shows"]["buttons"].as_array().is_some_and(|buttons| buttons.iter().any(|button| button["act"] == "test"));
    let (Some((things, id)), true) = (&thing, quiet && on && wanted()) else { return Ok(said) };
    let again = things.things.test(id).await;
    // It was heard a moment ago, so another silence is something else.
    tested = Some(if again.came == "quiet" { crate::phone::FAILED } else { again });
    let mut asked = asked;
    (asked["ticket"], asked["words"]) = (said["ticket"].clone(), json!({}));
    press(line, &thing, asked, json!(tested), &wanted).await
}

/// One press. A thing that sends messages needs more than others: its board gets a key with the
/// password, and one whose Wi-Fi is off is taken off. `wanted` is false once the window was
/// closed, and then nothing reaches the engine.
async fn press(line: &Arc<Line>, thing: &Option<(Things, String)>, mut asked: Value, tested: Value, wanted: &impl Fn() -> bool) -> Result<Value, String> {
    let mut gives = false;
    if let Some((things, id)) = thing {
        if !tested.is_null() {
            asked["tested"] = tested;
        // Whatever holds the password on the board is written anew then, and the key with it.
        } else if asked["act"] != "off" && asked["words"].get("password").is_some() {
            asked["thing"] = json!(things.thing_key(id).await?);
            gives = true;
        }
        if !wanted() {
            things.things.settle(id, false);
            return Err("Stopped.".into());
        }
    }
    let (asks, off) = (line.clone(), asked["act"] == "off");
    let said = tauri::async_runtime::spawn_blocking(move || asks.answer(asked, DO)).await.map_err(|_| "That didn’t work. Close this and try again.".to_string())?;
    // Without an answer nobody knows which key the board has. Then the new one counts, because
    // the old one is off the board before anything else is on it.
    let said = said?;
    if let Some((things, id)) = thing {
        if gives {
            things.things.settle(id, said["key"] == true);
        }
        if off && said.get("no").is_none() {
            if let Err(error) = things.thing_off(id) {
                let _ = writeln!(std::io::stderr(), "[things] {error}");
            }
        }
    }
    match said["no"].as_str() {
        Some(why) => Err(why.into()),
        None => Ok(said),
    }
}

#[tauri::command]
pub fn private_leave(window: WebviewWindow) -> Result<(), String> {
    own(&window)?;
    window.close().map_err(|e| e.to_string())
}

/// The window is gone, however it went. What the engine was at for it ends.
pub fn closed(app: &AppHandle) {
    let private = app.state::<Private>();
    if matches!(private.open.lock().unwrap().take(), Some(Open { by: By::People(_), .. })) {
        people::changed(app);
    }
    let doing = private.doing.lock().unwrap().take();
    if let Some(Doing::Engine(line, ticket)) = doing {
        // On its own, because this runs on the main thread.
        std::thread::spawn(move || line.ask(json!({ "what": "stop", "ticket": ticket }), LOOK));
    }
    use tauri::Emitter;
    let _ = app.emit_to("main", "private-closed", ());
}
