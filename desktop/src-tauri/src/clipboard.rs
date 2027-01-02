//! Pictures on the clipboard. Words go there through the plugin, which would take a picture as a list of numbers, one for each byte of each dot.

use tauri::{image::Image, ipc::{InvokeBody, Request}, AppHandle};
use tauri_plugin_clipboard_manager::ClipboardExt;

#[tauri::command]
pub async fn copy_picture(app: AppHandle, request: Request<'_>) -> Result<(), String> {
    let InvokeBody::Raw(png) = request.body() else {
        return Err("expected the bytes of a picture".into());
    };
    app.clipboard().write_image(&read(png)?).map_err(|error| error.to_string())
}

fn read(png: &[u8]) -> Result<Image<'static>, String> {
    Image::from_bytes(png).map_err(|error| error.to_string())
}

#[cfg(test)]
mod tests {
    #[test]
    fn a_picture_keeps_its_size_and_its_see_through_dots() {
        // Two dots beside each other: orange, and nothing.
        let png = include_bytes!("../tests/fixtures/two-dots.png");
        let picture = super::read(png).unwrap();
        assert_eq!((picture.width(), picture.height()), (2, 1));
        assert_eq!(picture.rgba(), [255, 82, 48, 255, 0, 0, 0, 0]);
        assert!(super::read(b"no picture").is_err());
    }
}
