//! When one of the engine's own files is gone, or the system will not open it. An
//! antivirus program quarantining python.exe is the usual cause on Windows, and
//! starting again cannot help until the file is back, so this kind of failure gets
//! its own words, its own report and no endless retries (NURB-DESKTOP-5).

use std::io;
use std::time::{Duration, Instant};

/// How long to wait before starting the engine again unasked, in case a scan was only
/// holding the file. After the last one, only the person's Try again starts it.
const WAITS: [Duration; 2] = [Duration::from_secs(10), Duration::from_secs(40)];

/// `act` on a file, again for a moment while Windows says no. It refuses to read, delete or replace a file that
/// another program has open in a certain way, and virus scanners and backups do that all the time, briefly.
pub fn patiently<T>(mut act: impl FnMut() -> io::Result<T>) -> io::Result<T> {
    let until = Instant::now() + Duration::from_secs(2);
    loop {
        match act() {
            // Access denied, in use, partly locked, and a folder whose last file is only on its way out.
            Err(e) if cfg!(windows) && matches!(e.raw_os_error(), Some(5 | 32 | 33 | 145)) && Instant::now() < until => {
                std::thread::sleep(Duration::from_millis(50));
            }
            said => return said,
        }
    }
}

/// Delete a whole folder of nurb's own, one that may not be there. A scanner that goes through thousands of files after an update holds one
/// after another for longer than a moment, and a file that somebody still reads stays in its folder until they are done with it.
/// What is deleted is taken up again each time, so it gets there.
pub fn clear(folder: &std::path::Path) -> io::Result<()> {
    clear_within(folder, Duration::from_secs(30))
}

fn clear_within(folder: &std::path::Path, patience: Duration) -> io::Result<()> {
    let until = Instant::now() + patience;
    loop {
        match std::fs::remove_dir_all(folder) {
            Err(e) if e.kind() == io::ErrorKind::NotFound && !folder.exists() => return Ok(()),
            // The same as above, and a file or a folder that went away on its own meanwhile.
            Err(e) if cfg!(windows) && matches!(e.raw_os_error(), Some(2 | 3 | 5 | 32 | 33 | 145)) && Instant::now() < until => {
                std::thread::sleep(Duration::from_millis(100));
            }
            said => return said,
        }
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq, serde::Serialize)]
#[serde(rename_all = "lowercase")]
pub enum FileFault {
    Missing,
    Denied,
}

impl FileFault {
    /// Reads what the system or Python said. The words are in the person's language, so
    /// the number decides, and Python's own messages are always English.
    pub fn read(said: &str) -> Option<Self> {
        // Application Control has its own message (#742).
        if said.contains("(os error 4551)") || said.contains("Application Control policy") {
            return None;
        }
        let code = |codes: &[u32]| codes.iter().any(|code| said.contains(&format!("(os error {code})")));
        // 0xc0000135 is Windows not finding a DLL the program itself needs.
        if code(&[2]) || cfg!(windows) && code(&[3]) || said.contains("No module named") || said.contains("0xc0000135") {
            return Some(Self::Missing);
        }
        let denied: &[u32] = if cfg!(windows) {
            // Access denied, in use by another program, and "contains a virus" twice.
            &[5, 32, 225, 226]
        } else {
            &[libc::EACCES as u32, libc::EPERM as u32]
        };
        (code(denied) || said.contains("DLL load failed")).then_some(Self::Denied)
    }

    /// The same for a failed setup step, except those that run the system's own curl and
    /// tar: a computer without them is not missing a part of nurb.
    pub fn in_setup(said: &str) -> Option<Self> {
        let step = said.split(':').next().unwrap_or_default();
        if step.contains("download") || step.contains("unpack") {
            return None;
        }
        Self::read(said)
    }

    /// For the places that show an error as one sentence, such as the chat. The window
    /// itself says more (`EngineFile.tsx`).
    pub fn message(self) -> String {
        let what = match self {
            Self::Missing => "Part of nurb is missing, so the engine can't start.",
            Self::Denied => "This computer won't open part of nurb, so the engine can't start.",
        };
        format!("{what} Your designs are safe. Open the nurb window and choose Try again.")
    }

    pub fn title(self) -> &'static str {
        match self {
            Self::Missing => "An engine file is missing",
            Self::Denied => "An engine file could not be opened",
        }
    }

    pub fn tag(self) -> &'static str {
        match self {
            Self::Missing => "missing",
            Self::Denied => "denied",
        }
    }
}

/// The number the system gave, which says more than the fault and names nobody.
pub fn os_code(said: &str) -> Option<&str> {
    let (_, rest) = said.split_once("(os error ")?;
    rest.split_once(')').map(|(code, _)| code)
}

/// An engine that cannot start because of a file, held so that everything asking for the
/// engine hears the same answer without starting it again.
pub struct Held {
    pub fault: FileFault,
    failures: usize,
    since: std::time::Instant,
}

impl Held {
    pub fn after(before: Option<&Held>, fault: FileFault) -> Self {
        Self { fault, failures: before.map_or(0, |held| held.failures) + 1, since: std::time::Instant::now() }
    }

    /// Whether the engine may be started without the person asking.
    pub fn due(&self) -> bool {
        self.due_after(self.since.elapsed())
    }

    fn due_after(&self, waited: Duration) -> bool {
        WAITS.get(self.failures - 1).is_some_and(|wait| waited >= *wait)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[cfg(windows)]
    #[test]
    fn a_file_held_for_a_moment_is_read_and_cleared_all_the_same() {
        use std::os::windows::fs::OpenOptionsExt;

        let dir = std::env::temp_dir().join(format!("nurb held {}", uuid::Uuid::new_v4()));
        let file = dir.join("connect.json");
        std::fs::create_dir_all(&dir).unwrap();
        std::fs::write(&file, "mine").unwrap();
        let hold = || {
            let held = std::fs::OpenOptions::new().read(true).share_mode(0).open(&file).unwrap();
            assert!(std::fs::read_to_string(&file).is_err() && std::fs::remove_file(&file).is_err());
            std::thread::spawn(move || {
                std::thread::sleep(Duration::from_millis(500));
                drop(held);
            })
        };
        let letting_go = hold();
        assert_eq!(patiently(|| std::fs::read_to_string(&file)).unwrap(), "mine");
        letting_go.join().unwrap();
        let letting_go = hold();
        patiently(|| std::fs::remove_dir_all(&dir)).unwrap();
        letting_go.join().unwrap();
        assert!(!dir.exists());
    }

    /// Longer than `patiently` waits, and in the way a scanner holds a file: it may be deleted, and stays until it is let go.
    #[cfg(windows)]
    #[test]
    fn a_folder_with_a_file_that_somebody_reads_is_cleared_when_they_are_done() {
        use std::os::windows::fs::OpenOptionsExt;

        let dir = std::env::temp_dir().join(format!("nurb read {}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(dir.join("lib")).unwrap();
        std::fs::write(dir.join("lib/python.dll"), "x").unwrap();
        let held = std::fs::OpenOptions::new().read(true).share_mode(0).open(dir.join("lib/python.dll")).unwrap();
        assert!(clear_within(&dir, Duration::from_millis(300)).is_err());
        let done = std::thread::spawn(move || {
            std::thread::sleep(Duration::from_secs(3));
            drop(held);
        });
        clear(&dir).unwrap();
        done.join().unwrap();
        assert!(!dir.exists());
    }

    #[test]
    fn a_folder_that_is_not_there_is_clear() {
        let asked = Instant::now();
        clear(&std::env::temp_dir().join(format!("nurb none {}", uuid::Uuid::new_v4()))).unwrap();
        assert!(asked.elapsed() < Duration::from_secs(1));
    }

    #[test]
    fn a_file_that_is_not_there_is_not_waited_for() {
        let asked = Instant::now();
        assert!(patiently(|| std::fs::read("no such file")).is_err());
        assert!(asked.elapsed() < Duration::from_secs(1));
    }

    #[test]
    fn a_missing_file_is_read_in_any_language() {
        for said in [
            "could not start the managed process: Das System kann die angegebene Datei nicht finden. (os error 2)",
            "could not start the serve: No such file or directory (os error 2)",
            "/env/bin/python: No module named nurb.serve",
            "the serve exited: exit code: 0xc0000135",
        ] {
            assert_eq!(FileFault::read(said), Some(FileFault::Missing), "{said}");
        }
    }

    #[test]
    fn a_blocked_file_is_not_called_missing() {
        assert_eq!(FileFault::read("ImportError: DLL load failed while importing OCP"), Some(FileFault::Denied));
        let code = if cfg!(windows) { 5 } else { libc::EACCES };
        assert_eq!(FileFault::read(&format!("could not start the serve: x (os error {code})")), Some(FileFault::Denied));
    }

    #[test]
    fn other_failures_keep_their_own_words() {
        for said in [
            "An Application Control policy has blocked this file. (os error 4551)",
            "Your library was saved by a newer nurb. Update nurb to open it.",
            "the serve did not become ready within 300s",
            "could not write (os error 28)",
        ] {
            assert_eq!(FileFault::read(said), None, "{said}");
        }
        assert_eq!(FileFault::in_setup("could not start the chat runtime download: gone (os error 2)"), None);
        assert_eq!(FileFault::in_setup("could not start the CAD engine warmup: gone (os error 2)"), Some(FileFault::Missing));
    }

    #[test]
    fn unasked_starts_wait_longer_and_then_stop() {
        let mut held = Held::after(None, FileFault::Missing);
        assert!(!held.due_after(Duration::from_secs(9)) && held.due_after(Duration::from_secs(10)));
        held = Held::after(Some(&held), FileFault::Missing);
        assert!(!held.due_after(Duration::from_secs(39)) && held.due_after(Duration::from_secs(40)));
        held = Held::after(Some(&held), FileFault::Missing);
        assert!(!held.due_after(Duration::from_secs(1_000_000)));
    }
}
