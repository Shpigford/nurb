import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { openUrl } from "@tauri-apps/plugin-opener";
import { ask, message, open as pickFolder } from "@tauri-apps/plugin-dialog";
import { check, Update } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cue, duration, ease, HeaderDivider, IconButton, LiveActivity, UpdateCard, useLiveActivity } from "@nurb/ui";
import {
  configure,
  createProject,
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
  type LibraryPart,
  type ProjectSummary,
  type SharedPeek,
} from "@nurb/workbench/api";
import { reconnect, useLive } from "@nurb/workbench/live";
import { useProject } from "@nurb/workbench/useProject";
import PartView, { conversationHidden } from "@nurb/workbench/PartView";
import AddAgent from "./AddAgent";
import Chat, { AGENT_LABEL, NEW_PART, PROJECT_CHAT } from "./Chat";
import {
  chatKey,
  markChatSeen,
  renameChatColumn,
  renameChatKey,
  retainChatColumns,
  updateChatActivity,
  type ChatColumn,
} from "./chatColumns";
import EngineStarting from "./EngineStarting";
import { createLatestRequestGate } from "./latestRequest";
import Library from "./Library";
import ProjectPanel from "./ProjectPanel";
import { openInSlicer, saveToDownloads } from "./downloads";
import { isDraft, messagesForPart, moveTargets, titleCase } from "./parts";
import ProjectPicker from "./ProjectPicker";
import SharedPartDialog from "./SharedPartDialog";
import Setup from "./Setup";
import HeaderTabs, { type TabView } from "./HeaderTabs";
import { closeTab, keepProjects, openTab, readTabs, renameInTabs, settleActive, stepTab, writeTabs, type Tab, type Tabs } from "./tabs";
import Settings, { type AboutInfo, type SettingsSection } from "./Settings";
import { broughtOver, importV1Folders, notBroughtOver } from "./v1Import";

/** What the picker needs to know about the part it is placing. */
type PickTarget = { id: string | null; name: string; project_id: string; folder: boolean };

// A part being started inside a folder: the parts the folder already had, its
// last turn before the draft, and the part once the agent has written it.
// A new part in a folder, from the click until its row exists. The names the folder
// already had tell the new row apart.
type Draft = { projectId: string; had: string[] };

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
  loggedIn: boolean | null;
  detail: string | null;
  note: string;
  install: string | null;
};

const PROJECT_KEY = "nurb.project";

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
  const [serveError, setServeError] = useState<string | null>(null);
  const [serveLog, setServeLog] = useState<string | null>(null);

  // The app is two screens: the library it opens on, and the workspace a part
  // card leads into. Settings takes the whole window over both.
  const [screen, setScreen] = useState<"library" | "workspace">("library");

  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  // The library opens on every part at once; a folder narrows it.
  const [allParts, setAllParts] = useState<LibraryPart[]>([]);
  const [showAll, setShowAll] = useState(true);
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
  const projectIdRef = useRef(projectId);
  projectIdRef.current = projectId;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [importing, setImporting] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const listSeq = useRef(0);

  // The agent's working directory for each project, resolved once and reused:
  // a chat column cannot mount before it has one.
  const [dirs, setDirs] = useState<Record<string, string>>({});

  const [columns, setColumns] = useState<ChatColumn[]>([]);
  const lastColumnId = useRef(0);
  // The folder just made, until its refetch says so itself: the chat has already
  // moved to the part, and must not vanish for the round trip.
  const [promoted, setPromoted] = useState<string | null>(null);
  // The engine makes a part's container a folder when the agent writes a second part
  // into it, and files the conversation so far under the first part. The chat moves
  // there too, and stays on screen, running turn and all, until the person picks a
  // part or leaves.
  const [heldChat, setHeldChat] = useState<{ id: string; part: string } | null>(null);
  const seenFolder = useRef<{ id: string; folder: boolean } | null>(null);
  const [busyChats, setBusyChats] = useState<Record<string, boolean>>({});
  const busyRef = useRef(busyChats);
  busyRef.current = busyChats;

  const [agentStatuses, setAgentStatuses] = useState<AgentStatus[]>([]);
  const [agentStatusState, setAgentStatusState] = useState<"loading" | "ready" | "error">("loading");
  const agentStatusRequests = useRef(createLatestRequestGate());
  const [signingIn, setSigningIn] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [defaultAgent, setDefaultAgent] = useState(
    () => localStorage.getItem("nurb-default-agent") ?? "claude",
  );

  const [about, setAbout] = useState<AboutInfo | null>(null);
  const [settingsSection, setSettingsSection] = useState<SettingsSection | null>(null);
  // The project panel (sheet 31), opened over whatever screen asked for it.
  const [projectPanel, setProjectPanel] = useState<{ id: string; name: string } | null>(null);
  // A request waiting in a part's composer, put there by the project panel and never sent for the person.
  const [composerSeed, setComposerSeed] = useState<{ projectId: string; part: string; text: string } | null>(null);
  const [chatHidden, setChatHidden] = useState(conversationHidden);
  const [showAddAgent, setShowAddAgent] = useState(false);
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const geminiKeyResolver = useRef<((key: string | null) => void) | null>(null);

  // One pod for work the window should mention: an export the part page started,
  // a build that landed on a part nobody is looking at.
  const { activity, start: startActivity, succeed: activityDone, fail: activityFailed, dismiss: dismissActivity } =
    useLiveActivity({ linger: 2000 });
  const activityId = useRef<string | null>(null);

  const [update, setUpdate] = useState<Update | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateDismissed, setUpdateDismissed] = useState(false);
  const found = useRef<{ update: Update; ready: Promise<boolean> } | null>(null);

  useEffect(() => {
    invoke<boolean>("provision_status")
      .then(setReady)
      .catch(() => setReady(false));
  }, []);

  // One serve per app. `resolve` runs before every socket reconnect, so a
  // crashed engine comes back on whatever port the new one took.
  const startServe = useCallback(async () => {
    setServeError(null);
    try {
      const info = await invoke<ServeInfo>("serve_info");
      setServeInfo(info);
      configure({
        base: info.url,
        resolve: async () => {
          // A restarted engine can land on another port; Settings shows this.
          const next = await invoke<ServeInfo>("serve_info");
          setServeInfo(next);
          return next.url;
        },
      });
      // The live hooks subscribed on first render, against the page's own origin.
      reconnect();
      setServed(true);
    } catch (e) {
      setServeError(String(e));
      // The log is what the failed-start screen shows behind "Show log".
      invoke<string>("serve_log")
        .then((text) => setServeLog(text || null))
        .catch(() => setServeLog(null));
      // The launch check never imports the engine, so a venv damaged since
      // install first shows up here. Setup repairs it; Try again never could.
      invoke<boolean>("parts_import_ok")
        .then((ok) => {
          if (!ok) setReady(false);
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
    const alive = (id: string) => data.projects.some((p) => p.id === id);
    setTabs((open) => keepProjects(open, alive));
    if (projectIdRef.current && !alive(projectIdRef.current)) setScreen("library");
    setProjectId((current) =>
      current && alive(current)
        ? current
        : data.projects[0]?.id ?? null,
    );
  }, []);

  useEffect(() => {
    if (served) void loadProjects();
  }, [served, loadProjects]);

  // nurb 0.x listed its folders in a file the database never read. The shell
  // hands that list over once, so this does its work on the first launch after
  // the update and on no other.
  useEffect(() => {
    if (!served) return;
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
  }, [served, loadProjects, startActivity, activityDone]);

  const { project, missing } = useProject(served ? projectId : null);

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

  // The mounted column is the conversation, so it goes along, running turn and all.
  const moveChat = useCallback((dir: string, was: string, name: string) => {
    setColumns((list) => renameChatColumn(list, dir, was, name));
    setBusyChats((map) => renameChatKey(map, chatKey(dir, was), chatKey(dir, name)));
  }, []);

  // A rename moves the part's conversation and, when it is the open part, the selection.
  const partRenamed = (renamedIn: string, was: string, name: string) => {
    invoke("rename_part_chat", { projectId: renamedIn, was, name }).catch((e) => setError(String(e)));
    const dir = dirs[renamedIn];
    if (dir) moveChat(dir, was, name);
    if (renamedIn === projectId) setPartName((open) => (open === was ? name : open));
    setTabs((open) => renameInTabs(open, renamedIn, was, name));
  };

  useLive((event) => {
    // The library's part count and built time move on a build, not only on a
    // project event, so both refetch the list.
    if (event.kind === "project" || event.kind === "part" || event.kind === "build") void loadProjects();
  });

  useEffect(() => writeProject(projectId), [projectId]);
  useEffect(() => writeTabs(tabs), [tabs]);

  useEffect(() => {
    if (!project) return;
    const seen = seenFolder.current;
    seenFolder.current = { id: project.id, folder: project.folder };
    if (seen?.id !== project.id || seen.folder || !project.folder || promoted === project.id) return;
    const first = project.messages.find((m) => m.part)?.part;
    if (!first) return;
    invoke("rename_part_chat", { projectId: project.id, was: PROJECT_CHAT, name: first }).catch((e) =>
      setError(String(e)),
    );
    const dir = dirs[project.id];
    if (dir) moveChat(dir, PROJECT_CHAT, first);
    setHeldChat({ id: project.id, part: first });
  }, [project, promoted, dirs, moveChat]);
  useEffect(() => setHeldChat(null), [projectId, partName]);

  // The part page speaks to the window through one event, so a panel deep in the
  // workbench can put its work in the pod without knowing the shell exists.
  useEffect(() => {
    const onActivity = (event: Event) => {
      const said = (event as CustomEvent<ActivityDetail>).detail;
      if (!said?.id || !said.title) return;
      // A result for work this pod never showed still needs something to patch.
      if (activityId.current !== said.id) {
        activityId.current = said.id;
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
  const seenBuilds = useRef<Map<string, string> | null>(null);
  useEffect(() => {
    const before = seenBuilds.current;
    seenBuilds.current = new Map(
      allParts.map((part) => [part.id, part.build?.finished_at ? part.build.id : ""]),
    );
    if (!before) return;
    for (const part of allParts) {
      const build = part.build;
      if (!build?.finished_at) continue;
      const last = before.get(part.id);
      if (last === undefined || last === build.id) continue;
      // The workspace shows its own project's result in the viewer already.
      if (screen === "workspace" && part.project_id === projectId) continue;
      const ok = build.status === "ok";
      activityId.current = `build-${build.id}`;
      startActivity({ title: titleCase(part.name), detail: ok ? "Built" : "Did not build" });
      if (ok) {
        activityDone();
        cue("success");
      } else {
        activityFailed();
        cue("error");
      }
      break;
    }
  }, [allParts, screen, projectId, startActivity, activityDone, activityFailed]);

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

  const selectProject = useCallback((id: string) => {
    setProjectId(id);
    setPartName(null);
    setShowAll(false);
    setLibraryError(null);
  }, []);

  // A part card is the door into the workspace, wherever the card was shown.
  const openPart = useCallback((id: string, name: string | null) => {
    setTabs((open) => openTab(open, tabFor(id, name)));
    setProjectId(id);
    setPartName(name);
    setScreen("workspace");
  }, []);

  useEffect(() => {
    // A remembered id may name a project that is gone, and asking for its folder
    // would create one. Wait until the list says the project is really there.
    if (!projectId || dirs[projectId]) return;
    if (!projects.some((p) => p.id === projectId)) return;
    invoke<string>("project_dir", { projectId })
      .then((dir) => setDirs((map) => ({ ...map, [projectId]: dir })))
      .catch((e) => setError(String(e)));
  }, [projectId, dirs, projects]);

  // A folder keeps a conversation for each part in it, plus one about the folder
  // itself. A project holding a single part has one conversation, and the part
  // and the project are the same thing, so it is the project's.
  // A new part has a conversation of its own before it has a row to file it under.
  const drafting = draft !== null && draft.projectId === projectId && partName === null;
  const isFolder = project?.folder || promoted === projectId;
  const chatPart = drafting
    ? NEW_PART
    : heldChat?.id === projectId
    ? heldChat.part
    : isFolder
    ? partName ?? PROJECT_CHAT
    : PROJECT_CHAT;

  // One chat per conversation, mounted for as long as its turn runs.
  useEffect(() => {
    if (!projectId || !dirs[projectId]) return;
    const dir = dirs[projectId];
    // The last conversation picks up where it left off, under the agent that
    // ran it; a part with no saved chat starts fresh with the default.
    invoke<{ sessionId: string; agent: string } | null>("saved_chat", {
      projectId,
      part: chatPart,
    })
      .catch(() => null)
      .then((saved) =>
        setColumns((list) =>
          list.some((col) => col.path === dir && col.part === chatPart)
            ? list
            : [
                ...list,
                {
                  id: ++lastColumnId.current,
                  path: dir,
                  part: chatPart,
                  agent: saved?.agent ?? null,
                  resume: saved?.sessionId ?? null,
                  gen: 0,
                  unseen: false,
                },
              ],
        ),
      );
  }, [projectId, dirs, chatPart]);

  const activeDir = projectId ? dirs[projectId] ?? null : null;
  // The part on screen, the way the workbench picks it when none is named.
  const stagePart = partName ?? project?.parts.find((p) => !p.assembly)?.name ?? null;
  const chatParts = useMemo(
    () =>
      (project?.parts ?? []).map((p) => ({
        id: p.id,
        name: p.name,
        title: p.title,
        thumbnail: p.build?.thumbnail_url ? absolute(p.build.thumbnail_url) : null,
      })),
    [project?.parts],
  );
  const chatVisible = screen === "workspace" && !chatHidden;

  // Who is at work on the part on screen, for the stage of a part with no design yet.
  const activeColumn = columns.find((col) => col.path === activeDir && col.part === chatPart);
  const designer =
    activeDir && busyChats[chatKey(activeDir, chatPart)]
      ? AGENT_LABEL[activeColumn?.agent ?? defaultAgent] ?? null
      : null;

  useEffect(() => {
    setColumns((list) => retainChatColumns(list, activeDir, busyRef.current));
  }, [activeDir]);

  useEffect(() => {
    // A turn finished out of sight keeps its errors and replies until the
    // conversation is shown, even when its part is already on stage.
    if (activeDir && chatVisible) {
      setColumns((list) => markChatSeen(list, activeDir, chatPart));
    }
  }, [activeDir, chatVisible, chatPart]);

  const findUpdate = useCallback(async () => {
    if (!import.meta.env.PROD || found.current) return found.current?.update ?? null;
    const next = await check();
    if (next && !found.current) {
      found.current = { update: next, ready: next.download().then(() => true, () => false) };
      setUpdate(next);
    }
    return next;
  }, []);

  useEffect(() => {
    findUpdate().catch(() => {});
    const timer = setInterval(() => findUpdate().catch(() => {}), 6 * 60 * 60 * 1000);
    return () => clearInterval(timer);
  }, [findUpdate]);

  useEffect(() => {
    if (ready !== true) return;
    invoke<AboutInfo>("about_info").then(setAbout).catch(() => {});
  }, [ready]);

  const installUpdate = useCallback(async () => {
    if (!found.current || updating) return;
    setUpdating(true);
    setError(null);
    try {
      const pending = found.current;
      if (await pending.ready) await pending.update.install();
      else await pending.update.downloadAndInstall();
      await relaunch();
    } catch (e) {
      setError(String(e));
      setUpdating(false);
    }
  }, [updating]);

  // Asked for by the macOS menu item, which lives in Rust, and by About.
  const checkUpdatesNow = useCallback(async () => {
    if (!import.meta.env.PROD) return;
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
  }, [findUpdate, installUpdate]);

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
    const unlisten = ["new-part", "import-folder", "find", "library", "settings", "close-tab", "next-tab", "previous-tab"].map((action) =>
      listen(`menu:${action}`, () => shortcuts.current[action]?.()),
    );
    return () => {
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

  const chooseAgent = (id: string) => {
    setDefaultAgent(id);
    localStorage.setItem("nurb-default-agent", id);
  };

  const requestGeminiKey = () =>
    new Promise<string | null>((resolve) => {
      geminiKeyResolver.current = resolve;
      setShowGeminiKey(true);
    });

  const finishGeminiKey = (key: string | null) => {
    setShowGeminiKey(false);
    geminiKeyResolver.current?.(key);
    geminiKeyResolver.current = null;
  };

  const signInAgent = async (id: string): Promise<boolean> => {
    const apiKey = id === "gemini" ? await requestGeminiKey() : null;
    if (id === "gemini" && apiKey === null) return false;
    setSigningIn(id);
    setError(null);
    try {
      await invoke("agent_login", { agent: id, apiKey });
      await refreshAgents();
      return true;
    } catch (e) {
      setError(String(e));
      throw e;
    } finally {
      setSigningIn(null);
    }
  };

  // A new part is its own container until the person puts it in a project, so
  // the library never shows an empty shelf waiting to be filled.
  // Inside a folder the part is started there, so the agent works beside its
  // siblings and their shared sizes. The engine makes the part's row with the
  // first prompt, and the conversation becomes the part's from then on.
  const newPart = useCallback(async (folderId?: string) => {
    setLibraryError(null);
    try {
      if (folderId) {
        const folder = await fetchProject(folderId);
        const dir = dirs[folderId];
        const running = dir ? busyRef.current[chatKey(dir, NEW_PART)] : false;
        if (!running) {
          await invoke("select_part_chat", { projectId: folderId, part: NEW_PART, sessionId: null });
          setColumns((list) => list.filter((col) => !(col.path === dir && col.part === NEW_PART)));
          setDraft({ projectId: folderId, had: folder.parts.map((part) => part.name) });
        }
        openPart(folderId, null);
        setShowAll(false);
        return folderId;
      }
      const created = await createProject(undefined, false);
      await loadProjects();
      openPart(created.id, null);
      setShowAll(true);
      return created.id;
    } catch (e) {
      setLibraryError(e instanceof Error ? e.message : String(e));
      return null;
    }
  }, [loadProjects, dirs, openPart]);

  // The first part the folder did not have when the draft began is the one it
  // made: the row the first prompt created, or for an agent that stores no
  // transcript, the part it wrote. The column is keyed by a stable id, so the
  // running turn moves with it.
  useEffect(() => {
    if (!draft) return;
    const made = allParts.find((part) => part.project_id === draft.projectId && !draft.had.includes(part.name));
    if (!made) return;
    setDraft(null);
    invoke("rename_part_chat", { projectId: draft.projectId, was: NEW_PART, name: made.name }).catch((e) =>
      setError(String(e)),
    );
    const dir = dirs[draft.projectId];
    if (dir) moveChat(dir, NEW_PART, made.name);
    // The draft's tab becomes the part, whether or not it is the one on screen.
    setTabs((open) => renameInTabs(open, draft.projectId, null, made.name));
    if (projectId === draft.projectId) setPartName((open) => open ?? made.name);
  }, [draft, allParts, projectId, dirs, moveChat]);

  // The agent's first write names a draft. Nothing in the shell asked for that
  // rename, so the conversation and the selection follow it here. A rename the
  // person makes keeps the draft without source and is handled where it is made.
  const partRenamedRef = useRef(partRenamed);
  partRenamedRef.current = partRenamed;
  const draftNames = useRef(new Map<string, string>());
  useEffect(() => {
    const before = draftNames.current;
    draftNames.current = new Map(allParts.filter(isDraft).map((part) => [part.id, part.name]));
    for (const part of allParts) {
      const was = before.get(part.id);
      if (was && was !== part.name && !isDraft(part)) partRenamedRef.current(part.project_id, was, part.name);
    }
  }, [allParts]);

  // A card says its part is being designed while that part's conversation has a turn running.
  const designing = useMemo(
    () =>
      new Set(
        allParts
          .filter((part) => {
            const dir = dirs[part.project_id];
            return Boolean(dir && busyChats[chatKey(dir, part.folder ? part.name : PROJECT_CHAT)]);
          })
          .map((part) => part.id),
      ),
    [allParts, dirs, busyChats],
  );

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
            const folder = await promoteToFolder(part.project_id, target.name);
            projectTarget = folder.id;
            // The one conversation a loose part has is now that part's own.
            await invoke("rename_part_chat", { projectId: folder.id, was: PROJECT_CHAT, name: part.name });
            const dir = dirs[folder.id];
            if (dir) moveChat(dir, PROJECT_CHAT, part.name);
            setPromoted(folder.id);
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
        setProjectId(projectTarget);
        setPartName(part.id ? part.name : null);
        setShowAll(false);
      } catch (e) {
        setMoveError(e instanceof Error ? e.message : String(e));
      } finally {
        setMoving(false);
      }
    },
    [loadProjects, dirs, moveChat],
  );

  // A named project is a folder; a part's own container is never named.
  const createFolder = useCallback(
    async (name: string) => {
      const created = await createProject(name, true);
      await loadProjects();
      selectProject(created.id);
    },
    [loadProjects, selectProject],
  );

  const runImport = useCallback(
    async (path: string) => {
      setLibraryError(null);
      setImporting(true);
      try {
        const imported = await importFolder(path);
        await loadProjects();
        selectProject(imported.id);
      } catch (e) {
        setLibraryError(e instanceof Error ? e.message : String(e));
      } finally {
        setImporting(false);
      }
    },
    [loadProjects, selectProject],
  );

  const pickAndImport = useCallback(async () => {
    const picked = await pickFolder({ directory: true, title: "Choose a folder to import" });
    if (typeof picked === "string") await runImport(picked);
  }, [runImport]);

  // "Open in nurb" on a share page arrives as nurb://open/<id>. Rust holds the link
  // until the engine is up; the dialog shows the part before anything is copied.
  const [shared, setShared] = useState<{ link: string; peek: SharedPeek | null; error: string | null; busy: boolean } | null>(null);
  const sharedQueue = useRef<string[]>([]);

  const showNextShared = useCallback(() => {
    const link = sharedQueue.current.shift();
    if (!link) return setShared(null);
    setShared({ link, peek: null, error: null, busy: false });
    peekSharedPart(link).then(
      (peek) => setShared((now) => (now?.link === link ? { ...now, peek } : now)),
      (e: unknown) => setShared((now) => (now?.link === link ? { ...now, error: e instanceof Error ? e.message : String(e) } : now)),
    );
  }, []);

  const sharedOpen = useRef(false);
  sharedOpen.current = shared !== null;
  const takeSharedLinks = useCallback(async () => {
    sharedQueue.current.push(...(await invoke<string[]>("take_open_links")));
    if (!sharedOpen.current) showNextShared();
  }, [showNextShared]);

  const openShared = useCallback(async () => {
    if (!shared?.peek) return;
    const { link } = shared;
    setShared({ ...shared, busy: true });
    try {
      const opened = await openSharedPart(link);
      await loadProjects();
      openPart(opened.project_id, opened.part);
      showNextShared();
    } catch (e) {
      setShared((now) => (now?.link === link ? { ...now, busy: false, error: e instanceof Error ? e.message : String(e) } : now));
    }
  }, [shared, loadProjects, openPart, showNextShared]);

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
        if (found) selectProject(found.id);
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
  }, [served, selectProject, runImport, openPart, createFolder]);

  const startFresh = async (path: string, part: string, agent: string | null = null) => {
    if (!projectId) return;
    try {
      await invoke("select_part_chat", { projectId, part, sessionId: null });
    } catch (e) {
      setError(String(e));
      return;
    }
    setColumns((list) =>
      list.map((col) =>
        col.path === path && col.part === part
          ? { ...col, resume: null, agent, gen: col.gen + 1 }
          : col,
      ),
    );
  };

  const chatStarted = (path: string, part: string, id: string, agent: string) => {
    if (projectId) {
      invoke("select_part_chat", { projectId, part, sessionId: id }).catch((e) =>
        setError(String(e)),
      );
    }
    setColumns((list) =>
      list.map((col) =>
        col.path === path && col.part === part ? { ...col, resume: id, agent } : col,
      ),
    );
  };

  const chatBusy = (
    path: string,
    part: string,
    agent: string,
    busy: boolean,
    visible: boolean,
  ) => {
    const key = chatKey(path, part);
    const wasBusy = Boolean(busyRef.current[key]);
    setBusyChats((map) => {
      if (busy) return { ...map, [key]: true };
      if (!(key in map)) return map;
      const { [key]: _, ...rest } = map;
      return rest;
    });
    setColumns((list) => updateChatActivity(list, path, part, agent, busy, visible, wasBusy));
  };

  // Shows whichever tab the change left active, or the library when none is left.
  const showTabs = (next: Tabs) => {
    setTabs(next);
    const tab = next.active === null ? null : next.open[next.active];
    if (!tab) return setScreen("library");
    setProjectId(tab.projectId);
    setPartName(tab.part);
    setShowAll(false);
    setScreen("workspace");
  };

  // A closed tab's conversation keeps any turn it is running: the column stays
  // mounted while busy, and the library card says the part is being designed.
  const closeTabAt = (index: number) => {
    const next = closeTab(tabs, index);
    if (screen === "workspace" && index === tabs.active) showTabs(next);
    else setTabs(next);
  };

  const tabParts = tabs.open.map((tab) =>
    tab.part
      ? allParts.find((p) => p.project_id === tab.projectId && p.name === tab.part)
      : allParts.find((p) => p.project_id === tab.projectId && !p.folder && !p.assembly),
  );
  const tabViews: TabView[] = tabs.open.map((tab, i) => {
    const part = tabParts[i];
    const folder = projects.find((p) => p.id === tab.projectId);
    const dir = dirs[tab.projectId];
    const drafting = draft?.projectId === tab.projectId;
    const chat = tab.part ?? (drafting && folder?.folder ? NEW_PART : PROJECT_CHAT);
    return {
      key: `${tab.projectId}/${tab.part ?? ""}`,
      label:
        // The same name the header has always shown, so a tab reads as the part.
        part && !isDraft(part)
          ? part.title ?? part.name
          : folder?.folder && !tab.part && !drafting
          ? folder.name
          : "New part",
      renamable: Boolean(part && !isDraft(part)),
      thumbnail: part && !isDraft(part) && part.build?.thumbnail_url ? absolute(part.build.thumbnail_url) : null,
      busy: Boolean(dir && busyChats[chatKey(dir, chat)]),
      unseen: Boolean(dir && columns.some((col) => col.path === dir && col.part === chat && col.unseen)),
    };
  });

  // Three screens stand in front of the app, and each one hands over rather than
  // cutting: the window dissolves from setup, to the engine starting, to the app.
  const gate = ready === false ? "setup" : !served ? "engine" : "app";

  // Each shortcut goes where its button would: a new part lands in the open
  // folder, the same one the library's button names.
  const leaveOverlays = () => {
    setSettingsSection(null);
    setProjectPanel(null);
  };
  // From the library, stepping starts at the first tab or the last.
  const stepTabs = (by: 1 | -1) => {
    leaveOverlays();
    showTabs(stepTab(screen === "workspace" ? tabs : { ...tabs, active: null }, by));
  };
  const openFolder =
    screen === "workspace"
      ? project?.folder ? project.id : undefined
      : !showAll && projects.find((summary) => summary.id === projectId)?.folder ? projectId ?? undefined : undefined;
  shortcuts.current =
    gate !== "app"
      ? {}
      : {
          "new-part": () => {
            leaveOverlays();
            void newPart(openFolder);
          },
          "import-folder": () => {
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
            if (screen === "workspace" && tabs.active !== null) closeTabAt(tabs.active);
          },
          "next-tab": () => stepTabs(1),
          "previous-tab": () => stepTabs(-1),
          settings: () => setSettingsSection((section) => section ?? "agents"),
        };

  const chatAgents = agentStatuses
    .filter((status) => status.installed)
    .map((status) => ({
      id: status.id,
      label: AGENT_LABEL[status.id] ?? status.label,
      loggedIn: status.loggedIn,
    }));

  // The one overlay in the app. It doubles as the Gemini key prompt, because
  // that key is the last step of adding Gemini.
  const addAgent =
    showAddAgent || showGeminiKey ? (
      <AddAgent
        missing={agentStatuses.filter((status) => !status.installed)}
        onSubmitGeminiKey={showGeminiKey ? finishGeminiKey : undefined}
        onClose={() => {
          setShowAddAgent(false);
          if (showGeminiKey) finishGeminiKey(null);
          refreshAgents().catch(() => {});
        }}
      />
    ) : null;

  // Sheet 28: the downloaded update, offered over the rail footer. The presence
  // lives here so the card can leave the way it arrived, wherever it is rendered.
  const updateCard = (
    <AnimatePresence>
      {update && !updateDismissed ? (
        <UpdateCard
          version={update.version}
          installing={updating}
          onLater={() => setUpdateDismissed(true)}
          onInstall={() => void installUpdate()}
          className="absolute bottom-[68px] left-4 z-20"
        />
      ) : null}
    </AnimatePresence>
  );

  // The same cells head the library and the workspace, so switching reads as one bar.
  const headerTabs = (
    <HeaderTabs
      tabs={tabViews}
      active={screen === "workspace" ? tabs.active : null}
      onLibrary={() => setScreen("library")}
      onSelect={(index) => showTabs({ ...tabs, active: index })}
      onClose={closeTabAt}
      onNewPart={() => void newPart(openFolder)}
      onRename={(index, name) => {
        const part = tabParts[index];
        if (!part) return;
        renamePart(part.id, name)
          .then((renamed) => partRenamed(part.project_id, renamed.was, renamed.name))
          .catch((e) => setError(e instanceof Error ? e.message : String(e)));
      }}
    />
  );

  // Every screen stays mounted. A conversation lives in its Chat component, and
  // unmounting one ends the turn it is running, so leaving the workspace hides
  // it rather than tearing it down.
  const app = (
    <>
      <div data-screen="workspace" hidden={screen !== "workspace"}>
        {error ? (
          <div
            role="alert"
            className="panel fixed top-[76px] left-1/2 z-20 flex -translate-x-1/2 items-center gap-3 px-3 py-2"
          >
            <span className="mono-label text-fail">{error}</span>
            <button type="button" className="btn-label text-muted hover:text-ink" onClick={() => setError(null)}>
              Dismiss
            </button>
          </div>
        ) : null}
        <PartView
          project={project}
          chatHidden={chatHidden}
          onChatHiddenChange={setChatHidden}
          opening={Boolean(projectId) && !project && !drafting}
          partName={partName}
          starting={drafting}
          designer={designer}
          onSelectPart={setPartName}
          onOpenProject={project && projectId ? () => setProjectPanel({ id: projectId, name: project.name }) : undefined}
          onNewPart={project?.folder ? () => void newPart(project.id) : undefined}
          onAddToProject={
            project && !project.folder && project.parts[0]
              ? () => {
                  setMoveError(null);
                  setPicking({ ...project.parts[0], project_id: project.id, folder: false });
                }
              : undefined
          }
          onPointAt={(text) => projectId && setComposerSeed({ projectId, part: chatPart, text })}
          onPartRenamed={(was, name) => projectId && partRenamed(projectId, was, name)}
          onManagePrinters={() => setSettingsSection("printers")}
          onSaveFile={saveToDownloads}
          onOpenInSlicer={openInSlicer}
          onCopyText={writeText}
          onOpenLink={(url) => void openUrl(url).catch(() => {})}
          dragRegion
          header={{
            before: (
              <>
                {/* The window's own buttons are painted here by macOS. */}
                <div className="h-full w-[92px] shrink-0" data-tauri-drag-region />
                <HeaderDivider />
              </>
            ),
            nav: headerTabs,
            end: <IconButton icon="gear" label="Settings" title="Settings (⌘,)" onClick={() => setSettingsSection("agents")} />,
          }}
          chat={
            <>
              {columns.map((col) => {
                const agent = col.agent ?? defaultAgent;
                const visible =
                  col.path === activeDir && col.part === chatPart && chatVisible;
                return (
                  <Chat
                    key={`${col.id}:${col.gen}:${agent}`}
                    path={col.path}
                    part={col.part}
                    // A folder's own conversation speaks of the folder; every
                    // other column speaks of the part it belongs to.
                    wholeProject={Boolean(project?.folder) && col.part === PROJECT_CHAT}
                    // A draft's name is a placeholder the agent replaces, so it is "this part".
                    subject={
                      col.part === NEW_PART
                        ? project?.name ?? "this project"
                        : col.part === PROJECT_CHAT
                        ? project?.folder
                          ? project.name
                          : project?.parts[0] && !isDraft(project.parts[0])
                          ? project.parts[0].name
                          : "this part"
                        : project?.parts.some((p) => p.name === col.part && isDraft(p))
                        ? "this part"
                        : col.part
                    }
                    // The selected project's transcript, whichever screen is up:
                    // an empty list resets the column's sequence floor, and a step
                    // recorded against zero is pruned the moment the list returns.
                    messages={
                      // The first prompt is filed under the row it created, a moment
                      // before the column follows it there.
                      col.path === activeDir && col.part === NEW_PART
                        ? draft
                          ? (project?.messages ?? []).filter(
                              (m) =>
                                m.part != null &&
                                !draft.had.includes(m.part) &&
                                project?.parts.some((p) => p.name === m.part),
                            )
                          : []
                        : col.path === activeDir
                        ? messagesForPart(
                            project?.messages ?? [],
                            col.part === PROJECT_CHAT ? null : col.part,
                            project?.folder ?? false,
                          )
                        : []
                    }
                    landed={col.path === activeDir ? project?.messages ?? [] : []}
                    agent={agent}
                    agents={chatAgents}
                    resume={col.resume}
                    hidden={!visible}
                    // Addressed to the part's own column: the project's column can be the visible one
                    // for a render while the switch to the part lands.
                    seed={
                      visible && composerSeed?.projectId === projectId && composerSeed.part === col.part
                        ? composerSeed.text
                        : null
                    }
                    onSeed={() => setComposerSeed(null)}
                    onSession={(id) => chatStarted(col.path, col.part, id, agent)}
                    onFresh={() => startFresh(col.path, col.part)}
                    onAgent={(id, unstarted) => {
                      if (unstarted) chooseAgent(id);
                      startFresh(col.path, col.part, id);
                    }}
                    onBusy={(busy) => chatBusy(col.path, col.part, agent, busy, visible)}
                    onSignIn={signInAgent}
                    parts={col.path === activeDir ? chatParts : undefined}
                    onStage={stagePart}
                    onOpenPart={col.path === activeDir ? setPartName : undefined}
                  />
                );
              })}
            </>
          }
        />
      </div>

      <div data-screen="library" hidden={screen !== "library"}>
        <Library
          projects={projects}
          allParts={allParts}
          designing={designing}
          showAll={showAll}
          findKey={findKey}
          projectId={projectId}
          updateReady={Boolean(update)}
          updateCard={updateCard}
          onShowUpdate={() => setUpdateDismissed(false)}
          importing={importing}
          error={libraryError ?? error}
          onSelectProject={selectProject}
          onSelectAll={() => setShowAll(true)}
          onOpenPart={openPart}
          onNewPart={(folderId) => void newPart(folderId)}
          onCreateProject={createFolder}
          onAddToProject={(part) => {
            setMoveError(null);
            setPicking(part);
          }}
          onImportFolder={() => void pickAndImport()}
          onPartRenamed={partRenamed}
          onRemoved={(id) => {
            if (id === projectId) setProjectId(null);
            void loadProjects();
          }}
          onSettings={() => setSettingsSection("agents")}
          onOpenProject={(id, name) => setProjectPanel({ id, name })}
          tabs={headerTabs}
        />
      </div>

      {projectPanel ? (
        <div data-screen="project" className="fixed inset-0 z-30">
          <ProjectPanel
            projectId={projectPanel.id}
            name={projectPanel.name}
            onClose={() => setProjectPanel(null)}
            onAsk={(part, text) => {
              setChatHidden(false);
              setComposerSeed({ projectId: projectPanel.id, part, text });
              setProjectPanel(null);
              openPart(projectPanel.id, part);
            }}
          />
        </div>
      ) : null}

      {settingsSection ? (
        <div data-screen="settings" className="fixed inset-0 z-30">
          <Settings
            agents={agentStatuses.filter((status) => status.installed)}
            agentStatusState={agentStatusState}
            signingIn={signingIn}
            serve={serveInfo}
            about={about}
            onCheckUpdates={import.meta.env.PROD ? () => void checkUpdatesNow() : undefined}
            initialSection={settingsSection}
            onSignIn={signInAgent}
            onMoreAgents={() => setShowAddAgent(true)}
            onClose={() => setSettingsSection(null)}
          />
        </div>
      ) : null}

      {shared ? (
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
          partName={picking.name}
          targets={moveTargets(projects, picking)}
          busy={moving}
          error={moveError}
          onPick={(id) => void addToProject(picking, { id })}
          onCreate={(name) => void addToProject(picking, { name })}
          onCancel={() => setPicking(null)}
        />
      ) : null}

      {addAgent}

      {/* Work the window should mention, over everything and out of the way. */}
      <LiveActivity
        activity={activity}
        onDismiss={dismissActivity}
        className="fixed inset-x-0 bottom-5 z-40"
      />
    </>
  );

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={gate}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: reduced ? 0 : duration.arrive, ease: OUT }}
      >
        {gate === "setup" ? (
          <Setup onDone={() => setReady(true)} />
        ) : gate === "engine" ? (
          <EngineStarting error={serveError} log={serveLog} onRetry={() => void startServe()} />
        ) : (
          app
        )}
      </motion.div>
    </AnimatePresence>
  );
}

export default App;
