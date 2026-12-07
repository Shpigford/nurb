//! Secrets belong to the signed-in Windows user's credential store, not the
//! library or a synced folder. This store does not isolate other processes
//! running under that same account.

use windows_sys::Win32::Foundation::{GetLastError, ERROR_NOT_FOUND};
use windows_sys::Win32::Security::Credentials::{
    CredDeleteW, CredFree, CredReadW, CredWriteW, CREDENTIALW, CRED_PERSIST_LOCAL_MACHINE,
    CRED_TYPE_GENERIC,
};

fn wide(value: &str) -> Result<Vec<u16>, String> {
    if value.contains('\0') {
        return Err("A credential name contains a null character.".into());
    }
    Ok(value.encode_utf16().chain(Some(0)).collect())
}

fn target(service: &str, account: &str) -> Result<Vec<u16>, String> {
    wide(&format!("{service}:{account}"))
}

struct ReadCredential(*mut CREDENTIALW);

impl Drop for ReadCredential {
    fn drop(&mut self) {
        // CredReadW allocates one block, including the blob it points to.
        unsafe { CredFree(self.0.cast()) };
    }
}

pub(crate) fn read(service: &str, account: &str) -> Result<Option<Vec<u8>>, String> {
    let name = target(service, account)?;
    let mut credential = std::ptr::null_mut();
    if unsafe { CredReadW(name.as_ptr(), CRED_TYPE_GENERIC, 0, &mut credential) } == 0 {
        let code = unsafe { GetLastError() };
        return if code == ERROR_NOT_FOUND {
            Ok(None)
        } else {
            Err(format!(
                "Windows Credential Manager could not read nurb's credential (error {code})."
            ))
        };
    }
    if credential.is_null() {
        return Err("Windows Credential Manager returned no credential.".into());
    }
    let kept = ReadCredential(credential);
    let value = unsafe { &*kept.0 };
    let bytes = if value.CredentialBlobSize == 0 {
        Vec::new()
    } else {
        if value.CredentialBlob.is_null() {
            return Err("Windows Credential Manager returned an unreadable credential.".into());
        }
        unsafe {
            std::slice::from_raw_parts(value.CredentialBlob, value.CredentialBlobSize as usize)
        }
        .to_vec()
    };
    Ok(Some(bytes))
}

pub(crate) fn write(service: &str, account: &str, bytes: &[u8]) -> Result<(), String> {
    let mut name = target(service, account)?;
    let mut user = wide(account)?;
    let length =
        u32::try_from(bytes.len()).map_err(|_| "The credential is too large.".to_string())?;
    let credential = CREDENTIALW {
        Type: CRED_TYPE_GENERIC,
        TargetName: name.as_mut_ptr(),
        CredentialBlobSize: length,
        CredentialBlob: bytes.as_ptr().cast_mut(),
        Persist: CRED_PERSIST_LOCAL_MACHINE,
        UserName: user.as_mut_ptr(),
        ..unsafe { std::mem::zeroed() }
    };
    if unsafe { CredWriteW(&credential, 0) } == 0 {
        let code = unsafe { GetLastError() };
        Err(format!(
            "Windows Credential Manager could not keep nurb's credential (error {code})."
        ))
    } else {
        Ok(())
    }
}

pub(crate) fn delete(service: &str, account: &str) -> Result<(), String> {
    let name = target(service, account)?;
    if unsafe { CredDeleteW(name.as_ptr(), CRED_TYPE_GENERIC, 0) } == 0 {
        let code = unsafe { GetLastError() };
        if code != ERROR_NOT_FOUND {
            return Err(format!(
                "Windows Credential Manager could not remove nurb's credential (error {code})."
            ));
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_credential_name_cannot_be_truncated_at_a_null() {
        assert!(target("nurb\0other", "key").is_err());
        assert!(target("nurb", "key\0other").is_err());
    }

    /// Opt in on a Windows development machine or isolated CI runner. This
    /// uses a unique target and never reads or replaces a real app credential.
    #[test]
    #[ignore = "writes an isolated Windows Credential Manager test entry"]
    fn windows_credentials_round_trip_and_delete() {
        let service = format!("dev.nurb.desktop.test.{}", uuid::Uuid::new_v4());
        struct Cleanup(String);
        impl Drop for Cleanup {
            fn drop(&mut self) {
                let _ = delete(&self.0, "test");
            }
        }
        let _cleanup = Cleanup(service.clone());
        assert_eq!(read(&service, "test").unwrap(), None);
        let secret = [0, 1, 2, 127, 128, 255];
        write(&service, "test", &secret).unwrap();
        assert_eq!(read(&service, "test").unwrap(), Some(secret.to_vec()));
        write(&service, "test", b"replacement").unwrap();
        assert_eq!(
            read(&service, "test").unwrap(),
            Some(b"replacement".to_vec())
        );
        delete(&service, "test").unwrap();
        assert_eq!(read(&service, "test").unwrap(), None);
    }
}
