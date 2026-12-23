//! What only the Linux build does: open a slicer by command, register nurb:// links
//! for an AppImage, and keep an AppImage's desktop settings behind the
//! system's. Adapted from #499.

use std::path::Path;
use tauri::{AppHandle, Manager};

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
    crate::process::command(&argv[0])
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
            diagnostic!("nurb: could not register nurb:// links: {error}");
        }
    }
}

/// The AppImage's launcher puts the image's copy of the desktop's settings first and
/// forces the Adwaita theme. Ubuntu keeps its window buttons and theme in its own
/// copy of those settings, so the title bar lost minimize and maximize. The system's
/// copy goes first here and the image's stays last, for a desktop that has none.
/// Call before any thread starts and before GTK reads any of this.
pub fn use_system_look() {
    if std::env::var_os("APPIMAGE").is_none() {
        return;
    }
    let Ok(appdir) = std::env::var("APPDIR") else { return };
    // What a child process gets is worked out once, from the environment as the
    // launcher left it, so this comes before any change to it.
    let own = crate::process::outside_appimage().iter().find(|(name, _)| name == "XDG_DATA_DIRS");
    if let Some((_, own)) = own {
        std::env::set_var("XDG_DATA_DIRS", system_data_first(&appdir, own.as_deref()));
        std::env::remove_var("GSETTINGS_SCHEMA_DIR");
    }
    // The launcher's own way for a person to pick a theme.
    if std::env::var_os("APPIMAGE_GTK_THEME").is_some() {
        return;
    }
    let theme = crate::process::command("gsettings")
        .args(["get", "org.gnome.desktop.interface", "gtk-theme"])
        .stdin(std::process::Stdio::null())
        .output()
        .ok()
        .filter(|out| out.status.success())
        .map(|out| String::from_utf8_lossy(&out.stdout).trim().trim_matches('\'').to_string());
    if theme.is_some_and(|theme| system_theme_fits(&std::env::var("GTK_THEME").unwrap_or_default(), &theme)) {
        std::env::remove_var("GTK_THEME");
    }
}

/// The person's own XDG_DATA_DIRS, or where the system looks when there is none, with
/// the image's folder after it.
fn system_data_first(appdir: &str, own: Option<&str>) -> String {
    format!("{}:{}/usr/share", own.unwrap_or("/usr/local/share:/usr/share"), appdir.trim_end_matches('/'))
}

/// Plain GNOME in dark mode still names its light theme, and only the launcher's
/// forced one ("Adwaita:dark") makes the app dark there, so that one stays.
fn system_theme_fits(forced: &str, system: &str) -> bool {
    !system.is_empty() && (!forced.ends_with(":dark") || system.to_lowercase().ends_with("-dark"))
}

/// A desktop without GNOME's settings leaves only the image's, which show a close
/// button and nothing else.
pub fn window_buttons_without_settings() {
    use gtk::prelude::GtkSettingsExt;
    let system = std::env::var("XDG_DATA_DIRS").unwrap_or_default();
    let appdir = std::env::var("APPDIR").unwrap_or_default();
    let known = system
        .split(':')
        .filter(|dir| !crate::process::is_appimage_mount_path(&appdir, dir))
        .any(|dir| Path::new(dir).join("glib-2.0/schemas/org.gnome.desktop.wm.preferences.gschema.xml").exists());
    if std::env::var_os("APPIMAGE").is_some() && !known {
        if let Some(settings) = gtk::Settings::default() {
            settings.set_gtk_decoration_layout(Some(":minimize,maximize,close"));
        }
    }
}

/// Starts the AppImage again without this mount's environment or working
/// directory. Tauri's own `restart` inherits both, so the new AppImage's AppRun
/// prepends onto the old mount's `LD_LIBRARY_PATH`/`PATH`, and its FUSE daemon
/// inherits `cwd = $APPDIR/usr` and open mount/pipe fds from the old runtime,
/// pinning the old mount open (#670).
pub fn relaunch_appimage(app: &AppHandle) {
    use std::os::unix::process::CommandExt;

    let env = app.env();
    let Ok(path) = tauri::process::current_binary(&env) else {
        diagnostic!("nurb: could not locate the AppImage to relaunch");
        return;
    };
    let mut command = crate::process::command(&path);
    command
        .args(env.args_os.iter().skip(1))
        .current_dir(crate::process::relaunch_cwd_now())
        .stdin(std::process::Stdio::null());
    for name in ["APPDIR", "APPIMAGE", "ARGV0", "OWD"] {
        command.env_remove(name);
    }
    // SAFETY: only async-signal-safe syscalls run in the forked child before exec.
    unsafe {
        command.pre_exec(|| {
            // AppImage's runtime leaves an open fd on the mount directory (1023)
            // and a keepalive pipe (3) without FD_CLOEXEC. Mark all fds >= 3
            // close-on-exec so Rust's own exec-error pipe stays open until exec
            // succeeds, and the new AppImage never pins the previous mount open.
            const CLOSE_RANGE_CLOEXEC: libc::c_uint = 1 << 2;
            if libc::syscall(
                libc::SYS_close_range,
                3 as libc::c_uint,
                libc::c_uint::MAX,
                CLOSE_RANGE_CLOEXEC,
            ) != 0
            {
                let mut lim = libc::rlimit { rlim_cur: 4096, rlim_max: 4096 };
                let _ = libc::getrlimit(libc::RLIMIT_NOFILE, &mut lim);
                let max = lim.rlim_cur.clamp(1025, 65536) as i32;
                for fd in 3..max {
                    libc::fcntl(fd, libc::F_SETFD, libc::FD_CLOEXEC);
                }
            }
            Ok(())
        });
    }
    if let Err(error) = command.spawn() {
        diagnostic!("nurb: could not relaunch the AppImage: {error}");
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn the_systems_settings_come_before_the_images() {
        let first = |own| super::system_data_first("/tmp/.mount_nurbX", own);
        assert_eq!(first(Some("/usr/share/ubuntu:/usr/share")), "/usr/share/ubuntu:/usr/share:/tmp/.mount_nurbX/usr/share");
        assert_eq!(first(None), "/usr/local/share:/usr/share:/tmp/.mount_nurbX/usr/share");
    }

    #[test]
    fn the_systems_theme_is_used_unless_that_loses_dark_mode() {
        assert!(super::system_theme_fits("Adwaita:light", "Yaru"));
        assert!(super::system_theme_fits("Adwaita:dark", "Yaru-dark"));
        assert!(super::system_theme_fits("Adwaita:light", "Breeze"));
        assert!(!super::system_theme_fits("Adwaita:dark", "Adwaita"));
        assert!(!super::system_theme_fits("Adwaita:light", ""));
    }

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
