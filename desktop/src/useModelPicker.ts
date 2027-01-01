import { useCallback, useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

// Mirrors ConfigRow in src-tauri/src/prefs.rs: the model, effort and fast selects,
// as the agent itself describes them.
type ConfigChoice = { value: string; name: string; description?: string };
export type ConfigRow = {
  id: string;
  // "model", "thought_level" or "fast": the key the app addresses a row by, since the
  // agents name the options themselves differently.
  category: string;
  name: string;
  value: string;
  options: ConfigChoice[];
};

// The header reads saved choices. Opening the menu or previewing another
// agent also asks for a fresh catalog, without blocking picks from the cache.
export function useModelPicker(agent: string | null, path: string, sessionId: string | null, preview = false) {
  const [rows, setRows] = useState<ConfigRow[]>([]);
  const [error, setError] = useState("");
  const request = useRef(0);
  const selection = useRef(0);

  const load = useCallback(async (open = false) => {
    if (!agent) return;
    const ask = ++request.current;
    const before = selection.current;
    setError("");
    try {
      const cached = await invoke<ConfigRow[]>("chat_config", { agent, sessionId });
      if (ask !== request.current) return;
      if (before === selection.current) setRows(cached);
      if (cached.length && (!open || agent === "claude" || agent === "own")) return;
      const fresh = await invoke<ConfigRow[]>("probe_chat_config", { agent, path, sessionId });
      if (ask !== request.current) return;
      if (before === selection.current) {
        setRows(fresh);
      } else {
        // A click during the probe owns the values and effort menu.
        const model = fresh.find((row) => row.category === "model");
        if (model) setRows((rows) => rows.map((row) =>
          row.category === "model" ? { ...row, options: model.options } : row,
        ));
      }
    } catch (e) {
      if (ask === request.current) setError(String(e).replace(/^auth_required: /, ""));
    }
  }, [agent, path, sessionId]);

  useEffect(() => {
    setRows([]);
    void load(preview);
    return () => {
      ++request.current;
      ++selection.current;
    };
  }, [load, preview]);

  const pick = async (category: string, value: string) => {
    const ask = ++selection.current;
    setRows((rows) => rows.map((row) => (row.category === category ? { ...row, value } : row)));
    try {
      const updated = await invoke<ConfigRow[]>("set_chat_config", { agent, sessionId, category, value });
      if (ask === selection.current) setRows(updated);
      return true;
    } catch {
      if (ask === selection.current) void load();
      return false;
    }
  };

  return { rows, error, load, pick };
}
