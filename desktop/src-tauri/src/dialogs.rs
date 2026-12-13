//! macOS `NSOpenPanel` wrapper.
//!
//! `tauri-plugin-dialog` routes file pickers through `rfd`, which calls
//! `objc2-app-kit`'s non-optional `+[NSOpenPanel openPanel]` and panics when
//! AppKit returns `nil` (NURB-DESKTOP-P). This module owns only the macOS open
//! panel path so a `nil` panel returns a recoverable error instead of aborting.

use std::path::PathBuf;

use serde::{Deserialize, Serialize};
use tauri::{AppHandle, Runtime, Window};

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct OpenPanelOptions {
    pub title: Option<String>,
    #[serde(default)]
    pub extensions: Vec<String>,
    #[serde(default)]
    pub multiple: bool,
    #[serde(default)]
    pub directory: bool,
    #[serde(default)]
    pub recursive: bool,
    pub default_path: Option<PathBuf>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
#[serde(untagged)]
pub enum OpenPanelResponse {
    Multiple(Option<Vec<String>>),
    Single(Option<String>),
}

#[tauri::command]
pub async fn open_macos_panel<R: Runtime>(
    app: AppHandle<R>,
    window: Window<R>,
    options: OpenPanelOptions,
) -> Result<OpenPanelResponse, String> {
    #[cfg(target_os = "macos")]
    {
        use tauri::Manager;
        use tauri_plugin_fs::FsExt;

        let picked = macos::open(&app, &window, &options).await?;
        if let Some(paths) = &picked {
            let tauri_scope = window.state::<tauri::scope::Scopes>();
            for path in paths {
                if options.directory {
                    if let Some(fs_scope) = window.try_fs_scope() {
                        fs_scope.allow_directory(path, options.recursive).map_err(|e| e.to_string())?;
                    }
                    tauri_scope.allow_directory(path, true).map_err(|e| e.to_string())?;
                } else {
                    if let Some(fs_scope) = window.try_fs_scope() {
                        fs_scope.allow_file(path).map_err(|e| e.to_string())?;
                    }
                    tauri_scope.allow_file(path).map_err(|e| e.to_string())?;
                }
            }
        }
        if options.multiple {
            Ok(OpenPanelResponse::Multiple(picked.map(|paths| {
                paths.into_iter().map(|p| p.to_string_lossy().into_owned()).collect()
            })))
        } else {
            Ok(OpenPanelResponse::Single(
                picked.and_then(|mut paths| {
                    paths.drain(..).next().map(|p| p.to_string_lossy().into_owned())
                }),
            ))
        }
    }
    #[cfg(not(target_os = "macos"))]
    {
        let _ = (app, window, options);
        Err("macOS open panel is only available on macOS.".into())
    }
}

#[cfg(target_os = "macos")]
pub mod macos {
    use std::io::Write;
    use std::path::PathBuf;
    use std::sync::{Arc, Mutex};

    use block2::RcBlock;
    use objc2::rc::{autoreleasepool, Retained};
    use objc2::{msg_send, ClassType, MainThreadMarker};
    use objc2_app_kit::{
        NSModalResponse, NSModalResponseAbort, NSModalResponseOK, NSOpenPanel, NSWindow,
    };
    use objc2_foundation::{NSArray, NSString, NSURL};
    use tauri::{AppHandle, Runtime, Window};

    use super::OpenPanelOptions;

    pub const OPEN_PANEL_UNAVAILABLE: &str =
        "macOS could not open the file picker. Try restarting nurb.";

    fn new_open_panel(_mtm: MainThreadMarker) -> Option<Retained<NSOpenPanel>> {
        // Call `msg_send!` with an `Option` return type: AppKit can return nil
        // when the open/save panel XPC service fails, whereas `NSOpenPanel::openPanel`
        // assumes nonnull and panics.
        unsafe { msg_send![NSOpenPanel::class(), openPanel] }
    }

    pub fn build_open_panel(
        options: &OpenPanelOptions,
        mtm: MainThreadMarker,
    ) -> Result<Retained<NSOpenPanel>, String> {
        let Some(panel) = new_open_panel(mtm) else {
            let _ = writeln!(std::io::stderr(), "[dialogs] +[NSOpenPanel openPanel] returned nil");
            return Err(OPEN_PANEL_UNAVAILABLE.into());
        };

        if let Some(title) = &options.title {
            panel.setMessage(Some(&NSString::from_str(title)));
        }
        if let Some(dir) = options.default_path.as_deref().filter(|p| p.is_dir()) {
            if let Some(dir) = dir.to_str() {
                let url = NSURL::fileURLWithPath_isDirectory(&NSString::from_str(dir), true);
                panel.setDirectoryURL(Some(&url));
            }
        }
        let exts: Vec<Retained<NSString>> = options
            .extensions
            .iter()
            .map(|e| e.trim().trim_start_matches('.'))
            .filter(|e| !e.is_empty())
            .map(NSString::from_str)
            .collect();
        if !exts.is_empty() {
            let array = NSArray::from_retained_slice(&exts);
            #[allow(deprecated)]
            panel.setAllowedFileTypes(Some(&array));
        }
        panel.setCanCreateDirectories(true);
        panel.setCanChooseDirectories(options.directory);
        panel.setCanChooseFiles(!options.directory);
        panel.setAllowsMultipleSelection(options.multiple);

        Ok(panel)
    }

    pub fn extract_open_results(
        panel: &NSOpenPanel,
        response: NSModalResponse,
        multiple: bool,
    ) -> Result<Option<Vec<PathBuf>>, String> {
        if response == NSModalResponseAbort {
            let _ = writeln!(
                std::io::stderr(),
                "[dialogs] NSOpenPanel finished with NSModalResponseAbort"
            );
            return Err(OPEN_PANEL_UNAVAILABLE.into());
        }
        if response != NSModalResponseOK {
            return Ok(None);
        }
        if multiple {
            let paths: Vec<PathBuf> = panel
                .URLs()
                .iter()
                .filter_map(|url| url.path().map(|p| PathBuf::from(p.to_string())))
                .collect();
            Ok((!paths.is_empty()).then_some(paths))
        } else {
            Ok(panel
                .URL()
                .and_then(|url| url.path().map(|p| vec![PathBuf::from(p.to_string())])))
        }
    }

    pub async fn open<R: Runtime>(
        app: &AppHandle<R>,
        window: &Window<R>,
        options: &OpenPanelOptions,
    ) -> Result<Option<Vec<PathBuf>>, String> {
        let (tx, rx) = tokio::sync::oneshot::channel();
        let tx = Arc::new(Mutex::new(Some(tx)));
        let options = options.clone();
        let window = window.clone();

        let dispatch_tx = tx.clone();
        app.run_on_main_thread(move || {
            autoreleasepool(|_| {
                let panel = MainThreadMarker::new()
                    .ok_or_else(|| OPEN_PANEL_UNAVAILABLE.to_string())
                    .and_then(|mtm| build_open_panel(&options, mtm));
                let panel = match panel {
                    Ok(panel) => panel,
                    Err(err) => {
                        if let Some(tx) = dispatch_tx.lock().unwrap().take() {
                            let _ = tx.send(Err(err));
                        }
                        return;
                    }
                };

                let multiple = options.multiple;
                let panel_for_cb = panel.clone();
                let completion = RcBlock::new(move |response: NSModalResponse| {
                    let result = extract_open_results(&panel_for_cb, response, multiple);
                    if let Some(tx) = dispatch_tx.lock().unwrap().take() {
                        let _ = tx.send(result);
                    }
                });

                let parent = window
                    .ns_window()
                    .ok()
                    .filter(|ptr| !ptr.is_null())
                    .map(|ptr| unsafe { &*(ptr as *const NSWindow) })
                    .filter(|win| win.isVisible() && win.attachedSheet().is_none());
                if let Some(parent) = parent {
                    panel.beginSheetModalForWindow_completionHandler(parent, &completion);
                } else {
                    panel.beginWithCompletionHandler(&completion);
                }
            });
        })
        .map_err(|_| OPEN_PANEL_UNAVAILABLE.to_string())?;

        rx.await.map_err(|_| OPEN_PANEL_UNAVAILABLE.to_string())?
    }
}
