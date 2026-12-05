//! The Gemini API key on Linux: the desktop keyring through `secret-tool`, or a
//! 0600 file when no Secret Service answers. The file sits in a folder of its own,
//! not the app's data directory, because every agent sandbox binds that writable;
//! acp::sandbox hides this one.

use super::{GEMINI_KEYCHAIN_ACCOUNT, GEMINI_KEYCHAIN_SERVICE};
use std::io::Write;
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::time::Duration;

const ENTRY: [&str; 4] = ["service", GEMINI_KEYCHAIN_SERVICE, "account", GEMINI_KEYCHAIN_ACCOUNT];

pub(crate) fn secrets_dir() -> Option<PathBuf> {
    let data = std::env::var_os("XDG_DATA_HOME")
        .filter(|dir| !dir.is_empty())
        .map(PathBuf::from)
        .or_else(|| std::env::var_os("HOME").map(|home| PathBuf::from(home).join(".local/share")))?;
    Some(data.join("nurb-secrets"))
}

fn key_file() -> Result<PathBuf, String> {
    secrets_dir()
        .map(|dir| dir.join("gemini-api-key"))
        .ok_or_else(|| "there is no home folder to keep the Gemini API key in".to_string())
}

pub(crate) fn gemini_api_key() -> Result<String, String> {
    let key = match secret_tool("lookup", None) {
        Some(key) => key,
        None => std::fs::read_to_string(key_file()?).map_err(|_| "Gemini API key not found".to_string())?,
    };
    let key = key.trim().to_string();
    if key.is_empty() {
        Err("Gemini API key is empty".into())
    } else {
        Ok(key)
    }
}

pub(crate) fn save_gemini_api_key(key: &str) -> Result<(), String> {
    if key.contains(['\r', '\n']) {
        return Err("Gemini API key contains an invalid line break".into());
    }
    if secret_tool("store", Some(key)).is_some() {
        // A key saved earlier without a keyring must not shadow this one.
        let _ = key_file().map(std::fs::remove_file);
        return Ok(());
    }
    // A keyring that is only locked would answer with its old key once unlocked.
    let _ = secret_tool("clear", None);
    write_private(&key_file()?, key.as_bytes()).map_err(|error| format!("could not save the Gemini API key: {error}"))
}

pub(crate) fn delete_gemini_api_key() -> Result<(), String> {
    let _ = secret_tool("clear", None);
    match key_file().map(std::fs::remove_file) {
        Ok(Err(error)) if error.kind() != std::io::ErrorKind::NotFound => return Err(error.to_string()),
        _ => {}
    }
    gemini_api_key().is_err().then_some(()).ok_or_else(|| "the keyring kept the key".into())
}

/// A locked keyring can leave `secret-tool` waiting on an unlock prompt, and the
/// agent list asks on every window focus, so it gets five seconds.
fn secret_tool(action: &str, input: Option<&str>) -> Option<String> {
    let mut command = Command::new("secret-tool");
    command.arg(action);
    if action == "store" {
        command.arg("--label=nurb Gemini API key");
    }
    let mut child = command
        .args(ENTRY)
        .stdin(if input.is_some() { Stdio::piped() } else { Stdio::null() })
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .spawn()
        .ok()?;
    let wrote = match (input, child.stdin.take()) {
        (Some(text), Some(mut stdin)) => stdin.write_all(text.as_bytes()).is_ok(),
        _ => true,
    };
    for _ in 0..100 {
        match child.try_wait() {
            Ok(Some(status)) => {
                let out = child.wait_with_output().ok()?;
                return (wrote && status.success()).then(|| String::from_utf8_lossy(&out.stdout).into_owned());
            }
            Ok(None) => std::thread::sleep(Duration::from_millis(50)),
            Err(_) => return None,
        }
    }
    let _ = child.kill();
    let _ = child.wait();
    None
}

/// Written beside the old file and renamed over it, so a failed write keeps the
/// previous key.
pub(crate) fn write_private(file: &Path, bytes: &[u8]) -> std::io::Result<()> {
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
        let file = dir.join("gemini-api-key");
        super::write_private(&file, b"first").unwrap();
        super::write_private(&file, b"second").unwrap();
        assert_eq!(std::fs::read_to_string(&file).unwrap(), "second");
        assert_eq!(std::fs::metadata(&file).unwrap().permissions().mode() & 0o777, 0o600);
        assert_eq!(std::fs::metadata(&dir).unwrap().permissions().mode() & 0o777, 0o700);
        assert_eq!(std::fs::read_dir(&dir).unwrap().count(), 1, "nothing staged is left beside it");
        std::fs::remove_dir_all(&dir).unwrap();
    }
}
