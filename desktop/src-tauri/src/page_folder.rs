//! Debug builds only: the page from a folder, NURB_PAGE, instead of the one inside the program, so a change to it needs
//! no Rust build. Its address, its rules for scripts and connections and what it may ask of the app stay as in a release.

use std::borrow::Cow;
use std::path::{Path, PathBuf};

use tauri::utils::assets::{AssetKey, AssetsIter, CspHash};
use tauri::{Assets, Runtime};

struct Folder<R: Runtime> {
    at: PathBuf,
    inside: Box<dyn Assets<R>>,
}

fn read(folder: &Path, key: &str) -> Option<Vec<u8>> {
    let file = folder.join(key.trim_start_matches('/')).canonicalize().ok()?;
    file.starts_with(folder.canonicalize().ok()?).then(|| std::fs::read(file).ok())?
}

impl<R: Runtime> Assets<R> for Folder<R> {
    fn get(&self, key: &AssetKey) -> Option<Cow<'_, [u8]>> {
        read(&self.at, key.as_ref()).map(Cow::Owned).or_else(|| self.inside.get(key))
    }

    fn iter(&self) -> Box<AssetsIter<'_>> {
        self.inside.iter()
    }

    fn csp_hashes(&self, page: &AssetKey) -> Box<dyn Iterator<Item = CspHash<'_>> + '_> {
        self.inside.csp_hashes(page)
    }
}

pub fn serve<R: Runtime>(context: &mut tauri::Context<R>) {
    let Some(at) = std::env::var_os("NURB_PAGE").map(PathBuf::from).filter(|at| at.join("index.html").is_file()) else { return };
    struct Nothing;
    impl<R: Runtime> Assets<R> for Nothing {
        fn get(&self, _: &AssetKey) -> Option<Cow<'_, [u8]>> {
            None
        }
        fn iter(&self) -> Box<AssetsIter<'_>> {
            Box::new(std::iter::empty())
        }
        fn csp_hashes(&self, _: &AssetKey) -> Box<dyn Iterator<Item = CspHash<'_>> + '_> {
            Box::new(std::iter::empty())
        }
    }
    let inside = context.set_assets(Box::new(Nothing));
    context.set_assets(Box::new(Folder { at, inside }));
}

#[cfg(test)]
mod tests {
    #[test]
    fn only_files_of_the_page_are_given_out() {
        let dir = std::env::temp_dir().join(format!("nurb-page-{}", std::process::id()));
        let page = dir.join("page");
        std::fs::create_dir_all(page.join("assets")).unwrap();
        std::fs::write(page.join("assets/a.js"), "a").unwrap();
        std::fs::write(dir.join("secret"), "s").unwrap();
        assert_eq!(super::read(&page, "/assets/a.js"), Some(b"a".to_vec()));
        assert_eq!(super::read(&page, "/../secret"), None);
        assert_eq!(super::read(&page, "/missing.js"), None);
        std::fs::remove_dir_all(dir).unwrap();
    }
}
