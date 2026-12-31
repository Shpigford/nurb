//! Where files go that somebody saves.

use std::path::{Path, PathBuf};
use tauri::{AppHandle, Manager, Runtime};

/// The person's Downloads folder, there from now on. A Linux without a full desktop often names none, and then it is the usual one in their home.
pub fn folder<R: Runtime>(app: &impl Manager<R>) -> Result<PathBuf, String> {
    let named = app.path().download_dir().ok();
    let folder = named.or_else(|| usual(&app.path().home_dir().ok()?)).ok_or("nurb can't find your Downloads folder.")?;
    std::fs::create_dir_all(&folder).map_err(|error| format!("nurb can't open your Downloads folder: {error}"))?;
    Ok(folder)
}

fn usual(home: &Path) -> Option<PathBuf> {
    home.is_absolute().then(|| home.join("Downloads"))
}

/// The same for the page, which may write there from then on.
#[tauri::command]
pub fn downloads_folder(app: AppHandle) -> Result<PathBuf, String> {
    use tauri_plugin_fs::FsExt;
    let folder = folder(&app)?;
    app.fs_scope().allow_directory(&folder, true).map_err(|error| error.to_string())?;
    Ok(folder)
}

#[cfg(test)]
mod tests {
    #[test]
    fn without_a_named_folder_it_is_the_one_in_the_home() {
        let home = std::env::temp_dir();
        assert_eq!(super::usual(&home), Some(home.join("Downloads")));
        assert_eq!(super::usual(std::path::Path::new("")), None);
    }
}
