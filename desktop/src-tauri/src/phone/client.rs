//! This computer using another computer's engine. It pairs the way a phone does, then
//! carries every request the window and the agents make to that computer through the
//! relay. They reach it at a loopback port here, as if it were this computer's own engine.

use std::collections::HashMap;
use std::io::Write;
use std::path::Path;
use std::sync::{Arc, atomic::{AtomicBool, Ordering}};
use std::time::{Duration, Instant};

use futures_util::{SinkExt, StreamExt};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};
use tokio::sync::{broadcast, mpsc, oneshot, watch, Semaphore};
use tokio_tungstenite::tungstenite::client::IntoClientRequest;
use tokio_tungstenite::tungstenite::protocol::Role;
use tokio_tungstenite::tungstenite::{Error, Message};
use tokio_tungstenite::{connect_async, MaybeTlsStream, WebSocketStream};

use super::book::{b64, code_find, code_secret, hex, tidy_code, unb64, Vault};
use super::channel::{new_identity, Calling, Channel, Heard, Key, Say, ANSWERS, CHUNK};
use super::ops;

type Socket = WebSocketStream<MaybeTlsStream<TcpStream>>;

const GREETING: Duration = Duration::from_secs(8);
const PING: Duration = Duration::from_secs(20);
const MOST: Duration = Duration::from_secs(60);
/// The app's own pages, as the engine names them: the only ones that hear its change bus.
const DESKTOP_ORIGINS: [&str; 4] = ["tauri://localhost", "http://tauri.localhost", "https://tauri.localhost", "http://localhost:1420"];
/// A build can take minutes, and its answer waits for it.
const ANSWER: Duration = Duration::from_secs(600);
/// The other computer drops a connection with more than 24 requests running.
const AT_ONCE: usize = 16;
/// The biggest request a page sends: a mesh to import.
const BODY: usize = 256 << 20;
const HEAD: usize = 64 << 10;

/// What this computer keeps about the one whose engine it uses. All of it is secret: the
/// join token and the key are what let it in.
#[derive(Clone, Serialize, Deserialize)]
struct Paired {
    name: String,
    room: String,
    host: String,
    join: String,
    private: String,
    public: String,
}

/// How the link to the other computer is doing, for Settings.
#[derive(Debug, Clone, Copy, PartialEq, Serialize)]
#[serde(rename_all = "camelCase")]
pub enum Link {
    Connecting,
    Online,
    /// It could not be reached. Trying again on its own.
    Waiting,
    /// That computer removed this one.
    Removed,
    /// That computer runs a nurb too old to be used like this.
    Old,
    Unavailable,
}

#[derive(Debug, Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct State {
    pub name: String,
    pub link: Link,
}

/// What a request through the tunnel came back with.
pub struct Answered {
    pub ok: Value,
    pub body: Vec<u8>,
}

struct Ask {
    request: Value,
    body: Vec<u8>,
    /// Asked of a link that was down, and no longer worth sending once this passes.
    reply: oneshot::Sender<Result<Answered, String>>,
}

pub struct Remote {
    pub(super) library_key: String,
    name: String,
    asks: mpsc::UnboundedSender<Ask>,
    link: watch::Sender<Link>,
    /// The other computer's change bus, for every page here that listens. `None` says it
    /// ended, so they connect again and read everything.
    bus: broadcast::Sender<Option<String>>,
    at_once: Semaphore,
    token: String,
    bus_ready: AtomicBool,
}

fn vault(dir: &Path) -> Vault {
    #[cfg(debug_assertions)]
    return Vault::File(dir.join("engine-key.json"));
    #[cfg(not(debug_assertions))]
    {
        let _ = dir;
        Vault::System("dev.nurb.desktop.engine")
    }
}

fn mode_file(dir: &Path) -> std::path::PathBuf { dir.join("engine-mode") }

fn saved(dir: &Path) -> Result<Option<Paired>, String> {
    // No marker means this computer uses its own library. In that mode the
    // credential store need not be unlocked at all.
    if !mode_file(dir).try_exists().map_err(|e| e.to_string())? { return Ok(None); }
    let bytes = vault(dir).read()?.ok_or("The saved computer's credential is missing.")?;
    serde_json::from_slice(&bytes).map(Some).map_err(|e| format!("Could not read the saved computer: {e}"))
}

fn label(label: &str, secret: &[u8]) -> Key {
    Sha256::new().chain_update(label).chain_update(secret).finalize().into()
}

/// Finds the computer showing this code: its room and its public key, which the relay keeps while the code is up.
async fn find(url: &str, code: &str) -> Result<(Key, Key), String> {
    let base = url.replacen("wss://", "https://", 1).replacen("ws://", "http://", 1);
    let answer = reqwest::Client::new()
        .get(format!("{base}/v1/code"))
        .header("x-nurb-code", code_find(code))
        .timeout(GREETING)
        .send()
        .await
        .map_err(|error| format!("nurb could not reach the relay: {error}"))?;
    match answer.status().as_u16() {
        200 => {}
        404 => return Err("That code isn't right, or it ran out. Check the code on the other computer.".into()),
        429 => return Err("Too many tries. Wait a minute, then try again.".into()),
        status => return Err(format!("nurb could not reach the relay: it answered {status}")),
    }
    let found: Value = answer.json().await.map_err(|error| format!("nurb could not read the relay's answer: {error}"))?;
    let room = found["room"].as_str().and_then(|room| (0..32).map(|i| u8::from_str_radix(room.get(i * 2..i * 2 + 2)?, 16).ok()).collect::<Option<Vec<u8>>>());
    let room: Key = room.and_then(|room| room.try_into().ok()).ok_or("The relay's answer was not a computer.")?;
    let key = found["key"].as_str().and_then(|key| unb64(key).ok()).ok_or("The relay's answer was not a computer.")?;
    Ok((room, key))
}

async fn connect(url: &str, room: &Key, join: &str) -> Result<Socket, (String, Option<Duration>)> {
    let mut request = format!("{url}/v1/phone").into_client_request().map_err(|error| (error.to_string(), None))?;
    let headers = request.headers_mut();
    headers.insert("authorization", format!("Bearer {join}").parse().map_err(|_| ("a bad token".to_string(), None))?);
    headers.insert("x-nurb-room", hex(room).parse().map_err(|_| ("a bad room".to_string(), None))?);
    match tokio::time::timeout(GREETING, connect_async(request)).await {
        Err(_) => Err(("no answer".into(), None)),
        Ok(Ok((socket, _))) => Ok(socket),
        Ok(Err(Error::Http(answer))) => {
            let after = answer.headers().get("retry-after").and_then(|after| after.to_str().ok()?.parse().ok());
            Err((format!("it answered {}", answer.status()), after.map(|s: u64| Duration::from_secs(s.min(3600)))))
        }
        Ok(Err(error)) => Err((error.to_string(), None)),
    }
}

/// The greeting, as the side that calls.
async fn greet(socket: &mut Socket, private: &Key, host: &Key, room: &Key) -> Result<Channel, String> {
    let mut calling = Calling::new(private, host, room)?;
    socket.send(Message::binary(calling.first()?)).await.map_err(|error| error.to_string())?;
    let answer = tokio::time::timeout(GREETING, async {
        while let Some(message) = socket.next().await {
            match message.map_err(|error| error.to_string())? {
                Message::Binary(frame) => return Ok(frame),
                Message::Close(_) => break,
                _ => {}
            }
        }
        Err("the relay closed the connection".to_string())
    })
    .await
    .map_err(|_| "The other computer did not answer. Check that nurb is open there.".to_string())??;
    calling.second(&answer, ANSWERS)
}

/// Sends one request and waits for its answer, outside the running link. Only for pairing.
async fn once(socket: &mut Socket, channel: &mut Channel, request: Value) -> Result<Value, String> {
    for frame in channel.seal(&Say::Json(request))? {
        socket.send(Message::binary(frame)).await.map_err(|error| error.to_string())?;
    }
    let said = tokio::time::timeout(GREETING, async {
        while let Some(message) = socket.next().await {
            if let Message::Binary(frame) = message.map_err(|error| error.to_string())? {
                if let Some(Heard::Json(said)) = channel.open(&frame)? {
                    if said.get("id").is_some() {
                        return Ok(said);
                    }
                }
            }
        }
        Err("the relay closed the connection".to_string())
    })
    .await
    .map_err(|_| "The other computer did not answer.".to_string())??;
    match said.get("ok") {
        Some(ok) => Ok(ok.clone()),
        None => Err(said["err"]["message"].as_str().unwrap_or("The other computer said no.").to_string()),
    }
}

/// Pairs with the computer showing this code, and keeps what it takes to use it.
pub async fn pair(dir: &Path, url: &str, typed: &str, own: Option<Key>) -> Result<String, String> {
    let code = tidy_code(typed).ok_or("A code is six letters and numbers. Find it in Settings, Devices on the other computer.")?;
    let (room, host) = find(url, &code).await?;
    if Some(host) == own {
        return Err("That code is this computer's own. Type the code shown on the other computer.".into());
    }
    let secret = code_secret(&code);
    let (private, public) = new_identity()?;
    let join = b64(&label("nurb-join-1", &secret));
    let mut socket = connect(url, &room, &join).await.map_err(|(error, _)| match error.as_str() {
        "it answered 403 Forbidden" | "it answered 401 Unauthorized" => "That code no longer works. Make a new one on the other computer.".to_string(),
        _ => format!("nurb could not reach the relay: {error}"),
    })?;
    let mut channel = greet(&mut socket, &private, &host, &room).await?;
    let proof = b64(&label("nurb-pair-1", &secret));
    let request = json!({ "id": 1, "op": "pair", "args": { "proof": proof, "name": super::computer_name(), "kind": "computer" } });
    let said = once(&mut socket, &mut channel, request).await?;
    if said["computer"] != true {
        let _ = once(&mut socket, &mut channel, json!({ "id": 2, "op": "unpair", "args": {} })).await;
        return Err("Update nurb on the other computer before connecting.".into());
    }
    let name = said["name"].as_str().unwrap_or("the other computer").to_string();
    let paired = Paired { name: name.clone(), room: b64(&room), host: b64(&host), join, private: b64(&private), public: b64(&public) };
    let save = vault(dir).write(&serde_json::to_vec(&paired).map_err(|error| error.to_string())?)
        .and_then(|()| std::fs::write(mode_file(dir), b"remote").map_err(|e| e.to_string()));
    if let Err(error) = save {
        let _ = vault(dir).delete();
        let _ = once(&mut socket, &mut channel, json!({ "id": 2, "op": "unpair", "args": {} })).await;
        return Err(error);
    }
    let _ = socket.close(None).await;
    Ok(name)
}

/// Forgets the other computer, and tells it to forget this one when it can be reached.
pub async fn forget(dir: &Path, remote: Option<&Remote>) -> Result<(), String> {
    if let Some(remote) = remote {
        let _ = tokio::time::timeout(Duration::from_secs(5), remote.ask(json!({ "op": "unpair", "args": {} }), Vec::new())).await;
    }
    vault(dir).delete()?;
    match std::fs::remove_file(mode_file(dir)) {
        Ok(()) => Ok(()),
        Err(error) if error.kind() == std::io::ErrorKind::NotFound => Ok(()),
        Err(error) => Err(error.to_string()),
    }
}

fn bind_listener(connect: &Value) -> Result<std::net::TcpListener, String> {
    let remembered = connect["port"].as_u64().and_then(|port| u16::try_from(port).ok()).filter(|port| *port != 0);
    remembered.into_iter().chain(7373..7413).chain([0])
        .find_map(|port| std::net::TcpListener::bind(("127.0.0.1", port)).ok())
        .ok_or("Could not open the remote engine's local port.".into())
}

impl Remote {
    /// Starts using the paired computer, when there is one: binds the loopback port the
    /// window and agents will use, and keeps the link up from then on.
    pub fn start(dir: &Path, home: &Path, url: String, show: impl Fn(State) + Send + Sync + 'static) -> Result<Option<(Arc<Self>, u16, String)>, String> {
        let (paired, name, link) = match saved(dir) {
            Ok(None) => return Ok(None),
            Ok(Some(paired)) => {
                let name = paired.name.clone();
                (Some(paired), name, Link::Connecting)
            }
            Err(error) => {
                let _ = writeln!(std::io::stderr(), "[engine] {error}");
                (None, "Saved computer".into(), Link::Unavailable)
            }
        };
        let connect: Value = std::fs::read(home.join("connect.json")).ok()
            .and_then(|bytes| serde_json::from_slice(&bytes).ok()).unwrap_or_default();
        let token = match connect["token"].as_str().filter(|token| !token.is_empty()) {
            Some(token) => token.to_string(),
            None => match &paired {
                Some(paired) => b64(&label("nurb-proxy-token-1", paired.private.as_bytes())),
                None => b64(&super::book::random()?),
            },
        };
        let listener = bind_listener(&connect)?;
        let port = listener.local_addr().map_err(|e| e.to_string())?.port();
        listener.set_nonblocking(true).map_err(|e| e.to_string())?;
        let (asks, waiting) = mpsc::unbounded_channel();
        // A library chat has no project UUID to distinguish it from this computer's.
        let library_key = paired.as_ref().map(|peer| hex(&label("nurb-library", peer.host.as_bytes())))
            .unwrap_or_else(|| "unavailable".into());
        let remote = Arc::new(Self {
            library_key,
            name, asks, link: watch::channel(link).0,
            bus: broadcast::channel(256).0,
            at_once: Semaphore::new(AT_ONCE), token: token.clone(),
            bus_ready: AtomicBool::new(false),
        });
        let mut changes = remote.link.subscribe();
        let name = remote.name.clone();
        tauri::async_runtime::spawn(async move {
            while changes.changed().await.is_ok() {
                let link = *changes.borrow_and_update();
                show(State { name: name.clone(), link });
            }
        });
        if let Some(paired) = paired {
            tauri::async_runtime::spawn(run(remote.clone(), paired, url, waiting));
        }
        let serving = remote.clone();
        tauri::async_runtime::spawn(async move {
            match TcpListener::from_std(listener) {
                Ok(listener) => serve(serving, listener).await,
                Err(error) => {
                    let _ = writeln!(std::io::stderr(), "[engine] could not listen: {error}");
                }
            }
        });
        Ok(Some((remote, port, token)))
    }

    pub fn state(&self) -> State {
        State { name: self.name.clone(), link: *self.link.borrow() }
    }

    /// One request to the other computer.
    pub async fn ask(&self, request: Value, body: Vec<u8>) -> Result<Answered, String> {
        let (reply, answer) = oneshot::channel();
        self.asks.send(Ask { request, body, reply }).map_err(|_| self.unreachable())?;
        match tokio::time::timeout(ANSWER, answer).await {
            Ok(Ok(answered)) => answered,
            _ => Err(self.unreachable()),
        }
    }

    fn unreachable(&self) -> String {
        match *self.link.borrow() {
            Link::Removed => format!("{} no longer lets this computer use it. Stop using it in Settings, then connect again.", self.name),
            Link::Old => format!("Update nurb on {} to use it from here.", self.name),
            Link::Unavailable => "The saved computer could not be read. Unlock your credential store and restart nurb, or stop using it in Settings.".into(),
            _ => format!("nurb can't reach {} right now. Check that nurb is open there. It keeps trying.", self.name),
        }
    }
}

enum End {
    Lost,
    Removed,
}

async fn run(remote: Arc<Remote>, paired: Paired, url: String, mut asks: mpsc::UnboundedReceiver<Ask>) {
    let keys = (|| Some((unb64(&paired.room).ok()?, unb64(&paired.host).ok()?, unb64(&paired.private).ok()?)))();
    let Some((room, host, private)) = keys else {
        remote.link.send_replace(Link::Removed);
        return;
    };
    let mut wait = Duration::from_secs(1);
    loop {
        // A retry still reads as out of reach until the other computer answers.
        if *remote.link.borrow() != Link::Waiting {
            remote.link.send_replace(Link::Connecting);
        }
        let began = Instant::now();
        let mut asked = None;
        let end = match connect(&url, &room, &paired.join).await {
            Ok(mut socket) => match greet(&mut socket, &private, &host, &room).await {
                Ok(channel) => session(&remote, socket, channel, &mut asks).await,
                Err(error) => {
                    let _ = writeln!(std::io::stderr(), "[engine] no greeting: {error}");
                    End::Lost
                }
            },
            // The relay refuses a join token the other computer no longer lists.
            Err((error, _)) if error.starts_with("it answered 403") => End::Removed,
            Err((error, after)) => {
                let _ = writeln!(std::io::stderr(), "[engine] could not reach the relay: {error}");
                asked = after;
                End::Lost
            }
        };
        // Every page here reads everything again once the link is back.
        remote.bus_ready.store(false, Ordering::Release);
        let _ = remote.bus.send(None);
        match end {
            End::Removed => {
                remote.link.send_replace(Link::Removed);
                return;
            }
            End::Lost => remote.link.send_replace(Link::Waiting),
        };
        if began.elapsed() > MOST {
            wait = Duration::from_secs(1);
        }
        let pause = asked.unwrap_or(wait);
        wait = (wait * 2).min(MOST);
        let until = Instant::now() + pause;
        // Requests that came while it was down get their answer, which is that it's down.
        while Instant::now() < until {
            match tokio::time::timeout(until.saturating_duration_since(Instant::now()), asks.recv()).await {
                Ok(Some(ask)) => {
                    let _ = ask.reply.send(Err(remote.unreachable()));
                }
                Ok(None) => return,
                Err(_) => break,
            }
        }
    }
}

struct Waiting {
    reply: oneshot::Sender<Result<Answered, String>>,
    body: Vec<u8>,
}

async fn put(socket: &mut Socket, channel: &mut Channel, say: &Say) -> bool {
    let Ok(frames) = channel.seal(say) else { return false };
    for frame in frames {
        if !matches!(tokio::time::timeout(GREETING, socket.send(Message::binary(frame))).await, Ok(Ok(()))) {
            return false;
        }
    }
    true
}

async fn session(remote: &Remote, mut socket: Socket, mut channel: Channel, asks: &mut mpsc::UnboundedReceiver<Ask>) -> End {
    let mut next: u32 = 1;
    let mut waiting: HashMap<u32, Waiting> = HashMap::new();
    let hello = next;
    next += 1;
    if !put(&mut socket, &mut channel, &Say::Json(json!({ "id": hello, "op": "hello", "args": { "proto": ops::PROTO } }))).await {
        return End::Lost;
    }
    let mut ping = tokio::time::interval(PING);
    ping.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
    let mut heard = Instant::now();
    // When the change bus there ends, it is asked for again, later each time it ends
    // with nothing said, so an engine that is down is not asked once a second.
    let mut reopen: Option<tokio::time::Instant> = None;
    let mut reopen_wait = Duration::from_secs(1);
    loop {
        tokio::select! {
            message = socket.next() => {
                heard = Instant::now();
                let frame = match message {
                    Some(Ok(Message::Binary(frame))) => frame,
                    Some(Ok(Message::Close(frame))) => {
                        let code = frame.map(|frame| u16::from(frame.code));
                        return if code == Some(4003) { End::Removed } else { End::Lost };
                    }
                    // The relay says the other computer left or came back. Either way this
                    // session is over: the answers owed are not coming, and a computer that
                    // came back has to be greeted again.
                    Some(Ok(Message::Text(text))) => {
                        if serde_json::from_str::<Value>(&text).is_ok_and(|said| said["t"] == "host") {
                            return End::Lost;
                        }
                        continue;
                    }
                    Some(Ok(_)) => continue,
                    Some(Err(_)) | None => return End::Lost,
                };
                let heard = match channel.open(&frame) {
                    Ok(Some(heard)) => heard,
                    Ok(None) => continue,
                    Err(error) => {
                        let _ = writeln!(std::io::stderr(), "[engine] {error}");
                        return End::Lost;
                    }
                };
                match heard {
                    Heard::Chunk { id, bytes } => {
                        if let Some(asked) = waiting.get_mut(&id) {
                            asked.body.extend_from_slice(&bytes);
                        }
                    }
                    Heard::Json(said) => {
                        if let Some(id) = said["id"].as_u64().and_then(|id| u32::try_from(id).ok()) {
                            if id == hello {
                                let speaks = said["ok"]["ops"].as_array().is_some_and(|ops| ops.iter().any(|op| op == "http"));
                                if !speaks {
                                    // Keep the paired channel available to unpair, and reconnect on host restart.
                                    remote.link.send_replace(Link::Old);
                                    continue;
                                }
                                remote.link.send_replace(Link::Online);
                                let id = next;
                                next += 1;
                                if !put(&mut socket, &mut channel, &Say::Json(json!({ "id": id, "op": "ws.open", "args": {} }))).await {
                                    return End::Lost;
                                }
                                continue;
                            }
                            let Some(asked) = waiting.remove(&id) else { continue };
                            let answer = match said.get("ok") {
                                Some(ok) => Ok(Answered { ok: ok.clone(), body: asked.body }),
                                None => Err(said["err"]["message"].as_str().unwrap_or("The other computer could not do that.").to_string()),
                            };
                            let _ = asked.reply.send(answer);
                            continue;
                        }
                        match said["ev"].as_str() {
                            Some("ws.ready") => {
                                reopen_wait = Duration::from_secs(1);
                                remote.bus_ready.store(true, Ordering::Release);
                            }
                            Some("ws") => {
                                reopen_wait = Duration::from_secs(1);
                                let _ = remote.bus.send(said["data"].as_str().map(str::to_string));
                            }
                            Some("ws.end") => {
                                remote.bus_ready.store(false, Ordering::Release);
                                let _ = remote.bus.send(None);
                                // The engine there restarted. Listen again once it is back.
                                reopen = Some(tokio::time::Instant::now() + reopen_wait);
                                reopen_wait = (reopen_wait * 2).min(MOST);
                            }
                            _ => {}
                        }
                    }
                }
            }
            _ = tokio::time::sleep_until(reopen.unwrap_or_else(tokio::time::Instant::now)), if reopen.is_some() => {
                reopen = None;
                let id = next;
                next += 1;
                if !put(&mut socket, &mut channel, &Say::Json(json!({ "id": id, "op": "ws.open", "args": {} }))).await {
                    return End::Lost;
                }
            }
            ask = asks.recv() => {
                let Some(ask) = ask else { return End::Lost };
                // Whoever asked has stopped waiting, and nothing else wants the answer.
                if ask.reply.is_closed() {
                    continue;
                }
                if *remote.link.borrow() == Link::Old && ask.request["op"] != "unpair" {
                    let _ = ask.reply.send(Err(remote.unreachable()));
                    continue;
                }
                let id = next;
                next += 1;
                let mut request = ask.request;
                request["id"] = json!(id);
                // The body goes ahead of the request that it belongs to.
                for piece in ask.body.chunks(CHUNK) {
                    if !put(&mut socket, &mut channel, &Say::Chunk { id, bytes: piece.to_vec() }).await {
                        return End::Lost;
                    }
                }
                if !put(&mut socket, &mut channel, &Say::Json(request)).await {
                    return End::Lost;
                }
                // A long upload is time nothing was read, not time the link was quiet.
                heard = Instant::now();
                waiting.insert(id, Waiting { reply: ask.reply, body: Vec::new() });
            }
            _ = ping.tick() => {
                if heard.elapsed() > PING * 2 {
                    return End::Lost;
                }
                if !matches!(tokio::time::timeout(GREETING, socket.send(Message::Ping(Vec::new().into()))).await, Ok(Ok(()))) {
                    return End::Lost;
                }
            }
        }
    }
}

/// The loopback side: an engine as far as anything on this computer can tell.
async fn serve(remote: Arc<Remote>, listener: TcpListener) {
    loop {
        let Ok((stream, _)) = listener.accept().await else {
            tokio::time::sleep(Duration::from_millis(100)).await;
            continue;
        };
        let remote = remote.clone();
        tauri::async_runtime::spawn(async move {
            if let Err(error) = handle(remote, stream).await {
                let _ = writeln!(std::io::stderr(), "[engine] {error}");
            }
        });
    }
}

struct Request {
    method: String,
    path: String,
    headers: Vec<(String, String)>,
}

fn head(bytes: &[u8]) -> Option<Request> {
    let text = std::str::from_utf8(bytes).ok()?;
    let mut lines = text.split("\r\n");
    let mut first = lines.next()?.split(' ');
    let (method, path) = (first.next()?.to_string(), first.next()?.to_string());
    let headers = lines
        .filter_map(|line| line.split_once(':'))
        .map(|(name, value)| (name.trim().to_ascii_lowercase(), value.trim().to_string()))
        .collect();
    Some(Request { method, path, headers })
}

impl Request {
    fn header(&self, name: &str) -> Option<&str> {
        self.headers.iter().find(|(key, _)| key == name).map(|(_, value)| value.as_str())
    }
}

async fn handle(remote: Arc<Remote>, mut stream: TcpStream) -> std::io::Result<()> {
    let mut bytes = Vec::new();
    let end = loop {
        let mut buffer = [0; 8192];
        let read = stream.read(&mut buffer).await?;
        if read == 0 {
            return Ok(());
        }
        bytes.extend_from_slice(&buffer[..read]);
        if let Some(end) = bytes.windows(4).position(|four| four == b"\r\n\r\n") {
            break end;
        }
        if bytes.len() > HEAD {
            return answer(&mut stream, 431, &[], b"").await;
        }
    };
    let Some(request) = head(&bytes[..end]) else { return answer(&mut stream, 400, &[], b"").await };
    // The engine's own guards see the other computer's address, so this port keeps the
    // ones that matter here: only this computer's names for itself, against a page that
    // rebinds its own name to 127.0.0.1, and only the app's pages on the change bus.
    let port = stream.local_addr()?.port();
    let ours = |host: &str| host == format!("127.0.0.1:{port}") || host == format!("localhost:{port}");
    if !request.header("host").is_some_and(ours) {
        return answer(&mut stream, 400, &[], b"").await;
    }
    let same_origin = |origin: &str| origin.strip_prefix("http://").is_some_and(ours);
    let app = |origin: &str| DESKTOP_ORIGINS.contains(&origin) || same_origin(origin);
    let origin = request.header("origin");
    if !matches!(request.method.as_str(), "GET" | "HEAD" | "OPTIONS") && !origin.is_none_or(app) {
        return answer(&mut stream, 403, &[], b"").await;
    }
    let authenticated = request.header("authorization").is_some_and(|auth|
        auth.split_once(' ').is_some_and(|(kind, token)|
            kind.eq_ignore_ascii_case("bearer") && super::host::same(token.as_bytes(), remote.token.as_bytes())));
    let protected = matches!(request.path.split('?').next().unwrap_or("").trim_end_matches('/'), "/mcp" | "/api/sync/push");
    if request.method != "OPTIONS" && (protected || request.header("authorization").is_some()) && !authenticated {
        return answer(&mut stream, 401, &[], b"bad token").await;
    }
    let mut body = bytes.split_off(end + 4);
    if request.header("upgrade").is_some_and(|upgrade| upgrade.eq_ignore_ascii_case("websocket")) {
        if !request.header("origin").is_none_or(app) {
            return answer(&mut stream, 403, &[], b"").await;
        }
        return bus(remote, stream, &request).await;
    }
    if request.header("transfer-encoding").is_some() {
        return answer(&mut stream, 411, &[], b"").await;
    }
    let length: usize = request.header("content-length").and_then(|length| length.parse().ok()).unwrap_or(0);
    if length > BODY {
        return answer(&mut stream, 413, &[], b"").await;
    }
    while body.len() < length {
        let mut buffer = vec![0; (length - body.len()).min(1 << 16)];
        let read = stream.read(&mut buffer).await?;
        if read == 0 {
            return Ok(());
        }
        body.extend_from_slice(&buffer[..read]);
    }
    body.truncate(length);
    let mut headers: Vec<(String, String)> = request.headers.iter()
        .filter(|(name, value)| ops::asked(name) && name != "authorization" && !(name == "origin" && same_origin(value)))
        .cloned().collect();
    if authenticated {
        // The local credential stays here; the paired host supplies its own.
        headers.push(("authorization".into(), "authenticated".into()));
    }
    let asked = json!({ "op": "http", "args": { "method": request.method, "path": request.path, "headers": headers, "size": body.len() } });
    let said = {
        let _turn = remote.at_once.acquire().await;
        remote.ask(asked, body).await
    };
    match said {
        Ok(Answered { ok, body }) => {
            let status = ok["status"].as_u64().and_then(|status| u16::try_from(status).ok()).unwrap_or(502);
            let headers: Vec<(String, String)> = serde_json::from_value(ok["headers"].clone()).unwrap_or_default();
            if ok["size"].as_u64() != Some(body.len() as u64) {
                return failed(&mut stream, &request, &remote.unreachable()).await;
            }
            answer(&mut stream, status, &headers, &body).await
        }
        Err(said) => failed(&mut stream, &request, &said).await,
    }
}

/// The page reads the reason from `error`, the way the engine says one itself.
async fn failed(stream: &mut TcpStream, request: &Request, said: &str) -> std::io::Result<()> {
    let mut headers = vec![("content-type".to_string(), "application/json".to_string())];
    if let Some(origin) = request.header("origin").filter(|origin| DESKTOP_ORIGINS.contains(origin)) {
        headers.push(("access-control-allow-origin".into(), origin.into()));
    }
    answer(stream, 502, &headers, &error(said)).await
}

fn error(said: &str) -> Vec<u8> {
    json!({ "error": said }).to_string().into_bytes()
}

async fn answer(stream: &mut TcpStream, status: u16, headers: &[(String, String)], body: &[u8]) -> std::io::Result<()> {
    let mut head = format!("HTTP/1.1 {status} {}\r\n", reason(status));
    for (name, value) in headers {
        head.push_str(&format!("{name}: {value}\r\n"));
    }
    head.push_str(&format!("content-length: {}\r\nconnection: close\r\n\r\n", body.len()));
    stream.write_all(head.as_bytes()).await?;
    stream.write_all(body).await?;
    stream.shutdown().await
}

fn reason(status: u16) -> &'static str {
    match status {
        200 => "OK",
        204 => "No Content",
        304 => "Not Modified",
        400 => "Bad Request",
        401 => "Unauthorized",
        403 => "Forbidden",
        404 => "Not Found",
        411 => "Length Required",
        413 => "Content Too Large",
        431 => "Request Header Fields Too Large",
        502 => "Bad Gateway",
        _ => "",
    }
}

/// A page's `/ws`: what the other computer's engine says, passed on until either side ends.
async fn bus(remote: Arc<Remote>, mut stream: TcpStream, request: &Request) -> std::io::Result<()> {
    let Some(key) = request.header("sec-websocket-key") else { return answer(&mut stream, 400, &[], b"").await };
    let mut bus = remote.bus.subscribe();
    if !remote.bus_ready.load(Ordering::Acquire) {
        return answer(&mut stream, 502, &[], b"").await;
    }
    let accept = tokio_tungstenite::tungstenite::handshake::derive_accept_key(key.as_bytes());
    let head = format!("HTTP/1.1 101 Switching Protocols\r\nupgrade: websocket\r\nconnection: Upgrade\r\nsec-websocket-accept: {accept}\r\n\r\n");
    stream.write_all(head.as_bytes()).await?;
    let mut socket = WebSocketStream::from_raw_socket(stream, Role::Server, None).await;
    loop {
        tokio::select! {
            said = bus.recv() => match said {
                Ok(Some(text)) => {
                    if socket.send(Message::text(text)).await.is_err() {
                        return Ok(());
                    }
                }
                // It ended, or this page fell behind: either way it reads everything again.
                Ok(None) | Err(_) => {
                    let _ = socket.close(None).await;
                    return Ok(());
                }
            },
            heard = socket.next() => match heard {
                Some(Ok(Message::Close(_))) | Some(Err(_)) | None => return Ok(()),
                Some(Ok(_)) => {}
            },
        }
    }
}

#[cfg(test)]
#[path = "client_tests.rs"]
mod tests;
