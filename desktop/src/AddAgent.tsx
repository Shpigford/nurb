import { desktopPlatform } from "./platform";
import { useEffect, useState, type ReactNode } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Button, IconButton, PanelStrip, useModal } from "@nurb/ui";
import { AGENT_LABEL } from "./Chat";

type MissingAgent = {
  id: string;
  label: string;
  note: string;
  install: string | null;
};

type Props = {
  // The supported agents that are not on this computer, each with its vendor's installer.
  missing: MissingAgent[];
  onClose: () => void;
};

// The raised 56px row every agent in this dialog opens with.
function AgentRow({
  name,
  status,
  action,
}: {
  name: string;
  status: string;
  action: ReactNode;
}) {
  return (
    <div className="flex h-14 shrink-0 items-center justify-between rounded-[6px] bg-raised px-4">
      <div className="flex flex-col gap-[3px]">
        <div className="text-label text-ink">{name}</div>
        <div className="text-caption text-muted">{status}</div>
      </div>
      {action}
    </div>
  );
}

/// The agents missing from this computer, each with its vendor's install line.
export default function AddAgent({ missing, onClose }: Props) {
  const over = useModal<HTMLDivElement>();
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      ref={over}
      className="modal-over fixed inset-0 z-50 flex items-center justify-center bg-scrim/30 p-6"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        className="panel flex max-h-full w-[520px] flex-col overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Add an agent"
      >
        <PanelStrip
          label="Add an agent"
          inset={14}
          trailing={<IconButton icon="xmark" label="Close" onClick={onClose} className="-mr-2" />}
        />
        <div className="flex flex-col gap-4 overflow-y-auto px-5 pt-5 pb-1">
          <p className="text-[14px] leading-5 text-ink-soft">
            nurb talks to the coding agent you already use. Pick one.
          </p>

          {missing.map((agent) => (
            <div className="flex flex-col gap-2.5" key={agent.id}>
              <AgentRow
                name={AGENT_LABEL[agent.id] ?? agent.label}
                status={agent.note}
                action={
                  agent.install ? (
                    <Button onClick={() => setShown(shown === agent.id ? null : agent.id)}>
                      {shown === agent.id ? "Hide" : "Show how"}
                    </Button>
                  ) : null
                }
              />
              {agent.install && shown === agent.id ? (
                <div className="flex flex-col gap-2 px-4">
                  <p className="text-[12px] leading-4 text-muted">
                    {agent.id === "opencode"
                      ? `Install it from ${desktopPlatform === "windows" ? "PowerShell" : "the terminal"}, connect a provider with opencode auth login, then come back here.`
                      : `Install it from ${desktopPlatform === "windows" ? "PowerShell" : "the terminal"}, then come back here and sign in.`}
                  </p>
                  <code className="rounded-[6px] bg-raised px-3.5 py-2.5 font-mono text-[11px] leading-4 break-all text-ink-soft">
                    {agent.install}
                  </code>
                </div>
              ) : null}
            </div>
          ))}

          {missing.length === 0 ? (
            <p className="text-[13.5px] leading-[18px] text-muted">
              Every agent nurb works with is already on this computer.
            </p>
          ) : null}

          <p className="text-[13.5px] leading-[18px] text-muted">
            Using one that isn't here?{" "}
            <button
              type="button"
              className="text-accent-ink underline underline-offset-2 transition-colors hover:text-accent"
              onClick={() => openUrl("https://github.com/Shpigford/nurb/issues/new?template=feature_request.yml").catch(() => {})}
            >
              Ask us for it.
            </button>
          </p>
        </div>
        <div className="flex shrink-0 items-center justify-end gap-2 px-5 pt-4 pb-5">
          <Button size="md" className="px-3.5" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
