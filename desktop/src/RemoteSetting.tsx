import { useState, type ReactNode } from "react";
import { Button, ConfirmDialog, relativeTime } from "@nurb/ui";
import { closeRemote, openRemote, remoteAddress, risk, serveCommand, STOP_COMMAND, type RemoteAccess } from "./remoteAccess";

type Props = {
  serve: { url: string; port: number; token: string };
  remote: RemoteAccess;
  onChange: (remote: RemoteAccess) => void;
  // Settings' own row for text to copy, so these match the commands above them.
  row: (label: string, text: string) => ReactNode;
};

/** Settings > Connect: let an agent on another device in, over Tailscale. */
export default function RemoteSetting({ serve, remote, onChange, row }: Props) {
  const [settingUp, setSettingUp] = useState(false);
  const [host, setHost] = useState(remote.host ?? "");
  // Held here and nowhere else, so it is gone once the person leaves this page.
  const [token, setToken] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replacing, setReplacing] = useState(false);
  const [stopped, setStopped] = useState(false);

  const run = async (work: () => Promise<RemoteAccess>) => {
    setBusy(true);
    setError(null);
    try {
      const { token: made, ...next } = await work();
      setToken(made ?? null);
      setStopped(!next.on);
      setSettingUp(false);
      onChange(next);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const used = remote.last_used ? `Last used ${relativeTime(remote.last_used)}` : "Not used yet";

  return (
    <div className="flex flex-col gap-3.5 border-t border-line-soft pt-4.5">
      <div className="flex items-start justify-between gap-6">
        <div className="flex min-w-0 flex-col gap-1 text-[13.5px] leading-[18px] text-pretty">
          <span className="font-semibold text-ink">Use nurb from another device with Tailscale</span>
          {remote.on ? (
            <span className="flex items-center gap-1.5 text-caption text-muted" role="status">
              <span className="size-1.5 shrink-0 rounded-full bg-pass" />
              On · {used}
            </span>
          ) : (
            <span className="text-muted">Let an agent on your phone or another computer make and open parts here, over your own Tailscale network.</span>
          )}
        </div>
        {remote.on ? (
          <div className="flex shrink-0 gap-1.5">
            <Button disabled={busy} onClick={() => setReplacing(true)}>
              Replace token
            </Button>
            <Button disabled={busy} onClick={() => void run(() => closeRemote(serve))}>
              Turn off
            </Button>
          </div>
        ) : settingUp ? null : (
          <Button className="shrink-0" onClick={() => setSettingUp(true)}>
            Set up
          </Button>
        )}
      </div>

      {remote.on || settingUp ? <p className="text-[13.5px] leading-[18px] text-pretty text-ink">{risk(remote.walled)}</p> : null}

      {!remote.on && settingUp ? (
        <form
          className="flex flex-col gap-1.5"
          onSubmit={(event) => {
            event.preventDefault();
            if (host.trim() && !busy) void run(() => openRemote(serve, host));
          }}
        >
          <label htmlFor="remote-host" className="text-label text-muted">
            This computer's full name in Tailscale. It ends in .ts.net
          </label>
          <div className="flex items-center gap-2.5">
            <input
              id="remote-host"
              value={host}
              onChange={(event) => setHost(event.target.value)}
              placeholder="my-computer.tail1234.ts.net"
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="off"
              autoFocus
              className="h-7 min-w-0 flex-1 rounded-[3px] border border-line bg-transparent px-2.5 font-mono text-[11px] text-ink placeholder:text-faint focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
            />
            <Button
              onClick={() => {
                setSettingUp(false);
                setError(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="accent" disabled={!host.trim() || busy}>
              Turn on
            </Button>
          </div>
        </form>
      ) : null}

      {remote.on && remote.host ? (
        <div className="flex flex-col gap-2.5">
          {token ? row("Token. Copy it now, because nurb won't show it again", token) : null}
          <div className="flex flex-col gap-1.5">
            {row("Run this once on this computer", serveCommand(serve.port))}
            <p className="text-[12px] leading-4 text-pretty text-muted">
              Use it exactly as written. Other ways to forward, like Tailscale Funnel or --tcp, can open all of nurb to other people without a token.
            </p>
          </div>
          {row("Address to add on the other device, with the token", remoteAddress(remote.host))}
        </div>
      ) : null}

      {stopped && !remote.on && !settingUp ? row("Off. To stop Tailscale from forwarding to nurb too, run this", STOP_COMMAND) : null}

      {error ? (
        <p className="text-[12px] leading-4 text-pretty text-fail" role="alert">
          {error}
        </p>
      ) : null}

      {replacing ? (
        <ConfirmDialog
          title="Replace the token?"
          confirmLabel="Replace token"
          onConfirm={() => {
            setReplacing(false);
            void run(() => openRemote(serve, remote.host!));
          }}
          onCancel={() => setReplacing(false)}
        >
          The old one stops working right away, and anything connected with it is cut off.
        </ConfirmDialog>
      ) : null}
    </div>
  );
}
