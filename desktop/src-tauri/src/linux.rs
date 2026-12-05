//! What only the Linux build does: open a slicer by command, take nurb:// links
//! that arrive as arguments, and keep an AppImage's interpreter variables away
//! from the engine's Python.

use crate::supervisor::{self, Supervisor};
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

/// Opens an exported file in a slicer the engine found. On Linux a slicer is a
/// command or a Flatpak rather than an app the opener can name, so the command
/// must be one the engine listed: the page cannot start anything else.
#[tauri::command]
pub async fn open_in_slicer(app: AppHandle, command: String, file: String) -> Result<(), String> {
    tauri::async_runtime::spawn_blocking(move || {
        let info = app.state::<Supervisor>().ensure()?;
        let known = supervisor::installed_slicers(info.port)?;
        if !known.contains(&command) {
            return Err("that slicer is not one nurb found on this computer".into());
        }
        // Resolved first, so neither ".." nor a symlink can step out of Downloads.
        let outside = || "only a file nurb saved to Downloads opens in a slicer".to_string();
        let downloads = app.path().download_dir().map_err(|e| e.to_string())?;
        let downloads = downloads.canonicalize().map_err(|_| outside())?;
        let file = PathBuf::from(file).canonicalize().map_err(|_| outside())?;
        if !file.starts_with(&downloads) || !file.is_file() {
            return Err(outside());
        }
        let mut argv = slicer_argv(&command);
        // A Flatpak ("flatpak run <id>") sees only the folders it was granted.
        if argv.len() == 3 {
            argv.insert(2, format!("--filesystem={}:ro", downloads.display()));
        }
        std::process::Command::new(&argv[0])
            .args(&argv[1..])
            .arg(&file)
            .stdin(std::process::Stdio::null())
            .stdout(std::process::Stdio::null())
            .stderr(std::process::Stdio::null())
            .spawn()
            .map(|mut child| {
                // Reaped when the slicer quits, so it never lingers as a zombie.
                std::thread::spawn(move || child.wait());
            })
            .map_err(|e| format!("could not start the slicer: {e}"))
    })
    .await
    .map_err(|e| e.to_string())?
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

/// The link a launch was started with. An AppImage registers nurb:// itself,
/// because only it knows its own path; the .deb and .rpm register it at install.
pub fn take_links(app: &AppHandle) {
    use tauri_plugin_deep_link::DeepLinkExt;
    if std::env::var_os("APPIMAGE").is_some() {
        if let Err(error) = app.deep_link().register_all() {
            eprintln!("nurb: could not register nurb:// links: {error}");
        }
    }
    let at_launch: Vec<String> = std::env::args().skip(1).collect();
    if !at_launch.is_empty() {
        crate::opened_links(app, at_launch);
    }
}

/// Starting nurb while it runs brings it forward, with any link it was given.
pub fn second_launch(app: &AppHandle, argv: Vec<String>) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
    }
    crate::background::show(app);
    crate::opened_links(app, argv);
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
