//! The Mac's own Share menu, for a video somebody just saved. Windows and Linux have none that a window can open.

use std::path::PathBuf;
use tauri::{Manager, Window};

/// Opens the menu where the mouse is. Only for a video in Downloads, because the page names the file.
#[tauri::command]
pub fn share_video(window: Window, path: PathBuf) -> Result<(), String> {
    let downloads = window.path().download_dir().map_err(|error| error.to_string())?;
    let file = path.canonicalize().map_err(|_| "The video isn't there any more.".to_string())?;
    let inside = downloads.canonicalize().is_ok_and(|folder| file.starts_with(folder));
    if !inside || file.extension().is_none_or(|ending| ending != "mp4") {
        return Err("Only a video in Downloads can be shared.".into());
    }
    #[cfg(target_os = "macos")]
    window
        .clone()
        .run_on_main_thread(move || show(&window, &file))
        .map_err(|error| error.to_string())?;
    Ok(())
}

#[cfg(target_os = "macos")]
fn show(window: &Window, file: &std::path::Path) {
    use objc2::{runtime::AnyObject, AnyThread};
    use objc2_app_kit::{NSSharingServicePicker, NSWindow};
    use objc2_foundation::{NSArray, NSPoint, NSRect, NSRectEdge, NSSize, NSString, NSURL};

    let (Ok(pointer), Some(file)) = (window.ns_window(), file.to_str()) else { return };
    // SAFETY: Tauri hands out its own live NSWindow, and this runs on the main thread.
    let window: &NSWindow = unsafe { &*pointer.cast() };
    let Some(view) = window.contentView() else { return };
    let url = NSURL::fileURLWithPath(&NSString::from_str(file));
    let item: &AnyObject = &url;
    // SAFETY: a file's URL is one of the things that this menu takes.
    let menu = unsafe { NSSharingServicePicker::initWithItems(NSSharingServicePicker::alloc(), &NSArray::from_slice(&[item])) };
    let mouse = view.convertPoint_fromView(window.mouseLocationOutsideOfEventStream(), None);
    let here = NSRect::new(NSPoint::new(mouse.x, mouse.y), NSSize::new(1.0, 1.0));
    menu.showRelativeToRect_ofView_preferredEdge(here, &view, NSRectEdge::MinY);
}
