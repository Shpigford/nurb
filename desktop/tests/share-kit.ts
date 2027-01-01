// What the tests of nurb.app's functions share: a storage, and an upload as the app sends it.

/** R2 as far as a share needs it: every answer comes a moment later, and a write can ask to be the first. */
export function bucket() {
  const kept = new Map<string, { body: any; customMetadata?: object }>();
  const later = () => new Promise((go) => setTimeout(go, Math.random() * 3));
  const one = (key: string) => { const it = kept.get(key); return it ? { ...it, httpEtag: '"1"', text: () => new Response(it.body).text() } : null; };
  return {
    kept,
    async get(key: string) { await later(); return one(key); },
    async head(key: string) { await later(); return one(key); },
    async put(key: string, body: any, options: any = {}) {
      await later();
      if (options.onlyIf?.get("If-None-Match") === "*" && kept.has(key)) return null;
      kept.set(key, { body, customMetadata: options.customMetadata });
      return {};
    },
    async list({ prefix }: { prefix: string }) { await later(); return { objects: [...kept.keys()].filter((key) => key.startsWith(prefix)).sort().slice(0, 1000).map((key) => ({ key })) }; },
    async delete(keys: string | string[]) { for (const key of [keys].flat()) kept.delete(key); },
  };
}

const PNG = [0x89, 0x50, 0x4e, 0x47];
export function sent(address: string, { token = "", big = 0, format = 1 } = {}) {
  const form = new FormData();
  const add = (name: string, bytes: BlobPart) => form.append(name, new Blob([bytes]), name);
  add("part.json", JSON.stringify({ format, name: "hook", source: "x", params: [] }));
  add("part.glb", new Uint8Array([0x67, 0x6c, 0x54, 0x46, ...Array(big ? 0 : 1).fill(0)]));
  add("part.stl", new Uint8Array(big || 4));
  add("part.3mf", new Uint8Array([0x50, 0x4b]));
  add("part.png", new Uint8Array(PNG));
  add("og.png", new Uint8Array(PNG));
  return new Request("https://nurb.app/api/shares", { method: "POST", body: form, headers: { "CF-Connecting-IP": address, ...(token && { Authorization: `Bearer ${token}` }) } });
}
