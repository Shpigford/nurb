//! Signing in at nurb.app, for a page of one's own with the projects somebody publishes.
//! docs/people/PROTOCOL.md is the contract with the site.
//!
//! The session is here, in the system's keychain, and nowhere else: neither the page nor
//! the engine, a log or an agent ever has it. Everything is typed in nurb's modal
//! (`private_window.rs`), and `press` says which of its screens comes next.

use std::path::{Path, PathBuf};
use std::sync::{Arc, Mutex};
use std::time::Duration;

use reqwest::Method;
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use tauri::{AppHandle, Emitter, Manager, State};
use tokio::sync::Notify;

use crate::phone::Vault;
use crate::private_line::Line;
use crate::private_window::By;

/// The switch for all of it in the app people download. While it is off, that app shows nothing
/// of this and asks no site for anything. While it is on, the site's own `open` decides.
const OPEN: bool = true;
const HOST: &str = "https://nurb.app";
const PATIENCE: Duration = Duration::from_secs(20);
/// For one file, which can have 40 MB.
const SENDING: Duration = Duration::from_secs(600);
/// Characters of a sentence or a list from the site that are shown.
const LONGEST: usize = 400;
/// Bytes of an answer that are read.
const MOST: usize = 1024 * 1024;

/// Which site, or none. The app people download knows only the real one, and a debug build only
/// the one it is told, so that no test ends up among real people.
fn host() -> Option<String> {
    if cfg!(debug_assertions) {
        return secure(&std::env::var("NURB_PEOPLE_HOST").ok()?);
    }
    OPEN.then(|| HOST.into())
}

/// Only https, except for this computer itself.
fn secure(host: &str) -> Option<String> {
    let url = reqwest::Url::parse(host).ok()?;
    let here = matches!(url.host_str(), Some("127.0.0.1" | "localhost" | "[::1]"));
    (url.scheme() == "https" || url.scheme() == "http" && here).then(|| url.origin().ascii_serialization())
}

/// Whether this version comes before that one, by its numbers. One that isn't a version is before none.
fn older(this: &str, that: &str) -> bool {
    let numbers = |version: &str| version.split('-').next().unwrap_or_default().split('.').map(|n| n.parse::<u32>().ok()).collect::<Option<Vec<_>>>();
    matches!((numbers(this), numbers(that)), (Some(this), Some(that)) if this < that)
}

/// Who is signed in, as the keychain has it.
#[derive(Clone, Serialize, Deserialize, PartialEq)]
struct Kept {
    /// A session belongs to the site that gave it, and goes to no other.
    host: String,
    session: String,
    email: String,
    /// The one in the address of their page. None until they have picked one.
    name: Option<String>,
    shown: String,
}

/// Why the site didn't do it.
#[derive(Debug)]
struct No {
    /// Empty when nothing came back.
    code: String,
    /// For the person.
    says: String,
    more: Value,
}

pub struct People {
    host: String,
    http: reqwest::Client,
    vault: Vault,
    /// A file that is there once somebody signed in. Without it the keychain isn't asked, because
    /// a locked one can put up a question of its own, and most people never sign in.
    marker: PathBuf,
    /// This app's.
    version: String,
    /// Whether something can be published there with this app, as the site said last. None until it answered.
    offers: Mutex<Option<bool>>,
    /// The outer one is None until the keychain was asked.
    kept: Mutex<Option<Option<Kept>>>,
    /// Told when the modal closes.
    pub closed: Notify,
}

/// Where somebody is on the way to a name.
pub enum Step {
    Email,
    Code { email: String },
    /// `back` when they came here through the two steps before.
    Name { back: bool },
    /// Their name belongs to somebody else. With what they had typed.
    Held { back: bool, shown: String, name: String, write_to: String },
    Young,
}

/// A screen of the modal and what its buttons are about. None closes it.
pub type Next = Option<(Value, Step)>;

impl People {
    fn new(host: String, vault: Vault, marker: PathBuf, version: &str) -> Result<Self, String> {
        let http = reqwest::Client::builder()
            // A session doesn't go along to wherever an answer points.
            .redirect(reqwest::redirect::Policy::none())
            .timeout(PATIENCE)
            .user_agent("nurb")
            .build()
            .map_err(|error| error.to_string())?;
        Ok(Self { host, http, vault, marker, version: version.into(), offers: Mutex::default(), kept: Mutex::default(), closed: Notify::new() })
    }

    /// The site as people read it. The pretend one on this computer stands for the real one.
    fn site(&self) -> &str {
        let site = self.host.split("://").last().unwrap_or(&self.host);
        if self.host.starts_with("http://") { "nurb.app" } else { site }
    }

    fn kept(&self) -> Result<Option<Kept>, String> {
        let mut kept = self.kept.lock().unwrap();
        if kept.is_none() {
            let bytes = if self.marker.exists() { self.vault.read()? } else { None };
            let read = bytes.and_then(|bytes| serde_json::from_slice::<Kept>(&bytes).ok());
            *kept = Some(read.filter(|one| one.host == self.host));
        }
        Ok(kept.clone().flatten())
    }

    fn keep(&self, new: Kept) -> Result<(), String> {
        let mut kept = self.kept.lock().unwrap();
        std::fs::write(&self.marker, "").map_err(|error| error.to_string())?;
        self.vault.write(&serde_json::to_vec(&new).map_err(|error| error.to_string())?)?;
        *kept = Some(Some(new));
        Ok(())
    }

    /// Changes what is known of a person, unless somebody else signed in or they signed out meanwhile.
    fn learn(&self, session: &str, me: &Value) -> Result<bool, String> {
        let Some(old) = self.kept()?.filter(|one| one.session == session) else { return Ok(false) };
        let new = Kept {
            email: me["email"].as_str().unwrap_or(&old.email).into(),
            name: me["name"].as_str().map(str::to_string),
            shown: me["shown"].as_str().unwrap_or_default().into(),
            ..old.clone()
        };
        let changed = new != old;
        if changed {
            self.keep(new)?;
        }
        Ok(changed)
    }

    fn forget(&self, session: &str) -> Result<(), String> {
        let mut kept = self.kept.lock().unwrap();
        if kept.as_ref().and_then(Option::as_ref).is_some_and(|one| one.session == session) {
            self.vault.delete()?;
            let _ = std::fs::remove_file(&self.marker);
            *kept = Some(None);
        }
        Ok(())
    }

    async fn ask(&self, method: Method, path: &str, session: Option<&str>, body: Option<Value>) -> Result<Value, No> {
        let request = self.request(method, path, session);
        let (status, said) = answered(if let Some(body) = body { request.json(&body) } else { request }).await.ok_or_else(|| No {
            code: String::new(),
            says: format!("nurb can’t reach {}. Check your internet connection and try again.", self.site()),
            more: Value::Null,
        })?;
        if (200..300).contains(&status) {
            return Ok(said);
        }
        Err(No {
            code: said["code"].as_str().unwrap_or("other").into(),
            says: said["error"].as_str().map_or_else(|| "That didn’t work. Try again in a few minutes.".into(), short),
            more: said,
        })
    }

    fn request(&self, method: Method, path: &str, session: Option<&str>) -> reqwest::RequestBuilder {
        let request = self.http.request(method, format!("{}/api/v1{path}", self.host));
        if let Some(session) = session { request.bearer_auth(session) } else { request }
    }

    /// Makes a request of the engine's with the session, which it never sees. Projects, and what
    /// others made from them. Of who somebody is, it hears only what their page shows of them.
    ///
    /// A file on its way ends when the modal closes: "Not now" is also for one that takes minutes.
    async fn relay(&self, asks: &Value) -> Option<(u16, Value)> {
        let path = asks["path"].as_str()?;
        if !may_ask(asks["method"].as_str()?, path) {
            return None;
        }
        let kept = self.kept().ok()??;
        let mut request = self.request(Method::from_bytes(asks["method"].as_str()?.as_bytes()).ok()?, path, Some(&kept.session));
        if let Some(key) = asks["key"].as_str() {
            request = request.header("Idempotency-Key", key);
        }
        if let Some(file) = asks["file"].as_str() {
            request = request.timeout(SENDING).body(std::fs::read(file).ok()?);
        } else if !asks["json"].is_null() {
            request = request.json(&asks["json"]);
        }
        let said = tokio::select! {
            said = answered(request) => said?,
            () = self.closed.notified(), if asks["file"].is_string() => return None,
        };
        if said.1["code"] == "signed_out" {
            let _ = self.forget(&kept.session);
        }
        if path == "/me" && said.0 == 200 {
            return Some((200, json!({ "about": said.1["about"], "picture": said.1["picture"] })));
        }
        Some(said)
    }

    /// Asks who they are now. A session that ended is forgotten. True when something changed.
    async fn look(&self) -> Result<bool, String> {
        let Some(kept) = self.kept()? else { return Ok(false) };
        match self.ask(Method::GET, "/me", Some(&kept.session), None).await {
            Ok(me) => self.learn(&kept.session, &me),
            Err(no) if no.code == "signed_out" => self.forget(&kept.session).map(|()| true),
            Err(_) => Ok(false),
        }
    }

    /// Whether the site is open, and only a clear yes counts. It also says which apps are too old to publish:
    /// those still open projects and take them down.
    async fn is_open(&self) -> bool {
        let said = self.ask(Method::GET, "/hello", None, None).await;
        // Without an answer, what it said last still holds.
        if said.as_ref().is_err_and(|no| no.code.is_empty()) {
            return false;
        }
        let hello = said.unwrap_or_default();
        let open = hello["open"] == true;
        *self.offers.lock().unwrap() = Some(open && !older(&self.version, hello["min_app"].as_str().unwrap_or_default()));
        open
    }

    /// What Settings and the Publish button show, or None while there is nothing to show.
    async fn told(&self) -> Result<Option<Value>, String> {
        let kept = self.kept()?;
        if kept.is_none() && !self.is_open().await {
            return Ok(None);
        }
        let offers = *self.offers.lock().unwrap();
        Ok(Some(match kept {
            Some(one) => json!({
                "email": one.email,
                "name": one.name,
                "shown": one.shown,
                "address": one.name.as_ref().map(|name| format!("{}/@{name}", self.site())),
                "page": one.name.as_ref().map(|name| format!("{}/@{name}", self.host)),
                "offers": offers,
            }),
            None => json!({ "email": null, "offers": offers }),
        }))
    }

    /// Without an answer, this computer still forgets its session. Everywhere needs the site.
    async fn sign_out(&self, everywhere: bool) -> Result<(), String> {
        let Some(kept) = self.kept()? else { return Ok(()) };
        match self.ask(Method::POST, "/sign-out", Some(&kept.session), Some(json!({ "everywhere": everywhere }))).await {
            Err(no) if everywhere && no.code != "signed_out" => Err(no.says),
            _ => self.forget(&kept.session),
        }
    }

    /// The first screen, or None for somebody who is signed in and has a name.
    /// `publishing` when a project waits for it.
    pub fn start(&self, publishing: bool) -> Result<Next, String> {
        Ok(match self.kept()? {
            None => Some((email(publishing, "", None), Step::Email)),
            Some(one) if one.name.is_none() => Some((self.name(false, json!({ "shown": one.shown })), Step::Name { back: false })),
            Some(_) => None,
        })
    }

    fn name(&self, back: bool, had: Value) -> Value {
        name(self.site(), back, &had)
    }

    /// What a press on one of these screens leads to. A wrong word or a missing answer is
    /// said on the screen it is about, with everything typed still there. `wanted` is false
    /// once the modal was closed.
    pub async fn press(&self, step: Step, act: &str, words: &Value, wanted: impl Fn() -> bool) -> Result<Next, String> {
        let typed = |field: &str| words[field].as_str().unwrap_or_default().trim().to_string();
        match (step, act) {
            (Step::Email, "send") => {
                let to = typed("email");
                Ok(Some(match self.send(&to).await {
                    Ok(()) => (code(&to, None, None), Step::Code { email: to }),
                    Err(no) => (email(false, &to, Some(no)), Step::Email),
                }))
            }
            (Step::Code { email: to }, "again") => {
                let said = match self.send(&to).await {
                    Ok(()) => "A new code is on its way. Only the newest one works.".into(),
                    Err(no) => no.says,
                };
                Ok(Some((code(&to, None, Some(said)), Step::Code { email: to })))
            }
            (Step::Code { email: to }, "other") => Ok(Some((email(false, &to, None), Step::Email))),
            (Step::Code { email: to }, "go") => self.sign_in(to, typed("code"), wanted).await,
            (Step::Name { back: true }, "back") => {
                let before = self.kept()?.map(|one| one.email).unwrap_or_default();
                self.sign_out(false).await?;
                Ok(Some((email(false, &before, None), Step::Email)))
            }
            (Step::Name { .. }, "me") if words["is_16"] == "no" => {
                self.too_young().await?;
                Ok(Some((young(), Step::Young)))
            }
            (Step::Name { back }, "me") => self.call(back, typed("shown"), typed("name").to_lowercase()).await,
            (Step::Held { back, shown, .. }, "pick") => Ok(Some((self.name(back, json!({ "shown": shown, "is_16": "yes" })), Step::Name { back }))),
            _ => Err("That didn’t work. Close this and try again.".into()),
        }
    }

    async fn send(&self, to: &str) -> Result<(), No> {
        self.ask(Method::POST, "/sign-in/code", None, Some(json!({ "email": to }))).await.map(|_| ())
    }

    async fn sign_in(&self, to: String, typed: String, wanted: impl Fn() -> bool) -> Result<Next, String> {
        let said = match self.ask(Method::POST, "/sign-in", None, Some(json!({ "email": to, "code": typed }))).await {
            Ok(said) => said,
            Err(no) if no.code == "wrong_code" => {
                let screen = wrong_code(&to, &typed, no.more["tries"].as_u64());
                return Ok(Some((screen, Step::Code { email: to })));
            }
            Err(no) => return Ok(Some((code(&to, None, Some(no.says)), Step::Code { email: to }))),
        };
        // It goes into a header, so nothing else may be in it.
        let Some(session) = said["session"].as_str().filter(|s| !s.is_empty() && s.bytes().all(|b| b.is_ascii_graphic())) else {
            return Ok(Some((code(&to, None, Some("That didn’t work. Ask for a new code.".into())), Step::Code { email: to })));
        };
        let new = Kept { host: self.host.clone(), session: session.into(), email: to, name: said["name"].as_str().map(str::to_string), shown: String::new() };
        // Nobody is there any more, or it can't be kept: then it mustn't stay good either.
        let kept = if wanted() { self.keep(new.clone()) } else { Err("Stopped.".into()) };
        if let Err(why) = kept {
            let _ = self.ask(Method::POST, "/sign-out", Some(session), Some(json!({ "everywhere": false }))).await;
            return Err(why);
        }
        if new.name.is_none() {
            return Ok(Some((self.name(true, json!({})), Step::Name { back: true })));
        }
        self.look().await?;
        Ok(None)
    }

    async fn call(&self, back: bool, shown: String, wants: String) -> Result<Next, String> {
        let Some(kept) = self.kept()? else { return Ok(Some((email(false, "", None), Step::Email))) };
        let asked = json!({ "shown": shown, "name": wants, "agree": true, "is_16": true });
        let no = match self.ask(Method::PATCH, "/me", Some(&kept.session), Some(asked)).await {
            Ok(me) => {
                self.learn(&kept.session, &me)?;
                return Ok(None);
            }
            Err(no) => no,
        };
        if no.code == "signed_out" {
            self.forget(&kept.session)?;
            let why = No { says: "You were signed out. Ask for a new code.".into(), ..no };
            return Ok(Some((email(false, &kept.email, Some(why)), Step::Email)));
        }
        if no.code == "name" && no.more["state"] == "held" {
            let write_to = no.more["write_to"].as_str().unwrap_or_default().to_string();
            return Ok(Some((held(&wants), Step::Held { back, shown, name: wants, write_to })));
        }
        let mut had = json!({ "shown": shown, "name": wants, "is_16": "yes" });
        match no.code.as_str() {
            "name_taken" => had["seen"] = taken(&no.more),
            "name" => had["seen"] = json!({ "wrong": no.says }),
            "shown" => had["wrong"] = json!(no.says),
            _ => had["problem"] = json!(no.says),
        }
        Ok(Some((self.name(back, had), Step::Name { back })))
    }

    /// The site keeps nothing of somebody under 16, so the account they just made ends. One
    /// that has a name by now is somebody's page, and only this computer signs out of it.
    async fn too_young(&self) -> Result<(), String> {
        let Some(kept) = self.kept()? else { return Ok(()) };
        let me = self.ask(Method::GET, "/me", Some(&kept.session), None).await;
        if me.is_ok_and(|me| me.get("name").is_some_and(Value::is_null)) {
            let _ = self.ask(Method::DELETE, "/me", Some(&kept.session), None).await;
        }
        self.sign_out(false).await
    }

    /// What stands under a name while it is typed: null when there is nothing to say.
    pub async fn check(&self, name: &str, shown: &str) -> Value {
        if !could_be_a_name(name) {
            return json!({ "wrong": RULE });
        }
        let Ok(Some(kept)) = self.kept() else { return Value::Null };
        let mut path = reqwest::Url::parse("http://x/names/").expect("a fixed address");
        path.set_path(&format!("/names/{name}"));
        path.query_pairs_mut().append_pair("shown", shown);
        let path = format!("{}?{}", path.path(), path.query().unwrap_or_default());
        match self.ask(Method::GET, &path, Some(&kept.session), None).await {
            Ok(said) if said["state"] == "free" => json!({ "fine": "This address is available. You can change it once a year." }),
            Ok(said) if said["state"] == "taken" => taken(&said),
            Ok(said) if said["state"] == "held" => json!({ "wrong": format!("“{name}” is kept for its owner.") }),
            // The press says what is wrong, if it still is.
            _ => Value::Null,
        }
    }

    /// Where a link in one of these screens goes. The page only says which.
    pub fn link(&self, step: &Step, which: &str) -> Option<String> {
        match (which, step) {
            ("rules" | "terms", _) => Some(format!("{}/{which}", self.host)),
            ("write", Step::Held { name, write_to, .. }) if is_address(write_to) => Some(format!("mailto:{write_to}?subject=The%20name%20{name}")),
            _ => None,
        }
    }
}

/// The status and the answer. None when there was none, and also for a page of a café's
/// Wi-Fi: it says nothing about the site.
async fn answered(request: reqwest::RequestBuilder) -> Option<(u16, Value)> {
    let mut answer = request.send().await.ok()?;
    let mut bytes = Vec::new();
    while let Some(more) = answer.chunk().await.ok()? {
        bytes.extend_from_slice(&more);
        if bytes.len() > MOST {
            return None;
        }
    }
    let said = serde_json::from_slice(&bytes).ok().filter(Value::is_object)?;
    Some((answer.status().as_u16(), said))
}

fn short(text: &str) -> String {
    text.chars().take(LONGEST).collect()
}

/// What the engine may ask for with the session. The account itself can be read there and never
/// changed, because the same address ends it.
fn may_ask(method: &str, path: &str) -> bool {
    let reads = method == "GET" && (path == "/me" || path == "/me/projects" || matches!(path.split('?').next(), Some("/me/builds" | "/me/made")));
    (reads || path == "/projects" || path.starts_with("/projects/")) && !path.contains("..") && !path.contains('#')
}

/// An address the site named, so that nothing else can hide in the link made of it.
fn is_address(text: &str) -> bool {
    text.split_once('@').is_some_and(|(who, at)| !who.is_empty() && at.contains('.')) && text.bytes().all(|b| b.is_ascii_alphanumeric() || b"@.-_+".contains(&b))
}

const RULE: &str = "3 to 20 small letters, digits and single hyphens, with a letter first.";

fn could_be_a_name(name: &str) -> bool {
    (3..=20).contains(&name.len())
        && name.starts_with(|c: char| c.is_ascii_lowercase())
        && name.split('-').all(|piece| !piece.is_empty() && piece.bytes().all(|b| b.is_ascii_lowercase() || b.is_ascii_digit()))
}

/// Somebody has it, and up to three that are free.
fn taken(said: &Value) -> Value {
    let free: Vec<&str> = said["free"].as_array().into_iter().flatten().filter_map(Value::as_str).filter(|name| could_be_a_name(name)).take(3).collect();
    json!({ "wrong": if free.is_empty() { "Somebody has this address. Try another one." } else { "Somebody has this address. These are available:" }, "ideas": free })
}

fn email(publishing: bool, had: &str, no: Option<No>) -> Value {
    let (wrong, problem) = match no {
        Some(no) if no.code == "email" => (Some(no.says), None),
        Some(no) => (None, Some(no.says)),
        None => (None, None),
    };
    json!({
        "account": true,
        "title": if publishing { "Your first page needs a name on it" } else { "Sign in to nurb" },
        "before": [[[if publishing {
            "You get a small public page with your name and what you publish. For that we send a code to your email address. There’s no password, and nobody else sees the address."
        } else {
            "We send a code to your email address. There’s no password, and nobody else sees the address."
        }, false]]],
        "fields": [{ "name": "email", "label": "Your email address", "kind": "email", "value": had, "wrong": wrong }],
        "problem": problem,
        "buttons": [{ "act": "leave", "label": "Not now", "look": "plain" }, { "act": "send", "label": "Send me a code", "look": "accent" }],
    })
}

fn code(to: &str, had: Option<&str>, problem: Option<String>) -> Value {
    json!({
        "account": true,
        "title": "Type the code from the email",
        "before": [[[format!("It went to {to} and works for ten minutes."), false]]],
        "fields": [{ "name": "code", "label": "The code", "kind": "code", "value": had }],
        "after": [[["Nothing there? Look in spam, or ", false], ["send it again", false, "again"], [".", false]]],
        "problem": problem,
        "buttons": [{ "act": "other", "label": "Another address", "look": "plain", "empty": true }, { "act": "go", "label": "Go on", "look": "accent" }],
    })
}

/// `tries` is how many are left, when the site says so.
fn wrong_code(to: &str, had: &str, tries: Option<u64>) -> Value {
    let left = match tries {
        Some(0) => "It doesn’t work any more after five wrong tries.".into(),
        Some(1) => "Compare it with the newest email. You have one more try.".into(),
        Some(n @ 2..=4) => format!("Compare it with the newest email. You have {} more tries.", ["two", "three", "four"][n as usize - 2]),
        _ => "Compare it with the newest email.".into(),
    };
    let mut screen = code(to, Some(had), None);
    screen["title"] = json!("That’s not the code");
    screen["before"] = json!([[[left, false]]]);
    screen["after"] = Value::Null;
    let again = |look: &str| json!({ "act": "again", "label": "Send a new one", "look": look, "empty": true });
    if tries == Some(0) {
        screen["fields"] = json!([]);
        screen["buttons"] = json!([{ "act": "other", "label": "Another address", "look": "plain", "empty": true }, again("accent")]);
    } else {
        screen["fields"][0]["wrong"] = json!(true);
        screen["buttons"] = json!([again("plain"), { "act": "go", "label": "Try again", "look": "accent" }]);
    }
    screen
}

/// `had` is what was typed before, `seen` what is known of the name, `wrong` is about the
/// shown name and `problem` about neither. The line about the rules has to name the button
/// that agrees to them, so the two change together.
fn name(site: &str, back: bool, had: &Value) -> Value {
    json!({
        "account": true,
        "title": "What should people call you?",
        "card": true,
        "fields": [
            { "name": "shown", "label": "Your name", "value": had["shown"], "note": "Your real one or any other.", "wrong": had["wrong"], "most": 50 },
            { "name": "name", "label": "The address of your page", "kind": "name", "prefix": format!("{site}/@"), "value": had["name"], "seen": had["seen"], "most": 20 },
            { "name": "is_16", "label": "Are you 16 or older?", "kind": "choice", "value": had["is_16"], "choices": [["yes", "Yes"], ["no", "No"]] },
        ],
        "after": [[["By pressing ", false], ["“This is me”", true], [", you agree to the ", false], ["house rules", false, "open:rules"], [" and the\u{a0}", false], ["terms", false, "open:terms"], [".", false]]],
        "problem": had["problem"],
        "buttons": [
            if back { json!({ "act": "back", "label": "Back", "look": "plain", "empty": true }) } else { json!({ "act": "leave", "label": "Not now", "look": "plain" }) },
            { "act": "me", "label": "This is me", "look": "accent" },
        ],
    })
}

fn held(name: &str) -> Value {
    json!({
        "account": true,
        "title": format!("“{name}” is kept for its owner"),
        "before": [[["We hold the names of companies and well-known people, so nobody pretends to be them. Is it yours? Write to us and we’ll sort it out.", false]]],
        "buttons": [{ "act": "open:write", "label": "Write to us", "look": "plain", "empty": true }, { "act": "pick", "label": "Pick another", "look": "accent", "empty": true }],
    })
}

fn young() -> Value {
    json!({
        "account": true,
        "title": "A page of your own comes at 16",
        "before": [[["Until then you can use everything else: design, build, look at other people’s projects and download them. Your designs are safe here.", false]]],
        "buttons": [{ "act": "leave", "label": "Close", "look": "ink" }],
    })
}

/// None while the app shows nothing of this.
#[derive(Clone)]
pub struct Door(Option<Arc<People>>);

impl Door {
    pub fn at(dir: &Path, version: &str) -> Self {
        #[cfg(debug_assertions)]
        let vault = Vault::File(dir.join("people-key.json"));
        #[cfg(not(debug_assertions))]
        let vault = Vault::System("dev.nurb.desktop.people");
        Self(host().and_then(|host| People::new(host, vault, dir.join("people-signed-in"), version).ok()).map(Arc::new))
    }

    pub fn open(&self) -> Result<Arc<People>, String> {
        self.0.clone().ok_or_else(|| "This nurb can’t do that yet.".into())
    }
}

/// Tells the page who is signed in now.
pub fn changed(app: &AppHandle) {
    let Ok(people) = app.state::<Door>().open() else { return };
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        if let Ok(told) = people.told().await {
            let _ = app.emit_to("main", "people", told);
        }
    });
}

/// What is kept, at once, and an event when the site knows better.
#[tauri::command]
pub async fn people_state(app: AppHandle, door: State<'_, Door>) -> Result<Option<Value>, String> {
    let Ok(people) = door.open() else { return Ok(None) };
    let told = people.told().await?;
    tauri::async_runtime::spawn(async move {
        let offered = *people.offers.lock().unwrap();
        // Nobody signed in was asked about just now.
        if people.kept().is_ok_and(|kept| kept.is_some()) {
            people.is_open().await;
        }
        let new = *people.offers.lock().unwrap() != offered;
        if people.look().await.unwrap_or(false) || new {
            changed(&app);
        }
    });
    Ok(told)
}

/// Opens nurb's modal, where a person types who they are.
#[tauri::command]
pub async fn people_sign_in(app: AppHandle, door: State<'_, Door>) -> Result<(), String> {
    match door.open()?.start(false)? {
        Some((shows, step)) => crate::private_window::open_people(&app, shows, step, None),
        None => Ok(()),
    }
}

/// The line to the engine, which may ask the site through it.
fn line(app: &AppHandle, people: &Arc<People>) -> Result<Arc<Line>, String> {
    let line = app.state::<crate::supervisor::Supervisor>().private_line()?;
    let people = people.clone();
    *line.site.lock().unwrap() = Some(Arc::new(move |asks: &Value| tauri::async_runtime::block_on(people.relay(asks))));
    Ok(line)
}

/// What the engine was asked, with what only this side knows. An error has a `code` for the
/// page, which has a card of its own for some.
fn tell_apart(said: Result<Value, String>) -> Result<Value, Value> {
    let said = said.map_err(|why| json!({ "code": "engine", "says": why }))?;
    match said["no"].as_str() {
        Some(why) => Err(json!({ "code": said["code"].as_str().unwrap_or("other"), "says": why })),
        None => Ok(said),
    }
}

/// How a design is on the site, which of them are, or calling off a version that waits. And other
/// people's projects: finding one, looking at it, and a copy in the library.
/// Nothing here makes anything public or takes it down.
#[tauri::command]
pub async fn people_now(app: AppHandle, door: State<'_, Door>, kind: String, about: Value) -> Result<Value, Value> {
    let people = door.open().map_err(|why| json!({ "code": "closed", "says": why }))?;
    // Other people's projects are for everybody. The engine asks for them without a session.
    let for_all = matches!(kind.as_str(), "find" | "found" | "take" | "where");
    if !for_all && people.kept().map_err(|why| json!({ "code": "other", "says": why }))?.is_none() {
        return Err(json!({ "code": "signed_out", "says": "You’re signed out." }));
    }
    tauri::async_runtime::spawn_blocking(move || {
        let mut about = about;
        about["host"] = json!(people.host);
        let line = line(&app, &people).map_err(|why| json!({ "code": "engine", "says": why }))?;
        tell_apart(line.answer(json!({ "what": "now", "kind": kind, "about": about }), PATIENCE * 6)).map(|said| said["said"].clone())
    })
    .await
    .map_err(|_| json!({ "code": "other", "says": "That didn’t work. Try again." }))?
}

/// The last question about a design, "publish" or "take-down", in nurb's modal. For
/// somebody new it comes after the steps to a name.
#[tauri::command]
pub async fn people_ask(app: AppHandle, door: State<'_, Door>, kind: String, about: Value) -> Result<(), Value> {
    let other = |why: String| json!({ "code": "other", "says": why });
    if !["publish", "take-down"].contains(&kind.as_str()) {
        return Err(other("There is no such question.".into()));
    }
    let people = door.open().map_err(other)?;
    if let Some((shows, step)) = people.start(kind == "publish").map_err(other)? {
        return crate::private_window::open_people(&app, shows, step, Some((kind, about))).map_err(other);
    }
    tauri::async_runtime::spawn_blocking(move || match question(&app, &kind, about.clone()) {
        Ok((shows, by)) => crate::private_window::put(&app, by, shows).map_err(other),
        // The session ended elsewhere, and is forgotten by now: they sign in, and the question follows.
        Err(why) if why["code"] == "signed_out" => match people.start(kind == "publish").map_err(other)? {
            Some((shows, step)) => crate::private_window::open_people(&app, shows, step, Some((kind, about))).map_err(other),
            None => Err(why),
        },
        Err(why) => Err(why),
    })
    .await
    .map_err(|_| json!({ "code": "other", "says": "That didn’t work. Try again." }))?
}

/// Asks the engine what a yes would do. For "publish" the list goes to the site first, where
/// only its owner sees it. Its files follow behind the question. Blocks.
pub fn question(app: &AppHandle, kind: &str, mut about: Value) -> Result<(Value, By), Value> {
    let other = |why: String| json!({ "code": "other", "says": why });
    let people = app.state::<Door>().open().map_err(other)?;
    let kept = people.kept().map_err(other)?.ok_or_else(|| other("You were signed out. Start again.".into()))?;
    about["host"] = json!(people.host);
    about["shown"] = json!(if kept.shown.is_empty() { kept.name.clone().unwrap_or_default() } else { kept.shown });
    about["page"] = json!(format!("{}/@{}", people.site(), kept.name.unwrap_or_default()));
    let line = line(app, &people).map_err(other)?;
    let said = tell_apart(line.answer(json!({ "what": "look", "kind": kind, "about": about }), SENDING * 3))?;
    Ok((said["shows"].clone(), By::Engine { line, ticket: said["ticket"].clone(), thing: None }))
}

#[tauri::command]
pub async fn people_sign_out(app: AppHandle, door: State<'_, Door>, everywhere: bool) -> Result<(), String> {
    door.open()?.sign_out(everywhere).await?;
    changed(&app);
    Ok(())
}

#[cfg(test)]
#[path = "people_tests.rs"]
mod tests;
