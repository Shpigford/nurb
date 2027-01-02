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
/// How linux/outside-appimage.sh asks for a program that a plugin starts by name.
#[cfg_attr(not(target_os = "linux"), allow(dead_code))]
const OUTSIDE_FLAG: &str = "--nurb-outside-appimage";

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

/// Takes out of nurb's own environment what would break the programs it starts, so that every one
/// of them, started in whatever way, inherits it clean. Call before any thread starts.
pub fn clean_environment() {
    // Some programs set this for the whole computer, to a file only they may open. Python then fails at
    // every secure connection, and with it the engine (#1444). It holds the keys of those connections.
    std::env::remove_var("SSLKEYLOGFILE");
    // Companies need these, so they stay, unless nothing is there any more: curl and uv then trust nobody.
    for name in ["SSL_CERT_FILE", "SSL_CERT_DIR", "CURL_CA_BUNDLE", "REQUESTS_CA_BUNDLE"] {
        let gone = |value: std::ffi::OsString| std::env::split_paths(&value).all(|path| matches!(path.try_exists(), Ok(false)));
        if std::env::var_os(name).is_some_and(gone) {
            std::env::remove_var(name);
        }
    }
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
        let mut command = outside(program);
        command.process_group(0);
        command
    }
}

/// The one place that says what a program the app starts inherits: the system's own
/// environment, without the AppImage's. Everything below and `command` start here, and a
/// test keeps the rest of the app from making a Command of its own.
fn outside(program: impl AsRef<OsStr>) -> Command {
    let mut command = Command::new(program);
    for (name, value) in outside_appimage() {
        match value {
            Some(value) => command.env(name, value),
            None => command.env_remove(name),
        };
    }
    command
}

/// For a caller that reads a child as it runs. The program comes from `managed_args`.
pub fn async_command(program: impl AsRef<OsStr>) -> tokio::process::Command {
    outside(program).into()
}

/// An agent speaking ACP. The library's own `spawn_process` can add variables but not
/// remove any, and env(1) can't do it for us: on Ubuntu 26.04 it loads libsystemd, finds
/// the AppImage's older one and quits before it has removed anything.
pub fn agent(
    config: &agent_client_protocol::AcpAgentConfig,
) -> Result<(async_process::ChildStdin, async_process::ChildStdout, async_process::ChildStderr, async_process::Child), agent_client_protocol::Error> {
    let mut command = outside(config.command());
    command.args(config.arguments()).envs(config.environment());
    #[cfg(unix)]
    {
        use std::os::unix::process::CommandExt;
        command.process_group(0);
    }
    #[cfg(windows)]
    {
        use std::os::windows::process::CommandExt;
        command.creation_flags(windows_sys::Win32::System::Threading::CREATE_NO_WINDOW);
    }
    let mut command = async_process::Command::from(command);
    let mut child = command
        .stdin(std::process::Stdio::piped())
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped())
        .spawn()
        .map_err(agent_client_protocol::Error::into_internal_error)?;
    let pipe = agent_client_protocol::Error::internal_error;
    let stdin = child.stdin.take().ok_or_else(pipe)?;
    let stdout = child.stdout.take().ok_or_else(pipe)?;
    let stderr = child.stderr.take().ok_or_else(pipe)?;
    Ok((stdin, stdout, stderr, child))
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
            let mut own = restored(&appdir, std::env::vars_os().filter_map(|(k, v)| Some((k.into_string().ok()?, v.into_string().ok()?))));
            // `linux::use_system_videos` gives the web view a list of plugins of its own, and no other program may write in it.
            own.push(("GST_REGISTRY_1_0".into(), std::env::var("GST_REGISTRY_1_0").ok()));
            own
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

/// What the launcher sets with nothing of the image in the value. It overwrites them, so
/// what the person had is gone, and unset is what nearly everyone has.
const LAUNCHER_ONLY: [&str; 6] = ["APPDIR", "APPIMAGE", "ARGV0", "OWD", "GTK_THEME", "PYTHONDONTWRITEBYTECODE"];

#[cfg_attr(windows, allow(dead_code))]
fn restored(appdir: &str, vars: impl Iterator<Item = (String, String)>) -> Vec<(String, Option<String>)> {
    let appdir = appdir.trim_end_matches('/');
    if appdir.is_empty() {
        return Vec::new();
    }
    let inside = |entry: &str| is_appimage_mount_path(appdir, entry);
    vars.filter_map(|(name, value)| {
        if LAUNCHER_ONLY.contains(&name.as_str()) {
            return Some((name, None));
        }
        if !value.split(':').any(inside) {
            return None;
        }
        // The launcher's GTK script writes "<image>/usr/share:/usr/share:" before the
        // person's own list, so that one /usr/share is its own too.
        let value = match name.as_str() {
            "XDG_DATA_DIRS" => value.replacen(&format!("{appdir}/usr/share:/usr/share:"), "", 1),
            _ => value,
        };
        let kept: Vec<&str> = value.split(':').filter(|e| !e.is_empty() && !inside(e)).collect();
        Some((name, (!kept.is_empty()).then(|| kept.join(":"))))
    })
    .collect()
}

/// The Windows helper as argv, for a caller that builds its own command from it.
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
        (program, args)
    }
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

#[cfg_attr(windows, allow(dead_code))]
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

#[cfg_attr(windows, allow(dead_code))]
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
    #[cfg(target_os = "linux")]
    {
        use std::os::unix::process::CommandExt;
        let mut args = std::env::args_os().skip(1);
        if args.next().as_deref() != Some(OsStr::new(OUTSIDE_FLAG)) {
            return None;
        }
        let Some(program) = args.next() else {
            return Some(2);
        };
        let args: Vec<_> = args.collect();
        let path = outside_path();
        // exec only comes back when it failed.
        let mut error = outside(&program).env("PATH", &path).args(&args).exec();
        if program == "xdg-open" && error.kind() == std::io::ErrorKind::NotFound {
            error = outside("gio").env("PATH", &path).arg("open").args(&args).exec();
        }
        eprintln!("could not start {}: {error}", program.to_string_lossy());
        Some(127)
    }
    #[cfg(target_os = "macos")]
    {
        None
    }
}

/// The PATH without the image's folders, where linux/outside-appimage.sh is.
#[cfg(target_os = "linux")]
fn outside_path() -> String {
    match outside_appimage().iter().find(|(name, _)| name == "PATH") {
        Some((_, path)) => path.clone().unwrap_or_else(|| "/usr/local/bin:/usr/bin:/bin".into()),
        None => std::env::var("PATH").unwrap_or_default(),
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
            ("PYTHONPATH", "/tmp/.mount_nurbX/usr/share/pyshared/:/home/ada/python"),
            ("PYTHONDONTWRITEBYTECODE", "1"),
            ("GTK_THEME", "Adwaita:light"),
            ("HOME", "/home/ada"),
            ("OTHER", "/tmp/nurbXY/usr/lib"),
        ]
        .map(|(k, v)| (k.to_string(), v.to_string()));
        let mut restored = super::restored("/tmp/.mount_nurbX/", vars.into_iter());
        restored.sort();
        let expected = [
            ("APPDIR", None),
            ("GDK_PIXBUF_MODULE_FILE", None),
            ("GTK_THEME", None),
            ("LD_LIBRARY_PATH", None),
            ("PATH", Some("/usr/local/bin:/usr/bin")),
            ("PYTHONDONTWRITEBYTECODE", None),
            ("PYTHONPATH", Some("/home/ada/python")),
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
            ("APPDIR", None),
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

    // As the launcher leaves it: AppRun's entry, then its GTK script's two, then the person's.
    #[test]
    fn a_child_gets_the_persons_own_data_folders_back() {
        let dirs = |own: &str| {
            let value = format!("/tmp/.mount_nurbX/usr/share/:/tmp/.mount_nurbX/usr/share:/usr/share:{own}");
            super::restored("/tmp/.mount_nurbX", [("XDG_DATA_DIRS".to_string(), value)].into_iter()).remove(0).1
        };
        assert_eq!(dirs("/usr/share/ubuntu:/usr/share").as_deref(), Some("/usr/share/ubuntu:/usr/share"));
        assert_eq!(dirs(""), None);
    }

    /// A Command made anywhere else would hand its program the AppImage's libraries.
    #[test]
    fn only_this_file_makes_commands() {
        fn walk(folder: &std::path::Path, found: &mut Vec<String>) {
            for entry in std::fs::read_dir(folder).unwrap().map(|entry| entry.unwrap().path()) {
                let name = entry.file_name().unwrap().to_string_lossy().into_owned();
                if entry.is_dir() {
                    walk(&entry, found);
                } else if name.ends_with(".rs") && name != "process.rs" && !name.ends_with("tests.rs") {
                    let source = std::fs::read_to_string(&entry).unwrap();
                    let shipped = source.lines().take_while(|line| !(line.starts_with("mod ") && line.contains("tests {")));
                    for (at, line) in shipped.enumerate() {
                        // macOS's own tools, by their full path, never run beside an AppImage.
                        let mac = ["/usr/bin/sips", "/usr/sbin/scutil"].iter().any(|tool| line.contains(tool));
                        if !mac && (line.contains("Command::new(") || line.contains(".spawn_process()")) {
                            found.push(format!("{name}:{}", at + 1));
                        }
                    }
                }
            }
        }
        let mut found = Vec::new();
        walk(&std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("src"), &mut found);
        assert!(found.is_empty(), "start these through process.rs: {found:?}");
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
