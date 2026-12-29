use super::*;
use std::{env, fs, process::Command};

// Run the real supervisor and engine in a child. Changing this process's
// environment would redirect unrelated tests running at the same time.
#[test]
#[ignore = "requires the Windows desktop binary and a synced engine checkout"]
fn windows_library_startup() {
    if let Some(root) = env::var_os("NURB_TEST_WINDOWS_PROFILE") {
        let root = PathBuf::from(root);
        assert_eq!(crate::env::home_dir().as_ref(), Some(&root));
        assert_eq!(env::var_os("APPDATA").unwrap(), root.join("Roaming"));
        let legacy = root.join(".config/nurb");
        let roaming = root.join("Roaming/nurb");
        let launcher = crate::env::Launcher::Checkout {
            repo: PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../../engine"),
        };
        let supervisor = Supervisor::new(launcher, root.clone(), "test".into());
        let upgrading = legacy.is_dir();
        assert_eq!(
            supervisor.home(),
            if upgrading { &legacy } else { &roaming }.as_path()
        );
        let info = supervisor.ensure().unwrap();
        supervisor.shutdown();
        assert_eq!(supervisor.home(), roaming);
        assert!(roaming.join("nurb.db").is_file());
        assert!(!legacy.exists());
        if upgrading {
            assert_eq!(info.token, "saved-token");
            assert_eq!(info.port.to_string(), env::var("NURB_TEST_PORT").unwrap());
        }
        return;
    }

    for upgrading in [false, true] {
        let root = env::temp_dir().join(format!("nurb profile {}", uuid::Uuid::new_v4()));
        fs::create_dir(&root).unwrap();
        let mut child = Command::new(env::current_exe().unwrap());
        child
            .args([
                "--ignored",
                "--exact",
                "supervisor::windows_home_tests::windows_library_startup",
            ])
            .env("NURB_TEST_WINDOWS_PROFILE", &root)
            .env("USERPROFILE", &root)
            .env("APPDATA", root.join("Roaming"))
            .env("UV_NO_SYNC", "1")
            .env_remove("NURB_DESKTOP_DATA")
            .env_remove("NURB_HOME")
            .env_remove("XDG_CONFIG_HOME");
        if upgrading {
            let legacy = root.join(".config/nurb");
            fs::create_dir_all(&legacy).unwrap();
            let port = TcpListener::bind(("127.0.0.1", 0))
                .unwrap()
                .local_addr()
                .unwrap()
                .port();
            child.env("NURB_TEST_PORT", port.to_string());
            let connect = serde_json::json!({"port": port, "token": "saved-token"});
            fs::write(legacy.join("connect.json"), connect.to_string()).unwrap();
        }
        let status = child.status().unwrap();
        assert!(status.success());
        assert!(root.join("Roaming/nurb/nurb.db").is_file());
        // What the engine had started may hold a file for a moment after it ended. Anything that stays longer is a real fault.
        patiently(|| fs::remove_dir_all(&root)).unwrap();
    }
}

/// A Windows session logoff aborts a newly spawned serve with
/// STATUS_DLL_INIT_FAILED_LOGOFF (0xc000026b). Starting the engine must not
/// retry into the shutting-down session or report a startup failure, while a
/// real failure (exit 1) still retries once and stays reportable (NURB-DESKTOP-5).
#[test]
fn windows_logoff_exit_during_startup_is_not_retried() {
    let root = env::temp_dir().join(format!("nurb-logoff-test-{}", uuid::Uuid::new_v4()));
    let data = root.join("data");
    fs::create_dir_all(&data).unwrap();

    let venv = data.join("env");
    let status = Command::new("uv")
        .args(["venv", "--no-project"])
        .arg(&venv)
        .status()
        .expect("uv venv");
    assert!(status.success());

    let pkg = venv.join("Lib").join("site-packages").join("nurb");
    fs::create_dir_all(&pkg).unwrap();
    fs::write(pkg.join("__init__.py"), "").unwrap();

    let run_case = |label: &str, exit_code: u32| -> (Result<Running, NotReady>, usize) {
        let home = root.join(label);
        fs::create_dir_all(&home).unwrap();
        fs::write(
            pkg.join("serve.py"),
            format!(
                "import ctypes, os, pathlib\nwith (pathlib.Path(os.environ['NURB_HOME']) / 'attempts').open('a', encoding='utf-8') as f:\n    f.write('1\\n')\nctypes.windll.kernel32.ExitProcess({exit_code})\n",
            ),
        )
        .unwrap();
        let supervisor = Supervisor {
            home: Some(home.clone()),
            ..Supervisor::new(
                crate::env::Launcher::Provisioned {
                    paths: crate::env::Paths::new(data.clone()),
                },
                data.clone(),
                "1.32.0".into(),
            )
        };
        // Mirror ensure(): enter Starting so publish_child accepts the child.
        supervisor.state.lock().unwrap().phase = Phase::Starting(None);
        let result = supervisor.start();
        let attempts = fs::read_to_string(home.join("attempts"))
            .unwrap_or_default()
            .lines()
            .count();
        (result, attempts)
    };

    let (logoff, logoff_attempts) = run_case("logoff", STATUS_DLL_INIT_FAILED_LOGOFF);
    let (crash, crash_attempts) = run_case("crash", 1);
    let _ = fs::remove_dir_all(&root);

    assert_eq!(logoff_attempts, 1, "logoff exit 0xc000026b must not retry");
    let logoff_err = logoff.err().expect("logoff exit must not succeed");
    assert_eq!(logoff_err, NotReady::ShuttingDown);
    assert!(!logoff_err.should_report());

    assert_eq!(crash_attempts, 2, "normal exit 1 must still retry once");
    let crash_err = crash.err().expect("exit 1 must fail");
    assert!(crash_err.should_report());
    assert!(
        crash_err.message().contains("exit code: 1"),
        "{}",
        crash_err.message()
    );
}

#[test]
fn windows_logoff_startup_exit_code_only_matches_0xc000026b() {
    assert!(windows_logoff_startup_exit_code(
        STATUS_DLL_INIT_FAILED_LOGOFF as i32
    ));
    for code in [
        0,
        1,
        2,
        0x4001_0004u32 as i32,
        0xC000_0142u32 as i32,
        0xC000_0005u32 as i32,
    ] {
        assert!(
            !windows_logoff_startup_exit_code(code),
            "unexpected logoff startup match for {code:#x}"
        );
    }
}

#[test]
fn shutdown_startup_failures_are_not_reported_to_sentry() {
    assert!(!NotReady::ShuttingDown.should_report());
    assert_eq!(NotReady::ShuttingDown.message(), "app is shutting down");
    assert!(NotReady::Exited("the serve exited: exit status: 1".into()).should_report());
    assert!(NotReady::TimedOut.should_report());
}
