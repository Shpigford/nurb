//! The one socket to the relay, open only while a phone is paired or a code is up.

use std::collections::VecDeque;
use std::io::Write;
use std::sync::Arc;
use std::time::{Duration, Instant};

use futures_util::{SinkExt, StreamExt};
use serde_json::{json, Value};
use tokio::sync::mpsc;
use tokio_tungstenite::tungstenite::client::IntoClientRequest;
use tokio_tungstenite::tungstenite::{Error, Message};
use tokio_tungstenite::{connect_async, MaybeTlsStream, WebSocketStream};

use super::book::Identity;
use super::host::{now, Line, Link, Phones, Put};

type Socket = WebSocketStream<MaybeTlsStream<tokio::net::TcpStream>>;

const TICK: Duration = Duration::from_secs(5);
const PING: Duration = Duration::from_secs(30);
const PONG: Duration = Duration::from_secs(10);
/// A clock that jumped this far past a tick means the computer slept, and the socket
/// it woke up with is dead however healthy it looks.
const SLEPT_MS: u64 = 15_000;
const CONNECT: Duration = Duration::from_secs(15);
const MOST: Duration = Duration::from_secs(60);

enum End {
    /// Nobody to be connected for.
    Unwanted,
    /// Another connection took this computer's place.
    Replaced,
    Lost,
}

pub async fn run(phones: Arc<Phones>, url: String) {
    let mut lists = phones.lists();
    let mut wait = Duration::from_secs(1);
    loop {
        lists.mark_unchanged();
        if !phones.wanted() {
            phones.set_link(Link::Off);
            if lists.changed().await.is_err() {
                return;
            }
            continue;
        }
        phones.set_link(Link::Connecting);
        let began = Instant::now();
        let mut asked = None;
        let end = match connect(&phones, &url).await {
            Ok((socket, identity)) => {
                let end = serve(&phones, socket, identity).await;
                phones.things.lost();
                end
            }
            Err((error, after)) => {
                let _ = writeln!(std::io::stderr(), "[phones] could not reach the relay: {error}");
                asked = after;
                End::Lost
            }
        };
        if began.elapsed() > MOST {
            wait = Duration::from_secs(1);
        }
        let pause = match end {
            End::Unwanted => continue,
            End::Replaced => {
                phones.set_link(Link::Replaced);
                // Taking the place back would start a tug of war, so this waits for the person.
                None
            }
            End::Lost => {
                phones.set_link(Link::Waiting);
                let jitter = Duration::from_millis(now() % 500);
                let pause = asked.unwrap_or(wait) + jitter;
                wait = (wait * 2).min(MOST);
                Some(pause)
            }
        };
        // A new code, or a removed phone, is worth trying again for at once. A code that
        // ran out meanwhile comes down here, because no socket is open to notice.
        let until = pause.map(|pause| Instant::now() + pause);
        loop {
            tokio::select! {
                _ = lists.changed() => break,
                _ = tokio::time::sleep(TICK.min(until.map_or(TICK, |until| until.saturating_duration_since(Instant::now())))) => {
                    phones.expire(now());
                    if until.is_some_and(|until| Instant::now() >= until) {
                        break;
                    }
                }
            }
        }
    }
}

async fn connect(phones: &Arc<Phones>, url: &str) -> Result<(Socket, Identity), (String, Option<Duration>)> {
    let keeper = phones.clone();
    let identity = tokio::task::spawn_blocking(move || keeper.identity())
        .await
        .map_err(|error| (error.to_string(), None))?
        .map_err(|error| (error, None))?;
    let mut request = format!("{url}/v1/host").into_client_request().map_err(|error| (error.to_string(), None))?;
    let token = format!("Bearer {}", identity.token).parse().map_err(|_| ("a bad token".to_string(), None))?;
    request.headers_mut().insert("authorization", token);
    match tokio::time::timeout(CONNECT, connect_async(request)).await {
        Err(_) => Err(("no answer".into(), None)),
        Ok(Ok((socket, _))) => Ok((socket, identity)),
        Ok(Err(Error::Http(answer))) => {
            let after = answer.headers().get("retry-after").and_then(|after| after.to_str().ok()?.parse().ok());
            Err((format!("it answered {}", answer.status()), after.map(|s: u64| Duration::from_secs(s.min(3600)))))
        }
        Ok(Err(error)) => Err((error.to_string(), None)),
    }
}

async fn serve(phones: &Arc<Phones>, mut socket: Socket, identity: Identity) -> End {
    let (answers, mut answered) = mpsc::unbounded_channel();
    let mut lists = phones.lists();
    let mut line = Line::new(phones.clone(), identity, answers);
    // The offer each unacknowledged list carried, oldest first.
    let mut unheard: VecDeque<Option<String>> = VecDeque::new();
    let mut tick = tokio::time::interval(TICK);
    tick.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
    let (mut clock, mut heard, mut pinged) = (now(), Instant::now(), None::<Instant>);

    let (list, offer) = phones.allowed(now());
    unheard.push_back(offer);
    if !put(&mut socket, Message::text(list)).await {
        return End::Lost;
    }
    loop {
        let mut out = tokio::select! {
            message = socket.next() => {
                heard = Instant::now();
                match message {
                    Some(Ok(Message::Binary(bytes))) if bytes.len() > 4 => {
                        let (conn, frame) = bytes.split_at(4);
                        line.frame(u32::from_be_bytes(conn.try_into().expect("four bytes")), frame, now())
                    }
                    Some(Ok(Message::Text(text))) => {
                        let said: Value = serde_json::from_str(&text).unwrap_or_default();
                        let conn = said["conn"].as_u64().and_then(|conn| u32::try_from(conn).ok());
                        match (said["t"].as_str(), conn) {
                            (Some("phones"), _) => {
                                line.print_alerts = Some(said["printAlerts"] == true);
                                line.android = Some(said["android"] == true);
                                phones.reaches(&said);
                                phones.things.greeted(said["things"] == true);
                                phones.set_link(Link::Online);
                                if let Some(offer) = unheard.pop_front().flatten() {
                                    phones.ready(&offer);
                                }
                                // Only the newest list says who may connect now. A phone
                                // removed, or a code canceled, while this was connecting
                                // is settled here too.
                                if unheard.is_empty() && !lists.has_changed().unwrap_or(true) {
                                    phones.settled();
                                    if !phones.wanted() {
                                        let _ = tokio::time::timeout(PONG, socket.close(None)).await;
                                        return End::Unwanted;
                                    }
                                }
                            }
                            (Some("senders" | "tested"), _) => {
                                phones.answered(&said, now());
                                if unheard.is_empty() && !phones.wanted() {
                                    let _ = tokio::time::timeout(PONG, socket.close(None)).await;
                                    return End::Unwanted;
                                }
                            }
                            (Some("open"), Some(conn)) => {
                                if let Err(error) = line.open(conn, now()) {
                                    let _ = writeln!(std::io::stderr(), "[phones] {error}");
                                }
                            }
                            (Some("close"), Some(conn)) => line.close(conn),
                            (Some("pushed"), _) => {
                                let id = said["id"].as_u64().and_then(|id| u32::try_from(id).ok()).unwrap_or(0);
                                line.pushed(id, said["status"].as_u64().unwrap_or(0));
                            }
                            _ => {}
                        }
                        Vec::new()
                    }
                    Some(Ok(Message::Close(frame))) => {
                        let code = frame.map(|frame| u16::from(frame.code));
                        return if code == Some(4001) { End::Replaced } else { End::Lost };
                    }
                    Some(Ok(_)) => Vec::new(),
                    Some(Err(error)) => {
                        let _ = writeln!(std::io::stderr(), "[phones] lost the relay: {error}");
                        return End::Lost;
                    }
                    None => return End::Lost,
                }
            }
            Some(out) = answered.recv() => line.out(out),
            () = phones.stirred() => line.changed(),
            () = phones.placed() => line.places(),
            () = phones.alerted() => line.alerts(now()),
            () = phones.things.moved() => Vec::new(),
            _ = lists.changed() => {
                let (list, offer) = phones.allowed(now());
                unheard.push_back(offer);
                if !put(&mut socket, Message::text(list)).await {
                    return End::Lost;
                }
                line.sweep(now())
            }
            _ = tick.tick() => {
                let at = now();
                if at.saturating_sub(clock) > SLEPT_MS {
                    return End::Lost;
                }
                clock = at;
                phones.expire(at);
                if pinged.is_some_and(|at| at > heard && at.elapsed() > PONG) {
                    return End::Lost;
                }
                if pinged.is_none_or(|at| at.elapsed() > PING) {
                    pinged = Some(Instant::now());
                    if !put(&mut socket, Message::Ping(Vec::new().into())).await {
                        return End::Lost;
                    }
                }
                let mut out = line.sweep(at);
                out.extend(line.alerts(at));
                out
            }
        };
        out.extend(phones.things.outgoing(now()).into_iter().map(Put::Push));
        if !send(&mut socket, out).await {
            return End::Lost;
        }
    }
}

async fn send(socket: &mut Socket, out: Vec<Put>) -> bool {
    for item in out {
        let message = match item {
            Put::Frame(conn, frame) => Message::binary([conn.to_be_bytes().as_slice(), &frame].concat()),
            Put::Drop(conn) => Message::text(json!({ "t": "drop", "conn": conn }).to_string()),
            Put::Push(push) => Message::text(push),
        };
        if !put(socket, message).await {
            return false;
        }
    }
    true
}

/// A send that cannot get out means the socket is gone, whatever it says.
async fn put(socket: &mut Socket, message: Message) -> bool {
    matches!(tokio::time::timeout(CONNECT, socket.send(message)).await, Ok(Ok(())))
}
