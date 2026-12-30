import { systemVersion } from "./platform";
import ExecutionPermissions from "./ExecutionPermissions";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Channel, invoke } from "@tauri-apps/api/core";
import { homeDir } from "@tauri-apps/api/path";
import { openUrl } from "@tauri-apps/plugin-opener";
import { TaskSteps } from "@nurb/ui";
import EngineFile from "./EngineFile";
import SetupFailed from "./SetupFailed";
import type { ReadyUpdate } from "./UpdateFirst";
import WrongMac from "./WrongMac";
import { engineFailure, type EngineFailure } from "./engineFailure";
import { whenBackOnline } from "./backOnline";
import { isOffline, setupReportUrl } from "./setupReport";
import { AIChoices, choiceName, FirstRunPanel } from "./ConnectAI";

type ProvisionEvent =
  | { kind: "stage"; stage: string }
  | { kind: "detail"; line: string };

// Stage ids arrive from provision.rs; the copy lives here. Hobbyist words
// only: no Python, no venv, no npm.
const STAGE_COPY: Record<string, string> = {
  python: "Getting things ready",
  deps: "Downloading the CAD engine",
  warmup: "Preparing the CAD engine",
  chat: "Setting up the AI assistant",
};

// Sheet 23: the four stages as a checklist, in the order provision.rs runs
// them. The short label is what the row shows; STAGE_COPY is the sentence
// under the bar.
const STAGES = [
  { id: "python", label: "Runtime" },
  { id: "deps", label: "Engine" },
  { id: "warmup", label: "Warm-up" },
  { id: "chat", label: "Chat" },
];

/// First-launch provisioning screen. Mounts once, starts the install, and
/// hands the window back the moment the environment is healthy.
export default function Setup({
  onDone,
  repair = false,
  picker,
  update,
  updateCard,
}: {
  // The person already chose Try again, so what is missing is downloaded at once.
  repair?: boolean;
  onDone: () => void;
  // On a first install the AI is picked while the engine downloads; its sign-in
  // starts the moment setup finishes. Absent on a repair or an update.
  picker?: { picked: string | null; onPick: (id: string) => void };
  // Only the main window offers an update otherwise, and nobody gets there without setup.
  update?: ReadyUpdate;
  // Offers the same update while setup is running.
  updateCard?: ReactNode;
}) {
  const [stage, setStage] = useState<string | null>(null);
  const [line, setLine] = useState("");
  const [error, setError] = useState<EngineFailure | null>(null);
  const [repeated, setRepeated] = useState(false);
  // The step this try has reached, and the one the last failed try stopped at.
  const reached = useRef<string | null>(null);
  const stoppedAt = useRef<string | null>(null);
  const started = useRef(false);
  // The Intel nurb on an Apple chip, before anything is downloaded for it.
  const [wrongMac, setWrongMac] = useState(false);

  const start = async (asked: boolean) => {
    setError(null);
    setStage(null);
    setLine("");
    reached.current = "";
    const channel = new Channel<ProvisionEvent>();
    channel.onmessage = (event) => {
      if (event.kind === "stage") {
        reached.current = event.stage;
        setStage(event.stage);
        setLine("");
      } else {
        setLine(event.line);
      }
    };
    try {
      await invoke("provision", { asked, onEvent: channel });
      onDone();
    } catch (e) {
      setRepeated(stoppedAt.current === reached.current);
      stoppedAt.current = reached.current;
      setError(engineFailure(e));
    }
  };

  // Opens a bug report with the error, app version, operating-system version, and
  // architecture already filled in, so a failed setup never sends anyone
  // hunting through logs.
  const report = async () => {
    let version = "";
    try {
      const about = await invoke<{
        appVersion: string;
        nurbVersion: string;
        occtVersion: string | null;
        osVersion: string;
        arch: string;
      }>("about_info");
      version = [
        `app ${about.appVersion}`,
        `CAD engine ${about.nurbVersion}`,
        about.occtVersion ? `OCCT ${about.occtVersion}` : null,
        `${systemVersion(about.osVersion)} (${about.arch})`,
      ]
        .filter(Boolean)
        .join("\n");
    } catch {
      // The report is still useful without version info.
    }
    const home = await homeDir().catch(() => "");
    openUrl(setupReportUrl(version, error?.message ?? "", home));
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void invoke<boolean>("wrong_mac")
      .catch(() => false)
      .then((wrong) => (wrong ? setWrongMac(true) : start(repair)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const offline = Boolean(error && isOffline(error.message) && !update?.installing);
  useEffect(() => (offline ? whenBackOnline(() => void start(true)) : undefined), [offline]);

  // Before the first stage event the first row is the one in flight.
  const current = Math.max(0, STAGES.findIndex((s) => s.id === stage));

  if (wrongMac) {
    return (
      <FirstRunPanel label="Setting up" updateCard={updateCard}>
        <WrongMac
          onAnyway={() => {
            setWrongMac(false);
            void start(repair);
          }}
        />
      </FirstRunPanel>
    );
  }

  if (error?.file) {
    return (
      <FirstRunPanel label="Setting up">
        <EngineFile file={error.file} onRetry={() => void start(true)} update={update} />
      </FirstRunPanel>
    );
  }

  if (error) {
    return (
      <FirstRunPanel label="Setting up">
        <SetupFailed message={error.message} repeated={repeated} update={update} steps={STAGES} current={current} onRetry={() => void start(true)} onReport={() => void report()} />
      </FirstRunPanel>
    );
  }

  return (
    <FirstRunPanel label={picker ? "Getting ready" : "Setting up"} updateCard={updateCard}>
      {picker ? (
        <>
          <h1 className="font-display mt-5 text-[22px] leading-7 tracking-[-0.02em] text-ink">Which AI should do the modeling?</h1>
          <p className="mt-2 text-[14px] leading-[22px] text-ink-soft">
            nurb uses an AI account you already have. Sign in once and it stays signed in. The CAD engine downloads while you pick.
          </p>
          <div className="mt-3"><ExecutionPermissions /></div>
          <div className="mt-6">
            <AIChoices picked={picker.picked} onPick={picker.onPick} action={(id) => (id === picker.picked ? "Picked" : "Sign in")} />
          </div>
          <p className="mt-3 px-0.5 text-[13px] leading-5 text-muted">
            {picker.picked
              ? `${choiceName(picker.picked)}'s sign-in opens as soon as the engine is ready.`
              : "No AI account? Pick ChatGPT and choose Sign up. It's free."}
          </p>
        </>
      ) : (
        <>
          <h1 className="font-display mt-5 text-[22px] leading-7 tracking-[-0.02em] text-ink">Setting up your workshop</h1>
          <p className="mt-2 text-[14px] leading-[22px] text-ink-soft">Takes a minute the first time. Your parts stay on this computer.</p>
          <div className="mt-3"><ExecutionPermissions /></div>
          <TaskSteps
            className="mt-6"
            label="Setup progress"
            steps={STAGES}
            current={current}
          />
        </>
      )}
      <div className="mt-5 flex flex-col">
        <div className="relative h-[3px] shrink-0 overflow-hidden rounded-full bg-line-soft">
          <div className="animate-slide absolute top-0 left-0 h-[3px] w-24 rounded-full bg-accent" />
        </div>
        <p className="mt-3 font-mono text-[10.5px] leading-[14px] font-medium text-muted">
          {`${STAGE_COPY[stage ?? ""] ?? "Checking what's installed"}…`}
        </p>
        {/* The installer's own output, under the sentence rather than in
            place of it, so the hobbyist words are always the ones on top. */}
        {line ? (
          <p className="mt-1 truncate font-mono text-[10.5px] leading-[14px] text-faint">{line}</p>
        ) : null}
      </div>
    </FirstRunPanel>
  );
}
