import { defineConfig, mergeConfig } from "vite";
import base from "../desktop/vite.config";
import { engine, uiSource } from "../packages/ui/vite.source";

// `npm run look --site`: the page of the desktop app in a browser. What it asks its shell goes to scripts/look_engine.py.
const shell = `(() => {
  const heard = {}, calls = {}; let n = 0;
  // A browser reports a refusal without its words.
  window.addEventListener("unhandledrejection", (e) => { console.warn("unhandled: " + (e.reason?.says ?? e.reason?.stack ?? e.reason)); e.preventDefault() });
  window.__look = (event, payload) => (heard[event] ?? []).forEach((id) => calls[id]?.({ event, id, payload }));
  window.__TAURI_EVENT_PLUGIN_INTERNALS__ = { unregisterListener: (event, id) => { heard[event] = (heard[event] ?? []).filter((one) => one !== id) } };
  window.__TAURI_INTERNALS__ = {
    metadata: { currentWindow: { label: "main" }, currentWebview: { windowLabel: "main", label: "main" } },
    transformCallback: (call) => { calls[++n] = call; return n },
    unregisterCallback: (id) => { delete calls[id] },
    convertFileSrc: (path) => path,
    invoke: async (command, args) => {
      if (command === "plugin:event|listen") { (heard[args.event] ??= []).push(args.handler); return args.handler }
      if (command.startsWith("plugin:")) return null;
      if (command === "turn_watch") {
        const status = { agent: null, session: null, scanning: false, phase: "idle", since: 0, current: null, queue: [], paused: false, permissions: [], trouble: null, retry: false };
        setTimeout(() => calls[args.onUpdate.id]?.({ index: 0, message: { type: "snapshot", status, entries: [] } }));
        return 1;
      }
      const answer = await fetch("/look/shell/" + command, { method: "POST", body: JSON.stringify(args ?? {}) });
      const said = await answer.json();
      if (!answer.ok) throw said;
      return said;
    },
  };
})()`;

export default defineConfig(async () =>
  mergeConfig(await (base as () => Promise<object>)(), {
    plugins: [uiSource(), { name: "nurb-look-shell", transformIndexHtml: () => [{ tag: "script", children: shell, injectTo: "head-prepend" as const }] }],
    server: { proxy: { ...engine(process.env.NURB_PORT), "/look": `http://127.0.0.1:${process.env.NURB_LOOK_PORT}` } },
  }),
);
