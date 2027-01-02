// Shared parts on nurb.app: what the desktop app uploads, and how a share is kept.
//
// A share lives in R2 under s/<id>/ as exactly the files below. There are no accounts:
// the upload answers with a token, its SHA-256 rides on part.json's metadata, and only
// that token replaces or deletes the share. Pages routes only files that export a
// handler, so this module is never a URL of its own.

export const FILES = {
  "part.json": "application/json; charset=utf-8",
  "part.glb": "model/gltf-binary",
  "part.stl": "model/stl",
  "part.3mf": "model/3mf",
  "part.png": "image/png",
  "og.png": "image/png",
};
const PRINTS = ["part.stl", "part.3mf"];
const MOST = 40 * 1024 * 1024;
// New links in one day (UTC): from one internet connection, and from everybody together. All of nurb made four on its
// busiest day so far, so nobody who shares with friends meets these. They keep one person from filling the storage.
export const PER_CONNECTION = 40;
export const IN_ALL = 500;
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
const TOO_BIG = "a shared part can be at most 40 MB";
// A link is for whoever it was sent to, so nothing under /s goes into a search engine.
export const UNLISTED = { "X-Robots-Tag": "noindex" };
export const ID = /^[A-Za-z0-9]{10}$/;

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

export function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

const hex = (buffer) => Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");

export function newToken() {
  return hex(crypto.getRandomValues(new Uint8Array(32)));
}

export async function digest(token) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token)));
}

/** True when this is the token the share was made with, null when there's no such share. */
export async function holds(env, id, token) {
  const head = await env.SHARES.head(`s/${id}/part.json`);
  if (!head) return null;
  return token !== "" && head.customMetadata?.token === (await digest(token));
}

/** The same for the token that a request carries. */
export const owns = (env, id, request) => holds(env, id, (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, ""));

const starts = (bytes, ...prefix) => prefix.every((b, i) => bytes[i] === b);

/** The five files out of an upload, checked, or a sentence saying what is wrong. */
export async function readUpload(request) {
  const size = Number(request.headers.get("Content-Length") || 0);
  if (size > MOST) return { error: TOO_BIG };
  let form;
  try {
    form = await request.formData();
  } catch {
    return { error: "send the part as multipart form data" };
  }
  const files = {};
  let total = 0;
  for (const [name, value] of form.entries()) {
    if (!(name in FILES) || typeof value === "string") return { error: `${name} is not part of a shared part` };
    // Counted here too, because the header above can be missing.
    total += value.size;
    if (total > MOST) return { error: TOO_BIG };
    files[name] = new Uint8Array(await value.arrayBuffer());
  }
  let meta;
  try {
    meta = files["part.json"] ? JSON.parse(new TextDecoder().decode(files["part.json"])) : null;
  } catch {
    return { error: "part.json is not JSON" };
  }
  // From format 2 on it says how each piece is made, and one with no prints has no print files.
  const unprinted = meta?.format >= 2 && meta.making?.printed === 0;
  for (const name of Object.keys(FILES)) {
    if (!files[name]?.length && !(unprinted && PRINTS.includes(name))) return { error: `${name} is missing` };
  }
  // Format 3 has electronics, with the programs its boards run. They are only stored here. Format 5 has leather,
  // 6 says how it goes together with others, 8 has words from nurb 1.62, and 4 and 7 are only for published projects, never for a link.
  if (![1, 2, 3, 5, 6, 8].includes(meta?.format) || typeof meta.name !== "string" || typeof meta.source !== "string") {
    return { error: "part.json is not a nurb part" };
  }
  // The page renders these, so their shapes are checked here rather than trusted there.
  const numbers = (list) => Array.isArray(list) && list.every((n) => typeof n === "number");
  if (
    !/^[a-z][a-z0-9_]*$/.test(meta.name) ||
    !(meta.title == null || typeof meta.title === "string") ||
    !Array.isArray(meta.params) ||
    !(meta.size_mm == null || numbers(meta.size_mm)) ||
    !numbers([meta.checks?.fail ?? 0, meta.checks?.warn ?? 0])
  ) {
    return { error: "part.json is not a nurb part" };
  }
  // The bytes have to be what the name says, so the bucket only ever holds parts.
  if (!starts(files["part.glb"], 0x67, 0x6c, 0x54, 0x46)) return { error: "part.glb is not a GLB" };
  if (files["part.3mf"] && !starts(files["part.3mf"], 0x50, 0x4b)) return { error: "part.3mf is not a 3MF" };
  for (const name of ["part.png", "og.png"]) {
    if (!starts(files[name], 0x89, 0x50, 0x4e, 0x47)) return { error: `${name} is not a PNG` };
  }
  return { files, meta };
}

export async function store(env, id, upload, token) {
  const { files, meta } = upload;
  const tokenHash = await digest(token);
  // part.json last: it is what makes a share exist, so a page never finds it half written.
  const names = Object.keys(FILES).filter((name) => name !== "part.json");
  await Promise.all(
    names.map((name) =>
      files[name]
        ? env.SHARES.put(`s/${id}/${name}`, files[name], { httpMetadata: { contentType: FILES[name] } })
        : env.SHARES.delete(`s/${id}/${name}`) // a print file from before the part was changed
    )
  );
  await env.SHARES.put(`s/${id}/part.json`, files["part.json"], {
    httpMetadata: { contentType: FILES["part.json"] },
    customMetadata: { token: tokenHash, name: meta.name, shared_at: new Date().toISOString() },
  });
}

export async function drop(env, id) {
  await env.SHARES.delete(Object.keys(FILES).map((name) => `s/${id}/${name}`));
}

/** One internet connection: an IPv4 address, or the /64 that a home or a phone has of IPv6. */
export function connection(address) {
  if (!address.includes(":")) return address;
  const [left, right] = address.toLowerCase().split("::");
  const parts = left ? left.split(":") : [];
  const after = right ? right.split(":") : [];
  if (right !== undefined) parts.push(...Array(Math.max(0, 8 - parts.length - after.length)).fill("0"), ...after);
  return parts.slice(0, 4).map((part) => part.replace(/^0+(?=.)/, "")).join(":");
}

// A day's places are objects of their own, and R2 makes each only once, so uploads at the same moment can't share one.
async function place(env, prefix, most) {
  const { objects } = await env.SHARES.list({ prefix });
  const taken = new Set(objects.map(({ key }) => key));
  const free = Array.from({ length: most }, (_, n) => prefix + n).filter((key) => !taken.has(key));
  while (free.length) {
    const [key] = free.splice(Math.floor(Math.random() * free.length), 1);
    if (await env.SHARES.put(key, "1", { onlyIf: new Headers({ "If-None-Match": "*" }) })) return { key, first: !taken.size };
  }
  return null;
}

// What earlier days left, scrambled addresses included.
async function sweep(env, today) {
  for (;;) {
    const { objects } = await env.SHARES.list({ prefix: "limits/" });
    const old = objects.map(({ key }) => key).filter((key) => key.split("/")[1] < today);
    if (!old.length) return;
    await env.SHARES.delete(old);
  }
}

/** Counts one new link, or says in a sentence why there can't be another today. */
export async function count(env, request, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const from = (await digest(`${today} ${connection(request.headers.get("CF-Connecting-IP") || "unknown")}`)).slice(0, 32);
  const mine = await place(env, `limits/${today}/from/${from}/`, PER_CONNECTION);
  if (!mine) return { error: `${PER_CONNECTION} new links were made from this internet connection today, and that is the most for one day. The links you have keep working, and you can still update them. Try again tomorrow.` };
  const all = await place(env, `limits/${today}/all/`, IN_ALL);
  if (!all) {
    await env.SHARES.delete(mine.key);
    return { error: "nurb.app can't take more new links today. The links you have keep working, and you can still update them. Try again tomorrow." };
  }
  if (all.first) await sweep(env, today).catch(() => {}); // tomorrow then
  return {};
}
