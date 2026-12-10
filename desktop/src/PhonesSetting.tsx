import { useEffect, useState } from "react";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Button, ConfirmDialog, cue, Icon, relativeTime } from "@nurb/ui";
import { offerCode, onEngine, readEngine, readLoginItem, removePhone, setLoginItem, squaresPath, stopEngine, timeLeft, pairEngine, withdrawCode, type EngineState, type Phone, type PhonesState } from "./phones";

function seen(phone: Phone): string {
  const when = phone.connected ? "Connected now" : `Last seen ${relativeTime(new Date(phone.lastSeen).toISOString())}`;
  return phone.computer ? `Computer · ${when}` : when;
}

const ENGINE_LINK: Record<EngineState["link"], string> = {
  connecting: "In use · Connecting",
  online: "In use · Connected",
  waiting: "Can't reach it · Trying again",
  removed: "It removed this computer",
  old: "Update nurb there to use it",
  unavailable: "Saved connection unavailable. Unlock your credential store, then restart.",
};

/** This computer uses another one's nurb: which, how the link is, and the way back. */
function UsingAnother({ engine }: { engine: EngineState }) {
  const [error, setError] = useState<string | null>(null);
  const [stopping, setStopping] = useState(false);
  const ok = engine.link === "online" || engine.link === "connecting";
  return (
    <section className="flex flex-col gap-3.5 px-7 py-5.5">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-[17px] leading-[22px] tracking-tight text-ink">Phones and computers</h2>
        <p className="text-[13.5px] leading-[18px] text-pretty text-muted">
          This computer uses the nurb on {engine.name}. Parts are made and kept there, and your chats run here. Keep {engine.name} awake with nurb open. Devices paired with this computer are paused until you return to its own library.
        </p>
      </div>
      <div className="flex h-12 items-center gap-3 border-y border-line-soft">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate font-mono text-[11px] leading-4 text-ink">{engine.name}</span>
          <span className="flex items-center gap-1.5 font-mono text-[10px] leading-4 tracking-[0.08em] text-muted uppercase" role="status">
            <span className={`size-1.5 shrink-0 rounded-full ${ok ? (engine.link === "online" ? "bg-pass" : "bg-line") : "bg-warn"}`} />
            {ENGINE_LINK[engine.link]}
          </span>
        </div>
        <Button
          disabled={stopping}
          onClick={() => {
            setError(null);
            setStopping(true);
            stopEngine().catch((e) => {
              setStopping(false);
              setError(String(e));
            });
          }}
        >
          {stopping ? "Stopping" : "Stop using it"}
        </Button>
      </div>
      {error ? (
        <p className="text-[12px] leading-4 text-pretty text-fail" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}

/** The link another computer showed, pasted here to use that computer's nurb. */
function UseAnother() {
  const [link, setLink] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const connect = () => {
    setError(null);
    setBusy(true);
    // On success the app opens again, so only a failure comes back here.
    pairEngine(link.trim()).catch((e) => {
      setBusy(false);
      setError(String(e));
    });
  };
  return (
    <form
      className="flex flex-col gap-3 border-t border-line-soft pt-4.5"
      onSubmit={(event) => {
        event.preventDefault();
        if (link.trim() && !busy) connect();
      }}
    >
      <div className="flex flex-col gap-1 text-[13.5px] leading-[18px] text-pretty">
        <span className="font-semibold text-ink">Use another computer's nurb</span>
        <span className="text-muted">
          Paste the link from Settings, Devices on that computer. This computer then makes and opens parts there, and its own library waits until you stop.
        </span>
      </div>
      <div className="flex items-center gap-2.5">
        <input
          value={link}
          onChange={(event) => setLink(event.target.value)}
          placeholder="https://nurb.app/pair#1…"
          aria-label="Link from the other computer"
          spellCheck={false}
          className="h-7 min-w-0 flex-1 rounded-[3px] border border-line bg-transparent px-2.5 font-mono text-[11px] text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
        />
        <Button type="submit" variant="accent" disabled={!link.trim() || busy}>
          {busy ? "Connecting" : "Connect"}
        </Button>
      </div>
      {error ? (
        <p className="text-[12px] leading-4 text-pretty text-fail" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}

function trouble(state: PhonesState): string | null {
  if (state.link === "replaced") {
    return "Another computer is using this computer's phone connection. That happens when nurb was copied between computers. Connect a phone here to use this computer instead.";
  }
  if (state.link === "waiting") return "Phones can't connect right now. Check this computer's internet connection. nurb keeps trying.";
  return null;
}

function GetTheApp() {
  return (
    <button
      type="button"
      onClick={() => openUrl("https://nurb.app/ios").catch(() => {})}
      className="self-start text-[13.5px] leading-[18px] text-ink underline decoration-line underline-offset-3 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      Get nurb for iPhone and iPad
    </button>
  );
}

/** Settings > Phones and computers: the code to scan or paste, who used it, and using another computer instead. */
export default function PhonesSetting({ state }: { state: PhonesState }) {
  const [engine, setEngine] = useState<EngineState | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    readEngine().then((next) => live && setEngine(next), () => live && setEngine(null));
    const off = onEngine((next) => live && setEngine(next));
    return () => {
      live = false;
      void off.then((stop) => stop());
    };
  }, []);
  if (engine === undefined) return null;
  if (engine) return <UsingAnother engine={engine} />;
  return <OwnDevices state={state} />;
}

function OwnDevices({ state }: { state: PhonesState }) {
  const [error, setError] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Phone | null>(null);
  const [copied, setCopied] = useState(false);
  const [now, setNow] = useState(Date.now);
  const [atLogin, setAtLogin] = useState<boolean | null>(null);
  const { code, phones, joined } = state;

  // Pairing the first phone turns it on, so read it again when that happens.
  useEffect(() => {
    readLoginItem().then(setAtLogin, () => setAtLogin(null));
  }, [phones.length > 0]);

  const toggleAtLogin = (on: boolean) => {
    setAtLogin(on);
    setLoginItem(on).catch((e) => {
      setAtLogin(!on);
      setError(String(e));
    });
  };

  useEffect(() => {
    if (!code) return;
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [code?.link]);

  // A code nobody is looking at should not stay good.
  useEffect(() => () => void withdrawCode().catch(() => {}), []);

  useEffect(() => {
    if (joined) cue("success");
  }, [joined]);

  const run = (work: () => Promise<void>) => {
    setError(null);
    work().catch((e) => setError(String(e)));
  };

  const copy = (link: string) =>
    run(async () => {
      await writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });

  const problem = error ?? trouble(state);

  return (
    <section className="flex flex-col gap-3.5 px-7 py-5.5">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-[17px] leading-[22px] tracking-tight text-ink">Phones and computers</h2>
        <p className="text-[13.5px] leading-[18px] text-pretty text-muted">
          Make and see parts on an iPhone, an iPad or another computer, wherever you are. This computer does the work, so keep it awake. While one is paired, closing or quitting nurb leaves it running in the system tray or menu bar. Quit it for good from there.
        </p>
      </div>

      {phones.length ? (
        <ul className="flex flex-col">
          {phones.map((phone) => (
            <li key={phone.id} className="flex h-12 items-center gap-3 border-b border-line-soft last:border-b-0">
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate font-mono text-[11px] leading-4 text-ink">{phone.name}</span>
                <span className="font-mono text-[10px] leading-4 tracking-[0.08em] text-muted uppercase">{seen(phone)}</span>
              </div>
              <button
                type="button"
                aria-label={`Remove ${phone.name}`}
                onClick={() => setRemoving(phone)}
                className="chrome font-mono text-[10px] leading-4 tracking-[0.08em] text-faint uppercase transition-colors hover:text-fail focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {phones.length && atLogin !== null ? (
        <div className="flex items-center justify-between gap-6 border-t border-line-soft pt-3.5">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="font-mono text-[11px] text-ink">Open at login</span>
            <span className="text-[13.5px] leading-[18px] text-pretty text-muted">
              Opens nurb when you log in to this computer, so your phone can still reach it after a restart.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={atLogin}
            aria-label="Open nurb at login"
            onClick={() => toggleAtLogin(!atLogin)}
            className={`flex h-[18px] w-8 shrink-0 items-center rounded-full px-0.5 transition-colors ${
              atLogin ? "justify-end bg-accent" : "justify-start bg-line"
            }`}
          >
            <span className="size-3.5 shrink-0 rounded-full bg-white" />
          </button>
        </div>
      ) : null}

      {code ? (
        <div className={`flex items-center gap-6 ${phones.length ? "border-t border-line-soft pt-4.5" : "pt-1"}`}>
          {/* White in dark mode too: a camera reads dark squares on light. */}
          <div className="flex size-[208px] shrink-0 items-center justify-center rounded-[6px] border border-line bg-white">
            {code.ready ? (
              <svg viewBox={`0 0 ${code.rows.length} ${code.rows.length}`} className="size-[180px]" role="img" aria-label="Code to scan with your phone" shapeRendering="crispEdges">
                <path d={squaresPath(code.rows)} fill="#121821" />
              </svg>
            ) : (
              <span className="mono-label text-[#64707f]" role="status">
                Getting a code
              </span>
            )}
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-3.5">
            <div className="flex flex-col gap-1 text-[13.5px] leading-[18px] text-pretty">
              <span className="font-semibold text-ink">Scan this with your phone</span>
              <span className="text-muted">
                Open nurb on your phone, choose Connect my computer, and point the camera here. For another computer, copy the link and paste it into nurb there, under Settings, Devices.
              </span>
            </div>
            <GetTheApp />
            <div className="flex items-center gap-2.5">
              <Button aria-live="polite" disabled={!code.ready} onClick={() => copy(code.link)}>
                {copied ? "Copied" : "Copy link"}
              </Button>
              <Button onClick={() => run(withdrawCode)}>Cancel</Button>
            </div>
            <span className="mono-caption text-muted">Works once · {timeLeft(code.expiresAt, now)} left</span>
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-4">
          <Button variant={phones.length ? "outline" : "accent"} icon="plus" onClick={() => run(offerCode)}>
            Connect a phone or computer
          </Button>
          {joined ? (
            <span className="flex items-center gap-1.5 text-[13.5px] leading-[18px] text-ink" role="status">
              <span className="text-pass">
                <Icon name="check" />
              </span>
              {joined} is connected
            </span>
          ) : phones.length ? null : (
            <GetTheApp />
          )}
        </div>
      )}

      {problem ? (
        <p className="text-[12px] leading-4 text-pretty text-fail" role="alert">
          {problem}
        </p>
      ) : null}

      {removing ? (
        <ConfirmDialog
          title={`Remove ${removing.name}?`}
          confirmLabel="Remove"
          onConfirm={() => {
            run(() => removePhone(removing.id));
            setRemoving(null);
          }}
          onCancel={() => setRemoving(null)}
        >
          It stops seeing your parts right away. To use it again, make a new code.
        </ConfirmDialog>
      ) : null}

      <UseAnother />
    </section>
  );
}
