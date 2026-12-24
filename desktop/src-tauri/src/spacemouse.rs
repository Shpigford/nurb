//! A 3D mouse (3Dconnexion's SpaceMouse and its older names) next to the ordinary one: a cap that
//! is pushed, twisted and tilted to move the view. This reads the cap and tells the page where it
//! stands. What that does to the camera is `packages/ui/src/viewer/spaceMouse.ts`.
//!
//! The device is read as plain HID on every system, with nothing of the maker's in nurb. On a Mac
//! the maker's own software keeps the device to itself while it runs, so there nurb also listens to
//! that software, over the local socket it opens for web pages and other apps (`driver`).

#[cfg(target_os = "macos")]
mod driver;

use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Mutex;
use std::time::{Duration, Instant};

use async_hid::{Device, DeviceEvent, DeviceInfo, HidBackend, HidError, HidResult};
use futures_lite::StreamExt;
use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager};

/// What a cap pushed all the way reads, by every model's own description of its reports.
const FULL: f32 = 350.0;
/// A cap at rest seldom reads exactly zero, and an old one drifts further. This share of the way is still rest.
const DEAD: f32 = 0.05;
/// Twice what any model says it can read. Whatever says more is not talking about a cap.
const WILD: u16 = 700;
/// How long a cap may read the very same off its middle before nobody is holding it.
const STUCK: Duration = Duration::from_secs(5);

/// 3Dconnexion's own USB vendor id, and Logitech's, under which it sold the older models.
const VENDOR: u16 = 0x256f;
const LOGITECH: u16 = 0x046d;
/// SpaceTraveler, SpacePilot, SpaceNavigator, SpaceExplorer, SpaceNavigator for Notebooks, SpacePilot Pro, SpaceMouse Pro.
const LOGITECH_MODELS: [u16; 7] = [0xc623, 0xc625, 0xc626, 0xc627, 0xc628, 0xc629, 0xc62b];

/// What the maker's Mac software puts up in place of the device it holds. It says nothing.
const STAND_IN: u16 = 0xc672;

const GENERIC_DESKTOP: u16 = 0x01;
const MULTI_AXIS: u16 = 0x08;

/// Where the cap stands, -1 to 1 each way, and which buttons are down. The device's own axes:
/// right, toward the person and down, then the turn about each, by the right hand.
#[derive(Clone, Copy, Debug, Default, PartialEq, Serialize)]
pub struct Cap {
    axes: [f32; 6],
    /// Bit 0 is the left button, Menu on the larger models. Bit 1 is the right one, Fit.
    buttons: u32,
}

/// One device's reports, put together.
struct Reports {
    axes: [i16; 6],
    buttons: u32,
    /// Its turns come in a report of their own.
    split: bool,
    /// What it reads with nobody touching it.
    rest: [i16; 6],
    /// Where the cap last moved to, and when.
    still: ([i16; 6], Instant),
}

#[derive(Debug, PartialEq)]
enum Said {
    Cap,
    /// The battery, a light, or something newer than this.
    Other,
    Nonsense,
}

impl Reports {
    fn new(now: Instant) -> Self {
        Self { axes: [0; 6], buttons: 0, split: false, rest: [0; 6], still: ([0; 6], now) }
    }

    /// Takes in one report, its id first.
    fn read(&mut self, report: &[u8], now: Instant) -> Said {
        let Some((id, data)) = report.split_first() else { return Said::Other };
        let words: Vec<i16> = data.chunks_exact(2).map(|b| i16::from_le_bytes([b[0], b[1]])).collect();
        match id {
            1 | 2 if words.len() >= 3 => {
                // Newer models say all six at once. Windows pads every report to the longest, so the
                // length does not tell them apart, and a separate report of the turns does.
                self.split |= *id == 2;
                let n = if *id == 1 && words.len() >= 6 && !self.split { 6 } else { 3 };
                if words[..n].iter().any(|way| way.unsigned_abs() > WILD) {
                    return Said::Nonsense;
                }
                let from = if *id == 2 { 3 } else { 0 };
                self.axes[from..from + n].copy_from_slice(&words[..n]);
                self.settle(now);
            }
            // One bit a button.
            3 => {
                let mut bits = [0; 4];
                let n = data.len().min(4);
                bits[..n].copy_from_slice(&data[..n]);
                self.buttons = u32::from_le_bytes(bits);
            }
            // The newest name the buttons that are down, counted from 1.
            0x1c => self.buttons = words.iter().filter(|n| (1..=32).contains(*n)).fold(0, |bits, n| bits | 1 << (n - 1)),
            _ => return Said::Other,
        }
        Said::Cap
    }

    /// A worn or broken cap can stay off its middle with no hand on it, and would turn the view for
    /// good. No hand holds all six this still for this long, so that is where it rests now.
    fn settle(&mut self, now: Instant) {
        if self.axes.iter().all(|way| share(*way) == 0.0) {
            self.rest = [0; 6];
        }
        let (was, since) = self.still;
        if (0..6).any(|i| self.axes[i].abs_diff(was[i]) > 3) {
            self.still = (self.axes, now);
        } else if now.duration_since(since) >= STUCK {
            self.rest = self.axes;
        }
    }

    fn cap(&self) -> Cap {
        Cap { axes: std::array::from_fn(|i| share(self.axes[i].saturating_sub(self.rest[i]))), buttons: self.buttons }
    }
}

/// How far of the way an axis is, past the rest around its middle.
fn share(raw: i16) -> f32 {
    let way = f32::from(raw) / FULL;
    way.signum() * ((way.abs() - DEAD) / (1.0 - DEAD)).clamp(0.0, 1.0)
}

/// Present when the person turned it off. Then nurb does not so much as look for a device.
const OFF_FILE: &str = "spacemouse-off";

#[derive(Default)]
pub struct SpaceMouse {
    /// One has been there since the app opened.
    seen: AtomicBool,
    /// nurb is the window in front.
    front: AtomicBool,
    off: AtomicBool,
    /// Devices are being looked for. Stays so after a panic, which is not tried twice in one run.
    looking: AtomicBool,
    broken: AtomicBool,
    /// What the page last heard, and when.
    last: Mutex<(Cap, Option<Instant>)>,
    reading: Mutex<Vec<async_hid::DeviceId>>,
    /// A device could not be read, or stopped, and may still be there: somebody else had it, or the
    /// computer slept. Looked for again when nurb next comes to the front.
    lost: AtomicBool,
    look: tokio::sync::Notify,
}

impl SpaceMouse {
    fn wanted(&self) -> bool {
        self.front.load(Ordering::Relaxed) && !self.off.load(Ordering::Relaxed)
    }

    /// What the page hears of this, if anything. A cap held off its middle is told again and again,
    /// so the page knows it is still held, and no faster than a screen draws. One at rest is told once.
    fn heard(&self, cap: Cap, now: Instant) -> Option<Cap> {
        let cap = if self.wanted() { cap } else { Cap::default() };
        let mut last = self.last.lock().unwrap_or_else(|held| held.into_inner());
        let (was, told) = *last;
        let moves = cap.axes != [0.0; 6];
        let soon = told.is_some_and(|told| now.duration_since(told) < Duration::from_millis(7));
        if cap == was && !moves || (moves && soon && was.axes != [0.0; 6] && cap.buttons == was.buttons) {
            return None;
        }
        *last = (cap, Some(now));
        Some(cap)
    }
}

fn tell(app: &AppHandle, cap: Cap) {
    if let Some(cap) = app.state::<SpaceMouse>().heard(cap, Instant::now()) {
        let _ = app.emit("spacemouse", cap);
    }
}

fn found(app: &AppHandle) {
    if !app.state::<SpaceMouse>().seen.swap(true, Ordering::Relaxed) {
        let _ = app.emit("spacemouse-seen", ());
    }
}

/// The window came to the front or left it. The cap belongs to whichever app is in front.
pub fn front(app: &AppHandle, front: bool) {
    let Some(mouse) = app.try_state::<SpaceMouse>() else { return };
    mouse.front.store(front, Ordering::Relaxed);
    attend(app);
}

fn attend(app: &AppHandle) {
    let mouse = app.state::<SpaceMouse>();
    if !mouse.wanted() {
        tell(app, Cap::default());
    } else if mouse.lost.swap(false, Ordering::Relaxed) {
        mouse.look.notify_one();
    }
    #[cfg(target_os = "macos")]
    driver::front(app, mouse.wanted());
}

#[derive(Serialize)]
pub struct Info {
    /// One was there before the page was listening.
    seen: bool,
    on: bool,
}

#[tauri::command]
pub fn spacemouse(mouse: tauri::State<'_, SpaceMouse>) -> Info {
    Info { seen: mouse.seen.load(Ordering::Relaxed), on: !mouse.off.load(Ordering::Relaxed) }
}

#[tauri::command]
pub fn set_spacemouse(app: AppHandle, on: bool) -> Result<(), String> {
    let file = app.state::<crate::AppData>().0.join(OFF_FILE);
    let saved = if on { std::fs::remove_file(&file) } else { std::fs::write(&file, b"") };
    match saved {
        Err(e) if e.kind() != std::io::ErrorKind::NotFound || !on => return Err(format!("could not save the SpaceMouse setting: {e}")),
        _ => {}
    }
    app.state::<SpaceMouse>().off.store(!on, Ordering::Relaxed);
    attend(&app);
    if on {
        look(&app);
    }
    Ok(())
}

pub fn start(app: &AppHandle) {
    let off = app.state::<crate::AppData>().0.join(OFF_FILE).exists();
    app.manage(SpaceMouse { off: AtomicBool::new(off), ..Default::default() });
    // The window may have come to the front before anybody listened for it.
    if app.get_webview_window("main").is_some_and(|window| window.is_focused().unwrap_or(false)) {
        front(app, true);
    }
    if !off {
        look(app);
    }
}

fn look(app: &AppHandle) {
    if app.state::<SpaceMouse>().looking.swap(true, Ordering::Relaxed) {
        return;
    }
    let looks = app.clone();
    alone(app, async move {
        if let Err(error) = watch(&looks).await {
            crate::crash::spacemouse_error("could not look for devices", &error.to_string(), "none");
            diagnostic!("[spacemouse] cannot look for devices: {error}");
        }
    });
}

/// Looking asks every keyboard and mouse on the computer who it is, and any of them may answer
/// strangely or not at all. So this has a thread of its own: it can hold up nothing else, and if it
/// panics, that is reported by the panic itself and the SpaceMouse is left alone until the next start.
fn alone(app: &AppHandle, work: impl std::future::Future<Output = ()> + Send + 'static) {
    let app = app.clone();
    let thread = std::thread::Builder::new().name("spacemouse".into()).spawn(move || {
        let work = std::panic::AssertUnwindSafe(|| tauri::async_runtime::block_on(work));
        if std::panic::catch_unwind(work).is_err() {
            app.state::<SpaceMouse>().broken.store(true, Ordering::Relaxed);
            tell(&app, Cap::default());
        }
    });
    if let Err(error) = thread {
        diagnostic!("[spacemouse] no thread: {error}");
    }
}

/// Finds every device that is here and every one that comes, and sleeps in between.
async fn watch(app: &AppHandle) -> HidResult<()> {
    let mouse = app.state::<SpaceMouse>();
    let backend = HidBackend::default();
    // Listening first, so one plugged in meanwhile is not missed.
    let mut events = backend.watch()?;
    read_from(app, backend.enumerate().await?.collect().await);
    loop {
        tokio::select! {
            event = events.next() => match event {
                Some(DeviceEvent::Connected(id)) => {
                    if let Ok(devices) = backend.query_devices(&id).await {
                        read_from(app, devices.collect());
                    }
                }
                Some(DeviceEvent::Disconnected(_)) => {} // its reader hears that too
                None => return Ok(()),
            },
            () = mouse.look.notified() => read_from(app, backend.enumerate().await?.collect().await),
        }
    }
}

fn read_from(app: &AppHandle, devices: Vec<Device>) {
    let mouse = app.state::<SpaceMouse>();
    if mouse.broken.load(Ordering::Relaxed) || mouse.off.load(Ordering::Relaxed) {
        mouse.lost.store(true, Ordering::Relaxed);
        return;
    }
    let infos: Vec<DeviceInfo> = devices.iter().map(|device| DeviceInfo::clone(device)).collect();
    for device in devices {
        let mut reading = mouse.reading.lock().unwrap_or_else(|held| held.into_inner());
        if !is_cap(&device) || reading.contains(&device.id) || asks_permission(&device.id, &infos) {
            continue;
        }
        reading.push(device.id.clone());
        drop(reading);
        let reads = app.clone();
        alone(app, async move {
            read(&reads, &device).await;
            // Unplugged with the cap off its middle, the last thing it said would turn the view for good.
            tell(&reads, Cap::default());
            let mouse = reads.state::<SpaceMouse>();
            mouse.reading.lock().unwrap_or_else(|held| held.into_inner()).retain(|id| *id != device.id);
            mouse.lost.store(true, Ordering::Relaxed);
        });
    }
}

fn is_cap(device: &DeviceInfo) -> bool {
    let maker = (device.vendor_id == VENDOR && device.product_id != STAND_IN) || (device.vendor_id == LOGITECH && LOGITECH_MODELS.contains(&device.product_id));
    maker && (device.usage_page, device.usage_id) == (GENERIC_DESKTOP, MULTI_AXIS)
}

/// macOS asks for Input Monitoring, "receive keystrokes from any application", when an app opens
/// something that is also a keyboard, a mouse or a touchpad. No known model is, on the part that
/// carries the cap, and one that were is left alone rather than have nurb ask for that.
fn asks_permission(id: &async_hid::DeviceId, infos: &[DeviceInfo]) -> bool {
    const ASKS: [(u16, u16); 3] = [(GENERIC_DESKTOP, 0x06), (GENERIC_DESKTOP, 0x02), (0x0d, 0x05)];
    let asks = cfg!(target_os = "macos") && infos.iter().any(|i| i.id == *id && ASKS.contains(&(i.usage_page, i.usage_id)));
    if asks {
        diagnostic!("[spacemouse] left alone: it is also a keyboard or a mouse, which macOS asks about");
    }
    asks
}

/// Follows one device until it is unplugged or the person turns this off.
async fn read(app: &AppHandle, device: &Device) {
    use async_hid::AsyncHidRead;
    let model = format!("{:04x}:{:04x}", device.vendor_id, device.product_id);
    let mut reader = match device.open_readable().await {
        Ok(reader) => reader,
        // Nothing to fix here: 3Dconnexion's software has it on a Mac, or only root may read it, as
        // on Linux before systemd 257.
        Err(error) => return diagnostic!("[spacemouse] cannot read {model}: {error}"),
    };
    diagnostic!("[spacemouse] reading {model}");
    found(app);
    let mut reports = Reports::new(Instant::now());
    let mut buffer = [0; 64];
    loop {
        let n = match reader.read_input_report(&mut buffer).await {
            // Nothing at all, at once, would go around for ever.
            Ok(0) | Err(HidError::Disconnected | HidError::NotConnected) => return,
            Ok(n) => n.min(buffer.len()),
            Err(error) => {
                crate::crash::spacemouse_error("a device stopped", &error.to_string(), &model);
                return diagnostic!("[spacemouse] {model} stopped: {error}");
            }
        };
        if app.state::<SpaceMouse>().off.load(Ordering::Relaxed) {
            return;
        }
        #[cfg(target_os = "macos")]
        if driver::speaks() {
            continue;
        }
        match reports.read(&buffer[..n], Instant::now()) {
            Said::Cap => tell(app, reports.cap()),
            Said::Other => {}
            Said::Nonsense => crate::crash::spacemouse_error("a reading far out of range", &format!("report {}, {n} bytes", buffer[0]), &model),
        }
    }
}

#[cfg(test)]
#[path = "spacemouse_tests.rs"]
mod tests;
