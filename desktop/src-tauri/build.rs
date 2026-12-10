use std::path::PathBuf;
use std::process::Command;

fn main() {
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("macos") {
        speech();
    }
    tauri_build::build()
}

fn xcrun(args: &[&str]) -> String {
    let out = Command::new("xcrun").args(args).output().expect("xcrun runs");
    assert!(out.status.success(), "xcrun {args:?}: {}", String::from_utf8_lossy(&out.stderr));
    String::from_utf8(out.stdout).unwrap().trim().to_string()
}

// speech/Dictation.swift becomes a static library linked into the app. It targets
// macOS 12, the first with Swift concurrency in the OS; the app runs from 11, so the
// concurrency runtime is linked weak and the code only runs behind its macOS 26 check.
fn speech() {
    let src = "speech/Dictation.swift";
    println!("cargo:rerun-if-changed={src}");
    let out = PathBuf::from(std::env::var("OUT_DIR").unwrap());
    let arch = match std::env::var("CARGO_CFG_TARGET_ARCH").unwrap().as_str() {
        "aarch64" => "arm64".to_string(),
        other => other.to_string(),
    };
    let lib = out.join("libnurb_speech.a");
    let target = format!("{arch}-apple-macos12");
    xcrun(&[
        "swiftc", "-emit-library", "-static", "-parse-as-library", "-O", "-swift-version", "5",
        "-module-name", "NurbSpeech", "-target", &target, "-o", lib.to_str().unwrap(), src,
    ]);
    let sdk = xcrun(&["--sdk", "macosx", "--show-sdk-path"]);
    let swiftc = PathBuf::from(xcrun(&["--find", "swiftc"]));
    let toolchain = swiftc.parent().unwrap().parent().unwrap().join("lib/swift/macosx");
    println!("cargo:rustc-link-search=native={}", out.display());
    println!("cargo:rustc-link-lib=static=nurb_speech");
    println!("cargo:rustc-link-search=native={sdk}/usr/lib/swift");
    println!("cargo:rustc-link-search=native={}", toolchain.display());
    println!("cargo:rustc-link-arg=-Wl,-rpath,/usr/lib/swift");
    println!("cargo:rustc-link-arg=-Wl,-weak-lswift_Concurrency");
}
