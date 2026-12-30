#![cfg(windows)]

// Use the actual application entrypoint: a libtest executable does not know
// the managed-child flag. Cargo also builds this binary for the unit tests.
use std::io::{BufRead, BufReader};
use std::path::PathBuf;
use std::process::{Child, Command, Stdio};
use std::time::{Duration, Instant};
use windows_sys::Win32::Foundation::{CloseHandle, HANDLE, WAIT_OBJECT_0};
use windows_sys::Win32::System::Threading::{
    OpenProcess, WaitForSingleObject, PROCESS_SYNCHRONIZE,
};

struct Running(Child);

impl Drop for Running {
    fn drop(&mut self) {
        let _ = self.0.kill();
        let _ = self.0.wait();
    }
}

struct Process(HANDLE);

impl Process {
    fn open(pid: u32) -> Self {
        let handle = unsafe { OpenProcess(PROCESS_SYNCHRONIZE, 0, pid) };
        assert!(
            !handle.is_null(),
            "open process {pid}: {}",
            std::io::Error::last_os_error()
        );
        Self(handle)
    }

    fn assert_stopped(&self) {
        assert_eq!(
            unsafe { WaitForSingleObject(self.0, 10_000) },
            WAIT_OBJECT_0,
            "child survived its owner"
        );
    }
}

impl Drop for Process {
    fn drop(&mut self) {
        unsafe {
            CloseHandle(self.0);
        }
    }
}

fn system_tool(name: &str) -> PathBuf {
    PathBuf::from(std::env::var_os("SystemRoot").unwrap())
        .join("System32")
        .join(name)
}

fn managed(parent: u32, program: impl AsRef<std::ffi::OsStr>) -> Command {
    let mut command = Command::new(env!("CARGO_BIN_EXE_nurb"));
    command
        .arg("--nurb-managed-child")
        .arg(parent.to_string())
        .arg(program);
    command
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::inherit());
    command
}

fn wait(child: &mut Child) -> std::process::ExitStatus {
    let until = Instant::now() + Duration::from_secs(10);
    loop {
        if let Some(status) = child.try_wait().unwrap() {
            return status;
        }
        assert!(Instant::now() < until, "managed process did not exit");
        std::thread::sleep(Duration::from_millis(10));
    }
}

fn reported_pid(child: &mut Child) -> u32 {
    let stdout = child.stdout.take().unwrap();
    let (tx, rx) = std::sync::mpsc::channel();
    std::thread::spawn(move || {
        let mut line = String::new();
        let read = BufReader::new(stdout).read_line(&mut line).map(|_| line);
        let _ = tx.send(read);
    });
    rx.recv_timeout(Duration::from_secs(15))
        .expect("child did not report its PID")
        .unwrap()
        .trim()
        .parse()
        .expect("child reported a non-PID")
}

#[test]
fn helper_returns_the_real_exit_status() {
    let mut child = Running(
        managed(std::process::id(), system_tool("cmd.exe"))
            .args(["/D", "/C", "exit 7"])
            .spawn()
            .unwrap(),
    );
    assert_eq!(wait(&mut child.0).code(), Some(7));
}

#[test]
fn killing_the_helper_terminates_its_grandchildren() {
    let powershell = system_tool("WindowsPowerShell/v1.0/powershell.exe");
    let script = "$p = Start-Process -FilePath $env:ComSpec -ArgumentList '/D /C ping -n 60 127.0.0.1 > nul' -WindowStyle Hidden -PassThru; [Console]::Out.WriteLine($p.Id); [Console]::Out.Flush(); Start-Sleep -Seconds 60";
    let mut helper = Running(
        managed(std::process::id(), powershell)
            .args([
                "-NoLogo",
                "-NoProfile",
                "-NonInteractive",
                "-Command",
                script,
            ])
            .spawn()
            .unwrap(),
    );
    let grandchild = Process::open(reported_pid(&mut helper.0));
    helper.0.kill().unwrap();
    wait(&mut helper.0);
    grandchild.assert_stopped();
}

#[test]
fn an_exited_app_cannot_leave_a_managed_process_running() {
    // The temporary parent represents the app disappearing unexpectedly.
    // Its OS handle is held by the helper before any actual child is started.
    let powershell = system_tool("WindowsPowerShell/v1.0/powershell.exe");
    let mut parent = Running(
        Command::new(&powershell)
            .args([
                "-NoLogo",
                "-NoProfile",
                "-NonInteractive",
                "-Command",
                "Start-Sleep -Seconds 60",
            ])
            .stdin(Stdio::null())
            .stdout(Stdio::null())
            .stderr(Stdio::null())
            .spawn()
            .unwrap(),
    );
    let mut helper = Running(
        managed(parent.0.id(), powershell)
            .args([
                "-NoLogo",
                "-NoProfile",
                "-NonInteractive",
                "-Command",
                "[Console]::Out.WriteLine($PID); [Console]::Out.Flush(); Start-Sleep -Seconds 60",
            ])
            .spawn()
            .unwrap(),
    );
    let child = Process::open(reported_pid(&mut helper.0));
    parent.0.kill().unwrap();
    wait(&mut parent.0);
    assert!(!wait(&mut helper.0).success());
    child.assert_stopped();
}

#[test]
fn a_missing_owner_fails_before_starting_the_command() {
    let mut child = Running(
        managed(u32::MAX, system_tool("cmd.exe"))
            .args(["/D", "/C", "exit 0"])
            .spawn()
            .unwrap(),
    );
    assert!(!wait(&mut child.0).success());
}

/// Another program may set SSLKEYLOGFILE for the whole computer, and the engine then can't start (#1444).
#[test]
fn a_child_gets_no_key_log_and_no_certificates_that_are_gone() {
    let here = std::env::current_exe().unwrap();
    let mut command = managed(std::process::id(), system_tool("cmd.exe"));
    command
        .args(["/D", "/C", "set"])
        .env("SSLKEYLOGFILE", r"C:\locked\keys.log")
        .env("SSL_CERT_FILE", r"C:\gone\company.pem")
        .env("REQUESTS_CA_BUNDLE", &here);
    let output = command.output().unwrap();
    let said = String::from_utf8_lossy(&output.stdout);
    assert!(output.status.success(), "{said}");
    assert!(!said.contains("SSLKEYLOGFILE=") && !said.contains("SSL_CERT_FILE="), "{said}");
    assert!(said.contains("REQUESTS_CA_BUNDLE="), "{said}");
}
