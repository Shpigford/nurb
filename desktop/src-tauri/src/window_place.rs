//! Where the window was when it closed, and where it opens next time.
//!
//! The window-state plugin does not record the screen, and takes the last position but one as
//! the place a maximized window had before, so a window maximized on one screen could reopen
//! on another. Here the screen is saved, and the frame is kept relative to it in logical
//! units, which still mean the same when screens have different scales.

use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{Duration, Instant};

use serde::{Deserialize, Serialize};
use tauri::{Manager, Monitor, PhysicalPosition, PhysicalSize, WebviewWindow};

/// macOS animates maximizing, and every step looks like a frame someone chose. A frame
/// counts once the window has kept it this long.
const SETTLED: Duration = Duration::from_millis(300);

/// In physical pixels.
#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
struct Rect {
    left: f64,
    top: f64,
    width: f64,
    height: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
struct Screen {
    bounds: Rect,
    /// The bounds without the menu bar, Dock or taskbar.
    work: Rect,
    scale: f64,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize)]
struct Place {
    /// The screen the window was last on.
    screen: Screen,
    /// The frame when not maximized, from the corner of its screen, in logical units.
    frame: Rect,
    maximized: bool,
}

#[derive(Clone, Copy, PartialEq)]
enum Shape {
    Normal,
    Maximized,
    Fullscreen,
}

impl Place {
    fn new(screen: Screen, window: Rect) -> Self {
        let frame = Rect {
            left: (window.left - screen.bounds.left) / screen.scale,
            top: (window.top - screen.bounds.top) / screen.scale,
            width: window.width / screen.scale,
            height: window.height / screen.scale,
        };
        Self { screen, frame, maximized: false }
    }

    /// The screen to open on and the frame there, always whole on that screen. `screens`
    /// has the main one first.
    fn on(&self, screens: &[Screen]) -> Option<(Screen, Rect)> {
        let was = self.screen;
        let corner = |s: &Screen| (s.bounds.left, s.bounds.top);
        let logical = |s: &Screen| (s.bounds.left / s.scale, s.bounds.top / s.scale);
        let screen = *screens
            .iter()
            .find(|s| s.bounds == was.bounds && s.scale == was.scale)
            // The same screen at another size or scale keeps its corner. Windows counts
            // corners in physical pixels and macOS in logical ones.
            .or_else(|| screens.iter().find(|s| corner(s) == corner(&was) || logical(s) == logical(&was)))
            .or(screens.first())?;
        let Screen { bounds, work, scale } = screen;
        let width = (self.frame.width * scale).min(work.width);
        let height = (self.frame.height * scale).min(work.height);
        let left = (bounds.left + self.frame.left * scale).min(work.left + work.width - width).max(work.left);
        let top = (bounds.top + self.frame.top * scale).min(work.top + work.height - height).max(work.top);
        Some((screen, Rect { left, top, width, height }))
    }
}

#[derive(Default)]
struct Memory {
    place: Option<Place>,
    /// A frame the window has not kept for long enough yet.
    moving: Option<(Place, Instant)>,
    /// What to go back to for a maximized window moved to another screen. The system calls
    /// it a plain window of that size until it is maximized again.
    carried: Option<Rect>,
}

impl Memory {
    fn saw(&mut self, shape: Shape, now: Place, at: Instant) {
        if self.moving.is_some_and(|(_, since)| at.duration_since(since) >= SETTLED) {
            self.settle();
        }
        if shape == Shape::Normal {
            self.moving = Some((now, at));
            return;
        }
        self.moving = None;
        let place = self.place.get_or_insert(now);
        place.screen = now.screen;
        // Full screen covers whatever the window was, and it goes back to that.
        if shape == Shape::Maximized {
            place.maximized = true;
            if let Some(frame) = self.carried.take() {
                place.frame = frame;
            }
        }
    }

    fn settle(&mut self) {
        let Some((now, _)) = self.moving.take() else { return };
        let same = |width: f64, height: f64| (now.frame.width - width).abs() < 1.0 && (now.frame.height - height).abs() < 1.0;
        self.carried = match self.place {
            Some(Place { screen: Screen { work, scale, .. }, frame, maximized: true })
                if same(work.width / scale, work.height / scale) =>
            {
                Some(frame)
            }
            Some(old) if same(old.frame.width, old.frame.height) => self.carried,
            _ => None,
        };
        self.place = Some(now);
    }
}

pub struct WindowPlace {
    file: PathBuf,
    memory: Mutex<Memory>,
}

/// Puts the window back where it was, and starts keeping track of it.
pub fn restore(window: &WebviewWindow, dir: &Path) {
    let file = dir.join("window.json");
    let place: Option<Place> = std::fs::read(&file).ok().and_then(|bytes| serde_json::from_slice(&bytes).ok());
    window.manage(WindowPlace { file, memory: Mutex::new(Memory { place, ..Default::default() }) });
    match place {
        Some(place) => {
            if let Err(error) = put(window, &place) {
                diagnostic!("[window] {error}");
            }
        }
        None => closing(window),
    }
}

/// The window moved or changed size.
pub fn changed(window: &WebviewWindow) {
    let Some(kept) = window.try_state::<WindowPlace>() else { return };
    if let Some((shape, now)) = look(window) {
        kept.memory.lock().unwrap().saw(shape, now, Instant::now());
    }
}

/// The window is about to go, so the frame it has now is the one to keep.
pub fn closing(window: &WebviewWindow) {
    changed(window);
    if let Some(kept) = window.try_state::<WindowPlace>() {
        kept.memory.lock().unwrap().settle();
    }
}

pub fn save(app: &tauri::AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        closing(&window);
    }
    let Some(kept) = app.try_state::<WindowPlace>() else { return };
    let Some(place) = kept.memory.lock().unwrap().place else { return };
    let written = serde_json::to_vec_pretty(&place).map_err(Into::into).and_then(|json| std::fs::write(&kept.file, json));
    if let Err(error) = written {
        diagnostic!("[window] {error}");
    }
}

/// None while the window is hidden or minimized, when it has no real place on a screen.
fn look(window: &WebviewWindow) -> Option<(Shape, Place)> {
    if !window.is_visible().ok()? || window.is_minimized().ok()? {
        return None;
    }
    let screen = Screen::from(&window.current_monitor().ok()??);
    let shape = if window.is_fullscreen().ok()? {
        Shape::Fullscreen
    } else if window.is_maximized().ok()? {
        Shape::Maximized
    } else {
        Shape::Normal
    };
    // macOS sets a size without the title bar, but the page under an overlay title bar
    // measures with it. Saving that as the size to set would grow the window every launch.
    let size = if cfg!(target_os = "macos") { window.outer_size() } else { window.inner_size() }.ok()?;
    let at = window.outer_position().ok()?;
    Some((shape, Place::new(screen, rect(at, size))))
}

fn put(window: &WebviewWindow, place: &Place) -> tauri::Result<()> {
    let main = window.primary_monitor()?;
    let screens: Vec<Screen> = main.iter().chain(&window.available_monitors()?).map(Screen::from).collect();
    let Some((screen, frame)) = place.on(&screens) else { return Ok(()) };
    let at = PhysicalPosition::new(frame.left, frame.top);
    let size = PhysicalSize::new(frame.width, frame.height);
    if cfg!(windows) {
        window.set_position(at)?;
        window.set_size(size)?;
    } else {
        // Physical values here would be read at the scale of the screen the window is on
        // now, not the one it is going to.
        let mut size = size.to_logical::<f64>(screen.scale);
        if cfg!(target_os = "macos") {
            let title_bar = window.inner_position()?.y - window.outer_position()?.y;
            size.height -= f64::from(title_bar) / window.scale_factor()?;
        }
        window.set_position(at.to_logical::<f64>(screen.scale))?;
        window.set_size(size)?;
    }
    if place.maximized {
        window.maximize()?;
    }
    Ok(())
}

fn rect(at: PhysicalPosition<i32>, size: PhysicalSize<u32>) -> Rect {
    Rect { left: at.x.into(), top: at.y.into(), width: size.width.into(), height: size.height.into() }
}

impl From<&Monitor> for Screen {
    fn from(monitor: &Monitor) -> Self {
        let work = monitor.work_area();
        Self {
            bounds: rect(*monitor.position(), *monitor.size()),
            work: rect(work.position, work.size),
            scale: monitor.scale_factor(),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn at(left: f64, top: f64, width: f64, height: f64) -> Rect {
        Rect { left, top, width, height }
    }

    /// A screen with a 50 pixel menu bar.
    fn screen(left: f64, top: f64, width: f64, height: f64, scale: f64) -> Screen {
        Screen { bounds: at(left, top, width, height), work: at(left, top + 50.0, width, height - 50.0), scale }
    }

    fn main() -> Screen {
        screen(0.0, 0.0, 4096.0, 2304.0, 2.0)
    }

    fn left() -> Screen {
        screen(-4096.0, 0.0, 4096.0, 2304.0, 2.0)
    }

    fn right() -> Screen {
        screen(4096.0, 0.0, 4096.0, 2304.0, 2.0)
    }

    #[test]
    fn a_window_goes_back_to_its_own_screen_exactly() {
        let screens = [main(), left(), right()];
        for (home, window) in [
            (main(), at(300.0, 200.0, 2880.0, 1800.0)),
            (right(), at(4400.0, 200.0, 2880.0, 1800.0)),
            (left(), at(-3290.0, 246.0, 2880.0, 1800.0)),
        ] {
            assert_eq!(Place::new(home, window).on(&screens), Some((home, window)));
        }
    }

    #[test]
    fn a_missing_screen_falls_back_to_the_main_one_with_the_window_whole() {
        let place = Place::new(left(), at(-1500.0, 1500.0, 2880.0, 1800.0));
        assert_eq!(place.on(&[main()]), Some((main(), at(1216.0, 504.0, 2880.0, 1800.0))));
        assert_eq!(place.on(&[]), None);
    }

    #[test]
    fn a_smaller_screen_shrinks_the_window_to_fit() {
        let small = screen(-2560.0, 0.0, 2560.0, 1600.0, 2.0);
        let place = Place::new(left(), at(-3290.0, 246.0, 2880.0, 1800.0));
        assert_eq!(place.on(&[small]), Some((small, small.work)));
    }

    #[test]
    fn screens_of_different_scales_keep_the_size_in_logical_units() {
        // macOS: the left screen is 1920 points wide at scale 1, beside a main one at 2.
        let plain = screen(-1920.0, 0.0, 1920.0, 1080.0, 1.0);
        let window = at(-1800.0, 100.0, 1200.0, 700.0);
        let place = Place::new(plain, window);
        assert_eq!(place.on(&[main(), plain]), Some((plain, window)));
        // Gone: as large to the eye on the main screen, so twice the pixels.
        assert_eq!(place.on(&[main()]), Some((main(), at(240.0, 200.0, 2400.0, 1400.0))));
    }

    #[test]
    fn a_screen_that_changed_its_scale_is_still_the_same_screen() {
        let place = Place::new(left(), at(-3896.0, 200.0, 2400.0, 1400.0));
        // macOS moves the physical corner with the scale, Windows leaves it.
        let mac = screen(-2048.0, 0.0, 2048.0, 1152.0, 1.0);
        assert_eq!(place.on(&[main(), mac]), Some((mac, at(-1948.0, 100.0, 1200.0, 700.0))));
        let windows = screen(-4096.0, 0.0, 4096.0, 2304.0, 1.0);
        assert_eq!(place.on(&[main(), windows]), Some((windows, at(-3996.0, 100.0, 1200.0, 700.0))));
    }

    #[test]
    fn maximizing_keeps_the_frame_from_before_and_the_screen_from_now() {
        let start = Instant::now();
        let ms = |ms| start + Duration::from_millis(ms);
        let before = Place::new(main(), at(300.0, 200.0, 2880.0, 1800.0));
        let mut memory = Memory::default();
        memory.saw(Shape::Normal, before, ms(0));
        // The steps of the animation, then the window maximized.
        memory.saw(Shape::Normal, Place::new(main(), at(150.0, 100.0, 3500.0, 2000.0)), ms(5000));
        memory.saw(Shape::Normal, Place::new(main(), at(10.0, 60.0, 4000.0, 2200.0)), ms(5016));
        memory.saw(Shape::Maximized, Place::new(main(), main().work), ms(5032));
        assert_eq!(memory.place, Some(Place { maximized: true, ..before }));

        // Carried to the left screen, where it is a plain window until maximized there. This
        // is the case that reopened on the main screen.
        let carried = Place::new(left(), at(-4096.0, 50.0, 4096.0, 2254.0));
        memory.saw(Shape::Normal, carried, ms(9000));
        memory.saw(Shape::Normal, carried, ms(9500));
        memory.saw(Shape::Maximized, Place::new(left(), left().work), ms(9900));
        let place = memory.place.unwrap();
        assert!(place.maximized);
        assert_eq!(place.on(&[main(), left()]), Some((left(), at(-3796.0, 200.0, 2880.0, 1800.0))));
    }

    #[test]
    fn full_screen_goes_back_to_what_it_covered() {
        let start = Instant::now();
        let before = Place::new(left(), at(-3290.0, 246.0, 2880.0, 1800.0));
        for maximized in [false, true] {
            let place = Place { maximized, ..before };
            let mut memory = Memory { place: Some(place), ..Default::default() };
            memory.saw(Shape::Fullscreen, Place::new(left(), left().bounds), start);
            assert_eq!(memory.place, Some(place));
        }
    }

    #[test]
    fn a_window_closed_straight_after_a_move_keeps_the_move() {
        let mut memory = Memory { place: Some(Place::new(main(), main().work)), ..Default::default() };
        let moved = Place::new(right(), at(4400.0, 200.0, 2880.0, 1800.0));
        memory.saw(Shape::Normal, moved, Instant::now());
        memory.settle();
        assert_eq!(memory.place, Some(moved));
    }
}
