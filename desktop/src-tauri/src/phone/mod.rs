//! Phones paired with this computer. A phone reaches it through the relay in `relay/`,
//! which carries bytes it cannot read; `relay/PROTOCOL.md` is the contract.

mod book;
mod channel;
mod chat;
mod client;
mod host;
mod ops;
mod relay;
mod things;
pub(crate) use things::FAILED;

use std::io::Write;
use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering::Relaxed};
use std::sync::Arc;
use std::time::Duration;

use futures_util::StreamExt;
use tauri::{AppHandle, Emitter, Manager};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::sync::mpsc;

use crate::supervisor::{ServeInfo, Supervisor};
use crate::turns::{Activity, News, Project, Turns};
pub(crate) use book::Vault;
use host::{now, Desk, Later, Phones, State};
use ops::{trouble, Trouble};
use serde_json::{json, Value};

const RELAY: &str = "wss://relay.nurb.app";

/// A library read waits behind a running build, and a build can take minutes.
const READ: Duration = Duration::from_secs(600);

fn relay_url() -> String {
    // Someone running their own relay points nurb at it here.
    std::env::var("NURB_RELAY_URL").unwrap_or_else(|_| RELAY.into()).trim_end_matches('/').to_string()
}

/// The other computer whose engine this one uses, if it uses one.
#[derive(Default)]
pub struct Using(std::sync::Mutex<Option<Arc<client::Remote>>>);

/// Before anything asks for the engine: when this computer uses another one's, the
/// supervisor hands out the loopback port that leads there instead of starting its own.
pub fn start_remote(app: &AppHandle, dir: &Path) -> Result<(), String> {
    let shown = app.clone();
    let started = client::Remote::start(dir, &app.state::<Supervisor>().home(), relay_url(), move |state| {
        let _ = shown.emit("engine", state);
    })?;
    let using = Using::default();
    if let Some((remote, port, token)) = started {
        app.state::<Supervisor>().use_remote(ServeInfo {
            url: format!("http://127.0.0.1:{port}"),
            port,
            pid: std::process::id(),
            // The other computer puts its own token on each request.
            token,
            remote: true,
            app: None,
        });
        *using.0.lock().unwrap() = Some(remote);
    }
    app.manage(using);
    Ok(())
}

fn remote(app: &AppHandle) -> Option<Arc<client::Remote>> {
    app.try_state::<Using>()?.0.lock().unwrap().clone()
}

pub(crate) fn using_remote(app: &AppHandle) -> bool { remote(app).is_some() }

pub(crate) fn chat_key(app: &AppHandle, project: &str) -> String {
    if project == crate::turns::LIBRARY {
        if let Some(peer) = remote(app) {
            return format!("library-{}", peer.library_key);
        }
    }
    project.to_string()
}

/// Null when this computer uses its own engine.
#[tauri::command]
pub fn engine_state(app: AppHandle) -> Option<client::State> {
    remote(&app).map(|remote| remote.state())
}

/// Pairs with another computer from the code it shows, then opens again using it.
#[tauri::command]
pub async fn engine_pair(app: AppHandle, code: String) -> Result<(), String> {
    if using_remote(&app) { return Err("Stop using the other computer before connecting to another.".into()); }
    let dir = app.state::<crate::AppData>().0.clone();
    let own = app.try_state::<Arc<Phones>>().and_then(|phones| phones.identity().ok()).map(|identity| identity.public);
    client::pair(&dir, &relay_url(), &code, own).await?;
    crate::relaunch(&app);
    Ok(())
}

/// Stops using the other computer, then opens again with this one's own engine.
#[tauri::command]
pub async fn engine_forget(app: AppHandle) -> Result<(), String> {
    let dir = app.state::<crate::AppData>().0.clone();
    client::forget(&dir, remote(&app).as_deref()).await?;
    crate::relaunch(&app);
    Ok(())
}

pub fn start(app: &AppHandle, dir: &Path) {
    #[cfg(debug_assertions)]
    let vault = book::Vault::File(dir.join("phones-key.json"));
    #[cfg(not(debug_assertions))]
    let vault = book::Vault::System("dev.nurb.desktop.phones");
    let desk = Arc::new(AppDesk { app: app.clone(), name: computer_name() });
    let phones = Phones::new(desk.clone(), vault, dir);
    tauri::async_runtime::spawn(watch(desk, phones.clone()));
    app.manage(phones.clone());
    if !using_remote(app) {
        tauri::async_runtime::spawn(relay::run(phones, relay_url()));
    }
}

/// The computer's name, as the phone will show it.
fn computer_name() -> String {
    // For pictures of the app, which should not show whose computer it was.
    #[cfg(debug_assertions)]
    if let Ok(name) = std::env::var("NURB_TEST_COMPUTER") {
        return name;
    }
    #[cfg(target_os = "macos")]
    let name = std::process::Command::new("/usr/sbin/scutil")
        .args(["--get", "ComputerName"])
        .output()
        .ok()
        .filter(|out| out.status.success())
        .map(|out| String::from_utf8_lossy(&out.stdout).trim().to_string())
        .filter(|name| !name.is_empty());
    #[cfg(windows)]
    let name = std::env::var("COMPUTERNAME").ok().filter(|name| !name.trim().is_empty());
    // GNOME does not export HOSTNAME to apps, so read the file it comes from.
    #[cfg(not(any(target_os = "macos", windows)))]
    let name = std::fs::read_to_string("/etc/hostname").ok().map(|name| name.trim().to_string()).filter(|name| !name.is_empty());
    name.unwrap_or_else(|| "your computer".into())
}

struct AppDesk {
    app: AppHandle,
    name: String,
}

/// The engine if it is up. The first start is the window's, after it has put the engine's
/// environment in place. From then on a stopped one is started here too, because a window
/// that was closed is not there to do it.
async fn serve(app: &AppHandle) -> Option<ServeInfo> {
    static SEEN: AtomicBool = AtomicBool::new(false);
    let app = app.clone();
    tauri::async_runtime::spawn_blocking(move || {
        let supervisor = app.state::<Supervisor>();
        let serve = supervisor.running_live().or_else(|| SEEN.load(Relaxed).then(|| supervisor.ensure().ok())?);
        SEEN.fetch_or(serve.is_some(), Relaxed);
        serve
    })
    .await
    .ok()?
}

/// One subscription even when the relay is offline or no phone is paired.
async fn watch(desk: Arc<AppDesk>, phones: Arc<Phones>) {
    loop {
        let (tx, mut events) = mpsc::channel(64);
        tauri::async_runtime::spawn(desk.listen(tx));
        while let Some(first) = events.recv().await {
            // Coalesce library refreshes, but never discard simultaneous print endings.
            tokio::time::sleep(Duration::from_millis(150)).await;
            let mut moved = false;
            for text in std::iter::once(first).chain(std::iter::from_fn(|| events.try_recv().ok())) {
                // Nothing said is a socket that just opened, after changes nobody heard.
                let Some(text) = text else {
                    moved = true;
                    continue;
                };
                let Ok(event) = serde_json::from_str::<Value>(&text) else { continue };
                // How far a build has come changes nothing in the library, many times a second. Nor does what a board says,
                // or a step of putting a part together, which the phones hear by itself.
                moved |= event["kind"] != "progress" && event["kind"] != "board" && event["kind"] != "place";
                if event["kind"] == "place" {
                    phones.place(&event["id"], &event["place"]);
                }
                if let Some(name) = event["print_alert"].as_str() {
                    let finished = event["status"]["state"] == "finished";
                    if !using_remote(&desk.app) {
                        phones.print_ended(finished);
                    }
                    let printer = name.to_owned();
                    tauri::async_runtime::spawn(notify(printer, finished));
                }
            }
            if moved {
                phones.stir();
            }
        }
        tokio::time::sleep(Duration::from_secs(2)).await;
    }
}

async fn notify(printer: String, finished: bool) {
    #[cfg(target_os = "macos")]
    if !matches!(notify_rust::request_auth().await, Ok(true)) {
        return;
    }
    let mut note = notify_rust::Notification::new();
    #[cfg(windows)]
    note.app_id("dev.nurb.desktop");
    note.appname("nurb").summary(if finished { "Print finished" } else { "Print stopped" }).body(&printer);
    #[cfg(not(windows))]
    let result = note.show_async().await;
    #[cfg(windows)]
    let result = note.show();
    if let Err(error) = result {
        let _ = writeln!(std::io::stderr(), "[printers] could not show notification: {error}");
    }
}

impl Desk for AppDesk {
    fn name(&self) -> String {
        self.name.clone()
    }

    fn version(&self) -> String {
        self.app.package_info().version.to_string()
    }

    fn read(&self, path: String) -> Later<Result<Vec<u8>, Trouble>> {
        let app = self.app.clone();
        Box::pin(async move {
            let serve = serve(&app)
                .await
                .ok_or_else(|| trouble("starting", "nurb is still starting on your computer."))?;
            match tokio::time::timeout(READ, ask(serve.port, "GET", &path, None)).await {
                Ok(Ok((200, bytes))) => Ok(bytes),
                Ok(Ok((404, _))) => Err(trouble("gone", "That is no longer on your computer.")),
                Ok(Ok((status, _))) => Err(trouble("engine", &format!("nurb on your computer answered with an error ({status})."))),
                Ok(Err(_)) | Err(_) => Err(trouble("engine", "nurb on your computer did not answer.")),
            }
        })
    }

    fn post(&self, path: String, body: Value) -> Later<Result<Value, Trouble>> {
        let app = self.app.clone();
        Box::pin(async move {
            let serve = serve(&app)
                .await
                .ok_or_else(|| trouble("starting", "nurb is still starting on your computer."))?;
            crate::acp::mcp::post(&serve, path, body).await.map_err(|said| trouble("engine", &said))
        })
    }

    fn unlink(&self, part: &str) -> Later<Result<(), Trouble>> {
        let (app, path) = (self.app.clone(), format!("/api/parts/{part}/share"));
        Box::pin(async move { act(&app, "DELETE", path, None).await.map(drop) })
    }

    fn export(&self, part: &str, values: Value) -> Later<Result<Vec<u8>, Trouble>> {
        let (app, path) = (self.app.clone(), format!("/api/parts/{part}/export"));
        Box::pin(async move { act(&app, "POST", path, Some(json!({ "format": "3mf", "values": values }))).await })
    }

    fn open(&self, name: String, file: Vec<u8>, with: String) -> Later<Result<(), Trouble>> {
        #[cfg(not(target_os = "linux"))]
        use tauri_plugin_opener::OpenerExt;
        let app = self.app.clone();
        Box::pin(async move {
            let folder = app.path().download_dir().map_err(|error| trouble("not_saved", &error.to_string()))?;
            let path = download(&folder, &name, &file).map_err(|error| trouble("not_saved", &format!("Your computer could not save the file: {error}")))?;
            let path = path.to_string_lossy().into_owned();
            // Where a script has to see what would open, without a slicer coming up.
            #[cfg(debug_assertions)]
            if let Ok(log) = std::env::var("NURB_TEST_SLICER") {
                return std::fs::write(log, format!("{with}\n{path}\n")).map_err(|error| trouble("not_saved", &error.to_string()));
            }
            #[cfg(target_os = "linux")]
            return crate::linux::open_in_slicer(&with, std::path::Path::new(&path), &folder)
                .map_err(|_| trouble("not_opened", "The file is in Downloads on your computer, and the slicer would not open it."));
            #[cfg(not(target_os = "linux"))]
            app.opener().open_path(path, Some(with)).map_err(|_| trouble("not_opened", "The file is in Downloads on your computer, and the slicer would not open it."))
        })
    }

    fn project(&self, id: &str) -> Arc<Project> {
        self.app.state::<Turns>().project(id)
    }

    fn working(&self) -> Vec<Activity> {
        self.app.state::<Turns>().working()
    }

    fn default_agent(&self) -> String {
        self.app.state::<crate::prefs::PrefStore>().default_agent()
    }

    fn first_phone(&self) {
        crate::login::first_phone();
    }

    fn http(&self, method: String, path: String, headers: Vec<(String, String)>, body: Vec<u8>) -> Later<Result<host::Answer, Trouble>> {
        let app = self.app.clone();
        Box::pin(async move {
            let serve = serve(&app).await.ok_or_else(|| trouble("starting", "nurb is still starting on your computer."))?;
            let method = reqwest::Method::from_bytes(method.as_bytes()).map_err(|_| trouble("bad_request", "That is not a request."))?;
            // As this computer's own: the engine's host check, and its token for the agents' tools.
            let mut request = engine_client()
                .request(method, format!("http://127.0.0.1:{}{path}", serve.port));
            for (name, value) in headers {
                if name.eq_ignore_ascii_case("authorization") {
                    if value == "authenticated" {
                        request = request.header("authorization", format!("Bearer {}", serve.token));
                    }
                } else {
                    request = request.header(name, value);
                }
            }
            let answer = request.body(body).send().await.map_err(|_| trouble("engine", "nurb on your computer did not answer."))?;
            let status = answer.status().as_u16();
            let headers = answer
                .headers()
                .iter()
                .filter(|(name, _)| ops::SAID.contains(&name.as_str()))
                .filter_map(|(name, value)| Some((name.to_string(), value.to_str().ok()?.to_string())))
                .collect();
            let body = answer.bytes().await.map_err(|_| trouble("engine", "nurb on your computer stopped answering."))?;
            Ok(host::Answer { status, headers, body: body.to_vec() })
        })
    }

    fn listen(&self, heard: mpsc::Sender<Option<String>>) -> Later<()> {
        let app = self.app.clone();
        Box::pin(async move {
            let Some(serve) = serve(&app).await else { return };
            let Ok((mut socket, _)) = tokio_tungstenite::connect_async(format!("ws://127.0.0.1:{}/ws", serve.port)).await else { return };
            if heard.send(None).await.is_err() { return; }
            while let Some(Ok(message)) = socket.next().await {
                if let tokio_tungstenite::tungstenite::Message::Text(text) = message {
                    if heard.send(Some(text.to_string())).await.is_err() {
                        return;
                    }
                }
            }
        })
    }

    fn show(&self, state: State) {
        let _ = self.app.emit("phones", state);
        // A phone that came or went changes what closing the window does.
        crate::background::settle(&self.app);
    }
}

/// One client for every request a paired computer makes, straight to loopback and never
/// through a proxy the system names.
fn engine_client() -> &'static reqwest::Client {
    static CLIENT: std::sync::OnceLock<reqwest::Client> = std::sync::OnceLock::new();
    CLIENT.get_or_init(|| {
        reqwest::Client::builder()
            .no_proxy()
            .redirect(reqwest::redirect::Policy::none())
            .timeout(READ)
            .build()
            .expect("a client with no proxy and no redirects")
    })
}

/// The way the Finder names the next copy, and never over an earlier one. The page saves
/// its own downloads the same way (downloads.ts).
fn download(folder: &Path, name: &str, file: &[u8]) -> std::io::Result<std::path::PathBuf> {
    let stem = name.strip_suffix(".3mf").unwrap_or(name);
    for n in 1.. {
        let path = folder.join(if n == 1 { name.to_string() } else { format!("{stem} {n}.3mf") });
        match std::fs::File::create_new(&path) {
            Ok(mut made) => return std::io::Write::write_all(&mut made, file).map(|()| path),
            Err(error) if error.kind() == std::io::ErrorKind::AlreadyExists => {}
            Err(error) => return Err(error),
        }
    }
    unreachable!("there is always a next number")
}

/// Asks the engine to do something, and gives its answer, or its reason in words.
async fn act(app: &AppHandle, method: &str, path: String, body: Option<Value>) -> Result<Vec<u8>, Trouble> {
    let serve = serve(app).await.ok_or_else(|| trouble("starting", "nurb is still starting on your computer."))?;
    match tokio::time::timeout(READ, ask(serve.port, method, &path, body)).await {
        Ok(Ok((200..300, bytes))) => Ok(bytes),
        Ok(Ok((404, _))) => Err(trouble("gone", "That is no longer on your computer.")),
        Ok(Ok((_, bytes))) => {
            let said: Value = serde_json::from_slice(&bytes).unwrap_or_default();
            Err(trouble("engine", said["error"].as_str().unwrap_or("nurb on your computer could not do that.")))
        }
        Ok(Err(_)) | Err(_) => Err(trouble("engine", "nurb on your computer did not answer.")),
    }
}

/// A loopback request. The engine honors Connection: close, so reading to the end is the
/// whole protocol.
async fn ask(port: u16, method: &str, path: &str, body: Option<Value>) -> std::io::Result<(u16, Vec<u8>)> {
    let mut stream = tokio::net::TcpStream::connect(("127.0.0.1", port)).await?;
    let body = body.map(|body| body.to_string()).unwrap_or_default();
    let request = format!(
        "{method} {path} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
        body.len()
    );
    stream.write_all(request.as_bytes()).await?;
    let mut answer = Vec::new();
    stream.read_to_end(&mut answer).await?;
    let broken = || std::io::Error::other("a broken answer");
    let head = answer.windows(4).position(|four| four == b"\r\n\r\n").ok_or_else(broken)?;
    let said = String::from_utf8_lossy(&answer[..head]).into_owned();
    let status = said.split(' ').nth(1).and_then(|status| status.parse().ok()).ok_or_else(broken)?;
    let length = said.lines().find_map(|line| {
        let (name, value) = line.split_once(':')?;
        name.eq_ignore_ascii_case("content-length").then(|| value.trim().parse::<usize>().ok())?
    });
    let body = answer.split_off(head + 4);
    // An engine that stopped mid-answer closes the socket the same way a finished one does.
    if length.is_some_and(|length| length != body.len()) {
        return Err(broken());
    }
    Ok((status, body))
}

fn slicer_export(folder: &Path, path: &Path) -> Result<std::path::PathBuf, String> {
    let folder = folder.canonicalize().map_err(|_| "Downloads is not available.".to_string())?;
    let path = path.canonicalize().map_err(|_| "The exported file is no longer in Downloads.".to_string())?;
    if !path.starts_with(folder) || !path.is_file()
        || !path.extension().is_some_and(|extension| extension.eq_ignore_ascii_case("3mf")) {
        return Err("Only an exported 3MF in Downloads can be opened in a slicer.".into());
    }
    Ok(path)
}

/// The desktop and phone use the same allowlist. The page sends a stable name,
/// never an executable; the file must still be a 3MF inside Downloads.
#[tauri::command]
pub async fn open_in_slicer(app: AppHandle, path: String, slicer: String) -> Result<(), String> {
    if using_remote(&app) { return Err("Open the exported 3MF from Downloads in your local slicer.".into()); }
    #[cfg(not(target_os = "linux"))]
    use tauri_plugin_opener::OpenerExt;
    let folder = app.path().download_dir().map_err(|error| error.to_string())?;
    let file = slicer_export(&folder, Path::new(&path))?;
    let serve = serve(&app).await.ok_or("nurb is still starting on your computer.")?;
    let (status, bytes) = tokio::time::timeout(Duration::from_secs(15), ask(serve.port, "GET", "/api/printers", None))
        .await.map_err(|_| "The slicer lookup timed out.".to_string())?
        .map_err(|_| "The local engine did not answer the slicer lookup.".to_string())?;
    if status != 200 { return Err("The local engine could not find an installed slicer.".into()); }
    let printers: Value = serde_json::from_slice(&bytes).map_err(|_| "The local engine returned an unreadable slicer list.".to_string())?;
    #[cfg(target_os = "linux")]
    {
        let command = ops::installed_slicer(&printers, &slicer).ok_or("That slicer is no longer installed. Your exported file is in Downloads.")?;
        crate::linux::open_in_slicer(&command, &file, &folder.canonicalize().map_err(|error| error.to_string())?)
    }
    #[cfg(not(target_os = "linux"))]
    {
        let with = ops::named_slicer(&printers, &slicer).ok_or("That slicer is no longer installed. Your exported file is in Downloads.")?;
        app.opener().open_path(file.to_string_lossy().into_owned(), Some(with))
            .map_err(|_| "The file is in Downloads, and the slicer would not open it.".to_string())
    }
}

/// What sends messages from here to a phone. None while this computer uses another one's
/// engine, because the boards are at that one.
pub type Things = Arc<Phones>;
pub fn things(app: &AppHandle) -> Option<Things> {
    if using_remote(app) { None } else { phones(app).ok() }
}

/// Puts what a design says on a phone up for the phones to be asked about, as the engine has
/// it now, and gives its number and its list's. None for a design that says nothing there.
pub async fn offered(app: &AppHandle, project: &str, board: &str) -> Result<Option<(String, String)>, String> {
    let project: ops::Id = project.to_string().try_into().map_err(|_| "That project is gone.".to_string())?;
    // A board can have any letters in its name.
    let board: String = board.bytes().map(|b| format!("%{b:02X}")).collect();
    let said = act(app, "GET", format!("/api/projects/{}/board/messages?device={board}", project.as_str()), None).await.map_err(|error| error.message)?;
    let said: Value = serde_json::from_slice(&said).map_err(|error| error.to_string())?;
    if said["offer"].is_null() {
        return Ok(None);
    }
    let offer = serde_json::from_value(said["offer"].clone()).map_err(|error| error.to_string())?;
    things(app).ok_or("Open nurb on the computer that your board is plugged into.")?.thing_offer(offer).map(Some)
}

fn phones(app: &AppHandle) -> Result<Arc<Phones>, String> {
    app.try_state::<Arc<Phones>>().map(|phones| phones.inner().clone()).ok_or("Phones are not available yet.".into())
}

/// Whether any phone counts on this app being open.
pub fn paired(app: &AppHandle) -> bool {
    !using_remote(app) && phones(app).is_ok_and(|phones| phones.paired())
}

/// A turn started or ended.
pub fn stir(app: &AppHandle) {
    if let Ok(phones) = phones(app) {
        phones.stir();
    }
}

/// A turn ended, or cannot go on without an answer.
pub fn news(app: &AppHandle, project: &str, news: News) {
    let Ok(phones) = phones(app) else { return };
    let project = project.to_string();
    tauri::async_runtime::spawn(async move { phones.news(&project, news).await });
}

/// What the window for somebody's Wi-Fi will ask for, from the test hook for now:
/// `thing:{"do":"offer|key|settle|test|off", …}`. The answer goes to standard error, and a key
/// to the file it names, for the program that stands in for a board.
#[cfg(debug_assertions)]
pub fn thing(app: &AppHandle, asked: &str) {
    let (Ok(phones), Ok(asked)) = (phones(app), serde_json::from_str::<Value>(asked)) else { return };
    tauri::async_runtime::spawn(async move {
        let id = asked["thing"].as_str().unwrap_or_default();
        let said = match asked["do"].as_str() {
            Some("offer") => serde_json::from_value(asked.clone()).map_err(|error| error.to_string()).and_then(|offer| phones.thing_offer(offer)).map(|said| json!(said)),
            Some("key") => phones.thing_key(id).await.and_then(|given| {
                std::fs::write(asked["to"].as_str().unwrap_or_default(), json!(given).to_string()).map_err(|error| error.to_string())
            }).map(|()| json!("given")),
            Some("settle") => Ok(json!(phones.things.settle(id, asked["there"] == true))),
            Some("test") => Ok(json!(phones.things.test(id).await)),
            Some("off") => phones.thing_off(id).map(|()| json!("off")),
            _ => Ok(json!(phones.state().things)),
        };
        let _ = writeln!(std::io::stderr(), "[thing] {}", said.map_or_else(|error| json!({ "error": error }), |ok| json!({ "ok": ok })));
    });
}

/// Null until `start` has run, which is how the page knows to show nothing.
#[tauri::command]
pub fn phones_state(app: AppHandle) -> Option<State> {
    phones(&app).ok().map(|phones| phones.state())
}

/// Off the main thread, because the Keychain can stop to ask the person.
#[tauri::command]
pub async fn phones_offer(app: AppHandle) -> Result<(), String> {
    if using_remote(&app) { return Err("Stop using the other computer before pairing devices here.".into()); }
    let phones = phones(&app)?;
    tauri::async_runtime::spawn_blocking(move || phones.offer(now())).await.map_err(|error| error.to_string())?
}

#[tauri::command]
pub fn phones_withdraw(app: AppHandle) -> Result<(), String> {
    phones(&app).map(|phones| phones.withdraw())
}

#[tauri::command]
pub fn phones_remove(app: AppHandle, id: String) -> Result<(), String> {
    phones(&app)?.remove(&id)
}

#[cfg(test)]
mod tests {
    #[test]
    fn a_slicer_only_opens_an_existing_export_inside_downloads() {
        let root = std::env::temp_dir().join(format!("nurb-slicer-{}", uuid::Uuid::new_v4()));
        let downloads = root.join("Downloads");
        std::fs::create_dir_all(&downloads).unwrap();
        let valid = downloads.join("part ü 2.3mf");
        let other = root.join("outside.3mf");
        let program = downloads.join("not-a-part.exe");
        for path in [&valid, &other, &program] { std::fs::write(path, b"test").unwrap(); }
        assert_eq!(super::slicer_export(&downloads, &valid).unwrap(), valid.canonicalize().unwrap());
        assert!(super::slicer_export(&downloads, &other).is_err());
        assert!(super::slicer_export(&downloads, &program).is_err());
        assert!(super::slicer_export(&downloads, &downloads.join("missing.3mf")).is_err());
        let directory = downloads.join("directory.3mf");
        std::fs::create_dir(&directory).unwrap();
        assert!(super::slicer_export(&downloads, &directory).is_err());
        #[cfg(unix)]
        {
            let linked = downloads.join("link.3mf");
            std::os::unix::fs::symlink(&other, &linked).unwrap();
            assert!(super::slicer_export(&downloads, &linked).is_err());
        }
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    fn a_download_never_lands_on_an_earlier_one() {
        let dir = std::env::temp_dir().join(format!("nurb-download-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        for (name, file) in [("hook.3mf", b"1"), ("hook 2.3mf", b"2"), ("hook 3.3mf", b"3")] {
            assert_eq!(super::download(&dir, "hook.3mf", file).unwrap(), dir.join(name));
        }
        assert_eq!(std::fs::read(dir.join("hook.3mf")).unwrap(), b"1");
        std::fs::remove_dir_all(dir).unwrap();
    }
}
