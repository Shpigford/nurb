//! Focused macOS main-thread regression test for NURB-DESKTOP-P
//! (`+[NSOpenPanel openPanel]` returning `NULL`).

#[cfg(not(target_os = "macos"))]
fn main() {}

#[cfg(target_os = "macos")]
fn main() {
    use nurb_lib::dialogs::macos::{
        build_open_panel, extract_open_results, OPEN_PANEL_UNAVAILABLE,
    };
    use nurb_lib::dialogs::OpenPanelOptions;
    use objc2::ffi::{class_getClassMethod, method_setImplementation};
    use objc2::runtime::{AnyObject, Imp, Method, Sel};
    use objc2::{sel, ClassType, MainThreadMarker};
    use objc2_app_kit::{
        NSApplication, NSModalResponseAbort, NSModalResponseCancel, NSOpenPanel,
    };

    struct SwizzleGuard {
        method: *const Method,
        original: Imp,
    }

    impl SwizzleGuard {
        unsafe fn replace(cls: &objc2::runtime::AnyClass, selector: Sel, replacement: Imp) -> Self {
            let method = class_getClassMethod(cls as *const _ as *const _, selector);
            assert!(!method.is_null(), "missing class method {selector:?}");
            let original = method_setImplementation(method, replacement)
                .expect("expected non-null original IMP");
            Self { method, original }
        }
    }

    impl Drop for SwizzleGuard {
        fn drop(&mut self) {
            unsafe {
                method_setImplementation(self.method, self.original);
            }
        }
    }

    extern "C" fn return_null(_this: *mut AnyObject, _sel: Sel) -> *mut AnyObject {
        std::ptr::null_mut()
    }

    let mtm = MainThreadMarker::new().expect("macos_dialogs must run on the main thread");
    let _app = NSApplication::sharedApplication(mtm);

    // 1. Real NSOpenPanel: multi-file picker with extensions + Cancel/Abort extraction.
    let panel = build_open_panel(
        &OpenPanelOptions {
            title: Some("Attach files".into()),
            extensions: vec!["jpg".into(), "png".into()],
            multiple: true,
            directory: false,
            recursive: false,
            default_path: Some(std::env::temp_dir()),
        },
        mtm,
    )
    .expect("real NSOpenPanel should build");
    assert!(panel.allowsMultipleSelection());
    assert!(panel.canChooseFiles());
    assert!(!panel.canChooseDirectories());
    assert_eq!(panel.message().to_string(), "Attach files");
    assert_eq!(extract_open_results(&panel, NSModalResponseCancel, true).unwrap(), None);
    assert_eq!(
        extract_open_results(&panel, NSModalResponseAbort, true).unwrap_err(),
        OPEN_PANEL_UNAVAILABLE
    );

    // 2. Real NSOpenPanel: folder picker with blank extensions (must not raise NSException).
    let folder_panel = build_open_panel(
        &OpenPanelOptions {
            title: Some("Choose a folder to import".into()),
            extensions: vec!["".into()],
            multiple: false,
            directory: true,
            recursive: true,
            default_path: None,
        },
        mtm,
    )
    .expect("real folder NSOpenPanel should build");
    assert!(folder_panel.canChooseDirectories());
    assert!(!folder_panel.canChooseFiles());

    // 3. Regression (NURB-DESKTOP-P): NULL from +[NSOpenPanel openPanel] returns Err, no panic.
    {
        let imp: Imp = unsafe {
            std::mem::transmute::<extern "C" fn(*mut AnyObject, Sel) -> *mut AnyObject, Imp>(
                return_null,
            )
        };
        let _guard = unsafe { SwizzleGuard::replace(NSOpenPanel::class(), sel!(openPanel), imp) };
        let err = build_open_panel(
            &OpenPanelOptions {
                title: Some("Attach files".into()),
                multiple: true,
                ..Default::default()
            },
            mtm,
        )
        .expect_err("NULL from +[NSOpenPanel openPanel] must return Err, not panic");
        assert_eq!(err, OPEN_PANEL_UNAVAILABLE);
    }

    // 4. Restored +[NSOpenPanel openPanel] works again.
    let restored = build_open_panel(&OpenPanelOptions::default(), mtm)
        .expect("restored +[NSOpenPanel openPanel] should build");
    assert!(restored.canChooseFiles());

    println!("macos_dialogs: all 4 checks passed");
}
