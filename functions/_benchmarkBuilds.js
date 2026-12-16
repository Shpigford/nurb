// GitHub is the authority for published builds. The client can select a
// version, never a repository, URL, or extra source of trusted keys.
const keyPattern = /^[A-Za-z0-9_-]{43}$/;
const versionPattern = /^(\d{1,4}\.\d{1,4}\.\d{1,4})(?:-(alpha|beta|rc)\.(\d{1,4}))?$/;

export function localBoard(request, env) {
  return env.NURB_LOCAL_BENCHMARKS === "1" && new URL(request.url).hostname === "127.0.0.1";
}

function bytes(value) {
  return Uint8Array.from(atob(value.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
}

async function verify(request, key, context, body) {
  const signature = request.headers.get("X-Nurb-Proof") ?? "";
  if (!keyPattern.test(key) || !/^[A-Za-z0-9_-]{86}$/.test(signature)) return false;
  try {
    const pub = await crypto.subtle.importKey("raw", bytes(key), "Ed25519", false, ["verify"]);
    const message = new TextEncoder().encode("nurb benchmark v1\n" + context + "\n" + body);
    return await crypto.subtle.verify("Ed25519", pub, bytes(signature), message);
  } catch {
    return false;
  }
}

export async function proof(request, body) {
  const version = request.headers.get("X-Nurb-Version") ?? "";
  const key = request.headers.get("X-Nurb-Key") ?? "";
  const time = request.headers.get("X-Nurb-Time") ?? "";
  if (!versionPattern.test(version) || !/^\d{10}$/.test(time) || Math.abs(Date.now() / 1000 - Number(time)) > 300) return null;
  if (!await verify(request, key, "start\n" + version + "\n" + time, body)) return null;
  return { version, key };
}

export async function published(request, { version, key }) {
  const [, number, stage, suffix] = version.match(versionPattern);
  const tag = number + (stage ? { alpha: "a", beta: "b", rc: "rc" }[stage] + suffix : "");
  const url = "https://github.com/Shpigford/nurb/releases/download/v" + tag + "/benchmark-keys.json";
  const cache = globalThis.caches?.default;
  const cacheKey = new URL("/api/benchmarks?keys=" + tag, request.url).href;
  const cached = await cache?.match(cacheKey).catch(() => null);
  const response = cached ?? await fetch(url);
  if (response.status === 404) return false;
  if (!response.ok) throw Error("Release unavailable.");
  const keys = await response.json();
  if (!Array.isArray(keys) || !keys.length || keys.length > 5 || !keys.every((k) => typeof k === "string" && keyPattern.test(k))) return false;
  if (cache && !cached) {
    await cache.put(cacheKey, new Response(JSON.stringify(keys), { headers: { "Cache-Control": "public, max-age=3600" } })).catch(() => {});
  }
  return keys.includes(key);
}

export function signedResult(request, key, body) {
  if (!key) return false;
  return verify(request, key, "score\n" + request.headers.get("Authorization"), body);
}
