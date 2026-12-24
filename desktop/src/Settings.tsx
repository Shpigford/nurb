import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { applicationFolder as folderOf, desktopPlatform, isMac } from "./platform";
import WindowControls, { drawsWindowControls } from "./WindowControls";
import ExecutionPermissions from "./ExecutionPermissions";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { openFileDialog } from "./dialogs";
import { openUrl } from "@tauri-apps/plugin-opener";
import {
  Button,
  FloatingHeader,
  HeaderCell,
  HeaderDivider,
  HeaderStack,
  Icon,
  LoadingButton,
  PanelStrip,
  Stage,
  AddPrinterDialog,
  EditPrinterDialog,
  bedLine,
  cue,
  readSoundPrefs,
  readThemeChoice,
  SegmentedControl,
  setSoundEnabled,
  setSoundVolume,
  setThemeChoice,
  type CustomPrinterInput,
  type ThemeChoice,
  Lockup,
} from "@nurb/ui";
import {
  addCustomSlicer,
  addPrinter,
  createCustomPrinter,
  fetchHardware,
  fetchOwned,
  fetchPrinters,
  removeCustomSlicer,
  removePrinter,
  resetPrinter,
  setDefaultPrinter,
  slicerName,
  updateCustomSlicer,
  updatePrinter,
  type Owned,
  type PrinterProfile,
  type Slicer,
  type SyncStatus,
  type Workshop,
} from "@nurb/workbench/api";
import { connectCommands, maskToken } from "./connect";
import { readCrashReports, setCrashReports } from "./crashReports";
import { syncWindowTheme } from "./windowTheme";
import { setTextSize, TEXT_SIZES, useTextSize } from "./textSize";
import { setSpaceMouse, SPEEDS, turnSpaceMouse, useSpaceMouse } from "./spaceMouse";
import GeminiKeyForm from "./GeminiKeyForm";
import About from "./About";
import PhonesSetting from "./PhonesSetting";
import { onPhones, readPhones, type PhonesState } from "./phones";
import SyncSetting from "./SyncSetting";
import HardwareSetting from "./HardwareSetting";
import ToolsSetting from "./ToolsSetting";
import { useLive } from "@nurb/workbench/live";
import type { HardwareItem } from "@nurb/ui";
import { AGENT_LABEL } from "./Chat";

type SettingsAgent = {
  id: string;
  label: string;
  loggedIn: boolean | null;
  usesGeminiKey: boolean;
  installed: boolean;
  account: string | null;
  detail: string | null;
};

export type SettingsSection = "agents" | "printers" | "tools" | "hardware" | "phones" | "connect" | "general" | "about";

// The nav at the left, in the order a new user meets them.
const SECTIONS: { id: SettingsSection; label: string }[] = [
  { id: "agents", label: "Agents" },
  { id: "printers", label: "Printers" },
  { id: "tools", label: "Tools and materials" },
  { id: "hardware", label: "Hardware" },
  { id: "phones", label: "Devices" },
  { id: "connect", label: "Connect" },
  { id: "general", label: "General" },
  { id: "about", label: "About" },
];

export type AboutInfo = {
  appVersion: string;
  nurbVersion: string;
  occtVersion: string | null;
  osVersion: string;
  arch: string;
};

type Props = {
  // The agents installed on this computer, so signing in lives with the rest of the
  // setup rather than beside the parts.
  agents: SettingsAgent[];
  agentStatusState: "loading" | "ready" | "error";
  signingIn: string | null;
  // The local endpoint an assistant on this computer connects to, once it is up.
  serve: { url: string; port: number; token: string } | null;
  // Versions for the panel strip and the About section. Null until the shell has them.
  about: AboutInfo | null;
  // Optional, so the button only appears once the shell hands it the updater.
  onCheckUpdates?: () => void;
  // Shared sync status so General updates as soon as a window-focus sync finishes.
  syncStatus: SyncStatus | null;
  onSyncStatus: (status: SyncStatus) => void;
  // False while this computer uses another one's engine, whose sync folder is its own.
  ownEngine: boolean;
  // Which section opens first, so the printer row in the rail lands on Printers.
  initialSection?: SettingsSection;
  onSignIn: (id: string) => Promise<boolean>;
  onGeminiKey: (key: string | null) => Promise<void>;
  onSignOut: (id: string) => Promise<void>;
  onMoreAgents: () => void;
  onHome: () => void;
  onClose: () => void;
};

// A section title and the line under it, the pair every block on this screen opens with.
function SectionHead({ title, note }: { title: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="font-display text-[17px] leading-[22px] tracking-tight text-ink">{title}</h2>
      {note ? <p className="text-[13.5px] leading-[18px] text-muted">{note}</p> : null}
    </div>
  );
}

export default function Settings({
  agents,
  agentStatusState,
  signingIn,
  serve,
  about,
  onCheckUpdates,
  syncStatus,
  onSyncStatus,
  ownEngine,
  initialSection = "agents",
  onSignIn,
  onSignOut,
  onGeminiKey,
  onMoreAgents,
  onHome,
  onClose,
}: Props) {
  const [section, setSection] = useState<SettingsSection>(initialSection);
  const [soundPrefs, setSoundPrefs] = useState(readSoundPrefs);
  const [theme, setTheme] = useState(readThemeChoice);
  const textSize = useTextSize();
  const spaceMouse = useSpaceMouse();
  // Null until the shell answers, so the switch never flashes the wrong way.
  const [crashReports, setCrashReportsShown] = useState<boolean | null>(null);
  // The rail's error line is on another screen, so a failed sign-in reports here.
  const [signInError, setSignInError] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState(false);
  // Which agent is signing out, so only its row waits.
  const [signingOut, setSigningOut] = useState<string | null>(null);
  // One key per copyable row, so only the row you pressed says so.
  const [copied, setCopied] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  // The bench. Every mutation answers with the whole list, so the rows update in place.
  const [workshop, setWorkshop] = useState<Workshop | null>(null);
  const printers = workshop?.machines ?? workshop?.printers ?? [];
  const [addingPrinter, setAddingPrinter] = useState(false);
  const [editingPrinter, setEditingPrinter] = useState<PrinterProfile | null>(null);
  const [printerBusy, setPrinterBusy] = useState(false);
  const [printerError, setPrinterError] = useState<string | null>(null);
  const [slicerForm, setSlicerForm] = useState<{ id: string | null; label: string; path: string } | null>(null);
  const [slicerBusy, setSlicerBusy] = useState(false);
  const [slicerError, setSlicerError] = useState<string | null>(null);
  const [hardware, setHardware] = useState<HardwareItem[] | null>(null);
  const [hardwareError, setHardwareError] = useState("");
  const [hardwareRevision, refreshHardware] = useState(0);
  useLive((event) => {
    if (event.kind === "workshop") refreshHardware((n) => n + 1);
  });
  useEffect(() => {
    let live = true;
    fetchHardware().then(
      (said) => {
        if (!live) return;
        setHardware(said.hardware);
        setHardwareError("");
      },
      (e) => { if (live) setHardwareError(String(e)); },
    );
    return () => { live = false; };
  }, [hardwareRevision]);
  const [owned, setOwned] = useState<Owned | null>(null);
  const [ownedError, setOwnedError] = useState("");
  const loadOwned = useCallback(() => {
    fetchOwned().then(
      (said) => { setOwned(said); setOwnedError(""); },
      (e) => setOwnedError(String(e)),
    );
  }, []);
  useEffect(loadOwned, [loadOwned]);
  // A tool saved from a chat, and an engine that came back.
  useLive((event) => { if (event.kind === "tools" || event.kind === "workshop" || !event.id) loadOwned(); });
  // Null until the shell has read its list, which leaves the section out of the nav.
  const [phones, setPhones] = useState<PhonesState | null>(null);
  // One object so the rows read from a single non-null value.
  const connect = serve ? { ...connectCommands(serve), token: serve.token } : null;
  // The nav's trailing captions, present only once there is an answer to show.
  const signedIn = agents.filter((agent) => agent.loggedIn).length;
  const counts: Partial<Record<SettingsSection, string>> = {
    agents: agentStatusState === "ready" ? `${signedIn}/${agents.length}` : undefined,
    printers: workshop ? String(printers.length) : undefined,
    tools: owned ? String(owned.tools.length + owned.materials.length + owned.printers.length) : undefined,
    hardware: hardware ? String(hardware.length) : undefined,
    phones: phones?.phones.length ? String(phones.phones.length) : undefined,
  };

  useEffect(() => {
    let live = true;
    fetchPrinters()
      .then((said) => live && setWorkshop(said))
      .catch((e) => live && setPrinterError(e instanceof Error ? e.message : String(e)));
    return () => {
      live = false;
    };
  }, []);

  useEffect(() => {
    let live = true;
    const off = onPhones((state) => live && setPhones(state));
    readPhones().then((state) => live && setPhones(state), () => {});
    return () => {
      live = false;
      void off.then((stop) => stop());
    };
  }, []);

  const printerAction = async (run: () => Promise<Workshop>) => {
    setPrinterBusy(true);
    setPrinterError(null);
    try {
      setWorkshop(await run());
      setAddingPrinter(false);
      setEditingPrinter(null);
    } catch (e) {
      setPrinterError(e instanceof Error ? e.message : String(e));
    } finally {
      setPrinterBusy(false);
    }
  };

  const slicerAction = async (run: () => Promise<Workshop>) => {
    setSlicerBusy(true);
    setSlicerError(null);
    try {
      setWorkshop(await run());
      setSlicerForm(null);
    } catch (e) {
      setSlicerError(e instanceof Error ? e.message : String(e));
    } finally {
      setSlicerBusy(false);
    }
  };

  const chooseSlicerApp = async () => {
    setSlicerError(null);
    try {
      const picked = await openFileDialog({
        title: "Choose a slicer application",
        defaultPath: isMac ? "/Applications" : undefined,
        filters: isMac
          ? [{ name: "Applications", extensions: ["app"] }]
          : desktopPlatform === "windows"
            ? [{ name: "Executables", extensions: ["exe"] }]
            : undefined,
      });
      if (typeof picked !== "string" || !picked) return;
      const base = picked.split(/[\\/]/).filter(Boolean).pop() ?? "";
      const inferred = base.replace(/\.(app|exe|appimage)$/i, "");
      setSlicerForm((prev) =>
        prev ? { ...prev, path: picked, label: prev.label.trim() ? prev.label : inferred } : prev
      );
    } catch (e) {
      setSlicerError(e instanceof Error ? e.message : String(e));
    }
  };

  const slicerChoices = (workshop?.slicers ?? [])
    .filter((s) => !s.missing)
    .map((s) => ({ name: s.name, label: slicerName(s.name, s.label) }));

  const slicerLabelOf = (id?: string | null) => {
    if (!id) return null;
    const found = workshop?.slicers.find((s) => s.name === id);
    return slicerName(id, found?.label);
  };

  const copy = (key: string, text: string) => {
    writeText(text).then(() => {
      setCopied(key);
      setTimeout(() => setCopied((current) => (current === key ? null : current)), 1500);
    });
  };

  // A call rather than a component, so pressing it does not remount the button.
  const copyButton = (name: string, text: string) => (
    <Button aria-live="polite" onClick={() => copy(name, text)}>
      {copied === name ? "Copied" : "Copy"}
    </Button>
  );

  // Both controls preview a cue, so the choice is audible where it is made.
  useEffect(() => {
    readCrashReports().then(setCrashReportsShown, () => setCrashReportsShown(null));
  }, []);

  const toggleCrashReports = (on: boolean) => {
    setCrashReportsShown(on);
    setCrashReports(on).catch(() => setCrashReportsShown(!on));
  };

  const toggleSound = (on: boolean) => {
    setSoundEnabled(on);
    setSoundPrefs((prefs) => ({ ...prefs, enabled: on }));
    if (on) cue("ready");
  };

  const changeVolume = (volume: number) => {
    setSoundVolume(volume);
    setSoundPrefs((prefs) => ({ ...prefs, volume }));
    if (soundPrefs.enabled) cue("ready");
  };

  // A command and the button that copies it: label, raised block, action.
  const commandRow = (label: string, command: string, action?: ReactNode) => (
    <div className="flex flex-col gap-1.5">
      <div className="text-label text-muted">{label}</div>
      <div className="flex items-center gap-2.5">
        <code className="grow overflow-hidden rounded-[6px] bg-raised px-3 py-2 font-mono text-[11px] leading-4 break-all text-ink-soft">
          {command}
        </code>
        {action}
        {copyButton(label, command)}
      </div>
    </div>
  );

  return (
    <Stage
      dragRegion
      header={
        <FloatingHeader
          dragRegion
          end={drawsWindowControls ? <WindowControls /> : undefined}
          cells={
            <>
              {isMac && <div className="h-full w-[92px] shrink-0" data-tauri-drag-region />}
              <HeaderDivider />
              <HeaderCell>
                <Lockup onNavigate={onHome} />
              </HeaderCell>
              <HeaderDivider />
              <button
                type="button"
                onClick={onClose}
                className="chrome text-label flex h-full items-center gap-2 px-4 text-muted transition-colors hover:text-ink"
              >
                <Icon name="chevron-left" />
                Library
              </button>
              <HeaderDivider />
              <HeaderStack label="nurb" value="Settings" />
            </>
          }
        />
      }
    >
      <div className="flex min-h-0 flex-1">
        <div className="panel mx-auto flex max-h-[860px] w-full max-w-[920px] flex-col overflow-hidden">
          <PanelStrip label="Settings" trailing={about ? `nurb ${about.appVersion}` : undefined} />

          <div className="flex min-h-0 flex-1">
            <nav
              aria-label="Settings sections"
              className="flex w-[212px] shrink-0 flex-col gap-0.5 border-r border-line-soft px-2.5 py-3.5"
            >
              {SECTIONS.filter((entry) => entry.id !== "phones" || phones).map((entry) => {
                const selected = entry.id === section;
                return (
                  <button
                    type="button"
                    key={entry.id}
                    aria-current={selected ? "page" : undefined}
                    onClick={() => setSection(entry.id)}
                    className={`flex h-[30px] w-full shrink-0 cursor-default items-center gap-2 rounded-[3px] px-2.5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent ${
                      selected ? "bg-raised" : "hover:bg-raised/60"
                    }`}
                  >
                    <span className="text-label min-w-0 flex-1 truncate text-left text-ink">
                      {entry.label}
                    </span>
                    {entry.id === "general" && syncStatus?.problems.length ? (
                      <span className="size-1.5 shrink-0 rounded-full bg-fail" aria-label="Sync needs attention" />
                    ) : null}
                    {counts[entry.id] ? (
                      <span className="text-caption shrink-0 text-muted">{counts[entry.id]}</span>
                    ) : null}
                  </button>
                );
              })}
            </nav>

            <div className="min-w-0 flex-1 overflow-y-auto">
              {section === "agents" ? (
                <section className="flex flex-col gap-3.5 px-7 py-5.5">
                  <SectionHead
                    title="Agents"
                    note="The agent does the modeling. Sign in once; it stays signed in until you sign out."
                  />
                  {agentStatusState === "loading" && (
                    <p className="text-label text-muted" role="status">
                      Checking agents
                    </p>
                  )}
                  {agentStatusState === "error" && (
                    <p className="text-label text-fail" role="alert">
                      Could not check the agents
                    </p>
                  )}
                  {agentStatusState === "ready" && (
                    <>
                      <div className="flex flex-col">
                        {agents.map((agent, index) => {
                          const google = agent.id === "antigravity";
                          if (google && editingKey) {
                            return (
                              <GeminiKeyForm
                                key={agent.id}
                                installed={agent.installed}
                                busy={signingIn !== null || signingOut !== null}
                                onSave={async (key) => {
                                  await onGeminiKey(key);
                                  setEditingKey(false);
                                }}
                                onCancel={() => setEditingKey(false)}
                              />
                            );
                          }
                          const identity = agent.loggedIn
                            ? [agent.account, agent.detail].filter(Boolean).join(" · ") || null
                            : agent.id === "opencode" && agent.loggedIn === false
                              ? "Run opencode auth login in your terminal"
                              : null;
                          return (
                            <div
                              key={agent.id}
                              className={`flex h-12 shrink-0 items-center justify-between gap-4 ${
                                index === agents.length - 1 ? "" : "border-b border-line-soft"
                              }`}
                            >
                              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                                <span className="truncate text-label text-ink">
                                  {AGENT_LABEL[agent.id] ?? agent.label}
                                </span>
                                {identity ? (
                                  <span
                                    className="truncate font-mono text-[10.5px] leading-4 text-muted"
                                    title={identity}
                                  >
                                    {identity}
                                  </span>
                                ) : null}
                              </div>
                              {google && (
                                <Button
                                  variant="ghost"
                                  disabled={signingIn !== null || signingOut !== null}
                                  onClick={() => {
                                    setSignInError(null);
                                    setEditingKey(true);
                                  }}
                                >
                                  {agent.usesGeminiKey ? "Change key" : "Use API key"}
                                </Button>
                              )}
                              {agent.usesGeminiKey ? (
                                <Button
                                  disabled={signingIn !== null || signingOut !== null}
                                  onClick={async () => {
                                    setSignInError(null);
                                    try {
                                      await onGeminiKey(null);
                                    } catch (e) {
                                      setSignInError(String(e));
                                    }
                                  }}
                                >
                                  {signingIn === agent.id ? "Removing" : "Remove key"}
                                </Button>
                              ) : agent.loggedIn === false ? (
                                agent.id === "opencode" ? (
                                  <Button
                                    aria-live="polite"
                                    className="min-w-[100px] justify-center"
                                    onClick={() => copy("opencode-login", "opencode auth login")}
                                  >
                                    {copied === "opencode-login" ? "Copied" : "Copy command"}
                                  </Button>
                                ) : (
                                  <LoadingButton
                                    label={agent.id === "own" ? "Set up" : google ? "Sign in with Google" : "Sign in"}
                                    pendingLabel={agent.id === "own" ? "Setting up" : "Signing in"}
                                    successLabel={agent.id === "own" ? "Ready" : "Signed in"}
                                    errorLabel="Try again"
                                    disabled={signingIn !== null && signingIn !== agent.id}
                                    onAction={async () => {
                                      setSignInError(null);
                                      let signed: boolean;
                                      try {
                                        signed = await onSignIn(agent.id);
                                      } catch (e) {
                                        setSignInError(String(e));
                                        throw e;
                                      }
                                      // The key prompt was closed without a key, so
                                      // nothing was signed in and the button says so.
                                      if (!signed) throw new Error("No key");
                                      cue("success");
                                    }}
                                  />
                                )
                              ) : agent.loggedIn ? (
                                <span className="flex shrink-0 items-center gap-4">
                                  {agent.id === "own" ? (
                                    <button
                                      type="button"
                                      disabled={signingIn !== null}
                                      onClick={() => onSignIn("own").catch(() => {})}
                                      className="chrome text-caption text-accent-ink transition-colors hover:text-accent disabled:opacity-50"
                                    >
                                      Change
                                    </button>
                                  ) : (
                                    <span className="btn-label flex items-center gap-1.5 text-pass">
                                      <Icon name="check" />
                                      Signed in
                                    </span>
                                  )}
                                  {/* Signing out is how a different account gets in. OpenCode manages
                                      multiple providers interactively, so sign-out stays in its CLI. */}
                                  {agent.id !== "opencode" ? (
                                    <button
                                      type="button"
                                      disabled={signingOut !== null || signingIn !== null}
                                      onClick={async () => {
                                        setSignInError(null);
                                        setSigningOut(agent.id);
                                        try {
                                          await onSignOut(agent.id);
                                        } catch (e) {
                                          setSignInError(String(e));
                                        } finally {
                                          setSigningOut(null);
                                        }
                                      }}
                                      className="chrome text-caption text-faint transition-colors hover:text-fail disabled:opacity-50"
                                    >
                                      {signingOut === agent.id
                                        ? agent.id === "own" ? "Removing" : "Signing out"
                                        : agent.id === "own"
                                          ? "Remove"
                                          : "Sign out"}
                                    </button>
                                  ) : null}
                                </span>
                              ) : (
                                <span className="btn-label shrink-0 text-muted" title={agent.detail ?? undefined}>
                                  Status unknown
                                </span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                      <button
                        type="button"
                        className="chrome text-label self-start text-accent-ink transition-colors hover:text-accent"
                        onClick={onMoreAgents}
                      >
                        + Add an agent
                      </button>
                    </>
                  )}
                  {signInError && (
                    <p className="text-label text-fail" role="alert">
                      {signInError}
                    </p>
                  )}
                </section>
              ) : null}

              {section === "tools" ? (
                <section className="flex flex-col gap-7 px-7 py-6">
                  <div className="flex flex-col gap-[3px]">
                    <h2 className="font-display text-[17px] leading-6 text-ink">Tools and materials</h2>
                    <p className="text-[13px] leading-5 text-ink-soft">nurb uses these when it picks how to make each piece.</p>
                  </div>
                  {owned && <ToolsSetting owned={owned} take={setOwned} here={ownEngine} onPrinters={() => setSection("printers")} />}
                  {ownedError && <p role="alert" className="text-fail">{ownedError}</p>}
                </section>
              ) : null}

              {section === "hardware" ? (
                <section className="flex flex-col gap-3.5 px-7 py-5.5">
                  <HardwareSetting agents={agents} checking={agentStatusState === "loading"} onAgents={() => setSection("agents")} items={hardware} take={setHardware} />
                  {hardwareError && <p role="alert" className="text-fail">{hardwareError}</p>}
                </section>
              ) : null}

              {section === "printers" ? (
                <section className="flex flex-col gap-3.5 px-7 py-5.5">
                  <SectionHead
                    title="Printers"
                    note="Give each printer a name and set its nozzle. New parts use the default printer. Your other tools are in Tools and materials."
                  />
                  <div className="flex flex-col">
                    {printers.map((printer, index) => {
                      const preferred = slicerLabelOf(printer.slicer_app);
                      const id = printer.id ?? printer.name;
                      const name = printer.id ? printer.name : printer.label;
                      return (
                        <div
                          className={`flex h-12 shrink-0 items-center gap-3 ${
                            index === printers.length - 1 ? "" : "border-b border-line-soft"
                          }`}
                          key={id}
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <span className="flex items-center gap-2">
                              <span title={name} className="truncate text-[13.5px] font-medium leading-4 text-ink">{name}</span>
                              {printer.custom ? (
                                <span className="shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted">
                                  Custom
                                </span>
                              ) : printer.customized ? (
                                <span className="shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted">
                                  Customized
                                </span>
                              ) : null}
                            </span>
                            <span className="truncate text-caption text-muted tabular-nums">
                              {printer.nozzle && `${printer.nozzle} mm nozzle · `}{name !== printer.label && `${printer.label} · `}{bedLine(printer.bed)} mm{preferred ? ` · ${preferred}` : ""}
                            </span>
                          </div>
                          <div className="flex w-28 shrink-0 justify-end">
                            {printer.default ? (
                              <span className="flex items-center gap-1 rounded-[2px] border border-line px-1.5 py-0.5 text-caption text-muted">
                                <Icon name="check" />
                                Default
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={printerBusy}
                                aria-label={`Make ${name} default`}
                                onClick={() => void printerAction(() => setDefaultPrinter(id))}
                                className="chrome text-caption text-muted transition-colors hover:text-ink disabled:opacity-50"
                              >
                                Make default
                              </button>
                            )}
                          </div>
                          <div className="flex w-10 shrink-0 justify-end">
                            <button
                              type="button"
                              disabled={printerBusy}
                              aria-label={`Edit ${name}`}
                              onClick={() => {
                                setPrinterError(null);
                                setEditingPrinter(printer);
                              }}
                              className="chrome text-caption text-muted transition-colors hover:text-ink disabled:opacity-50"
                            >
                              Edit
                            </button>
                          </div>
                          <div className="flex w-14 shrink-0 justify-end">
                            <button
                              type="button"
                              disabled={printerBusy}
                              aria-label={`Remove ${name}`}
                              onClick={() => void printerAction(() => removePrinter(id))}
                              className="chrome text-caption text-faint transition-colors hover:text-fail disabled:opacity-50"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      );
                    })}
                    {workshop && printers.length === 0 ? (
                      <p className="text-[13.5px] leading-[18px] text-muted">No printers yet.</p>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="chrome text-label self-start text-accent-ink transition-colors hover:text-accent"
                    onClick={() => {
                      setPrinterError(null);
                      setAddingPrinter(true);
                    }}
                  >
                    + Add a printer
                  </button>
                  {printerError && !addingPrinter && !editingPrinter ? (
                    <p className="text-label text-fail" role="alert">
                      {printerError}
                    </p>
                  ) : null}

                  <div className="h-px bg-line-soft" />

                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <span className="text-caption text-muted">
                          Slicers
                        </span>
                        {workshop?.slicers.length ? (
                          workshop.slicers.map((found: Slicer) => (
                            <div key={found.name + found.path} className="flex items-center justify-between gap-3">
                              <span className="flex min-w-0 items-center gap-1.5 text-label text-ink">
                                <span className={found.missing ? "text-warn" : "text-pass"}>
                                  <Icon name={found.missing ? "warning" : "check"} />
                                </span>
                                <span className="truncate">
                                  {slicerName(found.name, found.label)} · in {folderOf(found.path)}
                                </span>
                                {found.custom ? (
                                  <span className="shrink-0 rounded-[2px] border border-line px-1 text-caption text-muted">
                                    {found.missing ? "Not found" : found.slices ? "Custom" : "Opens 3MF"}
                                  </span>
                                ) : null}
                              </span>
                              {found.custom ? (
                                <span className="flex shrink-0 items-center gap-3">
                                  <button
                                    type="button"
                                    disabled={slicerBusy}
                                    onClick={() => {
                                      setSlicerError(null);
                                      setSlicerForm({
                                        id: found.name,
                                        label: slicerName(found.name, found.label),
                                        path: found.path,
                                      });
                                    }}
                                    className="chrome text-caption text-muted transition-colors hover:text-ink disabled:opacity-50"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    disabled={slicerBusy}
                                    onClick={() => void slicerAction(() => removeCustomSlicer(found.name))}
                                    className="chrome text-caption text-faint transition-colors hover:text-fail disabled:opacity-50"
                                  >
                                    Remove
                                  </button>
                                </span>
                              ) : null}
                            </div>
                          ))
                        ) : (
                          <span className="flex items-center gap-1.5 text-label text-ink">
                            <span className="text-warn">
                              <Icon name="warning" />
                            </span>
                            No slicer found
                          </span>
                        )}
                      </div>
                      {workshop?.slicers.length ? (
                        <p className="w-[220px] shrink-0 text-right text-[12px] leading-4 text-muted">
                          Each printer uses its preferred slicer, or the one that has its profile. Prusa printers use
                          PrusaSlicer.
                        </p>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            openUrl("https://github.com/SoftFever/OrcaSlicer/releases").catch(() => {})
                          }
                          className="chrome w-[220px] shrink-0 text-right text-[12px] leading-4 text-muted underline underline-offset-2 transition-colors hover:text-ink"
                        >
                          Install OrcaSlicer, or PrusaSlicer for a Prusa, and weight and print time appear. Downloads work either way.
                        </button>
                      )}
                    </div>

                    {slicerForm ? (
                      <form
                        className="flex flex-col gap-2.5 rounded-[4px] border border-line p-3.5"
                        onSubmit={(event) => {
                          event.preventDefault();
                          const payload = { label: slicerForm.label.trim(), path: slicerForm.path.trim() };
                          void slicerAction(() =>
                            slicerForm.id
                              ? updateCustomSlicer(slicerForm.id, payload)
                              : addCustomSlicer(payload)
                          );
                        }}
                      >
                        <div className="flex flex-wrap items-end gap-2">
                          <label className="flex w-40 shrink-0 flex-col gap-1">
                            <span className="text-caption text-muted">
                              Name
                            </span>
                            <input
                              className="h-8 w-full rounded-[3px] border border-line bg-ground px-2 text-[13px] text-ink outline-none focus:border-accent"
                              placeholder="e.g. Elegoo Slicer"
                              value={slicerForm.label}
                              onChange={(e) => setSlicerForm({ ...slicerForm, label: e.target.value })}
                              autoFocus
                            />
                          </label>
                          <label className="flex min-w-0 flex-1 flex-col gap-1">
                            <span className="text-caption text-muted">
                              Application path
                            </span>
                            <div className="flex items-center gap-1.5">
                              <input
                                className="h-8 min-w-0 flex-1 rounded-[3px] border border-line bg-ground px-2 font-mono text-[11px] text-ink outline-none focus:border-accent"
                                placeholder={isMac ? "/Applications/ElegooSlicer.app" : "Path to slicer executable"}
                                value={slicerForm.path}
                                onChange={(e) => setSlicerForm({ ...slicerForm, path: e.target.value })}
                              />
                              <Button
                                type="button"
                                onClick={() => void chooseSlicerApp().catch(() => {})}
                              >
                                Choose…
                              </Button>
                            </div>
                          </label>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[12px] leading-4 text-muted">
                            OrcaSlicer forks also report weight and print time; any slicer app opens 3MF exports.
                          </span>
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              className="chrome text-label h-8 px-2 text-muted transition-colors hover:text-ink"
                              onClick={() => {
                                setSlicerForm(null);
                                setSlicerError(null);
                              }}
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              disabled={slicerBusy || !slicerForm.label.trim() || !slicerForm.path.trim()}
                              className="chrome text-label h-8 rounded-[3px] bg-accent px-3.5 text-on-accent transition-colors hover:bg-accent-hover disabled:bg-raised disabled:text-muted"
                            >
                              {slicerForm.id ? "Save" : "Add"}
                            </button>
                          </div>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        className="chrome text-label self-start text-accent-ink transition-colors hover:text-accent"
                        onClick={() => {
                          setSlicerError(null);
                          setSlicerForm({ id: null, label: "", path: "" });
                        }}
                      >
                        + Add a custom slicer
                      </button>
                    )}
                    {slicerError ? (
                      <p className="text-label text-fail" role="alert">
                        {slicerError}
                      </p>
                    ) : null}
                  </div>
                </section>
              ) : null}

              {section === "phones" && phones ? <PhonesSetting state={phones} /> : null}

              {section === "about" && about ? <About {...about} onCheckUpdates={onCheckUpdates} /> : null}

              {section === "general" ? (
                <section className="flex flex-col gap-3.5 px-7 py-5.5">
                  <SectionHead title="General" note="How nurb behaves on this computer." />
                  <ExecutionPermissions />
                  <div className="flex flex-col gap-2.5 border-y border-line-soft py-2.5">
                    <div className="flex items-center justify-between gap-6 border-b border-line-soft pb-2.5">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-label text-ink">Appearance</span>
                        <span className="text-[13.5px] leading-[18px] text-muted">
                          System matches your computer's light or dark setting.
                        </span>
                      </div>
                      <SegmentedControl
                        label="Appearance"
                        options={[
                          { value: "system", label: "System" },
                          { value: "light", label: "Light" },
                          { value: "dark", label: "Dark" },
                        ]}
                        value={theme}
                        onValueChange={(value) => {
                          setThemeChoice(value as ThemeChoice);
                          syncWindowTheme();
                          setTheme(value as ThemeChoice);
                        }}
                        className="shrink-0"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-6 border-b border-line-soft pb-2.5">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-label text-ink">Text size</span>
                        <span className="text-[13.5px] leading-[18px] text-muted">
                          Makes the chat, menus and labels bigger. Your part is not resized.
                        </span>
                      </div>
                      <SegmentedControl
                        label="Text size"
                        options={TEXT_SIZES.map((size) => ({ value: String(size), label: `${Math.round(size * 100)}%` }))}
                        value={String(textSize)}
                        onValueChange={(value) => setTextSize(Number(value))}
                        className="shrink-0"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-6">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="text-label text-ink">Sounds</span>
                        <span className="text-[13.5px] leading-[18px] text-muted">
                          Short cues when a build finishes, a link is copied, or something needs you.
                        </span>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={soundPrefs.enabled}
                        aria-label="Play sounds"
                        onClick={() => toggleSound(!soundPrefs.enabled)}
                        className={`flex h-[18px] w-8 shrink-0 items-center rounded-full px-0.5 transition-colors ${
                          soundPrefs.enabled ? "justify-end bg-accent" : "justify-start bg-line"
                        }`}
                      >
                        <span className="size-3.5 shrink-0 rounded-full bg-white" />
                      </button>
                    </div>
                    {soundPrefs.enabled ? (
                      <div className="flex items-center gap-3">
                        <span className="text-label w-12 shrink-0 text-muted">Volume</span>
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={soundPrefs.volume}
                          aria-label="Volume"
                          onChange={(event) => changeVolume(Number(event.target.value))}
                          style={{ "--pct": soundPrefs.volume } as CSSProperties}
                          className="param-slider grow"
                        />
                      </div>
                    ) : null}
                    {spaceMouse.seen ? (
                      <div className="flex flex-col gap-2.5 border-t border-line-soft pt-2.5">
                        <div className="flex items-center justify-between gap-6">
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-label text-ink">SpaceMouse</span>
                            <span className="text-[13.5px] leading-[18px] text-muted">
                              Turns, moves and zooms the view. The right button fits the part in view, and the left one goes back to the starting view, unless 3Dconnexion's software gives them another job.
                            </span>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={spaceMouse.on}
                            aria-label="Use the SpaceMouse"
                            onClick={() => turnSpaceMouse(!spaceMouse.on)}
                            className={`flex h-[18px] w-8 shrink-0 items-center rounded-full px-0.5 transition-colors ${
                              spaceMouse.on ? "justify-end bg-accent" : "justify-start bg-line"
                            }`}
                          >
                            <span className="size-3.5 shrink-0 rounded-full bg-white" />
                          </button>
                        </div>
                        {spaceMouse.on ? (
                          <>
                        <div className="flex items-center justify-between gap-6">
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-label text-ink">SpaceMouse speed</span>
                            <span className="text-[13.5px] leading-[18px] text-muted">
                              How fast the part follows the cap.
                            </span>
                          </div>
                          <SegmentedControl
                            label="SpaceMouse speed"
                            options={SPEEDS.map(({ value, label }) => ({ value: String(value), label }))}
                            value={String(spaceMouse.speed)}
                            onValueChange={(value) => setSpaceMouse({ speed: Number(value) })}
                            className="shrink-0"
                          />
                        </div>
                        <div className="flex items-center justify-between gap-6">
                          <div className="flex min-w-0 flex-col gap-0.5">
                            <span className="text-label text-ink">Reverse the SpaceMouse</span>
                            <span className="text-[13.5px] leading-[18px] text-muted">
                              The part follows your hand. Turn this on to move the camera instead.
                            </span>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={spaceMouse.reverse}
                            aria-label="Reverse the SpaceMouse"
                            onClick={() => setSpaceMouse({ reverse: !spaceMouse.reverse })}
                            className={`flex h-[18px] w-8 shrink-0 items-center rounded-full px-0.5 transition-colors ${
                              spaceMouse.reverse ? "justify-end bg-accent" : "justify-start bg-line"
                            }`}
                          >
                            <span className="size-3.5 shrink-0 rounded-full bg-white" />
                          </button>
                        </div>
                          </>
                        ) : null}
                      </div>
                    ) : null}
                    {crashReports !== null ? (
                      <div className="flex items-center justify-between gap-6 border-t border-line-soft pt-2.5">
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-label text-ink">Crash reports</span>
                          <span className="text-[13.5px] leading-[18px] text-muted">
                            When nurb itself breaks, send the error to the nurb developers so it gets fixed. After an update to the CAD engine, also send a count of how many of your parts still build. Your parts and chats are not attached, though an error's own text can mention one by name.
                          </span>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={crashReports}
                          aria-label="Send crash reports"
                          onClick={() => toggleCrashReports(!crashReports)}
                          className={`flex h-[18px] w-8 shrink-0 items-center rounded-full px-0.5 transition-colors ${
                            crashReports ? "justify-end bg-accent" : "justify-start bg-line"
                          }`}
                        >
                          <span className="size-3.5 shrink-0 rounded-full bg-white" />
                        </button>
                      </div>
                    ) : null}
                    {ownEngine ? <SyncSetting status={syncStatus} onChange={onSyncStatus} /> : null}
                  </div>
                </section>
              ) : null}

              {section === "connect" ? (
                <section className="flex flex-col gap-4 px-7 py-5.5">
                  <SectionHead
                    title="Connect another agent"
                    note="An agent outside nurb can open and build your parts at this address. Keep nurb open while you use it."
                  />
                  {!connect ? (
                    <p className="text-label text-muted">Starting the engine</p>
                  ) : (
                    <>
                      <div className="flex flex-col gap-3">
                        <div className="flex items-end justify-between gap-4">
                          <div className="flex flex-col gap-[5px] overflow-hidden">
                            <div className="text-label text-muted">Address</div>
                            <div className="truncate text-label text-ink">
                              {connect.mcpUrl}
                            </div>
                          </div>
                          {copyButton("address", connect.mcpUrl)}
                        </div>
                        <div className="flex items-end justify-between gap-4">
                          <div className="flex flex-col gap-[5px] overflow-hidden">
                            <div className="text-label text-muted">Token</div>
                            <div className="truncate text-label text-ink">
                              {revealed ? connect.token : maskToken(connect.token)}
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <Button onClick={() => setRevealed(!revealed)}>
                              {revealed ? "Hide" : "Reveal"}
                            </Button>
                            {copyButton("token", connect.token)}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col gap-2.5">
                        {commandRow("Claude Code", connect.claudeCode)}
                        {commandRow("Codex CLI", connect.codexCli)}
                        {commandRow("Antigravity", connect.antigravity)}
                        {commandRow(
                          "Cursor",
                          connect.cursorConfig,
                          <Button
                            variant="accent"
                            onClick={() => openUrl(connect.cursorLink).catch(() => {})}
                          >
                            Add to Cursor
                          </Button>
                        )}
                      </div>
                    </>
                  )}
                </section>
              ) : null}

            </div>
          </div>
        </div>
      </div>
      {addingPrinter && workshop ? (
        <AddPrinterDialog
          catalogue={workshop.catalogue}
          slicers={slicerChoices}
          busy={printerBusy}
          error={printerError}
          onAdd={(name) => void printerAction(() => addPrinter(name))}
          onCreateCustom={(input: CustomPrinterInput) => {
            if (!input.label) return;
            void printerAction(() =>
              createCustomPrinter({
                label: input.label!,
                bed: input.bed,
                slicer: input.slicer,
                slicer_app: input.slicer_app,
              })
            );
          }}
          onClose={() => {
            setAddingPrinter(false);
            setPrinterError(null);
          }}
        />
      ) : null}
      {editingPrinter && workshop ? (
        <EditPrinterDialog
          printer={editingPrinter}
          sharedModel={!!editingPrinter.profile && printers.some((p) => p.id !== editingPrinter.id && p.profile === editingPrinter.profile)}
          slicers={slicerChoices}
          busy={printerBusy}
          error={printerError}
          onSave={(input) => void printerAction(() => updatePrinter(editingPrinter.id ?? editingPrinter.name, input))}
          onReset={
            !editingPrinter.custom && editingPrinter.customized
              ? () => void printerAction(() => resetPrinter(editingPrinter.id ?? editingPrinter.name))
              : undefined
          }
          onClose={() => {
            setEditingPrinter(null);
            setPrinterError(null);
          }}
        />
      ) : null}
    </Stage>
  );
}
