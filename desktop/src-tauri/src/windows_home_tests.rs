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
        fs::remove_dir_all(root).unwrap();
    }
}
