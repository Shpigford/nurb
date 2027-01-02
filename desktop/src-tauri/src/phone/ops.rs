//! Everything a phone may ask this computer for, and nothing else.
//!
//! No operation takes a path or an address. A blob's name is split and checked piece by
//! piece, and each operation becomes one fixed read of the local engine, one photo kept, or
//! one thing the turn runner already does for this computer's own window.

use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};

use super::book::{hex, Alerts};
use super::channel::{Say, CHUNK};

pub const PROTO: u32 = 1;
pub const OPS: [&str; 34] = [
    "pair", "hello", "library.list", "printers.list", "part.get", "blob.get", "unpair", "chat.open", "chat.close", "chat.history",
    "chat.send", "chat.stop", "chat.answer", "chat.unsend", "chat.retry", "chat.size", "photo.begin", "photo.put",
    "alerts.set", "part.open", "part.file", "part.review", "part.link", "part.unlink", "scan.begin", "scan.put", "file.begin",
    "file.put", "things.list", "things.answer", "steps.get", "steps.place", "http", "ws.open",
];

#[derive(Debug, Deserialize, PartialEq)]
#[serde(tag = "op", content = "args")]
pub enum Op {
    #[serde(rename = "pair")]
    Pair {
        proof: String,
        name: String,
        /// "computer" for another copy of nurb, which then may use the engine itself.
        #[serde(default)]
        kind: String,
    },
    #[serde(rename = "hello")]
    Hello {
        proto: u32,
        #[serde(default)]
        epoch: String,
        #[serde(default)]
        after: u64,
    },
    #[serde(rename = "library.list")]
    Library {},
    #[serde(rename = "printers.list")]
    Printers {},
    #[serde(rename = "part.get")]
    Part { part: String },
    #[serde(rename = "blob.get")]
    Blob { blob: String, offset: usize },
    #[serde(rename = "unpair")]
    Unpair {},
    #[serde(rename = "chat.open")]
    Open {
        chat: Id,
        /// The part on the screen. In a project, each part has its own conversation and agent.
        #[serde(default)]
        part: Option<String>,
        /// Only what goes on in that part's own conversation. Phones from before this get the
        /// turn that runs in the project, whichever part it is about.
        #[serde(default)]
        own: bool,
    },
    #[serde(rename = "chat.close")]
    Close {},
    #[serde(rename = "chat.history")]
    History {
        chat: Id,
        #[serde(default)]
        after: i64,
        /// Messages the phone sent and has not seen here.
        #[serde(default)]
        sent: Vec<Id>,
        /// Only this part's conversation, by its id or name. Without it, all of the project's.
        #[serde(default)]
        part: Option<String>,
    },
    #[serde(rename = "chat.send")]
    Send(Sent),
    #[serde(rename = "chat.stop")]
    Stop { chat: Id },
    #[serde(rename = "chat.answer")]
    Answer { chat: Id, question: u32, option: String },
    #[serde(rename = "chat.unsend")]
    Unsend { chat: Id, msg: Id },
    #[serde(rename = "chat.retry")]
    Retry { chat: Id },
    #[serde(rename = "chat.size")]
    Size(Size),
    #[serde(rename = "photo.begin")]
    Begin { photo: Id, size: usize, sha256: String },
    #[serde(rename = "photo.put")]
    Put { photo: Id, offset: usize },
    /// A 3D scan of the thing a part is for, made on the phone, sent like a photo.
    #[serde(rename = "scan.begin")]
    ScanBegin { scan: Id, size: usize, sha256: String },
    #[serde(rename = "scan.put")]
    ScanPut { scan: Id, offset: usize },
    /// Any file attached from the phone (spec, PDF, SVG, mesh, etc.), sent like a photo.
    #[serde(rename = "file.begin")]
    FileBegin { file: Id, name: String, size: usize, sha256: String },
    #[serde(rename = "file.put")]
    FilePut { file: Id, offset: usize },
    #[serde(rename = "alerts.set")]
    Alerts {
        /// None when the person turned them off.
        #[serde(default)]
        token: Option<String>,
        #[serde(default)]
        env: String,
    },
    #[serde(rename = "things.list")]
    Things {},
    /// What the person said to one of them, once the relay has it.
    #[serde(rename = "things.answer")]
    AnswerThing { thing: Id, list: Id, yes: bool },
    #[serde(rename = "part.open")]
    OpenPart { part: Id },
    #[serde(rename = "part.file")]
    File { part: Id },
    #[serde(rename = "part.review")]
    Review { part: Id },
    #[serde(rename = "part.link")]
    Link { part: Id, digest: Option<String> },
    #[serde(rename = "part.unlink")]
    Unlink { part: Id },
    /// The steps of putting a part together, with the name of every picture.
    #[serde(rename = "steps.get")]
    Steps { part: Id },
    /// Where somebody is in them. With a step, that is where they went.
    #[serde(rename = "steps.place")]
    Place {
        part: Id,
        #[serde(flatten)]
        to: Went,
    },
    /// For a paired computer only: one request to the engine, its body sent ahead in
    /// pieces under the same id. The answer's body comes back the same way.
    #[serde(rename = "http")]
    Http {
        method: String,
        path: String,
        #[serde(default)]
        headers: Vec<(String, String)>,
        #[serde(default)]
        size: usize,
    },
    /// For a paired computer only: the engine's change bus, as `ws` events.
    #[serde(rename = "ws.open")]
    WsOpen {},
}

/// What a request through the tunnel carries on to the engine. The rest stays behind:
/// the engine sees a request from its own computer.
pub fn asked(name: &str) -> bool {
    matches!(name, "content-type" | "accept" | "origin" | "access-control-request-method" |
        "access-control-request-headers" | "if-none-match" | "mcp-protocol-version" |
        "mcp-method" | "mcp-name" | "authorization") || name.starts_with("mcp-param-")
}
/// What an answer carries back.
pub const SAID: [&str; 12] = [
    "content-type", "content-disposition", "x-nurb-print-settings", "cache-control", "etag", "location", "vary",
    "access-control-allow-origin", "access-control-allow-methods", "access-control-allow-headers", "access-control-expose-headers", "allow",
];

/// A path the engine can be asked for: absolute, and nothing that would reach another host.
pub fn engine_path(path: &str) -> bool {
    path.starts_with('/') && !path.starts_with("//") && !path.bytes().any(|b| b.is_ascii_control() || b == b' ')
}

pub fn method(method: &str) -> bool {
    matches!(method, "GET" | "HEAD" | "POST" | "PUT" | "PATCH" | "DELETE" | "OPTIONS")
}

/// Where alerts go, when it is something Apple or Google could have given out.
pub fn alerts(token: String, env: String) -> Option<Alerts> {
    let plain = match env.as_str() {
        "production" | "sandbox" => (64..=200).contains(&token.len()) && token.bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f')),
        // Google's id of an installed app has 22 characters, and the token it had before is long.
        "android" => (16..=1024).contains(&token.len()) && token.bytes().all(|b| b.is_ascii_alphanumeric() || matches!(b, b'_' | b'-' | b':')),
        _ => false,
    };
    plain.then_some(Alerts { token, env })
}

/// What an alert calls a part or a conversation. The phone knows their ids and works out
/// the same, with no computer in reach; nobody who does not know them can.
pub fn alert_ref(id: &str) -> String {
    hex(&Sha256::new().chain_update("nurb-alert-1").chain_update(id).finalize()[..16])
}

/// The supported built-in slicers, with stable names for the phone's labels.
pub const SLICERS: [(&str, &str); 9] = [
    ("BambuStudio", "Bambu Studio"),
    ("OrcaSlicer", "OrcaSlicer"),
    ("PrusaSlicer", "PrusaSlicer"),
    ("ElegooSlicer", "Elegoo Slicer"),
    ("SnapmakerOrca", "Snapmaker Orca"),
    ("CrealityPrint", "Creality Print"),
    ("AnycubicSlicerNext", "Anycubic Slicer Next"),
    ("QIDIStudio", "QIDI Studio"),
    ("FlashStudio", "Flash Studio"),
];

fn mac_bundle_path(path: &str) -> Option<String> {
    if !path.starts_with('/') || path.contains('\0') || path.contains('\\') {
        return None;
    }
    let parts: Vec<&str> = path.split('/').collect();
    if parts.iter().any(|p| *p == ".." || *p == ".") {
        return None;
    }
    let idx = parts.iter().position(|p| p.ends_with(".app") && p.len() > 4)?;
    Some(parts[..=idx].join("/"))
}

fn builtin_mac_slicer(path: &str) -> Option<(String, &'static str)> {
    let bundle_path = mac_bundle_path(path)?;
    let bundle_name = bundle_path.rsplit('/').next()?.strip_suffix(".app")?;
    let compact = bundle_name.replace(' ', "");
    SLICERS
        .into_iter()
        .find(|(app, _)| *app == bundle_name || *app == compact)
        .map(|(_, label)| (bundle_name.to_string(), label))
}

fn valid_windows_exe(path: &str) -> Option<String> {
    let drive_path = path.as_bytes().first().is_some_and(u8::is_ascii_alphabetic)
        && path.as_bytes().get(1) == Some(&b':')
        && matches!(path.as_bytes().get(2), Some(b'\\' | b'/'));
    if !drive_path || path.contains('\0') {
        return None;
    }
    let normalized = path.replace('\\', "/");
    if normalized.split('/').any(|piece| piece == ".." || piece == ".") {
        return None;
    }
    let executable = normalized.rsplit('/').next()?.to_ascii_lowercase();
    if !executable.ends_with(".exe") || executable.len() <= 4 {
        return None;
    }
    Some(executable)
}

fn custom_slicer_target(path: &str) -> Option<String> {
    if path.is_empty() || path.contains('\0') {
        return None;
    }
    if path.starts_with('/') && !path.contains('\\') {
        if let Some(bundle) = mac_bundle_path(path) {
            return Some(bundle);
        }
        if cfg!(target_os = "linux") {
            let parts: Vec<&str> = path.split('/').collect();
            if parts.iter().any(|p| *p == ".." || *p == ".") {
                return None;
            }
            return Some(path.to_string());
        }
        return None;
    }
    if valid_windows_exe(path).is_some() {
        return Some(path.to_string());
    }
    None
}

/// The engine discovers local applications (and reads user-added custom slicers from
/// local config). The phone never supplies an executable path. Windows needs the
/// discovered absolute executable, including spaces; macOS opens a supported app by
/// its bundle name or validated .app path.
pub fn slicer(printers: &Value) -> Option<(String, String)> {
    let opener = &printers["opener"];
    let path = opener["path"].as_str()?;
    if path.contains('\0') { return None; }
    let is_custom = opener["custom"].as_bool() == Some(true);
    if is_custom {
        let target = custom_slicer_target(path)?;
        let label = opener["label"]
            .as_str()
            .filter(|s| !s.trim().is_empty())
            .or_else(|| opener["name"].as_str())?
            .to_string();
        return Some((target, label));
    }
    if path.starts_with('/') && !path.contains('\\') {
        let bundle = builtin_mac_slicer(path).map(|(app, label)| (app, label.to_string()));
        if bundle.is_some() || !cfg!(target_os = "linux") { return bundle; }
        // On Linux: a command, an AppImage or a Flatpak's command line, named by the engine.
        let name = opener["name"].as_str()?;
        return SLICERS.into_iter().find(|(app, _)| *app == name).map(|(_, label)| (path.to_string(), label.to_string()));
    }
    let executable = valid_windows_exe(path)?;
    let label = match executable.as_str() {
        "bambu-studio.exe" | "bambustudio.exe" => "Bambu Studio",
        "orca-slicer.exe" | "orcaslicer.exe" => "OrcaSlicer",
        "prusa-slicer.exe" | "prusaslicer.exe" => "PrusaSlicer",
        "elegoo-slicer.exe" | "elegooslicer.exe" => "Elegoo Slicer",
        "snapmaker-orca.exe" | "snapmakerorca.exe" => "Snapmaker Orca",
        "crealityprint.exe" | "creality-print.exe" => "Creality Print",
        "anycubicslicernext.exe" | "anycubic-slicer-next.exe" => "Anycubic Slicer Next",
        "qidi-studio.exe" | "qidistudio.exe" => "QIDI Studio",
        "flash studio.exe" => "Flash Studio",
        _ => return None,
    };
    Some((path.to_string(), label.to_string()))
}

/// Resolve a stable desktop choice only from the engine's installed or user-added slicers.
#[cfg_attr(target_os = "linux", allow(dead_code))]
pub fn named_slicer(printers: &Value, wanted: &str) -> Option<String> {
    if let Some((_, expected_label)) = SLICERS.into_iter().find(|(name, _)| *name == wanted) {
        return printers["slicers"].as_array()?.iter().find_map(|candidate| {
            if candidate["name"].as_str() != Some(wanted) { return None; }
            let (path, label) = slicer(&json!({ "opener": candidate }))?;
            (label == expected_label).then_some(path)
        });
    }
    printers["slicers"].as_array()?.iter().find_map(|candidate| {
        if candidate["name"].as_str() != Some(wanted) || candidate["custom"].as_bool() != Some(true) {
            return None;
        }
        custom_slicer_target(candidate["path"].as_str()?)
    })
}

/// On Linux the engine's own entry for a stable slicer name: a command, an
/// AppImage, a Flatpak's command line, or a user-added custom slicer, which the page never supplies.
#[cfg(target_os = "linux")]
pub fn installed_slicer(printers: &Value, wanted: &str) -> Option<String> {
    let is_builtin = SLICERS.into_iter().any(|(name, _)| name == wanted);
    printers["slicers"].as_array()?.iter().find_map(|candidate| {
        if candidate["name"].as_str() != Some(wanted) {
            return None;
        }
        let allowed = is_builtin || candidate["custom"].as_bool() == Some(true);
        if !allowed {
            return None;
        }
        let path = candidate["path"].as_str()?;
        if !path.starts_with('/') || path.contains('\0') || path.split('/').any(|p| p == ".." || p == ".") {
            return None;
        }
        Some(path.to_string())
    })
}

/// A message from a phone. `msg` and, for a new part, `chat` are made there, so the same
/// message sent again is the same message.
#[derive(Debug, Deserialize, PartialEq)]
pub struct Sent {
    pub chat: Id,
    pub msg: Id,
    pub text: String,
    #[serde(default)]
    pub photos: Vec<Id>,
    /// 3D scans sent ahead with `scan.begin`.
    #[serde(default)]
    pub scans: Vec<Id>,
    /// Files sent ahead with `file.begin`.
    #[serde(default)]
    pub files: Vec<Id>,
    /// The agent the person agreed to send it to.
    pub agent: String,
    /// Starts a part: one of its own, or with `part` one in the project that `chat` names.
    #[serde(default)]
    pub new: bool,
    /// The part on the phone's screen, in a project that has several. With `new`, the id the
    /// phone made for it.
    #[serde(default)]
    pub part: Option<String>,
}

/// The step somebody went to on a phone.
#[derive(Debug, Default, Deserialize, Serialize, PartialEq)]
pub struct Went {
    #[serde(default, skip_serializing_if = "String::is_empty")]
    pub step: String,
    /// The number people read, and of how many.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub n: Option<u32>,
    #[serde(skip_serializing_if = "Option::is_none")]
    pub of: Option<u32>,
    /// "first" or "last".
    #[serde(skip_serializing_if = "Option::is_none")]
    pub end: Option<String>,
    /// It is done at this computer.
    #[serde(skip_serializing_if = "Option::is_none")]
    pub computer: Option<bool>,
    /// How many milliseconds ago, for one without a signal at the time.
    #[serde(default)]
    pub ago: u64,
}

/// The answer to a card that asked for a size. With no size, the person does not know it,
/// or skips it.
#[derive(Debug, Deserialize, PartialEq)]
pub struct Size {
    pub chat: Id,
    pub ask: Id,
    /// Names the answer, and the message that takes it to the agent.
    pub msg: Id,
    /// What was typed, like 25.4 or 5/16. The engine reads it.
    #[serde(default)]
    pub size: Option<String>,
    #[serde(default)]
    pub unit: Option<String>,
    #[serde(default)]
    pub how: Option<String>,
    #[serde(default)]
    pub skip: bool,
    /// The agent the person agreed to send it to.
    pub agent: String,
    #[serde(default)]
    pub part: Option<String>,
}

/// 32 hexadecimal digits, which is what the engine calls its rows. Nothing else reaches a
/// path.
#[derive(Debug, Clone, PartialEq, Deserialize)]
#[serde(try_from = "String")]
pub struct Id(String);

impl Id {
    pub fn as_str(&self) -> &str {
        &self.0
    }
}

impl TryFrom<String> for Id {
    type Error = &'static str;

    fn try_from(text: String) -> Result<Self, Self::Error> {
        let plain = text.len() == 32 && text.bytes().all(|b| matches!(b, b'0'..=b'9' | b'a'..=b'f'));
        if plain { Ok(Self(text)) } else { Err("not an id") }
    }
}

#[derive(Debug, Clone, PartialEq)]
pub struct Trouble {
    pub code: &'static str,
    pub message: String,
}

pub fn trouble(code: &'static str, message: &str) -> Trouble {
    Trouble { code, message: message.into() }
}

pub fn reply(id: u32, said: Result<Value, Trouble>) -> Say {
    Say::Json(match said {
        Ok(ok) => json!({ "id": id, "ok": ok }),
        Err(err) => json!({ "id": id, "err": { "code": err.code, "message": err.message } }),
    })
}

/// The id a request carries, and the operation when it is one we know.
pub fn parse(request: Value) -> Result<(u32, Result<Op, Trouble>), String> {
    let id = request["id"].as_u64().and_then(|id| u32::try_from(id).ok()).ok_or("a request without an id")?;
    let known = request["op"].as_str().is_some_and(|op| OPS.contains(&op));
    let op = serde_json::from_value(request).map_err(|_| {
        if known {
            trouble("bad_request", "nurb on your computer could not read that request.")
        } else {
            trouble("unknown_op", "Update nurb on your computer to do that.")
        }
    });
    Ok((id, op))
}

const LIBRARY: &str = "/api/parts";

/// Keep file names, host configuration and installed slicers off the phone.
pub fn printers(read: &Value) -> Value {
    let printers: Vec<_> = read["machines"].as_array().into_iter().flatten().map(|printer| {
        let status = printer["status"].as_object().map(|s| json!({
            "state": s.get("state"), "percent": s.get("percent"), "minutes_left": s.get("minutes_left")
        }));
        json!({ "id": printer["id"], "name": printer["name"], "status": status })
    }).collect();
    json!({ "printers": printers })
}

/// The engine's library read, and what a phone gets out of it.
pub fn library_path() -> String {
    LIBRARY.into()
}

pub fn library(read: &Value) -> Value {
    json!({
        "parts": parts(read)
            .iter()
            .filter(|part| !part["archived"].as_bool().unwrap_or(false))
            .map(entry)
            .collect::<Vec<_>>(),
        "projects": read["projects"].as_array().into_iter().flatten().map(project).collect::<Vec<_>>(),
    })
}

/// What a project's card shows: its main things, and for a system all of it in one picture.
fn project(read: &Value) -> Value {
    let (id, system) = (text(&read["id"]), &read["system"]);
    let picture = |kind: &str| system["picture"].as_str().map(|key| format!("{kind}.{id}.system.{key}"));
    json!({
        "id": id,
        "main": read["main"],
        // Whether a phone can start a part in it. Somebody else's code waits for a yes on this computer first.
        "new": if read["needs_approval"] == true { "trust" } else { "yes" },
        "system": system.is_object().then(|| json!({ "members": system["members"], "picture": picture("whole"), "picture_dark": picture("whole_dark") })),
    })
}

/// One part, with what it needs fixed in the words the desktop shows. A warning is the
/// agent's to act on, so it stays off the phone the way it stays off the desktop.
pub fn part(read: &Value, id: &str) -> Result<Value, Trouble> {
    let found = row(read, id)?;
    let mut said = entry(found);
    // Two regions with the same problem read as one line, as on the desktop.
    let mut seen = std::collections::HashSet::new();
    said["findings"] = problems(found)
        .filter(|finding| seen.insert(finding["message"].as_str().unwrap_or_default()))
        .map(|finding| {
            let message = finding["message"].as_str().unwrap_or_default();
            let mut letters = message.chars();
            let message = letters.next().map(|first| first.to_uppercase().chain(letters).collect::<String>()).unwrap_or_default();
            json!({
                "severity": finding["severity"],
                "label": finding["label"].as_str().or(finding["rule"].as_str()),
                "message": message,
            })
        })
        .collect();
    // What to buy, counted by the engine and named there, so the phone says it the same way.
    said["hardware"] = found["build"]["stats"]["hardware"]
        .as_array()
        .map(|rows| {
            rows.iter()
                .map(|row| {
                    let mut said = json!({ "kind": row["kind"], "name": row["name"], "count": row["count"] });
                    if row["note"].is_string() {
                        said["note"] = row["note"].clone();
                    }
                    said
                })
                .collect()
        })
        .unwrap_or_else(|| json!([]));
    // What is cut, ordered or bought is in the same list, so a phone that only knows prints
    // and hardware never takes a panel for a print.
    let made = found["build"]["stats"]["making"]["rows"].as_array().into_iter().flatten().filter_map(made_row);
    said["hardware"].as_array_mut().into_iter().for_each(|rows| rows.extend(made.clone()));
    // What the part asks of the slicer, one line each, already in the engine's words.
    said["print_settings"] = found["build"]["stats"]["print_settings"]
        .as_array()
        .map(|lines| lines.iter().filter(|line| line.is_string()).cloned().collect())
        .unwrap_or_else(|| json!([]));
    // What to do next, less the steps that need the desktop's own page.
    said["next_steps"] = found["next_steps"]
        .as_array()
        .into_iter()
        .flatten()
        .filter(|step| step["say"].is_string() || step["id"] == "print_file")
        .cloned()
        .map(|mut step| {
            // The computer opens its Print view for this one. A phone has none and is handed the file.
            if step["id"] == "print_file" {
                step["label"] = json!("Get the print file");
            }
            step
        })
        .collect();
    Ok(said)
}

/// The engine's own row for a part, whose name and values stay here.
pub fn row<'a>(read: &'a Value, id: &str) -> Result<&'a Value, Trouble> {
    parts(read).iter().find(|part| part["id"] == id).ok_or_else(|| trouble("gone", "That part is no longer in your library."))
}

/// The sizes a part is made at, for a file or a link. A size typed on the computer that nurb did not save is on its
/// screen and nowhere else, and a phone can't show that, so nothing is made from it.
pub fn kept(part: &Value) -> Result<Value, Trouble> {
    match part["not_saved"].as_array().and_then(|names| names.first()).and_then(Value::as_str) {
        Some(name) => {
            let name = name.replace('_', " ");
            let said = name[..1].to_uppercase() + &name[1..];
            Err(trouble("not_saved", &format!("{said} isn’t saved on your computer. Undo it there first.")))
        }
        None => Ok(part["overrides"].clone()),
    }
}

fn parts(read: &Value) -> &[Value] {
    read["parts"].as_array().map(Vec::as_slice).unwrap_or_default()
}

/// The path that lays a part's panels out, and the values it was built at. None when there is
/// nothing to cut, or when what is on screen is not the part as it is now.
pub fn cut_plan(read: &Value, id: &str) -> Option<(String, Value)> {
    let part = row(read, id).ok()?;
    let build = &part["build"];
    let cut = build["stats"]["making"]["rows"].as_array()?.iter().any(|row| row["how"] == "sheet");
    (cut && build["status"] == "ok" && build["stale"] != true && part["not_saved"].is_null()).then(|| (format!("/api/parts/{id}/sheets"), json!({ "values": part["overrides"] })))
}

/// Puts each panel's size from the checked plan on its row of the read, by its letter.
pub fn sized(read: &mut Value, id: &str, laid: &Value) {
    let panels = laid["plan"]["panels"].as_array().map(Vec::as_slice).unwrap_or_default();
    let Some(unit) = laid["plan"]["unit"].as_str() else { return };
    let Some(part) = read["parts"].as_array_mut().and_then(|parts| parts.iter_mut().find(|part| part["id"] == id)) else { return };
    let Some(rows) = part.pointer_mut("/build/stats/making/rows").and_then(Value::as_array_mut) else { return };
    for row in rows.iter_mut().filter(|row| row["how"] == "sheet") {
        if let Some(panel) = panels.iter().find(|panel| ["letter", "name", "count"].iter().all(|key| panel[key] == row[key])) {
            row["checked_size"] = json!(panel["size"].as_str().map(|size| format!("{size} {unit}")));
        }
    }
}

/// One piece that is not printed, as a row of the phone's hardware list, with how to get it as its note.
fn made_row(row: &Value) -> Option<Value> {
    let how = row["how"].as_str()?;
    // A phone lists what a router, a laser or a cutting machine cuts, and leather, with the rest of what is cut, and the note says how.
    let kind = if matches!(how, "cnc" | "laser" | "cutter" | "leather") { "sheet" } else { how };
    // Glue has no amount, which is a 0 here, and every phone writes the number down: one bottle.
    let mut said = json!({ "kind": kind, "name": row["name"], "count": row["count"].as_u64().map(|n| n.max(1)) });
    let from = match how {
        // Somebody cuts to this one, so it is the plan's or none. A build from before the plan
        // was checked still has a `size` of its own, which nobody held against anything.
        "sheet" => {
            let from = format!("Cut from {}", row["material"].as_str()?);
            said["note"] = json!(row["checked_size"].as_str().map_or(from.clone(), |size| format!("{from}, {size}")));
            return Some(said);
        }
        "cnc" => format!("Cut on your CNC router from {}", row["material"].as_str()?),
        "laser" => format!("Cut on your laser from {}", row["material"].as_str()?),
        "cutter" => format!("Cut on your cutting machine from {}", row["material"].as_str()?),
        "leather" => format!("Cut from {}", row["material"].as_str()?),
        "ordered" => format!("Order it in {}", row["material"].as_str()?),
        // Their own circuit board is in no shop, and a phone has no steps that lead to it.
        _ => {
            if row["board"] == true {
                said["note"] = json!("Order it on your computer, in Assemble");
            }
            return Some(said);
        }
    };
    let size: Vec<String> = row["size"].as_array().into_iter().flatten().map(ToString::to_string).map(|mm| mm.trim_end_matches(".0").to_string()).collect();
    said["note"] = json!(if size.is_empty() { from } else { format!("{from}, {} mm", size.join(" × ")) });
    Some(said)
}

/// The failed checks: what a person has to fix before printing.
fn problems(part: &Value) -> impl Iterator<Item = &Value> {
    part["build"]["findings"].as_array().map(Vec::as_slice).unwrap_or_default().iter().filter(|f| f["severity"] == "fail")
}

/// What to say when a turn ended with nobody looking, and which part or conversation it
/// is about, from the engine's read of the project.
pub fn ended(read: &Value, project: &str, since: &str, on_stage: Option<&str>) -> (&'static str, String) {
    let all = parts(read);
    let rows = read["messages"].as_array().map(Vec::as_slice).unwrap_or_default();
    let turn = rows.iter().rposition(|row| row["id"] == since).map_or(&[][..], |at| &rows[at..]);
    // The engine writes down every build, also for agents that do not say what they wrote.
    let built = turn.iter().rev().find(|row| row["payload"]["type"] == "build").and_then(|row| row["payload"]["build"]["part_name"].as_str());
    // A new part has no name when it is asked for, and its first message is filed under it.
    let asked = turn.first().and_then(|row| row["part"].as_str());
    let part = match built.or(on_stage).or(asked) {
        Some(slug) => all.iter().find(|part| part["name"] == slug),
        None => {
            let active: Vec<&Value> = all.iter().filter(|part| !part["archived"].as_bool().unwrap_or(false)).collect();
            active.first().copied().filter(|_| active.len() == 1)
        }
    };
    let asks = rows.iter().any(|row| match row["payload"]["type"].as_str() {
        Some("ask") => row["payload"]["ask"]["state"] == "open",
        Some("tools" | "found") => row["payload"]["state"] == "open",
        Some("step") => row["payload"]["step"]["asks"].is_string(),
        _ => false,
    });
    let ready = part.map(entry).is_some_and(|part| part["state"] == "built" && part["verdict"] != "fail");
    let kind = if asks { "question" } else if built.is_some() && ready { "ready" } else { "reply" };
    (kind, part.and_then(|part| part["id"].as_str()).unwrap_or(project).to_string())
}

/// A part as a library card needs it. Its source, sliders and measurements stay here.
fn entry(part: &Value) -> Value {
    let build = &part["build"];
    let failed = build["status"] == "error";
    let state = if part["source"].is_null() {
        "draft"
    } else if build.is_null() {
        "unbuilt"
    } else if build["finished_at"].is_null() {
        "building"
    } else if failed {
        "failed"
    } else {
        "built"
    };
    let found = problems(part).count();
    // A stale preview is not the part as it is now, so it is never called ready. Released
    // phones read anything but a fail as ready, which is why that is said as a fail.
    let verdict = if failed || build["stale"] == true || found > 0 {
        "fail"
    } else if build.is_null() {
        "none"
    } else {
        "pass"
    };
    // The run whose shape is on screen, which for a failed build is the last good one.
    let run = build["glb_url"].as_str().and_then(|url| url.rsplit_once("?run=")).map(|(_, run)| run);
    let (project, slug) = (text(&part["project_id"]), text(&part["name"]));
    let blob = |kind: &str, run: Option<&str>| run.map(|run| format!("{kind}.{project}.{slug}.{run}"));
    // Until there is a shape, the agent's rough sketch is the part's picture.
    let seen = run.or_else(|| part["sketch"]["id"].as_str());
    json!({
        "id": part["id"],
        "name": part["title"].as_str().or(part["called"].as_str()).map_or_else(|| words(slug), str::to_string),
        "slug": slug,
        "project": { "id": project, "name": part["project_name"], "folder": part["folder"] },
        "assembly": part["assembly"],
        "state": state,
        "verdict": verdict,
        "checks": found,
        // Some of it is cut, ordered or bought, so a card says "Ready to make". A phone from
        // before this reads past it.
        "mixed": build["stats"]["making"].is_object(),
        // There is something to put together, so there are steps, and where somebody is who is at it.
        "assembles": build["stats"]["assembles"] == true,
        // `steps.get` answers for the shape on screen, whatever its checks say. False while a size isn't saved, and an
        // older nurb leaves this out: it may refuse once a change doesn't build.
        "steps": (build["stats"]["assembles"] == true && run.is_some()).then(|| part["not_saved"].is_null()),
        "place": part["place"],
        // What a part of a system can't be used without, as a sentence.
        "needs": part["needs"],
        "size_mm": build["stats"]["bbox"],
        "built_at": build["finished_at"],
        "revision": part["revision"],
        // A phone shows only the colors that the names in it say, so it gets the automatic ones written in, and how the part
        // stands when it is used. Its coordinates stay the design's, for the spots somebody points at.
        "glb": blob("glb4", run),
        // Numbered as in `serve._thumbnail_url`: a phone keeps a picture by its name, so a new look needs a new one.
        "picture": blob("picture7", seen),
        "picture_dark": blob("picture7_dark", seen),
        "link": part["share"]["url"].as_str().map(|url| json!({ "url": url, "current": part["share"]["current"] })),
    })
}

fn text(value: &Value) -> &str {
    value.as_str().unwrap_or_default()
}

/// `rail_bracket` is "Rail bracket" wherever a person reads it, as on the desktop.
pub fn words(slug: &str) -> String {
    let spaced = slug.split('_').filter(|word| !word.is_empty()).collect::<Vec<_>>().join(" ");
    let mut letters = spaced.chars();
    letters.next().map_or_else(String::new, |first| first.to_uppercase().chain(letters).collect())
}

/// Where the engine keeps a blob, or nothing when the name is not one we hand out.
pub fn blob_path(blob: &str) -> Option<String> {
    let mut pieces = blob.split('.');
    let (kind, project, slug, run) = (pieces.next()?, pieces.next()?, pieces.next()?, pieces.next()?);
    let plain = |piece: &str| {
        (1..=128).contains(&piece.len()) && piece.bytes().all(|b| b.is_ascii_alphanumeric() || b == b'_' || b == b'-')
    };
    if pieces.next().is_some() || ![project, slug, run].into_iter().all(plain) {
        return None;
    }
    match kind {
        "glb4" => Some(format!("/glb/{project}/{slug}.glb?run={run}&colored=1")),
        "picture7" => Some(format!("/thumbnail/{project}/{slug}.png?run={run}")),
        "picture7_dark" => Some(format!("/thumbnail/{project}/{slug}.png?run={run}&theme=dark")),
        "whole" => Some(format!("/api/projects/{project}/whole.png?v={run}")),
        "whole_dark" => Some(format!("/api/projects/{project}/whole.png?v={run}&theme=dark")),
        // Here they are the part's id, the name of its set of steps, and the picture in it.
        "step" => Some(format!("/api/parts/{project}/steps/phone/{slug}/{run}.png")),
        "step_dark" => Some(format!("/api/parts/{project}/steps/phone/{slug}/{run}.png?theme=dark")),
        _ => None,
    }
}

/// The engine's steps with every picture under the names a phone asks for them by.
pub fn steps(mut read: Value, part: &str) -> Value {
    fn name(value: &mut Value, part: &str, set: &str) {
        match value {
            Value::Array(all) => all.iter_mut().for_each(|one| name(one, part, set)),
            Value::Object(all) => {
                if let (Some(picture), true) = (all.get("name").and_then(Value::as_str).map(str::to_string), all.contains_key("size")) {
                    all.remove("name");
                    all.insert("light".into(), json!(format!("step.{part}.{set}.{picture}")));
                    all.insert("dark".into(), json!(format!("step_dark.{part}.{set}.{picture}")));
                } else {
                    all.values_mut().for_each(|one| name(one, part, set));
                }
            }
            _ => {}
        }
    }
    let set = text(&read["set"]).to_string();
    name(&mut read["steps"], part, &set);
    read
}

/// Truncates `text` to at most `max_bytes` UTF-8 bytes on a character boundary.
fn take_utf8_bytes(text: &str, max_bytes: usize) -> &str {
    if text.len() <= max_bytes {
        return text;
    }
    let mut end = max_bytes;
    while end > 0 && !text.is_char_boundary(end) {
        end -= 1;
    }
    &text[..end]
}

/// Validates and cleans a filename supplied by a phone so it can never escape a temp folder
/// or fail on Windows, macOS or Linux. Paths and empty names are refused.
pub fn safe_file_name(raw: &str) -> Result<String, Trouble> {
    const MAX_BYTES: usize = 180;
    if raw.contains('/') || raw.contains('\\') || raw.contains('\0') {
        return Err(trouble("bad_request", "That file name can't be used."));
    }
    let cleaned: String = raw
        .chars()
        .filter(|c| !c.is_control())
        .map(|c| if matches!(c, ':' | '*' | '?' | '"' | '<' | '>' | '|') { '_' } else { c })
        .collect();
    let trimmed = cleaned.trim().trim_start_matches('.').trim_end_matches(['.', ' ']);
    if trimmed.is_empty() {
        return Err(trouble("bad_request", "That file needs a name."));
    }
    let bounded = if trimmed.len() <= MAX_BYTES {
        trimmed.to_string()
    } else if let Some((stem, ext)) = trimmed.rsplit_once('.') {
        if !stem.is_empty() && !ext.is_empty() && ext.len() <= 24 {
            let keep = MAX_BYTES.saturating_sub(ext.len() + 1);
            let short = take_utf8_bytes(stem, keep).trim_end_matches(['.', ' ']);
            let short = if short.is_empty() { "file" } else { short };
            format!("{short}.{ext}")
        } else {
            take_utf8_bytes(trimmed, MAX_BYTES).trim_end_matches(['.', ' ']).to_string()
        }
    } else {
        take_utf8_bytes(trimmed, MAX_BYTES).trim_end_matches(['.', ' ']).to_string()
    };
    if bounded.is_empty() {
        return Err(trouble("bad_request", "That file needs a name."));
    }
    let stem = bounded.split('.').next().unwrap_or(&bounded).trim_end();
    let reserved = matches!(
        stem.to_ascii_uppercase().as_str(),
        "CON" | "PRN" | "AUX" | "NUL"
            | "COM1" | "COM2" | "COM3" | "COM4" | "COM5" | "COM6" | "COM7" | "COM8" | "COM9"
            | "LPT1" | "LPT2" | "LPT3" | "LPT4" | "LPT5" | "LPT6" | "LPT7" | "LPT8" | "LPT9"
    );
    Ok(if reserved { format!("_{bounded}") } else { bounded })
}

/// The piece at `offset`. A short one is the last, and one past the end is empty.
pub fn chunk(id: u32, bytes: &[u8], offset: usize) -> Say {
    let from = offset.min(bytes.len());
    let to = from.saturating_add(CHUNK).min(bytes.len());
    Say::Chunk { id, bytes: bytes[from..to].to_vec() }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn read() -> Value {
        json!({ "parts": [
            { "id": "p1", "name": "rail_bracket", "title": null, "project_id": "a1", "project_name": "Shelf", "folder": true,
              "assembly": null, "source": "secret source", "revision": 3,
              "build": { "status": "ok", "finished_at": "2026-12-02T10:00:00", "stats": { "bbox": [10.0, 20.0, 3.5], "hardware": [{ "kind": "insert", "size": "M3", "length": 4.0, "od": 5.0, "name": "M3 × 4 mm heat-set insert", "count": 4 }, { "kind": "magnet", "size": "6x3", "name": "6 × 3 mm round magnet", "count": 2, "note": "Pause the print at 9.4 mm and drop them in" }], "print_settings": ["Vase mode: one spiraling wall, no top, no infill"] },
                         "findings": [{ "rule": "sliver", "label": "Thin strip", "severity": "warn", "message": "A strip is thin.", "face": [1, 2] }],
                         "glb_url": "/glb/a1/rail_bracket.glb?run=r9" } },
            { "id": "p2", "name": "hook", "title": "Coat hook", "project_id": "b2", "project_name": "hook", "folder": false,
              "assembly": null, "source": null, "revision": null, "build": null },
            { "id": "p3", "name": "lid", "title": null, "project_id": "b3", "project_name": "lid", "folder": false,
              "assembly": null, "source": "x", "revision": 2,
              "build": { "status": "error", "finished_at": "2026-12-02T10:00:00", "stats": {}, "findings": [],
                         "glb_url": "/glb/b3/lid.glb?run=r1" } },
        ] })
    }

    #[test]
    fn a_failed_check_or_stale_preview_never_announces_ready() {
        let mut data = read();
        data["messages"] = json!([{"id":"start","payload":{"type":"build","build":{"part_name":"rail_bracket"}}}]);
        assert_eq!(ended(&data, "a1", "start", None).0, "ready");
        // A request nobody checked yet is the agent's to follow up, not a reason to wait.
        data["parts"][0]["build"]["findings"][0]["rule"] = json!("requirement");
        assert_eq!(ended(&data, "a1", "start", None).0, "ready");
        data["parts"][0]["build"]["findings"][0]["severity"] = json!("fail");
        assert_eq!(ended(&data, "a1", "start", None).0, "reply");
        data["parts"][0]["build"]["findings"] = json!([]);
        data["parts"][0]["build"]["stale"] = json!(true);
        assert_eq!(ended(&data, "a1", "start", None).0, "reply");
    }

    #[test]
    fn what_came_of_a_new_part_names_that_part_and_not_its_project() {
        let mut data = read();
        data["parts"].as_array_mut().unwrap().push(json!({ "id": "p4", "name": "new_part_1", "project_id": "a1", "folder": true, "source": null }));
        data["messages"] = json!([{ "id": "start", "role": "user", "part": "new_part_1" }]);
        assert_eq!(ended(&data, "a1", "start", None), ("reply", "p4".to_string()));
        // What is asked in the project's own chat is about no part.
        data["messages"][0]["part"] = Value::Null;
        assert_eq!(ended(&data, "a1", "start", None), ("reply", "a1".to_string()));
    }

    #[test]
    fn a_card_says_what_the_desktop_says_and_carries_no_source() {
        let said = library(&read());
        let part = &said["parts"][0];
        assert_eq!((&part["name"], &part["state"], &part["verdict"]), (&json!("Rail bracket"), &json!("built"), &json!("pass")));
        assert_eq!(part["checks"], 0);
        assert_eq!(part["glb"], "glb4.a1.rail_bracket.r9");
        assert_eq!(part["size_mm"], json!([10.0, 20.0, 3.5]));
        let draft = &said["parts"][1];
        assert_eq!((&draft["name"], &draft["state"], &draft["glb"]), (&json!("Coat hook"), &json!("draft"), &Value::Null));
        let failed = &said["parts"][2];
        assert_eq!((&failed["state"], &failed["verdict"], &failed["glb"]), (&json!("failed"), &json!("fail"), &json!("glb4.b3.lid.r1")));
        assert!(!said.to_string().contains("secret source"));
    }

    #[test]
    fn a_project_says_what_its_card_shows_and_a_part_what_it_needs() {
        let mut raw = read();
        raw["parts"][0]["needs"] = json!("Needs 2 pins and 2 locking keys");
        raw["projects"] = json!([{ "id": "a1", "main": ["p1"], "system": { "members": ["p1"], "picture": "5c6d" } }, { "id": "b2", "main": ["p2"] }]);
        let said = library(&raw);
        assert_eq!(said["projects"], json!([
            { "id": "a1", "main": ["p1"], "new": "yes", "system": { "members": ["p1"], "picture": "whole.a1.system.5c6d", "picture_dark": "whole_dark.a1.system.5c6d" } },
            { "id": "b2", "main": ["p2"], "new": "yes", "system": null },
        ]));
        raw["projects"][1]["needs_approval"] = json!(true);
        assert_eq!(library(&raw)["projects"][1]["new"], "trust");
        assert_eq!((&said["parts"][0]["needs"], &said["parts"][1]["needs"]), (&json!("Needs 2 pins and 2 locking keys"), &Value::Null));
        assert_eq!(part(&raw, "p1").unwrap()["needs"], "Needs 2 pins and 2 locking keys");
        assert_eq!(blob_path("whole_dark.a1.system.5c6d").unwrap(), "/api/projects/a1/whole.png?v=5c6d&theme=dark");
        // An engine on another computer can be older.
        assert_eq!(library(&read())["projects"], json!([]));
    }

    #[test]
    fn a_phone_hears_whether_the_steps_can_come() {
        let mut raw = read();
        for at in [0, 2] {
            raw["parts"][at]["build"]["stats"]["assembles"] = json!(true);
        }
        let said = library(&raw);
        // The last one didn't build, and the shape before that is still there.
        assert_eq!((&said["parts"][0]["steps"], &said["parts"][1]["steps"], &said["parts"][2]["steps"]), (&json!(true), &Value::Null, &json!(true)));
        raw["parts"][0]["not_saved"] = json!(["width"]);
        assert_eq!(library(&raw)["parts"][0]["steps"], false);
    }

    #[test]
    fn a_sketch_is_the_picture_until_there_is_a_shape() {
        let mut raw = read();
        for part in raw["parts"].as_array_mut().unwrap() {
            part["sketch"] = json!({ "id": "sketch-5f" });
        }
        let said = library(&raw);
        let draft = &said["parts"][1];
        let name = draft["picture"].as_str().unwrap();
        assert!(name.starts_with("picture7.") && name.ends_with(".sketch-5f"));
        assert!(blob_path(name).unwrap().ends_with(".png?run=sketch-5f"));
        assert!(draft["picture_dark"].is_string() && draft["glb"].is_null());
        // A change being outlined on a part is not what the part looks like.
        assert_eq!(said["parts"][0]["picture"], "picture7.a1.rail_bracket.r9");
    }

    #[test]
    fn a_part_without_a_title_has_the_name_the_engine_gives_it() {
        let mut raw = read();
        raw["parts"][0]["title"] = Value::Null;
        raw["parts"][0]["called"] = json!("Rail holder");
        assert_eq!(library(&raw)["parts"][0]["name"], "Rail holder");
    }

    #[test]
    fn archived_parts_stay_out_of_the_phone_library() {
        let mut raw = read();
        raw["parts"].as_array_mut().unwrap()[1]["archived"] = json!(true);
        let said = library(&raw);
        let ids: Vec<&str> = said["parts"].as_array().unwrap().iter().filter_map(|p| p["id"].as_str()).collect();
        assert_eq!(ids, vec!["p1", "p3"]);
    }

    #[test]
    fn a_part_carries_its_problems_without_their_geometry_or_its_warnings() {
        assert_eq!(part(&read(), "p1").unwrap()["findings"], json!([]));
        let mut raw = read();
        raw["parts"][0]["build"]["findings"][0]["severity"] = json!("fail");
        let thin = raw["parts"][0]["build"]["findings"][0].clone();
        raw["parts"][0]["build"]["findings"][0]["message"] = json!("a strip is thin.");
        raw["parts"][0]["build"]["findings"].as_array_mut().unwrap().push(thin);
        raw["parts"][0]["build"]["findings"][1]["message"] = json!("a strip is thin.");
        let said = part(&raw, "p1").unwrap();
        // The same sentence from two regions is one line, begun with a capital.
        assert_eq!(said["findings"], json!([{ "severity": "fail", "label": "Thin strip", "message": "A strip is thin." }]));
        assert_eq!(said["verdict"], "fail");
        assert_eq!(
            said["hardware"],
            json!([
                { "kind": "insert", "name": "M3 × 4 mm heat-set insert", "count": 4 },
                { "kind": "magnet", "name": "6 × 3 mm round magnet", "count": 2, "note": "Pause the print at 9.4 mm and drop them in" }
            ])
        );
        assert_eq!(said["print_settings"], json!(["Vase mode: one spiraling wall, no top, no infill"]));
        // Pulling a part apart takes the desktop's page, so a phone never hears of it.
        raw["parts"][0]["next_steps"] = json!([{ "id": "fix", "label": "Fix this", "say": "It is thin." }, { "id": "print_file", "label": "Print this part" }, { "id": "pull_apart", "label": "Pull it apart" }]);
        assert_eq!(part(&raw, "p1").unwrap()["next_steps"], json!([{ "id": "fix", "label": "Fix this", "say": "It is thin." }, { "id": "print_file", "label": "Get the print file" }]));
        assert_eq!(said["next_steps"], json!([]));
        assert_eq!(part(&read(), "p3").unwrap()["hardware"], json!([]));
        assert_eq!(part(&read(), "p3").unwrap()["print_settings"], json!([]));
        assert_eq!(part(&read(), "nope").unwrap_err().code, "gone");
    }

    #[test]
    fn a_phone_hears_how_each_piece_that_is_not_printed_is_made() {
        let mut raw = read();
        raw["parts"][0]["build"]["stats"]["hardware"] = Value::Null;
        raw["parts"][0]["build"]["stats"]["making"] = json!({ "printed": 0, "rows": [
            { "how": "sheet", "name": "Left end", "count": 2, "material": "3/4 in plywood", "letter": "B", "size": [762.0, 304.8], "thick": 18.0 },
            { "how": "laser", "name": "Lid", "count": 1, "material": "1/8 in acrylic", "letter": "C" },
            { "how": "cnc", "name": "Shelf", "count": 1, "material": "1/2 in MDF", "letter": "E" },
            { "how": "cutter", "name": "Label", "count": 1, "material": "white vinyl", "letter": "D" },
            { "how": "ordered", "name": "Steel plate", "count": 1, "material": "mild steel", "size": [80.0, 60.5], "thick": 4.0 },
            { "how": "bought", "name": "3 in swivel caster", "count": 4 },
            { "how": "bought", "name": "Wood glue", "count": 0 },
            { "how": "loose", "name": "Piece", "count": 1 },
        ] });
        raw["parts"][0]["next_steps"] = json!([{ "id": "make", "label": "Make this" }]);
        let said = part(&raw, "p1").unwrap();
        // The library says it too, for the line on a card.
        assert_eq!((&library(&raw)["parts"][0]["mixed"], &library(&read())["parts"][0]["mixed"]), (&json!(true), &json!(false)));
        assert_eq!(said["hardware"], json!([
            { "kind": "sheet", "name": "Left end", "count": 2, "note": "Cut from 3/4 in plywood" },
            { "kind": "sheet", "name": "Lid", "count": 1, "note": "Cut on your laser from 1/8 in acrylic" },
            { "kind": "sheet", "name": "Shelf", "count": 1, "note": "Cut on your CNC router from 1/2 in MDF" },
            { "kind": "sheet", "name": "Label", "count": 1, "note": "Cut on your cutting machine from white vinyl" },
            { "kind": "ordered", "name": "Steel plate", "count": 1, "note": "Order it in mild steel, 80 × 60.5 mm" },
            { "kind": "bought", "name": "3 in swivel caster", "count": 4 },
            { "kind": "bought", "name": "Wood glue", "count": 1 },
            { "kind": "loose", "name": "Piece", "count": 1 },
        ]));
        // Only the checked plan says what to cut a panel to, and only for that same panel.
        let note = |raw: &Value| part(raw, "p1").unwrap()["hardware"][0]["note"].clone();
        let plan = |count: u32| json!({ "plan": { "unit": "in", "panels": [{ "letter": "B", "name": "Left end", "count": count, "size": "30 × 12" }] } });
        for laid in [json!({ "refused": ["Two panels overlap."] }), plan(3)] {
            sized(&mut raw, "p1", &laid);
            assert_eq!(note(&raw), "Cut from 3/4 in plywood");
        }
        sized(&mut raw, "p1", &plan(2));
        assert_eq!(note(&raw), "Cut from 3/4 in plywood, 30 × 12 in");
        // What is on screen is not what the plan would be of.
        assert!(cut_plan(&raw, "p1").is_some() && cut_plan(&read(), "p1").is_none());
        raw["parts"][0]["build"]["stale"] = json!(true);
        assert!(cut_plan(&raw, "p1").is_none());
        // There is no print file to hand over.
        assert_eq!(said["next_steps"], json!([]));
    }

    #[test]
    fn a_blob_name_reaches_only_a_part_s_shape_and_picture() {
        assert_eq!(blob_path("glb4.a1.rail_bracket.r9").unwrap(), "/glb/a1/rail_bracket.glb?run=r9&colored=1");
        assert_eq!(blob_path("picture7_dark.a1.lid.r9").unwrap(), "/thumbnail/a1/lid.png?run=r9&theme=dark");
        assert_eq!(blob_path("step_dark.p1.5c6d.3-0").unwrap(), "/api/parts/p1/steps/phone/5c6d/3-0.png?theme=dark");
        // A screw has a name of its own beside its picture's.
        let said = steps(json!({ "set": "5c6d", "steps": [{ "takes": [{ "name": "Screw", "count": 4, "picture": { "name": "3-0", "size": [80, 60] } }] }] }), "p1");
        assert_eq!(said["steps"][0]["takes"][0], json!({ "name": "Screw", "count": 4, "picture": { "light": "step.p1.5c6d.3-0", "dark": "step_dark.p1.5c6d.3-0", "size": [80, 60] } }));
        for bad in [
            "", "glb", "glb.a.b", "glb.a.b.c.d", "api.a.b.c", "glb...", "glb.a/../../api.b.c", "glb.a.b.c&x=1",
            "glb.a.b.c\r\nHost: evil", "glb.a b.c.d", "glb.%2e.b.c",
        ] {
            assert_eq!(blob_path(bad), None, "{bad:?}");
        }
    }

    #[test]
    fn only_the_listed_operations_parse() {
        let ask = |op: &str, args: Value| parse(json!({ "id": 1, "op": op, "args": args })).unwrap().1;
        assert_eq!(ask("printers.list", json!({})), Ok(Op::Printers {}));
        assert_eq!(ask("library.list", json!({})), Ok(Op::Library {}));
        let id = "0123456789abcdef0123456789abcdef";
        assert_eq!(ask("steps.place", json!({ "part": id })), Ok(Op::Place { part: Id(id.into()), to: Went::default() }));
        assert!(matches!(ask("steps.place", json!({ "part": id, "step": "code", "n": 7, "of": 16, "computer": true, "ago": 900 })), Ok(Op::Place { to: Went { n: Some(7), ago: 900, .. }, .. })));
        assert_eq!(ask("chat.sing", json!({})).unwrap_err().code, "unknown_op");
        let id = "0123456789abcdef0123456789abcdef";
        assert!(ask("chat.open", json!({ "chat": id })).is_ok());
        for bad in ["", "..", "../../../../../../etc/passwd....", "0123456789ABCDEF0123456789ABCDEF"] {
            assert_eq!(ask("chat.open", json!({ "chat": bad })).unwrap_err().code, "bad_request", "{bad:?}");
            assert_eq!(ask("photo.put", json!({ "photo": bad, "offset": 0 })).unwrap_err().code, "bad_request", "{bad:?}");
        }
        assert_eq!(ask("blob.get", json!({ "blob": "x", "offset": -1 })).unwrap_err().code, "bad_request");
        assert!(parse(json!({ "op": "library.list" })).is_err());
    }

    #[test]
    fn an_alert_names_a_part_the_way_the_phone_does() {
        // LibraryTests.swift has the same two lines.
        assert_eq!(alert_ref("0123456789abcdef0123456789abcdef"), "adb13b88b2b148cab03bc17873e1abfe");
    }

    #[test]
    fn only_a_slicer_we_know_is_ever_opened() {
        let at = |path: &str| slicer(&json!({ "opener": { "name": "x", "path": path } }));
        assert_eq!(at("/Applications/BambuStudio.app/Contents/MacOS/BambuStudio"), Some(("BambuStudio".into(), "Bambu Studio".into())));
        assert_eq!(at("/Users/sam/Applications/PrusaSlicer.app"), Some(("PrusaSlicer".into(), "PrusaSlicer".into())));
        assert_eq!(at("/Applications/Snapmaker Orca.app/Contents/MacOS/SnapmakerOrca"), Some(("Snapmaker Orca".into(), "Snapmaker Orca".into())));
        assert_eq!(at("/Applications/ElegooSlicer.app"), Some(("ElegooSlicer".into(), "Elegoo Slicer".into())));
        assert_eq!(at("/Applications/Flash Studio.app/Contents/MacOS/Flash Studio"), Some(("Flash Studio".into(), "Flash Studio".into())));
        let flash = r"C:\Program Files\Flashforge\Flash Studio Desktop\flash studio.exe";
        assert_eq!(at(flash), Some((flash.into(), "Flash Studio".into())));
        let windows = r"C:\Program Files\Bambu Studio\bambu-studio.exe";
        assert_eq!(at(windows), Some((windows.into(), "Bambu Studio".into())));
        let orca = "D:/Applications/OrcaSlicer/ORCA-SLICER.EXE";
        assert_eq!(at(orca), Some((orca.into(), "OrcaSlicer".into())));
        for other in ["/usr/local/bin/orca-slicer", "/Applications/Calculator.app", "", "orca-slicer.exe", r"C:orca-slicer.exe", r"C:\Apps\..\orca-slicer.exe", r"C:\Windows\cmd.exe", r"C:\Apps\orca-slicer.exe.bat"] {
            assert_eq!(at(other), None, "{other}");
        }
        assert_eq!(slicer(&json!({ "opener": null })), None);
    }

    #[test]
    fn a_custom_slicer_from_local_config_is_validated_and_opened() {
        let custom_mac = json!({
            "opener": { "name": "custom_cura", "label": "UltiMaker Cura", "path": "/Applications/UltiMaker Cura.app", "custom": true }
        });
        assert_eq!(slicer(&custom_mac), Some(("/Applications/UltiMaker Cura.app".into(), "UltiMaker Cura".into())));

        let custom_win = r"C:\Program Files\UltiMaker Cura\UltiMaker-Cura.exe";
        let printers = json!({
            "slicers": [
                { "name": "custom_cura", "label": "UltiMaker Cura", "path": custom_win, "custom": true },
                { "name": "custom_bad", "label": "Bad", "path": r"C:\Apps\..\evil.exe", "custom": true },
                { "name": "custom_bat", "label": "Bat", "path": r"C:\Apps\run.bat", "custom": true },
                { "name": "untrusted", "label": "Untrusted", "path": "/Applications/Calculator.app" }
            ]
        });
        assert_eq!(named_slicer(&printers, "custom_cura"), Some(custom_win.into()));
        assert_eq!(named_slicer(&printers, "custom_bad"), None);
        assert_eq!(named_slicer(&printers, "custom_bat"), None);
        assert_eq!(named_slicer(&printers, "untrusted"), None);
    }

    #[test]
    fn a_desktop_slicer_choice_is_resolved_from_installed_applications() {
        let path = r"C:\Program Files\OrcaSlicer\orca-slicer.exe";
        let printers = json!({ "slicers": [{ "name": "OrcaSlicer", "path": path }] });
        assert_eq!(named_slicer(&printers, "OrcaSlicer"), Some(path.into()));
        assert_eq!(named_slicer(&printers, "BambuStudio"), None);
        assert_eq!(named_slicer(&printers, path), None);
        assert_eq!(named_slicer(&json!({ "slicers": [{ "name": "OrcaSlicer", "path": r"C:\Windows\cmd.exe" }] }), "OrcaSlicer"), None);
        assert_eq!(named_slicer(&json!({ "slicers": [{ "name": "OrcaSlicer", "path": r"C:\Apps\bambu-studio.exe" }] }), "OrcaSlicer"), None);
        assert_eq!(named_slicer(&json!({ "slicers": [{ "name": "PrusaSlicer", "path": "/Applications/PrusaSlicer.app" }] }), "PrusaSlicer"), Some("PrusaSlicer".into()));
    }

    #[cfg(target_os = "linux")]
    #[test]
    fn a_phone_opens_the_linux_slicer_the_engine_named() {
        let opener = |name: &str, path: &str| json!({ "opener": { "name": name, "path": path } });
        assert_eq!(slicer(&opener("OrcaSlicer", "/usr/bin/orca-slicer")), Some(("/usr/bin/orca-slicer".into(), "OrcaSlicer".into())));
        assert_eq!(slicer(&opener("FlashStudio", "/opt/bin/flash studio")), Some(("/opt/bin/flash studio".into(), "Flash Studio".into())));
        assert_eq!(slicer(&opener("Other", "/bin/sh")), None);
        assert_eq!(slicer(&opener("OrcaSlicer", "orca-slicer")), None);
    }

    #[cfg(target_os = "linux")]
    #[test]
    fn a_linux_slicer_is_only_one_the_engine_found() {
        let flatpak = "/usr/bin/flatpak run com.prusa3d.PrusaSlicer";
        let printers = json!({
            "slicers": [
                { "name": "PrusaSlicer", "path": flatpak },
                { "name": "Other", "path": "/bin/sh" },
                { "name": "custom_cura", "label": "Cura", "path": "/opt/Cura.AppImage", "custom": true },
                { "name": "custom_bad", "label": "Bad", "path": "/opt/../bin/sh", "custom": true }
            ]
        });
        assert_eq!(installed_slicer(&printers, "PrusaSlicer"), Some(flatpak.into()));
        assert_eq!(installed_slicer(&printers, "OrcaSlicer"), None);
        assert_eq!(installed_slicer(&printers, "Other"), None);
        assert_eq!(installed_slicer(&printers, flatpak), None);
        assert_eq!(installed_slicer(&printers, "custom_cura"), Some("/opt/Cura.AppImage".into()));
        assert_eq!(installed_slicer(&printers, "custom_bad"), None);
    }

    #[test]
    fn a_blob_ends_with_a_short_piece() {
        let bytes = vec![1; CHUNK];
        let size = |offset| match chunk(1, &bytes, offset) {
            Say::Chunk { bytes, .. } => bytes.len(),
            Say::Json(_) => unreachable!(),
        };
        assert_eq!((size(0), size(CHUNK), size(usize::MAX)), (CHUNK, 0, 0));
    }

    #[test]
    fn a_file_name_from_a_phone_stays_a_safe_filename() {
        assert_eq!(safe_file_name("spec.md").unwrap(), "spec.md");
        assert_eq!(safe_file_name("Bracket Spec (v2).md").unwrap(), "Bracket Spec (v2).md");
        assert_eq!(safe_file_name("a:b*c?.md").unwrap(), "a_b_c_.md");
        assert_eq!(safe_file_name("CON.md").unwrap(), "_CON.md");
        assert_eq!(safe_file_name("CON .md").unwrap(), "_CON .md");
        let long = format!("{}.md", "a".repeat(200));
        let cleaned = safe_file_name(&long).unwrap();
        assert!(cleaned.ends_with(".md") && cleaned.len() <= 180);
        let cjk = format!("{}.md", "あ".repeat(90));
        let cleaned_cjk = safe_file_name(&cjk).unwrap();
        assert!(cleaned_cjk.ends_with(".md") && cleaned_cjk.len() <= 180);
        for bad in ["", "   ", ".", "..", "...", "../secret.md", r"a\b.md", "bad\0name.md"] {
            assert_eq!(safe_file_name(bad).unwrap_err().code, "bad_request", "{bad:?}");
        }
    }
}

/// The phone reviews the same snapshot. It never receives source or a rebuild capability.
pub fn link_review(review: &Value) -> Value {
    let disclosure = if let Some(reason) = review["fixed"].as_str() {
        format!("{reason} Anyone with the link can download a fixed-size copy. The original source and notes stay here.")
    } else {
        "Anyone with the link can download this part and open a copy with its source and notes.".into()
    };
    let mut rows = vec![disclosure, String::new()];
    for key in ["inputs", "helpers", "files", "measurements"] {
        let entries: Vec<_> = review[key].as_array().into_iter().flatten().map(|entry| {
            if key == "inputs" {
                let value = &entry["value"];
                format!("{} {}", entry["name"].as_str().unwrap_or_default().replace('_', " "),
                        value.as_str().map(String::from).unwrap_or_else(|| value.to_string()))
            } else {
                entry.as_str().unwrap_or_default().to_owned()
            }
        }).collect();
        if !entries.is_empty() {
            rows.push(format!("{}{}: {}", key[..1].to_uppercase(), &key[1..], entries.join(", ")));
        }
    }
    rows.push(format!("Engine: {}", review["engine"].as_str().unwrap_or_default()));
    json!({ "digest": review["digest"], "summary": rows.join("\n") })
}
