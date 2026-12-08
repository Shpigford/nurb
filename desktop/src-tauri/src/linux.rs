//! What only the Linux build does: open a slicer by command, register nurb:// links
//! for an AppImage, and keep an AppImage's interpreter variables away from the
//! engine's Python. Adapted from #499.

use std::path::Path;
use tauri::AppHandle;

/// Starts a slicer the engine found on an exported file. On Linux a slicer is a
/// command or a Flatpak rather than an app the opener can name, so `command` is
/// the engine's own entry for it and `file` a 3MF already checked to be in
/// `downloads`.
pub fn open_in_slicer(command: &str, file: &Path, downloads: &Path) -> Result<(), String> {
    let mut argv = slicer_argv(command);
    // A Flatpak ("flatpak run <id>") sees only the folders it was granted.
    if argv.len() == 3 {
        argv.insert(2, format!("--filesystem={}:ro", downloads.display()));
    }
    std::process::Command::new(&argv[0])
        .args(&argv[1..])
        .arg(file)
        .stdin(std::process::Stdio::null())
        .stdout(std::process::Stdio::null())
        .stderr(std::process::Stdio::null())
        .spawn()
        .map(|mut child| {
            // Reaped when the slicer quits, so it never lingers as a zombie.
            std::thread::spawn(move || child.wait());
        })
        .map_err(|_| "The file is in Downloads, and the slicer would not open it.".to_string())
}

/// A Flatpak arrives as "<flatpak> run <app id>", and an app id has no spaces or
/// slashes; anything else is one path, spaces and all.
fn slicer_argv(command: &str) -> Vec<String> {
    match command.rsplit_once(" run ") {
        Some((flatpak, id)) if flatpak.ends_with("/flatpak") && !id.contains([' ', '/']) => {
            vec![flatpak.into(), "run".into(), id.into()]
        }
        _ => vec![command.into()],
    }
}

/// The .deb registers nurb:// at install through its desktop file. An AppImage
/// is never installed, so it registers itself, because only it knows its own path.
pub fn register_links(app: &AppHandle) {
    use tauri_plugin_deep_link::DeepLinkExt;
    if std::env::var_os("APPIMAGE").is_some() {
        if let Err(error) = app.deep_link().register_all() {
            eprintln!("nurb: could not register nurb:// links: {error}");
        }
    }
}

/// An AppImage's AppRun points PYTHONHOME into the mounted image for interpreters
/// it would bundle, and the engine's own Python dies on it. Its library and
/// GStreamer paths stay: WebKitGTK loads from the image.
pub fn forget_appimage_interpreters() {
    if std::env::var_os("APPIMAGE").is_some() {
        for name in ["PYTHONHOME", "PYTHONPATH", "PYTHONDONTWRITEBYTECODE", "PERLLIB"] {
            std::env::remove_var(name);
        }
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn a_slicer_in_a_folder_with_run_in_its_name_is_still_one_path() {
        assert_eq!(
            super::slicer_argv("/usr/bin/flatpak run com.prusa3d.PrusaSlicer"),
            ["/usr/bin/flatpak", "run", "com.prusa3d.PrusaSlicer"]
        );
        assert_eq!(
            super::slicer_argv("/home/ada/Apps/test run/OrcaSlicer.AppImage"),
            ["/home/ada/Apps/test run/OrcaSlicer.AppImage"]
        );
    }
}
