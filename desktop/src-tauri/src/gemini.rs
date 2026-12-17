//! An optional Google AI Studio key for Antigravity. Keep this separate from
//! the retired Gemini CLI credential so an upgrade never switches billing.
use crate::agents::{self, AgentKind};
use std::path::Path;
use tauri::Manager;

const SERVICE: &str = "dev.nurb.desktop.antigravity";
const ACCOUNT: &str = "gemini";
const PROFILE: &str = "nurb-antigravity";
const SETTINGS: &str = r#"{"modelProvider":"gemini"}"#;
pub(crate) const KEY_ENV: &str = "GEMINI_API_KEY";

pub(crate) fn key() -> Result<Option<String>, String> {
    agents::read_secret(SERVICE, ACCOUNT)
}

// ACP does not accept the print command's --settings override. Give it its
// own profile so neither mode changes the user's terminal or OAuth settings.
fn profile(home: &Path) -> Result<(), String> {
    let dir = home.join(".gemini").join(PROFILE);
    let path = dir.join("settings.json");
    if std::fs::read_to_string(&path).is_ok_and(|s| s == SETTINGS) {
        return Ok(());
    }
    std::fs::create_dir_all(&dir)
        .and_then(|()| std::fs::write(path, SETTINGS))
        .map_err(|_| {
            "Could not save Antigravity settings. Check that your home folder is writable.".into()
        })
}

pub(crate) fn configure(kind: AgentKind, args: &mut Vec<String>) -> Result<Option<String>, String> {
    if kind != AgentKind::Antigravity {
        return Ok(None);
    }
    let Some(key) = key()? else { return Ok(None) };
    configure_args(
        args,
        &crate::env::home_dir().ok_or("Could not find your home folder.")?,
    )?;
    Ok(Some(key))
}

fn configure_args(args: &mut Vec<String>, home: &Path) -> Result<(), String> {
    if args.first().is_some_and(|arg| arg == "acp") {
        profile(home)?;
        args.extend(["--app-data-dir".into(), PROFILE.into()]);
    } else {
        args.extend(["--settings".into(), SETTINGS.into()]);
    }
    Ok(())
}

// An ACP session opens even with a bogus key. Listing one model checks it
// without sending a prompt or any project data.
async fn validate(key: &str, url: &str) -> Result<(), String> {
    if key.is_empty() || !key.bytes().all(|b| b.is_ascii_graphic()) {
        return Err("Paste a Google AI Studio API key on one line.".into());
    }
    let offline = "Could not check the key with Google. Check your connection and try again.";
    let response = reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(std::time::Duration::from_secs(15))
        .build()
        .map_err(|_| offline)?
        .get(url)
        .header("x-goog-api-key", key)
        .send()
        .await
        .map_err(|_| offline)?;
    match response.status().as_u16() {
        200 => Ok(()),
        400 | 401 | 403 => Err("Google rejected this key. Check the key and its Gemini API access in Google AI Studio.".into()),
        429 => Err("Google's request limit was reached. Try again later.".into()),
        _ => Err(offline.into()),
    }
}

#[tauri::command]
pub async fn set_gemini_key(app: tauri::AppHandle, key: Option<String>) -> Result<(), String> {
    let kind = AgentKind::Antigravity;
    let key = key.as_deref().map(str::trim);
    if let Some(key) = key {
        validate(
            key,
            "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1",
        )
        .await?;
        agents::install_if_missing(kind).await?;
        profile(&crate::env::home_dir().ok_or("Could not find your home folder.")?)?;
    }
    let _changing = app.state::<crate::turns::Turns>().let_go_of(kind.id())?;
    match key {
        Some(key) => agents::save_secret(SERVICE, ACCOUNT, key)?,
        None => agents::remove_secret(SERVICE, ACCOUNT)?,
    }
    app.state::<crate::acp::Chats>().account_changed(kind);
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn acp_uses_a_separate_profile_and_naming_only_changes_its_own_process() {
        let home = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        let original = home.join(".gemini/antigravity-cli/settings.json");
        std::fs::create_dir_all(original.parent().unwrap()).unwrap();
        std::fs::write(&original, "{}").unwrap();
        let mut args = vec!["acp".into()];
        configure_args(&mut args, &home).unwrap();
        assert_eq!(args, ["acp", "--app-data-dir", "nurb-antigravity"]);
        assert_eq!(
            std::fs::read_to_string(home.join(".gemini/nurb-antigravity/settings.json")).unwrap(),
            SETTINGS
        );
        let mut args = vec!["-p".into(), "name".into()];
        configure_args(&mut args, &home).unwrap();
        assert_eq!(args, ["-p", "name", "--settings", SETTINGS]);
        assert_eq!(std::fs::read_to_string(&original).unwrap(), "{}");
        let mut other = vec!["acp".into()];
        assert_eq!(configure(AgentKind::Codex, &mut other).unwrap(), None);
        assert_eq!(other, ["acp"]);
        assert!(configure_args(&mut other, &original).is_err());
        std::fs::remove_dir_all(home).unwrap();
    }

    #[tokio::test]
    async fn validation_sends_only_a_header_and_rejects_errors_and_redirects() {
        use tokio::io::{AsyncBufReadExt, AsyncWriteExt, BufReader};
        let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
        for invalid in ["", "two words", "one\ntwo"] {
            assert!(validate(invalid, "http://127.0.0.1")
                .await
                .unwrap_err()
                .contains("one line"));
        }
        for status in [200, 302, 400, 403, 429, 500] {
            let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
            let url = format!("http://{}/models", listener.local_addr().unwrap());
            let server = tokio::spawn(async move {
                let (mut stream, _) = listener.accept().await.unwrap();
                let mut lines = BufReader::new(&mut stream).lines();
                assert_eq!(
                    lines.next_line().await.unwrap().unwrap(),
                    "GET /models HTTP/1.1"
                );
                let mut found = false;
                while let Some(line) = lines.next_line().await.unwrap() {
                    if line.is_empty() {
                        break;
                    }
                    if line.contains("fake-key") {
                        assert_eq!(line.to_lowercase(), "x-goog-api-key: fake-key");
                        found = true;
                    }
                }
                assert!(found);
                let response = format!("HTTP/1.1 {status} Test\r\nLocation: /redirect\r\nContent-Length: 8\r\n\r\nfake-key");
                stream.write_all(response.as_bytes()).await.unwrap();
            });
            let result = validate("fake-key", &url).await;
            server.await.unwrap();
            assert_eq!(result.is_ok(), status == 200);
            assert!(!format!("{result:?}").contains("fake-key"));
        }
    }
}
