//! Secrets on Linux: the desktop keyring through `secret-tool`, or a 0600 file
//! when no Secret Service answers (a headless session, a desktop without one).
//! The same calls as the Windows credential store, so every secret the app
//! keeps takes one path on both. Adapted from #499.

use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::Stdio;
use std::time::Duration;

/// What the keyring said. `Absent` means there is no Secret Service to ask at all,
/// and only then does the key live in a file. A keyring that is locked or slow is
/// `Unavailable`, which is an error: answering "no key" there would make a phone
/// pairing key anew and cut off every paired phone.
enum Keyring {
    Found(String),
    Missing,
    Done,
    Unavailable,
    Absent,
}

const LOCKED: &str = "The keyring did not answer. Unlock it (log in to the desktop) and try again.";

pub(crate) fn read(service: &str, account: &str) -> Result<Option<Vec<u8>>, String> {
    match secret_tool(&["lookup", "service", service, "account", account], None) {
        Keyring::Found(text) => return Ok(Some(text.into_bytes())),
        Keyring::Unavailable => return Err(LOCKED.into()),
        Keyring::Missing | Keyring::Done | Keyring::Absent => {}
    }
    // A key saved where no Secret Service ran, then or now.
    match std::fs::read(file(service, account)?) {
        Ok(bytes) => Ok(Some(bytes)),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(error) => Err(format!("could not read the saved key: {error}")),
    }
}

pub(crate) fn write(service: &str, account: &str, bytes: &[u8]) -> Result<(), String> {
    let text = std::str::from_utf8(bytes).map_err(|_| "the key is not valid text".to_string())?;
    let label = format!("--label=nurb {service}");
    match secret_tool(&["store", &label, "service", service, "account", account], Some(text)) {
        Keyring::Absent => write_private(&file(service, account)?, bytes).map_err(|error| format!("could not save the key: {error}")),
        Keyring::Done | Keyring::Found(_) => {
            // A key saved earlier without a keyring must not shadow this one.
            let _ = std::fs::remove_file(file(service, account)?);
            Ok(())
        }
        Keyring::Missing | Keyring::Unavailable => Err(LOCKED.into()),
    }
}

pub(crate) fn delete(service: &str, account: &str) -> Result<(), String> {
    if let Keyring::Unavailable = secret_tool(&["clear", "service", service, "account", account], None) {
        return Err(LOCKED.into());
    }
    match std::fs::remove_file(file(service, account)?) {
        Err(error) if error.kind() != std::io::ErrorKind::NotFound => Err(error.to_string()),
        _ => Ok(()),
    }
}

/// In a folder of its own under the user's data folder, not the app's, so the
/// app data a sync or a bug report might copy never holds it.
fn file(service: &str, account: &str) -> Result<PathBuf, String> {
    let data = std::env::var_os("XDG_DATA_HOME")
        .filter(|dir| !dir.is_empty())
        .map(PathBuf::from)
        .or_else(|| std::env::var_os("HOME").map(|home| PathBuf::from(home).join(".local/share")))
        .ok_or("there is no home folder to keep the key in")?;
    let name: String = format!("{service}-{account}")
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '.' || c == '-' { c } else { '_' })
        .collect();
    Ok(data.join("nurb-secrets").join(name))
}

/// A locked keyring can leave `secret-tool` waiting on an unlock prompt, and the
/// agent list asks on every window focus, so it gets five seconds.
fn secret_tool(args: &[&str], input: Option<&str>) -> Keyring {
    let spawned = crate::process::command("secret-tool")
        .args(args)
        .stdin(if input.is_some() { Stdio::piped() } else { Stdio::null() })
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn();
    let mut child = match spawned {
        Ok(child) => child,
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => return Keyring::Absent,
        Err(_) => return Keyring::Unavailable,
    };
    let wrote = match (input, child.stdin.take()) {
        (Some(text), Some(mut stdin)) => stdin.write_all(text.as_bytes()).is_ok(),
        _ => true,
    };
    for _ in 0..100 {
        match child.try_wait() {
            Ok(Some(status)) => {
                let Ok(out) = child.wait_with_output() else { return Keyring::Unavailable };
                let said = String::from_utf8_lossy(&out.stderr);
                // No Secret Service on the session bus: the file stands in for it.
                if said.contains("org.freedesktop.secrets") || said.contains("Could not connect") || said.contains("Cannot autolaunch") || said.contains("DBUS_SESSION_BUS_ADDRESS") {
                    return Keyring::Absent;
                }
                return match (wrote && status.success(), said.trim().is_empty()) {
                    (true, _) if input.is_none() && !out.stdout.is_empty() => Keyring::Found(String::from_utf8_lossy(&out.stdout).into_owned()),
                    (true, _) => Keyring::Done,
                    // lookup exits 1 with nothing on stderr when nothing is stored.
                    (false, true) => Keyring::Missing,
                    (false, false) => Keyring::Unavailable,
                };
            }
            Ok(None) => std::thread::sleep(Duration::from_millis(50)),
            Err(_) => return Keyring::Unavailable,
        }
    }
    let _ = child.kill();
    let _ = child.wait();
    Keyring::Unavailable
}

/// Written beside the old file and renamed over it, so a failed write keeps the
/// previous key.
fn write_private(file: &Path, bytes: &[u8]) -> std::io::Result<()> {
    use std::os::unix::fs::{DirBuilderExt, OpenOptionsExt};
    let dir = file.parent().ok_or(std::io::ErrorKind::InvalidInput)?;
    std::fs::DirBuilder::new().recursive(true).mode(0o700).create(dir)?;
    let name = file.file_name().ok_or(std::io::ErrorKind::InvalidInput)?.to_string_lossy();
    let staged = dir.join(format!(".{name}.{}.new", std::process::id()));
    let _ = std::fs::remove_file(&staged);
    let written = std::fs::OpenOptions::new()
        .write(true)
        .create_new(true)
        .mode(0o600)
        .open(&staged)
        .and_then(|mut out| out.write_all(bytes).and_then(|()| out.sync_all()));
    if let Err(error) = written {
        let _ = std::fs::remove_file(&staged);
        return Err(error);
    }
    std::fs::rename(&staged, file)
}

#[cfg(test)]
mod tests {
    #[test]
    fn a_saved_key_file_replaces_the_old_one_whole_and_only_its_owner_reads_it() {
        use std::os::unix::fs::PermissionsExt;
        let dir = std::env::temp_dir().join(format!("nurb-key-{}", std::process::id()));
        let file = dir.join("key");
        super::write_private(&file, b"first").unwrap();
        super::write_private(&file, b"second").unwrap();
        assert_eq!(std::fs::read_to_string(&file).unwrap(), "second");
        assert_eq!(std::fs::metadata(&file).unwrap().permissions().mode() & 0o777, 0o600);
        assert_eq!(std::fs::metadata(&dir).unwrap().permissions().mode() & 0o777, 0o700);
        assert_eq!(std::fs::read_dir(&dir).unwrap().count(), 1, "nothing staged is left beside it");
        std::fs::remove_dir_all(&dir).unwrap();
    }

    // Touches the real keyring, so it runs only when asked, as linux.yml does: cargo test linux_credentials -- --ignored
    #[test]
    #[ignore]
    fn linux_credentials_round_trip_and_delete() {
        let (service, account) = ("dev.nurb.desktop.test", "round trip");
        super::write(service, account, b"first").unwrap();
        super::write(service, account, b"second").unwrap();
        assert_eq!(super::read(service, account).unwrap().as_deref(), Some(&b"second"[..]));
        assert!(!super::file(service, account).unwrap().exists(), "the keyring has it, and no file stands in");
        super::delete(service, account).unwrap();
        assert_eq!(super::read(service, account).unwrap(), None);
    }
}
