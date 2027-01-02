// A launcher can close its log pipe while the app is still running.
// eprintln! would panic and take the calling thread down with it.
macro_rules! diagnostic {
    ($($arg:tt)*) => {{
        use std::io::Write as _;
        let _ = writeln!(std::io::stderr(), $($arg)*);
    }};
}

mod acp;
mod agents;
mod background;
mod claude;
mod clipboard;
mod crash;
pub mod dialogs;
mod downloads;
mod dictation;
#[cfg(windows)]
mod credentials;
#[cfg(target_os = "linux")]
#[path = "credentials_linux.rs"]
mod credentials;
mod engine_files;
mod env;
#[cfg(any(windows, test))]
mod engine_shutdown;
#[cfg(any(windows, target_os = "linux"))]
mod images;
mod kept;
#[cfg(target_os = "linux")]
mod linux;
mod login;
mod naming;
mod on_hand;
mod export_settings;
mod texts;
mod hardware;
mod gemini;
mod own_model;
mod parts_off;
#[cfg(debug_assertions)]
mod page_folder;
mod people;
mod phone;
mod prefs;
mod private_line;
mod private_window;
mod process;
mod provision;
mod sessions;
mod share_menu;
mod spacemouse;
mod supervisor;
mod turns;
mod v1;
mod window_place;

use std::path::PathBuf;

use supervisor::{ServeInfo, Supervisor};
use tauri::{AppHandle, Manager, RunEvent, State};

pub use process::{clean_environment, managed_child};

/// Whether this is the Intel build on a Mac with an Apple chip, which macOS translates as it runs.
pub(crate) fn translated() -> bool {
    #[cfg(all(target_os = "macos", target_arch = "x86_64"))]
    {
        let (mut yes, mut size) = (0i32, std::mem::size_of::<i32>());
        // An Intel Mac doesn't know this name, and answers with an error.
        let failed = unsafe {
            libc::sysctlbyname(c"sysctl.proc_translated".as_ptr(), (&raw mut yes).cast(), &mut size, std::ptr::null_mut(), 0)
        };
        return failed == 0 && yes == 1;
    }
    #[cfg(not(all(target_os = "macos", target_arch = "x86_64")))]
    false
}

fn videos_need_the_deb() -> bool {
    #[cfg(target_os = "linux")]
    return linux::videos_need_the_deb();
    #[cfg(not(target_os = "linux"))]
    false
}

#[tauri::command]
fn platform_info() -> serde_json::Value {
    serde_json::json!({
        "os": std::env::consts::OS,
        "agentSandbox": if cfg!(target_os = "macos") { "seatbelt" } else { "none" },
        "workerSandbox": if cfg!(target_os = "macos") { "seatbelt" } else { "none" },
        // On Linux only the AppImage can replace itself; a .deb is updated by
        // downloading the next one.
        "selfUpdates": !cfg!(target_os = "linux") || std::env::var_os("APPIMAGE").is_some(),
        // An AppImage can't use video plugins that are newer than its own web view.
        "videosNeedDeb": videos_need_the_deb(),
        // An Intel nurb asks for the next Intel nurb by itself. On an Apple chip that would
        // go on until macOS no longer runs either, so there it asks for the other one.
        "updateTarget": translated().then_some("darwin-aarch64"),
    })
}

/// The app data directory, after the debug-only override. Commands that own
/// a directory on disk read it from here rather than resolving it again.
pub(crate) struct AppData(pub(crate) PathBuf);

/// Links (`nurb://open/<id>`, `nurb://starter/<name>`, `nurb://ask`) handed to the app, until the page takes them.
/// A link that launches the app arrives before the page or the engine is up, so it
/// waits here rather than riding an event nobody is listening for yet.
#[derive(Default)]
struct OpenedLinks(std::sync::Mutex<Vec<String>>);

#[cfg(target_os = "linux")]
#[derive(Default)]
struct RelaunchAppImage(std::sync::atomic::AtomicBool);

#[tauri::command]
fn take_open_links(links: State<OpenedLinks>) -> Vec<String> {
    std::mem::take(&mut *links.0.lock().unwrap())
}

fn opened_links(app: &AppHandle, links: Vec<String>) {
    use tauri::Emitter;
    let links: Vec<String> = links.into_iter().filter(|link| link.starts_with("nurb://")).collect();
    if links.is_empty() {
        return;
    }
    app.state::<OpenedLinks>().0.lock().unwrap().extend(links);
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
    }
    background::show(app);
    let _ = app.emit("open-links", ());
}

/// The serve every project in this window talks to. Blocking, because a cold
/// start pays for the OCCT import before it answers.
#[tauri::command]
async fn serve_info(app: AppHandle, asked: bool) -> Result<ServeInfo, EngineFailure> {
    tauri::async_runtime::spawn_blocking(move || {
        let supervisor = app.state::<Supervisor>();
        let serve = if asked { supervisor.ensure_asked() } else { supervisor.ensure() };
        let serve = serve.map_err(|message| EngineFailure { message, file: supervisor.file_fault() })?;
        // Before the page can open a chat. Another computer's engine has its own app to do this.
        if !serve.remote {
            match supervisor::ask(serve.port, "/api/old-conversations") {
                Ok(old) => app.state::<sessions::SessionStore>().repair(old),
                Err(error) => diagnostic!("[sessions] old conversations: {error}"),
            }
        }
        Ok(serve)
    })
    .await
    .map_err(|e| EngineFailure { message: e.to_string(), file: None })?
}

/// Why the engine or its setup failed, and whether one of nurb's own files is the reason.
#[derive(serde::Serialize)]
struct EngineFailure {
    message: String,
    file: Option<engine_files::FileFault>,
}

/// The tail of the serve's own log, for the screen that says the engine did
/// not start. Bounded so a runaway log cannot flood the page.
#[tauri::command]
fn serve_log(app: AppHandle) -> String {
    let text = std::fs::read_to_string(app.state::<Supervisor>().home().join("serve.log"))
        .unwrap_or_default();
    log_tail(&text, 4000).to_string()
}

fn log_tail(text: &str, keep: usize) -> &str {
    if text.len() <= keep {
        return text;
    }

    let mut cut = text.len() - keep;
    while !text.is_char_boundary(cut) {
        cut += 1;
    }
    let start = text[cut..].find('\n').map(|i| cut + i + 1).unwrap_or(cut);
    &text[start..]
}

/// A working directory for one project's chat agents. They have no nurb tools
/// yet, so they need somewhere of their own to run.
#[tauri::command]
fn project_dir(app: AppHandle, project_id: String) -> Result<String, String> {
    Ok(project_path(&app, &project_id)?.to_string_lossy().into_owned())
}

#[tauri::command]
fn library_chat(app: AppHandle) -> Result<(String, &'static str), String> {
    Ok((project_dir(app, turns::LIBRARY.into())?, turns::library_origin()))
}

pub(crate) fn project_path(app: &AppHandle, project_id: &str) -> Result<PathBuf, String> {
    // The id becomes a path segment, so anything that could climb out of the
    // projects folder is refused rather than sanitized.
    if project_id.is_empty()
        || !project_id
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
    {
        return Err("project ids are letters, digits, dashes and underscores".into());
    }
    let key = phone::chat_key(app, project_id);
    let mut dir = app.state::<AppData>().0.join("projects").join(&key);
    if key != project_id {
        // The agent reads its conversation scope from the last path component.
        dir.push(project_id);
    }
    std::fs::create_dir_all(&dir).map_err(|e| format!("could not create {}: {e}", dir.display()))?;
    Ok(dir)
}

/// The folders nurb 0.x listed, handed over once for the page to import.
#[tauri::command]
fn take_v1_folders(data: State<AppData>) -> Vec<String> {
    v1::take_folders(&data.0)
}

/// A pasted image has no path for the attachment list, so it lands in a
/// temporary file first. Each paste gets its own directory so the friendly
/// filename never collides across pastes.
/// A debug build's page reports probe results and console errors here, since a
/// WKWebView has no console a test can read.
#[cfg(debug_assertions)]
#[tauri::command]
fn debug_log(text: String) {
    diagnostic!("[page] {text}");
}

#[tauri::command]
fn save_pasted_image(request: tauri::ipc::Request) -> Result<String, String> {
    let tauri::ipc::InvokeBody::Raw(bytes) = request.body() else {
        return Err("expected raw image bytes".into());
    };
    let mime = request.headers().get("mime").and_then(|m| m.to_str().ok());
    Ok(write_pasted_image(mime, bytes)?
        .to_string_lossy()
        .into_owned())
}

pub(crate) const PASTED_IMAGE: &str = "pasted-image";

pub(crate) fn write_pasted_image(mime: Option<&str>, bytes: &[u8]) -> Result<PathBuf, String> {
    // Keep the real type: the attachment path converts or links by extension,
    // and renaming TIFF or HEIC bytes to PNG makes an invalid embedded image.
    let extension = match mime {
        Some("image/png") => "png",
        Some("image/jpeg") => "jpg",
        Some("image/gif") => "gif",
        Some("image/webp") => "webp",
        Some("image/tiff") => "tiff",
        Some("image/bmp") => "bmp",
        Some("image/avif") => "avif",
        Some("image/heic") => "heic",
        Some("image/heif") => "heif",
        Some("image/svg+xml") => "svg",
        Some("image/x-icon") | Some("image/vnd.microsoft.icon") => "ico",
        Some(other) => return Err(format!("cannot paste {other} images")),
        None => return Err("pasted image has no type".into()),
    };
    let dir = std::env::temp_dir().join(format!(
        "nurb-paste-{}-{}",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap_or_default()
            .as_nanos()
    ));
    std::fs::create_dir_all(&dir).map_err(|e| format!("could not save pasted image: {e}"))?;
    let path = dir.join(format!("{PASTED_IMAGE}.{extension}"));
    std::fs::write(&path, bytes).map_err(|e| format!("could not save pasted image: {e}"))?;
    Ok(path)
}

/// Dev-build test hook: this machine's UI automation cannot type into a
/// WKWebView (AX rejects value writes on its text areas), so debug builds
/// accept composer text on a loopback socket and forward it to the webview.
/// Never compiled into release builds.
#[cfg(debug_assertions)]
fn test_hook(app: AppHandle) {
    use std::io::Read;
    std::thread::spawn(move || {
        // NURB_TEST_HOOK_PORT lets a second debug app, from another worktree, take
        // its own port instead of silently losing 7399 to the first.
        let port = std::env::var("NURB_TEST_HOOK_PORT").ok().and_then(|p| p.parse().ok()).unwrap_or(7399u16);
        let Ok(listener) = std::net::TcpListener::bind(("127.0.0.1", port)) else {
            diagnostic!("test hook: 127.0.0.1:{port} is taken, so this app has no hook; set NURB_TEST_HOOK_PORT");
            return;
        };
        for stream in listener.incoming().flatten() {
            let mut text = String::new();
            let mut stream = stream;
            if stream.read_to_string(&mut text).is_ok() && !text.is_empty() {
                use tauri::Emitter;
                // `nc` sends the line's newline; a name stored with it is not a
                // part name and every checkout of that project refuses it.
                let text = text.trim_end_matches(['\n', '\r']).to_string();
                // "create:<name>" drives project creation, "open:<name>"
                // switches to a listed project, "send:" submits the visible
                // composer; anything else is composer text. AX presses
                // buttons only while the webview is frontmost and cannot
                // reach WKWebView text fields or list rows, hence all four.
                let _ = if let Some(name) = text.strip_prefix("create:") {
                    app.emit("test-create", name.to_string())
                } else if let Some(name) = text.strip_prefix("open:") {
                    app.emit("test-open", name.to_string())
                } else if let Some(path) = text.strip_prefix("import:") {
                    app.emit("test-import", path.to_string())
                } else if let Some(link) = text.strip_prefix("link:") {
                    // The path a click on "Open in nurb" takes, minus LaunchServices.
                    opened_links(&app, vec![link.to_string()]);
                    Ok(())
                } else if let Some(name) = text.strip_prefix("part:") {
                    app.emit("test-part", name.to_string())
                } else if let Some((label, js)) = text.strip_prefix("eval:").map(|js| ("main", js)).or_else(|| Some((private_window::LABEL, text.strip_prefix("eval-private:")?))) {
                    // Evaluated by the webview itself, so it answers even when the
                    // page's own script never ran; the result comes back through
                    // `debug_log`.
                    use tauri::Manager;
                    let wrapped = format!(
                        // A probe that returns nothing still has to answer with
                        // a string: `undefined` makes the invoke reject, and the
                        // rejection lands in the very error log this reports to.
                        "(async () => {{ let text; try {{ const v = await ({js}); text = typeof v === 'string' ? v : JSON.stringify(v) ?? String(v); }} catch (e) {{ text = 'error: ' + String(e); }} window.__TAURI_INTERNALS__.invoke('debug_log', {{ text }}).catch(() => {{}}); }})()"
                    );
                    match app.get_webview_window(label) {
                        Some(window) => window.eval(&wrapped).map_err(Into::into),
                        None => Ok(()),
                    }
                } else if let Some(size) = text.strip_prefix("size:") {
                    // "size:1440x900" sets the window's logical size, for screenshots
                    // at the site's frame without touching the saved window state.
                    use tauri::Manager;
                    match (size.split_once('x'), app.get_webview_window("main")) {
                        (Some((w, h)), Some(window)) => match (w.parse::<f64>(), h.parse::<f64>()) {
                            (Ok(w), Ok(h)) => window.set_size(tauri::LogicalSize::new(w, h)).map_err(Into::into),
                            _ => Ok(()),
                        },
                        _ => Ok(()),
                    }
                } else if let Some(assignment) = text.strip_prefix("param:") {
                    // "param:<name>=<value>" sets a choice in the card beside the part, or a
                    // motion's slide, through the control's own events.
                    app.emit("test-param", assignment.to_string())
                } else if let Some(asked) = text.strip_prefix("private:") {
                    // "private:<kind>=<json>" opens the app's own window as a press on the page will.
                    let (kind, about) = asked.split_once('=').unwrap_or((asked, "null"));
                    let opened = private_window::open(&app, kind, serde_json::from_str(about).unwrap_or_default());
                    diagnostic!("[private] {opened:?}");
                    Ok(())
                } else if text == "sign-in:" {
                    // Opens the first screen of signing in, as the button in Settings does.
                    let app = app.clone();
                    tauri::async_runtime::spawn(async move {
                        let opened = people::people_sign_in(app.clone(), app.state(), Some(true)).await;
                        diagnostic!("[people] {opened:?}");
                    });
                    Ok(())
                } else if text == "close:" {
                    // The window's own close button, which nothing else can press unseen.
                    app.get_webview_window("main").map_or(Ok(()), |window| window.close())
                } else if text == "show:" {
                    background::show(&app);
                    Ok(())
                } else if let Some(front) = text.strip_prefix("front:") {
                    // "front:true" has a SpaceMouse heard as if this window were in front.
                    spacemouse::front(&app, front == "true");
                    Ok(())
                } else if let Some(asked) = text.strip_prefix("thing:") {
                    phone::thing(&app, asked);
                    Ok(())
                } else if text == "send:" {
                    app.emit("test-send", ())
                } else {
                    app.emit("test-type", text)
                };
            }
        }
    });
}

/// macOS ships an empty Help submenu, and a chromeless window has nowhere else to
/// put a link. The two Help items are the only place in the app that reaches the
/// outside world, alongside the same pair in the about box. "Check for Updates…"
/// sits under About where every Mac app keeps it; the webview owns the update
/// state, so the click is forwarded there as an event.
///
/// The app's keyboard shortcuts live here too, as menu items, so the menu bar is
/// where a person finds them. Each one is forwarded to the webview, which owns
/// the screens, as `menu:<action>`.
#[cfg_attr(not(target_os = "macos"), allow(dead_code))]
fn install_menu(app: &AppHandle) -> tauri::Result<()> {
    use tauri::menu::{Menu, MenuItem, MenuItemKind, PredefinedMenuItem, Submenu, HELP_SUBMENU_ID};
    let menu = Menu::default(app)?;
    let item = |id: &str, text: &str, key: &str| MenuItem::with_id(app, id, text, true, Some(key));
    let submenus: Vec<_> = menu.items()?.iter().filter_map(|i| i.as_submenu().cloned()).collect();
    let named = |name: &str| submenus.iter().find(|s| s.text().is_ok_and(|t| t == name)).cloned();
    // ⌘W closes the tab, the way it does in a browser, so the stock Close Window
    // items give up the key; the window keeps ⌘⇧W.
    for submenu in &submenus {
        for entry in submenu.items()? {
            if let MenuItemKind::Predefined(predefined) = &entry {
                if predefined.text().is_ok_and(|t| t == "Close Window") {
                    submenu.remove(predefined)?;
                }
            }
        }
    }
    if let Some(appmenu) = submenus.first() {
        #[cfg(target_os = "macos")]
        appmenu.insert_items(
            &[
                &MenuItem::with_id(app, "app:check-updates", "Check for Updates…", true, None::<&str>)?,
                &PredefinedMenuItem::separator(app)?,
                &item("shortcut:settings", "Settings…", "CmdOrCtrl+,")?,
            ],
            1,
        )?;
        // ⌘Q while a phone is paired puts nurb away like closing the window does, since
        // quitting is how most people leave a Mac app and the phone would lose it. The Dock,
        // a logout and the menu bar item still quit.
        #[cfg(target_os = "macos")]
        for (at, entry) in appmenu.items()?.into_iter().enumerate() {
            if let MenuItemKind::Predefined(quit) = &entry {
                if quit.text().is_ok_and(|t| t.starts_with("Quit")) {
                    let text = quit.text()?;
                    appmenu.remove(quit)?;
                    appmenu.insert(&item("app:quit", &text, "CmdOrCtrl+Q")?, at)?;
                }
            }
        }
        #[cfg(not(target_os = "macos"))]
        appmenu.append_items(&[
            &PredefinedMenuItem::separator(app)?,
            &item("shortcut:settings", "Settings…", "CmdOrCtrl+,")?,
        ])?;
    }
    if let Some(file) = named("File") {
        file.insert_items(
            &[
                &item("shortcut:new-part", "New Part", "CmdOrCtrl+N")?,
                &item("shortcut:import-folder", "Import Folder…", "CmdOrCtrl+O")?,
                &PredefinedMenuItem::separator(app)?,
                &item("shortcut:close-tab", "Close Tab", "CmdOrCtrl+W")?,
                &item("app:close-window", "Close Window", "CmdOrCtrl+Shift+W")?,
                &PredefinedMenuItem::separator(app)?,
            ],
            0,
        )?;
    }
    if let Some(edit) = named("Edit") {
        edit.append_items(&[
            &PredefinedMenuItem::separator(app)?,
            &item("shortcut:find", "Find Parts", "CmdOrCtrl+F")?,
        ])?;
    }
    let view = match named("View") {
        Some(view) => view,
        None => {
            // Tauri's Windows default menu has no View submenu. Creating it
            // also registers the navigation accelerators on this platform.
            let view = Submenu::new(app, "View", true)?;
            let before_help = menu.items()?.iter().position(|entry| entry.id().as_ref() == HELP_SUBMENU_ID)
                .unwrap_or(submenus.len());
            menu.insert(&view, before_help)?;
            view
        }
    };
    view.insert_items(
        &[
            &item("shortcut:library", "Back to Library", "CmdOrCtrl+[")?,
            &item("shortcut:previous-tab", "Show Previous Tab", "CmdOrCtrl+Shift+[")?,
            &item("shortcut:next-tab", "Show Next Tab", "CmdOrCtrl+Shift+]")?,
        ],
        0,
    )?;
    view.insert_items(
        &[
            &PredefinedMenuItem::separator(app)?,
            &item("shortcut:text-bigger", "Make Text Bigger", "CmdOrCtrl+=")?,
            &item("shortcut:text-smaller", "Make Text Smaller", "CmdOrCtrl+-")?,
            &item("shortcut:text-reset", "Default Text Size", "CmdOrCtrl+0")?,
        ],
        3,
    )?;
    if view.items()?.len() > 7 {
        view.insert(&PredefinedMenuItem::separator(app)?, 7)?;
    }
    if let Some(help) = menu.get(HELP_SUBMENU_ID).and_then(|i| i.as_submenu().cloned()) {
        help.append_items(&[
            &MenuItem::with_id(app, "help:github", "nurb on GitHub", true, None::<&str>)?,
            &MenuItem::with_id(app, "help:issue", "Report an Issue", true, None::<&str>)?,
        ])?;
    }
    app.set_menu(menu)?;
    app.on_menu_event(|app, event| {
        use tauri::Emitter;
        use tauri_plugin_opener::OpenerExt;
        let id = event.id().as_ref();
        if let Some(action) = id.strip_prefix("shortcut:") {
            // Behind a modal nothing happens, and the key that closes a tab closes the modal.
            if !action.starts_with("text-") && app.get_webview_window(private_window::LABEL).is_some() {
                if action == "close-tab" {
                    private_window::leave(app);
                }
                return;
            }
            let _ = app.emit(&format!("menu:{action}"), ());
            return;
        }
        let url = match id {
            "app:check-updates" => {
                let _ = app.emit("menu:check-updates", ());
                return;
            }
            "app:quit" => {
                match app.get_webview_window("main") {
                    Some(window) if phone::paired(app) => {
                        let _ = window.close();
                    }
                    _ => app.exit(0),
                }
                return;
            }
            "app:close-window" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.close();
                }
                return;
            }
            "help:github" => "https://github.com/Shpigford/nurb",
            "help:issue" => "https://github.com/Shpigford/nurb/issues/new/choose",
            _ => return,
        };
        let _ = app.opener().open_url(url, None::<&str>);
    });
    Ok(())
}

/// Windows 11 opens snap layouts when the pointer rests on a native maximize button.
/// The app draws its own, so it asks for them the keyboard's way, Win+Z.
#[tauri::command]
fn show_snap_layouts() {
    #[cfg(windows)]
    press_with_windows_key(b'Z');
}

/// Win plus a letter, as though typed: Win+Z for snap layouts, Win+H for dictation.
#[cfg(windows)]
fn press_with_windows_key(letter: u8) {
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{
        SendInput, INPUT, INPUT_0, INPUT_KEYBOARD, KEYBDINPUT, KEYEVENTF_KEYUP, VK_LWIN,
    };
    let key = |vk: u16, flags: u32| INPUT {
        r#type: INPUT_KEYBOARD,
        Anonymous: INPUT_0 {
            ki: KEYBDINPUT { wVk: vk, wScan: 0, dwFlags: flags, time: 0, dwExtraInfo: 0 },
        },
    };
    let letter = letter as u16;
    let mut inputs = [key(VK_LWIN, 0), key(letter, 0), key(letter, KEYEVENTF_KEYUP), key(VK_LWIN, KEYEVENTF_KEYUP)];
    unsafe { SendInput(inputs.len() as u32, inputs.as_mut_ptr(), std::mem::size_of::<INPUT>() as i32) };
}

/// The page's storage lies under the identifier, wherever the data home is. A debug build
/// with the installed app's would write over the tabs and the last project of whoever runs it.
#[cfg(debug_assertions)]
fn own_identity(identifier: &str) -> Result<(), String> {
    const INSTALLED: &str = "dev.nurb.desktop";
    if identifier != INSTALLED {
        return Ok(());
    }
    Err("This debug build has the identifier of the installed nurb and would write over its open tabs. Build it with \"npm run tauri -- build --debug\" or \"npm run tauri dev\" in desktop/, which gives it one of its own.".into())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    #[cfg_attr(not(debug_assertions), allow(unused_mut))]
    let mut context = tauri::generate_context!();
    #[cfg(debug_assertions)]
    {
        if let Err(why) = own_identity(&context.config().identifier) {
            eprintln!("{why}");
            std::process::exit(1);
        }
        page_folder::serve(&mut context);
    }
    // Before any thread starts, so no reader races the change.
    #[cfg(target_os = "linux")]
    {
        linux::use_system_look();
        linux::use_system_videos();
    }
    let builder = tauri::Builder::default();
    // Windows and Linux hand a custom URL to a new process. Forward it to the window
    // that already owns the library, including when it is hidden in the tray.
    #[cfg(not(target_os = "macos"))]
    let builder = builder
        .plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| background::show(app)))
        .plugin(tauri_plugin_deep_link::init());
    #[cfg(target_os = "linux")]
    let builder = builder.manage(RelaunchAppImage::default());
    builder
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_fs::init())
        .manage(acp::Chats::new())
        .manage(acp::Described::default())
        .manage(claude::Drivers::new())
        .manage(agents::Logins::new())
        .manage(provision::Provisioner::new())
        .manage(OpenedLinks::default())
        .setup(|app| {
            #[cfg(target_os = "linux")]
            linux::window_buttons_without_settings();
            // The login shell can take a second; ask it before the rail's
            // first agent check needs the answer.
            std::thread::spawn(|| {
                env::user_path();
            });
            let dir = app.path().app_data_dir()?;
            // Debug-only override so tests can point the whole app (sessions,
            // projects, provisioned env, the serve's home) at a scratch
            // directory while HOME stays real. Never compiled into release
            // builds.
            #[cfg(debug_assertions)]
            let dir = std::env::var_os("NURB_DESKTOP_DATA")
                .map(PathBuf::from)
                .unwrap_or(dir);
            std::fs::create_dir_all(&dir)?;
            if let Some(window) = app.get_webview_window("main") {
                window_place::restore(&window, &dir);
            }
            app.manage(crash::init(&dir, &app.package_info().version.to_string()));
            let launcher = env::Launcher::resolve(dir.clone());
            app.manage(Supervisor::new(
                launcher.clone(),
                dir.clone(),
                app.package_info().version.to_string(),
            ));
            app.manage(launcher);
            app.manage(private_window::Private::default());
            app.manage(people::Door::at(&dir, &app.package_info().version.to_string()));
            on_hand::begin(app.handle(), &dir);
            app.manage(sessions::SessionStore::load(&dir));
            app.manage(prefs::PrefStore::load(&dir));
            app.manage(AppData(dir.clone()));
            app.manage(turns::Turns::new(std::sync::Arc::new(turns::AppHost(app.handle().clone()))));
            // Two crates bring rustls a crypto provider each, and with two to pick from it
            // panics on the first connection unless the app has chosen.
            let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
            phone::start_remote(app.handle(), &dir)?;
            provision::start_engine_early(app.handle());
            app.manage(background::Background::default());
            phone::start(app.handle(), &dir);
            spacemouse::start(app.handle());
            // Windows draws its own title bar with no menu bar in it, and on Linux a GTK
            // menu bar is a pale strip over the dark app; the window's keydown answers
            // the shortcuts the macOS menu carries.
            #[cfg(target_os = "macos")]
            {
                install_menu(app.handle())?;
                if let Some(window) = app.get_webview_window("main") {
                    window.with_webview(|web| {
                        extern "C" {
                            fn nurb_attach_viewer_touch(web: *mut std::ffi::c_void);
                            fn nurb_full_frame_rate(web: *mut std::ffi::c_void);
                        }
                        // with_webview lends the WKWebView on the main thread.
                        unsafe {
                            nurb_attach_viewer_touch(web.inner());
                            nurb_full_frame_rate(web.inner());
                        }
                    })?;
                }
            }
            #[cfg(not(target_os = "macos"))]
            {
                use tauri_plugin_deep_link::DeepLinkExt;
                #[cfg(target_os = "linux")]
                linux::register_links(app.handle());
                let handle = app.handle().clone();
                app.deep_link().on_open_url(move |event| {
                    opened_links(&handle, event.urls().iter().map(ToString::to_string).collect());
                });
                if let Some(urls) = app.deep_link().get_current()? {
                    opened_links(app.handle(), urls.iter().map(ToString::to_string).collect());
                }
            }
            #[cfg(debug_assertions)]
            test_hook(app.handle().clone());
            Ok(())
        })
        .on_window_event(|window, event| {
            use tauri::WindowEvent;
            // Only the main window has a place to remember.
            if let Some(window) = window.app_handle().get_webview_window(window.label()).filter(|window| window.label() == "main") {
                match event {
                    WindowEvent::Moved(_) => {
                        window_place::changed(&window);
                        // On a Mac what belongs to a window moves with it, in the same frame.
                        #[cfg(not(target_os = "macos"))]
                        private_window::place(window.app_handle());
                    }
                    WindowEvent::Resized(_) => {
                        window_place::changed(&window);
                        private_window::place(window.app_handle());
                    }
                    WindowEvent::ScaleFactorChanged { .. } => private_window::place(window.app_handle()),
                    WindowEvent::CloseRequested { .. } => {
                        window_place::closing(&window);
                        private_window::shut(window.app_handle());
                    }
                    WindowEvent::Focused(focused) => {
                        spacemouse::front(window.app_handle(), *focused);
                        if *focused {
                            private_window::front(window.app_handle());
                        }
                    }
                    _ => {}
                }
            }
            if let WindowEvent::CloseRequested { api, .. } = event {
                background::closing(window, api);
            }
            if window.label() == private_window::LABEL && matches!(event, WindowEvent::Destroyed) {
                private_window::closed(window.app_handle());
            }
        })
        .invoke_handler(tauri::generate_handler![
            export_settings::suggest_export_settings,
            texts::write_texts,
            hardware::scan_hardware,
            clipboard::copy_picture,
            downloads::downloads_folder,
            show_snap_layouts,
            dialogs::open_macos_panel,
            dictation::dictation_kind,
            dictation::dictation_start,
            dictation::dictation_stop,
            dictation::system_dictation,
            spacemouse::spacemouse,
            spacemouse::set_spacemouse,
            platform_info,
            relaunch_app,
            private_window::private_shows,
            private_window::private_high,
            private_window::private_press,
            private_window::private_far,
            private_window::private_check,
            private_window::private_link,
            private_window::private_leave,
            private_window::private_zoom,
            private_window::wifi_messages,
            private_window::wifi_window,
            people::people_state,
            people::people_sign_in,
            people::people_follow,
            people::people_say,
            people::people_picture,
            people::people_sign_out,
            people::people_now,
            people::people_add,
            people::people_ask,
            on_hand::on_hand_connect,
            on_hand::on_hand_disconnect,
            parts_off::on_hand_keep,
            parts_off::on_hand_take_off,
            parts_off::on_hand_undo,
            parts_off::on_hand_bring,
            serve_info,
            serve_log,
            phone::open_in_slicer,
            share_menu::share_video,
            project_dir,
            library_chat,
            take_v1_folders,
            take_open_links,
            save_pasted_image,
            crash::crash_reports,
            crash::set_crash_reports,
            #[cfg(debug_assertions)]
            debug_log,
            acp::list_sessions,
            acp::attachment_thumbnail,
            turns::turn_focus,
            turns::turn_moved,
            turns::turn_watch,
            turns::turn_unwatch,
            turns::turn_send,
            turns::turn_stop,
            turns::turn_unqueue,
            turns::turn_reclaim,
            turns::turn_fresh,
            turns::turn_answer,
            turns::turn_signed_in,
            turns::turn_size,
            turns::turn_list,
            turns::turn_forget,
            prefs::set_default_agent,
            acp::chat_config,
            acp::probe_chat_config,
            acp::set_chat_config,
            phone::phones_state,
            phone::phones_offer,
            phone::phones_withdraw,
            phone::phones_remove,
            phone::engine_state,
            phone::engine_pair,
            phone::engine_forget,
            login::login_item,
            login::set_login_item,
            agents::agent_statuses,
            agents::agent_login,
            gemini::set_gemini_key,
            agents::agent_install,
            agents::agent_login_cancel,
            agents::agent_logout,
            own_model::own_model_setup,
            own_model::own_model_server_models,
            own_model::own_model_save,
            provision::provision_status,
            provision::wrong_mac,
            provision::online,
            provision::parts_import_ok,
            provision::provision,
            provision::about_info
        ])
        .build(context)
        .expect("error while building tauri application")
        .run(|app, event| {
            #[cfg(target_os = "macos")]
            if let RunEvent::Opened { urls } = &event {
                opened_links(app, urls.iter().map(|url| url.to_string()).collect());
            }
            #[cfg(target_os = "macos")]
            if let RunEvent::Reopen { .. } = &event {
                background::show(app);
            }
            if let RunEvent::Exit = event {
                window_place::save(app);
                shut_down(app);
                #[cfg(target_os = "linux")]
                if app
                    .state::<RelaunchAppImage>()
                    .0
                    .swap(false, std::sync::atomic::Ordering::SeqCst)
                {
                    app.cleanup_before_exit();
                    linux::relaunch_appimage(app);
                    std::process::exit(0);
                }
            }
        });
}

fn shut_down(app: &AppHandle) {
    app.state::<Supervisor>().shutdown();
    app.state::<acp::Chats>().shutdown();
    app.state::<claude::Drivers>().shutdown();
    app.state::<agents::Logins>().shutdown();
    app.state::<provision::Provisioner>().shutdown();
    crash::flush();
}

/// Restarts the app after an update. On Linux inside an AppImage, Tauri's own
/// restart inherits the mounted image's environment and working directory (#670),
/// so we exit through `RunEvent::Exit` (after single-instance releases D-Bus)
/// and spawn the AppImage with a clean environment.
#[tauri::command]
fn relaunch_app(app: AppHandle) {
    #[cfg(target_os = "linux")]
    if std::env::var_os("APPIMAGE").is_some() {
        app.state::<RelaunchAppImage>()
            .0
            .store(true, std::sync::atomic::Ordering::SeqCst);
        app.exit(0);
        return;
    }
    app.request_restart();
}

/// Opens the app again, for a change that every part of it has to start from: which
/// computer's engine it uses.
pub(crate) fn relaunch(app: &AppHandle) {
    #[cfg(target_os = "linux")]
    if std::env::var_os("APPIMAGE").is_some() {
        app.state::<RelaunchAppImage>()
            .0
            .store(true, std::sync::atomic::Ordering::SeqCst);
        app.exit(0);
        return;
    }
    shut_down(app);
    app.restart();
}

#[cfg(test)]
mod tests {
    use super::{log_tail, write_pasted_image};

    #[test]
    fn a_debug_build_never_runs_as_the_installed_app() {
        assert!(super::own_identity("dev.nurb.desktop").is_err());
        assert!(super::own_identity("dev.nurb.desktop.debug.moab").is_ok());
    }

    #[test]
    fn log_tail_never_splits_utf8() {
        let text = format!("{}x", "é".repeat(2500));
        let tail = log_tail(&text, 4000);

        assert!(tail.len() <= 4000);
        assert!(tail.ends_with('x'));
        assert!(tail.starts_with('é'));
    }

    #[test]
    fn pasted_images_land_in_unique_files_with_honest_extensions() {
        let png = write_pasted_image(Some("image/png"), b"png bytes").unwrap();
        assert_eq!(png.file_name().unwrap(), "pasted-image.png");
        assert_eq!(std::fs::read(&png).unwrap(), b"png bytes");

        let jpg = write_pasted_image(Some("image/jpeg"), b"jpg bytes").unwrap();
        assert_eq!(jpg.file_name().unwrap(), "pasted-image.jpg");
        // Two pastes in one session must not overwrite each other.
        assert_ne!(png.parent(), jpg.parent());

        // Finder preserves native image bytes, so non-embeddable types must
        // retain an honest extension and travel as file links.
        let odd = write_pasted_image(Some("image/tiff"), b"bytes").unwrap();
        assert_eq!(odd.file_name().unwrap(), "pasted-image.tiff");
        assert!(write_pasted_image(Some("image/vnd.unknown"), b"bytes")
            .unwrap_err()
            .contains("cannot paste"));
        assert!(write_pasted_image(None, b"bytes")
            .unwrap_err()
            .contains("no type"));

        for path in [png, jpg, odd] {
            std::fs::remove_dir_all(path.parent().unwrap()).unwrap();
        }
    }

    #[test]
    fn transport_errors_still_evict_the_live_chat_session() {
        let failed = Err(agent_client_protocol::Error::internal_error());
        let live = Some("session-1".to_string());

        assert_eq!(
            super::acp::session_to_remove(&failed, &live).as_deref(),
            Some("session-1")
        );
        assert_eq!(super::acp::session_to_remove(&Ok(None), &live), None);
    }
}
