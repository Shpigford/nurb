//! A small file of the app's own that is read once, at the start, and written back as a whole.
//!
//! On Windows nobody can read a file while a virus scanner or a backup has it. Taken for an empty one, the next save would leave
//! nothing else in it. So one that can't be read is never written over: what was in it is read as soon as it can be, and put
//! together with what came since. One that holds something else than it should is set aside, as `<name>.broken`.

use std::fs;
use std::io::{ErrorKind, Result};
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::time::{Duration, Instant};

use serde::de::DeserializeOwned;
use serde::Serialize;

/// How long the app waits at its start for whoever has the file, and how long for a save.
const AT_START: Duration = Duration::from_millis(if cfg!(test) { 60 } else { 2000 });
const AT_A_SAVE: Duration = Duration::from_millis(300);

pub struct KeptFile {
    file: PathBuf,
    /// Something is in it that nobody has read yet.
    unread: AtomicBool,
}

/// Again for a moment while another program has the file.
fn patiently<T>(wait: Duration, mut act: impl FnMut() -> Result<T>) -> Result<T> {
    let until = Instant::now() + wait;
    loop {
        match act() {
            Err(error) if error.kind() != ErrorKind::NotFound && Instant::now() < until => std::thread::sleep(Duration::from_millis(20)),
            done => return done,
        }
    }
}

impl KeptFile {
    /// The file, and what is in it: nothing while there is none, and for now also when it can't be read.
    pub fn open<T: DeserializeOwned + Default>(file: PathBuf) -> (Self, T) {
        let kept = Self { file, unread: AtomicBool::new(false) };
        let held = kept.read(AT_START);
        kept.unread.store(held.is_none(), Ordering::Relaxed);
        (kept, held.unwrap_or_default())
    }

    /// None when it can't be read.
    fn read<T: DeserializeOwned + Default>(&self, wait: Duration) -> Option<T> {
        let bytes = match patiently(wait, || fs::read(&self.file)) {
            Ok(bytes) => bytes,
            Err(error) if error.kind() == ErrorKind::NotFound => return Some(T::default()),
            Err(error) => {
                diagnostic!("[kept] could not read {}: {error}", self.file.display());
                return None;
            }
        };
        match serde_json::from_slice(&bytes) {
            Ok(held) => Some(held),
            Err(error) => {
                diagnostic!("[kept] {} is broken: {error}", self.file.display());
                let mut aside = self.file.clone().into_os_string();
                aside.push(".broken");
                patiently(wait, || fs::rename(&self.file, &aside)).ok().map(|()| T::default())
            }
        }
    }

    /// Whoever looks at what was in the file calls this first: when it couldn't be read before and can be now, `join` puts it into
    /// what is here since, and all of it is written down.
    pub fn catch_up<T: Serialize + DeserializeOwned + Default>(&self, now: &mut T, join: impl FnOnce(&mut T, T)) {
        if self.unread.load(Ordering::Relaxed) {
            if let Some(before) = self.read(Duration::ZERO) {
                join(now, before);
                self.unread.store(false, Ordering::Relaxed);
                self.save(now);
            }
        }
    }

    pub fn beside(&self, name: &str) -> PathBuf {
        self.file.with_file_name(name)
    }

    /// Writes it as a whole, after `catch_up`. While nobody could read what is in it, it stays as it is.
    pub fn save<T: Serialize>(&self, now: &T) {
        if self.unread.load(Ordering::Relaxed) {
            return;
        }
        // Write-then-rename so a crash mid-write never eats the store.
        let tmp = self.file.with_extension("json.tmp");
        let text = serde_json::to_string_pretty(now).expect("what the app keeps serializes");
        if let Err(error) = fs::write(&tmp, text).and_then(|()| patiently(AT_A_SAVE, || fs::rename(&tmp, &self.file))) {
            diagnostic!("[kept] could not save {}: {error}", self.file.display());
            let _ = fs::remove_file(&tmp);
        }
    }
}

#[cfg(test)]
pub mod held {
    //! Another program that has a file, so that nobody can read it: as on Windows, or by its rights elsewhere.
    use std::path::Path;

    pub struct Held {
        #[cfg(windows)]
        _file: std::fs::File,
        #[cfg(unix)]
        file: std::path::PathBuf,
    }

    #[cfg(windows)]
    pub fn hold(file: &Path) -> Held {
        use std::os::windows::fs::OpenOptionsExt;
        Held { _file: std::fs::OpenOptions::new().read(true).share_mode(0).open(file).unwrap() }
    }

    #[cfg(unix)]
    pub fn hold(file: &Path) -> Held {
        use std::os::unix::fs::PermissionsExt;
        std::fs::set_permissions(file, std::fs::Permissions::from_mode(0)).unwrap();
        Held { file: file.to_path_buf() }
    }

    #[cfg(unix)]
    impl Drop for Held {
        fn drop(&mut self) {
            use std::os::unix::fs::PermissionsExt;
            let _ = std::fs::set_permissions(&self.file, std::fs::Permissions::from_mode(0o600));
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::collections::BTreeMap;

    type Notes = BTreeMap<String, u32>;

    fn scratch(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!("nurb-kept-{name}-{}", std::process::id()));
        let _ = fs::remove_dir_all(&dir);
        fs::create_dir_all(&dir).unwrap();
        dir.join("notes.json")
    }

    fn join(now: &mut Notes, before: Notes) {
        for (name, value) in before {
            now.entry(name).or_insert(value);
        }
    }

    fn save(kept: &KeptFile, now: &mut Notes) {
        kept.catch_up(now, join);
        kept.save(now);
    }

    fn on_disk(file: &PathBuf) -> Notes {
        serde_json::from_slice(&fs::read(file).unwrap()).unwrap()
    }

    #[test]
    fn a_file_that_cant_be_read_is_never_written_over() {
        let file = scratch("held");
        fs::write(&file, r#"{"a": 1, "b": 2}"#).unwrap();
        let held = held::hold(&file);
        let (kept, mut now) = KeptFile::open::<Notes>(file.clone());
        assert!(now.is_empty());
        now.insert("b".into(), 3);
        save(&kept, &mut now);
        drop(held);
        assert_eq!(on_disk(&file), Notes::from([("a".into(), 1), ("b".into(), 2)]), "nothing is lost while it is held");
        // The next save finds it, and what came since counts more.
        now.insert("c".into(), 4);
        save(&kept, &mut now);
        let all = Notes::from([("a".into(), 1), ("b".into(), 3), ("c".into(), 4)]);
        assert_eq!((on_disk(&file), now.clone()), (all.clone(), all));
        // What is taken out from now on stays out.
        now.remove("a");
        save(&kept, &mut now);
        assert!(!on_disk(&file).contains_key("a"));
    }

    #[test]
    fn one_that_is_held_only_for_a_moment_is_read() {
        let file = scratch("moment");
        fs::write(&file, r#"{"a": 1}"#).unwrap();
        let held = held::hold(&file);
        let free = std::thread::spawn(move || {
            std::thread::sleep(Duration::from_millis(10));
            drop(held);
        });
        assert_eq!(KeptFile::open::<Notes>(file).1.len(), 1);
        free.join().unwrap();
    }

    #[test]
    fn a_broken_one_is_set_aside_and_a_missing_one_begins_empty() {
        let file = scratch("broken");
        fs::write(&file, r#"{"a": "#).unwrap();
        let (kept, mut now) = KeptFile::open::<Notes>(file.clone());
        now.insert("b".into(), 2);
        save(&kept, &mut now);
        assert_eq!(on_disk(&file).len(), 1);
        assert_eq!(fs::read_to_string(file.with_file_name("notes.json.broken")).unwrap(), r#"{"a": "#);
        fs::remove_file(&file).unwrap();
        assert!(KeptFile::open::<Notes>(file).1.is_empty());
    }
}
