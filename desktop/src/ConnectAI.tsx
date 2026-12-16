import { useGuidance } from "./study/Guidance";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import { brand, Button } from "@nurb/ui";
import WindowControls from "./WindowControls";

export type AgentChoiceStatus = { id: string; installed: boolean; loggedIn: boolean | null };

// The three a hobbyist is most likely to already have, cheapest first. Everything
// else stays in the conversation's agent menu.
const CHOICES: { id: string; name: string; note: string; free?: boolean }[] = [
  { id: "codex", name: "ChatGPT", note: "A free account works. Plus makes more parts a day.", free: true },
  { id: "claude", name: "Claude", note: "Needs Claude Pro or Max, from $20 a month." },
  { id: "antigravity", name: "Antigravity", note: "From Google. Any Google account, with a weekly limit.", free: true },
];

export const choiceName = (id: string) => CHOICES.find((choice) => choice.id === id)?.name ?? id;

/// Whether the first-run picker still has a job: nothing is signed in, and the
/// person has not chosen to look around first.
export function needsConnect(statuses: AgentChoiceStatus[]) {
  if (statuses.some((status) => status.loggedIn === true)) return false;
  try {
    return localStorage.getItem(SKIPPED) === null;
  } catch {
    return true;
  }
}

const SKIPPED = "nurb-connect-skipped";

/// The rows themselves. During setup a click only picks, and the sign-in starts
/// the moment setup finishes; afterwards a click signs in straight away.
export function AIChoices({
  picked,
  onPick,
  action,
}: {
  picked: string | null;
  onPick: (id: string) => void;
  action: (id: string) => string;
}) {
  const study = useGuidance();
  return (
    <div className="flex flex-col gap-2">
      {CHOICES.map((choice) => {
        const chosen = picked === choice.id;
        const result = study.onboarding(choice.id);
        return (
          <div
            key={choice.id}
            className={`flex min-h-16 shrink-0 items-center gap-3.5 rounded-[8px] py-2.5 pr-3.5 pl-4 ${
              chosen ? "bg-ground shadow-[inset_0_0_0_1.5px_var(--color-accent)]" : "bg-raised"
            }`}
          >
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[15px] leading-5 font-semibold text-ink">{choice.name}</span>
                {choice.free ? (
                  <span className="rounded-[3px] bg-pass-wash px-1.5 py-0.5 font-mono text-[9.5px] leading-3 font-semibold tracking-[0.1em] text-pass">
                    FREE TO START
                  </span>
                ) : null}
              </div>
              <span className="truncate text-[13px] leading-[18px] text-muted">{choice.note}</span>
              {result && (
                <button type="button" className="mt-0.5 max-w-full truncate self-start text-left text-xs leading-4 font-medium text-accent-ink hover:underline" onClick={() => study.open("results")}>
                  {result} →
                </button>
              )}
            </div>
            <Button variant={chosen || (!picked && choice.id === study.suggested) ? "accent" : "outline"} size="md" onClick={() => onPick(choice.id)}>
              {action(choice.id)}
            </Button>
          </div>
        );
      })}
    </div>
  );
}

/// The screen between setup and the app when no AI is signed in yet. It signs
/// in whatever was picked during setup without asking again.
export default function ConnectAI({
  statuses,
  pending,
  onSignIn,
  onConnected,
  onRefresh,
}: {
  statuses: AgentChoiceStatus[];
  pending: string | null;
  onSignIn: (id: string) => Promise<boolean>;
  onConnected: (id: string) => void;
  onRefresh: () => Promise<void>;
}) {
  const [active, setActive] = useState<string | null>(null);
  const [step, setStep] = useState<"installing" | "signing-in" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const attempt = useRef(0);

  const connect = async (id: string) => {
    const mine = ++attempt.current;
    setActive(id);
    setError(null);
    try {
      if (!statuses.find((status) => status.id === id)?.installed) {
        setStep("installing");
        await invoke("agent_install", { agent: id });
        await onRefresh();
      }
      if (mine !== attempt.current) return;
      setStep("signing-in");
      if (await onSignIn(id)) onConnected(id);
    } catch (e) {
      // A cancelled sign-in fails on purpose; only the attempt still on screen reports.
      if (mine === attempt.current) setError(String(e).replace(/^Error: /, ""));
    } finally {
      if (mine === attempt.current) setStep(null);
    }
  };

  const cancel = async () => {
    attempt.current++;
    setActive(null);
    setStep(null);
    setError(null);
    await invoke("agent_login_cancel").catch(() => {});
  };

  const again = async (id: string) => {
    await cancel();
    void connect(id);
  };

  const started = useRef(false);
  useEffect(() => {
    if (started.current || !pending) return;
    started.current = true;
    void connect(pending);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pending]);

  const name = active ? choiceName(active) : "";
  const skip = () => {
    try {
      localStorage.setItem(SKIPPED, "1");
    } catch {
      // Without storage the picker comes back next launch, which is fine.
    }
    onConnected("");
  };

  return (
    <FirstRunPanel label="Connect an AI">
      {active && step ? (
        <>
          <h1 className="font-display mt-5 text-[22px] leading-7 tracking-[-0.02em] text-ink">
            {step === "installing" ? `Installing ${name}` : `Finish signing in to ${name}`}
          </h1>
          <p className="mt-2 text-[14px] leading-[22px] text-ink-soft">
            {step === "installing"
              ? "This takes about fifteen seconds. Then your browser opens to sign in."
              : `We opened ${name}'s sign-in page in your browser. Once you're in, this window moves on by itself.`}
          </p>
          <div className="mt-6 flex h-14 items-center gap-3 rounded-[8px] bg-raised px-4">
            <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-accent" aria-hidden="true" />
            <span className="flex-1 text-[14px] text-ink">{step === "installing" ? "Installing…" : `Waiting for ${name}…`}</span>
            {step === "signing-in" ? (
              <button type="button" className="text-[13px] font-medium text-accent-ink hover:text-accent" onClick={() => void again(active)}>
                Open it again
              </button>
            ) : null}
          </div>
          {active === "codex" && step === "signing-in" ? (
            <p className="mt-3 text-[13px] leading-5 text-muted">No ChatGPT account? Choose Sign up on that page. It's free.</p>
          ) : null}
          <button type="button" className="mt-4 self-start text-[13px] font-medium text-ink-soft hover:text-ink" onClick={() => void cancel()}>
            ← Pick a different AI
          </button>
        </>
      ) : (
        <>
          <h1 className="font-display mt-5 text-[22px] leading-7 tracking-[-0.02em] text-ink">Which AI should do the modeling?</h1>
          <p className="mt-2 text-[14px] leading-[22px] text-ink-soft">
            nurb uses an AI account you already have. Sign in once and it stays signed in.
          </p>
          {error ? (
            <div className="mt-4 rounded-content bg-fail-wash p-3 text-[13px] leading-5 text-ink-soft">{error}</div>
          ) : null}
          <div className="mt-6">
            <AIChoices picked={null} onPick={(id) => void connect(id)} action={() => "Sign in"} />
          </div>
          <div className="mt-3 flex items-center justify-between gap-4 px-0.5">
            <span className="text-[13px] leading-5 text-muted">No AI account? Pick ChatGPT and choose Sign up. It's free.</span>
            <button type="button" className="shrink-0 text-[13px] font-medium text-accent-ink hover:text-accent" onClick={skip}>
              Look around first
            </button>
          </div>
        </>
      )}
    </FirstRunPanel>
  );
}

/// The window behind setup and the picker: one panel on the stage.
export function FirstRunPanel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="relative isolate flex h-dvh flex-col items-center justify-center overflow-hidden bg-stage" data-tauri-drag-region>
      <WindowControls corner />
      <img
        src={brand.authPlane}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[900px] w-[1440px] max-w-none -translate-1/2 select-none"
      />
      <div className="panel flex w-[520px] flex-col overflow-hidden">
        <div className="flex h-[30px] shrink-0 items-center border-b border-line-soft px-4">
          <span className="mono-label chrome text-muted">{label}</span>
        </div>
        <div className="flex flex-col p-7">
          <img src={brand.markSmall} alt="" aria-hidden="true" className="size-10 shrink-0" />
          {children}
        </div>
      </div>
    </div>
  );
}
