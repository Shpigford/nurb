//! Opening nurb when the person logs in, so a paired phone finds it after a restart. macOS
//! keeps the switch, in System Settings > General > Login Items, so this only asks it.

/// None where this computer cannot say, and the setting is not shown.
#[tauri::command]
pub fn login_item() -> Option<bool> {
    imp::status()
}

#[tauri::command]
pub fn set_login_item(on: bool) -> Result<(), String> {
    imp::set(on)
}

/// The first phone was paired, which is when staying open starts to matter.
pub fn first_phone() {
    if imp::status() == Some(false) {
        if let Err(error) = imp::set(true) {
            diagnostic!("[login] {error}");
        }
    }
}

#[cfg(target_os = "macos")]
mod imp {
    use objc2::rc::Retained;
    use objc2::runtime::{AnyClass, AnyObject, Bool};
    use objc2::msg_send;
    use objc2_foundation::NSError;

    #[link(name = "ServiceManagement", kind = "framework")]
    extern "C" {}

    // SMAppServiceStatus: not registered 0, enabled 1, requires approval 2, not found 3.
    const ENABLED: isize = 1;
    const NEEDS_APPROVAL: isize = 2;

    fn service() -> Option<Retained<AnyObject>> {
        let class = AnyClass::get(c"SMAppService")?;
        unsafe { msg_send![class, mainAppService] }
    }

    pub fn status() -> Option<bool> {
        let status: isize = unsafe { msg_send![&*service()?, status] };
        // Waiting on approval counts as on: the person already said yes once, here.
        Some(status == ENABLED || status == NEEDS_APPROVAL)
    }

    pub fn set(on: bool) -> Result<(), String> {
        let service = service().ok_or("This version of macOS can't open apps at login.")?;
        let mut error: *mut NSError = std::ptr::null_mut();
        let done: Bool = unsafe {
            if on {
                msg_send![&*service, registerAndReturnError: &mut error]
            } else {
                msg_send![&*service, unregisterAndReturnError: &mut error]
            }
        };
        if done.as_bool() {
            return Ok(());
        }
        let why = unsafe { error.as_ref() }.map(|e| e.localizedDescription().to_string());
        Err(why.unwrap_or_else(|| "macOS didn't change the login item.".into()))
    }
}

#[cfg(not(target_os = "macos"))]
mod imp {
    pub fn status() -> Option<bool> {
        None
    }

    pub fn set(_on: bool) -> Result<(), String> {
        Err("Opening at login is only on macOS for now.".into())
    }
}
