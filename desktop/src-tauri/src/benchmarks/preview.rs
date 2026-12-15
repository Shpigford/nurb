use super::*;
use base64::Engine;

pub(super) async fn preview(
    client: &reqwest::Client,
    port: u16,
    project: &str,
    last: &str,
) -> Option<(String, Option<Preview>)> {
    let base = format!("http://127.0.0.1:{port}");
    let detail = client
        .get(format!("{base}/api/projects/{project}"))
        .send()
        .await
        .ok()?
        .json::<Value>()
        .await
        .ok()?;
    let build = &detail["parts"][0]["build"];
    if build["stale"] != false || build["status"] != "ok" {
        return (!last.is_empty()).then(|| (String::new(), None));
    }
    let url = build["thumbnail_url"].as_str()?;
    if last == url || !url.starts_with("/thumbnail/") {
        return None;
    }
    // The scratch engine will be gone when a saved report changes theme.
    let picture = |suffix: &'static str| {
        let request = client.get(format!("{base}{url}{suffix}"));
        async move {
            let bytes = request
                .send()
                .await
                .ok()?
                .error_for_status()
                .ok()?
                .bytes()
                .await
                .ok()?;
            Some(base64::engine::general_purpose::STANDARD.encode(bytes))
        }
    };
    let (light, dark) = tokio::join!(picture(""), picture("&theme=dark"));
    Some((
        url.into(),
        Some(Preview {
            light: light?,
            dark: dark?,
        }),
    ))
}
