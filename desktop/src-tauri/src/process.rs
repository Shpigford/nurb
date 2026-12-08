//! Child lifetime on each desktop platform. Unix uses process groups; Windows
//! enters a Job before starting the real child, so even early grandchildren
//! are owned and disappear when the app stops their helper.

use std::ffi::OsStr;
use std::process::Command;

pub const TERM: i32 = 15;
pub const KILL: i32 = 9;
pub const INTERRUPT: i32 = 2;
#[cfg_attr(target_os = "linux", allow(dead_code))]
const CHILD_FLAG: &str = "--nurb-managed-child";

#[cfg_attr(target_os = "linux", allow(dead_code))]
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
        command
    }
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
