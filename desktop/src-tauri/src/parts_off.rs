//! Everything that changes the list of parts somebody keeps in another app: keeping parts for a project, taking the
//! used ones off, taking that back, and sending nurb's own list over.
//!
//! Each starts with a press in nurb. Taking parts off needs one more, in nurb's modal (`private_window.rs`), which no
//! page, agent or program can press: `press` is only ever called from there, and only `press` and `undo` reach the
//! calls behind it. The modal shows what the other app says a yes would do, never what the engine or a page says.
//! The engine only says which parts a design takes.

use std::collections::{BTreeMap, BTreeSet};
use std::path::PathBuf;
use std::sync::{Mutex, OnceLock};
use std::time::Duration;

use reqwest::Method;
use serde_json::{json, Value};
use tauri::{AppHandle, Manager};

use crate::on_hand::{self, Parts, Trouble};
use crate::private_window::{self, By};

/// A build can hold the library for a while, and the engine answers after it.
const PATIENCE: Duration = Duration::from_secs(60);

/// What a yes in the modal is to: this ticket, and what stands on the screen.
#[derive(Clone)]
pub struct Taking {
    /// Which design it is, for the engine.
    about: Value,
    /// Whose list it is about. A yes never goes to another one.
    connection: String,
    id: String,
    body: Value,
    ticket: String,
    rows: Vec<Value>,
}

/// A screen, and what a press on it is about. None closes the modal.
pub type Next = Option<(Value, Option<Taking>)>;

fn other(says: impl Into<String>) -> Value {
    json!({ "code": "other", "says": says.into() })
}

fn silent() -> Value {
    json!({ "code": "silent", "says": format!("{} didn’t answer. Try again in a moment.", on_hand::name()) })
}

/// Why it didn't do it, for the page. `may` is what it was asked for.
fn refused(status: u16, may: &str) -> Value {
    match status {
        403 => json!({ "code": "not_allowed", "says": format!("{} doesn’t let nurb {may} yet. You can turn that on there.", on_hand::name()) }),
        429 | 500.. => silent(),
        _ => other("That didn’t work. Try again."),
    }
}

fn lost(trouble: Trouble) -> Value {
    match trouble {
        Trouble::Nobody => silent(),
        Trouble::Lost => json!({ "code": "lost", "says": format!("{} isn’t connected any more. Connect it again in Settings.", on_hand::name()) }),
    }
}

/// An id out of an answer, which goes into an address.
fn id_in(said: &Value) -> Option<&str> {
    said.as_str().filter(|id| (1..=64).contains(&id.len()) && id.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'-'))
}

/// Asks the engine over the private line.
async fn engine(app: &AppHandle, kind: &'static str, about: Value) -> Result<Value, Value> {
    let line = app.state::<crate::supervisor::Supervisor>().private_line().map_err(other)?;
    let said = tauri::async_runtime::spawn_blocking(move || line.ask(json!({ "what": "now", "kind": kind, "about": about }), PATIENCE)).await;
    said.map_err(|_| other("That didn’t work. Try again."))?.map(|said| said["said"].clone()).map_err(other)
}

/// Tells the engine what became of a design's parts.
async fn did(app: &AppHandle, about: &Value, what: &str, more: Value) {
    let mut says = about.clone();
    says["did"] = json!(what);
    says["more"] = more;
    let _ = engine(app, "on_hand_did", says).await;
}

/// The parts of a design as (its id there, the body of a call).
async fn takes(app: &AppHandle, about: &Value) -> Result<(String, Value, Value), Value> {
    let said = engine(app, "on_hand_parts", about.clone()).await?;
    let id = id_in(&said["id"]).ok_or_else(|| other("That didn’t work. Try again."))?.to_string();
    Ok((id, json!({ "name": said["name"], "parts": said["parts"] }), said["change"].clone()))
}

/// Holds the parts of a design there, so that no other project counts on them.
#[tauri::command]
pub async fn on_hand_keep(app: AppHandle, about: Value) -> Result<(), Value> {
    let parts = on_hand::parts().map_err(other)?;
    // Before anything is asked: what the engine says is about the list there is now.
    let connection = parts.connection().await.map_err(lost)?;
    let (id, body, _) = takes(&app, &about).await?;
    match parts.call(&connection, Method::PUT, &format!("/projects/{id}"), Some(&body)).await.map_err(lost)? {
        (200, _) => {
            held().keep(&id, &connection);
            did(&app, &about, "kept", body["parts"].clone()).await;
            Ok(())
        }
        (409, _) => {
            did(&app, &about, "built", Value::Null).await;
            Ok(())
        }
        (404, _) => Err(other("One of these parts isn’t on your list any more. Look at the list again, then press once more.")),
        (status, _) => Err(refused(status, "keep parts for a project")),
    }
}

/// Asks what building it would take off, and puts that question up in nurb's modal.
#[tauri::command]
pub async fn on_hand_take_off(app: AppHandle, about: Value) -> Result<(), Value> {
    let parts = on_hand::parts().map_err(other)?;
    // Before anything is asked: what the engine says is about the list there is now.
    let connection = parts.connection().await.map_err(lost)?;
    let (id, body, _) = takes(&app, &about).await?;
    let Some(taking) = asked(&parts, about.clone(), connection, id, body).await? else {
        did(&app, &about, "built", Value::Null).await;
        return Ok(());
    };
    let shows = screen(&taking, None, &Value::Null);
    tauri::async_runtime::spawn_blocking(move || private_window::put(&app, By::Parts(Some(Box::new(taking))), shows))
        .await
        .map_err(|_| other("That didn’t work. Try again."))?
        .map_err(other)
}

/// A new ticket. None when the project is marked as built already.
async fn asked(parts: &Parts, about: Value, connection: String, id: String, body: Value) -> Result<Option<Taking>, Value> {
    match parts.call(&connection, Method::POST, &format!("/projects/{id}/built"), Some(&body)).await.map_err(lost)? {
        (200, said) => ticket(about, connection, id, body, &said).map(Some).ok_or_else(|| other("That didn’t work. Try again.")),
        (409, _) => Ok(None),
        (404, _) => Err(other("One of these parts isn’t on your list any more. Look at the list again, then press once more.")),
        (status, _) => Err(refused(status, "take used parts off")),
    }
}

/// None for one whose rows the screen couldn't show as they are.
fn ticket(about: Value, connection: String, id: String, body: Value, said: &Value) -> Option<Taking> {
    let rows = said["parts"].as_array()?.clone();
    let mut seen = BTreeSet::new();
    let plain = |row: &Value| match (row["count"].as_u64(), row["left"].as_u64(), row["can_become"].is_array()) {
        (Some(count), Some(left), false) => left <= count,
        (_, None, true) => true,
        _ => false,
    };
    if !rows.iter().all(|row| plain(row) && id_in(&row["part_id"]).is_some_and(|part| seen.insert(part.to_string()))) {
        return None;
    }
    Some(Taking { about, connection, id, body, ticket: id_in(&said["ticket"])?.into(), rows })
}

/// One line of words from somebody's list, cut short.
fn short(said: &Value) -> String {
    let said: String = said.as_str().unwrap_or_default().split_whitespace().collect::<Vec<_>>().join(" ").chars().filter(|c| !c.is_control()).collect();
    if said.chars().count() > 80 { said.chars().take(79).chain(['…']).collect() } else { said }
}

/// The question. `had` is what was ticked and picked before, when it stands there again.
fn screen(taking: &Taking, problem: Option<String>, had: &Value) -> Value {
    let name = on_hand::name();
    let fields: Vec<Value> = taking.rows.iter().map(|row| {
        let id = row["part_id"].as_str().unwrap_or_default();
        let before = &had[id];
        if let Some(can) = row["can_become"].as_array() {
            let now = if row["amount"] == "a_few" { "A few" } else { "Plenty" };
            let mut choices = vec![json!(["", now])];
            choices.extend(can.iter().filter_map(|to| Some(json!([to, match to.as_str()? { "a_few" => "A few left", "out" => "None left", _ => return None }]))));
            return json!({ "name": id, "kind": "left", "label": short(&row["name"]), "note": "Nobody counted these", "choices": choices, "value": before.as_str().unwrap_or_default() });
        }
        let (count, left) = (row["count"].as_u64().unwrap_or(0), row["left"].as_u64().unwrap_or(0));
        json!({ "name": id, "kind": "take", "label": short(&row["name"]), "note": format!("Used {}", count.saturating_sub(left)), "from": count, "to": left, "value": if had.is_object() && before.is_null() { "" } else { "on" } })
    }).collect();
    let leave = json!({ "act": "leave", "label": "Not now", "look": "plain" });
    if fields.is_empty() {
        return json!({
            "account": true, "title": "There’s nothing to take off", "problem": problem,
            "before": [[[format!("Nobody counted these parts in {name}, or you took them off there already. You can still mark the project as built, so that it holds no parts any more."), false]]],
            "buttons": [leave, { "act": "take", "label": "Mark it as built", "look": "ink", "empty": true }],
        });
    }
    json!({
        "account": true, "title": format!("Take these off your {name} list?"), "before": [[[format!("They’re in “{}” now.", short(&taking.body["name"])), false]]], "fields": fields, "problem": problem,
        "buttons": [leave, { "act": "take", "label": "Take them off", "look": "ink", "empty": true }],
    })
}

fn says(title: &str, words: String, more: Option<Value>) -> Value {
    let mut buttons = vec![json!({ "act": "leave", "label": if more.is_some() { "Not now" } else { "Close" }, "look": if more.is_some() { "plain" } else { "ink" } })];
    buttons.extend(more);
    json!({ "account": true, "title": title, "before": [[[words, false]]], "buttons": buttons })
}

/// What the person left ticked and picked, for the rows of this ticket and no others.
fn chosen(taking: &Taking, words: &Value) -> Value {
    let (mut leave, mut amounts) = (Vec::new(), serde_json::Map::new());
    for row in &taking.rows {
        let id = row["part_id"].as_str().unwrap_or_default();
        match row["can_become"].as_array() {
            Some(can) => {
                if let Some(to) = can.iter().find(|to| **to == words[id] && to.is_string()) {
                    amounts.insert(id.into(), to.clone());
                }
            }
            None if words[id] != "on" => leave.push(id),
            None => {}
        }
    }
    json!({ "leave": leave, "amounts": amounts })
}

/// A press in nurb's modal, and the only way to a ticket. Nothing else may call this.
pub async fn press(app: &AppHandle, taking: Option<Taking>, act: &str, words: &Value) -> Result<Next, String> {
    let parts = on_hand::parts()?;
    if act == "allow" {
        // The other app asks in the browser. The modal closes, and they press again once they said yes.
        let app = app.clone();
        tauri::async_runtime::spawn(async move { on_hand::on_hand_connect(app).await });
        return Ok(None);
    }
    let taking = taking.filter(|_| act == "take").ok_or("That didn’t work. Close this and try again.")?;
    let (next, done) = yes(&parts, taking.clone(), words).await;
    if let Some(change) = done {
        held().drop(&taking.id, &taking.connection);
        // Another account can be there by now, and what the engine remembers is about that one.
        if parts.connection().await.is_ok_and(|now| now == taking.connection) {
            did(app, &taking.about, "built", change).await;
        }
    }
    Ok(next)
}

/// Does what the ticket says. The second is there once the project is built, with the change that Undo takes back.
async fn yes(parts: &Parts, taking: Taking, words: &Value) -> (Next, Option<Value>) {
    let again = |taking: Taking, problem: String, had: &Value| (Some((screen(&taking, Some(problem), had), Some(taking))), None);
    // What they unticked stays so on a new ticket, and a part they haven't seen yet is ticked like all the others were.
    let still = |new: &Taking| {
        let mut had = words.as_object().cloned().unwrap_or_default();
        for row in new.rows.iter().filter(|row| row["can_become"].is_null() && !taking.rows.iter().any(|old| old["part_id"] == row["part_id"])) {
            had.insert(row["part_id"].as_str().unwrap_or_default().into(), json!("on"));
        }
        Value::Object(had)
    };
    // The other app leaves out a part whose count somebody lowered since the project began: they took it already.
    let left_out = |new: &Taking| if taking.rows.iter().all(|old| new.rows.iter().any(|row| row["part_id"] == old["part_id"])) { "" } else { " What you changed yourself is left out." };
    let built = || (Some((says("It’s marked as built already", format!("Nothing was taken off now. You can look at the project in {}.", on_hand::name()), None), None)), Some(Value::Null));
    let silence = "Nobody answered. Press again: it never takes them off twice.";
    let said = parts.call(&taking.connection, Method::POST, &format!("/tickets/{}", taking.ticket), Some(&chosen(&taking, words))).await;
    match said {
        Ok((200, said)) => (None, Some(said["change"].clone())),
        Ok((409, said)) if said["error"] == "counts_changed" => match ticket(taking.about.clone(), taking.connection.clone(), taking.id.clone(), taking.body.clone(), &said) {
            Some(new) => {
                let had = still(&new);
                let words = format!("These numbers have changed meanwhile.{} Nothing was taken off yet.", left_out(&new));
                again(new, words, &had)
            }
            None => again(taking, silence.into(), words),
        },
        Ok((409, _)) => built(),
        Ok((404 | 410, _)) => match asked(parts, taking.about.clone(), taking.connection.clone(), taking.id.clone(), taking.body.clone()).await {
            Ok(Some(new)) => {
                let had = still(&new);
                let words = format!("That took a while, so these are the numbers as they are now.{}", left_out(&new));
                again(new, words, &had)
            }
            Ok(None) => built(),
            Err(why) => again(taking, why["says"].as_str().unwrap_or(silence).into(), words),
        },
        Ok((403, _)) => {
            let allow = json!({ "act": "allow", "label": "Turn it on", "look": "ink", "empty": true });
            (Some((says("nurb may not take parts off yet", format!("You can turn that on in {}. Nothing was taken off. Then press here once more.", on_hand::name()), Some(allow)), None)), None)
        }
        Err(Trouble::Lost) => (Some((says("It isn’t connected any more", format!("Nothing was taken off. Connect {} again in Settings.", on_hand::name()), None), None)), None),
        _ => again(taking, silence.into(), words),
    }
}

/// Puts the counts back as they were.
#[tauri::command]
pub async fn on_hand_undo(app: AppHandle, about: Value) -> Result<(), Value> {
    let parts = on_hand::parts().map_err(other)?;
    let connection = parts.connection().await.map_err(lost)?;
    let change = engine(&app, "on_hand_change", about.clone()).await?;
    let change = id_in(&change).ok_or_else(|| other("There’s nothing to undo."))?;
    match parts.call(&connection, Method::POST, &format!("/changes/{change}/undo"), None).await.map_err(lost)? {
        (200, _) => {
            did(&app, &about, "undone", Value::Null).await;
            Ok(())
        }
        (404 | 409, _) => {
            did(&app, &about, "built", Value::Null).await;
            Err(json!({ "code": "cant_undo", "says": format!("These parts have changed since, so nurb can’t undo it. {} shows what happened.", on_hand::name()) }))
        }
        (status, _) => Err(refused(status, "take used parts off")),
    }
}

/// Sends nurb's own list over, once. It waits there until the person keeps it.
#[tauri::command]
pub async fn on_hand_bring(app: AppHandle) -> Result<(), Value> {
    let parts = on_hand::parts().map_err(other)?;
    let own = engine(&app, "on_hand_own", json!({})).await?;
    let connection = parts.connection().await.map_err(lost)?;
    match parts.call(&connection, Method::POST, "/hardware_list", Some(&json!({ "parts": own }))).await.map_err(lost)? {
        (200, said) => {
            let url = said["url"].as_str().filter(|url| url.starts_with(&format!("{}/", parts.host())));
            engine(&app, "on_hand_sent", json!({ "url": url })).await.map(|_| ())
        }
        (status, _) => Err(refused(status, "keep parts for a project")),
    }
}

/// The projects nurb holds parts for there, each with the connection it was held under. The app keeps this itself:
/// whatever the engine says, only these are let go.
pub struct Held {
    file: PathBuf,
    ids: Mutex<BTreeMap<String, String>>,
}

impl Held {
    fn at(file: PathBuf) -> Self {
        let ids = std::fs::read(&file).ok().and_then(|bytes| serde_json::from_slice(&bytes).ok()).unwrap_or_default();
        Self { file, ids: Mutex::new(ids) }
    }

    fn change(&self, change: impl FnOnce(&mut BTreeMap<String, String>)) {
        let mut ids = self.ids.lock().unwrap();
        change(&mut ids);
        let _ = std::fs::write(&self.file, serde_json::to_vec(&*ids).unwrap_or_default());
    }

    fn keep(&self, id: &str, connection: &str) {
        self.change(|ids| {
            ids.insert(id.into(), connection.into());
        });
    }

    fn drop(&self, id: &str, connection: &str) {
        self.change(|ids| {
            if ids.get(id).is_some_and(|under| under == connection) {
                ids.remove(id);
            }
        });
    }

    /// Those of this connection. What was held under another stays there, and is no longer nurb's to let go.
    fn of(&self, connection: &str) -> Vec<String> {
        self.ids.lock().unwrap().iter().filter(|(_, under)| *under == connection).map(|(id, _)| id.clone()).collect()
    }
}

static HELD: OnceLock<Held> = OnceLock::new();

fn held() -> &'static Held {
    HELD.get_or_init(|| Held::at(on_hand::folder().join("parts-held.json")))
}

/// Lets go of the parts of every design that was deleted in nurb.
pub async fn tidy(app: AppHandle) {
    let Ok(parts) = on_hand::parts() else { return };
    let Ok(connection) = parts.connection().await else { return };
    let ids = held().of(&connection);
    if ids.is_empty() {
        return;
    }
    let Ok(Value::Array(here)) = engine(&app, "on_hand_here", json!({ "ids": ids })).await else { return };
    for id in ids.iter().filter(|id| !here.iter().any(|one| one == id.as_str())) {
        // Built or gone there already: nothing is held any more either way.
        if let Ok((200..=299 | 404 | 409, _)) = parts.call(&connection, Method::DELETE, &format!("/projects/{id}"), None).await {
            held().drop(id, &connection);
        }
    }
}

#[cfg(test)]
#[path = "parts_off_tests.rs"]
mod tests;
