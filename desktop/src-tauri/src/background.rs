//! What keeps going with nobody at this computer. A turn keeps it from falling asleep, and
//! while a phone is paired, closing the window only puts it away: nurb stays in the tray
//! or menu bar, where the phone can still reach it. With no phone, closing the window quits.

use std::sync::Mutex;

use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::TrayIconBuilder;
use tauri::{AppHandle, CloseRequestApi, Manager, Window};

const TRAY: &str = "nurb";

#[derive(Default)]
pub struct Background {
    /// Held while a turn runs. The screen may still go dark.
    turn: Mutex<Option<Awake>>,
    /// Held while a phone is paired, so macOS does not slow an app it thinks is idle. It
    /// does not keep the computer awake.
    phone: Mutex<Option<Awake>>,
}

/// Matches what is held to what is going on now.
pub fn settle(app: &AppHandle) {
    let Some(held) = app.try_state::<Background>() else { return };
    hold(&held.turn, || !app.state::<crate::turns::Turns>().working().is_empty(), "Making a part", true);
    hold(&held.phone, || crate::phone::paired(app), "Listening for a phone", false);
}

/// `wanted` is asked under the lock, so the last to ask is also the last to act.
fn hold(held: &Mutex<Option<Awake>>, wanted: impl Fn() -> bool, why: &str, awake: bool) {
    let mut held = held.lock().unwrap();
    let wanted = wanted();
    if wanted != held.is_some() {
        *held = wanted.then(|| Awake::begin(why, awake));
    }
}

pub fn closing(window: &Window, api: &CloseRequestApi) {
    let app = window.app_handle();
    if window.label() != "main" || !crate::phone::paired(app) {
        return;
    }
    api.prevent_close();
    // A full-screen window has a space of its own, which hiding it would leave black.
    // Only macOS can hide the whole app; elsewhere hiding the window is the same thing.
    #[cfg(target_os = "macos")]
    let hidden = if window.is_fullscreen().unwrap_or(false) { app.hide() } else { window.hide() };
    #[cfg(not(target_os = "macos"))]
    let hidden = window.hide();
    if let Err(error) = hidden.and_then(|()| put_up(app)) {
        eprintln!("[background] {error}");
    }
}

pub fn show(app: &AppHandle) {
    let shown = app.clone();
    // A menu bar item may only be taken down on the main thread.
    let _ = app.run_on_main_thread(move || {
        #[cfg(target_os = "macos")]
        let _ = shown.show();
        if let Some(window) = shown.get_webview_window("main") {
            let _ = window.unminimize();
            let _ = window.show();
            let _ = window.set_focus();
        }
        shown.remove_tray_by_id(TRAY);
    });
}

/// The menu bar item, there for as long as the window is not.
fn put_up(app: &AppHandle) -> tauri::Result<()> {
    if app.tray_by_id(TRAY).is_some() {
        return Ok(());
    }
    let menu = Menu::with_items(
        app,
        &[
            &MenuItem::with_id(app, "tray:why", "Ready for your phone", false, None::<&str>)?,
            &PredefinedMenuItem::separator(app)?,
            &MenuItem::with_id(app, "tray:open", "Open nurb", true, None::<&str>)?,
            &MenuItem::with_id(app, "tray:quit", "Quit nurb", true, None::<&str>)?,
        ],
    )?;
    #[cfg(target_os = "macos")]
    let icon = tauri::include_image!("icons/menu-bar.png");
    #[cfg(not(target_os = "macos"))]
    let icon = tauri::include_image!("icons/32x32.png");
    TrayIconBuilder::with_id(TRAY)
        .icon(icon)
        .icon_as_template(cfg!(target_os = "macos"))
        .tooltip("nurb")
        .menu(&menu)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "tray:open" => show(app),
            "tray:quit" => app.exit(0),
            _ => {}
        })
        .build(app)?;
    Ok(())
}

/// macOS's own record that something is going on, given back when dropped.
#[cfg(target_os = "macos")]
struct Awake(objc2::rc::Retained<objc2::runtime::ProtocolObject<dyn objc2::runtime::NSObjectProtocol>>);

// The token is only ever handed back to NSProcessInfo, which takes it on any thread.
#[cfg(target_os = "macos")]
unsafe impl Send for Awake {}

#[cfg(target_os = "macos")]
impl Awake {
    fn begin(why: &str, awake: bool) -> Self {
        use objc2_foundation::{NSActivityOptions, NSProcessInfo, NSString};
        let options =
            if awake { NSActivityOptions::UserInitiated } else { NSActivityOptions::UserInitiatedAllowingIdleSystemSleep };
        Self(NSProcessInfo::processInfo().beginActivityWithOptions_reason(options, &NSString::from_str(why)))
    }
}

#[cfg(target_os = "macos")]
impl Drop for Awake {
    fn drop(&mut self) {
        unsafe { objc2_foundation::NSProcessInfo::processInfo().endActivity(&self.0) };
    }
}

#[cfg(windows)]
struct Awake {
    request: Option<usize>,
    _reason: Vec<u16>,
}

#[cfg(windows)]
impl Awake {
    fn begin(why: &str, awake: bool) -> Self {
        use windows_sys::Win32::Foundation::{CloseHandle, INVALID_HANDLE_VALUE};
        use windows_sys::Win32::System::Power::{PowerCreateRequest, PowerSetRequest, PowerRequestSystemRequired};
        use windows_sys::Win32::System::Threading::{REASON_CONTEXT, REASON_CONTEXT_0, POWER_REQUEST_CONTEXT_SIMPLE_STRING};
        if !awake { return Self { request: None, _reason: Vec::new() }; }
        let mut reason: Vec<u16> = why.encode_utf16().chain(Some(0)).collect();
        let context = REASON_CONTEXT {
            Version: 0,
            Flags: POWER_REQUEST_CONTEXT_SIMPLE_STRING,
            Reason: REASON_CONTEXT_0 { SimpleReasonString: reason.as_mut_ptr() },
        };
        let request = unsafe {
            let request = PowerCreateRequest(&context);
            if request.is_null() || request == INVALID_HANDLE_VALUE { None }
            else if PowerSetRequest(request, PowerRequestSystemRequired) == 0 {
                CloseHandle(request);
                None
            } else { Some(request as usize) }
        };
        Self { request, _reason: reason }
    }
}

#[cfg(windows)]
impl Drop for Awake {
    fn drop(&mut self) {
        use windows_sys::Win32::Foundation::{CloseHandle, HANDLE};
        use windows_sys::Win32::System::Power::{PowerClearRequest, PowerRequestSystemRequired};
        if let Some(request) = self.request {
            unsafe {
                PowerClearRequest(request as HANDLE, PowerRequestSystemRequired);
                CloseHandle(request as HANDLE);
            }
        }
    }
}

#[cfg(not(any(windows, target_os = "macos")))]
struct Awake;

#[cfg(not(any(windows, target_os = "macos")))]
impl Awake {
    fn begin(_: &str, _: bool) -> Self {
        Self
    }
}
