//! Phones paired with this computer. A phone reaches it through the relay in `relay/`,
//! which carries bytes it cannot read; `relay/PROTOCOL.md` is the contract.

mod book;
mod channel;
mod chat;
mod host;
mod ops;
mod relay;

use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering::Relaxed};
use std::sync::Arc;
use std::time::Duration;

use futures_util::{FutureExt, StreamExt};
use tauri::{AppHandle, Emitter, Manager};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::sync::mpsc;

use crate::supervisor::{ServeInfo, Supervisor};
use crate::turns::{Activity, Project, Turns};
use host::{now, Desk, Later, Phones, State};
use ops::{trouble, Trouble};
use serde_json::Value;

/// Pairing is for development until the iOS app is out: a release build has no phones,
/// opens no socket, and its Settings has no Phones section.
const OPEN: bool = cfg!(debug_assertions);

const RELAY: &str = "wss://relay.nurb.app";

/// A library read waits behind a running build, and a build can take minutes.
const READ: Duration = Duration::from_secs(600);

pub fn start(app: &AppHandle, dir: &Path) {
    if !OPEN {
        return;
    }
    #[cfg(debug_assertions)]
    let vault = book::Vault::File(dir.join("phones-key.json"));
    #[cfg(not(debug_assertions))]
    let vault = book::Vault::Keychain("dev.nurb.desktop.phones");
    let desk = Arc::new(AppDesk { app: app.clone(), name: computer_name() });
    let phones = Phones::new(desk, vault, dir);
    app.manage(phones.clone());
    // Someone running their own relay points nurb at it here.
    let url = std::env::var("NURB_RELAY_URL").unwrap_or_else(|_| RELAY.into());
    tauri::async_runtime::spawn(relay::run(phones, url.trim_end_matches('/').to_string()));
}

/// What the person called this Mac, as the phone will show it.
fn computer_name() -> String {
    std::process::Command::new("/usr/sbin/scutil")
        .args(["--get", "ComputerName"])
        .output()
        .ok()
        .filter(|out| out.status.success())
        .map(|out| String::from_utf8_lossy(&out.stdout).trim().to_string())
        .filter(|name| !name.is_empty())
        .unwrap_or_else(|| "your computer".into())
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
        let serve = supervisor.published_live().or_else(|| SEEN.load(Relaxed).then(|| supervisor.ensure().ok())?);
        SEEN.fetch_or(serve.is_some(), Relaxed);
        serve
    })
    .await
    .ok()?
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
            match tokio::time::timeout(READ, get(serve.port, &path)).await {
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

    fn project(&self, id: &str) -> Arc<Project> {
        self.app.state::<Turns>().project(id)
    }

    fn working(&self) -> Vec<Activity> {
        self.app.state::<Turns>().working()
    }

    fn default_agent(&self) -> String {
        self.app.state::<crate::prefs::PrefStore>().default_agent()
    }

    fn watch(&self, changed: mpsc::Sender<()>) -> Later<()> {
        let app = self.app.clone();
        Box::pin(async move {
            loop {
                if let Some(serve) = serve(&app).await {
                    let url = format!("ws://127.0.0.1:{}/ws", serve.port);
                    if let Ok((mut socket, _)) = tokio_tungstenite::connect_async(url).await {
                        // The engine just came up, or came back, so anything may have changed.
                        let _ = changed.try_send(());
                        while let Some(Ok(_)) = socket.next().await {
                            // A build says several things at once, and one word covers them.
                            tokio::time::sleep(Duration::from_millis(150)).await;
                            while let Some(Some(Ok(_))) = socket.next().now_or_never() {}
                            let _ = changed.try_send(());
                        }
                    }
                }
                tokio::time::sleep(Duration::from_secs(2)).await;
            }
        })
    }

    fn show(&self, state: State) {
        let _ = self.app.emit("phones", state);
        // A phone that came or went changes what closing the window does.
        crate::background::settle(&self.app);
    }
}

/// A loopback GET for bytes. The engine honors Connection: close, so reading to the end
/// is the whole protocol.
async fn get(port: u16, path: &str) -> std::io::Result<(u16, Vec<u8>)> {
    let mut stream = tokio::net::TcpStream::connect(("127.0.0.1", port)).await?;
    let request = format!("GET {path} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nConnection: close\r\n\r\n");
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

fn phones(app: &AppHandle) -> Result<Arc<Phones>, String> {
    app.try_state::<Arc<Phones>>().map(|phones| phones.inner().clone()).ok_or("Phones are not available yet.".into())
}

/// Whether any phone counts on this app being open.
pub fn paired(app: &AppHandle) -> bool {
    phones(app).is_ok_and(|phones| phones.paired())
}

/// A turn started or ended.
pub fn stir(app: &AppHandle) {
    if let Ok(phones) = phones(app) {
        phones.stir();
    }
}

/// Null when this build has no phones, which is how the page knows to show nothing.
#[tauri::command]
pub fn phones_state(app: AppHandle) -> Option<State> {
    phones(&app).ok().map(|phones| phones.state())
}

/// Off the main thread, because the Keychain can stop to ask the person.
#[tauri::command]
pub async fn phones_offer(app: AppHandle) -> Result<(), String> {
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
