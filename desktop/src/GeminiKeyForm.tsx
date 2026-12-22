import { useState } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Button } from "@nurb/ui";
import { credentialStore } from "./platform";

type Props = {
  installed: boolean;
  busy: boolean;
  onSave: (key: string) => Promise<void>;
  onCancel: () => void;
};

export default function GeminiKeyForm({ installed, busy, onSave, onCancel }: Props) {
  const [key, setKey] = useState("");
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      className="flex flex-col gap-2 border-b border-line-soft py-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy || !key.trim()) return;
        setError(null);
        try {
          await onSave(key.trim());
        } catch (e) {
          setError(String(e));
        }
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <label htmlFor="gemini-key" className="text-[13px] font-medium text-ink">Antigravity with a Google AI Studio API key</label>
        <button
          type="button"
          className="chrome text-caption text-accent-ink hover:text-accent"
          onClick={() => openUrl("https://aistudio.google.com/apikey").catch(() => {})}
        >
          Get a key
        </button>
      </div>
      <p className="text-[13px] leading-[18px] text-muted">
        {!installed && "Saving installs Antigravity. "}
        Antigravity will use this key until you remove it. Switching sign-in methods starts a new conversation. Google may charge for API usage.
      </p>
      <div className="flex items-center gap-2">
        <input
          autoFocus
          id="gemini-key"
          type="password"
          autoComplete="off"
          placeholder="Paste your API key"
          className="h-8 min-w-0 flex-1 rounded-[3px] border border-line bg-ground px-3 font-mono text-[11px] text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-accent"
          value={key}
          disabled={busy}
          onChange={(event) => {
            setKey(event.target.value);
            setError(null);
          }}
        />
        <Button variant="ghost" disabled={busy} onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="accent" disabled={busy || !key.trim()}>{busy ? "Saving" : "Save key"}</Button>
      </div>
      {error ? <p role="alert" className="text-[13px] text-fail">{error}</p> : (
        <p className="text-caption text-muted">Stored in {credentialStore()}</p>
      )}
    </form>
  );
}
