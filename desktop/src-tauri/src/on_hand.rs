//! The list of parts that somebody keeps in another app: signing in there, and every request to it.
//!
//! The key is here, in the system's keychain, and nowhere else: neither the page nor the engine, a log or
//! an agent ever has it. The engine may have two calls made with it, and both only read (`may_ask`).
//! `engine/src/nurb/on_hand.py` is the engine's half, and `on_hand.json` beside it has the switch for all of
//! this, with the other app's name and address.

use std::path::{Path, PathBuf};
use std::sync::{Arc, OnceLock};
use std::time::{Duration, SystemTime, UNIX_EPOCH};

use base64::{engine::general_purpose::URL_SAFE_NO_PAD, Engine};
use reqwest::{Method, Url};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use tauri::{AppHandle, Manager};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpListener;
use tokio::sync::{Mutex, Notify};

use crate::phone::Vault;
use crate::private_line::Line;

/// Who nurb is, for a sign-in server that reads it there.
const CLIENT: &str = "https://nurb.app/oauth/client.json";
const PATIENCE: Duration = Duration::from_secs(8);
/// For somebody to sign in and say yes in their browser.
const WAITS: Duration = Duration::from_secs(600);
/// Bytes of an answer that are read.
const MOST: usize = 1024 * 1024;
/// A key is renewed this many seconds before it ends.
const EARLY: u64 = 60;

#[derive(Deserialize)]
struct Says {
    open: bool,
    name: String,
    site: String,
}

fn says() -> &'static Says {
    static SAYS: OnceLock<Says> = OnceLock::new();
    SAYS.get_or_init(|| serde_json::from_str(include_str!("../../../engine/src/nurb/on_hand.json")).expect("on_hand.json is ours"))
}

/// Which server, or none. The app people download knows only the real one, and a debug build only the one it is told.
fn host() -> Option<String> {
    if cfg!(debug_assertions) {
        return crate::people::secure(&std::env::var("NURB_ON_HAND_HOST").ok()?);
    }
    says().open.then(|| says().site.clone())
}

/// What the engine may ask for with the key. Both only read, and nothing else is ever added here:
/// whatever changes somebody's list starts with a press in nurb.
fn may_ask(method: &str, path: &str) -> bool {
    matches!((method, path), ("GET", "/hardware") | ("POST", "/match"))
}

/// Where that server takes what, as it said itself. All of it is on the server's own origin.
#[derive(Clone, Serialize, Deserialize)]
struct Server {
    issuer: String,
    authorization_endpoint: String,
    token_endpoint: String,
    revocation_endpoint: String,
}

/// The connection, as the keychain has it.
#[derive(Clone, Serialize, Deserialize)]
struct Kept {
    /// It belongs to the server that gave it, and goes to no other.
    host: String,
    server: Server,
    key: String,
    /// Works once, and gives the next one with a new key.
    renews: String,
    /// When the key ends, in seconds since 1970.
    until: u64,
}

#[derive(Debug, PartialEq)]
pub enum Trouble {
    /// Nobody answered, so nobody knows what happened.
    Nobody,
    /// The other app ended the connection, or there is none.
    Lost,
}

/// Tells the engine "on", "off" or "lost". False when it didn't hear it.
type Tell = Box<dyn Fn(&'static str) -> bool + Send + Sync>;

pub struct Parts {
    host: String,
    http: reqwest::Client,
    vault: Vault,
    /// A file that is there once somebody connected. Without it the keychain isn't asked, because a locked one can put
    /// up a question of its own.
    marker: PathBuf,
    /// The outer one is None until the keychain was asked. Held while a key is renewed, so only one renewal runs.
    kept: Mutex<Option<Option<Kept>>>,
    /// Ends a sign-in that still waits for the browser.
    another: Notify,
    tell: Tell,
}

fn now() -> u64 {
    SystemTime::now().duration_since(UNIX_EPOCH).map_or(0, |since| since.as_secs())
}

/// 64 characters that nobody can guess.
fn secret() -> String {
    format!("{}{}", uuid::Uuid::new_v4().simple(), uuid::Uuid::new_v4().simple())
}

impl Parts {
    fn new(host: String, vault: Vault, marker: PathBuf, tell: Tell) -> Result<Self, String> {
        let http = reqwest::Client::builder()
            // The key doesn't go along to wherever an answer points.
            .redirect(reqwest::redirect::Policy::none())
            .timeout(PATIENCE)
            .user_agent("nurb")
            .build()
            .map_err(|error| error.to_string())?;
        Ok(Self { host, http, vault, marker, kept: Mutex::default(), another: Notify::new(), tell })
    }

    fn resource(&self) -> String {
        format!("{}/app/v1", self.host)
    }

    /// What signing in is asked with: words as a form sends them.
    fn form(&self, to: &str, words: &[(&str, &str)]) -> reqwest::RequestBuilder {
        let mut form = Url::parse("http://form").expect("a fixed address");
        form.query_pairs_mut().extend_pairs(words);
        self.http.post(to).header(reqwest::header::CONTENT_TYPE, "application/x-www-form-urlencoded").body(form.query().unwrap_or_default().to_string())
    }

    fn read(&self) -> Option<Kept> {
        let bytes = if self.marker.exists() { self.vault.read().ok()? } else { None };
        serde_json::from_slice::<Kept>(&bytes?).ok().filter(|kept| kept.host == self.host)
    }

    fn write(&self, new: &Kept) -> Result<(), String> {
        std::fs::write(&self.marker, "").map_err(|error| error.to_string())?;
        self.vault.write(&serde_json::to_vec(new).map_err(|error| error.to_string())?)
    }

    fn erase(&self) {
        let _ = self.vault.delete();
        let _ = std::fs::remove_file(&self.marker);
    }

    /// Reads the server's description, and refuses one that points anywhere else.
    async fn server(&self) -> Result<Server, String> {
        let away = || format!("nurb can’t reach {}. Check your internet connection and try again.", says().name);
        let request = self.http.get(format!("{}/.well-known/oauth-authorization-server", self.host));
        let (status, said) = answered(request).await.ok_or_else(away)?;
        let server: Server = if status == 200 { serde_json::from_value(said).map_err(|_| away())? } else { return Err(away()) };
        let ours = |link: &str| Url::parse(link).is_ok_and(|url| url.origin().ascii_serialization() == self.host);
        if server.issuer.trim_end_matches('/') != self.host || ![&server.authorization_endpoint, &server.token_endpoint, &server.revocation_endpoint].into_iter().all(|link| ours(link)) {
            return Err(away());
        }
        Ok(server)
    }

    /// Has the person sign in with their browser. False when they said no there, or started again meanwhile.
    async fn connect(&self, open: impl Fn(&str) -> Result<(), String>) -> Result<bool, String> {
        self.another.notify_waiters();
        let another = self.another.notified();
        let server = self.server().await?;
        let listener = TcpListener::bind(("127.0.0.1", 0)).await.map_err(|error| error.to_string())?;
        let back = format!("http://127.0.0.1:{}/callback", listener.local_addr().map_err(|error| error.to_string())?.port());
        let (state, verifier) = (secret(), secret());
        let mut link = Url::parse(&server.authorization_endpoint).map_err(|error| error.to_string())?;
        link.query_pairs_mut()
            .append_pair("response_type", "code")
            .append_pair("client_id", CLIENT)
            .append_pair("redirect_uri", &back)
            .append_pair("state", &state)
            .append_pair("code_challenge", &URL_SAFE_NO_PAD.encode(Sha256::digest(&verifier)))
            .append_pair("code_challenge_method", "S256")
            .append_pair("resource", &self.resource());
        open(link.as_str())?;
        let code = tokio::select! {
            came = comes_back(listener, &state, &server.issuer) => came?,
            () = tokio::time::sleep(WAITS) => return Err("Nobody said yes in the browser. Try again.".into()),
            () = another => None,
        };
        let Some(code) = code else { return Ok(false) };
        let asked = [("grant_type", "authorization_code"), ("code", &code), ("redirect_uri", &back), ("client_id", CLIENT), ("code_verifier", &verifier), ("resource", &self.resource())];
        let said = answered(self.form(&server.token_endpoint, &asked)).await;
        let new = said.filter(|(status, _)| *status == 200).and_then(|(_, said)| self.taken(server, &said));
        let new = new.ok_or_else(|| format!("{} didn’t let nurb in. Try again.", says().name))?;
        let mut kept = self.kept.lock().await;
        if let Err(why) = self.write(&new) {
            self.erase();
            self.revoke(&new).await;
            return Err(why);
        }
        *kept = Some(Some(new));
        drop(kept);
        if !(self.tell)("on") {
            self.disconnect().await;
            return Err("nurb’s engine didn’t answer. Restart nurb and try again.".into());
        }
        Ok(true)
    }

    /// The keys out of an answer. They go into headers, so nothing else may be in them.
    fn taken(&self, server: Server, said: &Value) -> Option<Kept> {
        let word = |field: &str| said[field].as_str().filter(|word| !word.is_empty() && word.bytes().all(|b| b.is_ascii_graphic())).map(str::to_string);
        Some(Kept { host: self.host.clone(), server, key: word("access_token")?, renews: word("refresh_token")?, until: now() + said["expires_in"].as_u64().unwrap_or(3600) })
    }

    async fn revoke(&self, kept: &Kept) {
        let asked = [("token", kept.renews.as_str()), ("token_type_hint", "refresh_token"), ("client_id", CLIENT)];
        let _ = self.form(&kept.server.revocation_endpoint, &asked).send().await;
    }

    /// Forgets the key here, whatever becomes of the call that ends it there.
    async fn disconnect(&self) {
        self.another.notify_waiters();
        let was = {
            let mut kept = self.kept.lock().await;
            let was = kept.take().unwrap_or_else(|| self.read());
            self.erase();
            *kept = Some(None);
            was
        };
        if let Some(was) = was {
            self.revoke(&was).await;
        }
    }

    /// A key that is good now. `refused` is one the server didn't take, though its time isn't up.
    async fn key(&self, refused: Option<&str>) -> Result<String, Trouble> {
        let mut kept = self.kept.lock().await;
        let Some(had) = kept.get_or_insert_with(|| self.read()).clone() else { return Err(Trouble::Lost) };
        // Somebody else renewed it while this one waited.
        if refused != Some(had.key.as_str()) && had.until > now() + EARLY {
            return Ok(had.key);
        }
        let asked = [("grant_type", "refresh_token"), ("refresh_token", had.renews.as_str()), ("client_id", CLIENT), ("resource", &self.resource())];
        let (status, said) = answered(self.form(&had.server.token_endpoint, &asked)).await.ok_or(Trouble::Nobody)?;
        if status == 400 || status == 401 {
            self.erase();
            *kept = Some(None);
            return Err(Trouble::Lost);
        }
        let new = if status == 200 { self.taken(had.server, &said) } else { None }.ok_or(Trouble::Nobody)?;
        // Before it is used: the one it came for works no more.
        if let Err(why) = self.write(&new) {
            eprintln!("[on hand] the new key wasn't kept: {why}");
        }
        let key = new.key.clone();
        *kept = Some(Some(new));
        Ok(key)
    }

    /// One request with the key. A key that isn't taken is renewed once.
    pub async fn call(&self, method: Method, path: &str, body: Option<&Value>) -> Result<(u16, Value), Trouble> {
        let ask = |key: String| {
            let request = self.http.request(method.clone(), format!("{}{path}", self.resource())).bearer_auth(key);
            answered(if let Some(body) = body { request.json(body) } else { request })
        };
        let done = async {
            let key = self.key(None).await?;
            let said = ask(key.clone()).await.ok_or(Trouble::Nobody)?;
            if said.0 != 401 {
                return Ok(said);
            }
            let said = ask(self.key(Some(&key)).await?).await.ok_or(Trouble::Nobody)?;
            if said.0 == 401 {
                self.erase();
                *self.kept.lock().await = Some(None);
                return Err(Trouble::Lost);
            }
            Ok(said)
        };
        let done = done.await;
        if matches!(done, Err(Trouble::Lost)) {
            (self.tell)("lost");
        }
        done
    }

    /// Makes a request of the engine's. It never gets the key, and nothing but `may_ask` leaves here.
    async fn relay(&self, asks: &Value) -> Option<(u16, Value)> {
        let (method, path) = (asks["method"].as_str()?, asks["path"].as_str()?);
        if !may_ask(method, path) {
            return None;
        }
        self.call(Method::from_bytes(method.as_bytes()).ok()?, path, Some(&asks["json"]).filter(|json| !json.is_null())).await.ok()
    }
}

/// The status and the answer, an empty one for a body with nothing in it. None when there was none, and also for
/// a page of a café's Wi-Fi.
async fn answered(request: reqwest::RequestBuilder) -> Option<(u16, Value)> {
    let mut answer = request.send().await.ok()?;
    let status = answer.status().as_u16();
    let wait = answer.headers().get("retry-after").and_then(|wait| wait.to_str().ok()?.parse::<u64>().ok());
    let mut bytes = Vec::new();
    while let Some(more) = answer.chunk().await.ok()? {
        bytes.extend_from_slice(&more);
        if bytes.len() > MOST {
            return None;
        }
    }
    let mut said = if bytes.is_empty() { json!({}) } else { serde_json::from_slice(&bytes).ok().filter(Value::is_object)? };
    if let (429, Some(wait)) = (status, wait) {
        said["retry_after"] = json!(wait);
    }
    Some((status, said))
}

/// Waits for the browser to come back, once, with the word only this sign-in knows. Any other visitor finds nothing and
/// ends nothing. None when the person said no.
async fn comes_back(listener: TcpListener, state: &str, issuer: &str) -> Result<Option<String>, String> {
    loop {
        let Ok((mut stream, _)) = listener.accept().await else { continue };
        let mut head = Vec::new();
        let read = async {
            let mut bytes = [0; 2048];
            while !head.windows(2).any(|two| two == b"\r\n") && head.len() < 16 * 1024 {
                match stream.read(&mut bytes).await {
                    Ok(0) | Err(_) => break,
                    Ok(n) => head.extend_from_slice(&bytes[..n]),
                }
            }
        };
        let _ = tokio::time::timeout(Duration::from_secs(3), read).await;
        let line = String::from_utf8_lossy(&head).lines().next().unwrap_or_default().to_string();
        let target = line.strip_prefix("GET ").and_then(|rest| rest.split(' ').next()).unwrap_or_default();
        let url = Url::parse(&format!("http://127.0.0.1{target}")).ok().filter(|url| url.path() == "/callback");
        let word = |name: &str| url.as_ref().and_then(|url| url.query_pairs().find(|(key, _)| key == name).map(|(_, value)| value.into_owned()));
        if word("state").as_deref() != Some(state) {
            let _ = stream.write_all(b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").await;
            continue;
        }
        let code = word("code").filter(|_| word("iss").as_deref() == Some(issuer));
        let says = if code.is_some() { "nurb is connected. You can close this page and go back to nurb." } else { "nurb isn’t connected. You can close this page and go back to nurb." };
        let page = format!("<!doctype html><meta charset=utf-8><meta name=viewport content=\"width=device-width\"><title>nurb</title><style>:root{{color-scheme:light dark}}body{{font:17px/1.5 system-ui;max-width:26em;margin:20vh auto;padding:0 1.5em}}</style><p>{says}");
        let _ = stream.write_all(format!("HTTP/1.1 200 OK\r\nContent-Type: text/html; charset=utf-8\r\nContent-Security-Policy: default-src 'none'; style-src 'unsafe-inline'\r\nReferrer-Policy: no-referrer\r\nCache-Control: no-store\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{page}", page.len()).as_bytes()).await;
        let _ = stream.shutdown().await;
        return match (code, word("error")) {
            (Some(code), _) => Ok(Some(code)),
            (None, Some(why)) if why == "access_denied" => Ok(None),
            _ => Err(format!("{} didn’t let nurb in. Try again.", self::says().name)),
        };
    }
}

static PARTS: OnceLock<Arc<Parts>> = OnceLock::new();

fn parts() -> Result<Arc<Parts>, String> {
    PARTS.get().cloned().ok_or_else(|| "This nurb can’t do that yet.".into())
}

/// Before the engine starts. Does nothing while the switch is off.
pub fn begin(app: &AppHandle, dir: &Path) {
    let Some(host) = host() else { return };
    #[cfg(debug_assertions)]
    let vault = Vault::File(dir.join("parts-key.json"));
    #[cfg(not(debug_assertions))]
    let vault = Vault::System("dev.nurb.desktop.parts");
    let app = app.clone();
    let tell: Tell = Box::new(move |state| {
        let Ok(line) = app.state::<crate::supervisor::Supervisor>().private_line() else { return false };
        // On its own: this can come from inside a request of the engine's.
        let told = std::thread::spawn(move || line.ask(json!({ "what": "now", "kind": "on_hand", "about": { "state": state } }), PATIENCE).is_ok());
        state == "lost" || told.join().unwrap_or(false)
    });
    if let Ok(parts) = Parts::new(host, vault, dir.join("parts-connected"), tell) {
        let _ = PARTS.set(Arc::new(parts));
    }
}

/// Lets the engine this app started ask.
pub fn attach(line: &Line) {
    let Ok(parts) = parts() else { return };
    *line.parts.lock().unwrap() = Some(Arc::new(move |asks: &Value| tauri::async_runtime::block_on(parts.relay(asks))));
}

/// Opens the browser, and is done once the person said yes there, or no.
#[tauri::command]
pub async fn on_hand_connect(app: AppHandle) -> Result<bool, String> {
    let parts = parts()?;
    // Without the engine nobody could use it, so nobody signs in for nothing.
    app.state::<crate::supervisor::Supervisor>().private_line()?;
    use tauri_plugin_opener::OpenerExt;
    parts.connect(|link| app.opener().open_url(link, None::<&str>).map_err(|error| error.to_string())).await
}

#[tauri::command]
pub async fn on_hand_disconnect() -> Result<(), String> {
    let parts = parts()?;
    if !(parts.tell)("off") {
        return Err("nurb’s engine didn’t answer. Restart nurb and try again.".into());
    }
    parts.disconnect().await;
    Ok(())
}

#[cfg(test)]
#[path = "on_hand_tests.rs"]
mod tests;
