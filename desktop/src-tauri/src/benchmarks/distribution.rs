// The public keys of the final executables are published with each release.
// This proves possession of the distributed bytes, not the integrity of the
// computer running them. No release-signing credential goes into the app.
use aws_lc_rs::signature::{Ed25519KeyPair, KeyPair};
use base64::{engine::general_purpose::URL_SAFE_NO_PAD as BASE64, Engine};
use sha2::{Digest, Sha256};
use std::{
    fs::File,
    io,
    sync::OnceLock,
    time::{SystemTime, UNIX_EPOCH},
};

fn official(debug: bool, distribution: Option<&str>) -> bool {
    !debug && distribution == Some("1")
}

pub(super) fn local_port() -> Option<u16> {
    if official(cfg!(debug_assertions), option_env!("NURB_DISTRIBUTION")) {
        return None;
    }
    Some(
        std::env::var("NURB_BENCHMARK_PORT")
            .ok()
            .and_then(|p| p.parse::<u16>().ok())
            .unwrap_or(8788),
    )
}

fn origin() -> String {
    local_port().map_or_else(
        || "https://nurb.app".into(),
        |p| format!("http://127.0.0.1:{p}"),
    )
}

#[tauri::command]
pub(crate) fn benchmark_board() -> String {
    format!("{}/benchmarks", origin())
}

pub(super) fn endpoint() -> String {
    format!("{}/api/benchmarks", origin())
}

pub(super) fn client() -> reqwest::ClientBuilder {
    let builder = reqwest::Client::builder().redirect(reqwest::redirect::Policy::none());
    if local_port().is_some() {
        builder.no_proxy()
    } else {
        builder
    }
}

fn identity(mut binary: impl io::Read) -> Result<Ed25519KeyPair, String> {
    let mut hash = Sha256::new();
    hash.update(b"nurb benchmark executable v1\n");
    io::copy(&mut binary, &mut hash).map_err(|e| e.to_string())?;
    Ed25519KeyPair::from_seed_unchecked(&hash.finalize()).map_err(|e| e.to_string())
}

async fn signing_key() -> Result<&'static Ed25519KeyPair, String> {
    static PAIR: OnceLock<Ed25519KeyPair> = OnceLock::new();
    if let Some(pair) = PAIR.get() {
        return Ok(pair);
    }
    tauri::async_runtime::spawn_blocking(|| {
        let binary = std::env::current_exe()
            .and_then(File::open)
            .map_err(|e| e.to_string())?;
        let pair = identity(binary)?;
        Ok(PAIR.get_or_init(|| pair))
    })
    .await
    .map_err(|e| e.to_string())?
}

fn sign(key: &Ed25519KeyPair, context: &str, body: &str) -> String {
    let message = format!("nurb benchmark v1\n{context}\n{body}");
    BASE64.encode(key.sign(message.as_bytes()).as_ref())
}

pub(super) async fn admission(
    request: reqwest::RequestBuilder,
    version: &str,
    body: String,
) -> Result<reqwest::RequestBuilder, String> {
    let mut request = request.header("Content-Type", "application/json");
    if local_port().is_none() {
        let key = signing_key().await?;
        let time = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();
        request = request
            .header("X-Nurb-Version", version)
            .header("X-Nurb-Key", BASE64.encode(key.public_key().as_ref()))
            .header("X-Nurb-Time", time.to_string())
            .header(
                "X-Nurb-Proof",
                sign(key, &format!("start\n{version}\n{time}"), &body),
            );
    }
    Ok(request.body(body))
}

pub(super) async fn result(token: &str, body: &str) -> Result<String, String> {
    Ok(sign(
        signing_key().await?,
        &format!("score\nBearer {token}"),
        body,
    ))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_distribution_builds_route_to_production() {
        assert!(!official(true, Some("1")));
        assert!(!official(false, None));
        assert!(!official(false, Some("0")));
        assert!(official(false, Some("1")));
        assert!(benchmark_board().starts_with("http://127.0.0.1:"));
    }

    #[test]
    fn packaged_file_and_desktop_agree_on_the_verification_key() {
        let key = identity(&b"test executable"[..]).unwrap();
        assert_eq!(
            BASE64.encode(key.public_key().as_ref()),
            "nE40iDgXgonHxSxwPSgLxk5YGonwz-Bm-TYFWdGyhrA"
        );
        assert_eq!(sign(&key, "score\nBearer fixture", "{}"), "QVmx6NbSdzaN3N4_gt_GehEH7VN9kW6unc0Q9vlqkX-vtUtCqy9u4_tmW1471OAgmdznoNbBpyaCDtxfHTTPDw");
    }
}
