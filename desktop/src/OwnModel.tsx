import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Button, IconButton, PanelStrip, useModal } from "@nurb/ui";
import { credentialStore } from "./platform";

type Source = "ollama" | "lmstudio" | "openrouter" | "server";
type Choice = { source: Source; model: string; url?: string | null; key?: string | null };
type Found = { model: string; tested: boolean; blocked: string | null };
type Setup = {
  current: Choice | null;
  hasKey: boolean;
  installed: boolean;
  ollama: Found[] | null;
  lmStudio: Found[] | null;
  memoryGb: number | null;
};
type Place = "local" | "openrouter" | "server";

// Mirrors TESTED in src-tauri/src/own_model.rs: the models that built every benchmark part.
const TESTED = ["qwen435ba3b", "deepseekv41flash", "glm53flash"];
const isTested = (model: string) => {
  const flat = model.toLowerCase().replace(/[^a-z0-9]/g, "");
  return TESTED.some((name) => flat.includes(name));
};
const OPENROUTER_TESTED = ["qwen/qwen4-35b-a3b", "deepseek/deepseek-v4.1-flash", "z-ai/glm-5.3-flash"];

const inputClass =
  "h-8 shrink-0 rounded-[3px] border border-line bg-ground px-3 font-mono text-[11px] text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent";

function ModelRow({
  model,
  tag,
  chosen,
  blocked,
  onChoose,
}: {
  model: string;
  tag: ReactNode;
  chosen: boolean;
  blocked?: boolean;
  onChoose: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={chosen}
      disabled={blocked}
      onClick={onChoose}
      className={`flex h-12 shrink-0 items-center gap-3 rounded-[6px] bg-raised px-3.5 text-left transition-shadow ${
        chosen ? "shadow-[inset_0_0_0_1.5px_var(--color-accent)]" : ""
      } ${blocked ? "opacity-60" : "hover:shadow-[inset_0_0_0_1px_var(--color-line)]"}`}
    >
      <span
        className={`size-3.5 shrink-0 rounded-full ${
          chosen ? "border-4 border-accent bg-ground" : blocked ? "border border-dashed border-faint" : "border border-muted"
        }`}
      />
      <span className={`min-w-0 flex-1 truncate font-mono text-[12px] ${blocked ? "text-muted" : "text-ink"}`}>{model}</span>
      <span className="shrink-0 font-mono text-[11px]">{tag}</span>
    </button>
  );
}

function tagFor(found: { tested: boolean; blocked?: string | null }) {
  if (found.blocked) return <span className="text-fail">{found.blocked}</span>;
  return found.tested ? <span className="text-pass">Tested with nurb</span> : null;
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5" role="radiogroup" aria-label={label}>
      <span className="text-caption text-muted">{label}</span>
      {children}
    </div>
  );
}

/// Where "Your own model" runs and which model it is. Saving checks the model, downloads the runner the first time, and stores the choice.
export default function OwnModel({ onClose }: { onClose: (saved: boolean) => void }) {
  const over = useModal<HTMLDivElement>();
  const [setup, setSetup] = useState<Setup | null>(null);
  const [place, setPlace] = useState<Place>("local");
  const [choice, setChoice] = useState<Choice | null>(null);
  const [key, setKey] = useState("");
  const [url, setUrl] = useState("");
  const [other, setOther] = useState("");
  const [serverModels, setServerModels] = useState<string[] | null>(null);
  const [looking, setLooking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    invoke<Setup>("own_model_setup")
      .then((found) => {
        setSetup(found);
        const current = found.current;
        if (!current) return;
        setChoice(current);
        setPlace(current.source === "openrouter" ? "openrouter" : current.source === "server" ? "server" : "local");
        if (current.url) setUrl(current.url);
        if (current.source === "openrouter" && !OPENROUTER_TESTED.includes(current.model)) setOther(current.model);
      })
      .catch((e) => setError(String(e)));
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, saving]);

  const savedKeyFor = (source: Source) =>
    setup?.hasKey && setup.current?.source === source && (source !== "server" || setup.current.url === url.trim());
  const keyNeeded = place === "openrouter" && !key.trim() && !savedKeyFor("openrouter");
  const picked =
    place === "openrouter" && other.trim()
      ? ({ source: "openrouter", model: other.trim() } as Choice)
      : choice && (place === "local" ? choice.source === "ollama" || choice.source === "lmstudio" : choice.source === place)
        ? choice
        : null;

  const findServerModels = async () => {
    setLooking(true);
    setError(null);
    try {
      setServerModels(await invoke<string[]>("own_model_server_models", { url, key: key.trim() || null }));
    } catch (e) {
      setServerModels(null);
      setError(String(e));
    } finally {
      setLooking(false);
    }
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!picked || keyNeeded) return;
    setSaving(true);
    setError(null);
    try {
      await invoke("own_model_save", {
        choice: { ...picked, url: picked.source === "server" ? url : null, key: key.trim() || null },
      });
      onClose(true);
    } catch (e) {
      setError(String(e));
    } finally {
      setSaving(false);
    }
  };

  const localGroups: [string, Source, Found[] | null | undefined][] = [
    ["Ollama", "ollama", setup?.ollama],
    ["LM Studio", "lmstudio", setup?.lmStudio],
  ];
  const nothingLocal = setup && !setup.ollama && !setup.lmStudio;
  const smallMac = setup?.memoryGb != null && setup.memoryGb < 48;

  return (
    <div
      ref={over}
      className="modal-over fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6"
      onClick={(event) => event.target === event.currentTarget && !saving && onClose(false)}
    >
      <form
        className="panel flex max-h-full w-[520px] flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Your own model"
        onSubmit={save}
      >
        <PanelStrip
          label="Your own model"
          inset={14}
          trailing={<IconButton icon="xmark" label="Close" onClick={() => onClose(false)} className="-mr-2" />}
        />
        <div className="flex flex-col gap-4 overflow-y-auto px-5 pt-5 pb-5">
          <p className="text-[14px] leading-5 text-ink-soft">
            Use an open model instead of a subscription. Small models can't finish a part, so the ones tested with nurb come first.
          </p>

          <div className="flex rounded-[6px] bg-raised p-[3px]" role="tablist" aria-label="Where the model runs">
            {(
              [
                ["local", "This computer"],
                ["openrouter", "OpenRouter"],
                ["server", "Your server"],
              ] as [Place, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={place === id}
                onClick={() => {
                  setPlace(id);
                  setError(null);
                }}
                className={`h-7 flex-1 rounded-[4px] text-[13px] transition-colors ${
                  place === id ? "bg-ground text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {!setup ? (
            <p className="text-label text-muted" role="status">
              Looking for models
            </p>
          ) : place === "local" ? (
            <>
              {nothingLocal ? (
                <div className="flex flex-col gap-2 rounded-[6px] bg-raised px-4 py-3.5">
                  <p className="text-[13.5px] leading-[18px] text-ink">Neither Ollama nor LM Studio is running on this computer.</p>
                  <p className="text-[13px] leading-[18px] text-muted">
                    Install one, download a model in it, then open this again.{" "}
                    <button
                      type="button"
                      className="text-accent-ink underline underline-offset-2 hover:text-accent"
                      onClick={() => openUrl("https://ollama.com/download").catch(() => {})}
                    >
                      Get Ollama
                    </button>
                  </p>
                </div>
              ) : null}
              {localGroups.map(([label, source, models]) =>
                models ? (
                  <Group label={label} key={source}>
                    {models.length === 0 ? (
                      <p className="text-[13px] leading-[18px] text-muted">{label} is running but has no models yet.</p>
                    ) : (
                      [...models]
                        .sort((a, b) => Number(!!a.blocked) - Number(!!b.blocked) || Number(b.tested) - Number(a.tested))
                        .map((found) => (
                          <ModelRow
                            key={found.model}
                            model={found.model}
                            tag={tagFor(found)}
                            // Whoever works with it already keeps it, and its tag says what it lacks.
                            blocked={!!found.blocked && !(setup.current?.source === source && setup.current.model === found.model)}
                            chosen={choice?.source === source && choice.model === found.model}
                            onChoose={() => setChoice({ source, model: found.model })}
                          />
                        ))
                    )}
                  </Group>
                ) : null,
              )}
              {setup.ollama?.length ? (
                <p className="text-[13px] leading-[18px] text-muted">
                  In Ollama's settings, move Context length to 128K or more. Otherwise a model that could hold that much gets less, and loses track before a design is done.
                </p>
              ) : null}
              <p className="text-[13px] leading-[18px] text-muted">
                {smallMac
                  ? `Models on this computer need 48 GB of memory or more to finish a part, and this one has ${setup.memoryGb} GB. OpenRouter runs the same models for you.`
                  : "Models on this computer need 48 GB of memory or more, and take a few minutes per part."}
              </p>
            </>
          ) : place === "openrouter" ? (
            <>
              <div className="flex flex-col gap-2">
                <input
                  aria-label="OpenRouter API key"
                  placeholder={savedKeyFor("openrouter") ? "Key saved. Paste a new one to replace it" : "Paste your OpenRouter API key"}
                  className={inputClass}
                  type="password"
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                  autoComplete="off"
                />
                <div className="flex items-center justify-between gap-4">
                  <span className="text-caption text-muted">Stored in {credentialStore()}</span>
                  <button
                    type="button"
                    className="chrome text-caption shrink-0 font-medium text-accent-ink transition-colors hover:text-accent"
                    onClick={() => openUrl("https://openrouter.ai/settings/keys").catch(() => {})}
                  >
                    Create a key on OpenRouter
                  </button>
                </div>
              </div>
              <Group label="Models">
                {OPENROUTER_TESTED.map((model) => (
                  <ModelRow
                    key={model}
                    model={model}
                    tag={tagFor({ tested: true })}
                    chosen={!other.trim() && choice?.source === "openrouter" && choice.model === model}
                    onChoose={() => {
                      setOther("");
                      setChoice({ source: "openrouter", model });
                    }}
                  />
                ))}
                <input
                  aria-label="Another OpenRouter model"
                  placeholder="Or another model, like vendor/model-name"
                  className={inputClass}
                  value={other}
                  onChange={(event) => setOther(event.target.value)}
                  autoComplete="off"
                />
                {other.trim() && !isTested(other) ? (
                  <span className="text-caption text-muted">Small models often stop before the part is done.</span>
                ) : null}
              </Group>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-2">
                <input
                  aria-label="Server address"
                  placeholder="Server address, like http://192.168.1.20:8000"
                  className={inputClass}
                  value={url}
                  onChange={(event) => {
                    setUrl(event.target.value);
                    setServerModels(null);
                  }}
                  autoComplete="off"
                />
                <input
                  aria-label="Server API key"
                  placeholder={savedKeyFor("server") ? "Key saved. Paste a new one to replace it" : "API key, if the server needs one"}
                  className={inputClass}
                  type="password"
                  value={key}
                  onChange={(event) => setKey(event.target.value)}
                  autoComplete="off"
                />
                <Button className="self-start" disabled={!url.trim() || looking} onClick={findServerModels}>
                  {looking ? "Looking" : "Find models"}
                </Button>
              </div>
              {serverModels ? (
                <Group label="Models">
                  {serverModels.length === 0 ? (
                    <p className="text-[13px] leading-[18px] text-muted">The server lists no models.</p>
                  ) : (
                    serverModels.map((model) => (
                      <ModelRow
                        key={model}
                        model={model}
                        tag={tagFor({ tested: isTested(model) })}
                        chosen={choice?.source === "server" && choice.model === model}
                        onChoose={() => setChoice({ source: "server", model })}
                      />
                    ))
                  )}
                </Group>
              ) : choice?.source === "server" ? (
                <Group label="Model">
                  <ModelRow model={choice.model} tag={tagFor({ tested: isTested(choice.model) })} chosen onChoose={() => {}} />
                </Group>
              ) : null}
              <p className="text-[13px] leading-[18px] text-muted">Any server that speaks the OpenAI API works, like oMLX, vLLM or llama.cpp. The model must be able to use tools.</p>
            </>
          )}

          {error ? (
            <p className="text-[13px] leading-[18px] text-fail" role="alert">
              {error}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line-soft px-5 py-3.5">
          <span className="text-[12px] leading-4 text-muted">
            {saving
              ? setup?.installed
                ? "Checking the model"
                : "Downloading the model runner"
              : setup && !setup.installed
                ? "Saving downloads the model runner, about 120 MB."
                : ""}
          </span>
          <span className="flex shrink-0 gap-2">
            <Button size="md" className="px-3.5" disabled={saving} onClick={() => onClose(false)}>
              Cancel
            </Button>
            <Button variant="accent" size="md" className="px-3.5" type="submit" disabled={!picked || keyNeeded || saving}>
              {saving ? "Saving" : "Save"}
            </Button>
          </span>
        </div>
      </form>
    </div>
  );
}
