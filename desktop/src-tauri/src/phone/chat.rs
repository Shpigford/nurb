//! A conversation as a phone sees it. The turn runner owns it (turns.rs); this folds what
//! the runner holds into what fits on a phone, and the transcript into its rows.

use std::collections::HashSet;
use std::sync::{Arc, Mutex};
use std::time::Duration;

use serde_json::{json, Value};
use tokio::sync::{mpsc, Notify};

use super::host::{now, Later, Out};
use super::channel::Say;
use super::ops;
use crate::acp::ChatEvent;
use crate::agents::AgentKind;
use crate::turns::{Entry, Message, Phase, Project, Status};

/// Words arrive a few at a time, so they are gathered this long before they go out.
const GATHER: Duration = Duration::from_millis(120);

/// The rows one read gives, newest last.
const ROWS: usize = 200;

/// A message may carry 8 MB and a photo's small picture up to 400 KB, so the oldest
/// pictures give way.
const PICTURES: usize = 3 << 20;

/// Who answers here: the agent this conversation has, or the one a new one would get.
#[derive(Clone)]
pub struct Who {
    pub computer: String,
    pub agent: String,
}

pub fn agent(id: &str) -> Value {
    match AgentKind::parse(id) {
        Ok(kind) => json!({ "id": kind.id(), "label": kind.label(), "maker": kind.maker() }),
        Err(_) => json!({ "id": id, "label": id, "maker": id }),
    }
}

fn label(id: &str) -> String {
    AgentKind::parse(id).map_or_else(|_| id.to_string(), |kind| kind.label().to_string())
}

/// What the agent is doing, in the desktop's own words (chatItems.ts).
fn doing(entries: &[Entry]) -> Option<&'static str> {
    let mut running: Vec<(&str, &str)> = Vec::new();
    for entry in entries {
        match &entry.event {
            ChatEvent::ToolCall { id, title, status, .. } if !matches!(status.as_str(), "completed" | "failed") => {
                running.push((id, title));
            }
            ChatEvent::ToolCallUpdate { id, status: Some(status), .. } if matches!(status.as_str(), "completed" | "failed") => {
                running.retain(|(running, _)| running != id);
            }
            _ => {}
        }
    }
    let (_, title) = running.last()?;
    let tool = title.strip_prefix("mcp__nurb__").unwrap_or(title);
    let starts = |words: &[&str]| words.iter().any(|word| tool.starts_with(word));
    Some(match tool {
        "pin_spec" | "amend_spec" => "planning the part",
        "record_measurement" => "noting the sizes",
        "profile_object" => "checking the scan",
        "ask_found" => "checking which one you have",
        "read_page" => "reading the datasheet",
        "ask_measurement" => "asking for a size",
        "ask_tools" | "save_tools" => "checking what you can use",
        "find_photos" => "looking at the photos",
        "set_label" | "delete_label" => "labeling the part",
        "show" => "pointing at the part",
        "save_view" | "delete_view" => "saving a view of the part",
        "list_variants" | "save_variant" | "rename_variant" | "delete_variant" => "working on the part's saved sizes",
        "write_part_source" | "edit_part_source" | "write_shared_source" | "edit_shared_source" | "run_build" => "building the part",
        "export_document" => "drawing the pages",
        "reduce_filament" => "looking for a lighter version",
        _ if starts(&["render", "inspect", "check", "verify", "compare"]) => "checking the part",
        _ if starts(&["export", "slice"]) => "preparing the print",
        _ => "working",
    })
}

/// Why a turn did not finish, as something a person holding a phone can act on.
fn trouble(said: &str, who: &Who, label: &str) -> String {
    if said.contains("auth_required") {
        return format!("{label} is signed out on {}. Sign in there, then try again here.", who.computer);
    }
    if said.contains(crate::acp::MODEL_REFUSED) {
        return format!("{label} can’t use this model with your account. Choose another one in nurb on {}, then try again here.", who.computer);
    }
    if said.contains("claude_missing") {
        return format!("Claude Code is not installed on {}. Open nurb there to see how to install it.", who.computer);
    }
    if said.contains("claude_outdated") {
        return format!("Claude Code on {} is too old for nurb. Update it there, then try again here.", who.computer);
    }
    said.to_string()
}

fn is_image(path: &str) -> bool {
    matches!(
        std::path::Path::new(path)
            .extension()
            .and_then(|e| e.to_str())
            .map(str::to_ascii_lowercase)
            .as_deref(),
        Some("png" | "jpg" | "jpeg" | "gif" | "webp" | "heic" | "heif" | "tif" | "tiff" | "bmp" | "avif")
    )
}

fn is_scan(path: &str) -> bool {
    std::path::Path::new(path)
        .file_name()
        .and_then(|n| n.to_str())
        .is_some_and(|name| name.eq_ignore_ascii_case("scan.stl"))
}

fn message(message: &Message, phone: &str) -> Value {
    let photos = message.files.iter().filter(|file| is_image(file)).count();
    let files: Vec<String> = message
        .files
        .iter()
        .filter(|file| !is_image(file) && !is_scan(file))
        .filter_map(|file| std::path::Path::new(file).file_name().map(|n| n.to_string_lossy().into_owned()))
        .collect();
    json!({
        "id": message.id,
        "text": message.text,
        "photos": photos,
        "files": files,
        "mine": message.from.as_deref() == Some(phone),
    })
}

/// The conversation right now, less the finished blocks this phone was already given.
pub fn view(chat: &str, phone: &str, who: &Who, agent_id: &str, ((status, entries), returned): &((Status, Vec<Entry>), Vec<String>), given: &mut HashSet<String>) -> Value {
    let name = label(agent_id);
    let heard = entries.iter().map(|entry| entry.at).max().unwrap_or(0).max(status.since);
    let mut said = Vec::new();
    let mut notes = Vec::new();
    let mut text = "";
    for entry in entries {
        match (&entry.event, &entry.row) {
            (ChatEvent::Prose { text }, Some(row)) if given.insert(row.clone()) => said.push(json!({ "id": row, "text": text })),
            (ChatEvent::AgentText { text: streaming }, _) => text = streaming,
            (ChatEvent::Note { text }, _) => notes.push(text),
            _ => {}
        }
    }
    // Somebody's own stop is not a thing that went wrong.
    let (stopped, wrong) = (status.trouble.as_ref()).map_or((None, None), |said| if said.starts_with("Stopped") { (Some(said), None) } else { (None, Some(said)) });
    notes.extend(stopped);
    json!({
        "chat": chat,
        "agent": agent(agent_id),
        "phase": match status.phase {
            Phase::Idle => "idle",
            Phase::Restoring => "restoring",
            Phase::Starting => "starting",
            Phase::Running => "working",
            Phase::Stopping => "stopping",
        },
        "doing": doing(entries),
        // Not a time: the two clocks need not agree.
        "quiet_s": now().saturating_sub(heard) / 1000,
        "current": status.current.as_ref().map(|current| message(current, phone)),
        "queue": status.queue.iter().map(|waiting| message(waiting, phone)).collect::<Vec<_>>(),
        "returned": returned,
        "questions": status.permissions.iter().map(|asked| json!({
            "id": asked.id,
            "title": if asked.title.starts_with(&format!("{name} ")) { asked.title.clone() } else { format!("{name} wants to use: {}", asked.title) },
            "options": asked.options,
        })).collect::<Vec<_>>(),
        "trouble": wrong.map(|said| trouble(said, who, &name)),
        "retry": status.retry,
        "said": said,
        "text": text,
        "notes": notes,
    })
}

/// One phone watching one conversation, until dropped.
pub struct Watching {
    pub chat: String,
    pub project: Arc<Project>,
    watcher: u32,
    telling: tokio::task::JoinHandle<()>,
    /// The request that opened it, until it has its answer.
    opening: Arc<Mutex<Option<u32>>>,
    conn: u32,
    out: mpsc::UnboundedSender<Out>,
}

impl Watching {
    /// Starts watching, and answers request `id` with what the phone should show first once
    /// `part_chat` says whose conversation it is. Its None follows the one the computer has
    /// on screen, for a phone that names no part.
    pub fn start(project: Arc<Project>, chat: String, part_chat: Later<Option<Option<String>>>, phone: String, who: Who, conn: u32, id: u32, out: mpsc::UnboundedSender<Out>) -> Self {
        let stirred = Arc::new(Notify::new());
        let stir = stirred.clone();
        // Called with the conversation locked, so it only says that something changed.
        let watcher = project.watch(Box::new(move |_| stir.notify_one()));
        let opening = Arc::new(Mutex::new(Some(id)));
        let (watched, of, opened, to) = (project.clone(), chat.clone(), opening.clone(), out.clone());
        let telling = tokio::spawn(async move {
            let target = part_chat.await;
            let mut given = HashSet::new();
            let mut see = || {
                let seen = (watched.now(), watched.returned(&phone));
                let answering = match &target {
                    Some(chat) => watched.agent_for(chat.as_deref()),
                    None => (seen.0).0.agent.clone(),
                };
                view(&chat, &phone, &who, answering.as_deref().unwrap_or(&who.agent), &seen, &mut given)
            };
            let mut last = see();
            // The answer before any event, so the first view is on the socket before anything that changes in it.
            let Some(id) = opened.lock().unwrap().take() else { return };
            if to.send(Out { conn, say: ops::reply(id, Ok(last.clone())), answers: true }).is_err() {
                return;
            }
            loop {
                stirred.notified().await;
                tokio::time::sleep(GATHER).await;
                let mut next = see();
                if next == last {
                    continue;
                }
                let event = json!({ "ev": "chat", "data": next });
                if to.send(Out { conn, say: Say::Json(event), answers: false }).is_err() {
                    return;
                }
                next["said"] = json!([]);
                last = next;
            }
        });
        Self { chat: of, project, watcher, telling, opening, conn, out }
    }
}

impl Drop for Watching {
    fn drop(&mut self) {
        self.telling.abort();
        self.project.unwatch(self.watcher);
        // A phone waits for every answer, also to a conversation it already left.
        if let Some(id) = self.opening.lock().unwrap().take() {
            let closed = ops::trouble("closed", "Another conversation was opened.");
            let _ = self.out.send(Out { conn: self.conn, say: ops::reply(id, Err(closed)), answers: true });
        }
    }
}

/// The transcript as a phone shows it: what was said, the plan, a size that changed, and a
/// part that was written. The steps in between stay on the computer, as they do there.
pub fn history(read: &Value, after: i64, lost: &[&str]) -> Value {
    let all = read["messages"].as_array().map(Vec::as_slice).unwrap_or_default();
    let seq = |row: &Value| row["sequence_number"].as_i64().unwrap_or(0);
    let last = all.iter().map(seq).max().unwrap_or(0);
    let mut room = PICTURES;
    // Reserve space for the open questions before spending the picture budget on older photos.
    let asks: Vec<_> = all.iter().filter(|row| row["payload"]["type"] == "ask")
        .filter_map(|row| asked(row, &mut room)).collect();
    let mut rows: Vec<Value> = all
        .iter()
        .rev()
        .filter(|row| seq(row) > after)
        .filter_map(|row| shown(row, &mut room))
        .take(ROWS)
        .collect();
    rows.reverse();
    // This computer does not have these, and will not send them.
    let lost: Vec<_> = lost.iter().filter(|id| !all.iter().any(|row| row["id"] == **id)).collect();
    json!({
        "rows": rows,
        "asks": asks,
        "lost": lost,
        "last": last,
        "sizes": read["measurements"].as_array().map_or(0, Vec::len),
        "planned": !read["spec"].is_null(),
    })
}

/// A size the agent asked for, while its card is still of use: open, or answered and not
/// yet on its way to the agent with the others.
fn asked(row: &Value, room: &mut usize) -> Option<Value> {
    let ask = &row["payload"]["ask"];
    let open = ask["state"] == "open";
    if !open && (ask["state"] == "dropped" || ask["told"] == true) {
        return None;
    }
    let mut card = json!({
        "id": row["id"],
        "name": super::ops::words(ask["name"].as_str().unwrap_or_default()),
        "measure": ask["measure"],
        "why": ask["why"],
        "unit": ask["unit"],
        "guess_mm": ask["guess_mm"],
        "open": open,
        "guessed": ask["state"] == "guessed",
        "mm": ask["value_mm"],
    });
    if let Some(diagram) = ask["diagram"].as_str().filter(|data| open && data.len() <= *room) {
        *room -= diagram.len();
        card["diagram"] = json!(diagram);
    }
    Some(card)
}

fn shown(row: &Value, room: &mut usize) -> Option<Value> {
    let payload = &row["payload"];
    let mut out = json!({ "id": row["id"], "seq": row["sequence_number"] });
    match payload["type"].as_str() {
        Some("spec") => {
            let spec = &payload["spec"];
            out["plan"] = json!({
                "summary": spec["summary"],
                "sizes": spec["dimensions"].as_array().into_iter().flatten().map(|size| json!({
                    "name": super::ops::words(size["name"].as_str().unwrap_or_default()),
                    "mm": size["value_mm"],
                    "source": if size["provisional"] == true { "A guess until it is measured" } else { source(size) },
                    "guess": size["provisional"] == true,
                })).collect::<Vec<_>>(),
                "done_when": spec["acceptance"].as_array().into_iter().flatten().map(|item| item["criterion"].clone()).collect::<Vec<_>>(),
            });
            return Some(out);
        }
        Some("measurement") => {
            let size = &payload["measurement"];
            let (was, is) = (size["previous_value_mm"].as_f64()?, size["value_mm"].as_f64()?);
            if was == is {
                return None;
            }
            out["size"] = json!({ "name": super::ops::words(size["name"].as_str().unwrap_or_default()), "was": was, "mm": is });
            return Some(out);
        }
        Some("part_written") => {
            out["part"] = payload["part_id"].clone();
            return Some(out);
        }
        // The phones have no card for this one, so it reads as a question to answer in words.
        Some("tools") => {
            let offered: Vec<_> = payload["offered"].as_array().into_iter().flatten().filter_map(Value::as_str).collect();
            out["mine"] = json!(false);
            let names = offered.join(", ").to_lowercase().replace("cnc", "CNC").replace("cricut", "Cricut").replace("shaper origin", "Shaper Origin").replace("3d", "3D");
            out["text"] = json!(if payload["printers"].as_array().is_some_and(|saved| !saved.is_empty()) {
                format!("What can you use for this, besides your printer? For example: {names}. Answer in your own words, or say you only have a printer. nurb asks this once.")
            } else {
                format!("What can you use for this? For example: {names}. Answer in your own words. nurb asks this once.")
            });
            out["agent"] = row["agent"].as_str().map_or(Value::Null, |agent| json!(label(agent)));
            out["files"] = json!([]);
            return Some(out);
        }
        // The same for what nurb asks with pictures on the computer, like the ways a new system could hold together.
        Some("step") if payload["step"]["asks"].is_string() => {
            out["mine"] = json!(false);
            out["text"] = payload["step"]["asks"].clone();
            out["agent"] = row["agent"].as_str().map_or(Value::Null, |agent| json!(label(agent)));
            out["files"] = json!([]);
            return Some(out);
        }
        Some(_) if row["content"].as_str().is_none_or(str::is_empty) => return None,
        _ => {}
    }
    let files = row["files"].as_array().map(Vec::as_slice).unwrap_or_default();
    let text = row["content"].as_str().unwrap_or_default();
    let role = row["role"].as_str().unwrap_or_default();
    if role == "event" && !text.is_empty() {
        // What the person did on the part, on the computer. Theirs, so no agent signs it.
        out["mine"] = json!(false);
        out["text"] = json!(text);
        out["agent"] = json!("You");
        out["files"] = json!([]);
        return Some(out);
    }
    if !matches!(role, "user" | "assistant") || (text.is_empty() && files.is_empty()) {
        return None;
    }
    out["mine"] = json!(role == "user");
    if row["from_library"].is_string() {
        out["from_library"] = json!(true);
    }
    out["text"] = json!(text);
    out["agent"] = row["agent"].as_str().map_or(Value::Null, |agent| json!(label(agent)));
    let pictures = row["thumbnails"].as_array().map(Vec::as_slice).unwrap_or_default();
    out["files"] = files
        .iter()
        .enumerate()
        .map(|(at, name)| {
            let picture = pictures.get(at).and_then(Value::as_str).and_then(|picture| picture.split_once("base64,")).map(|(_, data)| data);
            let picture = picture.filter(|data| data.len() <= *room);
            *room -= picture.map_or(0, str::len);
            json!({ "name": name, "picture": picture })
        })
        .collect();
    Some(out)
}

/// Where a size came from, in the desktop card's words (SpecCard.tsx).
fn source(size: &Value) -> &'static str {
    let how = size["how"].as_str().unwrap_or_default().to_lowercase();
    let says = |words: &[&str]| how.split(|c: char| !c.is_alphanumeric()).any(|word| words.contains(&word));
    match size["source"].as_str() {
        Some("standard") => "Published",
        Some("measured") => "You measured",
        Some("found") => "Found",
        Some("asked") => "You told us",
        Some(_) => "Rule of thumb",
        // Plans from before the source was kept say it in prose.
        None if says(&["caliper", "measured", "ruler", "tape"]) => "You measured",
        None if says(&["user", "stated", "asked", "said", "told"]) => "You told us",
        None if says(&["standard", "spec", "published", "listing", "datasheet", "nominal"]) => "Published",
        None => "Rule of thumb",
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn diagrams_travel_only_with_open_questions_and_within_budget() {
        let mut row = json!({"payload":{"ask":{"state":"open","diagram":"abcd"}}});
        let mut room = 4;
        assert_eq!(asked(&row, &mut room).unwrap()["diagram"], "abcd");
        assert!(asked(&row, &mut room).unwrap()["diagram"].is_null());
        row["payload"]["ask"]["state"] = json!("measured");
        assert!(asked(&row, &mut 4).unwrap()["diagram"].is_null());
    }

    #[test]
    fn a_phone_gets_what_was_said_and_the_cards_and_not_the_steps() {
        let read = json!({
            "measurements": [{ "name": "cable" }], "spec": { "summary": "x" },
            "messages": [
                { "id": "1", "sequence_number": 1, "role": "user", "content": "a clip", "files": ["pasted-image.jpg"], "thumbnails": ["data:image/jpeg;base64,AAAA"] },
                { "id": "2", "sequence_number": 2, "role": "event", "content": null, "payload": { "type": "step", "step": { "input": "secret" } } },
                { "id": "3", "sequence_number": 3, "role": "event", "content": null, "payload": { "type": "measurement", "measurement": { "name": "cable", "value_mm": 6.0, "previous_value_mm": null } } },
                { "id": "4", "sequence_number": 4, "role": "event", "content": null, "payload": { "type": "spec", "spec": {
                    "summary": "A clip.", "acceptance": [{ "criterion": "It holds." }],
                    "dimensions": [{ "name": "cable_width", "value_mm": 6.0, "how": "the user said so", "provisional": false },
                                   { "name": "hole", "value_mm": 4.0, "how": "guess", "source": "doctrine", "provisional": true }] } } },
                { "id": "5", "sequence_number": 5, "role": "event", "content": null, "payload": { "type": "measurement", "measurement": { "name": "cable", "value_mm": 7.0, "previous_value_mm": 6.0 } } },
                { "id": "6", "sequence_number": 6, "role": "assistant", "content": "Done.", "agent": "codex", "from_library": "l6" },
                { "id": "7", "sequence_number": 7, "role": "assistant", "content": null, "payload": { "type": "ask", "ask": { "name": "old", "state": "measured", "told": true } } },
                { "id": "8", "sequence_number": 8, "role": "assistant", "content": null, "payload": { "type": "ask", "ask": { "name": "other", "state": "dropped", "told": false } } },
                { "id": "9", "sequence_number": 9, "role": "assistant", "content": null, "payload": { "type": "ask", "ask": {
                    "name": "rail_width", "measure": "Across it.", "why": "It slides.", "unit": "in", "guess_mm": 25.0, "state": "open", "value_mm": null, "told": false } } },
            ],
        });
        let all = history(&read, 0, &["6", "x"]);
        let ids: Vec<_> = all["rows"].as_array().unwrap().iter().map(|row| row["id"].as_str().unwrap()).collect();
        assert_eq!(ids, ["1", "4", "5", "6"]);
        assert_eq!((&all["last"], &all["sizes"], &all["planned"]), (&json!(9), &json!(1), &json!(true)));
        // Even when nothing new was said, because an answer changes a row read before.
        assert_eq!(history(&read, 9, &[])["asks"], json!([{
            "id": "9", "name": "Rail width", "measure": "Across it.", "why": "It slides.", "unit": "in",
            "guess_mm": 25.0, "open": true, "guessed": false, "mm": null }]));
        assert_eq!(all["rows"][0]["files"], json!([{ "name": "pasted-image.jpg", "picture": "AAAA" }]));
        assert_eq!(all["rows"][1]["plan"]["sizes"][0], json!({ "name": "Cable width", "mm": 6.0, "source": "You told us", "guess": false }));
        assert_eq!(all["rows"][1]["plan"]["sizes"][1]["source"], "A guess until it is measured");
        assert_eq!(all["rows"][3]["agent"], "ChatGPT");
        assert_eq!((&all["rows"][3]["from_library"], &all["rows"][0]["from_library"]), (&json!(true), &Value::Null));
        assert_eq!(all["lost"], json!(["x"]));
        assert!(!all.to_string().contains("secret"));
        assert_eq!(history(&read, 5, &[])["rows"].as_array().unwrap().len(), 1);
    }

    #[test]
    fn what_a_new_system_asks_with_pictures_is_a_question_in_words() {
        let row = json!({ "id": "1", "sequence_number": 1, "role": "assistant", "content": null, "agent": "claude", "payload": { "type": "step", "tool": "offer_joints", "step": { "status": "done", "asks": "**How should they hold?**" } } });
        let said = history(&json!({ "messages": [row] }), 0, &[]);
        assert_eq!((&said["rows"][0]["text"], &said["rows"][0]["mine"]), (&json!("**How should they hold?**"), &json!(false)));
        let row = json!({ "id": "1", "sequence_number": 1, "role": "assistant", "content": null, "payload": { "type": "step", "tool": "get_project", "step": { "status": "done" } } });
        assert_eq!(history(&json!({ "messages": [row] }), 0, &[])["rows"], json!([]));
    }

    #[test]
    fn a_question_about_tools_is_one_to_answer_in_words() {
        let row = json!({ "id": "1", "sequence_number": 1, "role": "assistant", "content": null, "agent": "claude", "payload": { "type": "tools", "state": "open", "offered": ["Hand saw", "CNC machine", "Shaper Origin"] } });
        let said = history(&json!({ "messages": [row] }), 0, &[]);
        assert!(said["rows"][0]["text"].as_str().unwrap().starts_with("What can you use for this? For example: hand saw, CNC machine, Shaper Origin."));
        assert_eq!((&said["rows"][0]["mine"], &said["rows"][0]["agent"], &said["asks"]), (&json!(false), &json!("Claude"), &json!([])));
        let row = json!({ "id": "1", "sequence_number": 1, "role": "assistant", "content": null, "agent": "claude", "payload": { "type": "tools", "state": "open", "offered": ["3D printer", "Hand saw"] } });
        let said = history(&json!({ "messages": [row] }), 0, &[]);
        assert_eq!(said["rows"][0]["text"], "What can you use for this? For example: 3D printer, hand saw. Answer in your own words. nurb asks this once.");
        let row = json!({ "id": "1", "sequence_number": 1, "role": "assistant", "content": null, "agent": "claude", "payload": { "type": "tools", "state": "open", "offered": ["Hand saw"], "printers": ["X1C"] } });
        assert!(history(&json!({ "messages": [row] }), 0, &[])["rows"][0]["text"].as_str().unwrap().starts_with("What can you use for this, besides your printer?"));
    }

    #[test]
    fn what_the_person_did_is_theirs_and_no_agent_signs_it() {
        let row = json!({ "id": "1", "sequence_number": 1, "role": "event", "content": "You added a 4 mm hole on the top.", "agent": null, "payload": { "type": "build", "tool": "hand_edit" } });
        let said = history(&json!({ "messages": [row] }), 0, &[]);
        assert_eq!((&said["rows"][0]["agent"], &said["rows"][0]["mine"]), (&json!("You"), &json!(false)));
        assert_eq!(said["rows"][0]["text"], "You added a 4 mm hole on the top.");
    }

    #[test]
    fn a_list_of_sizes_is_plain_words_on_a_phone() {
        let row = json!({ "id": "1", "sequence_number": 1, "role": "assistant", "content": "Width 100, wall 2.4.", "agent": null, "payload": { "type": "sizes", "part_id": "p", "tool": "show_sizes" } });
        assert_eq!(shown(&row, &mut 0).expect("a phone shows it")["text"], "Width 100, wall 2.4.");
    }

    #[test]
    fn pictures_stop_at_what_one_message_may_carry_and_the_newest_win() {
        let big = format!("data:image/jpeg;base64,{}", "A".repeat(PICTURES / 2 + 1));
        let row = |seq: u32| json!({ "id": seq.to_string(), "sequence_number": seq, "role": "user", "content": "", "files": ["a.jpg"], "thumbnails": [big] });
        let said = history(&json!({ "messages": [row(1), row(2)] }), 0, &[]);
        assert!(said["rows"][0]["files"][0]["picture"].is_null() && said["rows"][1]["files"][0]["picture"].is_string());
    }

    #[test]
    fn a_live_message_separates_photos_from_attached_files() {
        let msg = Message {
            id: "1".into(),
            text: "build this".into(),
            files: vec![
                "/tmp/a/photo.jpg".into(),
                "/tmp/b/spec.md".into(),
                "/tmp/c/scan.stl".into(),
                "/tmp/d/bracket.stl".into(),
            ],
            agent: "claude".into(),
            new_part: false,
            chat_id: None,
            whole_project: false,
            on_stage: None,
            from: Some("p1".into()),
        };
        let shown = message(&msg, "p1");
        assert_eq!(shown["photos"], 1);
        assert_eq!(shown["files"], json!(["spec.md", "bracket.stl"]));
        assert_eq!(shown["mine"], true);
    }
}
