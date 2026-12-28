import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import clsx from "clsx";
import { isMac } from "./platform";
import WindowControls, { drawsWindowControls } from "./WindowControls";
import ExecutionPermissions from "./ExecutionPermissions";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { openUrl } from "@tauri-apps/plugin-opener";
import {
  Button,
  FloatingHeader,
  HeaderCell,
  HeaderDivider,
  Icon,
  LoadingButton,
  PanelStrip,
  Stage,
  cue,
  readSoundPrefs,
  readThemeChoice,
  setSoundEnabled,
  setSoundVolume,
  setThemeChoice,
  type ThemeChoice,
  Lockup,
} from "@nurb/ui";
import {
  fetchHardware,
  fetchOwned,
  fetchPrinters,
  setUnits,
  type Owned,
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
import AccountSetting from "./AccountSetting";
import { onPerson, readPerson, type Person } from "./people";
import { onPhones, readPhones, type PhonesState } from "./phones";
import SyncSetting from "./SyncSetting";
import MaterialsSetting from "./MaterialsSetting";
import { Choices, said, Setting, SettingPage, Switch } from "./SettingRows";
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

export type SettingsSection = "tools" | "materials" | "agents" | "connect" | "phones" | "account" | "general" | "about";
/** What opens Settings: a page, or the hardware, which is the second thing on its page. */
export type SettingsLink = SettingsSection | "hardware";

// The nav at the left: what you make things with, who designs them, and the app itself.
const SECTIONS: { id: SettingsSection; label: string }[][] = [
  [
    { id: "tools", label: "Tools" },
    { id: "materials", label: "Materials and hardware" },
  ],
  [
    { id: "agents", label: "Agents" },
    { id: "connect", label: "Connect another agent" },
    { id: "phones", label: "Devices" },
  ],
  [
    { id: "account", label: "Your account" },
    { id: "general", label: "General" },
    { id: "about", label: "About" },
  ],
];

const LAST = "nurb.settings.page";

/** The page they were on last, or the first one. */
export function lastSection(): SettingsSection {
  try {
    const last = localStorage.getItem(LAST);
    return SECTIONS.flat().find((entry) => entry.id === last)?.id ?? "tools";
  } catch {
    return "tools";
  }
}

const UNITS = [{ value: "as", label: "As I write them" }, { value: "in", label: "Inches" }, { value: "mm", label: "Millimeters" }];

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
  // What opens first, so the printer row in the rail lands on Tools.
  initialSection: SettingsLink;
  onSignIn: (id: string) => Promise<boolean>;
  onGeminiKey: (key: string | null) => Promise<void>;
  onSignOut: (id: string) => Promise<void>;
  onMoreAgents: () => void;
  onHome: () => void;
  onClose: () => void;
};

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
  initialSection,
  onSignIn,
  onSignOut,
  onGeminiKey,
  onMoreAgents,
  onHome,
  onClose,
}: Props) {
  const [section, setSection] = useState<SettingsSection>(initialSection === "hardware" ? "materials" : initialSection);
  useEffect(() => {
    try { localStorage.setItem(LAST, section); } catch { /* Opens on the first page. */ }
  }, [section]);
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
  const [workshopError, setWorkshopError] = useState("");
  const [unitsError, setUnitsError] = useState("");
  const [hardware, setHardware] = useState<HardwareItem[] | null>(null);
  const [hardwareError, setHardwareError] = useState("");
  const [hardwareRevision, refreshHardware] = useState(0);
  useLive((event) => {
    if (event.kind === "workshop") refreshHardware((n) => n + 1);
  });
  useEffect(() => {
    let live = true;
    fetchHardware().then(
      (got) => {
        if (!live) return;
        setHardware(got.hardware);
        setHardwareError("");
      },
      (e) => { if (live) setHardwareError(said(e)); },
    );
    return () => { live = false; };
  }, [hardwareRevision]);
  const [owned, setOwned] = useState<Owned | null>(null);
  const [ownedError, setOwnedError] = useState("");
  const loadOwned = useCallback(() => {
    fetchOwned().then(
      (got) => { setOwned(got); setOwnedError(""); },
      (e) => setOwnedError(said(e)),
    );
  }, []);
  useEffect(loadOwned, [loadOwned]);
  // A tool saved from a chat, and an engine that came back.
  useLive((event) => { if (event.kind === "tools" || event.kind === "workshop" || !event.id) loadOwned(); });
  // A printer added in the setup, in the sidebar or by an agent.
  useLive((event) => { if (event.kind === "workshop" || !event.id) loadWorkshop(); });
  // Null until the shell has read its list, which leaves the section out of the nav.
  const [phones, setPhones] = useState<PhonesState | null>(null);
  // Null while nurb has no accounts to offer, which leaves the section out too.
  const [person, setPerson] = useState<Person | null>(null);
  // One object so the rows read from a single non-null value.
  const connect = serve ? { ...connectCommands(serve), token: serve.token } : null;
  // The nav's trailing captions, present only once there is an answer to show.
  const signedIn = agents.filter((agent) => agent.loggedIn).length;
  const counts: Partial<Record<SettingsSection, string>> = {
    agents: agentStatusState === "ready" ? `${signedIn}/${agents.length}` : undefined,
    tools: owned && workshop ? String(printers.length + owned.tools.length) : undefined,
    materials: owned && hardware ? String(owned.materials.length + hardware.length) : undefined,
    phones: phones?.phones.length ? String(phones.phones.length) : undefined,
  };

  const loadWorkshop = useCallback(() => {
    fetchPrinters().then(
      (got) => { setWorkshop(got); setWorkshopError(""); },
      (e) => setWorkshopError(said(e)),
    );
  }, []);
  useEffect(loadWorkshop, [loadWorkshop]);

  useEffect(() => {
    let live = true;
    const off = onPhones((state) => live && setPhones(state));
    readPhones().then((state) => live && setPhones(state), () => {});
    return () => {
      live = false;
      void off.then((stop) => stop());
    };
  }, []);

  useEffect(() => {
    let live = true;
    const off = onPerson((next) => live && setPerson(next));
    readPerson().then((next) => live && setPerson(next), () => {});
    return () => {
      live = false;
      void off.then((stop) => stop());
    };
  }, []);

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
                className="chrome text-label flex h-full items-center px-4 text-muted transition-colors hover:text-ink"
              >
                Library
              </button>
              <HeaderDivider />
              <span aria-current="page" className="chrome text-label relative flex h-full items-center px-4 text-ink">
                Settings
                <span className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" />
              </span>
              <HeaderDivider />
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
              className="flex w-[212px] shrink-0 flex-col gap-0.5 border-r border-line-soft p-2.5"
            >
              {SECTIONS.map((group) => (
                <div key={group[0].id} className="flex flex-col gap-0.5 not-first:mt-3">
                  {group.filter((entry) => (entry.id !== "phones" || phones) && (entry.id !== "account" || person)).map((entry) => {
                    const selected = entry.id === section;
                    return (
                      <button
                        type="button"
                        key={entry.id}
                        aria-current={selected ? "page" : undefined}
                        onClick={() => setSection(entry.id)}
                        className={clsx(
                          "chrome flex h-[30px] w-full shrink-0 cursor-default items-center gap-2 rounded-[3px] px-2.5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent",
                          selected ? "bg-raised" : "hover:bg-raised/60",
                        )}
                      >
                        <span className="text-label min-w-0 flex-1 truncate text-left text-ink">{entry.label}</span>
                        {entry.id === "general" && syncStatus?.problems.length ? (
                          <span className="size-1.5 shrink-0 rounded-full bg-fail" aria-label="Sync needs attention" />
                        ) : null}
                        {counts[entry.id] ? <span className="shrink-0 text-[13px] leading-[18px] text-muted">{counts[entry.id]}</span> : null}
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>

            <div key={section} className="min-w-0 flex-1 overflow-y-auto">
              {section === "agents" ? (
                <SettingPage title="Agents" note="The agent does the modeling. Sign in once; it stays signed in until you sign out.">
                  <div className="flex flex-col gap-3.5">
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
                  </div>
                </SettingPage>
              ) : null}

              {section === "tools" ? (
                <ToolsSetting owned={owned} workshop={workshop} take={setOwned} takeWorkshop={setWorkshop} here={ownEngine} error={workshopError || ownedError} />
              ) : null}

              {section === "materials" ? (
                <MaterialsSetting
                  owned={owned}
                  take={setOwned}
                  items={hardware}
                  takeHardware={setHardware}
                  atHardware={initialSection === "hardware"}
                  agents={agents}
                  checking={agentStatusState === "loading"}
                  onAgents={() => setSection("agents")}
                  errors={[...new Set([ownedError, hardwareError].filter(Boolean))]}
                />
              ) : null}

              {section === "phones" && phones ? <PhonesSetting state={phones} /> : null}

              {section === "account" && person ? <AccountSetting person={person} /> : null}

              {section === "about" && about ? <About {...about} onCheckUpdates={onCheckUpdates} /> : null}

              {section === "general" ? (
                <SettingPage title="General" note="How nurb behaves on this computer.">
                  <ExecutionPermissions />
                  <div className="flex flex-col">
                    {owned ? (
                      <Setting
                        title="Sizes"
                        note="On cut lists, and for how much your machines take. A size you typed stays as you wrote it."
                        below={unitsError ? <p role="alert" className="pt-1.5 text-[13px] leading-[18px] text-fail">{unitsError}</p> : null}
                      >
                        <Choices
                          label="Sizes"
                          options={UNITS}
                          value={owned.units ?? "as"}
                          onValueChange={(value) => {
                            setUnitsError("");
                            setUnits(value === "as" ? null : (value as "in" | "mm")).then(setOwned, (e) => setUnitsError(said(e)));
                          }}
                        />
                      </Setting>
                    ) : null}
                    <Setting title="Appearance" note="System matches your computer’s light or dark setting.">
                      <Choices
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
                      />
                    </Setting>
                    <Setting title="Text size" note="Makes the chat, menus and labels bigger. Your part is not resized.">
                      <Choices
                        label="Text size"
                        options={TEXT_SIZES.map((size) => ({ value: String(size), label: `${Math.round(size * 100)}%` }))}
                        value={String(textSize)}
                        onValueChange={(value) => setTextSize(Number(value))}
                      />
                    </Setting>
                    <Setting
                      title="Sounds"
                      note="Short cues when a build finishes, a link is copied, or something needs you."
                      below={soundPrefs.enabled ? (
                        <div className="flex items-center gap-3 pt-2.5">
                          <span className="text-label w-12 shrink-0 text-ink-soft">Volume</span>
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
                    >
                      <Switch label="Play sounds" on={soundPrefs.enabled} onChange={() => toggleSound(!soundPrefs.enabled)} />
                    </Setting>
                    {spaceMouse.seen ? (
                      <Setting title="SpaceMouse" note="Turns, moves and zooms the view. The right button fits the part in view, and the left one goes back to the starting view, unless 3Dconnexion's software gives them another job.">
                        <Switch label="Use the SpaceMouse" on={spaceMouse.on} onChange={() => turnSpaceMouse(!spaceMouse.on)} />
                      </Setting>
                    ) : null}
                    {spaceMouse.seen && spaceMouse.on ? (
                      <>
                        <Setting title="SpaceMouse speed" note="How fast the part follows the cap.">
                          <Choices
                            label="SpaceMouse speed"
                            options={SPEEDS.map(({ value, label }) => ({ value: String(value), label }))}
                            value={String(spaceMouse.speed)}
                            onValueChange={(value) => setSpaceMouse({ speed: Number(value) })}
                          />
                        </Setting>
                        <Setting title="Reverse the SpaceMouse" note="The part follows your hand. Turn this on to move the camera instead.">
                          <Switch label="Reverse the SpaceMouse" on={spaceMouse.reverse} onChange={() => setSpaceMouse({ reverse: !spaceMouse.reverse })} />
                        </Setting>
                      </>
                    ) : null}
                    {crashReports !== null ? (
                      <Setting title="Crash reports" note="When nurb itself breaks, send the error to the nurb developers so it gets fixed. After an update to the CAD engine, also send a count of how many of your parts still build. Your parts and chats are not attached, though an error's own text can mention one by name.">
                        <Switch label="Send crash reports" on={crashReports} onChange={() => toggleCrashReports(!crashReports)} />
                      </Setting>
                    ) : null}
                    {ownEngine ? <SyncSetting status={syncStatus} onChange={onSyncStatus} /> : null}
                  </div>
                </SettingPage>
              ) : null}

              {section === "connect" ? (
                <SettingPage title="Connect another agent" note="An agent outside nurb can open and build your parts at this address. Keep nurb open while you use it.">
                  <div className="flex flex-col gap-4">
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
                  </div>
                </SettingPage>
              ) : null}

            </div>
          </div>
        </div>
      </div>
    </Stage>
  );
}
