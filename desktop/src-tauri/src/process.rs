//! Child lifetime on each desktop platform. Unix uses process groups; Windows
//! enters a Job before starting the real child, so even early grandchildren
//! are owned and disappear when the app stops their helper.

use std::ffi::OsStr;
use std::process::Command;

pub const TERM: i32 = 15;
pub const KILL: i32 = 9;
pub const INTERRUPT: i32 = 2;
#[cfg_attr(not(windows), allow(dead_code))]
const CHILD_FLAG: &str = "--nurb-managed-child";

#[cfg_attr(not(windows), allow(dead_code))]
fn helper_executable() -> std::path::PathBuf {
    let exe = std::env::current_exe().unwrap_or_default();
    // Unit tests use libtest's entrypoint, whether Cargo puts them in deps/
    // or build/<package>/<hash>/out/. Use the real binary in their profile.
    #[cfg(all(test, windows))]
    for directory in exe.ancestors().skip(1) {
        if directory.ends_with("deps") || directory.ends_with("build") {
            if let Some(profile) = directory.parent() {
                return profile.join("nurb.exe");
            }
        }
    }
    exe
}

pub fn command(program: impl AsRef<OsStr>) -> Command {
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        let mut command = Command::new(helper_executable());
        command
            .arg(CHILD_FLAG)
            .arg(std::process::id().to_string())
            .arg(program)
            .creation_flags(0x08000000);
        command
    }
    #[cfg(unix)]
    {
        use std::os::unix::process::CommandExt;
        let mut command = Command::new(program);
        command.process_group(0);
        for (name, value) in outside_appimage() {
            match value {
                Some(value) => command.env(name, value),
                None => command.env_remove(name),
            };
        }
        command
    }
}

/// An AppImage's AppRun points the library, interpreter and GTK paths into the
/// mounted image for the app itself. A system tool that inherits them loads the
/// image's older libraries and crashes on a newer distribution (#602), so every
/// child gets each variable back without the image's entries, or unset when
/// nothing else is left. The app's own process keeps them: WebKitGTK's helper
/// processes load from the image. Empty outside an AppImage.
#[cfg_attr(windows, allow(dead_code))]
pub fn outside_appimage() -> &'static [(String, Option<String>)] {
    static RESTORED: std::sync::OnceLock<Vec<(String, Option<String>)>> = std::sync::OnceLock::new();
    RESTORED.get_or_init(|| match std::env::var("APPDIR") {
        Ok(appdir) if cfg!(target_os = "linux") && std::env::var_os("APPIMAGE").is_some() => {
            restored(&appdir, std::env::vars_os().filter_map(|(k, v)| Some((k.into_string().ok()?, v.into_string().ok()?))))
        }
        _ => Vec::new(),
    })
}

#[cfg_attr(windows, allow(dead_code))]
fn is_mount_under(parent: &str, entry: &str) -> bool {
    let parent = parent.trim_end_matches('/');
    let Some(rest) = entry
        .strip_prefix(parent)
        .and_then(|s| s.strip_prefix('/'))
        .map(|s| s.trim_start_matches('/'))
    else {
        return false;
    };
    let tail = rest
        .strip_prefix(".mount_")
        .or_else(|| rest.strip_prefix("appimage_extracted_"));
    matches!(tail, Some(t) if t.starts_with(|c| c != '/'))
}

/// True when `entry` points inside the running AppImage (`appdir`) or a
/// leftover sibling AppImage mount from an earlier launch (#670).
#[cfg_attr(windows, allow(dead_code))]
pub(crate) fn is_appimage_mount_path(appdir: &str, entry: &str) -> bool {
    let appdir = appdir.trim_end_matches('/');
    if appdir.is_empty() {
        return false;
    }
    if entry == appdir || entry.starts_with(&format!("{appdir}/")) {
        return true;
    }
    let Some((parent, name)) = appdir.rsplit_once('/') else {
        return false;
    };
    if !(name.starts_with(".mount_") || name.starts_with("appimage_extracted_")) {
        return false;
    }
    is_mount_under(parent, entry) || (parent != "/tmp" && is_mount_under("/tmp", entry))
}

/// A working directory outside any AppImage mount, so a relaunched AppImage's
/// FUSE daemon never inherits `cwd = $APPDIR/usr` and pins the old mount open
/// (#670).
#[cfg_attr(not(any(target_os = "linux", test)), allow(dead_code))]
pub(crate) fn relaunch_cwd(
    appdir: Option<&str>,
    owd: Option<&std::path::Path>,
    home: Option<&std::path::Path>,
) -> std::path::PathBuf {
    let outside_mount = |dir: &std::path::Path| {
        if dir.as_os_str().is_empty() || !dir.is_dir() {
            return false;
        }
        match (appdir, dir.to_str()) {
            (Some(appdir), Some(path)) => !is_appimage_mount_path(appdir, path),
            _ => true,
        }
    };
    if let Some(owd) = owd.filter(|dir| outside_mount(dir)) {
        return owd.to_path_buf();
    }
    if let Some(home) = home.filter(|dir| outside_mount(dir)) {
        return home.to_path_buf();
    }
    std::path::PathBuf::from("/")
}

#[cfg(target_os = "linux")]
pub(crate) fn relaunch_cwd_now() -> std::path::PathBuf {
    let appdir = std::env::var("APPDIR").ok();
    let owd = std::env::var_os("OWD").map(std::path::PathBuf::from);
    let home = std::env::var_os("HOME").map(std::path::PathBuf::from);
    relaunch_cwd(appdir.as_deref(), owd.as_deref(), home.as_deref())
}

#[cfg_attr(windows, allow(dead_code))]
fn restored(appdir: &str, vars: impl Iterator<Item = (String, String)>) -> Vec<(String, Option<String>)> {
    let appdir = appdir.trim_end_matches('/');
    if appdir.is_empty() {
        return Vec::new();
    }
    let inside = |entry: &str| is_appimage_mount_path(appdir, entry);
    vars.filter(|(name, value)| name != "APPDIR" && value.split(':').any(inside))
        .map(|(name, value)| {
            let kept: Vec<&str> = value.split(':').filter(|e| !e.is_empty() && !inside(e)).collect();
            (name, (!kept.is_empty()).then(|| kept.join(":")))
        })
        .collect()
}


/// ACP owns its command construction, so hand it the same helper as argv.
pub fn managed_args(program: String, args: Vec<String>) -> (String, Vec<String>) {
    #[cfg(windows)]
    {
        let executable = helper_executable();
        let mut wrapped = vec![
            CHILD_FLAG.to_owned(),
            std::process::id().to_string(),
            program,
        ];
        wrapped.extend(args);
        (executable.to_string_lossy().into_owned(), wrapped)
    }
    #[cfg(unix)]
    {
        // ACP spawns the child itself and can only add variables, so env(1)
        // strips the AppImage's. PATH is left out: the caller sets its own.
        let restored = env_args(outside_appimage());
        if restored.is_empty() {
            return (program, args);
        }
        let mut wrapped = restored;
        wrapped.push(program);
        wrapped.extend(args);
        ("/usr/bin/env".to_owned(), wrapped)
    }
}

#[cfg_attr(windows, allow(dead_code))]
fn env_args(restored: &[(String, Option<String>)]) -> Vec<String> {
    // env(1) stops reading options at the first NAME=value, so every -u goes first.
    let restored = || restored.iter().filter(|(name, _)| name != "PATH");
    let unset = restored().filter(|(_, value)| value.is_none()).flat_map(|(name, _)| ["-u".to_owned(), name.clone()]);
    let set = restored().filter_map(|(name, value)| Some(format!("{name}={}", value.as_ref()?)));
    unset.chain(set).collect()
}

pub fn signal_tree(pid: i32, signal: i32) {
    if pid <= 0 {
        return;
    }
    #[cfg(unix)]
    unsafe {
        libc::killpg(pid, signal);
    }
    #[cfg(windows)]
    {
        let _ = signal;
        terminate_pid(pid as u32);
    }
}

pub fn signal_pid(pid: i32, signal: i32) {
    if pid <= 0 {
        return;
    }
    #[cfg(unix)]
    unsafe {
        libc::kill(pid, signal);
    }
    #[cfg(windows)]
    {
        let _ = signal;
        terminate_pid(pid as u32);
    }
}

pub fn alive(pid: i32) -> bool {
    if pid <= 0 {
        return false;
    }
    #[cfg(unix)]
    unsafe {
        libc::kill(pid, 0) == 0
    }
    #[cfg(windows)]
    {
        use windows_sys::Win32::Foundation::{CloseHandle, WAIT_TIMEOUT};
        use windows_sys::Win32::System::Threading::{
            OpenProcess, WaitForSingleObject, PROCESS_SYNCHRONIZE,
        };
        unsafe {
            let process = OpenProcess(PROCESS_SYNCHRONIZE, 0, pid as u32);
            if process.is_null() {
                return false;
            }
            let active = WaitForSingleObject(process, 0) == WAIT_TIMEOUT;
            CloseHandle(process);
            active
        }
    }
}

#[cfg(windows)]
fn terminate_pid(pid: u32) {
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::Threading::{OpenProcess, TerminateProcess, PROCESS_TERMINATE};
    unsafe {
        let process = OpenProcess(PROCESS_TERMINATE, 0, pid);
        if !process.is_null() {
            TerminateProcess(process, 1);
            CloseHandle(process);
        }
    }
}

/// Called before Tauri initializes. A Job is a lifetime boundary, not a file
/// or network sandbox.
pub fn managed_child() -> Option<i32> {
    #[cfg(windows)]
    {
        let mut args = std::env::args_os().skip(1);
        if args.next().as_deref() != Some(OsStr::new(CHILD_FLAG)) {
            return None;
        }
        let Some(parent) = args
            .next()
            .and_then(|pid| pid.to_str().and_then(|pid| pid.parse::<u32>().ok()))
            .filter(|pid| *pid > 0)
        else {
            return Some(2);
        };
        let Some(program) = args.next() else {
            return Some(2);
        };
        let result = windows_child(parent, program, args.collect());
        Some(match result {
            Ok(status) => status.code().unwrap_or(1),
            Err(error) => {
                use std::io::Write;
                let _ = writeln!(
                    std::io::stderr(),
                    "could not start the managed process: {error}"
                );
                1
            }
        })
    }
    #[cfg(not(windows))]
    {
        None
    }
}

#[cfg(windows)]
fn windows_child(
    parent: u32,
    program: std::ffi::OsString,
    args: Vec<std::ffi::OsString>,
) -> std::io::Result<std::process::ExitStatus> {
    use std::os::windows::process::CommandExt;
    use windows_sys::Win32::Foundation::CloseHandle;
    use windows_sys::Win32::System::JobObjects::{
        AssignProcessToJobObject, CreateJobObjectW, JobObjectExtendedLimitInformation,
        SetInformationJobObject, JOBOBJECT_EXTENDED_LIMIT_INFORMATION,
        JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE,
    };
    use windows_sys::Win32::System::Threading::{
        GetCurrentProcess, OpenProcess, TerminateProcess, WaitForSingleObject, CREATE_NO_WINDOW,
        PROCESS_SYNCHRONIZE,
    };
    unsafe {
        let job = CreateJobObjectW(std::ptr::null(), std::ptr::null());
        if job.is_null() {
            return Err(std::io::Error::last_os_error());
        }
        let mut limits: JOBOBJECT_EXTENDED_LIMIT_INFORMATION = std::mem::zeroed();
        limits.BasicLimitInformation.LimitFlags = JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE;
        if SetInformationJobObject(
            job,
            JobObjectExtendedLimitInformation,
            (&limits as *const JOBOBJECT_EXTENDED_LIMIT_INFORMATION).cast(),
            std::mem::size_of_val(&limits) as u32,
        ) == 0
            || AssignProcessToJobObject(job, GetCurrentProcess()) == 0
        {
            let error = std::io::Error::last_os_error();
            CloseHandle(job);
            return Err(error);
        }
        // Deliberately keep the handle until process exit. Closing it here
        // would kill this helper before it can return the child's exit code.
    }
    // Holding the parent's process handle prevents PID reuse from confusing
    // this watch. A crashed app must not leave its engine or agent running.
    let parent_handle = unsafe { OpenProcess(PROCESS_SYNCHRONIZE, 0, parent) };
    if parent_handle.is_null() {
        return Err(std::io::Error::last_os_error());
    }
    let parent_handle = parent_handle as usize;
    std::thread::Builder::new()
        .name("parent-lifetime".into())
        .spawn(move || unsafe {
            let parent_handle = parent_handle as windows_sys::Win32::Foundation::HANDLE;
            WaitForSingleObject(parent_handle, u32::MAX);
            CloseHandle(parent_handle);
            TerminateProcess(GetCurrentProcess(), 1);
        })?;
    Command::new(program)
        .args(args)
        .creation_flags(CREATE_NO_WINDOW)
        .stdin(std::process::Stdio::inherit())
        .stdout(std::process::Stdio::inherit())
        .stderr(std::process::Stdio::inherit())
        .status()
}

#[cfg(test)]
mod tests {
    #[test]
    fn a_child_gets_the_environment_from_before_the_appimage() {
        let vars = [
            ("APPDIR", "/tmp/.mount_nurbX"),
            ("LD_LIBRARY_PATH", "/tmp/.mount_nurbX/usr/lib/:/tmp/.mount_nurbX/usr/lib/x86_64-linux-gnu/:"),
            ("PATH", "/tmp/.mount_nurbX/usr/bin/:/usr/local/bin:/usr/bin"),
            ("GDK_PIXBUF_MODULE_FILE", "/tmp/.mount_nurbX/usr/lib/gdk-pixbuf/loaders.cache"),
            ("XDG_DATA_DIRS", "/tmp/.mount_nurbX/usr/share/:/usr/local/share:/usr/share"),
            ("HOME", "/home/ada"),
            ("OTHER", "/tmp/nurbXY/usr/lib"),
        ]
        .map(|(k, v)| (k.to_string(), v.to_string()));
        let mut restored = super::restored("/tmp/.mount_nurbX/", vars.into_iter());
        restored.sort();
        let expected = [
            ("GDK_PIXBUF_MODULE_FILE", None),
            ("LD_LIBRARY_PATH", None),
            ("PATH", Some("/usr/local/bin:/usr/bin")),
            ("XDG_DATA_DIRS", Some("/usr/local/share:/usr/share")),
        ]
        .map(|(k, v)| (k.to_string(), v.map(str::to_string)));
        assert_eq!(restored, expected);

        // Manually extracted (non-.mount_) APPDIR still respects path boundaries.
        let extracted = [
            ("LD_LIBRARY_PATH", "/opt/nurb/usr/lib:/opt/nurb2/usr/lib"),
            ("OTHER", "/opt/nurb2/usr/lib"),
        ]
        .map(|(k, v)| (k.to_string(), v.to_string()));
        assert_eq!(
            super::restored("/opt/nurb", extracted.into_iter()),
            vec![("LD_LIBRARY_PATH".to_string(), Some("/opt/nurb2/usr/lib".to_string()))]
        );
    }

    // #670: an in-app update from an older AppImage leaves the earlier mount in
    // LD_LIBRARY_PATH and PATH alongside the new APPDIR.
    #[test]
    fn a_child_drops_leftover_mounts_from_an_earlier_appimage() {
        let vars = [
            ("APPDIR", "/tmp/.mount_nurb-lXXXXXX"),
            (
                "LD_LIBRARY_PATH",
                "/tmp/.mount_nurb-lXXXXXX/usr/lib/:/tmp/.mount_nurb-lYYYYYY/usr/lib/:/tmp/.mount_nurb.ZZZZZZ/usr/lib/:",
            ),
            (
                "PATH",
                "/tmp/.mount_nurb-lXXXXXX/usr/bin/:/tmp/.mount_nurb-lYYYYYY/usr/bin/:/usr/local/bin:/usr/bin",
            ),
            (
                "XDG_DATA_DIRS",
                "/tmp/.mount_nurb-lXXXXXX/usr/share/:/usr/share:/tmp/.mount_nurb-lYYYYYY/usr/share/:/usr/local/share",
            ),
            (
                "QT_PLUGIN_PATH",
                "/tmp/.mount_nurb-lXXXXXX/usr/lib/qt5/plugins/:/tmp/appimage_extracted_abcdef/usr/lib/qt5/plugins/",
            ),
            ("OTHER", "/tmp/nurb-data/usr/lib"),
        ]
        .map(|(k, v)| (k.to_string(), v.to_string()));
        let mut restored = super::restored("/tmp/.mount_nurb-lXXXXXX", vars.into_iter());
        restored.sort();
        let expected = [
            ("LD_LIBRARY_PATH", None),
            ("PATH", Some("/usr/local/bin:/usr/bin")),
            ("QT_PLUGIN_PATH", None),
            ("XDG_DATA_DIRS", Some("/usr/share:/usr/local/share")),
        ]
        .map(|(k, v)| (k.to_string(), v.map(str::to_string)));
        assert_eq!(restored, expected);

        // Custom TMPDIR mounts are stripped too, without touching sibling non-mounts.
        let custom_vars = [
            (
                "LD_LIBRARY_PATH",
                "/run/user/1000/tmp/.mount_cad.Ap111111/usr/lib:/run/user/1000/tmp/.mount_cad.Ap222222/usr/lib:/opt/custom/lib",
            ),
            ("KEEP", "/run/user/1000/tmp/not_a_mount/usr/lib"),
        ]
        .map(|(k, v)| (k.to_string(), v.to_string()));
        let restored_custom = super::restored("/run/user/1000/tmp/.mount_cad.Ap111111", custom_vars.into_iter());
        assert_eq!(
            restored_custom,
            vec![("LD_LIBRARY_PATH".to_string(), Some("/opt/custom/lib".to_string()))]
        );
    }

    #[cfg(unix)]
    #[test]
    fn relaunch_cwd_avoids_appimage_mounts() {
        let base = std::env::temp_dir().join(format!("nurb-relaunch-cwd-{}", std::process::id()));
        let old_mount = base.join(".mount_nurb-lOLD000").join("usr");
        let cur_mount = base.join(".mount_nurb-lNEW000");
        let home = base.join("home");
        std::fs::create_dir_all(&old_mount).unwrap();
        std::fs::create_dir_all(&cur_mount).unwrap();
        std::fs::create_dir_all(&home).unwrap();

        let appdir = cur_mount.to_str();
        // OWD inside an earlier AppImage mount falls back to HOME.
        assert_eq!(super::relaunch_cwd(appdir, Some(&old_mount), Some(&home)), home);
        // OWD outside any mount is preserved.
        assert_eq!(super::relaunch_cwd(appdir, Some(&home), Some(&base)), home);
        // Missing OWD and HOME fall back to /.
        let missing = base.join("missing");
        assert_eq!(
            super::relaunch_cwd(appdir, Some(&missing), Some(&missing)),
            std::path::PathBuf::from("/")
        );

        let _ = std::fs::remove_dir_all(&base);
    }

    // #643: an unset after a NAME=value was run as the command.
    #[cfg(unix)]
    #[test]
    fn env_runs_the_agent_whatever_order_the_variables_came_in() {
        let restored = [
            ("GTK_PATH", None),
            ("XDG_DATA_DIRS", Some("/usr/share")),
            ("PATH", Some("/usr/bin")),
            ("LD_LIBRARY_PATH", None),
        ]
        .map(|(k, v)| (k.to_string(), v.map(str::to_string)));
        let mut args = super::env_args(&restored);
        args.extend(["/bin/sh", "-c", "echo \"${LD_LIBRARY_PATH-unset} $XDG_DATA_DIRS\""].map(str::to_string));
        let output = std::process::Command::new("/usr/bin/env")
            .args(&args)
            .env("LD_LIBRARY_PATH", "/tmp/.mount_nurbX/usr/lib")
            .output()
            .unwrap();
        assert!(output.status.success(), "{}", String::from_utf8_lossy(&output.stderr));
        assert_eq!(String::from_utf8_lossy(&output.stdout).trim(), "unset /usr/share");
    }
}

/// Writes an executable a test runs at once. A `cp` child writes it, never this
/// process: another test thread forking while we held a write handle would pass
/// the handle to its child, and on Linux exec then fails with "Text file busy".
#[cfg(all(test, unix))]
pub(crate) fn write_script(path: &std::path::Path, contents: impl AsRef<[u8]>) {
    use std::os::unix::fs::PermissionsExt;
    let source = path.with_extension("src");
    std::fs::write(&source, contents).unwrap();
    assert!(std::process::Command::new("cp").arg(&source).arg(path).status().unwrap().success());
    std::fs::set_permissions(path, std::fs::Permissions::from_mode(0o755)).unwrap();
}
