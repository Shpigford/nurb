//! What only the Linux build does: open a slicer by command, register nurb:// links
//! for an AppImage, and keep an AppImage's desktop settings behind the
//! system's. Adapted from #499.

use std::path::{Path, PathBuf};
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

/// The web view makes and plays videos with GStreamer, whose plugins for that are the computer's own. The
/// AppImage's launcher sends it to a folder of the image that isn't there, so it goes to the computer's again.
/// GStreamer takes no plugin from a newer version than its own. On such a system everything stays as it was, and
/// the page says that the .deb can do it. Call before any thread starts and before the web view reads any of this.
pub fn use_system_videos() {
    if std::env::var_os("APPIMAGE").is_none() {
        return;
    }
    // Worked out from the environment as the launcher left it, so before any change to it.
    let own = crate::process::outside_appimage();
    if own.iter().any(|(name, own)| name == PLUGINS && own.is_some()) {
        return; // the person chose a folder themselves
    }
    let Some(version) = bundled_gstreamer() else { return };
    let Some((folder, theirs)) = system_plugins(Path::new("/usr"), std::env::consts::ARCH) else { return };
    if theirs > version {
        return NEWER_SYSTEM.store(true, std::sync::atomic::Ordering::Relaxed);
    }
    std::env::set_var(PLUGINS, folder);
    // What it finds there it writes down, by default in a file that all programs share. An older GStreamer
    // than theirs could leave them one without plugins.
    let cache = std::env::var_os("XDG_CACHE_HOME").map(PathBuf::from).or_else(|| Some(PathBuf::from(std::env::var_os("HOME")?).join(".cache")));
    if let Some(cache) = cache {
        std::env::set_var("GST_REGISTRY_1_0", cache.join("dev.nurb.desktop/gstreamer.bin"));
    }
}

const PLUGINS: &str = "GST_PLUGIN_SYSTEM_PATH_1_0";
static NEWER_SYSTEM: std::sync::atomic::AtomicBool = std::sync::atomic::AtomicBool::new(false);

/// Whether this is an AppImage on a system whose video plugins are too new for it.
pub fn videos_need_the_deb() -> bool {
    NEWER_SYSTEM.load(std::sync::atomic::Ordering::Relaxed)
}

/// The 20 of 1.20.3, asked of the library that came along with the web view.
fn bundled_gstreamer() -> Option<u32> {
    // SAFETY: `gst_version` fills in four numbers and needs nothing set up before.
    unsafe {
        let known = libc::dlsym(libc::RTLD_DEFAULT, c"gst_version".as_ptr());
        if known.is_null() {
            return None;
        }
        let ask: unsafe extern "C" fn(*mut u32, *mut u32, *mut u32, *mut u32) = std::mem::transmute(known);
        let (mut major, mut minor, mut micro, mut nano) = (0, 0, 0, 0);
        ask(&mut major, &mut minor, &mut micro, &mut nano);
        (major == 1).then_some(minor)
    }
}

/// Where the computer has GStreamer's plugins, and the 24 of 1.24.2 by its library's name, libgstreamer-1.0.so.0.2402.0.
fn system_plugins(usr: &Path, arch: &str) -> Option<(PathBuf, u32)> {
    [format!("lib/{arch}-linux-gnu"), "lib64".into(), "lib".into()].iter().find_map(|lib| {
        let lib = usr.join(lib);
        let real = std::fs::canonicalize(lib.join("libgstreamer-1.0.so.0")).ok()?;
        let number: u32 = real.file_name()?.to_str()?.strip_prefix("libgstreamer-1.0.so.0.")?.split('.').next()?.parse().ok()?;
        let plugins = lib.join("gstreamer-1.0");
        plugins.is_dir().then_some((plugins, number / 100))
    })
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
    fn the_computers_video_plugins_are_found_with_their_version() {
        let usr = std::env::temp_dir().join(format!("nurb-gstreamer-{}", std::process::id()));
        let _ = std::fs::remove_dir_all(&usr);
        let found = || super::system_plugins(&usr, "x86_64");
        assert_eq!(found(), None);
        let put = |lib: &str, number: &str| {
            let lib = usr.join(lib);
            std::fs::create_dir_all(lib.join("gstreamer-1.0")).unwrap();
            let real = format!("libgstreamer-1.0.so.0.{number}");
            std::fs::write(lib.join(&real), "").unwrap();
            std::os::unix::fs::symlink(real, lib.join("libgstreamer-1.0.so.0")).unwrap();
            lib.join("gstreamer-1.0")
        };
        let fedora = put("lib64", "2610.0");
        assert_eq!(found(), Some((fedora, 26)));
        let ubuntu = put("lib/x86_64-linux-gnu", "2003.0");
        assert_eq!(found(), Some((ubuntu, 20)));
        std::fs::remove_dir_all(&usr).unwrap();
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
