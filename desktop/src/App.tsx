import { desktopPlatform, isMac, shortcut, shortcutAction, updates, type PlatformCapabilities } from "./platform";
import { finished, seenNow, type Seen } from "./buildNews";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ask, message } from "@tauri-apps/plugin-dialog";
import { openFileDialog } from "./dialogs";
import { check, Update } from "@tauri-apps/plugin-updater";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cue, duration, ease, LiveActivity, UpdateCard, useLiveActivity, type Message } from "@nurb/ui";
import type { AnswerSize } from "@nurb/workbench/HoldsWhere";
import {
  configure,
  createProject,
  deleteProject,
  fetchProject,
  fetchProjects,
  importFolder,
  listParts,
  absolute,
  movePart,
  openSharedPart,
  peekSharedPart,
  promoteToFolder,
  renamePart,
  startFrom,
  syncNow,
  type LibraryPart,
  type ProjectSummary,
  type SharedPeek,
  type SyncStatus,
} from "@nurb/workbench/api";
import { reconnect, rereading, useLive } from "@nurb/workbench/live";
import { useComingOver } from "@nurb/workbench/place";
import { useProject } from "@nurb/workbench/useProject";
import { useWhole } from "@nurb/workbench/useWhole";
import PartView, { conversationHidden } from "@nurb/workbench/PartView";
import AddAgent from "./AddAgent";
import ConnectAI, { needsConnect } from "./ConnectAI";
import OwnModel from "./OwnModel";
import { SPEAKER } from "@nurb/workbench/notes";
import Chat, { AGENT_LABEL } from "./Chat";
import { spokenName } from "@nurb/workbench/cards";
import { aloneIn, besideProject } from "@nurb/workbench/partTree";
import { chatBeside, turnChat } from "@nurb/workbench/projectChat";
import { settledIn, useTurn, workingIn, type TurnActivity, type TurnMessage } from "./turns";
import EngineStarting from "./EngineStarting";
import { engineFailure, type EngineFailure } from "./engineFailure";
import { setTextSize, stepTextSize } from "./textSize";
import { createLatestRequestGate } from "./latestRequest";
import { door as onHandDoor } from "./onHand";
import Library from "./Library";
import LibraryChat, { LIBRARY } from "./LibraryChat";
import ProjectPanel from "./ProjectPanel";
import { chooseExportFolder } from "./exportFolder";
import { openInSlicer, saveToDownloads, showFolder, writeDownload } from "./downloads";
import { isDraft, moveTargets } from "./parts";
import { moveDraft, stashDraft, unstashDraft } from "./chatDraft";
import ProjectPicker from "./ProjectPicker";
import SharedPartDialog from "./SharedPartDialog";
import { askedFor } from "./askLink";
import { isStarterLink, starterNamed } from "./starterLink";
import StarterLinkDialog, { type Ticked } from "./StarterLinkDialog";
import Setup from "./Setup";
import { usePublishing } from "./usePublishing";
import { useSystemPublishing } from "./useSystemPublishing";
import Find from "./Find";
import Profile from "./Profile";
import Face, { OwnFace } from "./Face";
import { opened, wasOpened } from "./profileWas";
import { useMine } from "./useMine";
import { HOLDER, lookAtOther, projectBehind, takeOther, whyNot, type OtherProject } from "./others";
import { answered } from "./joining";
import StandsOn from "./StandsOn";
import SystemsThere from "./SystemsThere";
import { useJoining } from "./useJoining";
import HeaderTabs, { type TabView } from "./HeaderTabs";
import SideBar from "./SideBar";
import WindowControls, { TrafficLights } from "./WindowControls";
import { addTab, closeTab, keepProjects, openTab, readTabs, renameInTabs, settleActive, stepTab, writeTabs, type Tab, type Tabs } from "./tabs";
import Settings, { lastSection, type AboutInfo, type SettingsLink } from "./Settings";
import { broughtOver, importV1Folders, notBroughtOver } from "./v1Import";
import { readEngine } from "./phones";
import { useWifiDoor } from "./wifiDoor";

/** What the picker needs to know about the part it is placing. */
type PickTarget = { id: string | null; name: string; title?: string | null; project_id: string; folder: boolean };


type ServeInfo = {
  url: string;
  port: number;
  pid: number;
  token: string;
};

type AgentStatus = {
  id: string;
  label: string;
  installed: boolean;
  usesGeminiKey: boolean;
  loggedIn: boolean | null;
  account: string | null;
  detail: string | null;
  warning?: string | null;
  note: string;
  install: string | null;
};

const PROJECT_KEY = "nurb.project";
/** How long nobody has to touch this window before a phone may change what it shows. */
const LEFT_ALONE = 30_000;

// One empty list, so a project still loading does not look like a new transcript on
// every render.
const NO_MESSAGES: Message[] = [];

// motion's types want a tuple; ease.out is a plain number[].
const OUT = ease.out as [number, number, number, number];

/** What a part page asks for when it starts or finishes work the window should show. */
type ActivityDetail = {
  id: string;
  title: string;
  detail?: string;
  tone: "working" | "done" | "fail";
};

const readProject = () => {
  try {
    return localStorage.getItem(PROJECT_KEY);
  } catch {
    return null;
  }
};

const writeProject = (id: string | null) => {
  try {
    if (id) localStorage.setItem(PROJECT_KEY, id);
    else localStorage.removeItem(PROJECT_KEY);
  } catch {
    // A locked storage is not a reason to lose the selection this run.
  }
};

function App() {
  const reduced = useReducedMotion() === true;
  // null while the check runs, which shows the engine screen rather than an
  // empty window; false when first-launch provisioning has work to do; true once
  // the environment is healthy and the app can start.
  const [ready, setReady] = useState<boolean | null>(null);
  const [served, setServed] = useState(false);
  // Settings hands this endpoint to a coding assistant on the same Mac.
  const [serveInfo, setServeInfo] = useState<ServeInfo | null>(null);
  const [serveError, setServeError] = useState<EngineFailure | null>(null);
  // The engine's file went away under the open app. The app stays mounted behind the
  // screen that says so, so nothing half-written is lost if the file comes back.
  const [engineLost, setEngineLost] = useState(false);
  const engineLostRef = useRef(engineLost);
  engineLostRef.current = engineLost;
  // Try again could not bring the file back, so setup may download it again.
  const [repair, setRepair] = useState(false);
  const [serveLog, setServeLog] = useState<string | null>(null);

  // The app is four screens: the library it opens on, other people's projects, the person's own page, and
  // the workspace a part card leads into. Settings takes the whole window over both.
  const [screen, setScreen] = useState<"library" | "find" | "page" | "workspace">("library");

  // Built with the first visit, and kept from then on.
  const [findShown, setFindShown] = useState(false);
  const [pageShown, setPageShown] = useState(false);
  const [profileNew, setProfileNew] = useState(() => !wasOpened());
  const [lookAt, setLookAt] = useState<OtherProject | null>(null);

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [systems, setSystems] = useState(false);
  const [allParts, setAllParts] = useState<LibraryPart[]>([]);
  // Until the engine has said what there is, an empty list says nothing about somebody's parts.
  const [libraryKnown, setLibraryKnown] = useState(false);
  const [libraryQuery, setLibraryQuery] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  // Bumped by Find Parts, which focuses the library's search.
  const [findKey, setFindKey] = useState(0);
  // The part waiting for a project, and what the picker has to say about it. A
  // part the person has not described yet has no row of its own, so the picker
  // works from the container it would live in.
  const [picking, setPicking] = useState<PickTarget | null>(null);
  const [moving, setMoving] = useState(false);
  const [moveError, setMoveError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(readProject);
  const [partName, setPartName] = useState<string | null>(null);
  // The parts open in tabs. The workspace shows the active one; the library is not a tab.
  const [tabs, setTabs] = useState<Tabs>(readTabs);
  // The open project while it was only begun and has nothing in it, for `joined` to clear away.
  const begunHere = useRef<string | null>(null);
  const projectIdRef = useRef(projectId);
  projectIdRef.current = projectId;
  const { project, missing } = useProject(served ? projectId : null);
  const { choose, arrive } = useWhole({ projectId, project, open: partName, show: setPartName });
  const [importing, setImporting] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const listSeq = useRef(0);

  // The agent's working directory for each project, resolved once and reused:
  // a chat column cannot mount before it has one.
  const [dirs, setDirs] = useState<Record<string, string>>({});

  // The agent at work in each project that has a turn running. Turns run in the app
  // itself (src-tauri/src/turns.rs), so this holds whether or not one is on screen.
  const [busyChats, setBusyChats] = useState<Record<string, TurnActivity>>({});
  const busyRef = useRef(busyChats);
  busyRef.current = busyChats;
  // The parts the library's running turn is making. Their own chats show that turn, so a
  // person who opened one sees it being made.
  const [making, setMaking] = useState<ReadonlySet<string>>(new Set());
  const makingRef = useRef(making);
  makingRef.current = making;
  const isBusy = (id: string) => id in busyChats || making.has(id);
  // Projects whose turn ended while nobody was looking.
  const [unseenChats, setUnseenChats] = useState<ReadonlySet<string>>(new Set());

  const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>([]);
  const [agentStatusState, setAgentStatusState] = useState<"loading" | "ready" | "error">("loading");
  const agentStatusRequests = useRef(createLatestRequestGate());
  const [signingIn, setSigningIn] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [defaultAgent, setDefaultAgent] = useState(
    () => localStorage.getItem("nurb-default-agent") ?? "codex",
  );

  // The app itself needs to know, for a first message that comes from a phone.
  useEffect(() => {
    void invoke("set_default_agent", { agent: defaultAgent }).catch(() => {});
  }, [defaultAgent]);

  const { publish, person, stands, preview, isOpen } = usePublishing();
  // The one they use, or else one that is signed in: after the first sign-in the usual one may be another.
  const signedIn = agentStatuses.filter((status) => status.loggedIn).map((status) => status.id as string);
  const writes = signedIn.includes(defaultAgent) ? defaultAgent : signedIn[0];
  const writer = useMemo(() => (agentStatuses.length ? {
    write: (input: string) => invoke<Record<string, string>>("write_texts", { agent: writes, input }),
    connect: writes ? undefined : () => setSettingsSection("agents"),
  } : undefined), [agentStatuses.length, writes]);
  const publishSystem = useSystemPublishing(person, preview, writer);
  const { marks, face, faceWaits, follows, look: lookAtMine } = useMine(person, libraryKnown, `${JSON.stringify(stands)} ${publishSystem?.stands}`);
  // Whoever closes the site takes Find and Profile with it.
  useEffect(() => { if ((screen === "find" || screen === "page") && !person) setScreen("library"); }, [screen, person]);
  const [about, setAbout] = useState<AboutInfo | null>(null);
  const [settingsSection, setSettingsSection] = useState<SettingsLink | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  // The project panel (sheet 31), opened over whatever screen asked for it.
  const [projectPanel, setProjectPanel] = useState<{ id: string; name: string } | null>(null);
  // Keep the same composer through draft creation and the agent's first rename.
  const [partChat, setPartChat] = useState<{ project: string; id: string } | null>(null);
  const draftId = partChat?.project === projectId ? partChat.id : null;
  const startingPart = draftId !== null && partName === null;
  // The conversation somebody is in, by its id. Only they leave it: every way they go to a part clears it.
  const [talk, setTalk] = useState<string | null>(null);
  // Anywhere else in the project leaves the new part unstarted.
  const showPart = useCallback((name: string | null) => {
    if (projectIdRef.current) choose(projectIdRef.current, name);
    if (name !== partName) setTalk(null);
    setPartChat(null);
    setPartName(name);
  }, [choose, partName]);
  // The print plate has no part open either, so the way back to Overview is asked for on its own.
  const [overviewKey, setOverviewKey] = useState(0);
  const goOverview = () => {
    showPart(null);
    setOverviewKey((key) => key + 1);
  };
  // The feature lit on the part, which the chat holds for the next message. It belongs to that part.
  const [feature, setFeature] = useState<{ of: string; text: string } | null>(null);
  // What a size typed over the part asks of the agent. It goes out as a message at once.
  const [saying, setSaying] = useState<{ projectId: string; id: number; text: string } | null>(null);
  // By project, so two that come at once each reach their own box.
  const [composerSeeds, setComposerSeeds] = useState<Record<string, string>>({});
  const seedComposer = useCallback((id: string, text: string) => setComposerSeeds((all) => ({ ...all, [id]: text })), []);
  const [partChatHidden, setPartChatHidden] = useState(conversationHidden);
  const [showAddAgent, setShowAddAgent] = useState(false);
  const ownModelResolver = useRef<((saved: boolean) => void) | null>(null);
  const [showOwnModel, setShowOwnModel] = useState(false);

  // One pod for work the window should mention: an export the part page started,
  // a build that landed on a part nobody is looking at.
  const { activity, start: startActivity, succeed: activityDone, fail: activityFailed, dismiss: dismissActivity } =
    useLiveActivity({ linger: 2000 });
  const activityId = useRef<string | null>(null);
  // The part whose failed build the pod is showing. A failure stays until dismissed,
  // but not past a later build of the same part that worked: the agent fixed it.
  const failedPart = useRef<string | null>(null);

  const [update, setUpdate] = useState<Update | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  // It comes up by itself in the Library, and elsewhere in the app when asked for: it would lie over a chat.
  const [updateAsked, setUpdateAsked] = useState(false);
  // A screen in front of the app offers it only once it is downloaded.
  const [updateDownloaded, setUpdateDownloaded] = useState(false);
  const [updateFailed, setUpdateFailed] = useState(false);
  const found = useRef<{ update: Update; ready: Promise<boolean> } | null>(null);

  useEffect(() => {
    invoke<boolean>("provision_status")
      .then(setReady)
      .catch(() => setReady(false));
  }, []);

  // One serve per app. `resolve` runs before every socket reconnect, so a
  // crashed engine comes back on whatever port the new one took.
  // `clicked` is the person's Try again, which goes on to download what is missing.
  const startServe = useCallback(async (clicked = false) => {
    setServeError(null);
    try {
      const info = await invoke<ServeInfo>("serve_info", { asked: true });
      setServeInfo(info);
      configure({
        base: info.url,
        resolve: async () => {
          // A restarted engine can land on another port; Settings shows this.
          try {
            const next = await invoke<ServeInfo>("serve_info", { asked: false });
            setServeInfo(next);
            setEngineLost(false);
            return next.url;
          } catch (e) {
            const failure = engineFailure(e);
            if (failure.file) {
              setServeError(failure);
              setEngineLost(true);
            }
            throw e;
          }
        },
      });
      // The live hooks subscribed on first render, against the page's own origin.
      reconnect(engineLostRef.current);
      setEngineLost(false);
      setServed(true);
    } catch (e) {
      const failure = engineFailure(e);
      setServeError(failure);
      // Any other reason has its own screen, with the log.
      if (!failure.file) {
        setEngineLost(false);
        setServed(false);
      }
      // The log is what the failed-start screen shows behind "Show log".
      invoke<string>("serve_log")
        .then((text) => setServeLog(text || null))
        .catch(() => setServeLog(null));
      // The launch check never imports the engine, so a venv damaged since
      // install first shows up here. Setup repairs it; Try again never could.
      invoke<boolean>("parts_import_ok")
        .then((ok) => {
          if (ok) return;
          setRepair(clicked);
          setEngineLost(false);
          setServed(false);
          setReady(false);
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    if (ready === true && !served) void startServe();
  }, [ready, served, startServe]);

  const loadProjects = useCallback(async () => {
    const seq = ++listSeq.current;
    const [data, library] = await Promise.all([
      fetchProjects().catch(() => null),
      listParts().catch(() => null),
    ]);
    if (seq !== listSeq.current) return;
    if (library) setAllParts(library.parts);
    if (!data) return;
    setProjects(data.projects);
    setSystems(!!data.systems);
    if (library) setLibraryKnown(true);
    const alive = (id: string) => data.projects.some((p) => p.id === id);
    setTabs((open) => keepProjects(open, alive));
    // A deleted project's turn has nowhere to put what it makes. Asked again first: a
    // phone can start a project while this list was on its way, and a window that was
    // closed can wake up holding an old one.
    const missing = Object.keys(busyRef.current).filter((id) => id !== LIBRARY && !alive(id));
    if (missing.length > 0) {
      void fetchProjects()
        .then((again) => {
          for (const id of missing) {
            if (!again.projects.some((p) => p.id === id)) void invoke("turn_forget", { projectId: id }).catch(() => {});
          }
        })
        .catch(() => {});
    }
    if (projectIdRef.current && !alive(projectIdRef.current)) setScreen("library");
    setProjectId((current) =>
      current && alive(current)
        ? current
        : data.projects[0]?.id ?? null,
    );
    return library ? Math.min(data.at ?? 0, library.at ?? 0) : undefined;
  }, []);
  const reloadProjects = useMemo(() => rereading(loadProjects), [loadProjects]);

  useEffect(() => {
    if (served) void loadProjects();
  }, [served, loadProjects]);

  // Coming to the window is when a person may have just left another computer, and
  // leaving it is when they may be about to. The serve merges the other computers'
  // copies and writes this one's; with no sync folder chosen it does nothing, and the
  // merge's own change event redraws the library.
  // Another computer's engine has its own folder and its own library, so nothing on
  // this computer's disk is read or written while this one uses it.
  const [ownEngine, setOwnEngine] = useState<boolean | null>(null);
  const wifiDoor = useWifiDoor(ownEngine === true, () => setSettingsSection("phones"), () => setSettingsSection((section) => (section === "phones" ? null : section)));
  useEffect(() => {
    readEngine().then((engine) => setOwnEngine(!engine), () => setOwnEngine(true));
  }, []);

  useEffect(() => {
    if (!served || !ownEngine) return;
    const sync = () => void syncNow().then(setSyncStatus).catch(() => {});
    sync();
    window.addEventListener("focus", sync);
    window.addEventListener("blur", sync);
    return () => {
      window.removeEventListener("focus", sync);
      window.removeEventListener("blur", sync);
    };
  }, [served, ownEngine]);

  // nurb 0.x listed its folders in a file the database never read. The shell
  // hands that list over once, so this does its work on the first launch after
  // the update and on no other.
  useEffect(() => {
    if (!served || !ownEngine) return;
    void (async () => {
      const folders = await invoke<string[]>("take_v1_folders").catch(() => []);
      if (!folders.length) return;
      // The list is gone after this launch, so a folder that refused has to say
      // so on screen, or the person never learns to bring it over by hand.
      const refused: string[] = [];
      const count = await importV1Folders(folders, importFolder, (text) => refused.push(text));
      if (refused.length) setError(notBroughtOver(refused));
      if (!count) return;
      await loadProjects();
      activityId.current = "v1-import";
      startActivity({ title: broughtOver(count) });
      activityDone();
    })();
  }, [served, ownEngine, loadProjects, startActivity, activityDone]);

  // A remembered id whose project is gone clears itself, and the workspace it
  // was showing has nothing left to show.
  useEffect(() => {
    if (!missing) return;
    const gone = projectIdRef.current;
    setTabs((open) => keepProjects(open, (id) => id !== gone));
    setProjectId(null);
    setScreen("library");
    void loadProjects();
  }, [missing, loadProjects]);

  // A rename carries the selection and the tab. The chat keeps the same part id.
  const partRenamed = (renamedIn: string, was: string, name: string) => {
    if (renamedIn === projectId) setPartName((open) => (open === was ? name : open));
    setTabs((open) => renameInTabs(open, renamedIn, was, name));
  };

  useLive((event) => {
    // The library's part count and built time move on a build, not only on a
    // project event, so both refetch the list. The tools somebody has say if a size is in inches.
    if (event.kind === "tools" || event.kind === "project" || event.kind === "part" || event.kind === "build") reloadProjects(event.at);
  });

  useEffect(() => writeProject(projectId), [projectId]);
  useEffect(() => writeTabs(tabs), [tabs]);


  // The part page speaks to the window through one event, so a panel deep in the
  // workbench can put its work in the pod without knowing the shell exists.
  useEffect(() => {
    const onActivity = (event: Event) => {
      const said = (event as CustomEvent<ActivityDetail>).detail;
      if (!said?.id || !said.title) return;
      // A result for work this pod never showed still needs something to patch.
      if (activityId.current !== said.id) {
        activityId.current = said.id;
        failedPart.current = null;
        startActivity({ title: said.title, detail: said.detail });
      }
      if (said.tone === "done") {
        activityDone({ title: said.title, detail: said.detail });
        cue("success");
      } else if (said.tone === "fail") {
        activityFailed({ title: said.title, detail: said.detail });
        cue("error");
      }
    };
    window.addEventListener("nurb:activity", onActivity);
    return () => window.removeEventListener("nurb:activity", onActivity);
  }, [startActivity, activityDone, activityFailed]);

  // Part id to the build it was last seen finishing. Null until the first list
  // arrives, because a library that has just loaded is history, not news.
  const seenBuilds = useRef<Seen | null>(null);
  useEffect(() => {
    const before = seenBuilds.current;
    seenBuilds.current = seenNow(allParts);
    if (!before) return;
    // The note about a part that did not build goes with its next good one, whatever is open by then.
    if (allParts.some((part) => part.id === failedPart.current && part.build?.finished_at && part.build.status === "ok")) {
      failedPart.current = null;
      dismissActivity();
    }
    for (const part of finished(allParts, before, projectId)) {
      const build = part.build!;
      const ok = build.status === "ok";
      // The workspace shows it in the viewer already.
      if (screen === "workspace") continue;
      activityId.current = `build-${build.id}`;
      startActivity({ title: spokenName(part), detail: ok ? "Built" : "Did not build" });
      failedPart.current = ok ? null : part.id;
      if (ok) {
        activityDone();
        cue("success");
      } else {
        activityFailed();
        cue("error");
      }
      break;
    }
  }, [allParts, screen, projectId, startActivity, activityDone, activityFailed, dismissActivity]);

  // A tab names its part only inside a folder; a part on its own is its container.
  // Until the lists say which, the name is kept and the tab settles once they do.
  const folderOf = useRef<(id: string) => boolean | undefined>(() => undefined);
  folderOf.current = (id) =>
    projects.find((p) => p.id === id)?.folder ?? allParts.find((p) => p.project_id === id)?.folder;
  const tabFor = useCallback(
    (id: string, part: string | null): Tab => ({ projectId: id, part: folderOf.current(id) === false ? null : part }),
    [],
  );

  // Moving within the workspace (the part switcher, a draft getting its name, a
  // part moved into a folder) carries the active tab along.
  useEffect(() => {
    if (screen !== "workspace" || !projectId) return;
    setTabs((open) => settleActive(open, tabFor(projectId, partName)));
  }, [screen, projectId, partName, tabFor, projects, allParts]);

  const showProject = useCallback((id: string, name: string | null) => {
    setTalk(null);
    setLibraryError(null);
    setTabs((open) => openTab(open, tabFor(id, name)));
    setPartChat(null);
    setProjectId(id);
    setPartName(name);
    setScreen("workspace");
  }, []);
  const openPart = useCallback((id: string, name: string | null) => {
    choose(id, name);
    showProject(id, name);
  }, [choose, showProject]);
  // Nobody chose what to see of it, as with a link or an import, so it opens on the whole thing. `part` is what stands in while there is none.
  const openProject = useCallback((id: string, part: string | null = null) => {
    arrive(id);
    showProject(id, part);
  }, [arrive, showProject]);

  // Somebody at the bench comes over for a step that takes this computer. Whoever works here at the moment is left alone.
  const touched = useRef(0);
  useEffect(() => {
    const touch = () => { touched.current = Date.now(); };
    const on = ["pointerdown", "keydown", "wheel"] as const;
    on.forEach((kind) => window.addEventListener(kind, touch, { capture: true, passive: true }));
    return () => on.forEach((kind) => window.removeEventListener(kind, touch, { capture: true }));
  }, []);
  useComingOver((part, project) => {
    const it = allParts.find((one) => one.id === part);
    if (it && Date.now() - touched.current > LEFT_ALONE) openPart(project, it.name);
  });

  useEffect(() => {
    // A remembered id may name a project that is gone, and asking for its folder
    // would create one. Wait until the list says the project is really there.
    if (!projectId || dirs[projectId]) return;
    if (!projects.some((p) => p.id === projectId)) return;
    invoke<string>("project_dir", { projectId })
      .then((dir) => setDirs((map) => ({ ...map, [projectId]: dir })))
      .catch((e) => setError(String(e)));
  }, [projectId, dirs, projects]);

  // The engine makes a part's container a folder when the agent writes a second part
  // into it. The part being designed stays on screen rather than giving way to the
  // folder's overview in the middle of the turn.
  const seenFolder = useRef<{ id: string; folder: boolean } | null>(null);
  useEffect(() => {
    if (!project) return;
    const seen = seenFolder.current;
    seenFolder.current = { id: project.id, folder: project.folder };
    if (seen?.id !== project.id || seen.folder || !project.folder || partName !== null || project.first_set) return;
    const first = project.messages.find((m) => m.part)?.part ?? project.parts.find((p) => !p.assembly)?.name;
    if (first) setPartName(first);
  }, [project, partName]);

  const activeDir = projectId ? dirs[projectId] ?? null : null;
  // The part on screen, the way the workbench picks it when none is named.
  // A folder with no part chosen has the whole folder on screen.
  const stagePart = project?.folder ? partName : partName ?? project?.parts.find((p) => !p.assembly)?.name ?? null;
  // The one size a thing on the stage still needs is typed there, and its card in the chat stands back.
  const sizeOnStage = project?.parts.find((p) => p.name === stagePart)?.base?.need?.id ?? null;
  const answerSize = useRef<AnswerSize | null>(null);
  const conversation = useMemo(() => {
    if (!project || project.id !== projectId) return null;
    if (!project.folder) return { id: null, messages: project.messages };
    if (startingPart) return { id: draftId, messages: NO_MESSAGES };
    return chatBeside(project, talk, partName, draftId);
  }, [project, projectId, startingPart, draftId, partName, talk]);
  begunHere.current = project && !project.folder && !project.messages.length && !project.parts.some((p) => p.revision_id) ? project.id : null;
  const talkIs = conversation?.id && project?.parts.some((p) => p.id === conversation.id) ? conversation.id : null;
  if (partName && conversation?.id && talkIs !== talk) {
    if (talk && !project?.parts.some((p) => p.id === talk)) moveDraft(talk, conversation.id);
    setTalk(talkIs);
  }
  const chatParts = useMemo(
    () =>
      (project?.parts ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        title: p.title,
        assembly: Boolean(p.uses?.length),
        thumbnail: p.build?.thumbnail_url ? absolute(p.build.thumbnail_url) : null,
      })),
    [project?.parts],
  );
  const overview = project?.folder && !partName && !startingPart;
  const pickedOf = `${projectId}:${stagePart ?? ""}`;
  const chatVisible = screen === "workspace" && (overview || !partChatHidden);

  // A project has one turn at a time, and every sign of it comes from here: the frame, the bar with Stop, the
  // chat's own line and its Queue button.
  const chatIs = conversation?.id ?? null;
  const running = useTurn(projectId, (name, chatId) => {
    if (startingPart && chatId === chatIs && projectId) {
      choose(projectId, name);
      setPartName(name);
    }
  });
  const home = useCallback(
    (chatId: string | null, message: string | null) => (project && project.id === projectId ? turnChat(project, chatId, message) : chatId),
    [project, projectId],
  );
  const turn = useMemo(() => running && settledIn(running, home), [running, home]);
  const libraryTurn = busyChats[LIBRARY];
  const fromLibrary = projectId !== null && (making.has(projectId)
    // A window that was loaded again has not heard what the library's turn made.
    || Boolean(project && libraryTurn?.message && project.messages.some((m) => m.from_library === libraryTurn.message)));
  const library = fromLibrary ? libraryTurn : undefined;
  const working = projectId ? workingIn(library ? null : running, library ?? busyChats[projectId]) : null;
  const workingAt = working && !library && conversation ? home(working.chatId, working.message) : chatIs;
  const designer = working && SPEAKER;

  // The turn goes on under the id its conversation has now, and an idle one gives way to the chat on screen.
  const startedAs = running?.status.chatId ?? null;
  const settledAs = turn?.status.chatId ?? null;
  const resting = running?.status.phase === "idle";
  const conversing = conversation !== null;
  useEffect(() => {
    if (!projectId || !conversing || !turn) return;
    // The project's own chat is a new place only for one that began before there was a project, like a system that just got its name.
    if (startedAs !== settledAs && settledAs && (settledAs !== projectId || startedAs === null)) void invoke("turn_moved", { projectId, from: startedAs, to: settledAs }).catch(() => {});
    else if (resting && startedAs !== chatIs) void invoke("turn_focus", { projectId, chatId: chatIs }).catch(() => {});
  }, [projectId, conversing, !turn, startedAs, settledAs, resting, chatIs]);

  // The same turn seen from another chat of the project.
  const workingPart = project?.parts.find((p) => p.id === workingAt);
  const elsewhere = !working || workingAt === chatIs ? null
    : workingAt === projectId ? { where: "in the project chat", open: "Open project chat", onOpen: goOverview }
    : workingPart ? { where: `on ${isDraft(workingPart) ? workingPart.title ?? "a new part" : spokenName(workingPart)}`, open: "Open it", onOpen: () => showPart(workingPart.name) }
    : null;

  // How the last turn here ended, for the stage. A project's chats each have their own.
  const [endedTurns, setEndedTurns] = useState<Record<string, { chatId: string | null; message: string | null; how: "finished" | "stopped" | "failed" }>>({});
  const ended = projectId ? endedTurns[projectId] : undefined;
  const turnEnded = ended && (ended.chatId === LIBRARY || home(ended.chatId, ended.message) === chatIs) ? ended.how : null;

  // What a turn's end means for this window, read when it ends.
  const watchedChat = useRef<string | null>(null);
  watchedChat.current = chatVisible ? projectId : null;
  useEffect(() => {
    const told = new Set<string>();
    const heard = listen<TurnActivity>("turn-activity", ({ payload }) => {
      const { projectId: id, busy, completed, stopped } = payload;
      told.add(id);
      setBusyChats((map) => {
        const { [id]: _, ...rest } = map;
        return busy ? { ...rest, [id]: payload } : rest;
      });
      if (busy) return;
      // The library's turn ends for each part it made, too.
      const ended = id === LIBRARY ? [...makingRef.current] : [id];
      if (id === LIBRARY) setMaking(new Set());
      const how = completed ? "finished" : stopped ? "stopped" : "failed";
      const chatId = id === LIBRARY ? LIBRARY : payload.chatId;
      const message = payload.message ?? null;
      setEndedTurns((was) => ({ ...was, ...Object.fromEntries(ended.map((project) => [project, { chatId, message, how }])) }));
      const unwatched = ended.filter((project) => watchedChat.current !== project);
      if (unwatched.length > 0) setUnseenChats((seen) => new Set([...seen, ...unwatched]));
      // Every completed turn gets a cue: "ready" is for someone watching the part,
      // "arrival" carries to another window, where the reply is news.
      if (completed) cue(document.hasFocus() ? "ready" : "arrival");
    });
    // Asked once this window can hear, and never over what it heard: a turn that ended in between would stay on.
    void heard
      .then(() => invoke<TurnActivity[]>("turn_list"))
      .then((list) => setBusyChats((map) => ({ ...Object.fromEntries(list.filter((a) => !told.has(a.projectId)).map((a) => [a.projectId, a])), ...map })))
      .catch(() => {});
    return () => {
      heard.then((off) => off()).catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!projectId || !chatVisible) return;
    setUnseenChats((seen) => {
      if (!seen.has(projectId)) return seen;
      const rest = new Set(seen);
      rest.delete(projectId);
      return rest;
    });
  }, [projectId, chatVisible]);

  // A Linux .deb cannot replace itself, so only the AppImage checks the feed.
  const [canUpdate, setCanUpdate] = useState(updates && desktopPlatform !== "linux");
  useEffect(() => {
    if (desktopPlatform !== "linux") return;
    invoke<PlatformCapabilities>("platform_info").then((info) => {
      setCanUpdate(info.selfUpdates);
      // What the workbench says where it can't save a video.
      document.documentElement.toggleAttribute("data-videos-need-deb", info.videosNeedDeb === true);
    }).catch(() => {});
  }, []);

  const findUpdate = useCallback(async () => {
    if (!canUpdate || !import.meta.env.PROD || found.current) return found.current?.update ?? null;
    const info = await invoke<PlatformCapabilities>("platform_info").catch(() => null);
    const next = await check(info?.updateTarget ? { target: info.updateTarget } : undefined);
    if (next && !found.current) {
      found.current = { update: next, ready: next.download().then(() => true, () => false) };
      setUpdate(next);
      void found.current.ready.then(setUpdateDownloaded);
    }
    return next;
  }, [canUpdate]);

  useEffect(() => {
    if (!canUpdate) return;
    findUpdate().catch(() => {});
    const timer = setInterval(() => findUpdate().catch(() => {}), 6 * 60 * 60 * 1000);
    return () => clearInterval(timer);
  }, [canUpdate, findUpdate]);

  useEffect(() => {
    if (ready !== true) return;
    invoke<AboutInfo>("about_info").then(setAbout).catch(() => {});
  }, [ready]);

  const installUpdate = useCallback(async () => {
    if (!found.current || updating) return;
    setUpdating(true);
    setUpdateFailed(false);
    setError(null);
    try {
      const pending = found.current;
      if (await pending.ready) await pending.update.install();
      else await pending.update.downloadAndInstall();
      await invoke("relaunch_app");
    } catch (e) {
      setError(String(e));
      setUpdateFailed(true);
      setUpdating(false);
    }
  }, [updating]);

  // Asked for by the macOS menu item, which lives in Rust, and by About.
  const checkUpdatesNow = useCallback(async () => {
    if (!canUpdate || !import.meta.env.PROD) return;
    try {
      const next = await findUpdate();
      if (!next) {
        await message("You're on the newest version.", { title: "nurb" });
      } else if (
        await ask(`nurb ${next.version} is ready to install.`, {
          title: "nurb",
          okLabel: "Restart & Update",
          cancelLabel: "Later",
        })
      ) {
        await installUpdate();
      }
    } catch (e) {
      setError(String(e));
    }
  }, [canUpdate, findUpdate, installUpdate]);

  useEffect(() => {
    const unlisten = listen("menu:check-updates", () => void checkUpdatesNow());
    return () => {
      unlisten.then((fn) => fn()).catch(() => {});
    };
  }, [checkUpdatesNow]);

  // The menu bar's shortcuts, read through a ref so the listeners are set once
  // and still act on this render's state.
  const shortcuts = useRef<Record<string, () => void>>({});
  useEffect(() => {
    // Text size works on every screen, setup included, so it skips the gated map.
    const run = (action: string) => {
      if (action === "text-bigger") stepTextSize(1);
      else if (action === "text-smaller") stepTextSize(-1);
      else if (action === "text-reset") setTextSize(1);
      else shortcuts.current[action]?.();
    };
    const unlisten = ["new-part", "import-folder", "find", "library", "settings", "close-tab", "next-tab", "previous-tab", "text-bigger", "text-smaller", "text-reset"].map((action) =>
      listen(`menu:${action}`, () => run(action)),
    );
    // Windows and Linux have no menu bar to carry the keys, so the window listens for them.
    const onKey = (e: KeyboardEvent) => {
      const action = desktopPlatform !== "macos" ? shortcutAction(e) : null;
      if (!action) return;
      e.preventDefault();
      if (action === "close-window") void getCurrentWindow().close();
      else run(action);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      for (const off of unlisten) off.then((fn) => fn()).catch(() => {});
    };
  }, []);

  const refreshAgents = useCallback(async () => {
    const isLatest = agentStatusRequests.current.begin();
    setAgentStatusState((state) => (state === "ready" ? state : "loading"));
    try {
      const statuses = await invoke<AgentStatus[]>("agent_statuses");
      if (!isLatest()) return;
      setAgentStatuses(statuses);
      setAgentStatusState("ready");
    } catch (e) {
      if (isLatest()) setAgentStatusState((state) => (state === "ready" ? state : "error"));
      throw e;
    }
  }, []);

  useEffect(() => {
    if (ready === true) refreshAgents().catch(() => {});
  }, [ready, refreshAgents]);

  // Signing in happens outside this window, so coming back is when to notice.
  useEffect(() => {
    if (ready !== true) return;
    const onFocus = () => refreshAgents().catch(() => {});
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [ready, refreshAgents]);

  // First run: the AI picked during setup, and whether the picker has finished.
  const [picked, setPicked] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [setupStatuses, setSetupStatuses] = useState<AgentStatus[] | null>(null);
  useEffect(() => {
    if (ready === false) invoke<AgentStatus[]>("agent_statuses").then(setSetupStatuses).catch(() => {});
  }, [ready]);

  // Nobody chose a default yet: use an AI that is already signed in rather than
  // greeting a Claude user with ChatGPT's sign-in.
  useEffect(() => {
    if (localStorage.getItem("nurb-default-agent")) return;
    if (agentStatuses.find((status) => status.id === defaultAgent)?.loggedIn) return;
    const signedIn = agentStatuses.find((status) => status.loggedIn);
    if (signedIn) setDefaultAgent(signedIn.id);
  }, [agentStatuses, defaultAgent]);

  const chooseAgent = (id: string) => {
    setDefaultAgent(id);
    localStorage.setItem("nurb-default-agent", id);
  };

  // Your own model has no sign-in: its setup dialog saves the choice itself.
  const setUpOwnModel = () =>
    new Promise<boolean>((resolve) => {
      ownModelResolver.current = resolve;
      setShowOwnModel(true);
    });

  const finishOwnModel = (saved: boolean) => {
    setShowOwnModel(false);
    ownModelResolver.current?.(saved);
    ownModelResolver.current = null;
    refreshAgents().catch(() => {});
  };

  const signInAgent = async (id: string): Promise<boolean> => {
    if (id === "own") return setUpOwnModel();
    setSigningIn(id);
    setError(null);
    try {
      await invoke("agent_login", { agent: id });
      await refreshAgents();
      return true;
    } catch (e) {
      if (e !== "cancelled") setError(String(e));
      throw e;
    } finally {
      setSigningIn(null);
    }
  };

  const signOutAgent = async (id: string) => {
    try {
      await invoke("agent_logout", { agent: id });
    } finally {
      await refreshAgents();
    }
  };

  // A new part is its own container until the person puts it in a project, so
  // the library never shows an empty shelf waiting to be filled.
  const newPart = useCallback(async (folderId?: string) => {
    setLibraryError(null);
    try {
      if (folderId) {
        openPart(folderId, null);
        setPartChat({ project: folderId, id: crypto.randomUUID().replace(/-/g, "") });
        setShowArchived(false);
        setPartChatHidden(false);
        return folderId;
      }
      const created = await createProject(undefined, false);
      await loadProjects();
      openPart(created.id, null);
      setPartChatHidden(false);
      setShowArchived(false);
      return created.id;
    } catch (e) {
      setLibraryError(e instanceof Error ? e.message : String(e));
      return null;
    }
  }, [loadProjects, openPart]);

  // Set below, once everything it closes is there.
  const askNewRef = useRef<(text: string) => Promise<void>>(async () => {});
  const goFindRef = useRef<(project: OtherProject) => void>(() => {});
  // Public systems to join, while there are systems here and on the site.
  const joins = systems && person?.systems === true;
  const [systemStart, setSystemStart] = useState<string | null>(null);
  const joined = useCallback(
    async (id: string, begun: string) => {
      const empty = begunHere.current === begun;
      await loadProjects();
      openPart(id, null);
      setPartChatHidden(false);
      setShowArchived(false);
      if (!empty) return;
      // Asked again right before, because an agent, a phone or a file can have come in meanwhile.
      const now = await fetchProject(begun).catch(() => null);
      const waits = unstashDraft(`standalone-${begun}`);
      if (waits.text.trim() || waits.files.length) return stashDraft(`standalone-${begun}`, waits);
      if (!now || now.folder || now.messages.length || now.parts.some((part) => !isDraft(part)) || begun in busyRef.current) return;
      await deleteProject(begun).catch(() => {});
      await loadProjects();
    },
    [loadProjects, openPart],
  );
  const joining = useJoining({
    on: joins,
    onJoined: joined,
    onLook: async (part) => {
      const { id, title, by, tools, picture, photo } = await lookAtOther(part.id);
      goFindRef.current({ id, title, by, tools, made_with: "", picture, photo });
    },
  });

  // Files dropped on the library go to a new part, in the chat that keeps them.
  const startWith = useCallback(
    async (message: TurnMessage) => {
      const { id } = await createProject(undefined, false);
      try {
        await invoke("turn_send", { projectId: id, message });
      } catch (e) {
        await deleteProject(id).catch(() => {});
        throw e;
      }
      await loadProjects();
      setPartChatHidden(false);
      setShowArchived(false);
      openPart(id, null);
    },
    [loadProjects, openPart],
  );

  // The library's agent started a part. It opens at once, unless the person has gone to
  // another part meanwhile: then its tab only joins the others.
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const libraryStarted = useCallback(
    async (id: string) => {
      setMaking((ids) => new Set(ids).add(id));
      await loadProjects();
      if (screenRef.current !== "library") return setTabs((open) => addTab(open, { projectId: id, part: null }));
      setPartChatHidden(false);
      setShowArchived(false);
      openPart(id, null);
    },
    [loadProjects, openPart],
  );

  // A starter becomes the project's part, built, and the workspace opens on it. From the
  // library, with no project open, it gets a new one of its own the way New part does.
  const startFromStarter = useCallback(
    async (name: string, into?: string, without?: string[]) => {
      const id = into ?? (await createProject(undefined, false)).id;
      const { part } = await startFrom(id, name, without);
      await loadProjects();
      openPart(id, part);
    },
    [loadProjects, openPart],
  );

  // An agent names a draft with its first write, and can give any part another name later. Nothing in the shell asked
  // for that, so the selection and the tabs follow it here.
  const partRenamedRef = useRef(partRenamed);
  partRenamedRef.current = partRenamed;
  const partNames = useRef(new Map<string, string>());
  useEffect(() => {
    const before = partNames.current;
    partNames.current = new Map(allParts.map((part) => [part.id, part.name]));
    for (const part of allParts) {
      const was = before.get(part.id);
      if (was && was !== part.name) partRenamedRef.current(part.project_id, was, part.name);
    }
  }, [allParts]);

  // A project card shows activity from any conversation in the project.
  const designing = useMemo(() => {
    const busy = (projectId: string) => projectId in busyChats || making.has(projectId);
    return new Set([
      ...allParts.filter((part) => !part.folder && busy(part.project_id)).map((part) => part.id),
      ...projects.filter((project) => project.folder && busy(project.id)).map((project) => project.id),
    ]);
  }, [allParts, projects, busyChats, making]);

  // The part's own container becomes the folder when it has no project yet;
  // otherwise the folder is made and the part moves into it.
  const addToProject = useCallback(
    async (part: PickTarget, target: { id: string } | { name: string }) => {
      setMoving(true);
      setMoveError(null);
      try {
        let projectTarget = "id" in target ? target.id : null;
        if (!projectTarget && "name" in target) {
          if (!part.folder) {
            // The engine files the existing transcript under the part on promotion.
            const folder = await promoteToFolder(part.project_id, target.name);
            projectTarget = folder.id;
          } else {
            const folder = await createProject(target.name, true);
            projectTarget = folder.id;
          }
        }
        if (part.id && projectTarget && projectTarget !== part.project_id) {
          await movePart(part.id, projectTarget);
        }
        await loadProjects();
        setPicking(null);
        if (projectTarget) openPart(projectTarget, part.id ? part.name : null);
        setShowArchived(false);
      } catch (e) {
        setMoveError(e instanceof Error ? e.message : String(e));
      } finally {
        setMoving(false);
      }
    },
    [loadProjects, openPart],
  );

  // A named project is a folder; a part's own container is never named.
  const createFolder = useCallback(
    async (name: string) => {
      const created = await createProject(name, true);
      await loadProjects();
      openPart(created.id, null);
    },
    [loadProjects, openPart],
  );

  const runImport = useCallback(
    async (path: string) => {
      setLibraryError(null);
      setImporting(true);
      try {
        const imported = await importFolder(path);
        await loadProjects();
        openProject(imported.id);
      } catch (e) {
        setLibraryError(e instanceof Error ? e.message : String(e));
      } finally {
        setImporting(false);
      }
    },
    [loadProjects, openProject],
  );

  const pickAndImport = useCallback(async () => {
    setLibraryError(null);
    try {
      const picked = await openFileDialog({ directory: true, title: "Choose a folder to import" });
      if (typeof picked === "string") await runImport(picked);
    } catch (e) {
      setLibraryError(e instanceof Error ? e.message : String(e));
    }
  }, [runImport]);

  // "Open in nurb" on a page arrives as nurb://open/<id>. Rust holds the link until the engine
  // is up. A project opens in Find, which has who made it and keeps the credit. For a link from
  // before projects, the dialog shows the part before anything is copied. A starter,
  // nurb://starter/<name>, takes its turn in the same dialog.
  const [shared, setShared] = useState<{ link: string; peek: SharedPeek | null; projects?: boolean; error: string | null; busy: boolean } | null>(null);
  const sharedQueue = useRef<string[]>([]);
  // The project whose code the person said yes to in that dialog.
  const [trusted, setTrusted] = useState<string | null>(null);
  // Set here rather than read off the last render: one link can be announced to two
  // listeners, and the one that finds nothing must not close what the other just opened.
  const sharedOpen = useRef<string | null>(null);

  const showNextShared = useCallback(() => {
    const link = sharedQueue.current.shift();
    sharedOpen.current = link ?? null;
    if (!link) return setShared(null);
    setShared({ link, peek: null, error: null, busy: false });
    if (isStarterLink(link)) return;
    void (async () => {
      try {
        const projects = await isOpen();
        const project = projects ? await projectBehind(link) : null;
        if (sharedOpen.current !== link) return;
        if (project) {
          goFindRef.current(project);
          return showNextShared();
        }
        const peek = await peekSharedPart(link, projects);
        setShared((now) => (now?.link === link ? { ...now, peek, projects } : now));
      } catch (e) {
        setShared((now) => (now?.link === link ? { ...now, error: e instanceof Error ? e.message : whyNot(e) } : now));
      }
    })();
  }, [isOpen]);

  /** A new part with a request in its chat box, for the person to send. */
  const askNew = useCallback(
    async (text: string) => {
      const id = await newPart();
      if (!id) return;
      setSettingsSection(null);
      setProjectPanel(null);
      setPartChatHidden(false);
      seedComposer(id, text);
    },
    [newPart, seedComposer],
  );

  askNewRef.current = askNew;

  // "Ask nurb for this" on nurb.app/can-do arrives as nurb://ask?text=…: a new part with
  // the request in its chat box. Never sent from here: a web page does not speak for the person.
  const lastAsked = useRef({ link: "", at: 0 });
  const askFromLink = useCallback(
    async (link: string) => {
      const text = askedFor(link);
      // A second click on the same button would make a second part.
      if (!text || (lastAsked.current.link === link && Date.now() - lastAsked.current.at < 10_000)) return;
      lastAsked.current = { link, at: Date.now() };
      await askNew(text);
    },
    [askNew],
  );
  const takeSharedLinks = useCallback(async () => {
    for (const link of await invoke<string[]>("take_open_links")) {
      if (link.startsWith("nurb://ask")) await askFromLink(link);
      // A second click on a starter that is already asked about would make a second copy.
      else if (!isStarterLink(link) || ![sharedOpen.current, ...sharedQueue.current].includes(link)) sharedQueue.current.push(link);
    }
    if (!sharedOpen.current) showNextShared();
  }, [showNextShared, askFromLink]);

  const openShared = useCallback(async () => {
    if (!shared?.peek) return;
    const { link, peek } = shared;
    setShared({ ...shared, busy: true });
    try {
      const opened = await openSharedPart(link, peek.mark, shared.projects);
      if (peek.mark) setTrusted(opened.project_id);
      await loadProjects();
      openProject(opened.project_id, opened.part);
      showNextShared();
    } catch (e) {
      setShared((now) => (now?.link === link ? { ...now, busy: false, error: e instanceof Error ? e.message : String(e) } : now));
    }
  }, [shared, loadProjects, openProject, showNextShared]);

  // Read when the dialog shows. Opening the part hides the library, which saves them; Cancel leaves them as ticks.
  const tickedRef = useRef<Ticked | null>(null);
  const openingStarter = useRef(false);
  const openStarter = useCallback(async (link: string, name: string, without: string[]) => {
    // The button is off only once the page has drawn again, and a click before that would make a second copy.
    if (openingStarter.current) return;
    openingStarter.current = true;
    setShared((now) => (now?.link === link ? { ...now, busy: true } : now));
    try {
      await startFromStarter(name, undefined, without);
      setSettingsSection(null);
      setProjectPanel(null);
      setPartChatHidden(false);
      setShowArchived(false);
      showNextShared();
    } catch (e) {
      setShared((now) => (now?.link === link ? { ...now, busy: false, error: e instanceof Error ? e.message : String(e) } : now));
    } finally {
      openingStarter.current = false;
    }
  }, [startFromStarter, showNextShared]);

  useEffect(() => {
    if (!served) return;
    void takeSharedLinks();
    const off = listen("open-links", () => void takeSharedLinks());
    return () => {
      off.then((fn) => fn()).catch(() => {});
    };
  }, [served, takeSharedLinks]);

  // Patched once for the life of the page. Inside the listener effect below
  // these would stack: one more wrapper and one more listener per refetch.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const report = (text: string) => void invoke("debug_log", { text }).catch(() => {});
    const warn = console.warn;
    const error = console.error;
    console.warn = (...args: unknown[]) => { warn(...args); report(`warn: ${args.map(String).join(" ")}`); };
    console.error = (...args: unknown[]) => { error(...args); report(`error: ${args.map(String).join(" ")}`); };
    const onRejection = (e: PromiseRejectionEvent) => report(`unhandled: ${String(e.reason)}`);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      console.warn = warn;
      console.error = error;
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  // The list the test hook resolves a name against, read at event time so the
  // listeners below subscribe once instead of on every refetch.
  const projectsRef = useRef(projects);
  projectsRef.current = projects;
  const partsRef = useRef(allParts);
  partsRef.current = allParts;

  // The debug hook on 127.0.0.1:7399, so a test can drive the app without
  // touching the keyboard or the mouse.
  useEffect(() => {
    if (!served) return;
    const offs = [
      listen<string>("test-create", async (event) => {
        try {
          await createFolder(event.payload);
        } catch (e) {
          setLibraryError(String(e));
        }
      }),
      listen<string>("test-open", (event) => {
        const found = projectsRef.current.find((p) => p.name === event.payload);
        if (found) openProject(found.id);
      }),
      listen<string>("test-import", (event) => void runImport(event.payload)),
      listen<string>("test-part", (event) => {
        const found = partsRef.current.find((p) => p.name === event.payload);
        if (found) openPart(found.project_id, found.name);
      }),
      listen<string>("test-param", (event) => {
        // The control's own events, through React's native setter, so the page sees
        // exactly what a drag, a keystroke or a pick produces. Split on the first "="
        // only, because typed text can hold one.
        const at = event.payload.indexOf("=");
        const shown = event.payload.slice(0, at).replace(/_/g, " ");
        const value = event.payload.slice(at + 1);
        const label = Array.from(document.querySelectorAll("label")).find((l) => l.textContent === shown);
        const target =
          document.querySelector<HTMLElement>(`input[type="range"][aria-label="${shown}"]`) ??
          (label?.htmlFor ? document.getElementById(label.htmlFor) : null);
        if (!target) return;
        if (target.getAttribute("role") === "radiogroup") {
          Array.from(target.querySelectorAll<HTMLButtonElement>('[role="radio"]'))
            .find((b) => b.textContent === value)
            ?.click();
          return;
        }
        const proto = target instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
        Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(target, value);
        target.dispatchEvent(new Event("input", { bubbles: true }));
        target.dispatchEvent(new Event("change", { bubbles: true }));
      }),
    ];
    return () => {
      // Unregistering a listener the webview already dropped throws, and the
      // page must not carry an unhandled rejection for a teardown that worked.
      offs.forEach((off) => off.then((fn) => fn()).catch(() => {}));
    };
  }, [served, runImport, openPart, openProject, createFolder]);

  // Shows whichever tab the change left active, or the library when none is left.
  const showTabs = (next: Tabs) => {
    setTabs(next);
    const tab = next.active === null ? null : next.open[next.active];
    if (!tab) return setScreen("library");
    setTalk(null);
    setPartChat(null);
    setProjectId(tab.projectId);
    setPartName(tab.part);
    setShowArchived(false);
    setScreen("workspace");
  };

  // A closed tab's conversation keeps any turn it is running, and the library card
  // says the part is being designed.
  const closeTabAt = (index: number) => {
    const next = closeTab(tabs, index);
    if (screen === "workspace" && index === tabs.active) {
      // The settings of the project that was in it go too.
      setProjectPanel(null);
      showTabs(next);
    } else setTabs(next);
  };

  const tabParts = tabs.open.map((tab) =>
    tab.part
      ? allParts.find((p) => p.project_id === tab.projectId && p.name === tab.part)
      : allParts.find((p) => p.project_id === tab.projectId && !p.folder && !p.assembly),
  );
  const tabViews: TabView[] = tabs.open.map((tab, i) => {
    const part = tabParts[i];
    const folder = projects.find((p) => p.id === tab.projectId);
    return {
      key: tab.projectId,
      folder: Boolean(folder?.folder),
      label:
        // The same name the header has always shown, so a tab reads as the part.
        folder?.folder ? folder.name : part && !isDraft(part) ? spokenName(part) : part?.title ?? (tab.projectId === systemStart ? "New system" : libraryKnown ? "New part" : "Loading…"),
      only:
        folder?.folder && tab.part && part && aloneIn(allParts.filter((p) => p.project_id === tab.projectId), tab.part)
          ? besideProject(part, folder.name)
          : null,
      renamable: Boolean(!folder?.folder && part && !isDraft(part)),
      thumbnail: !folder?.folder && part && !isDraft(part) && part.build?.thumbnail_url ? absolute(part.build.thumbnail_url) : null,
      busy: isBusy(tab.projectId),
      unseen: unseenChats.has(tab.projectId),
    };
  });

  // Three screens stand in front of the app: setup, connecting an AI, the engine starting.
  const connecting =
    ready === true && !connected && (agentStatusState === "ready" ? needsConnect(agentStatuses) : picked !== null);
  const gate = ready === false ? "setup" : connecting ? "connect" : !served ? "engine" : "app";
  const firstGate = useRef(gate);

  const leaveOverlays = () => {
    setSettingsSection(null);
    setProjectPanel(null);
  };
  // The tab whose part or project is on screen. Settings covers it, and so does a project opened from the library.
  const shownTab = settingsSection || screen !== "workspace" ? null : tabs.active;
  const goHome = () => {
    leaveOverlays();
    setScreen("library");
    setShowArchived(false);
    setLibraryQuery("");
  };
  const openSettings = () => setSettingsSection((section) => section ?? (syncStatus?.problems.length ? "general" : lastSection()));
  const place = settingsSection ? "settings" : projectPanel || screen === "workspace" ? null : screen;
  // Library again, while it is on screen, clears the search and leaves the archive.
  const goLibrary = () => {
    if (place === "library") return goHome();
    leaveOverlays();
    setScreen("library");
  };
  const goPage = () => {
    leaveOverlays();
    setPageShown(true);
    opened();
    setProfileNew(false);
    setScreen("page");
  };
  const goFind = (project?: OtherProject) => {
    leaveOverlays();
    if (project) setLookAt(project);
    setFindShown(true);
    setScreen("find");
  };
  goFindRef.current = goFind;
  // From the library or Settings, stepping starts at the first tab or the last.
  const stepTabs = (by: 1 | -1) => {
    leaveOverlays();
    showTabs(stepTab(shownTab === null ? { ...tabs, active: null } : tabs, by));
  };
  const openFolder = shownTab !== null && project?.folder ? project.id : undefined;
  shortcuts.current =
    gate !== "app" || engineLost
      ? {}
      : {
          "new-part": () => {
            leaveOverlays();
            void newPart(openFolder);
          },
          "import-folder": () => {
            if (!ownEngine) return;
            leaveOverlays();
            setScreen("library");
            void pickAndImport();
          },
          find: () => {
            leaveOverlays();
            setScreen("library");
            setFindKey((key) => key + 1);
          },
          library: () => {
            leaveOverlays();
            setScreen("library");
          },
          "close-tab": () => {
            if (shownTab !== null) closeTabAt(shownTab);
          },
          "next-tab": () => stepTabs(1),
          "previous-tab": () => stepTabs(-1),
          settings: openSettings,
        };

  const chatAgents = agentStatuses
    .filter((status) => status.installed)
    .map((status) => ({
      id: status.id,
      label: AGENT_LABEL[status.id] ?? status.label,
      loggedIn: status.loggedIn,
      warning: status.warning,
    }));

  const addAgent =
    showAddAgent ? (
      <AddAgent
        missing={agentStatuses.filter((status) => !status.installed)}
        onClose={() => {
          setShowAddAgent(false);
          refreshAgents().catch(() => {});
        }}
      />
    ) : showOwnModel ? (
      <OwnModel onClose={finishOwnModel} />
    ) : null;

  // Sheet 28: the downloaded update, over the bottom left corner. Nobody can be anywhere in nurb
  // without being offered it: in the app the side bar has it too, and a screen in front of the app
  // shows this card, or a button where something stopped.
  const inFront = gate !== "app" || engineLost;
  const readyUpdate = updateDownloaded ? { installing: updating, failed: updateFailed, onInstall: () => void installUpdate() } : undefined;
  const updateCard = (
    <AnimatePresence>
      {update && (inFront ? updateDownloaded : updateAsked || screen === "library") && !updateDismissed ? (
        <UpdateCard
          version={update.version}
          installing={updating}
          onLater={() => {
            setUpdateDismissed(true);
            setUpdateAsked(false);
          }}
          onInstall={() => void installUpdate()}
          className="fixed bottom-7 left-[calc(16px+var(--side-bar,0px))] z-20"
        />
      ) : null}
    </AnimatePresence>
  );

  // The same cells head every screen, so switching reads as one bar.
  // Until something is said in it, a new system stands beside the ones that are there.
  const begins = systemStart !== null && systemStart === projectId && !conversation?.messages.length;
  const headerTabs = (
    <HeaderTabs
      tabs={tabViews}
      active={shownTab}
      onSelect={(index) => {
        leaveOverlays();
        // A project's tab clicked again goes back to its overview.
        if (index === shownTab && tabViews[index]?.folder) goOverview();
        else showTabs({ ...tabs, active: index });
      }}
      onClose={closeTabAt}
      onNewPart={() => {
        leaveOverlays();
        void newPart(openFolder);
      }}
      onRename={(index, name) => {
        const part = tabParts[index];
        if (!part) return;
        renamePart(part.id, name)
          .then((renamed) => partRenamed(part.project_id, renamed.was, renamed.name))
          .catch((e) => setError(e instanceof Error ? e.message : String(e)));
      }}
    />
  );

  const app = (
    // Its 40 px and the 12 beside it, which every page leaves free.
    <div className="contents" style={{ "--side-bar": "52px" } as CSSProperties}>
      <SideBar
        at={place}
        places={[
          { id: "library", label: "Library", icon: "grid", keys: shortcut("["), onGo: goLibrary },
          // Only once there is a site with projects on it.
          ...(person
            ? [
                { id: "find", label: "Find", icon: "search" as const, onGo: () => goFind() },
                { id: "page", label: "Profile", icon: "user" as const, fresh: profileNew && !(person.email && person.name), picture: person.email && person.name ? <Face name={person.shown || person.name} face={face} className={face ? "size-5 rounded-[4px]" : "size-9"} /> : undefined, onGo: goPage },
              ]
            : []),
        ]}
        last={[
          ...(update
            ? [{
                id: "update",
                label: "Update",
                icon: "download" as const,
                fresh: true,
                onGo: () => {
                  setUpdateDismissed(false);
                  setUpdateAsked(true);
                },
              }]
            : []),
          {
            id: "settings",
            label: "Settings",
            icon: "gear",
            keys: shortcut(","),
            problem: syncStatus?.problems.length ? "sync needs attention" : undefined,
            onGo: openSettings,
          },
        ]}
      />
      <div data-screen="workspace" hidden={screen !== "workspace"}>
        {error ? (
          <div
            role="alert"
            className="panel fixed top-[76px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 px-3 py-2"
          >
            <span className="text-label text-fail">{error}</span>
            <button type="button" className="btn-label text-muted hover:text-ink" onClick={() => setError(null)}>
              Dismiss
            </button>
          </div>
        ) : null}
        <PartView
          project={project}
          earlierChats={conversation && "history" in conversation ? conversation.history : undefined}
          libraryOpen={screen !== "workspace"}
          chatReplies={conversation?.messages.filter((m) => m.role !== "user").length}
          chatHidden={partChatHidden}
          onMovePart={project?.folder ? (part) => {
            setMoveError(null);
            setPicking({ ...part, project_id: project.id, folder: true });
          } : undefined}
          onChatHiddenChange={setPartChatHidden}
          opening={Boolean(projectId) && !project}
          trusted={Boolean(projectId) && projectId === trusted}
          partName={partName}
          designer={designer}
          elsewhere={elsewhere}
          stopping={working?.stopping}
          onStopDesigner={() => void invoke("turn_stop", { projectId: library ? LIBRARY : projectId }).catch(() => {})}
          turnEnded={turnEnded}
          onSelectPart={showPart}
          overviewKey={overviewKey}
          newPart={startingPart}
          onOpenProject={project && projectId ? () => setProjectPanel({ id: projectId, name: project.name }) : undefined}
          onNewPart={project?.folder ? () => void newPart(project.id) : undefined}
          onStartFrom={projectId ? (name, without) => startFromStarter(name, projectId, without) : undefined}
          onAddToProject={
            project && !project.folder && project.parts[0]
              ? () => {
                  setMoveError(null);
                  setPicking({ ...project.parts[0], project_id: project.id, folder: false });
                }
              : undefined
          }
          onPointAt={(text) => projectId && seedComposer(projectId, text)}
          onSay={projectId ? (text) => setSaying({ projectId, id: Date.now(), text }) : undefined}
          onAnswerSize={projectId ? (ask, size) => answerSize.current ? answerSize.current(ask, size) : Promise.reject(new Error("Open the chat first.")) : undefined}
          pickedFeature={feature?.of === pickedOf ? feature.text : null}
          onPickFeature={(text) => setFeature(text === null ? null : { of: pickedOf, text })}
          onPartRenamed={(was, name) => projectId && partRenamed(projectId, was, name)}
          onManagePrinters={() => setSettingsSection("tools")}
          onManageHardware={() => setSettingsSection("hardware")}
          onHandDoor={ownEngine ? onHandDoor : undefined}
          onSaveFile={saveToDownloads}
          onKeepFile={writeDownload}
          onChooseExportFolder={chooseExportFolder}
          onSuggestExportSettings={(input) => invoke("suggest_export_settings", { agent: defaultAgent, input })}
          onOpenInSlicer={ownEngine ? openInSlicer : undefined}
          onShowFolder={ownEngine ? showFolder : undefined}
          onShareVideo={isMac ? (path) => void invoke("share_video", { path }).catch(() => showFolder(path)) : undefined}
          wifiDoor={wifiDoor}
          onCopyText={writeText}
          onCopyPicture={async (picture) => void (await invoke("copy_picture", new Uint8Array(await picture.arrayBuffer())))}
          onOpenLink={(url) => void openUrl(url).catch(() => {})}
          publish={publish}
          publishSystem={publishSystem}
          instead={joining.stage(projectId, conversation?.id, partName) ?? (begins && !project?.folder && !joining.view(projectId, conversation?.id) ? <SystemsThere key={projectId} onMake={async (system) => {
            const begun = projectId!;
            const { project_id } = await takeOther(system.id, 0, "make");
            await joined(project_id, begun);
            seedComposer(project_id, HOLDER);
          }} /> : begins && project?.stands_on ? <StandsOn title={project.stands_on} parts={chatParts} /> : undefined)}
          marks={marks}
          dragRegion
          header={{
            before: <TrafficLights />,
            onHome: goHome,
            nav: headerTabs,
            end: <WindowControls />,
          }}
          chat={
            projectId && activeDir && conversation ? (
              <Chat
                key={conversation.id ?? `standalone-${projectId}`}
                chatId={conversation.id}
                runner={turn}
                elsewhere={elsewhere}
                projectId={projectId}
                path={activeDir}
                // The project name gives part chats a way to point back to Overview.
                wholeProject={Boolean(project?.folder)}
                makesFor={project?.system?.theirs?.title}
                standsOn={project?.stands_on}
                subject={
                  project?.folder
                    ? project.name
                    : project?.parts[0] && !isDraft(project.parts[0])
                    ? spokenName(project.parts[0])
                    : "this part"
                }
                messages={conversation.messages}
                defaultAgent={defaultAgent}
                agents={chatAgents}
                hidden={!chatVisible}
                seed={(chatVisible && composerSeeds[projectId]) || null}
                onSeed={() => setComposerSeeds(({ [projectId]: _, ...rest }) => rest)}
                say={chatVisible && saying?.projectId === projectId ? saying : null}
                onSaid={() => setSaying(null)}
                answerSize={answerSize}
                sizeOnStage={chatVisible ? sizeOnStage : null}
                feature={feature?.of === pickedOf ? feature.text : null}
                onFeatureDone={() => setFeature(null)}
                onAgent={chooseAgent}
                onPrinters={() => setSettingsSection("tools")}
              onSignIn={signInAgent}
                offer={ownEngine && project?.on_hand?.offer === "chat" ? project.on_hand.name : null}
                parts={chatParts}
                onStage={stagePart}
                onOpenPart={showPart}
                newPart={startingPart}
                begins={begins}
                held={joining.view(projectId, conversation.id)}
                back={joining.back(projectId, conversation.id)}
                onBack={() => joining.onBack(projectId, conversation.id)}
                // Only what can be a new part is asked about, and never while somebody talks about one that is there.
                onHold={joins ? async (message, saw) => {
                  if (begins && !project?.folder) await answered(projectId, { begins: true }).catch(() => {});
                  return joining.hold(projectId, partName, message, saw, !begins && (startingPart || !partName || !project?.folder));
                } : undefined}
                fromLibrary={fromLibrary}
                choosing={Boolean(project?.parts.find((p) => p.name === stagePart)?.joints?.ways.length)}
              />
            ) : null
          }
        />
      </div>

      {findShown && person ? (
        <div data-screen="find" hidden={screen !== "find"}>
          <Find
            hidden={screen !== "find"}
            look={lookAt}
            onLooked={() => setLookAt(null)}
            tabs={headerTabs}
            onHome={goHome}
            onNewPart={() => void newPart()}
            onTaken={async (projectId, part, seed) => {
              await loadProjects();
              if (seed === "") {
                // Nothing to finish: a system of their own begins there, like a new part, so its first choices have a stage.
                setSystemStart(projectId);
                await newPart(projectId);
              } else if (seed) {
                openPart(projectId, null);
                setPartChatHidden(false);
                seedComposer(projectId, seed);
              } else openProject(projectId, part);
            }}
            onTools={() => setSettingsSection("tools")}
            onDesign={(word) => void askNew(word)}
            me={person.email === null ? null : person.name}
            follows={follows}
            joins={joins}
            onPick={person.offers ? (person.email && person.name ? goPage : goHome) : undefined}
          />
        </div>
      ) : null}

      {pageShown && person ? (
        <div data-screen="page" hidden={screen !== "page"}>
          <Profile
            hidden={screen !== "page"}
            person={person}
            face={face}
            faceWaits={faceWaits}
            stands={stands}
            parts={allParts}
            tabs={headerTabs}
            onHome={goHome}
            onNewPart={() => void newPart()}
            onFind={() => goFind()}
            onFace={lookAtMine}
            onOpen={(part) => openPart(part.project_id, part.name)}
            onProject={(id) => openPart(id, null)}
            onPreview={(part) => {
              preview(part.id);
              openPart(part.project_id, part.name);
            }}
          />
        </div>
      ) : null}

      <div data-screen="library" hidden={screen !== "library"}>
        <Library
          hidden={screen !== "library"}
          tickedRef={tickedRef}
          marks={marks}
          onFind={person ? goFind : undefined}
          chat={(onClose, ideas, onSend, seed, onSeed, onFiles) => served && (
            <LibraryChat
              ideas={ideas}
              onSend={onSend}
              onFiles={onFiles}
              onStart={startWith}
              seed={seed}
              onSeed={onSeed}
              hidden={screen !== "library"}
              onClose={onClose}
              defaultAgent={defaultAgent}
              agents={chatAgents}
              onAgent={chooseAgent}
              onPrinters={() => setSettingsSection("tools")}
              onSignIn={signInAgent}
              onLibraryPart={(id) => void libraryStarted(id)}
              held={joining.view(LIBRARY, null)}
              onHold={joins ? (message, saw) => joining.hold(LIBRARY, null, message, saw) : undefined}
              back={joining.back(LIBRARY, null)}
              onBack={() => joining.onBack(LIBRARY, null)}
            />
          )}
          projects={projects}
          allParts={allParts}
          loading={!libraryKnown}
          designing={designing}
          onHome={goHome}
          query={libraryQuery}
          onQueryChange={setLibraryQuery}
          showArchived={showArchived}
          findKey={findKey}
          importing={importing}
          error={libraryError ?? error}
          onSelectAll={() => setShowArchived(false)}
          onSelectArchived={() => setShowArchived(true)}
          onOpenPart={(id, name) => {
            openPart(id, name);
            // Its tab may be on the print plate.
            if (!name) setOverviewKey((key) => key + 1);
          }}
          onNewPart={(folderId) => void newPart(folderId)}
          onStartFrom={(name, without) => startFromStarter(name, undefined, without)}
          onCreateProject={createFolder}
          onNewSystem={systems ? (ask) => {
            if (!joins) return ask("I want my own system for ");
            void newPart().then((id) => id && setSystemStart(id));
          } : undefined}
          onAddToProject={(part) => {
            setMoveError(null);
            setPicking(part);
          }}
          onImportFolder={ownEngine ? () => void pickAndImport() : undefined}
          onPartRenamed={partRenamed}
          onRemoved={(id) => {
            if (id === projectId) setProjectId(null);
            void loadProjects();
          }}
          onPrinters={() => setSettingsSection("tools")}
          onOpenProject={(id, name) => setProjectPanel({ id, name })}
          tabs={headerTabs}
        />
      </div>

      {projectPanel ? (
        <div data-screen="project" className="fixed inset-0 z-10">
          <ProjectPanel
            onHome={goHome}
            tabs={headerTabs}
            projectId={projectPanel.id}
            name={projectPanel.name}
            onClose={() => setProjectPanel(null)}
            onAsk={(part, text) => {
              if (part) setPartChatHidden(false);
              seedComposer(projectPanel.id, text);
              setProjectPanel(null);
              openPart(projectPanel.id, part);
            }}
          />
        </div>
      ) : null}

      {settingsSection ? (
        <div data-screen="settings" className="fixed inset-0 z-10">
          <Settings
            onHome={goHome}
            tabs={headerTabs}
            agents={agentStatuses.filter((status) => status.installed || status.id === "antigravity")}
            agentStatusState={agentStatusState}
            signingIn={signingIn}
            serve={serveInfo}
            about={about}
            onCheckUpdates={canUpdate && import.meta.env.PROD ? () => void checkUpdatesNow() : undefined}
            syncStatus={syncStatus}
            onSyncStatus={setSyncStatus}
            ownEngine={ownEngine !== false}
            initialSection={settingsSection}
            onSignIn={signInAgent}
            onSignOut={signOutAgent}
            onGeminiKey={async (key) => {
              setSigningIn("antigravity");
              try {
                await invoke("set_gemini_key", { key });
                await refreshAgents();
              } finally {
                setSigningIn(null);
              }
            }}
            onMoreAgents={() => setShowAddAgent(true)}
          />
        </div>
      ) : null}

      {shared && isStarterLink(shared.link) ? (
        <StarterLinkDialog
          key={shared.link}
          name={starterNamed(shared.link)}
          ticked={tickedRef.current}
          error={shared.error}
          busy={shared.busy}
          onOpen={(name, without) => void openStarter(shared.link, name, without)}
          onNewPart={() => {
            showNextShared();
            leaveOverlays();
            void newPart();
          }}
          onCancel={showNextShared}
        />
      ) : shared ? (
        <SharedPartDialog
          key={shared.link}
          peek={shared.peek}
          error={shared.error}
          busy={shared.busy}
          onOpen={() => void openShared()}
          onCancel={showNextShared}
        />
      ) : null}

      {picking ? (
        <ProjectPicker
          title={picking.folder ? `Move ${spokenName(picking)} to another project` : `Add ${spokenName(picking)} to a project`}
          targets={moveTargets(projects, picking)}
          busy={moving}
          error={moveError}
          onPick={(id) => void addToProject(picking, { id })}
          onCreate={(name) => void addToProject(picking, { name })}
          onCancel={() => setPicking(null)}
        />
      ) : null}

      {addAgent}
      {inFront ? null : updateCard}

      {/* Work the window should mention, over everything and out of the way. */}
      <LiveActivity
        activity={activity}
        onDismiss={dismissActivity}
        className="fixed inset-x-0 bottom-5 z-40"
      />
    </div>
  );

  // The next screen is there at once and fades in. It never waits for the last one to fade
  // out: a window nobody can see gets no animation frames, so that fade would never end.
  return (
    <OwnFace.Provider value={face}>
      <motion.div
        key={gate}
        initial={gate === firstGate.current || document.hidden ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: reduced ? 0 : duration.arrive, ease: OUT }}
      >
        {gate === "setup" ? (
          <Setup
            repair={repair}
            onDone={() => setReady(true)}
            update={readyUpdate}
            updateCard={updateCard}
            picker={setupStatuses && needsConnect(setupStatuses) ? { picked, onPick: setPicked } : undefined}
          />
        ) : gate === "connect" ? (
          <ConnectAI
            updateCard={updateCard}
            statuses={agentStatuses}
            pending={picked}
            onSignIn={signInAgent}
            onRefresh={refreshAgents}
            onConnected={(id) => {
              if (id) chooseAgent(id);
              setConnected(true);
            }}
          />
        ) : gate === "engine" ? (
          <EngineStarting error={serveError} log={serveLog} update={readyUpdate} updateCard={updateCard} onRetry={() => void startServe(true)} />
        ) : (
          <>
            <div className="contents" inert={engineLost}>{app}</div>
            {engineLost ? (
              <div className="fixed inset-0 z-50">
                <EngineStarting error={serveError} update={readyUpdate} updateCard={updateCard} onRetry={() => void startServe(true)} />
              </div>
            ) : null}
          </>
        )}
      </motion.div>
    </OwnFace.Provider>
  );
}

export default App;
