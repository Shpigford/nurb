import {
  ClipboardEvent,
  DragEvent,
  FormEvent,
  Fragment,
  KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Channel, invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { open } from "@tauri-apps/plugin-dialog";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import clsx from "clsx";
import {
  ApprovalCard,
  AssistantMarkdown,
  useContextMenu,
  Button,
  ChatPanel,
  changedSize,
  CyclingPlaceholder,
  DropHint,
  Icon,
  IconButton,
  MeasurementCard,
  Menu,
  NewItemsPill,
  SpecCard,
  cue,
  useIsDark,
  type MenuItem,
  type Message,
} from "@nurb/ui";
import { addMessage, addPartLink, startPart, titleDraft } from "@nurb/workbench/api";
import { joinSpots, splitSpots, spotPlace } from "@nurb/workbench/spot";
import {
  activity,
  applyChatEvent,
  CLAUDE_SIGN_IN,
  claudeNote,
  clearUntilSend,
  describe,
  finishedPartWrite,
  mentionedParts,
  type ChatEvent,
  type Item,
  type PermissionOption,
  type PartWrite,
  pruneLanded,
  withNote,
} from "./chatItems";
import {
  AttachmentDraft,
  foldDrafts,
  restoreDraftText,
  stashDraft,
  unstashDraft,
  type Draft,
  type Queued,
} from "./chatDraft";
import { chatKey } from "./chatColumns";
import { titleCase } from "./parts";
import { pathName } from "./paths";

// The whole-project conversation rides the per-part plumbing under a name no part
// file can have. Twins live in App.tsx's mount and acp.rs's context line.
export const PROJECT_CHAT = "//project";
// The engine's name for a part before the agent names it.
const DRAFT_NAME = /^new_part(_\d+)?$/;

type Permission = { id: number; title: string; options: PermissionOption[] };

// Mirrors ConfigRow in src-tauri/src/prefs.rs: the model, effort and fast selects,
// as the agent itself describes them.
type ConfigChoice = { value: string; name: string; description?: string };
type ConfigRow = {
  id: string;
  // "model", "thought_level" or "fast": the key the app addresses a row by, since the
  // agents name the options themselves differently.
  category: string;
  name: string;
  value: string;
  options: ConfigChoice[];
};

// Mirrors AgentKind::label in src-tauri/src/agents.rs.
export const AGENT_LABEL: Record<string, string> = {
  claude: "Claude",
  codex: "Codex",
  gemini: "Gemini",
  cursor: "Cursor",
  grok: "Grok",
};

// The agents name these rows differently (Codex says "Reasoning effort"); the
// menu says one thing for one idea.
const SECTION_LABEL: Record<string, string> = {
  model: "Model",
  thought_level: "Thinking",
  fast: "Fast mode",
};

// A file's own name, with either separator. These paths arrive from the Rust side
// with the operating system's separator, so on Windows a "/" split leaves the whole
// path as the "name", and an attachment is filed under that instead of its file name.
const basename = (path: string) => pathName(path);

// The button's own label: the selected names, not the model ids, since those
// are the agent's wire values and mean nothing to someone printing a bracket.
// Fast mode shows only when it is on, as the word "Fast", and first, because
// the button truncates its tail. "Off" there would read as the agent being off.
function summarize(config: ConfigRow[]): string {
  const fast = config.some((row) => row.category === "fast" && row.value === "on");
  const rest = config
    .filter((row) => row.category !== "fast")
    .map((row) => row.options.find((o) => o.value === row.value)?.name ?? row.value);
  return (fast ? ["Fast", ...rest] : rest).join(" · ");
}

// A plan entry reads by its state alone, so the three states stay separable
// without a legend.
const PLAN_TONE: Record<string, string> = {
  completed: "text-faint line-through",
  in_progress: "text-ink",
  pending: "text-muted",
};

// The ACP kind decides the weight: standing permission is the loud one, this
// once is the quiet allow, and everything else (the refusals) is plain text.
function permissionVariant(kind: string): "accent" | "outline" | "ghost" {
  if (kind === "allow_always") return "accent";
  if (kind === "allow_once") return "outline";
  return "ghost";
}

/** Word for word what the Claude driver says when a resume finds no transcript. */
const RESTORE_FAILED = "Couldn't restore this conversation, so this is a fresh one.";

// The first conversation on this Mac gets examples instead of an instruction: the
// hard part of a first part is believing it can be asked for in plain words.
const PRIMED_KEY = "nurb-composer-primed";
const FIRST_RUN_PLACEHOLDERS = [
  "a bracket for the 25 mm rail above my bench",
  "a knob to replace the one I snapped off",
  "a bin that fits the drawer, not the other way round",
  "a keychain tag with my dog's name on it",
];

// A locked-down webview throws on plain access, so an unreadable store counts as
// primed: an example reel is a nicety, and showing it forever is worse than never.
function readPrimed(): boolean {
  try {
    return localStorage.getItem(PRIMED_KEY) !== null;
  } catch {
    return true;
  }
}

// How far up the transcript counts as reading rather than following.
const PINNED_SLACK_PX = 24;
// The viewer resnaps its grid on this, so a held key cannot make it stutter.
const GRIDFINITY_GAP_MS = 10_000;

/** A turn: who spoke and its number over the prose itself. */
// A right-click on a turn copies the whole of it, which a drag across a long
// reply with tables and lists in it does badly.
function Turn({ who, n, text, children }: { who: string; n?: string; text?: string; children: ReactNode }) {
  const context = useContextMenu();
  return (
    <div
      className="flex flex-col gap-1.5"
      onContextMenu={(e) => {
        // A selection gets the webview's own Copy, which copies just that.
        if (window.getSelection()?.toString()) return;
        context.open(e, text ? [{ label: "Copy message", onSelect: () => void writeText(text) }] : undefined);
      }}
    >
      {context.menu}
      <div className="flex items-baseline justify-between">
        <span className="mono-label text-muted">{who}</span>
        {n ? <span className="mono-caption text-faint [letter-spacing:0.1em]">{n}</span> : null}
      </div>
      {children}
    </div>
  );
}

/** One row of the project's own transcript. */
// A stored row that is a step of the work rather than something said: a tool call, or
// the build a save ran. The person is not a developer; the part on the stage is the
// result, and the working line says what is happening while it happens.
function isWork(message: Message): boolean {
  const payload = message.payload;
  if (payload?.type === "step" || payload?.type === "build") return true;
  // A size first written down is already in the plan's table; only a change is news.
  return payload?.type === "measurement" && !changedSize(payload.measurement);
}

// What was sent with a turn: a photo as itself, anything else by name.
function Attached({ names, thumbnails }: { names: string[]; thumbnails?: (string | null)[] }) {
  return (
    <span className="mt-1.5 flex flex-wrap items-start gap-1.5">
      {names.map((name, i) => {
        const thumbnail = thumbnails?.[i];
        return thumbnail ? (
          <img
            key={i}
            src={thumbnail}
            alt={name}
            title={name}
            className="size-20 rounded-[4px] border border-line object-cover"
          />
        ) : (
          <span key={i} className="mono-id rounded-[3px] bg-raised px-1.5 py-0.5 text-muted">
            {name}
          </span>
        );
      })}
    </span>
  );
}

export type ChatPart = { id: string; name: string; title?: string | null; thumbnail?: string | null };

// Another part the agent wrote during this conversation. Without it the new part
// sits in the project menu where nobody thinks to look.
function PartLink({ name, thumbnail, onOpen }: { name: string; thumbnail: string | null; onOpen: () => void }) {
  const dark = useIsDark();
  return (
    <div className="flex items-center gap-3 rounded-[6px] border border-line bg-ground p-2 pr-2.5">
      <div className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-[4px] bg-raised text-faint">
        {thumbnail ? (
          <img src={dark ? `${thumbnail}&theme=dark` : thumbnail} alt="" className="size-full object-contain" />
        ) : (
          <Icon name="box" />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-[13px] font-medium text-ink">{name}</span>
        <span className="mono-caption text-muted">Part in this project</span>
      </div>
      <Button size="sm" onClick={onOpen}>
        Open part
      </Button>
    </div>
  );
}

// A spot clicked on the part, attached to a message rather than written into it.
function SpotChip({ sentence, onRemove }: { sentence: string; onRemove?: () => void }) {
  return (
    <span
      title={sentence}
      className="inline-flex h-6 items-center gap-1.5 self-start rounded-[4px] bg-accent-wash pr-1.5 pl-1.5 text-[12px] leading-none text-accent-ink"
    >
      <Icon name="pointer" className="size-3.5" />
      <span className="font-medium">Spot</span>
      <span className="tabular-nums opacity-75">{spotPlace(sentence)} mm</span>
      {onRemove && (
        <button
          type="button"
          className="ml-0.5 grid size-4 place-items-center rounded-[3px] opacity-60 hover:opacity-100"
          aria-label="remove spot"
          onClick={onRemove}
        >
          <Icon name="xmark" className="size-2.5" />
        </button>
      )}
    </span>
  );
}

// A message waiting for the turn ahead of it. Its words open it back up in
// the composer; the cross drops it.
function QueuedRow({
  entry,
  label,
  onEdit,
  onRemove,
}: {
  entry: Queued;
  label: string;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { spots, rest } = splitSpots(entry.text);
  const extras = [
    spots.length ? `${spots.length} ${spots.length === 1 ? "spot" : "spots"}` : "",
    entry.files?.length ? `${entry.files.length} ${entry.files.length === 1 ? "file" : "files"}` : "",
  ].filter(Boolean);
  return (
    <li className="flex items-start gap-2">
      <span className="mono-caption w-[46px] shrink-0 pt-px text-faint">{label}</span>
      <button
        type="button"
        title="edit before it sends"
        className="text-chat line-clamp-2 min-w-0 flex-1 text-left text-muted hover:text-ink"
        onClick={onEdit}
      >
        {rest || extras.join(", ") || "saving photo…"}
        {rest && extras.length > 0 && <span className="text-faint"> · {extras.join(", ")}</span>}
      </button>
      <button
        type="button"
        className="grid size-4 shrink-0 place-items-center pt-0.5 text-faint hover:text-ink"
        aria-label="remove queued message"
        onClick={onRemove}
      >
        <Icon name="xmark" className="size-2.5" />
      </button>
    </li>
  );
}

// What the person sent: the spots as chips, then their words.
function Said({ text }: { text: string }) {
  const { spots, rest } = splitSpots(text);
  return (
    <>
      {spots.length > 0 && (
        <span className="mb-1.5 flex flex-wrap gap-1.5">
          {spots.map((spot) => (
            <SpotChip key={spot} sentence={spot} />
          ))}
        </span>
      )}
      {rest && <p className="text-chat whitespace-pre-wrap text-ink-soft">{rest}</p>}
    </>
  );
}

function Stored({ message, who, n }: { message: Message; who: string; n?: string }) {
  const payload = message.payload;
  return (
    <div className="flex flex-col gap-4">
      {message.content || message.files?.length ? (
        <Turn who={message.role === "user" ? "You" : who} n={n} text={message.content ?? undefined}>
          {message.role === "user" ? (
            <>
              {message.content && <Said text={message.content} />}
              {message.files?.length ? (
                <Attached names={message.files} thumbnails={message.thumbnails} />
              ) : null}
            </>
          ) : (
            <div className="text-chat text-ink-soft">
              <AssistantMarkdown content={message.content ?? ""} />
            </div>
          )}
        </Turn>
      ) : null}
      {payload?.type === "spec" && (
        <SpecCard spec={payload.spec} model={payload.model} effort={payload.effort} />
      )}
      {payload?.type === "measurement" && <MeasurementCard measurement={payload.measurement} />}
    </div>
  );
}

function Chat({
  path,
  part,
  subject,
  wholeProject,
  messages,
  landed,
  agent,
  agents,
  resume,
  hidden,
  seed,
  onSeed,
  onSession,
  onFresh,
  onAgent,
  onBusy,
  onSignIn,
  parts,
  onStage,
  onOpenPart,
  newPart,
  onPartStarted,
}: {
  path: string;
  // The project's own transcript, which outlives any one conversation. Hidden
  // columns are handed an empty list, since only the selected project loads one.
  messages: Message[];
  // The column's identity: this is the part's conversation, whatever the
  // viewer shows by the time a reply lands.
  part: string;
  // What the copy calls this conversation: the part, or the folder when the
  // conversation is about every part in it.
  subject?: string | null;
  // True only for a folder's own conversation. A project holding one part has a
  // single conversation, and it is that part's.
  wholeProject?: boolean;
  // Fixed for the life of the conversation: a resumed session keeps the agent
  // that ran it, a fresh one takes the default from the agents pane.
  agent: string;
  // Everything the app can host, for the header's switcher.
  agents: { id: string; label: string; loggedIn: boolean | null }[];
  // Every row the project has stored, this part's or not, so a live step can find its
  // row even when it was a project-wide call that this part's transcript leaves out.
  landed?: Message[];
  resume: string | null;
  hidden: boolean;
  // Text waiting for the composer, from a viewer nudge. Prefilled when the column
  // is visible, never sent; onSeed reports it landed so the owner clears it.
  seed?: string | null;
  onSeed?: () => void;
  onSession: (id: string) => void;
  onFresh: () => void;
  // Switching agents cannot move a conversation across two different session
  // stores, so it starts a fresh one on the agent picked. `unstarted` is true
  // when nothing has been said yet, which makes the pick the new default.
  onAgent: (id: string, unstarted: boolean) => void;
  onBusy: (busy: boolean) => void;
  onSignIn: (agent: string) => Promise<boolean>;
  // The project's parts, so a card for another part can show its name and picture.
  parts?: ChatPart[];
  // The part on screen, which needs no card: a one-part project talks in its project column.
  onStage?: string | null;
  onOpenPart?: (name: string) => void;
  // The person asked for a new part in this project: the next send starts its row.
  newPart?: boolean;
  onPartStarted?: (name: string) => void;
}) {
  const label = AGENT_LABEL[agent] ?? agent;
  // Known signed out, not merely unknown: an unknown status stays quiet.
  const signedOut = agents.find((option) => option.id === agent)?.loggedIn === false;
  // The sentinel never reaches copy: everywhere the column says its name, it
  // says the name the owner gave it.
  const isProject = part === PROJECT_CHAT;
  // The transcript names a part only once it exists.
  const stamp = isProject ? null : part;
  // A rename can land mid-turn, and the session's event handler outlives the render
  // that made it, so a reply reads the name at the moment it arrives.
  const stampRef = useRef(stamp);
  stampRef.current = stamp;
  const transcript = useRef(Promise.resolve());
  const toolWrites = useRef(new Map<string, PartWrite | null>());
  const linkScope = useRef<{ originId: string | null; turnId: string | null; linked: Set<string> } | null>(null);
  // A first prompt starts its part once. The column moves to the new row a moment
  // later, and a second send before it does must not start another.
  const startedRef = useRef(false);
  const aboutProject = wholeProject ?? isProject;
  // A folder's conversation covers all its parts, so the agent is told which one the
  // person is looking at whenever that changes, and once at the start of a session.
  const onStageRef = useRef(onStage ?? null);
  onStageRef.current = onStage ?? null;
  const newPartRef = useRef(Boolean(newPart));
  newPartRef.current = Boolean(newPart);
  const toldStage = useRef<string | null | undefined>(undefined);
  const spoken = subject ?? (isProject ? "this project" : part);
  // Claude runs through the app's own driver, which stores the conversation in
  // the project rather than replaying one of its own.
  const isClaude = agent === "claude";
  // The folder's last segment is the project's id in the store. This is the one
  // place an id is recovered from a path, so it has to split on the machine's own
  // separator: on Windows the folder is `C:\Users\...\projects\<id>` and holds no
  // forward slash, which made the "id" the entire path and every write answer
  // "no project".
  const projectId = pathName(path);
  const [items, setItems] = useState<Item[]>([]);
  const [busy, setBusy] = useState(false);
  // A resumed transcript starts loading after the first paint, so treat it as
  // starting immediately rather than briefly exposing a live composer.
  const [starting, setStarting] = useState(Boolean(resume));
  // A refused prompt needs explicit resend guidance; a proactive or resume sign-in does not.
  const [authNeeded, setAuthNeeded] = useState<"none" | "sign-in" | "resume" | "resend">("none");
  const [signingIn, setSigningIn] = useState(false);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  // Absolute paths; the Rust side reads them at send time.
  const [attachments, setAttachments] = useState<string[]>([]);
  // Spots clicked on the part, as their sentences: chips in the composer, text to the agent.
  const [spots, setSpots] = useState<string[]>([]);
  const spotsRef = useRef(spots);
  spotsRef.current = spots;
  const addSpots = useCallback(
    (more: string[]) => setSpots((list) => [...new Set([...list, ...more])]),
    [],
  );
  // Messages typed while a turn runs, sent one turn each once it finishes. The
  // ref is the truth, because a turn ends in a callback that outlived its render.
  const [queued, setQueuedState] = useState<Queued[]>([]);
  const queuedRef = useRef<Queued[]>([]);
  const setQueued = useCallback((list: Queued[]) => {
    queuedRef.current = list;
    setQueuedState(list);
  }, []);
  const dropQueued = useCallback(
    (id: number) => setQueued(queuedRef.current.filter((q) => q.id !== id)),
    [setQueued],
  );
  const nextQueuedIdRef = useRef(1);
  // Stop can land before the prompt has gone out, while the files are checked or
  // the session starts. There is nothing to interrupt yet, so the send stands down.
  const stoppedRef = useRef(false);
  const promptingRef = useRef(false);
  const attachmentDraftRef = useRef<AttachmentDraft | null>(null);
  if (!attachmentDraftRef.current) {
    attachmentDraftRef.current = new AttachmentDraft(setAttachments);
  }
  const attachmentDraft = attachmentDraftRef.current;
  // A photo in the draft shows as a picture. One request per path, kept, so the
  // send reuses the picture the composer already shows.
  const thumbnailRequests = useRef(new Map<string, Promise<string | null>>());
  const thumbnailOf = useCallback((path: string) => {
    let request = thumbnailRequests.current.get(path);
    if (!request) {
      request = invoke<string | null>("attachment_thumbnail", { path }).catch(() => null);
      thumbnailRequests.current.set(path, request);
    }
    return request;
  }, []);
  const [thumbnails, setThumbnails] = useState<Record<string, string | null>>({});
  useEffect(() => {
    for (const path of attachments) {
      void thumbnailOf(path).then((url) =>
        setThumbnails((known) => (path in known ? known : { ...known, [path]: url })),
      );
    }
  }, [attachments, thumbnailOf]);
  const [dropping, setDropping] = useState(false);
  // One drag over the composer fires enter and leave for every child it crosses,
  // so the hint follows a depth count rather than the last event seen.
  const dragDepth = useRef(0);
  // The transcript follows the reply only while the reader is at the end of it.
  // Scrolling up is deliberate, so a reply that lands then offers a pill.
  const pinnedRef = useRef(true);
  const [newReply, setNewReply] = useState(false);
  const [primed, setPrimed] = useState(readPrimed);
  const [empty, setEmpty] = useState(true);
  const gridfinityAt = useRef(0);
  // The project's transcript in the order it was written, then whatever this
  // turn has produced that has not reached the store yet.
  const ordered = [...messages].sort((a, b) => (a.sequence_number ?? 0) - (b.sequence_number ?? 0));
  const said = messages.length > 0 || items.length > 0;
  // The newest stored row, read at event time so a step remembers where the
  // transcript stood when it was called.
  const seqRef = useRef(0);
  // When the agent last said anything, so a long silent think shows its length.
  // The clock only ticks while a turn runs.
  const quietSince = useRef(Date.now());
  const [clock, setClock] = useState(() => Date.now());
  seqRef.current = messages.reduce((top, m) => Math.max(top, m.sequence_number ?? 0), 0);
  useEffect(() => {
    setItems((list) => pruneLanded(list, landed ?? messages));
  }, [landed, messages]);
  useEffect(() => {
    if (!busy) return;
    setClock(Date.now());
    const timer = setInterval(() => setClock(Date.now()), 5_000);
    return () => clearInterval(timer);
  }, [busy]);
  // The model and effort this conversation runs on. Empty before the agent has
  // ever reported its lists, which is only ever the first chat on this Mac.
  const [config, setConfig] = useState<ConfigRow[]>([]);
  const sessionRef = useRef<string | null>(null);
  // The part named in a Claude session's system prompt, which cannot change once
  // the process is up. Older than `part` after a rename.
  const promptedPartRef = useRef(part);
  // A resume id is single-use after the adapter accepts it. Authentication
  // failures retain it; a dead resumed session must not replay it again.
  const resumeRef = useRef<string | null>(resume);
  const restoringRef = useRef(Boolean(resume));
  // Refs, not state: these guard against races within a tick (double-Enter)
  // and after unmount, where state reads are stale or gone.
  const closedRef = useRef(false);
  const sendingRef = useRef(false);
  const nextLocalIdRef = useRef(1);
  // In-flight start, shared across StrictMode's double mount so a resume on
  // mount cannot spawn two adapters.
  const startRef = useRef<Promise<string> | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // The composer grows with its text, two lines at rest and twelve at most,
  // then scrolls. Called after every programmatic write too, because only
  // typing fires onInput.
  const grow = () => {
    const box = inputRef.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight}px`;
    setEmpty(box.value.trim().length === 0);
  };
  // Unsent work goes back ahead of whatever is in the composer now.
  const returnToComposer = (draft: Draft) => {
    const { spots: back, rest } = splitSpots(draft.text);
    addSpots(back);
    if (inputRef.current && rest) {
      inputRef.current.value = restoreDraftText(rest, inputRef.current.value);
      grow();
    }
    attachmentDraft.restore(draft.files);
  };
  // Latest callbacks behind stable refs so ensureSession never goes stale.
  const onSessionRef = useRef(onSession);
  onSessionRef.current = onSession;
  const onBusyRef = useRef(onBusy);
  onBusyRef.current = onBusy;

  useEffect(() => {
    // A removed column cannot leave a stale rail dot behind. Turn transitions
    // report synchronously in send(), before adapter startup can race UI state.
    return () => onBusyRef.current(false);
  }, []);

  useEffect(() => {
    // Kill the adapter when this project's chat column goes away. StrictMode
    // remounts reuse the refs, so closed is reset on mount.
    closedRef.current = false;
    return () => {
      closedRef.current = true;
      const session = sessionRef.current;
      sessionRef.current = null;
      if (session) invoke("close_chat", { sessionId: session }).catch(() => {});
    };
  }, []);

  useEffect(() => {
    // The scroller is ChatPanel's own column; the ref rides the transcript it
    // wraps, since the panel shell keeps that element to itself.
    const pane = scrollRef.current?.parentElement;
    if (!pane) return;
    const onScroll = () => {
      const atEnd = pane.scrollHeight - pane.scrollTop - pane.clientHeight <= PINNED_SLACK_PX;
      if (atEnd === pinnedRef.current) return;
      pinnedRef.current = atEnd;
      if (atEnd) setNewReply(false);
    };
    onScroll();
    pane.addEventListener("scroll", onScroll, { passive: true });
    return () => pane.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Follow the end of the transcript, and only from the end of it.
    const pane = scrollRef.current?.parentElement;
    if (pane && pinnedRef.current) pane.scrollTop = pane.scrollHeight;
  }, [messages, items, permissions, busy]);

  // Everything the agent has put on screen, counted so a reply that is still
  // streaming moves the number. The user's own lines are not news to the user.
  const replyMark =
    messages.filter((m) => m.role !== "user").length +
    items.reduce(
      (n, item) => n + (item.kind === "agent" ? item.text.length : item.kind === "user" ? 0 : 1),
      0,
    );
  useEffect(() => {
    if (!pinnedRef.current) setNewReply(true);
  }, [replyMark]);

  const jumpToLatest = () => {
    const pane = scrollRef.current?.parentElement;
    pinnedRef.current = true;
    setNewReply(false);
    // Instant, not smooth: every intermediate frame of a smooth scroll is a
    // scroll event away from the end, which unpins and re-arms the pill mid-jump.
    if (pane) pane.scrollTop = pane.scrollHeight;
  };

  // New conversation clears the composer; every other remount keeps it.
  const discardRef = useRef(false);
  const keyRef = useRef(chatKey(path, part));
  keyRef.current = chatKey(path, part);
  useEffect(() => {
    const box = inputRef.current;
    returnToComposer(unstashDraft(keyRef.current));
    return () => {
      if (discardRef.current) return;
      // Leaving the part closes its session, so nothing queued would ever send.
      stashDraft(
        keyRef.current,
        foldDrafts([
          ...queuedRef.current.map((q) => ({ text: q.text, files: q.files ?? [] })),
          { text: joinSpots(spotsRef.current, box?.value ?? ""), files: attachmentDraft.current },
        ]),
      );
    };
  }, [attachmentDraft, addSpots]);

  useEffect(() => {
    // Dev-only test hook: the Rust side forwards loopback-socket text here so
    // UI automation can fill the composer without stealing keyboard focus.
    if (!import.meta.env.DEV) return;
    const unlisten = listen<string>("test-type", (event) => {
      if (inputRef.current) inputRef.current.value = event.payload;
      grow();
    });
    return () => {
      unlisten.then((stop) => stop()).catch(() => {});
    };
  }, []);

  useEffect(() => {
    // Same hook, submit half: every mounted column hears the event, so only
    // the visible one sends.
    if (!import.meta.env.DEV || hidden) return;
    const unlisten = listen("test-send", () => {
      inputRef.current?.form?.requestSubmit();
    });
    return () => {
      unlisten.then((stop) => stop()).catch(() => {});
    };
  }, [hidden]);

  useEffect(() => {
    // A seed lands once the column is visible. Below any half-typed draft rather
    // than over it; the user's own words outrank a nudge's.
    if (hidden || !seed) return;
    const box = inputRef.current;
    if (spotPlace(seed)) {
      addSpots([seed]);
      box?.focus();
    } else if (box) {
      // Idempotent: StrictMode double-runs mount effects, and the clearing of
      // the seed above only lands after this commit.
      if (box.value !== seed && !box.value.endsWith(`\n${seed}`)) {
        box.value = box.value.trim() ? `${box.value}\n${seed}` : seed;
      }
      grow();
      box.focus();
    }
    onSeed?.();
  }, [hidden, seed, onSeed, addSpots]);

  useEffect(() => {
    // OS file drags arrive as Tauri window events with paths, not HTML5 drops.
    // Every part's chat is mounted at once, so only the visible column listens
    // or one drop would attach to every conversation.
    if (hidden) return;
    const unlisten = getCurrentWebview().onDragDropEvent((event) => {
      if (event.payload.type === "enter") setDropping(true);
      if (event.payload.type === "leave") setDropping(false);
      if (event.payload.type === "drop") {
        setDropping(false);
        const paths = event.payload.paths;
        attachmentDraft.add(paths);
      }
    });
    return () => {
      unlisten.then((stop) => stop()).catch(() => {});
    };
  }, [hidden, attachmentDraft]);

  const applyEvent = useCallback(
    (event: ChatEvent) => {
      quietSince.current = Date.now();
      const save = (write: () => Promise<unknown>, landed?: () => void) => {
        transcript.current = transcript.current
          .then(write)
          .then(() => landed?.())
          .catch((e) => setItems((list) => withNote(list, String(e))));
      };
      const scope = linkScope.current;
      if (scope && !restoringRef.current) {
        const written =
          event.type === "tool_call" || event.type === "tool_call_update"
            ? finishedPartWrite(toolWrites.current, event)
            : event.type === "part_written" ? event.part_write : null;
        if (written?.project_id === projectId && !scope.linked.has(written.part_name)) {
          scope.linked.add(written.part_name);
          save(() => addPartLink(projectId, written.part_name, scope.originId, scope.turnId));
        }
      }
      switch (event.type) {
        case "session_info":
          // Titles have no home since the visible session list went away.
          return;
        case "permission_request":
          setPermissions((list) => [
            ...list,
            { id: event.id, title: event.title, options: event.options },
          ]);
          return;
        case "permission_resolved":
          setPermissions((list) => list.filter((p) => p.id !== event.id));
          return;
        case "prose":
          // The finished block belongs to the project, not to this session, so
          // it is written to the transcript and the streaming copy is dropped.
          if (isClaude) {
            // Drop the streaming copy only once the row exists, or the text
            // blinks out for the refetch's round trip.
            const part = stampRef.current;
            save(
              () => addMessage(projectId, "assistant", event.text, part),
              () => setItems((list) => applyChatEvent(list, event, Date.now(), seqRef.current)),
            );
            return;
          }
          break;
        case "session_error": {
          // The dead session is gone from the Rust map too; forgetting it here
          // is what lets the next send start the fresh chat the note promises.
          // The driver's session lives on disk, so the next start resumes it.
          if (isClaude && sessionRef.current) resumeRef.current = sessionRef.current;
          sessionRef.current = null;
          const trouble = isClaude ? claudeNote(event.message) : null;
          if (trouble) {
            setItems((list) => withNote(list, trouble, { untilSend: true }));
            return;
          }
          break;
        }
        case "note":
          // A failed restore has been said once it is read; for Claude it would
          // otherwise sit below the stored turns for good.
          if (isClaude && event.text === RESTORE_FAILED) {
            setItems((list) => withNote(list, RESTORE_FAILED, { untilSend: true }));
            return;
          }
          break;
      }
      setItems((list) => applyChatEvent(list, event, Date.now(), seqRef.current));
    },
    [isClaude, projectId],
  );

  const refreshConfig = useCallback(() => {
    invoke<ConfigRow[]>("chat_config", { agent, sessionId: sessionRef.current })
      // An agent this project has never run has no cached lists yet; one
      // throwaway session fills them, so the very first menu has models in it.
      .then((rows) =>
        rows.length > 0 ? rows : invoke<ConfigRow[]>("probe_chat_config", { agent, path }),
      )
      .then(setConfig)
      .catch(() => {});
  }, [agent, path]);

  useEffect(refreshConfig, [refreshConfig]);

  useEffect(() => {
    // The lists arrive from the project's session-list probe, which can land
    // after this column mounted. Without this the first chat opened on a fresh
    // install has no picker until something else remounts it.
    const unlisten = listen("agent-config", () => refreshConfig());
    return () => {
      unlisten.then((stop) => stop()).catch(() => {});
    };
  }, [refreshConfig]);

  const pick = useCallback(
    async (category: string, value: string) => {
      // Optimistic: the round trip goes through the adapter, and a select that
      // lags behind the click reads as a dropped one.
      setConfig((rows) => rows.map((row) => (row.category === category ? { ...row, value } : row)));
      try {
        setConfig(
          await invoke<ConfigRow[]>("set_chat_config", {
            agent,
            sessionId: sessionRef.current,
            category,
            value,
          }),
        );
      } catch {
        refreshConfig();
      }
    },
    [agent, refreshConfig],
  );

  const ensureSession = useCallback(async () => {
    if (sessionRef.current) return sessionRef.current;
    // One start at a time: StrictMode double-mounts share this promise, so a
    // resume on mount cannot spawn two adapters.
    if (startRef.current) return startRef.current;
    const start = (async () => {
      const requestedResume = resumeRef.current;
      restoringRef.current = Boolean(requestedResume);
      setStarting(true);
      try {
        const onEvent = new Channel<ChatEvent>();
        onEvent.onmessage = applyEvent;
        const session = await invoke<string>("start_chat", {
          path,
          agent,
          part,
          onEvent,
          resume: requestedResume,
        });
        if (closedRef.current) {
          // The user switched projects while the adapter was starting; without
          // this, the session outlives its column until app exit.
          invoke("close_chat", { sessionId: session }).catch(() => {});
          throw new Error("chat closed");
        }
        sessionRef.current = session;
        promptedPartRef.current = part;
        resumeRef.current = null;
        onSessionRef.current(session);
        // The live session is authoritative: it may have clamped a remembered
        // pick the account no longer offers.
        refreshConfig();
        return session;
      } finally {
        startRef.current = null;
        setStarting(false);
      }
    })();
    startRef.current = start;
    return start;
  }, [path, part, agent, applyEvent, refreshConfig]);

  const restoreSession = useCallback(async () => {
    try {
      await ensureSession();
    } catch (e) {
      const message = String(e);
      if (message === "Error: chat closed") return;
      const trouble = isClaude ? claudeNote(message) : null;
      if (trouble) {
        setItems((list) => withNote(list, trouble, { untilSend: true }));
      } else if (message.includes("auth_required")) {
        setAuthNeeded("resume");
      } else {
        setItems((list) => [...list, { kind: "note", text: message }]);
      }
    }
  }, [ensureSession, isClaude]);

  useEffect(() => {
    // A history session replays its transcript when it opens, not on the first send; reuse this path after sign-in.
    if (resume) restoreSession();
  }, [resume, restoreSession]);

  const send = useCallback(
    // `queued` is a message going out on its own as the last turn ends: the
    // turn is still the one the person started, so a stop pressed in the
    // handoff stands and the send makes no sound.
    async (text: string, files: string[], queued = false) => {
      sendingRef.current = true;
      if (!queued) stoppedRef.current = false;
      const pictures = await Promise.all(files.map(thumbnailOf));
      const sentThumbnails = pictures.some(Boolean) ? pictures : undefined;
      // Live notes sit below Claude's stored turns, so a note about the last
      // attempt would trail every later reply unless this send clears it.
      setItems(clearUntilSend);
      const localId = nextLocalIdRef.current++;
      // Claude's turn is stored, not replayed, so the line comes back from the
      // project instead of living here for the session.
      if (!isClaude) {
        setItems((list) => [
          ...list,
          {
            kind: "user",
            text,
            files: files.length ? files.map(basename) : undefined,
            thumbnails: sentThumbnails,
            localId,
          },
        ]);
      }
      quietSince.current = Date.now();
      setBusy(true);
      onBusyRef.current(true);
      // The send is the only half of the turn that makes a sound. Stopping is
      // the user changing their mind, which is not news to them.
      if (!queued) cue("press");
      setAuthNeeded("none");
      let completed = false;
      let stored = false;
      let refused = false;
      // Nothing was sent. It goes back ahead of anything queued and any next
      // draft composed during the turn, once the turn has wound down.
      let unsent = false;
      try {
        await transcript.current;
        if (files.length > 0) {
          refused = true;
          await invoke("check_attachments", { attachments: files, claude: isClaude });
          refused = false;
        }
        const session = await ensureSession();
        if (stoppedRef.current) {
          unsent = true;
          return;
        }
        // A new part in a project is started by the send that describes it.
        const asNew = newPartRef.current;
        const starting = (asNew || (isProject && !aboutProject)) && !startedRef.current;
        let started: string | null = null;
        let drafted = false;
        let turnId: string | null = null;
        let originId = parts?.find((p) => p.name === (stamp ?? (!aboutProject ? subject : null)))?.id ?? null;
        if (isClaude) {
          const said = await addMessage(
            projectId,
            "user",
            text,
            stamp,
            files.length ? files.map(basename) : undefined,
            sentThumbnails,
            asNew,
          );
          started = said.part ?? null;
          drafted = said.drafted;
          turnId = said.id;
          stored = true;
        } else if (starting) {
          // This agent keeps its own transcript, so the part is started on its own.
          const draft = await startPart(projectId, text, asNew);
          ({ part: started, drafted } = draft);
          originId = draft.part_id ?? originId;
        }
        // A project's conversation goes on after its new part starts, so only a part's own
        // first prompt is a one-off.
        if (starting && !asNew) startedRef.current = true;
        if (asNew && started) onPartStarted?.(started);
        if (drafted && text) {
          // A short name from the same agent, while the real turn thinks. Best effort:
          // without one the card keeps the prompt's opening words.
          void invoke<string | null>("name_part", { agent, text })
            .then((title) => (title ? titleDraft(projectId, started, title) : null))
            .catch(() => {});
        }
        promptingRef.current = true;
        toolWrites.current.clear();
        linkScope.current = { originId, turnId, linked: new Set() };
        // A new part's chat moves to the row its first prompt made, a placeholder the
        // agent's first write replaces, so that move is no rename to announce.
        const renamed =
          isClaude &&
          promptedPartRef.current !== part &&
          !DRAFT_NAME.test(promptedPartRef.current);
        promptedPartRef.current = part;
        const looking = asNew ? started : onStageRef.current;
        const stageNote =
          asNew && started
            ? `(This starts a new part in the project, filed as "${started}". Write it as that part.)`
            : wholeProject && toldStage.current !== looking
            ? looking
              ? `(On screen: the "${looking}" part.)`
              : "(On screen: the whole project, no one part.)"
            : null;
        toldStage.current = wholeProject ? looking : undefined;
        const notes = [renamed ? `(This part is now called "${part}". Use that name from here on.)` : null, stageNote].filter(Boolean);
        await invoke<string>("send_prompt", {
          sessionId: session,
          // For the agent only: the transcript already holds what the person typed.
          text: notes.length ? `${text}\n\n${notes.join("\n")}` : text,
          // Claude's part rides in its system prompt, and this only says where the
          // session is filed: under the new part's row once the first prompt made one.
          part: part || null,
          attachments: files,
        });
        completed = true;
      } catch (e) {
        const message = String(e);
        const trouble = isClaude ? claudeNote(message) : null;
        if (trouble || refused || message.includes("auth_required")) {
          if (!stored) unsent = true;
          if (trouble) setItems((list) => withNote(list, trouble, { untilSend: true }));
          else if (refused) setItems((list) => withNote(list, message, { untilSend: true }));
          else setAuthNeeded("resend");
        } else {
          setItems((list) => withNote(list, message));
        }
      } finally {
        promptingRef.current = false;
        setPermissions([]);
        if (unsent) {
          setItems((list) =>
            list.filter((item) => item.kind !== "user" || item.localId !== localId),
          );
        }
        // The next queued message takes the turn over without the column ever
        // reading idle: no send button, no open agent picker, no rail blink.
        const draining =
          completed && !stoppedRef.current && !closedRef.current && queuedRef.current.length > 0;
        if (draining) {
          // sendingRef stays held across the wait for its attachments, so an
          // Enter meanwhile queues and a stop meanwhile reaches the send.
          sendNextQueued(true);
        } else {
          finishTurn(completed, unsent ? [{ text, files }] : []);
        }
      }
    },
    [ensureSession, part, wholeProject, attachmentDraft, addSpots, isClaude, projectId, thumbnailOf, agent, parts, subject],
  );
  // The latest send, for a queued message: a new part's first turn changes the
  // part it is filed under before the next one goes out.
  const sendRef = useRef(send);
  sendRef.current = send;

  // Nothing more goes out: the column reads idle again.
  const finishTurn = (completed: boolean, unsent: Draft[]) => {
    sendingRef.current = false;
    setBusy(false);
    onBusyRef.current(false);
    // Every completed turn gets a cue, where the old chime waited 8s: the cue
    // is short enough that a short reply can have one, and it marks the beat.
    // Two of them: "ready" is for someone watching the part, "arrival"
    // carries to another window, where the reply is news rather than a beat.
    if (completed) cue(document.hasFocus() ? "ready" : "arrival");
    // A stopped or failed turn is the person's move: nothing queued fires
    // into it, and nothing queued is lost either.
    void returnUnsent(unsent);
  };

  // `completed` is whether the turn ahead finished, for the cue if nothing
  // queued turns out to have anything left to send.
  const sendNextQueued = (completed: boolean) => {
    const [next, ...rest] = queuedRef.current;
    setQueued(rest);
    void next.ready.then((files) => {
      if (closedRef.current) {
        // The column closed while its photo saved, after the leaving draft was
        // stashed: this message goes in ahead of it.
        stashDraft(keyRef.current, foldDrafts([{ text: next.text, files }, unstashDraft(keyRef.current)]));
        return;
      }
      // A photo that failed to save leaves nothing to send.
      if (!next.text && files.length === 0) {
        if (queuedRef.current.length > 0) sendNextQueued(completed);
        else finishTurn(completed, []);
        return;
      }
      void sendRef.current(next.text, files, true);
    });
  };

  // The stopped turn's own message first, then the queue behind it.
  const returnUnsent = async (unsent: Draft[]) => {
    const waiting = queuedRef.current;
    setQueued([]);
    const drafts = [
      ...unsent,
      ...(await Promise.all(waiting.map(async (q) => ({ text: q.text, files: await q.ready })))),
    ];
    if (drafts.length) returnToComposer(foldDrafts(drafts));
  };

  // Back into the composer to be changed, ahead of anything typed since.
  const editQueued = async (entry: Queued) => {
    dropQueued(entry.id);
    returnToComposer({ text: entry.text, files: await entry.ready });
    inputRef.current?.focus();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const box = inputRef.current;
    const text = joinSpots(spots, box?.value.trim() ?? "");
    // sendingRef, not busy: two Enters in one tick both read the stale state,
    // and a double send would spawn a second adapter. A photo alone is a
    // legitimate message ("model this"), so attachments count as content.
    if ((!text && !attachmentDraft.hasContent) || starting) return;
    const clearComposer = () => {
      setSpots([]);
      if (box) {
        box.value = "";
        grow();
      }
    };
    if (sendingRef.current) {
      // A turn is running: this one waits for it, as it stands now.
      clearComposer();
      const entry: Queued = { id: nextQueuedIdRef.current++, text, files: null, ready: attachmentDraft.take() };
      setQueued([...queuedRef.current, entry]);
      void entry.ready.then((files) => {
        if (!queuedRef.current.some((q) => q.id === entry.id)) return;
        if (!text && files.length === 0) dropQueued(entry.id);
        else setQueued(queuedRef.current.map((q) => (q.id === entry.id ? { ...q, files } : q)));
      });
      return;
    }
    if (startRef.current) return;
    // Reserve the turn before waiting: a second Enter must not queue another
    // send while a pasted image is still crossing the IPC boundary.
    sendingRef.current = true;
    clearComposer();
    const files = await attachmentDraft.take();
    if (!text && files.length === 0) {
      // An Enter while the photo was saving may have queued behind this one.
      if (queuedRef.current.length > 0) sendNextQueued(false);
      else sendingRef.current = false;
      return;
    }
    if (!primed) {
      try {
        localStorage.setItem(PRIMED_KEY, "1");
      } catch {
        // The examples stay for another session; nothing else depends on this.
      }
      setPrimed(true);
    }
    send(text, files);
  };

  const attach = async () => {
    const picked = await open({ multiple: true, title: "Attach files" });
    if (!picked) return;
    const paths = Array.isArray(picked) ? picked : [picked];
    attachmentDraft.add(paths);
  };

  // A pasted image (a screenshot, or an image copied from another app) has no
  // path, so the backend writes it to a temporary file that attaches like a
  // dropped one. Consuming the paste keeps a copied file's name out of the text.
  const paste = (event: ClipboardEvent<HTMLTextAreaElement>) => {
    const images = Array.from(event.clipboardData.items)
      .filter((item) => item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter((blob): blob is File => blob !== null);
    if (images.length === 0) return;
    event.preventDefault();
    const saved = Promise.all(
      images.map((blob) =>
        blob.arrayBuffer().then((bytes) =>
          invoke<string>("save_pasted_image", new Uint8Array(bytes), {
            headers: { mime: blob.type },
          }),
        ),
      ),
    );
    attachmentDraft
      .track(saved)
      .catch((e) => setItems((list) => [...list, { kind: "note", text: String(e) }]));
  };

  // The viewer listens for this and snaps its grid to the standard pitch. Once
  // every ten seconds at most, because it fires on every keystroke of the word.
  const nudgeGridfinity = (text: string) => {
    if (!/gridfinity/i.test(text)) return;
    const now = Date.now();
    if (now - gridfinityAt.current < GRIDFINITY_GAP_MS) return;
    gridfinityAt.current = now;
    window.dispatchEvent(new CustomEvent("nurb:gridfinity"));
  };

  const typed = (event: FormEvent<HTMLTextAreaElement>) => {
    grow();
    nudgeGridfinity(event.currentTarget.value);
  };

  const dragEnter = (event: DragEvent<HTMLFormElement>) => {
    if (!event.dataTransfer?.types.includes("Files")) return;
    dragDepth.current += 1;
    setDropping(true);
  };

  const dragLeave = () => {
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setDropping(false);
  };

  const dragDrop = (event: DragEvent<HTMLFormElement>) => {
    // Without this the WKWebView navigates to a URL dragged in from Mail or
    // Notes, and there is no back button to come home with.
    event.preventDefault();
    dragDepth.current = 0;
    setDropping(false);
  };

  const keydown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  const cancel = () => {
    stoppedRef.current = true;
    const session = sessionRef.current;
    if (session && promptingRef.current) {
      invoke("cancel_turn", { sessionId: session }).catch(() => {});
    }
  };

  // One menu: which agent, then that agent's own settings (its model, and how
  // hard it thinks). Picking an agent only turns the menu to it, because the
  // real switch remounts this column and would take the open menu with it;
  // the switch lands when the menu closes.
  const [focus, setFocus] = useState<string | null>(null);
  const [focusRows, setFocusRows] = useState<ConfigRow[]>([]);
  const [focusState, setFocusState] = useState<"ready" | "loading" | "error">("ready");
  const [focusError, setFocusError] = useState("");
  useEffect(() => {
    if (!focus) return;
    let stale = false;
    setFocusRows([]);
    setFocusState("loading");
    // The cache answers at once for an agent this project has run; a first
    // look at Codex costs one throwaway session, which is why it is asked
    // for only when the menu turns to it.
    invoke<ConfigRow[]>("chat_config", { agent: focus, sessionId: null })
      .then((rows) =>
        rows.length > 0 ? rows : invoke<ConfigRow[]>("probe_chat_config", { agent: focus, path }),
      )
      .then((rows) => {
        if (stale) return;
        setFocusRows(rows);
        setFocusState("ready");
      })
      .catch((error) => {
        if (stale) return;
        setFocusError(String(error));
        setFocusState("error");
      });
    return () => {
      stale = true;
    };
  }, [focus, path]);

  const looking = focus ?? agent;
  const lookingLabel = AGENT_LABEL[looking] ?? looking;
  const shownRows = focus ? focusRows : config;
  const pickFor = useCallback(
    async (category: string, value: string) => {
      if (!focus) return pick(category, value);
      setFocusRows((rows) =>
        rows.map((row) => (row.category === category ? { ...row, value } : row)),
      );
      try {
        setFocusRows(
          await invoke<ConfigRow[]>("set_chat_config", {
            agent: focus,
            sessionId: null,
            category,
            value,
          }),
        );
      } catch {
        // The optimistic value stands; the next open reloads the rows.
      }
    },
    [focus, pick],
  );
  const pickerItems: MenuItem[] = [
    // Starting over belongs beside the agent, because switching agents starts a
    // fresh conversation too.
    ...(said
      ? [
          {
            section: "Conversation",
            label: "New conversation",
            disabled: busy || starting,
            onSelect: () => {
              discardRef.current = true;
              onFresh();
            },
          },
        ]
      : []),
    ...(agents.length > 1
      ? agents.map((option) => ({
          section: "Agent",
          label: option.label,
          checked: option.id === looking,
          keepOpen: true,
          trailing:
            option.loggedIn === false ? (
              <span className="rounded-[2px] border border-line px-1 py-px font-mono text-[9px] leading-3 font-medium tracking-[0.1em] text-faint uppercase">
                sign in
              </span>
            ) : undefined,
          onSelect: () => setFocus(option.id === agent ? null : option.id),
        }))
      : []),
    ...shownRows.flatMap((row) =>
      row.options.map((option) => {
        // A word fits beside the name; Codex's sentences go on hover.
        const short = option.description && option.description.length <= 16;
        return {
          section: SECTION_LABEL[row.category] ?? row.name,
          label: option.name,
          checked: option.value === row.value,
          keepOpen: true,
          trailing: short ? (
            <span className="mono-caption text-faint">{option.description}</span>
          ) : undefined,
          title: short ? undefined : option.description,
          onSelect: () => pickFor(row.category, option.value),
        };
      }),
    ),
    ...(focus && focusState === "loading"
      ? [
          {
            section: "Model",
            label: `Asking ${lookingLabel} for its models…`,
            disabled: true,
            keepOpen: true,
            onSelect: () => {},
          },
        ]
      : []),
    ...(focus && focusState === "error"
      ? [
          {
            section: "Model",
            label: focusError,
            disabled: true,
            keepOpen: true,
            onSelect: () => {},
          },
        ]
      : []),
  ];
  // The menu closing is the commit: the agent it was turned to takes over.
  const menuClosed = () => {
    if (focus && focus !== agent) onAgent(focus, !said);
    setFocus(null);
  };
  const footer =
    focus && focus !== agent
      ? said
        ? `${lookingLabel} starts a fresh conversation`
        : `Switches to ${lookingLabel} when this closes`
      : shownRows.length > 0
        ? "Bigger models use up your plan"
        : undefined;

  const signIn = async () => {
    const needsResend = authNeeded === "resend";
    const needsRestore = authNeeded === "resume";
    setSigningIn(true);
    try {
      if (!(await onSignIn(agent))) return;
      setAuthNeeded("none");
      if (needsRestore) await restoreSession();
      // Only a refused message needs sending again; a proactive sign-in has nothing to repeat.
      if (needsResend) {
        setItems((list) =>
          withNote(list, "Signed in. Send your message again.", { untilSend: true }),
        );
      }
    } catch (e) {
      setItems((list) => [...list, { kind: "note", text: String(e) }]);
      // Keep retry visible even though the failure adds an item to the transcript.
      setAuthNeeded((state) => (state === "none" ? "sign-in" : state));
    } finally {
      setSigningIn(false);
    }
  };

  // The permission event carries no tool kind, so only pattern matches
  // translate; anything else reads as "use: <title>". The Rust fallback title
  // is already a full sentence.
  const askedFor = (title: string) => {
    if (title.startsWith(`${label} `)) return title;
    const asked = describe(title, undefined, 1);
    return asked === title ? `${label} wants to use: ${title}` : `${label} wants to ${asked}`;
  };

  // First run, an idle composer, nothing typed: the examples have the floor.
  const priming = !primed && !busy && !starting && empty;

  const answerPermission = (permission: Permission, optionId: string) => {
    const session = sessionRef.current;
    if (!session) return;
    setPermissions((list) => list.filter((p) => p.id !== permission.id));
    invoke("respond_permission", {
      sessionId: session,
      requestId: permission.id,
      optionId,
    }).catch(() => {});
  };

  // Turn numbers run across the stored transcript and whatever this turn has
  // produced that has not reached the store yet.
  let counted = 0;
  const nextTurn = () => String(++counted).padStart(2, "0");

  // The conversation in order: what was said, and the cards that carry meaning. The
  // tool calls in between are how it got there, and stay off the page.
  const flow: ({ kind: "stored"; message: Message } | { kind: "live"; item: Item; index: number })[] = [];
  for (const message of ordered) if (message.content || !isWork(message)) flow.push({ kind: "stored", message });
  items.forEach((item, index) => item.kind !== "step" && flow.push({ kind: "live", item, index }));

  // A tool write owns its card's place in the transcript. Prose can link parts
  // the agent referred to without writing.
  const offered = (parts ?? []).filter((p) => p.name !== part && p.name !== onStage);
  const cardsAt = new Map<number, string[]>();
  if (onOpenPart && offered.length > 0) {
    const last = new Map<string, number>();
    const written = new Map<string, number>();
    const names = new Map(offered.map((p) => [p.id, p.name]));
    flow.forEach((entry, at) => {
      if (entry.kind === "stored" && entry.message.payload?.type === "part_written") {
        const name = names.get(entry.message.payload.part_id);
        if (name) written.set(name, at);
      }
      const prose = entry.kind === "stored"
        ? entry.message.role === "assistant" ? entry.message.content : null
        : entry.item.kind === "agent" ? entry.item.text : null;
      if (prose) for (const name of mentionedParts(prose, offered)) last.set(name, at);
    });
    for (const [name, at] of written) last.set(name, at);
    for (const [name, at] of last) cardsAt.set(at, [...(cardsAt.get(at) ?? []), name]);
  }
  const cardsAfter = (at: number) =>
    (cardsAt.get(at) ?? []).map((name) => {
      const shown = offered.find((p) => p.name === name);
      return (
        <PartLink
          key={`part-${name}`}
          name={shown?.title ?? titleCase(name)}
          thumbnail={shown?.thumbnail ?? null}
          onOpen={() => onOpenPart?.(name)}
        />
      );
    });

  const renderEntry = (entry: (typeof flow)[number]) => {
    if (entry.kind === "stored") {
      if (entry.message.payload?.type === "part_written") return null;
      return (
        <Stored
          key={entry.message.id}
          message={entry.message}
          who={label}
          n={entry.message.content || entry.message.files?.length ? nextTurn() : undefined}
        />
      );
    }
    const { item, index } = entry;
    switch (item.kind) {
      case "user":
        return (
          <Turn key={index} who="You" n={nextTurn()} text={item.text}>
            <Said text={item.text} />
            {item.files && <Attached names={item.files} thumbnails={item.thumbnails} />}
          </Turn>
        );
      case "agent":
        return (
          <Turn key={index} who={label} n={nextTurn()} text={item.text}>
            <div className="text-chat text-ink-soft">
              <AssistantMarkdown
                content={item.text}
                streaming={busy && index === items.length - 1}
              />
            </div>
          </Turn>
        );
      case "thought":
        return (
          <details key={index} className="group">
            <summary className="mono-label chrome cursor-default list-none text-faint hover:text-muted">
              Thinking
            </summary>
            <div className="mt-1.5 text-[12.5px] leading-[18px] text-faint">{item.text}</div>
          </details>
        );
      case "plan":
        return (
          <ul key={index} className="flex flex-col gap-1">
            {item.entries.map((entry, i) => (
              <li
                key={i}
                className={clsx(
                  "text-[12.5px] leading-[18px]",
                  PLAN_TONE[entry.status] ?? "text-muted",
                )}
              >
                {entry.content}
              </li>
            ))}
          </ul>
        );
      case "note":
        return (
          <p key={index} className="text-chat text-muted">
            {item.text}
          </p>
        );
    }
  };

  return (
    <ChatPanel
      hidden={hidden}
      dragRegion
      strip={{ label: "Conversation" }}
      picker={
        <Menu
          label={config.length > 0 ? `${label} is set to ${summarize(config)}` : "switch agents"}
          disabled={busy || starting}
          triggerClassName="mono-caption h-[22px] max-w-[212px] gap-1.5 border border-line pr-1.5 pl-2 font-medium text-ink [letter-spacing:0.1em] hover:border-panel-edge disabled:opacity-40"
          trigger={() => (
            <>
              <span className="shrink-0">{label}</span>
              {config.length > 0 && (
                <span className="truncate font-normal text-muted">· {summarize(config)}</span>
              )}
              <Icon name="chevron-down" className="shrink-0 text-muted" />
            </>
          )}
          menuClassName="w-[240px] normal-case"
          items={pickerItems}
          footer={footer}
          onOpenChange={(open) => {
            if (!open) menuClosed();
          }}
        />
      }
      composer={
        <form
          onSubmit={submit}
          onDragEnter={dragEnter}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={dragLeave}
          onDrop={dragDrop}
          className={clsx(
            "relative flex flex-col gap-2.5 rounded-[6px] border pt-2.5 pr-2.5 pb-2 pl-3 transition-colors",
            dropping ? "border-accent bg-accent-wash" : "border-line bg-ground",
          )}
        >
          <DropHint active={dropping} />
          {queued.length > 0 && (
            <ol className="flex flex-col gap-1.5 border-b border-line pb-2" aria-label="queued messages">
              {queued.map((entry, at) => (
                <QueuedRow
                  key={entry.id}
                  entry={entry}
                  label={at === 0 ? "next" : "queued"}
                  onEdit={() => void editQueued(entry)}
                  onRemove={() => dropQueued(entry.id)}
                />
              ))}
            </ol>
          )}
          {attachments.length + spots.length > 0 && (
            <div className="flex flex-wrap items-start gap-1.5">
              {spots.map((spot) => (
                <SpotChip
                  key={spot}
                  sentence={spot}
                  onRemove={() => setSpots((list) => list.filter((s) => s !== spot))}
                />
              ))}
              {attachments.map((path) =>
                thumbnails[path] ? (
                  <span key={path} className="relative">
                    <img
                      src={thumbnails[path]!}
                      alt={basename(path)}
                      title={basename(path)}
                      className="size-14 rounded-[4px] border border-line object-cover"
                    />
                    <button
                      type="button"
                      className="absolute top-1 right-1 grid size-4 place-items-center rounded-[3px] bg-ground/90 text-muted hover:text-ink"
                      aria-label={`remove ${basename(path)}`}
                      onClick={() => attachmentDraft.remove(path)}
                    >
                      <Icon name="xmark" className="size-2.5" />
                    </button>
                  </span>
                ) : (
                  <span
                    key={path}
                    className="mono-id inline-flex items-center gap-1 self-start rounded-[3px] bg-raised px-1.5 py-0.5 text-muted"
                  >
                    <span className="max-w-[140px] truncate">{basename(path)}</span>
                    <button
                      type="button"
                      className="text-faint hover:text-ink"
                      aria-label={`remove ${basename(path)}`}
                      onClick={() => attachmentDraft.remove(path)}
                    >
                      <Icon name="xmark" className="size-2.5" />
                    </button>
                  </span>
                ),
              )}
            </div>
          )}
          <span className="relative block">
            <textarea
              ref={inputRef}
              className="text-chat max-h-[216px] min-h-[36px] w-full resize-none overflow-y-auto bg-transparent text-ink placeholder:text-faint focus:outline-none disabled:text-muted"
              placeholder={
                priming
                  ? ""
                  : busy
                    ? `${label} is working. Anything you send now goes next.`
                    : starting
                      ? restoringRef.current
                        ? "Restoring conversation…"
                        : `Starting ${label}…`
                      : newPart
                        ? `Describe the new part for ${spoken}…`
                        : aboutProject && onStage
                          ? `Change ${parts?.find((p) => p.name === onStage)?.title ?? titleCase(onStage)}, or anything in ${spoken}…`
                          : `Describe or change ${spoken}…`
              }
              rows={2}
              disabled={starting}
              onInput={typed}
              onKeyDown={keydown}
              onPaste={paste}
            />
            <CyclingPlaceholder
              lines={FIRST_RUN_PLACEHOLDERS}
              active={priming}
              className="text-chat text-faint"
            />
          </span>
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-0.5">
              <IconButton
                icon="plus"
                label="attach photos or files"
                className="size-6.5"
                disabled={starting}
                onClick={attach}
              />
            </div>
            {busy ? (
              <div className="flex items-center gap-1.5">
                {(!empty || spots.length > 0 || attachments.length > 0) && (
                  <Button type="submit" variant="ink" trailingIcon="arrow-up">
                    queue
                  </Button>
                )}
                <Button variant="accent" onClick={cancel}>
                  stop
                </Button>
              </div>
            ) : (
              <Button type="submit" variant="ink" trailingIcon="arrow-up" disabled={starting}>
                send
              </Button>
            )}
          </div>
        </form>
      }
    >
      <div ref={scrollRef} className="flex flex-col gap-4 px-4 pt-3.5 pb-3">
        {!said && !busy && (
          <p className="text-chat text-muted">
            {aboutProject
              ? `This conversation covers every part in ${spoken}. Ask ${label} for a new part, or for a change they should all share.`
              : `You're chatting with ${spoken}. Describe it or ask for changes, and ${label} will model it in the viewer.`}
          </p>
        )}
        {/* Nothing said yet and the agent is known to be signed out: ask before the first message bounces. */}
        {!said && !starting && authNeeded === "none" && signedOut && (
          <div className="flex flex-col items-start gap-2 rounded-[6px] bg-raised p-3">
            <p className="text-chat text-muted">
              {isClaude ? CLAUDE_SIGN_IN : `Sign in to ${label} to start.`}
            </p>
            {!isClaude && (
              <Button variant="accent" disabled={signingIn} onClick={signIn}>
                {signingIn ? "signing in…" : "sign in"}
              </Button>
            )}
          </div>
        )}
        {flow.map((entry, at) => (
          <Fragment key={entry.kind === "stored" ? entry.message.id : `live-${entry.index}`}>
            {renderEntry(entry)}
            {cardsAfter(at)}
          </Fragment>
        ))}
        {starting && (
          <p className="mono-caption text-muted">
            {restoringRef.current ? "restoring conversation…" : `starting ${label}…`}
          </p>
        )}
        {/* A first build can run ten minutes or more; a silent transcript
            reads as a hang, so the turn keeps a heartbeat on screen. Hidden
            while a dialog is up, since then it is the user's move. */}
        {busy && !starting && permissions.length === 0 && (
          <p className="mono-caption flex items-center gap-2 text-muted">
            <span
              className="size-1.5 shrink-0 animate-pulse rounded-full bg-accent"
              aria-hidden="true"
            />
            {label} is {activity(items, Math.max(0, clock - quietSince.current))}…
          </p>
        )}
        {authNeeded !== "none" && (
          <div className="flex flex-col items-start gap-2 rounded-[6px] bg-raised p-3">
            <p className="text-chat text-muted">{label} isn't signed in on this Mac.</p>
            <Button variant="accent" disabled={signingIn} onClick={signIn}>
              {signingIn ? "signing in…" : "sign in"}
            </Button>
          </div>
        )}
        <ApprovalCard
          questions={permissions.map((permission) => ({
            id: permission.id,
            title: askedFor(permission.title),
            actions: permission.options.map((option) => ({
              id: option.optionId,
              label: option.name,
              variant: permissionVariant(option.kind),
            })),
          }))}
          onAnswer={(id, optionId) => {
            const permission = permissions.find((p) => p.id === id);
            if (permission) answerPermission(permission, optionId);
          }}
        />
        {/* The pill rides the end of the transcript, so a reply that lands while
            the user is reading further up is an offer rather than a jump. */}
        <div className="sticky bottom-2 z-10 h-0">
          <NewItemsPill count={newReply ? 1 : 0} onClick={jumpToLatest} label={() => "New reply"} />
        </div>
      </div>
    </ChatPanel>
  );
}

export default Chat;
