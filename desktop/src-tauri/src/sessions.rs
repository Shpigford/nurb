use std::collections::hash_map::Entry;
use std::collections::HashMap;
use std::path::Path;
use std::sync::{Mutex, MutexGuard};

use serde::{Deserialize, Serialize};

use crate::kept::KeptFile;

/// The thin app-owned sidecar to the agent's session store: what ACP cannot
/// tell us about a session, keyed by its sessionId. The agent owns the
/// transcript, title, and timestamps; this only carries what the app itself
/// decided (which agent ran it, which part was on screen).
pub struct SessionStore {
    file: KeptFile,
    sessions: Mutex<HashMap<String, SessionMeta>>,
    part_chats_file: KeptFile,
    part_chats: Mutex<Vec<PartChat>>,
}

#[derive(Serialize, Deserialize, Clone, Default)]
#[serde(rename_all = "camelCase")]
pub struct SessionMeta {
    pub agent: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub part: Option<String>,
    /// The nurb version the session last took a prompt on.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub engine: Option<String>,
    /// Whether this conversation's turns are in the project's own transcript.
    /// Before the app stored every agent's turns, an ACP agent kept its own.
    #[serde(default)]
    pub stored: bool,
}

/// The conversation currently attached to a part. `None` is a durable
/// "start fresh": older sessions stay in history but must not reattach on the
/// next launch before the new conversation receives its first prompt.
#[derive(Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
struct PartChat {
    project: String,
    part: String,
    session_id: Option<String>,
    /// The id this session was filed under when nurb 1.34 to 1.43.1 lost track of it.
    /// Taking the repair back removes the entries that have one.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    moved_from: Option<String>,
}

/// Which chats lost their agent's session, as the engine reads it from the messages.
#[derive(Deserialize, Default)]
pub struct OldConversations {
    lost: Vec<OldConversation>,
    undone: Vec<OldConversation>,
}

#[derive(Deserialize)]
struct OldConversation {
    project: String,
    agent: String,
    chat: String,
    /// Every id the conversation may have been filed under since.
    chats: Vec<String>,
}

impl SessionStore {
    pub fn load(dir: &Path) -> Self {
        let (file, sessions) = KeptFile::open(dir.join("sessions.json"));
        let (part_chats_file, part_chats) = KeptFile::open(dir.join("part-chats.json"));
        Self {
            file,
            sessions: Mutex::new(sessions),
            part_chats_file,
            part_chats: Mutex::new(part_chats),
        }
    }

    /// The part on screen when the session last took a prompt; recorded per
    /// send so reopening the session can restore the viewer.
    pub fn record(&self, session_id: &str, agent: &str, project: &str, part: Option<String>) {
        {
            let mut sessions = self.sessions();
            let meta = sessions.entry(session_id.to_string()).or_default();
            meta.agent = agent.to_string();
            if part.is_some() {
                meta.part = part.clone();
            }
            self.file.save(&*sessions);
        }
        if let Some(part) = part {
            self.select_part_chat(project, &part, Some(session_id.to_string()));
        }
    }

    pub fn is_stored(&self, session_id: &str) -> bool {
        self.sessions().get(session_id).is_some_and(|meta| meta.stored)
    }

    /// Only a session already on file: a new entry here would read as one from an
    /// older nurb (see `engine_changed`).
    pub fn mark_stored(&self, session_id: &str) {
        let mut sessions = self.sessions();
        if let Some(meta) = sessions.get_mut(session_id).filter(|meta| !meta.stored) {
            meta.stored = true;
            self.file.save(&*sessions);
        }
    }

    /// Whether nurb changed since this session last took a prompt, recording
    /// `engine` as the version it is on now. An agent reads nurb's guide once, at
    /// the start of a conversation, so a resumed one still holds the guide of the
    /// version it began on. A session seen for the first time is new and current;
    /// one recorded before versions were kept began on an older nurb.
    pub fn engine_changed(&self, session_id: &str, engine: &str) -> bool {
        let mut sessions = self.sessions();
        let known = sessions.contains_key(session_id);
        let meta = sessions.entry(session_id.to_string()).or_default();
        if meta.engine.as_deref() == Some(engine) {
            return false;
        }
        meta.engine = Some(engine.to_string());
        self.file.save(&*sessions);
        known
    }

    pub fn part_of(&self, session_id: &str, project: &str) -> Option<String> {
        let part = self
            .sessions()
            .get(session_id)
            .and_then(|meta| meta.part.clone())?;
        let part_chats = self.part_chats();
        match part_chats
            .iter()
            .find(|chat| chat.project == project && chat.part == part)
        {
            Some(chat) if chat.session_id.as_deref() == Some(session_id) => Some(part),
            Some(_) => None,
            // Existing metadata predates the current-session pointer. Preserve
            // its old newest-session behavior until the user picks or clears it.
            None => Some(part),
        }
    }

    /// The session a part's chat should pick up after a relaunch, with the
    /// agent that ran it, since a session only resumes under its own agent.
    pub fn saved_chat(&self, project: &str, part: &str) -> Option<(String, String)> {
        let session_id = self
            .part_chats()
            .iter()
            .find(|chat| chat.project == project && chat.part == part)?
            .session_id
            .clone()?;
        let agent = self.sessions().get(&session_id)?.agent.clone();
        Some((session_id, agent))
    }

    pub fn select_part_chat(&self, project: &str, part: &str, session_id: Option<String>) {
        let mut part_chats = self.part_chats();
        match part_chats
            .iter_mut()
            .find(|chat| chat.project == project && chat.part == part)
        {
            Some(chat) => {
                if chat.session_id != session_id {
                    chat.moved_from = None;
                }
                chat.session_id = session_id;
            }
            None => part_chats.push(PartChat {
                project: project.to_string(),
                part: part.to_string(),
                session_id,
                moved_from: None,
            }),
        }
        self.part_chats_file.save(&*part_chats);
    }

    /// Gives a chat its agent's old session back, and nothing else: a chat that ever had
    /// one of its own, or was started over, stays as it is.
    pub fn repair(&self, old: OldConversations) {
        let sessions = self.sessions();
        let mut part_chats = self.part_chats();
        let before = part_chats.len();
        part_chats.retain(|entry| {
            entry.moved_from.is_none() || !old.undone.iter().any(|undone| undone.project == entry.project && undone.chat == entry.part)
        });
        let mut changed = part_chats.len() != before;
        for lost in old.lost {
            let of = |id: &str| part_chats.iter().find(|entry| entry.project == lost.project && entry.part == id);
            if lost.chats.iter().any(|id| of(id).is_some()) {
                continue;
            }
            let Some(session) = of(crate::acp::PROJECT_CHAT).and_then(|entry| entry.session_id.clone()) else { continue };
            // One an ACP agent kept for itself would bring its turns over again when it resumes.
            if !sessions.get(&session).is_some_and(|meta| meta.agent == lost.agent && meta.stored) {
                continue;
            }
            part_chats.push(PartChat {
                project: lost.project,
                part: lost.chat,
                session_id: Some(session),
                moved_from: Some(crate::acp::PROJECT_CHAT.into()),
            });
            changed = true;
        }
        if changed {
            self.part_chats_file.save(&*part_chats);
        }
    }

    fn sessions(&self) -> MutexGuard<'_, HashMap<String, SessionMeta>> {
        let mut sessions = self.sessions.lock().unwrap();
        self.file.catch_up(&mut *sessions, |now, before| {
            for (id, was) in before {
                match now.entry(id) {
                    Entry::Vacant(place) => _ = place.insert(was),
                    // It was used since, without what the file knew of it.
                    Entry::Occupied(mut place) => {
                        let meta = place.get_mut();
                        meta.part = meta.part.take().or(was.part);
                        meta.stored |= was.stored;
                    }
                }
            }
        });
        sessions
    }

    fn part_chats(&self) -> MutexGuard<'_, Vec<PartChat>> {
        let mut part_chats = self.part_chats.lock().unwrap();
        self.part_chats_file.catch_up(&mut *part_chats, |now, mut before| {
            before.retain(|was| !now.iter().any(|chat| chat.project == was.project && chat.part == was.part));
            before.append(now);
            *now = before;
        });
        part_chats
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;

    /// On Windows a virus scanner can have a file just as the app starts. Which chat belongs to which part is only written there.
    #[test]
    fn chats_of_a_file_that_couldnt_be_read_at_the_start_come_back() {
        let dir = std::env::temp_dir().join(format!("nurb-sessions-held-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let first = SessionStore::load(&dir);
        first.record("old", "claude", "shelf", Some("bracket".into()));
        first.mark_stored("old");
        first.record("older", "codex", "shelf", Some("rail".into()));
        let files = ["sessions.json", "part-chats.json"].map(|name| dir.join(name));
        let before = files.clone().map(|file| fs::read(file).unwrap());

        let held = files.clone().map(|file| crate::kept::held::hold(&file));
        let store = SessionStore::load(&dir);
        store.record("new", "codex", "shelf", Some("rail".into()));
        store.record("old", "claude", "shelf", None);
        drop(held);
        assert_eq!(files.map(|file| fs::read(file).unwrap()), before, "nothing was written over what nobody could read");

        assert_eq!(store.saved_chat("shelf", "bracket").unwrap().0, "old", "there again as soon as it can be read");
        store.record("newest", "codex", "lamp", Some("shade".into()));
        for store in [store, SessionStore::load(&dir)] {
            assert_eq!(store.saved_chat("shelf", "bracket").unwrap().0, "old");
            assert_eq!(store.saved_chat("shelf", "rail").unwrap().0, "new", "what the person did since counts");
            assert_eq!(store.saved_chat("lamp", "shade").unwrap().0, "newest");
            assert!(store.is_stored("old"));
        }
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn record_and_reload_roundtrip() {
        let dir = std::env::temp_dir().join(format!(
            "nurb-sessions-test-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        fs::create_dir_all(&dir).unwrap();
        let project = "bracket-box";

        let store = SessionStore::load(&dir);
        store.record("s1", "claude", project, Some("bracket".into()));
        // A part-less prompt must not erase the remembered part.
        store.record("s1", "claude", project, None);
        assert_eq!(store.part_of("s1", project).as_deref(), Some("bracket"));
        assert_eq!(store.part_of("missing", project), None);

        // Starting fresh suppresses the old conversation across reloads.
        store.select_part_chat(project, "bracket", None);
        assert_eq!(store.part_of("s1", project), None);

        let reloaded = SessionStore::load(&dir);
        assert_eq!(reloaded.part_of("s1", project), None);

        // The next real session becomes the durable conversation for the part.
        reloaded.record("s2", "codex", project, Some("bracket".into()));
        assert_eq!(reloaded.part_of("s2", project).as_deref(), Some("bracket"));
        assert_eq!(reloaded.part_of("s1", project), None);
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn a_lost_session_comes_back_only_where_there_is_none() {
        let dir = std::env::temp_dir().join(format!("nurb-sessions-repair-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let store = SessionStore::load(&dir);
        let old = |field: &str, project: &str| {
            let one = serde_json::json!([{ "project": project, "agent": "codex", "chat": "set", "chats": ["badge", "set"] }]);
            let mut all = serde_json::json!({ "lost": [], "undone": [] });
            all[field] = one;
            serde_json::from_value::<OldConversations>(all).unwrap()
        };
        let saved = |project: &str, chat: &str| store.saved_chat(project, chat).map(|(session, _)| session);
        for project in ["clear", "newer", "fresh", "unsaved"] {
            store.record(project, "codex", project, Some("//project".into()));
            if project != "unsaved" {
                store.mark_stored(project);
            }
        }
        store.record("later", "codex", "newer", Some("badge".into()));
        store.select_part_chat("fresh", "set", None);
        store.record("other", "claude", "agent", Some("//project".into()));
        let before = fs::read(dir.join("part-chats.json")).unwrap();
        for project in ["newer", "fresh", "unsaved", "agent", "gone"] {
            store.repair(old("lost", project));
            assert_eq!(saved(project, "set"), None, "{project}");
        }
        assert_eq!(fs::read(dir.join("part-chats.json")).unwrap(), before, "nothing to repair, nothing written");

        store.repair(old("lost", "clear"));
        store.repair(old("lost", "clear"));
        assert_eq!(saved("clear", "set").as_deref(), Some("clear"));
        assert_eq!(saved("clear", "//project").as_deref(), Some("clear"), "the old link stays");
        store.repair(old("undone", "clear"));
        assert_eq!(fs::read(dir.join("part-chats.json")).unwrap(), before);

        // A conversation the person started since is theirs, whatever is taken back.
        store.repair(old("lost", "clear"));
        store.record("theirs", "codex", "clear", Some("set".into()));
        store.repair(old("undone", "clear"));
        assert_eq!(saved("clear", "set").as_deref(), Some("theirs"));
        fs::remove_dir_all(dir).unwrap();
    }

    /// A new entry would read as a conversation from an older nurb, and the first
    /// prompt would tell the agent the app was updated.
    #[test]
    fn only_a_recorded_session_is_marked_stored() {
        let dir = std::env::temp_dir().join(format!("nurb-stored-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let store = SessionStore::load(&dir);
        store.mark_stored("s1");
        assert!(!store.is_stored("s1"));
        assert!(!store.engine_changed("s1", "1.17.0"));
        store.record("s1", "codex", "p1", Some("//project".into()));
        store.mark_stored("s1");
        assert!(SessionStore::load(&dir).is_stored("s1"));
        fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn an_update_between_prompts_is_reported_once() {
        let dir = std::env::temp_dir().join(format!("nurb-engine-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let store = SessionStore::load(&dir);
        // A new conversation reads the current guide on its own.
        assert!(!store.engine_changed("s1", "1.11.0"));
        store.record("s1", "claude", "p1", Some("bracket".into()));
        assert!(!store.engine_changed("s1", "1.11.0"));
        // Resumed after an update, and across a reload of the store.
        let reloaded = SessionStore::load(&dir);
        assert!(reloaded.engine_changed("s1", "1.12.0"));
        assert!(!reloaded.engine_changed("s1", "1.12.0"));
        // A session saved before versions were kept began on an older nurb.
        reloaded.record("old", "claude", "p1", Some("bracket".into()));
        let mut sessions = reloaded.sessions.lock().unwrap();
        sessions.get_mut("old").unwrap().engine = None;
        drop(sessions);
        assert!(reloaded.engine_changed("old", "1.12.0"));
        fs::remove_dir_all(dir).unwrap();
    }
}
