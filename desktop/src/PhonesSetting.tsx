import { useEffect, useState } from "react";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Button, ConfirmDialog, cue, Icon, relativeTime } from "@nurb/ui";
import { offerCode, readLoginItem, removePhone, setLoginItem, squaresPath, timeLeft, withdrawCode, type Phone, type PhonesState } from "./phones";

function seen(phone: Phone): string {
  return phone.connected ? "Connected now" : `Last seen ${relativeTime(new Date(phone.lastSeen).toISOString())}`;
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

/** Settings > Phones: the code to scan, and the phones that have. */
export default function PhonesSetting({ state }: { state: PhonesState }) {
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
        <h2 className="font-display text-[17px] leading-[22px] tracking-tight text-ink">Phones</h2>
        <p className="text-[13.5px] leading-[18px] text-pretty text-muted">
          Make and see parts on an iPhone or iPad, wherever you are. This computer does the work, so keep it awake. While a phone is paired, closing or quitting nurb leaves it running in the system tray or menu bar. Quit it for good from there.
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
                Open nurb on your phone, choose Connect my computer, and point the camera here. No camera? Copy the link and paste it on the phone.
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
            Connect a phone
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
          It stops seeing your parts right away. To use it again, scan a new code.
        </ConfirmDialog>
      ) : null}
    </section>
  );
}
