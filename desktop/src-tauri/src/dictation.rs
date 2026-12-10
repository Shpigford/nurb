//! The composer's microphone. On macOS 26 and later, Apple's on-device transcriber
//! (speech/Dictation.swift) streams words back over a channel. Older Macs and Windows
//! open the system's own dictation into the focused text box instead.

use serde::Serialize;
use std::sync::Mutex;
use tauri::ipc::Channel;

#[derive(Clone, Serialize)]
pub struct Heard {
    kind: &'static str,
    text: String,
}

static LISTENER: Mutex<Option<Channel<Heard>>> = Mutex::new(None);

#[cfg(target_os = "macos")]
mod speech {
    use std::ffi::{c_char, CStr};

    pub type Emit = extern "C" fn(i32, *const c_char);

    extern "C" {
        pub fn nurb_dictation_available() -> bool;
        pub fn nurb_dictation_start(emit: Emit, file: *const c_char);
        pub fn nurb_dictation_stop();
    }

    pub extern "C" fn emit(kind: i32, text: *const c_char) {
        let text = unsafe { CStr::from_ptr(text) }.to_string_lossy().into_owned();
        let kind = match kind {
            0 => "heard",
            1 => "said",
            2 => "preparing",
            3 => "listening",
            4 => "failed",
            _ => "ended",
        };
        if let Some(listener) = super::LISTENER.lock().unwrap().as_ref() {
            let _ = listener.send(super::Heard { kind, text });
        }
    }
}

/// "speech" streams through dictation_start, "system" opens the OS's dictation, "none" shows no button.
#[tauri::command]
pub fn dictation_kind() -> &'static str {
    #[cfg(target_os = "macos")]
    return if unsafe { speech::nurb_dictation_available() } { "speech" } else { "system" };
    #[cfg(windows)]
    return "system";
    #[cfg(not(any(target_os = "macos", windows)))]
    "none"
}

#[tauri::command]
pub fn dictation_start(channel: Channel<Heard>) {
    *LISTENER.lock().unwrap() = Some(channel);
    #[cfg(target_os = "macos")]
    {
        // Debug builds can hear a sound file instead, so the whole path runs without a voice.
        let file = std::env::var("NURB_DICTATION_FILE").ok().filter(|_| cfg!(debug_assertions));
        let file = file.and_then(|path| std::ffi::CString::new(path).ok());
        let ptr = file.as_ref().map_or(std::ptr::null(), |path| path.as_ptr());
        unsafe { speech::nurb_dictation_start(speech::emit, ptr) };
    }
}

#[tauri::command]
pub fn dictation_stop() {
    #[cfg(target_os = "macos")]
    unsafe {
        speech::nurb_dictation_stop()
    };
}

/// The page focuses the text box first; the system's dictation types into whatever has focus.
#[tauri::command]
pub fn system_dictation() {
    #[cfg(target_os = "macos")]
    {
        use objc2::runtime::{AnyClass, AnyObject, Bool, Sel};
        use objc2::{msg_send, sel};
        let Some(class) = AnyClass::get(c"NSApplication") else { return };
        let none: *mut AnyObject = std::ptr::null_mut();
        let action: Sel = sel!(startDictation:);
        unsafe {
            let app: *mut AnyObject = msg_send![class, sharedApplication];
            let _: Bool = msg_send![app, sendAction: action, to: none, from: none];
        }
    }
    #[cfg(windows)]
    crate::press_with_windows_key(b'H');
}
