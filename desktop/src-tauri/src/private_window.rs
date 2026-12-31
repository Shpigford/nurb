//! nurb's modal for what only a person may say yes to and for words that nobody else may read.
//!
//! It looks like every other modal, and is a web view of its own: a borderless, see-through
//! window that belongs to nurb's and lies in its middle, as big as its card. nurb's page dims
//! itself behind it (`PrivateScrim.tsx`), so that nothing there can be clicked meanwhile.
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
use tauri::{AppHandle, Emitter, LogicalSize, Manager, PhysicalPosition, State, WebviewUrl, WebviewWindow, WebviewWindowBuilder};

use crate::parts_off::{self, Taking};
use crate::people::{self, Step};
use crate::phone::Things;
use crate::private_line::Line;

pub const LABEL: &str = "private";
/// To say what a press would do. The engine may have to look for a board first.
const LOOK: Duration = Duration::from_secs(20);
/// To do it. Putting a program on a board can wait for the person to press its button.
/// So can the files of a big project on a slow line.
const DO: Duration = Duration::from_secs(3 * 60 * 60);
const WIDE: f64 = 440.0;
/// Around the card, for its shadow. `private.css` has the same.
const ROOM: f64 = 16.0;
/// `private.css` and `PrivateScrim.tsx` have the same.
const FADE: Duration = Duration::from_millis(140);
/// A second click, or an Enter still held down, was meant for the page that opened this.
const SETTLE: Duration = Duration::from_millis(600);

#[derive(Default)]
pub struct Private {
    open: Mutex<Option<Open>>,
    /// What a press started, for somebody who doesn't want to wait.
    doing: Mutex<Option<Doing>>,
    /// How high its card would like to be, and how big nurb's text is.
    high: Mutex<f64>,
    /// Which modal this is, counted up with each, so that a press on one never closes the next.
    number: std::sync::atomic::AtomicU64,
    zoom: Mutex<Option<f64>>,
}

/// Whose screens these are, with what a press on this one is about.
pub enum By {
    Engine {
        line: Arc<Line>,
        ticket: Value,
        /// The thing it is about, when that sends messages to a phone.
        thing: Option<String>,
    },
    /// And the question that waits for a name, when there is one.
    People(Step, Option<Then>),
    /// Taking parts off somebody's list, or None on a screen with nothing to do any more.
    Parts(Option<Box<Taking>>),
}

/// A kind of question and what it is about.
pub type Then = (String, Value);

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
pub fn open_people(app: &AppHandle, shows: Value, step: Step, then: Option<Then>) -> Result<(), String> {
    let shows = with_working(shows, &then);
    put(app, By::People(step, then), shows)
}

/// After the last step the site gets the list, which can take a while.
fn with_working(mut shows: Value, then: &Option<Then>) -> Value {
    if then.is_some() {
        shows["working"] = json!({ "account": true, "title": "Getting it ready…", "before": [[["Nothing is public yet. The last question comes right after this.", false]]] });
    }
    shows
}

pub fn put(app: &AppHandle, by: By, shows: Value) -> Result<(), String> {
    if let Some(before) = app.get_webview_window(LABEL) {
        // What stands there may be about something else, or on its way.
        let _ = before.set_focus();
        return Err("Finish the other question first.".into());
    }
    let main = app.get_webview_window("main").ok_or("nurb has no window.")?;
    let private = app.state::<Private>();
    let title = titled(&shows).to_string();
    *private.open.lock().unwrap() = Some(Open { by, shows, seen: None });
    private.number.fetch_add(1, std::sync::atomic::Ordering::SeqCst);
    *private.high.lock().unwrap() = 320.0;
    // A test must not take the screen from the person who works on this computer.
    let testing = cfg!(debug_assertions) && std::env::var_os("NURB_TEST_HOOK_PORT").is_some();
    let modal = WebviewWindowBuilder::new(app, LABEL, WebviewUrl::App("private.html".into()))
        // Nobody sees it, and a screen reader says it.
        .title(title)
        .inner_size(WIDE + 2.0 * ROOM, 320.0 + 2.0 * ROOM)
        .decorations(false)
        .transparent(true)
        .shadow(false)
        .skip_taskbar(true)
        .resizable(false)
        .minimizable(false)
        .maximizable(false)
        .focused(!testing)
        // Nothing of it is kept, and it goes nowhere else.
        .incognito(true)
        .on_navigation(|url| url.path() == "/private.html")
        // Light or dark as the app is, which can differ from the system.
        .theme(main.theme().ok());
    // On Linux a view that keeps nothing never learns nurb's own address, because Tauri tells it only once to each store. So it has
    // a store there, apart from the page's. Its page writes nothing into it.
    #[cfg(target_os = "linux")]
    let modal = match app.path().app_cache_dir() {
        Ok(folder) => modal.incognito(false).data_directory(folder.join("private")),
        Err(_) => modal.incognito(false),
    };
    let built = modal.parent(&main).and_then(|window| window.build());
    match built {
        Ok(modal) => {
            as_a_modal(&modal);
            #[cfg(all(debug_assertions, target_os = "macos"))]
            if testing {
                unseen(&main);
                unseen(&modal);
            }
            let _ = modal.set_zoom(private.zoom.lock().unwrap().unwrap_or(1.0));
            place(app);
            behind(&private);
            Ok(())
        }
        Err(error) => {
            private.open.lock().unwrap().take();
            Err(error.to_string())
        }
    }
}

/// Has the engine begin with what can go on while the question is read, like a project's files.
/// What goes wrong there is said after the press, which tries it again.
fn behind(private: &Private) {
    if let Some(Open { by: By::Engine { line, ticket, .. }, .. }) = private.open.lock().unwrap().as_ref() {
        let (line, ticket) = (line.clone(), ticket.clone());
        std::thread::spawn(move || line.ask(json!({ "what": "behind", "ticket": ticket }), DO));
    }
}

fn titled(shows: &Value) -> &str {
    shows["title"].as_str().unwrap_or("nurb")
}

/// In the middle of nurb's window and never higher than that. Called whenever nurb's window moves or changes.
pub fn place(app: &AppHandle) {
    let (Some(main), Some(modal)) = (app.get_webview_window("main"), app.get_webview_window(LABEL)) else { return };
    let (Ok(at), Ok(room), Ok(scale)) = (main.inner_position(), main.inner_size(), main.scale_factor()) else { return };
    let private = app.state::<Private>();
    let zoom = private.zoom.lock().unwrap().unwrap_or(1.0);
    let most = f64::from(room.height) / scale;
    let size = LogicalSize::new(WIDE * zoom + 2.0 * ROOM, (*private.high.lock().unwrap() * zoom + 2.0 * ROOM).min(most));
    let _ = modal.set_size(size);
    // GTK gives a window that nobody can resize the size it asks for, and hears of no other.
    #[cfg(target_os = "linux")]
    {
        let window = modal.clone();
        let _ = modal.run_on_main_thread(move || {
            use gtk::prelude::WidgetExt;
            if let Ok(window) = window.gtk_window() {
                window.set_size_request(size.width as i32, size.height as i32);
            }
        });
    }
    let size = size.to_physical::<i32>(scale);
    let _ = modal.set_position(PhysicalPosition::new(at.x + (room.width as i32 - size.width) / 2, at.y + (room.height as i32 - size.height) / 2));
}

/// nurb's window was clicked or came to the front: what is typed belongs to the modal.
pub fn front(app: &AppHandle) {
    if let Some(modal) = app.get_webview_window(LABEL) {
        let _ = modal.set_focus();
    }
}

/// Closes it at once, with nurb's window.
pub fn shut(app: &AppHandle) {
    if let Some(modal) = app.get_webview_window(LABEL) {
        let _ = modal.close();
    }
}

/// Fades it out together with the page's dimming, and closes it.
pub fn leave(app: &AppHandle) {
    let Some(modal) = app.get_webview_window(LABEL) else { return };
    let _ = modal.eval("document.documentElement.classList.add('goes')");
    let _ = app.emit_to("main", "private-leaving", ());
    tauri::async_runtime::spawn(async move {
        tokio::time::sleep(FADE).await;
        let _ = modal.close();
    });
}

/// How big the person has set nurb's text.
#[tauri::command]
pub fn private_zoom(app: AppHandle, private: State<Private>, zoom: f64) {
    let zoom = zoom.clamp(0.5, 2.0);
    *private.zoom.lock().unwrap() = Some(zoom);
    if let Some(modal) = app.get_webview_window(LABEL) {
        let _ = modal.set_zoom(zoom);
    }
    place(&app);
}

/// Has a web view go on drawing while other windows cover it, for tests on a computer somebody works on.
#[cfg(all(debug_assertions, target_os = "macos"))]
pub fn unseen(window: &WebviewWindow) {
    let _ = window.with_webview(|view| unsafe {
        let view: &objc2::runtime::AnyObject = &*view.inner().cast();
        let has: bool = objc2::msg_send![view, respondsToSelector: objc2::sel!(_setWindowOcclusionDetectionEnabled:)];
        if has {
            let _: () = objc2::msg_send![view, _setWindowOcclusionDetectionEnabled: false];
        }
    });
}

/// What a system has to be told so that this is no window of its own to anybody.
fn as_a_modal(modal: &WebviewWindow) {
    #[cfg(target_os = "macos")]
    {
        let window = modal.clone();
        let _ = modal.run_on_main_thread(move || {
            use objc2::runtime::{AnyClass, AnyObject, Bool, Sel};
            use objc2::{msg_send, sel};
            /// nurb's own window stays the main one, with its three buttons in color, and what belongs to it never is.
            unsafe extern "C-unwind" fn alone(window: &AnyObject, _: Sel) -> Bool {
                let parent: *const AnyObject = unsafe { msg_send![window, parentWindow] };
                Bool::new(parent.is_null())
            }
            let Ok(ns) = window.ns_window() else { return };
            // It is alive as long as `window` is, and this is the main thread.
            unsafe {
                let ns: &AnyObject = &*ns.cast();
                if let Some(kind) = AnyClass::get(c"TaoWindow") {
                    let alone: unsafe extern "C-unwind" fn(&AnyObject, Sel) -> Bool = alone;
                    objc2::ffi::class_replaceMethod(std::ptr::from_ref(kind).cast_mut(), sel!(canBecomeMainWindow), std::mem::transmute::<_, objc2::runtime::Imp>(alone), c"B@:".as_ptr());
                }
                // Beside a full-screen window, and not in the row of windows that a key goes through.
                const AUXILIARY: usize = 1 << 8;
                const NO_CYCLE: usize = 1 << 6;
                let behaves: usize = msg_send![ns, collectionBehavior];
                let _: () = msg_send![ns, setCollectionBehavior: behaves | AUXILIARY | NO_CYCLE];
                let _: () = msg_send![ns, setExcludedFromWindowsMenu: true];
                let _: () = msg_send![ns, setMovable: false];
                let dialog = objc2_foundation::NSString::from_str("AXDialog");
                let _: () = msg_send![ns, setAccessibilitySubrole: &*dialog];
                let _: () = msg_send![ns, setAccessibilityModal: true];
            }
        });
    }
    #[cfg(windows)]
    if let Ok(hwnd) = modal.hwnd() {
        use windows_sys::Win32::UI::WindowsAndMessaging::{GetWindowLongPtrW, SetWindowLongPtrW, GWL_EXSTYLE, WS_EX_APPWINDOW, WS_EX_TOOLWINDOW};
        // Alt+Tab leaves out a tool window.
        unsafe {
            let is = GetWindowLongPtrW(hwnd.0 as _, GWL_EXSTYLE);
            SetWindowLongPtrW(hwnd.0 as _, GWL_EXSTYLE, (is | WS_EX_TOOLWINDOW as isize) & !(WS_EX_APPWINDOW as isize));
        }
    }
    #[cfg(target_os = "linux")]
    {
        let window = modal.clone();
        let _ = modal.run_on_main_thread(move || {
            use gtk::prelude::GtkWindowExt;
            if let Ok(window) = window.gtk_window() {
                // Its place is the desktop's to choose, and that puts a dialog in the middle of the window it belongs to.
                window.set_type_hint(gtk::gdk::WindowTypeHint::Dialog);
                window.set_modal(true);
            }
        });
    }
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
pub fn private_high(window: WebviewWindow, private: State<Private>, high: f64) -> Result<(), String> {
    own(&window)?;
    *private.high.lock().unwrap() = high.clamp(120.0, 2000.0);
    place(window.app_handle());
    // It has something to show now, so the page dims as it fades in. The page takes this once.
    let _ = window.app_handle().emit_to("main", "private-opened", ());
    Ok(())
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
        // They want to see all of it before they answer. The question ends, and the page opens its screen for it.
        if act == "look" {
            drop(held);
            let _ = window.app_handle().emit_to("main", "look-first", ());
            leave(window.app_handle());
            return Ok(json!({ "shows": null }));
        }
        held.take().expect("looked at above").by
    };
    *private.doing.lock().unwrap() = Some(match &by {
        By::Engine { line, ticket, .. } => Doing::Engine(line.clone(), ticket.clone()),
        // What it sends off is all or nothing there, so closing the modal stops nothing.
        By::People(..) | By::Parts(_) => Doing::People,
    });
    let app = window.app_handle();
    let number = || private.number.load(std::sync::atomic::Ordering::SeqCst);
    let mine = number();
    let wanted = || private.doing.lock().unwrap().is_some();
    let said = match by {
        By::Engine { line, ticket, thing } => {
            let things = thing.clone().and_then(|id| Some((crate::phone::things(app)?, id)));
            pressed(&line, things, json!({ "what": "do", "ticket": ticket, "act": act, "words": words }), wanted).await.map(|said| {
                said.get("shows").map(|shows| (shows.clone(), By::Engine { line, ticket: said["ticket"].clone(), thing }))
            })
        }
        By::People(step, then) => match app.state::<people::Door>().open() {
            Ok(people) => match (people.press(step, &act, &words, wanted).await, then) {
                (Ok(Some((shows, step))), then) => Ok(Some((with_working(shows, &then), By::People(step, then)))),
                (Ok(None), Some((kind, who))) if kind == "follow" => people::followed(app, &people, &who, true).await.map(|()| None),
                // They have a name now, so here is what they came for.
                (Ok(None), Some((kind, mut about))) => {
                    about["new"] = json!(true);
                    let app = app.clone();
                    tauri::async_runtime::spawn_blocking(move || people::question(&app, &kind, about))
                        .await
                        .map_err(|_| "That didn’t work. Close this and try again.".to_string())
                        .and_then(|said| said.map(Some).map_err(|why| why["says"].as_str().unwrap_or_default().to_string()))
                }
                (Ok(None), None) => Ok(None),
                (Err(why), _) => Err(why),
            },
            Err(why) => Err(why),
        },
        By::Parts(taking) => parts_off::press(app, taking.map(|taking| *taking), &act, &words).await.map(|next| next.map(|(shows, taking)| (shows, By::Parts(taking.map(Box::new))))),
    };
    if number() != mine {
        return Ok(json!({ "shows": null })); // closed meanwhile, and another one stands there
    }
    let stopped = private.doing.lock().unwrap().take().is_none();
    let Some((shows, by)) = said?.filter(|_| !stopped) else {
        leave(app);
        people::changed(app);
        return Ok(json!({ "shows": null }));
    };
    let _ = window.set_title(titled(&shows));
    // Its first moment: the person has been looking at this window all along.
    *private.open.lock().unwrap() = Some(Open { by, shows: shows.clone(), seen: Some(Instant::now()) });
    behind(&private);
    Ok(json!({ "shows": shows }))
}

/// How far a project's files are, once somebody said yes to it.
#[tauri::command]
pub fn private_far(window: WebviewWindow) -> Result<Value, String> {
    own(&window)?;
    Ok(window.state::<people::Door>().open()?.far())
}

/// What is known of a name while somebody types it. Null when there is nothing to say.
#[tauri::command]
pub async fn private_check(window: WebviewWindow, private: State<'_, Private>, name: String, shown: String) -> Result<Value, String> {
    own(&window)?;
    if !matches!(private.open.lock().unwrap().as_ref(), Some(Open { by: By::People(Step::Name { .. }, _), .. })) {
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
        Some(Open { by: By::People(step, _), .. }) => people.link(step, &which),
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
    leave(window.app_handle());
    Ok(())
}

/// The window is gone, however it went. What the engine was at for it ends, also behind a
/// question that nobody answered.
pub fn closed(app: &AppHandle) {
    let private = app.state::<Private>();
    let open = private.open.lock().unwrap().take();
    people::changed(app);
    let doing = private.doing.lock().unwrap().take();
    let ends = match (doing, open) {
        (Some(Doing::Engine(line, ticket)), _) | (None, Some(Open { by: By::Engine { line, ticket, .. }, .. })) => Some((line, ticket)),
        _ => None,
    };
    if let Ok(people) = app.state::<people::Door>().open() {
        people.closed.notify_waiters();
    }
    if let Some((line, ticket)) = ends {
        // On its own, because this runs on the main thread.
        std::thread::spawn(move || line.ask(json!({ "what": "stop", "ticket": ticket }), LOOK));
    }
    let _ = app.emit_to("main", "private-closed", ());
}
