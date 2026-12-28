//! What the computer remembers about its phones: who is paired, and the keys that make
//! this computer itself. The list is a file; release keys use the OS credential
//! store rather than the library. Windows protects them at rest under the user's
//! account; it does not provide macOS Keychain's per-application access control.

use std::path::{Path, PathBuf};

use base64::engine::general_purpose::URL_SAFE_NO_PAD as B64;
use base64::Engine;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};

use super::channel::{self, Key};

/// A paired phone. `key` is its identity; `join` is what the relay lets it in by.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Phone {
    pub id: String,
    pub name: String,
    pub key: String,
    pub join: String,
    pub paired_at: u64,
    pub last_seen: u64,
    /// Where an alert for it goes, once the person there asked for them.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub alerts: Option<Alerts>,
    /// Another computer running nurb, which uses this one's engine as its own.
    #[serde(default, skip_serializing_if = "std::ops::Not::not")]
    pub computer: bool,
}

/// Apple's or Google's name for one app on one phone. `env` is `android` for Google, and
/// otherwise which of Apple's servers knows it. Kept here and not at the relay, which is handed it with each alert.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct Alerts {
    pub token: String,
    pub env: String,
}

/// This computer's own identity.
#[derive(Clone)]
pub struct Identity {
    pub token: String,
    pub private: Key,
    pub public: Key,
}

#[derive(Serialize, Deserialize)]
struct Kept {
    token: String,
    private: String,
    public: String,
}

impl Identity {
    fn new() -> Result<Self, String> {
        let (private, public) = channel::new_identity()?;
        Ok(Self { token: b64(&random()?), private, public })
    }

    /// The relay room, which is the hash of the token that owns it.
    pub fn room(&self) -> Key {
        Sha256::digest(self.token.as_bytes()).into()
    }
}

pub fn b64(bytes: &[u8]) -> String {
    B64.encode(bytes)
}

pub fn unb64(text: &str) -> Result<Key, String> {
    B64.decode(text).ok().and_then(|bytes| bytes.try_into().ok()).ok_or("not a 32 byte key".into())
}

pub fn hex(bytes: &[u8]) -> String {
    bytes.iter().map(|byte| format!("{byte:02x}")).collect()
}

pub fn random() -> Result<Key, String> {
    let mut bytes = [0; 32];
    rustls::crypto::aws_lc_rs::default_provider()
        .secure_random
        .fill(&mut bytes)
        .map_err(|_| "no randomness from the system".to_string())?;
    Ok(bytes)
}

/// The letters a pairing code is made of: no 0 and O, 1 and I and L, or U and V side by side.
const LETTERS: &[u8] = b"ABCDEFGHJKMNPQRSTWXYZ23456789";

/// A new pairing code, six of the letters above.
pub fn new_code() -> Result<String, String> {
    let mut code = String::new();
    while code.len() < 6 {
        // Bytes past the last whole run of letters would favour the first few.
        for byte in random()? {
            if usize::from(byte) < 256 / LETTERS.len() * LETTERS.len() && code.len() < 6 {
                code.push(LETTERS[usize::from(byte) % LETTERS.len()] as char);
            }
        }
    }
    Ok(code)
}

/// A code as someone typed it, or None when it cannot be one.
pub fn tidy_code(typed: &str) -> Option<String> {
    let code: String = typed.chars().filter(|c| !c.is_whitespace() && *c != '-').collect::<String>().to_uppercase();
    (code.len() == 6 && code.bytes().all(|c| LETTERS.contains(&c))).then_some(code)
}

/// The secret a code stands for, the same on the computer that shows it and the device that types it.
pub fn code_secret(code: &str) -> Key {
    Sha256::new().chain_update("nurb-code-1").chain_update(code).finalize().into()
}

/// What the relay finds a code's computer by.
pub fn code_find(code: &str) -> String {
    hex(&Sha256::new().chain_update("nurb-find-1").chain_update(code).finalize())
}

/// Where the identity is kept.
pub enum Vault {
    /// The login Keychain on macOS, Credential Manager on Windows, the keyring on Linux.
    #[cfg_attr(debug_assertions, allow(dead_code))]
    System(&'static str),
    /// A debug build's scratch folder. A rebuilt debug app is a new program to the
    /// Keychain, which would stop every run on a permission dialog.
    #[cfg(debug_assertions)]
    File(PathBuf),
}

const ACCOUNT: &str = "this computer";

impl Vault {
    pub fn read(&self) -> Result<Option<Vec<u8>>, String> {
        match self {
            #[cfg(target_os = "macos")]
            Self::System(service) => {
                const NOT_FOUND: i32 = -25300;
                match security_framework::passwords::get_generic_password(service, ACCOUNT) {
                    Ok(bytes) => Ok(Some(bytes)),
                    Err(error) if error.code() == NOT_FOUND => Ok(None),
                    Err(error) => Err(format!("The Keychain would not give nurb its key: {error}")),
                }
            }
            #[cfg(any(windows, target_os = "linux"))]
            Self::System(service) => crate::credentials::read(service, ACCOUNT),
            #[cfg(not(any(target_os = "macos", windows, target_os = "linux")))]
            Self::System(_) => Err("This platform does not have a supported credential store for phone pairing.".into()),
            #[cfg(debug_assertions)]
            Self::File(path) => match std::fs::read(path) {
                Ok(bytes) => Ok(Some(bytes)),
                Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(None),
                Err(error) => Err(error.to_string()),
            },
        }
    }

    pub fn write(&self, bytes: &[u8]) -> Result<(), String> {
        match self {
            #[cfg(target_os = "macos")]
            Self::System(service) => security_framework::passwords::set_generic_password(service, ACCOUNT, bytes)
                .map_err(|error| format!("The Keychain would not keep nurb's key: {error}")),
            #[cfg(any(windows, target_os = "linux"))]
            Self::System(service) => crate::credentials::write(service, ACCOUNT, bytes),
            #[cfg(not(any(target_os = "macos", windows, target_os = "linux")))]
            Self::System(_) => Err("This platform does not have a supported credential store for phone pairing.".into()),
            #[cfg(debug_assertions)]
            Self::File(path) => std::fs::write(path, bytes).map_err(|error| error.to_string()),
        }
    }

    pub fn delete(&self) -> Result<(), String> {
        match self {
            #[cfg(target_os = "macos")]
            Self::System(service) => match security_framework::passwords::delete_generic_password(service, ACCOUNT) {
                Ok(()) => Ok(()),
                Err(error) if error.code() == -25300 => Ok(()),
                Err(error) => Err(format!("The Keychain would not remove nurb's key: {error}")),
            },
            #[cfg(any(windows, target_os = "linux"))]
            Self::System(service) => crate::credentials::delete(service, ACCOUNT),
            #[cfg(not(any(target_os = "macos", windows, target_os = "linux")))]
            Self::System(_) => Err("This platform does not have a supported credential store for phone pairing.".into()),
            #[cfg(debug_assertions)]
            Self::File(path) => match std::fs::remove_file(path) {
                Ok(()) => Ok(()),
                Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
                Err(error) => Err(error.to_string()),
            },
        }
    }

    /// The identity, made the first time it is wanted. One that cannot be read is an
    /// error and never replaced: a new one would cut off every paired phone.
    pub fn identity(&self) -> Result<Identity, String> {
        if let Some(bytes) = self.read()? {
            let kept: Kept = serde_json::from_slice(&bytes).map_err(|error| error.to_string())?;
            return Ok(Identity { token: kept.token, private: unb64(&kept.private)?, public: unb64(&kept.public)? });
        }
        let made = Identity::new()?;
        let kept = Kept { token: made.token.clone(), private: b64(&made.private), public: b64(&made.public) };
        self.write(&serde_json::to_vec(&kept).map_err(|error| error.to_string())?)?;
        Ok(made)
    }
}

pub struct Book {
    file: PathBuf,
    pub phones: Vec<Phone>,
    /// A phone was removed and the relay has not heard yet. Kept on disk, so a removal
    /// made offline still reaches it after nurb is opened again.
    pub owed: bool,
}

#[derive(Default, Serialize, Deserialize)]
struct Page {
    phones: Vec<Phone>,
    #[serde(default)]
    owed: bool,
}

impl Book {
    pub fn load(dir: &Path) -> Self {
        let file = dir.join("phones.json");
        let page: Page = std::fs::read(&file).ok().and_then(|text| serde_json::from_slice(&text).ok()).unwrap_or_default();
        Self { file, phones: page.phones, owed: page.owed }
    }

    /// Through a second file, so a crash mid-write cannot lose every phone.
    pub fn save(&self) -> Result<(), String> {
        let page = Page { phones: self.phones.clone(), owed: self.owed };
        let text = serde_json::to_vec_pretty(&page).map_err(|error| error.to_string())?;
        let next = self.file.with_extension("json.new");
        std::fs::write(&next, text)
            .and_then(|()| std::fs::rename(&next, &self.file))
            .map_err(|error| format!("nurb could not save its list of phones: {error}"))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn the_identity_is_made_once_and_never_replaced() {
        let dir = std::env::temp_dir().join(format!("nurb-vault-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        let vault = Vault::File(dir.join("key.json"));
        let first = vault.identity().unwrap();
        let again = vault.identity().unwrap();
        assert_eq!((first.room(), first.public), (again.room(), again.public));
        std::fs::write(dir.join("key.json"), "broken").unwrap();
        assert!(vault.identity().is_err());
        assert_eq!(std::fs::read(dir.join("key.json")).unwrap(), b"broken");
        std::fs::remove_dir_all(dir).unwrap();
    }

    /// The path release builds take. It writes to the login keychain, so it runs only when
    /// asked, as `.github/workflows/keychain.yml` does: `cargo test the_keychain -- --ignored`.
    #[test]
    #[ignore]
    #[cfg(target_os = "macos")]
    fn the_keychain_keeps_the_identity() {
        const SERVICE: &str = "dev.nurb.desktop.test";
        let _ = security_framework::passwords::delete_generic_password(SERVICE, ACCOUNT);
        let vault = Vault::System(SERVICE);
        let first = vault.identity().unwrap();
        assert_eq!(first.room(), vault.identity().unwrap().room());
        // As a session does: written over with something longer, read, and forgotten.
        let session = "ü".repeat(2000);
        vault.write(session.as_bytes()).unwrap();
        assert_eq!(vault.read().unwrap().as_deref(), Some(session.as_bytes()));
        vault.delete().unwrap();
        assert_eq!(vault.read().unwrap(), None);
        vault.delete().unwrap();
    }
}
