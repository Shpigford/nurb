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

use async_hid::{Device, DeviceEvent, DeviceInfo, HidBackend, HidResult};
use futures_lite::StreamExt;
use serde::Serialize;
use tauri::{AppHandle, Emitter, Manager};

/// What a cap pushed all the way reads, by every model's own description of its reports.
const FULL: f32 = 350.0;
/// A cap at rest seldom reads exactly zero, and an old one drifts further. This share of the way is still rest.
const DEAD: f32 = 0.05;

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
#[derive(Default)]
struct Reports {
    axes: [i16; 6],
    buttons: u32,
    /// Its turns come in a report of their own.
    split: bool,
}

impl Reports {
    /// Takes in one report, its id first. Answers whether it said anything about the cap.
    fn read(&mut self, report: &[u8]) -> bool {
        let Some((id, data)) = report.split_first() else { return false };
        let words: Vec<i16> = data.chunks_exact(2).map(|b| i16::from_le_bytes([b[0], b[1]])).collect();
        match id {
            1 if words.len() >= 3 => {
                self.axes[..3].copy_from_slice(&words[..3]);
                // Newer models say all six at once. Windows pads every report to the longest, so the
                // length does not tell them apart, and a separate report of the turns does.
                if words.len() >= 6 && !self.split {
                    self.axes[3..].copy_from_slice(&words[3..6]);
                }
            }
            2 if words.len() >= 3 => {
                self.split = true;
                self.axes[3..].copy_from_slice(&words[..3]);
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
            _ => return false, // the battery, and lights
        }
        true
    }

    fn cap(&self) -> Cap {
        Cap { axes: self.axes.map(share), buttons: self.buttons }
    }
}

/// How far of the way an axis is, past the rest around its middle.
fn share(raw: i16) -> f32 {
    let way = f32::from(raw) / FULL;
    way.signum() * ((way.abs() - DEAD) / (1.0 - DEAD)).clamp(0.0, 1.0)
}

#[derive(Default)]
pub struct SpaceMouse {
    /// One has been there since the app opened.
    seen: AtomicBool,
    /// nurb is the window in front.
    front: AtomicBool,
    last: Mutex<Cap>,
    reading: Mutex<Vec<async_hid::DeviceId>>,
    /// A device could not be read, or stopped, and may still be there: somebody else had it, or the
    /// computer slept. Looked for again when nurb next comes to the front.
    lost: AtomicBool,
    look: tokio::sync::Notify,
}

impl SpaceMouse {
    /// What the page hears of this, if anything. A cap held off its middle is told again and again,
    /// so the page knows it is still held. One at rest is told once.
    fn heard(&self, cap: Cap) -> Option<Cap> {
        let cap = if self.front.load(Ordering::Relaxed) { cap } else { Cap::default() };
        let mut last = self.last.lock().unwrap();
        let news = cap != *last || cap.axes != [0.0; 6];
        *last = cap;
        news.then_some(cap)
    }
}

fn tell(app: &AppHandle, cap: Cap) {
    if let Some(cap) = app.state::<SpaceMouse>().heard(cap) {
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
    if !front {
        tell(app, Cap::default());
    } else if mouse.lost.swap(false, Ordering::Relaxed) {
        mouse.look.notify_one();
    }
    #[cfg(target_os = "macos")]
    driver::front(app, front);
}

/// Whether a device has been there, for a page that loads after it was found.
#[tauri::command]
pub fn spacemouse_seen(mouse: tauri::State<'_, SpaceMouse>) -> bool {
    mouse.seen.load(Ordering::Relaxed)
}

pub fn start(app: &AppHandle) {
    app.manage(SpaceMouse::default());
    // The window may have come to the front before anybody listened for it.
    if app.get_webview_window("main").is_some_and(|window| window.is_focused().unwrap_or(false)) {
        front(app, true);
    }
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        if let Err(error) = watch(&app).await {
            diagnostic!("[spacemouse] cannot look for devices: {error}");
        }
    });
}

/// Reads every device that is here and every one that comes, and sleeps in between.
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
    let mut reading = mouse.reading.lock().unwrap();
    let infos: Vec<DeviceInfo> = devices.iter().map(|device| DeviceInfo::clone(device)).collect();
    for device in devices {
        if !is_cap(&device) || reading.contains(&device.id) || asks_permission(&device.id, &infos) {
            continue;
        }
        reading.push(device.id.clone());
        let app = app.clone();
        tauri::async_runtime::spawn(async move {
            read(&app, &device).await;
            // Unplugged with the cap off its middle, the last thing it said would turn the view for good.
            tell(&app, Cap::default());
            let mouse = app.state::<SpaceMouse>();
            mouse.reading.lock().unwrap().retain(|id| *id != device.id);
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

/// Follows one device until it is unplugged.
async fn read(app: &AppHandle, device: &Device) {
    use async_hid::AsyncHidRead;
    let mut reader = match device.open_readable().await {
        Ok(reader) => reader,
        // On Linux before systemd 257, only root may read it.
        Err(error) => return diagnostic!("[spacemouse] cannot read {}: {error}", device.name),
    };
    diagnostic!("[spacemouse] reading {}", device.name);
    found(app);
    let mut reports = Reports::default();
    let mut buffer = [0; 64];
    while let Ok(n) = reader.read_input_report(&mut buffer).await {
        #[cfg(target_os = "macos")]
        if driver::speaks() {
            continue;
        }
        if reports.read(&buffer[..n]) {
            tell(app, reports.cap());
        }
    }
}

#[cfg(test)]
#[path = "spacemouse_tests.rs"]
mod tests;
