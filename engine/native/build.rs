//! Names the sources this was built from, so that what nurb keeps on disk is not taken for the work of another version.
use std::{fs, path::PathBuf};

fn main() {
    let mut files: Vec<PathBuf> = fs::read_dir("src").unwrap().map(|entry| entry.unwrap().path()).collect();
    files.extend(["Cargo.toml".into(), "Cargo.lock".into()]);
    files.sort();
    // FNV-1a. It tells versions apart and guards nothing.
    let mut hash: u128 = 0x6c62272e07bb014262b821756295c58d;
    for file in &files {
        println!("cargo::rerun-if-changed={}", file.display());
        for byte in fs::read(file).unwrap().into_iter().filter(|byte| *byte != b'\r') {
            hash = (hash ^ byte as u128).wrapping_mul(0x0000000001000000000000000000013b);
        }
    }
    println!("cargo::rerun-if-changed=src");
    println!("cargo::rustc-env=NURB_NATIVE_SOURCES={hash:032x}");
    // The same sources make the same file on Windows, so an unchanged one keeps the signature that antivirus programs know.
    if std::env::var("CARGO_CFG_TARGET_ENV").as_deref() == Ok("msvc") {
        println!("cargo::rustc-link-arg-cdylib=/Brepro");
    }
}
