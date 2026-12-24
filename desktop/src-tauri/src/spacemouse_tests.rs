//! No device was at hand, so these reports are made up in the layouts the models are known to use.
//! Translation in report 1 and turns in report 2, 16 bits an axis, -350 to 350: the descriptor of a
//! real SpaceMouse Compact, kept in NVIDIA's IsaacCapture (test_device_discovery.cpp). All six in
//! report 1, and buttons by number in report 0x1c: Blender's GHOST_SystemWin32.cc. Which model uses
//! which: PySpaceMouse's devices.toml.

use super::*;

fn report(id: u8, words: &[i16]) -> Vec<u8> {
    std::iter::once(id).chain(words.iter().flat_map(|w| w.to_le_bytes())).collect()
}

fn padded(mut report: Vec<u8>, to: usize) -> Vec<u8> {
    report.resize(to, 0);
    report
}

fn after(reports: &[Vec<u8>]) -> Cap {
    let now = Instant::now();
    let mut all = Reports::new(now);
    for one in reports {
        all.read(one, now);
    }
    all.cap()
}

#[test]
fn a_model_with_two_reports_moves_and_turns() {
    // SpaceNavigator, SpaceMouse Compact, SpaceMouse Pro.
    let cap = after(&[report(1, &[350, 0, -350]), report(2, &[0, 0, 350])]);
    assert_eq!(cap.axes, [1.0, 0.0, -1.0, 0.0, 0.0, 1.0]);
}

#[test]
fn a_model_with_one_report_says_all_six() {
    // SpaceMouse Wireless, Pro Wireless, Enterprise and the Universal Receiver.
    let cap = after(&[report(1, &[0, 350, 0, -350, 0, 350])]);
    assert_eq!(cap.axes, [0.0, 1.0, 0.0, -1.0, 0.0, 1.0]);
}

#[test]
fn padding_on_windows_does_not_stop_a_turn() {
    // A SpaceMouse Pro there reads as long as its longest report. The zeros after a push are not turns.
    let turn = padded(report(2, &[0, 0, 350]), 13);
    let push = padded(report(1, &[350, 0, 0]), 13);
    let cap = after(&[push.clone(), turn, push]);
    assert_eq!(cap.axes, [1.0, 0.0, 0.0, 0.0, 0.0, 1.0]);
}

#[test]
fn buttons_come_as_bits_or_as_numbers() {
    assert_eq!(after(&[vec![3, 0b01, 0]]).buttons, 0b01);
    assert_eq!(after(&[vec![3, 0b10, 0, 0, 0]]).buttons, 0b10);
    assert_eq!(after(&[vec![3, 0b10, 0], vec![3, 0, 0]]).buttons, 0);
    // The newest say which are down, 1 for Menu and 2 for Fit.
    assert_eq!(after(&[report(0x1c, &[2, 0, 0])]).buttons, 0b10);
    assert_eq!(after(&[report(0x1c, &[2, 0, 0]), report(0x1c, &[0, 0, 0])]).buttons, 0);
}

#[test]
fn a_drifting_cap_is_at_rest_and_a_light_touch_is_not() {
    let drift = after(&[report(1, &[14, -11, 8, -17, 3, 17])]);
    assert_eq!(drift.axes, [0.0; 6]);
    let touch = after(&[report(1, &[30, 0, 0])]).axes[0];
    assert!(touch > 0.0 && touch < 0.05, "{touch}");
}

#[test]
fn a_reading_past_the_end_is_all_the_way() {
    assert_eq!(after(&[report(1, &[420, -420, 0])]).axes[..2], [1.0, -1.0]);
}

#[test]
fn nonsense_moves_nothing() {
    let now = Instant::now();
    let mut reports = Reports::new(now);
    for words in [[i16::MAX, 0, 0], [i16::MIN, 0, 0], [0, 0, 701]] {
        assert_eq!(reports.read(&report(1, &words), now), Said::Nonsense);
        assert_eq!(reports.read(&report(2, &words), now), Said::Nonsense);
    }
    assert_eq!(reports.cap(), Cap::default());
    // Every first byte, at every length a device can send.
    for id in 0..=255u8 {
        for n in 0..=64 {
            let mut any = vec![0xa7; n];
            any.insert(0, id);
            reports.read(&any, now);
            assert!(reports.cap().axes.iter().all(|way| way.abs() <= 1.0));
        }
    }
}

#[test]
fn a_cap_stuck_off_its_middle_stops_moving_the_view_and_still_works() {
    let start = Instant::now();
    let at = |ms: u64| start + Duration::from_millis(ms);
    let mut reports = Reports::new(start);
    // Stuck, and trembling a little, as a worn one does.
    for i in 0..700u64 {
        reports.read(&report(1, &[60 + (i % 2) as i16, 0, 0]), at(i * 8));
    }
    assert_eq!(reports.cap().axes, [0.0; 6]);
    reports.read(&report(1, &[260, 0, 0]), at(6000));
    assert!(reports.cap().axes[0] > 0.4);
    // Back in its true middle, it is read as before.
    reports.read(&report(1, &[0, 0, 0]), at(6100));
    assert_eq!(reports.cap().axes, [0.0; 6]);
    reports.read(&report(1, &[350, 0, 0]), at(6200));
    assert_eq!(reports.cap().axes[0], 1.0);
}

#[test]
fn a_hand_that_holds_on_keeps_turning_the_part() {
    let start = Instant::now();
    let mut reports = Reports::new(start);
    for i in 0..2500u64 {
        // All the way around, for twenty seconds: the push is at its end and the others tremble.
        reports.read(&report(1, &[0, 0, 0, (i % 9) as i16, 0, 350]), start + Duration::from_millis(i * 8));
        assert_eq!(reports.cap().axes[5], 1.0);
    }
}

#[test]
fn what_is_not_about_the_cap_changes_nothing() {
    let now = Instant::now();
    let mut reports = Reports::new(now);
    // The battery, a report cut short, an empty one.
    for other in [&[0x17, 0x50, 0][..], &[1, 5], &[2], &[]] {
        assert_eq!(reports.read(other, now), Said::Other, "{other:?}");
    }
    assert_eq!(reports.cap(), Cap::default());
}

#[test]
fn only_the_app_in_front_hears_it_and_rest_is_told_once() {
    let mouse = SpaceMouse::default();
    let start = Instant::now();
    let at = |ms: u64| start + Duration::from_millis(ms);
    let pushed = after(&[report(1, &[350, 0, 0])]);
    assert_eq!(mouse.heard(pushed, at(0)), None, "behind another window");
    mouse.front.store(true, Ordering::Relaxed);
    assert_eq!(mouse.heard(pushed, at(10)), Some(pushed));
    assert_eq!(mouse.heard(pushed, at(20)), Some(pushed), "still held");
    assert_eq!(mouse.heard(Cap::default(), at(21)), Some(Cap::default()), "let go");
    assert_eq!(mouse.heard(Cap::default(), at(40)), None, "at rest");
    // Another window comes to the front with the cap still held.
    mouse.heard(pushed, at(50));
    mouse.front.store(false, Ordering::Relaxed);
    assert_eq!(mouse.heard(pushed, at(60)), Some(Cap::default()));
    assert_eq!(mouse.heard(pushed, at(70)), None);
}

#[test]
fn turned_off_it_moves_nothing() {
    let mouse = SpaceMouse::default();
    mouse.front.store(true, Ordering::Relaxed);
    let pushed = after(&[report(1, &[350, 0, 0])]);
    let start = Instant::now();
    assert_eq!(mouse.heard(pushed, start), Some(pushed));
    mouse.off.store(true, Ordering::Relaxed);
    assert_eq!(mouse.heard(pushed, start + Duration::from_millis(1)), Some(Cap::default()));
    assert_eq!(mouse.heard(pushed, start + Duration::from_millis(50)), None);
}

#[test]
fn a_flood_of_reports_reaches_the_page_as_a_trickle() {
    let mouse = SpaceMouse::default();
    mouse.front.store(true, Ordering::Relaxed);
    let start = Instant::now();
    // Ten thousand in a second, each a little different.
    let told = (0..10_000u64)
        .filter(|i| mouse.heard(after(&[report(1, &[200 + (i % 50) as i16, 0, 0])]), start + Duration::from_micros(i * 100)).is_some())
        .count();
    assert!((100..150).contains(&told), "{told}");
}
