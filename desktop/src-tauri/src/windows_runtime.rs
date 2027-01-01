//! Release builds pin the archive inside the signed executable. Local builds
//! without a published archive keep the checkout's uv provisioning path.
use super::*;
use std::fs;

pub(super) const SHA: Option<&str> = option_env!("NURB_WINDOWS_RUNTIME_SHA256");

// release.sh tags prereleases with the wheel's Python version, not Tauri's semver.
pub(super) fn release_url(wheel: &std::path::Path) -> Result<String, String> {
    let version = wheel
        .file_name()
        .and_then(|name| name.to_str())
        .and_then(wheel_version)
        .ok_or("The bundled CAD engine version is missing.")?;
    Ok(format!("https://github.com/Shpigford/nurb/releases/download/v{version}/nurb-windows-x64-runtime.zip"))
}

pub(super) fn install(
    provisioner: &Provisioner,
    paths: &Paths,
    stamp: &mut Stamp,
    channel: &Channel<ProvisionEvent>,
    url: &str,
    sha: &str,
) -> Result<(), String> {
    stage(channel, "deps");
    let archive = paths.data().join("runtime.zip");
    let mut download = crate::process::command(system_tool("curl"));
    download
        .args(["-fsSL", "--retry", "3", "-o"])
        .arg(&archive)
        .arg(url);
    let result = run_step(
        provisioner,
        channel,
        download,
        "the CAD engine download",
        Some("Downloading the CAD engine"),
    )
    .and_then(|_| unpack(provisioner, paths, stamp, channel, &archive, sha));
    let _ = fs::remove_file(archive);
    result
}

fn unpack(
    provisioner: &Provisioner,
    paths: &Paths,
    stamp: &mut Stamp,
    channel: &Channel<ProvisionEvent>,
    archive: &std::path::Path,
    sha: &str,
) -> Result<(), String> {
    let mut file = fs::File::open(archive).map_err(|e| e.to_string())?;
    let mut hash = Sha256::new();
    std::io::copy(&mut file, &mut hash).map_err(|e| e.to_string())?;
    if format!("{:x}", hash.finalize()) != sha {
        return Err("The CAD engine download did not match its checksum. Try again.".into());
    }

    // Not again until this one is whole: a cut-short unpack must not pass for the last one.
    stamp.unpacked.clear();
    clear_env(paths, stamp)?;
    fs::create_dir_all(paths.venv()).map_err(|e| e.to_string())?;
    let mut extract = crate::process::command(system_tool("tar"));
    extract.arg("-xf").arg(archive).arg("-C").arg(paths.venv());
    run_step(
        provisioner,
        channel,
        extract,
        "the CAD engine unpack",
        Some("Unpacking the CAD engine"),
    )?;
    stamp.unpacked = sha.to_owned();
    stamp.unpacked_at = unix_now();
    write_stamp(paths, stamp)?;
    warmup(provisioner, paths, channel)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn tag_matches_python_release() {
        let wheel = PathBuf::from("nurb-1.0.0a1-py3-none-any.whl");
        assert!(release_url(&wheel)
            .unwrap()
            .ends_with("/v1.0.0a1/nurb-windows-x64-runtime.zip"));
    }

    #[test]
    fn corrupt_download_preserves_existing_install() {
        let paths = Paths::new(std::env::temp_dir().join(uuid::Uuid::new_v4().to_string()));
        fs::create_dir_all(paths.venv()).unwrap();
        let archive = paths.data().join("bad.zip");
        fs::write(&archive, "truncated").unwrap();
        let mut stamp = Stamp::default();
        stamp.lock = "previous".into();
        let error = unpack(
            &Provisioner::new(),
            &paths,
            &mut stamp,
            &Channel::new(|_| Ok(())),
            &archive,
            "wrong",
        )
        .unwrap_err();
        assert!(error.contains("checksum"));
        assert_eq!(stamp.lock, "previous");
        assert!(paths.venv().exists());
        fs::remove_dir_all(paths.data()).unwrap();
    }

    #[test]
    fn a_failed_unpack_does_not_pass_for_the_one_before() {
        let paths = Paths::new(std::env::temp_dir().join(uuid::Uuid::new_v4().to_string()));
        fs::create_dir_all(paths.venv()).unwrap();
        let archive = paths.data().join("broken.zip");
        fs::write(&archive, "not a zip").unwrap();
        let sha = format!("{:x}", Sha256::digest(b"not a zip"));
        let mut stamp = Stamp { unpacked: sha.clone(), unpacked_at: unix_now(), ..Stamp::default() };
        assert!(recently_unpacked(&stamp, &sha, unix_now()));
        unpack(&Provisioner::new(), &paths, &mut stamp, &Channel::new(|_| Ok(())), &archive, &sha).unwrap_err();
        assert!(!recently_unpacked(&read_stamp(&paths), &sha, unix_now()));
        fs::remove_dir_all(paths.data()).unwrap();
    }

    #[test]
    #[ignore = "requires the staged Windows runtime"]
    fn install_staged_runtime() {
        let paths = Paths::new(
            std::env::temp_dir().join(format!("nurb runtime ü {}", uuid::Uuid::new_v4())),
        );
        fs::create_dir_all(paths.venv()).unwrap();
        let archive = PathBuf::from(std::env::var_os("NURB_TEST_ARCHIVE").unwrap());
        // A release has it compiled in. A pull request compiles while the archive is still being packed.
        let sha = std::env::var("NURB_TEST_SHA256").unwrap_or_else(|_| SHA.unwrap().to_owned());
        let mut stamp = Stamp::default();
        install(
            &Provisioner::new(),
            &paths,
            &mut stamp,
            &Channel::new(|_| Ok(())),
            tauri::Url::from_file_path(&archive).unwrap().as_str(),
            &sha,
        )
        .unwrap();
        assert!(!paths.data().join("runtime.zip").exists());
        assert!(recently_unpacked(&read_stamp(&paths), &sha, unix_now()));
        assert!(venv_runs(
            &paths,
            "import nurb, build123d as b; assert abs(b.Box(2,3,4).volume - 24) < 1e-6"
        ));
        fs::remove_dir_all(paths.data()).unwrap();
    }
}
