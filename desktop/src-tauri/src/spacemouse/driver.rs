//! 3Dconnexion's software on a Mac. While it runs it holds the device, and other programs hear of
//! the cap through a small server it keeps on this computer: the one CAD programs on the web use, and
//! the maker's SDK has a client for. nurb loads nothing of theirs. It opens a socket.
//!
//! The server does not say how far the cap is pushed. It asks where a camera stands, works out
//! where the person's own settings would take it, and answers with the new place. So nurb shows it a
//! camera of its own in an empty room, and passes on what each answer did to that camera. The
//! real one stays with the page, which has its limits, its level bed and the mouse to think of.
//!
//! WAMP version 1: lists of JSON over a WebSocket. Written from the protocol as described by
//! schwa/SpaceMouse (docs/protocol.md), which was worked out against the real server.

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use futures_util::{SinkExt, StreamExt};
use serde::Serialize;
use serde_json::{json, Value};
use tauri::{AppHandle, Emitter, Manager};
use tokio::sync::watch;
use tokio_tungstenite::tungstenite::{client::IntoClientRequest, protocol::WebSocketConfig, Message};

use super::{found, tell, Cap, SpaceMouse};

/// An address of this computer that the maker's software takes for itself.
const HOST: &str = "127.51.68.120:8181";
const INSTALLED: &str = "/Applications/3Dconnexion";
const PATIENCE: Duration = Duration::from_secs(3);

const WELCOME: u64 = 0;
const PREFIX: u8 = 1;
const CALL: u64 = 2;
const RESULT: u64 = 3;
const ERROR: u64 = 4;
const SUBSCRIBE: u8 = 5;
const EVENT: u64 = 8;

/// What the cap did to the view since the last of these.
#[derive(Clone, Copy, Debug, PartialEq, Serialize)]
pub(super) struct Step {
    /// Of the view's height: the part to the right, and down.
    right: f64,
    sink: f64,
    /// As a power of e: how much closer the part came.
    closer: f64,
    /// In radians: its top toward the person, and clockwise from above.
    tip: f64,
    twist: f64,
}

#[derive(Debug, PartialEq)]
pub(super) enum Said {
    Step(Step),
    Rest,
    Fit,
}

#[derive(Debug)]
struct Unclear(&'static str);
impl std::fmt::Display for Unclear {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(self.0)
    }
}
impl std::error::Error for Unclear {}

/// When it last moved the view, so a device that is also heard directly does not move it twice.
static SPOKE: Mutex<Option<Instant>> = Mutex::new(None);
static JOINED: AtomicBool = AtomicBool::new(false);
static FRONT: Mutex<Option<watch::Sender<bool>>> = Mutex::new(None);

pub(super) fn speaks() -> bool {
    SPOKE.lock().unwrap_or_else(|held| held.into_inner()).is_some_and(|at| at.elapsed() < Duration::from_secs(1))
}

/// nurb came to the front or left it. Coming to the front is also when to look for the software,
/// so nothing is asked over and over, and it is found when it was started after nurb.
pub(super) fn front(app: &AppHandle, front: bool) {
    let mut sender = FRONT.lock().unwrap_or_else(|held| held.into_inner());
    let sender = sender.get_or_insert_with(|| watch::channel(false).0);
    sender.send_replace(front);
    let Some(host) = host().filter(|_| front) else { return };
    if JOINED.swap(true, Ordering::Relaxed) {
        return;
    }
    let (app, front) = (app.clone(), sender.subscribe());
    tauri::async_runtime::spawn(async move {
        let heard = app.clone();
        let hear = move |said| match said {
            Said::Step(step) => {
                *SPOKE.lock().unwrap_or_else(|held| held.into_inner()) = Some(Instant::now());
                if heard.state::<SpaceMouse>().wanted() {
                    found(&heard);
                    let _ = heard.emit("spacemouse-step", step);
                }
            }
            Said::Rest => {
                let _ = heard.emit("spacemouse", Cap::default());
            }
            Said::Fit => {
                tell(&heard, Cap { buttons: 0b10, ..Cap::default() });
                tell(&heard, Cap::default());
            }
        };
        // It may be starting, or starting again. After a few tries, the next look is when nurb comes to the front.
        let mut tries = 0;
        while tries < 5 && *front.borrow() {
            let began = Instant::now();
            if let Err(why) = listen(&host, front.clone(), &hear).await {
                diagnostic!("[spacemouse] not hearing 3Dconnexion's software: {why}");
                // Not running, or stopping, is nothing to fix. An answer nurb does not follow is.
                if why.is::<Unclear>() {
                    crate::crash::spacemouse_error("3Dconnexion's software answered strangely", &why.to_string(), "driver");
                }
            }
            let _ = app.emit("spacemouse", Cap::default());
            tries = if began.elapsed() > Duration::from_secs(60) { 0 } else { tries + 1 };
            tokio::time::sleep(PATIENCE).await;
        }
        JOINED.store(false, Ordering::Relaxed);
    });
}

/// Where to ask, on a Mac that has the software.
fn host() -> Option<String> {
    // A stand-in, for trying this without it. Never compiled into release builds.
    #[cfg(debug_assertions)]
    if let Ok(host) = std::env::var("NURB_SPACEMOUSE_HOST") {
        return Some(host);
    }
    std::path::Path::new(INSTALLED).exists().then(|| HOST.into())
}

/// Joins the server and hears it out until it closes.
pub(super) async fn listen(host: &str, mut front: watch::Receiver<bool>, hear: impl Fn(Said)) -> Result<(), Box<dyn std::error::Error + Send + Sync>> {
    // Its certificate is one it made for itself. Whoever answers in its place could turn the view
    // and nothing more: nurb sends it no more than its own name, and takes nothing else from it.
    let tls = Arc::new(anyone()?);
    let told = tokio::time::timeout(PATIENCE, port(host, tls.clone())).await??;
    let address = host.split(':').next().unwrap_or(host);
    let mut request = format!("wss://{address}:{told}/").into_client_request()?;
    request.headers_mut().insert("Sec-WebSocket-Protocol", "wamp".parse()?);
    let limits = WebSocketConfig::default().max_message_size(Some(64 * 1024)).max_frame_size(Some(64 * 1024));
    let connector = tokio_tungstenite::Connector::Rustls(tls);
    let joining = tokio_tungstenite::connect_async_tls_with_config(request, Some(limits), true, Some(connector));
    let (mut socket, _) = tokio::time::timeout(PATIENCE, joining).await??;
    diagnostic!("[spacemouse] hearing 3Dconnexion's software");
    let mut talk = Talk::default();
    loop {
        let replies = tokio::select! {
            message = socket.next() => match message {
                Some(message) => {
                    let Message::Text(text) = message? else { continue };
                    let Ok(message) = serde_json::from_str::<Value>(&text) else { continue };
                    if talk.controller.is_none() && message[0].as_u64() == Some(ERROR) {
                        return Err(Unclear("it said no").into());
                    }
                    let (replies, said) = talk.take(&message, *front.borrow());
                    if let Some(said) = said {
                        hear(said);
                    }
                    replies
                }
                None => return Ok(()),
            },
            changed = front.changed() => {
                changed?;
                let front = *front.borrow_and_update();
                talk.focus(front).into_iter().collect()
            }
        };
        for reply in replies {
            socket.send(Message::Text(reply.to_string().into())).await?;
        }
    }
}

/// Which port the socket is on, which changes each time the software starts.
async fn port(host: &str, tls: Arc<rustls::ClientConfig>) -> Result<u16, Box<dyn std::error::Error + Send + Sync>> {
    let http = reqwest::Client::builder().no_proxy().tls_backend_preconfigured((*tls).clone()).build()?;
    let mut answer = http.get(format!("https://{host}/3dconnexion/nlproxy")).header("Accept", "application/json").send().await?.error_for_status()?;
    let mut text = Vec::new();
    while let Some(chunk) = answer.chunk().await? {
        text.extend_from_slice(&chunk);
        if text.len() > 4096 {
            return Err(Unclear("its answer is too long").into());
        }
    }
    let said: Value = serde_json::from_slice(&text)?;
    Ok(said["port"].as_u64().and_then(|p| u16::try_from(p).ok()).ok_or(Unclear("it names no port"))?)
}

/// The conversation, from the server's welcome on.
pub(super) struct Talk {
    controller: Option<String>,
    camera: Camera,
    pivot: [f64; 3],
    moving: bool,
    rested: Option<Instant>,
    calls: u64,
}

impl Default for Talk {
    fn default() -> Self {
        Self { controller: None, camera: Camera::start(), pivot: [0.0; 3], moving: false, rested: None, calls: 2 }
    }
}

impl Talk {
    /// Takes in one message. Answers with what to send back, and what it said about the view.
    pub(super) fn take(&mut self, message: &Value, front: bool) -> (Vec<Value>, Option<Said>) {
        match message[0].as_u64() {
            Some(WELCOME) => (vec![
                json!([PREFIX, "3dx_rpc", "wss://127.51.68.120/3dconnexion#"]),
                json!([PREFIX, "3dconnexion", "wss://127.51.68.120/3dconnexion"]),
                json!([PREFIX, "self", "nurb://view"]),
                json!([CALL, "1", "3dx_rpc:create", "3dconnexion:3dmouse", "0.8.0"]),
            ], None),
            Some(RESULT) if message[1] == "1" => (vec![json!([
                CALL, "2", "3dx_rpc:create", "3dconnexion:3dcontroller", message[2]["connexion"],
                { "version": 0.8, "name": "nurb", "rowMajorOrder": false }
            ])], None),
            Some(RESULT) if message[1] == "2" => {
                let id = &message[2]["instance"];
                self.controller = Some(id.as_str().map_or_else(|| id.to_string(), Into::into));
                let mut replies = vec![json!([SUBSCRIBE, self.name()])];
                replies.extend(self.focus(front));
                (replies, None)
            }
            // Its own questions come as calls inside an event.
            Some(EVENT) if message[2][0].as_u64() == Some(CALL) => {
                let call = &message[2];
                let (id, what) = (&call[1], call[4].as_str().unwrap_or_default());
                if call[2] == "self:update" {
                    let said = self.told(what, &call[5]);
                    return (vec![json!([RESULT, id, null])], said);
                }
                let reply = match self.asked(what) {
                    Some(value) => json!([RESULT, id, value]),
                    None => json!([ERROR, id, "self:read#generic", format!("{what} is not known here")]),
                };
                (vec![reply], None)
            }
            _ => (vec![], None),
        }
    }

    fn name(&self) -> String {
        format!("3dconnexion:3dcontroller/{}", self.controller.as_deref().unwrap_or_default())
    }

    /// The server moves only the view that says it is the one in front.
    fn focus(&mut self, front: bool) -> Option<Value> {
        self.controller.as_ref()?;
        self.calls += 1;
        Some(json!([CALL, self.calls.to_string(), "3dx_rpc:update", self.name(), { "focus": front }]))
    }

    /// The empty room: a part 100 mm across in the middle, and a camera that sees all of it.
    fn asked(&self, what: &str) -> Option<Value> {
        let (tall, wide) = (HALF_VIEW, HALF_VIEW * 1.6);
        let reach = AWAY * HALF_VIEW;
        let level = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
        Some(match what {
            "view.affine" => json!(self.camera.0.to_vec()),
            "view.perspective" | "view.rotatable" | "selection.empty" => json!(true),
            "view.fov" => json!(2.0 * HALF_VIEW.atan()),
            "view.frustum" => json!([-wide, wide, -tall, tall, 1, 10_000]),
            "view.extents" => json!([-reach * 1.6, -reach, -10_000, reach * 1.6, reach, 10_000]),
            "view.target" | "pointer.position" => json!([0, 0, 0]),
            "pivot.position" => json!(self.pivot),
            "pivot.user" => json!(false),
            "view.constructionPlane" | "model.floorPlane" => json!([0, 1, 0, 0]),
            "model.extents" | "selection.extents" => json!([-50, -50, -50, 50, 50, 50]),
            "model.unitsToMeters" => json!(0.001),
            "coordinateSystem" | "views.front" | "selection.affine" => json!(level),
            // Nothing is under any ray, so it turns about the middle of the part.
            "hit.lookat" => Value::Null,
            // It keeps the time, so nurb has nothing to do while the cap is at rest.
            "frame.timingSource" | "frame.time" => json!(0),
            _ => return None,
        })
    }

    fn told(&mut self, what: &str, value: &Value) -> Option<Said> {
        match what {
            "motion" => {
                self.moving = value == true;
                // The next move starts from the same place, however far this one went.
                self.camera = Camera::start();
                self.pivot = [0.0; 3];
                self.rested = (!self.moving).then(Instant::now);
                (!self.moving).then_some(Said::Rest)
            }
            "pivot.position" => {
                self.pivot = numbers(value)?;
                None
            }
            "view.affine" => {
                let to = Camera(numbers(value)?);
                if self.moving {
                    let step = self.camera.step(&to, &self.pivot);
                    self.camera = to;
                    return Some(Said::Step(step));
                }
                // With the cap at rest a button did it. Fit is the one that leaves the camera's side
                // alone. A last frame can come just after a move.
                let late = self.rested.is_some_and(|at| at.elapsed() < Duration::from_millis(300));
                (!late && self.camera.same_side(&to)).then_some(Said::Fit)
            }
            _ => None,
        }
    }
}

fn numbers<const N: usize>(value: &Value) -> Option<[f64; N]> {
    let all: Option<Vec<f64>> = value.as_array()?.iter().map(|n| n.as_f64().filter(|n| n.is_finite())).collect();
    all?.try_into().ok()
}

/// How tall the view is on each side of its middle, for each mm away: 45 degrees in all.
const HALF_VIEW: f64 = 0.414_213_562;
const AWAY: f64 = 250.0;

/// From the camera to the room, a column at a time: its right, its up, its back, where it stands.
#[derive(Clone, Copy, Debug)]
pub(super) struct Camera(pub(super) [f64; 16]);

impl Camera {
    /// From above and to one side, so none of the sides a button can ask for is where it stands already.
    pub(super) fn start() -> Self {
        let ((s, c), (up, out)) = (0.5f64.sin_cos(), 0.35f64.sin_cos());
        let back = [s * out, up, c * out];
        Self([
            c, 0.0, -s, 0.0,
            -s * up, out, -c * up, 0.0,
            back[0], back[1], back[2], 0.0,
            back[0] * AWAY, back[1] * AWAY, back[2] * AWAY, 1.0,
        ])
    }

    fn axis(&self, i: usize) -> [f64; 3] {
        [self.0[i * 4], self.0[i * 4 + 1], self.0[i * 4 + 2]]
    }

    /// Where a spot is from here: right, up, and toward the camera.
    fn sees(&self, at: &[f64; 3]) -> [f64; 3] {
        let stands = self.axis(3);
        let from = [at[0] - stands[0], at[1] - stands[1], at[2] - stands[2]];
        [0, 1, 2].map(|i| dot(&self.axis(i), &from))
    }

    fn same_side(&self, other: &Self) -> bool {
        (0..3).all(|i| dot(&self.axis(i), &other.axis(i)) > 0.9999)
    }

    /// What going from here to there does to a part that turns about `pivot`.
    fn step(&self, to: &Self, pivot: &[f64; 3]) -> Step {
        let (was, is) = (self.sees(pivot), to.sees(pivot));
        // Close up, and past the middle, the room no longer says how far is far.
        let away = (-was[2]).max(AWAY / 20.0);
        let tall = 2.0 * HALF_VIEW * away;
        // The part's turn as the camera sees it, small enough in one frame to be read off the matrix.
        let turn = |row: usize, column: usize| dot(&to.axis(row), &self.axis(column));
        let turned = [
            (turn(2, 1) - turn(1, 2)) / 2.0,
            (turn(0, 2) - turn(2, 0)) / 2.0,
            (turn(1, 0) - turn(0, 1)) / 2.0,
        ];
        let upright = [0, 1, 2].map(|i| self.axis(i)[1]);
        // No one frame may throw the view away, whatever it was told.
        let within = |much: f64| much.clamp(-0.5, 0.5);
        Step {
            right: within((is[0] - was[0]) / tall),
            sink: within((was[1] - is[1]) / tall),
            closer: within((is[2] - was[2]) / away),
            tip: within(turned[0]),
            twist: within(-dot(&turned, &upright)),
        }
    }
}

fn dot(a: &[f64; 3], b: &[f64; 3]) -> f64 {
    a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
}

/// Talks to whoever answers. See `listen` for why that is enough here, and only here.
fn anyone() -> Result<rustls::ClientConfig, rustls::Error> {
    use rustls::client::danger::{HandshakeSignatureValid, ServerCertVerified, ServerCertVerifier};
    use rustls::pki_types::{CertificateDer, ServerName, UnixTime};
    use rustls::{DigitallySignedStruct, SignatureScheme};

    #[derive(Debug)]
    struct Anyone(rustls::crypto::CryptoProvider);
    impl ServerCertVerifier for Anyone {
        fn verify_server_cert(&self, _: &CertificateDer, _: &[CertificateDer], _: &ServerName, _: &[u8], _: UnixTime) -> Result<ServerCertVerified, rustls::Error> {
            Ok(ServerCertVerified::assertion())
        }
        fn verify_tls12_signature(&self, message: &[u8], cert: &CertificateDer, signed: &DigitallySignedStruct) -> Result<HandshakeSignatureValid, rustls::Error> {
            rustls::crypto::verify_tls12_signature(message, cert, signed, &self.0.signature_verification_algorithms)
        }
        fn verify_tls13_signature(&self, message: &[u8], cert: &CertificateDer, signed: &DigitallySignedStruct) -> Result<HandshakeSignatureValid, rustls::Error> {
            rustls::crypto::verify_tls13_signature(message, cert, signed, &self.0.signature_verification_algorithms)
        }
        fn supported_verify_schemes(&self) -> Vec<SignatureScheme> {
            self.0.signature_verification_algorithms.supported_schemes()
        }
    }

    let provider = rustls::crypto::aws_lc_rs::default_provider();
    let check = Arc::new(Anyone(provider.clone()));
    Ok(rustls::ClientConfig::builder_with_provider(Arc::new(provider))
        .with_safe_default_protocol_versions()?
        .dangerous()
        .with_custom_certificate_verifier(check)
        .with_no_client_auth())
}

#[cfg(test)]
#[path = "driver_tests.rs"]
mod tests;
