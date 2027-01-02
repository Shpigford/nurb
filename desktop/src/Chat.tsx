import {
  ClipboardEvent,
  DragEvent,
  FormEvent,
  Fragment,
  KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState, type RefObject } from "react";
import { flushSync } from "react-dom";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import { openFileDialog } from "./dialogs";
import PixelStatus from "@nurb/workbench/PixelStatus";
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
  DesignsCard,
  DropHint,
  Icon,
  IconButton,
  MeasurementCard,
  Menu,
  MessageLink,
  MessageLinks,
  NewItemsPill,
  SizeCard,
  SpecCard,
  askedSizes,
  photoDescription,
  cue,
  useIsDark,
  words,
  type AskedSize,
  type DesignOption,
  type MenuItem,
  type Message,
  type SizeAnswer,
  type FoundAnswer,
  type ToolsAnswer,
  settledDesigns,
  inches,
  useUnit,
  partWords,
  onSelection,
} from "@nurb/ui";
import { featureChip, joinSpots, splitSpots, spotPlace } from "@nurb/workbench/spot";
import ToolsCard, { askedTools, SettledTools, settledTools } from "@nurb/workbench/ToolsCard";
import ToolsSetupHost from "./ToolsSetupHost";
import { addFirstPrinter, restoreToMessage } from "@nurb/workbench/api";
import CodeChange from "@nurb/workbench/CodeChange";
import Followed from "@nurb/workbench/Followed";
import SystemMade from "@nurb/workbench/SystemMade";
import SavedSizeCard from "@nurb/workbench/SavedSizeCard";
import FoundCard, { askedFound, SettledFound, settledFound } from "@nurb/workbench/FoundCard";
import type { AnswerSize } from "@nurb/workbench/HoldsWhere";
import SizesCard, { sizesLast } from "@nurb/workbench/SizesCard";
import { ChangeLine, changeLines, newestOf } from "@nurb/workbench/SavedChange";
import { NextSteps, useNextSteps } from "@nurb/workbench/nextSteps";
import {
  activity,
  claudeNote,
  describe,
  modelRefused,
  mentionedParts,
  pruneLanded,
  type Item,
} from "./chatItems";
import { AttachmentDraft, foldDrafts, restoreDraftText, stashDraft, unstashDraft, type Draft } from "./chatDraft";
import { useModelPicker, type ConfigRow } from "./useModelPicker";
import type { HeldView } from "./useJoining";
import { LIBRARY, isWorking, librarySide, useTurn, type Turn as Runner, type TurnMessage, type TurnStatus } from "./turns";
import { about as aboutOnHand, Offer } from "@nurb/workbench/onHand";
import { connect as connectOnHand } from "./onHand";
import { SPEAKER, entryOf, isListed, span, steps as stepCount, tell, type Entry } from "@nurb/workbench/notes";
import { pathName } from "./paths";
import { submitForm } from "./submitForm";
import { useDictation } from "./dictation";
import { ScanPhotos } from "./ScanPhotos";
import CanDoDialog from "./CanDoDialog";
import { piecesFor, withPiece, type CanDoItem } from "./canDo";
import { libraryIdeas, type LibraryIdeas } from "@nurb/workbench/libraryIdeas";
import { knownOf } from "@nurb/workbench/starterPicks";
import { useOwned } from "@nurb/workbench/useOwned";
import { canDo } from "./canDoList";

type Permission = TurnStatus["permissions"][number];

// Mirrors AgentKind::label in src-tauri/src/agents.rs.
export const AGENT_LABEL: Record<string, string> = {
  claude: "Claude",
  codex: "ChatGPT",
  antigravity: "Antigravity",
  cursor: "Cursor",
  grok: "Grok",
  opencode: "OpenCode",
  own: "Your own model",
};

// The agents name these rows differently (Codex says "Reasoning effort"); the
// menu says one thing for one idea.
const SECTION_LABEL: Record<string, string> = {
  model: "Model",
  thought_level: "Thinking",
  fast: "Fast mode",
};

// Paths arrive from the Rust side with the operating system's separator, so on
// Windows a "/" split would leave the whole path as the attachment's name.
const basename = (path: string) => pathName(path);

// The button's own label: the selected names, not the model ids, since those
// are the agent's wire values and mean nothing to someone printing a bracket.
// Fast mode shows only when it is on, as the word "Fast", and first, because
// the button truncates its tail. "Off" there would read as the agent being off.
function summarize(config: ConfigRow[]): string {
  const fast = config.some((row) => row.category === "fast" && row.value === "on");
  const rest = config
    .filter((row) => row.category !== "fast")
    .map((row) => {
      const name = row.options.find((o) => o.value === row.value)?.name ?? row.value;
      // OpenCode prefixes every model with "Provider / Vendor / Model"; the compact
      // pill only has room for the model name itself.
      return row.category === "model" && name.includes(" / ") ? name.split(" / ").at(-1) ?? name : name;
    });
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

// The first conversation on this computer gets examples instead of an instruction: the
// hard part of a first part is believing it can be asked for in plain words.
const PRIMED_KEY = "nurb-composer-primed";
const FIRST_RUN_PLACEHOLDERS = [
  "a bracket for the 25 mm rail above my bench",
  "a knob to replace the one I snapped off",
  "a bin that fits the drawer, not the other way round",
  "a keychain tag with my dog's name on it",
  "a cookie cutter from my kid's drawing",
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

// Replies whose next steps the person already answered, by picking one or writing. They stay
// away when the part's tab is left and opened again.
const stepsGone = new Set<string>();

// How far up the transcript counts as reading rather than following.
const PINNED_SLACK_PX = 24;
// The viewer resnaps its grid on this, so a held key cannot make it stutter.
const GRIDFINITY_GAP_MS = 10_000;

/** A way back to how every part stood at one message. */
type GoBack = { label: string; onSelect: () => void };

/** What makes a message's number show: the pointer on it, the keyboard in it, a link that led to it, or a message being written that may name one. */
const NUMBER_SHOWS =
  "opacity-0 group-hover/turn:opacity-100 group-data-found/turn:opacity-100 group-has-[:focus-visible]/turn:opacity-100 group-data-numbers/chat:opacity-100";
/** Words somebody writes when they are about to name a message. */
const NAMES_MESSAGE = /\b(go(ing)? back|back to|revert|messages?)\b/i;

const GO_BACK_TITLE =
  "Puts every part and shared file back the way it was then. Nothing is lost: each comes back as a new version, so you can go forward again the same way.";

/** Which model wrote a reply, for someone who switches between them. */
function writtenBy(agent?: string | null, model?: string): string | undefined {
  if (!agent) return undefined;
  const name = agent === "own" ? "your own model" : AGENT_LABEL[agent] ?? agent;
  // "Default" is the service's own pick, which it doesn't name.
  return `Written by ${[name, model !== "Default" && model].filter(Boolean).join(", ")}`;
}

/** The name over the first of a run of replies. */
function Name({ by, children }: { by?: string; children?: ReactNode }) {
  return (
    <div className="mb-1.5 flex items-baseline gap-2">
      <span aria-hidden="true" title={by} className="text-label text-muted">{SPEAKER}</span>
      {children}
    </div>
  );
}

const FromLibrary = ({ className }: { className: string }) => <span className={clsx("text-[11px] leading-[14px]", className)}>From library chat</span>;

/** What a finished turn's notes fold into. The numbers say which messages are in there. */
function Steps({ count, numbers, open, by, named, fromLibrary, onToggle }: { count: number; numbers?: string; open: boolean; by?: string; named: boolean; fromLibrary: boolean; onToggle: () => void }) {
  return (
    <div>
      {named ? <Name by={by}>{fromLibrary ? <FromLibrary className="text-faint" /> : null}</Name> : null}
      <button
        type="button"
        aria-expanded={open}
        aria-label={numbers ? `${stepCount(count)}, ${numbers.includes("–") ? "messages" : "message"} ${numbers.replace("–", " to ")}` : stepCount(count)}
        onClick={onToggle}
        className="group/turn text-caption chrome -my-1 flex w-full items-center gap-1.5 rounded-[3px] py-1 text-left text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
      >
        <Icon name="chevron-down" className={clsx("size-2.5 shrink-0", !open && "-rotate-90")} />
        {stepCount(count)}
        {numbers && !open ? <span className={clsx("ml-auto text-muted tabular-nums group-focus-visible/turn:opacity-100", NUMBER_SHOWS)}>{numbers}</span> : null}
      </button>
    </div>
  );
}

/** One message. The person's sits in a tinted block set in from the left; a reply is plain
    text the width of the panel, and a note on the way to one is smaller and muted. */
// A right-click on a turn copies the whole of it, which a drag across a long
// reply with tables and lists in it does badly.
function Turn({ mine, note, by, named, n, since, text, goBack, fromLibrary, children }: { mine?: boolean; note?: boolean; by?: string; named?: boolean; n?: number; /** The first of the same words said more than once. */ since?: number; text?: string; goBack?: GoBack; fromLibrary?: boolean; children: ReactNode }) {
  const context = useContextMenu();
  const items: MenuItem[] = [
    ...(text ? [{ label: "Copy message", onSelect: () => void writeText(text) }] : []),
    ...(goBack ? [goBack] : []),
  ];
  if (by && items.length) items[0].section = by;
  const who = mine ? "You" : SPEAKER;
  const number = span([since, n]);
  return (
    <div
      data-message={n}
      className={clsx("group/turn relative outline-none", mine && "ml-8 rounded-content bg-raised px-3 py-2")}
      onContextMenu={(e) => {
        // A selection gets the webview's own Copy, which copies just that.
        if (onSelection(e.target)) return;
        context.open(e, items.length ? items : undefined);
      }}
    >
      {context.menu}
      <span className="sr-only">{[who, number && `message ${number}`, named && by].filter(Boolean).join(", ")}</span>
      {/* The number is how a person and an agent name one message, so every message keeps its own. It stands in the
          empty space over the message, or beside the name, so no text makes room for it. */}
      {n ? (
        <span
          className={clsx(
            "text-caption chrome absolute right-0 z-10 leading-[14px] whitespace-nowrap text-muted tabular-nums",
            mine ? "bottom-full mb-0.5" : named ? "top-0.5" : "-top-3.5",
            "pointer-events-none group-hover/turn:pointer-events-auto",
            NUMBER_SHOWS,
          )}
        >
          {goBack ? (
            <button
              type="button"
              aria-label={goBack.label}
              title={GO_BACK_TITLE}
              onClick={goBack.onSelect}
              className="relative rounded-[3px] underline-offset-2 before:absolute before:-inset-x-2 before:-inset-y-1 hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
            >
              <span className="hidden group-hover/turn:inline group-data-found/turn:inline group-has-[:focus-visible]/turn:inline">{goBack.label.replace(/message \d+$/, "")}</span>
              {number}
            </button>
          ) : (
            <span aria-hidden="true">{number}</span>
          )}
        </span>
      ) : null}
      {named && !mine ? <Name by={by}>{fromLibrary ? <FromLibrary className="text-faint" /> : null}</Name> : null}
      {mine && fromLibrary ? <FromLibrary className="block text-muted" /> : null}
      {mine ? children : (
        <div className={clsx(note ? "text-caption text-muted [&_strong]:font-medium [&_strong]:text-inherit" : "text-chat text-ink-soft")}>{children}</div>
      )}
    </div>
  );
}

/** One row of the project's own transcript. */
// A stored row that is a step of the work rather than something said: a tool call, or
// the build a save ran. The person is not a developer; the part on the stage is the
// result, and the working line says what is happening while it happens.
function isWork(message: Message): boolean {
  const payload = message.payload;
  // The card for a size stands at the end of the conversation, not where it was asked.
  if (payload?.type === "step" || payload?.type === "build" || payload?.type === "ask") return true;
  if (payload?.type === "tools") return !settledTools(payload);
  // A size first written down is already in the plan's table; only a change is news.
  return payload?.type === "measurement" && !changedSize(payload.measurement);
}

// What was sent with a turn: a photo as itself, anything else by name.
function Attached({ projectId, names, thumbnails, readings }: { projectId?: string; names: string[]; thumbnails?: (string | null)[]; readings?: Message["photo_readings"] }) {
  return (
    <span className="mt-1.5 flex flex-wrap items-start gap-1.5">
      {names.map((name, i) => {
        const thumbnail = thumbnails?.[i];
        const description = photoDescription(name, i, readings);
        if (projectId && /^scan-views-[0-9a-f]{32}\.jpg$/.test(name)) {
          return <ScanPhotos key={i} name={name} projectId={projectId} thumbnail={thumbnail} />;
        }
        return thumbnail ? (
          <img
            key={i}
            src={thumbnail}
            alt={description}
            title={description}
            className="size-20 rounded-[4px] border border-line object-cover"
          />
        ) : (
          <span key={i} className="text-caption rounded-[3px] bg-ground px-1.5 py-0.5 text-muted">
            {name}
          </span>
        );
      })}
    </span>
  );
}

export type ChatPart = { assembly?: boolean; id: string; name: string; title?: string | null; thumbnail?: string | null };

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
        <span className="text-caption text-muted">Part in this project</span>
      </div>
      <Button size="sm" onClick={onOpen}>
        Open part
      </Button>
    </div>
  );
}

// A spot or a feature clicked on the part, attached to a message rather than written into it.
function SpotChip({ sentence, onRemove }: { sentence: string; onRemove?: () => void }) {
  const feature = featureChip(sentence);
  const unit = useUnit();
  // The agent reads the sentence in mm, and the person the chip in their own unit.
  const own = (text: string) => (unit ? text.replace(/-?\d+(\.\d+)?/g, (n) => inches(Number(n))).replace(/\bmm\b/g, "in") : text);
  return (
    <span
      title={sentence}
      className="inline-flex h-6 max-w-full items-center gap-1.5 self-start rounded-[4px] bg-accent-wash pr-1.5 pl-1.5 text-[12px] leading-4 whitespace-nowrap text-accent-ink"
    >
      <Icon name="pointer" className="size-3.5" />
      <span className="shrink-0 font-medium">{feature?.name ?? "Spot"}</span>
      <span className="min-w-0 truncate tabular-nums opacity-75">{feature ? (/\d mm/.test(feature.detail) ? own(feature.detail) : feature.detail) : own(`${spotPlace(sentence)} mm`)}</span>
      {onRemove && (
        <button
          type="button"
          className="ml-0.5 grid size-4 place-items-center rounded-[3px] opacity-60 hover:opacity-100"
          aria-label={feature ? `Remove ${feature.name.toLowerCase()}` : "Remove spot"}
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
  entry: TurnMessage;
  label: string;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const { spots, rest } = splitSpots(entry.text);
  const extras = [
    spots.length ? `${spots.length} ${spots.length === 1 ? "spot" : "spots"}` : "",
    entry.files.length ? `${entry.files.length} ${entry.files.length === 1 ? "file" : "files"}` : "",
  ].filter(Boolean);
  return (
    <li className="flex items-start gap-2">
      <span className="text-caption w-[46px] shrink-0 pt-px text-faint">{label}</span>
      <button
        type="button"
        title="edit before it sends"
        className="text-chat line-clamp-2 min-w-0 flex-1 text-left text-muted hover:text-ink"
        onClick={onEdit}
      >
        {rest || extras.join(", ")}
        {rest && extras.length > 0 && <span className="text-faint"> · {extras.join(", ")}</span>}
      </button>
      <button
        type="button"
        className="grid size-4 shrink-0 place-items-center pt-0.5 text-faint hover:text-ink"
        aria-label="Remove queued message"
        onClick={onRemove}
      >
        <Icon name="xmark" className="size-2.5" />
      </button>
    </li>
  );
}

/** "Go back to 4" and "message 4" lead to that message. "Back to 4 mm" is a size. */
const withLinks = (text: string) =>
  text.split(/(\b(?:messages?|back to(?: before)?) \d+(?=\s*(?:$|[.,;!?)](?!\d))))/i).map((words, i) =>
    i % 2 ? <MessageLink key={i} number={Number(/\d+$/.exec(words)![0])}>{words}</MessageLink> : words);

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
      {rest && <p className="text-chat whitespace-pre-wrap break-words text-ink">{withLinks(rest)}</p>}
    </>
  );
}

const hasCard = ({ payload }: Message) => payload?.type === "spec" || payload?.type === "measurement" || payload?.type === "designs" || payload?.type === "code_change" || payload?.type === "followed" || payload?.type === "system_made" || (payload?.type === "found" ? settledFound(payload) : isListed(payload)) || settledTools(payload);

function Stored({ projectId, message, silent, note, tight, named, n, since, goBack, onChoose, onSetup }: { projectId: string; message: Message; /** Only its card: the words are folded away, or on the page already. */ silent: boolean; note: boolean; tight: boolean; named: boolean; n?: number; since?: number; goBack?: GoBack; onChoose?: (design: DesignOption) => void; onSetup: () => void }) {
  const payload = message.payload;
  const says = !silent && payload?.type !== "tools" && !isListed(payload) && Boolean(message.content || message.files?.length);
  if (!says && !hasCard(message)) return null;
  return (
    <div className={clsx("flex flex-col gap-4", tight && says && "-mt-1")}>
      {says ? (
        <Turn mine={message.role === "user"} note={note} by={writtenBy(message.role === "user" ? null : message.agent, message.model)} named={named} n={n} since={since} text={message.content ?? undefined} goBack={goBack} fromLibrary={Boolean(message.from_library)}>
          {message.role === "user" ? (
            <>
              {message.content && <Said text={message.content} />}
              {message.files?.length ? (
                <Attached projectId={projectId} names={message.files} thumbnails={message.thumbnails} readings={message.photo_readings} />
              ) : null}
            </>
          ) : (
            <AssistantMarkdown content={message.content ?? ""} />
          )}
        </Turn>
      ) : null}
      {payload?.type === "spec" && (
        <SpecCard spec={payload.spec} model={payload.model} effort={payload.effort} />
      )}
      {payload?.type === "followed" && <Followed message={message} />}
      {payload?.type === "system_made" && <SystemMade message={message} />}
      {payload?.type === "code_change" && <CodeChange message={message} />}
      {payload?.type === "measurement" && <MeasurementCard measurement={payload.measurement} />}
      {payload?.type === "designs" && <DesignsCard designs={payload.designs} onChoose={onChoose} />}
      {payload?.type === "sizes" && <SizesCard partId={payload.part_id} />}
      {payload?.type === "saved_size" && <SavedSizeCard partId={payload.part_id} name={payload.name} values={payload.values} size={payload.size_mm} />}
      {settledFound(payload) && <SettledFound ask={payload} />}
      {payload?.type === "tools" && <SettledTools ask={payload} onSetup={onSetup} />}
    </div>
  );
}

const bySequence = (a: Message, b: Message) => (a.sequence_number ?? 0) - (b.sequence_number ?? 0);
/** A finished block has its row's id before the row is here, so nothing about it changes when it lands. */
const liveId = (item: Item, index: number) => (item.kind === "agent" && item.row) || `live-${index}`;

/** What a system of one's own can be, for somebody who never heard of it: pieces that stack, that hold on to a thing they have, that lock side by side. */
const OWN_SYSTEMS = ["Boxes that stack, for my workshop", "My own hooks for a panel I have", "Tiles for my desk that lock together"];

function Chat({
  projectId,
  path,
  subject,
  wholeProject,
  makesFor,
  standsOn,
  messages,
  chatId,
  runner,
  elsewhere,
  defaultAgent,
  agents,
  hidden,
  seed,
  say,
  onSaid,
  answerSize,
  sizeOnStage = null,
  onSeed,
  feature,
  onFeatureDone,
  onAgent,
  onPrinters,
  onSignIn,
  offer = null,
  parts,
  onStage,
  onOpenPart,
  newPart,
  library = false,
  ideas,
  onSend,
  onFiles,
  onStart,
  fromLibrary = false,
  choosing = false,
  begins = false,
  held = null,
  onHold,
  back = null,
  onBack,
  onClose,
}: {
  projectId: string;
  path: string;
  // What the copy calls this conversation: the part, or the folder when the
  // conversation is about every part in it.
  subject: string;
  // In a project the agent also gets the part currently on screen.
  wholeProject: boolean;
  /** Somebody else's system that the parts here are made for. */
  makesFor?: string;
  /** The name of the system that this new one stands on. */
  standsOn?: string;
  // Only the messages belonging to this chat.
  messages: Message[];
  chatId: string | null;
  // The project's one turn, whichever of its chats it is in. The stage reads the same one.
  runner: Runner | null;
  // What that turn is about when it is in another chat, and the way there.
  elsewhere?: { where: string; open: string; onOpen: () => void } | null;
  // Who answers a project with no conversation yet. One that has spoken keeps the
  // agent that ran it.
  defaultAgent: string;
  // Everything the app can host, for the header's switcher.
  agents: { id: string; label: string; loggedIn: boolean | null; warning?: string | null }[];
  hidden: boolean;
  // Text waiting for the composer, from a viewer nudge. Prefilled when the column
  // is visible, never sent; onSeed reports it landed so the owner clears it.
  seed?: string | null;
  /** A sentence the person has already sent, by pressing Enter on a size over the part. */
  say?: { id: number; text: string } | null;
  onSaid?: () => void;
  /** Where the stage finds the way to answer a size, because this chat is who sends it. */
  answerSize?: RefObject<AnswerSize | null>;
  /** The size that is asked for on the stage right now, so its card isn't here as well. */
  sizeOnStage?: string | null;
  onSeed?: () => void;
  /** The feature picked on the part, as a sentence. It goes with the next message, and another pick replaces it. */
  feature?: string | null;
  /** That message went, or the person took the feature off. */
  onFeatureDone?: () => void;
  // Picking an agent before anything is said makes it the new default.
  onAgent: (id: string) => void;
  /** Opens the printers in Settings. */
  onPrinters: () => void;
  onSignIn: (agent: string) => Promise<boolean>;
  /** Another app that could keep the parts they just told of, by its name. */
  offer?: string | null;
  // The project's parts, so a card for another part can show its name and picture.
  parts?: ChatPart[];
  // The part on screen, which needs no card: a one-part project talks in its project column.
  onStage?: string | null;
  onOpenPart?: (name: string) => void;
  // The person asked for a new part in this project: the next send starts its row.
  newPart?: boolean;
  library?: boolean;
  // What the library's chat says first, which follows the tools somebody has.
  ideas?: LibraryIdeas;
  // A message goes out.
  onSend?: () => void;
  // Files were dropped on the library, whose column can be put away.
  onFiles?: () => void;
  // A message with files starts a design, because the library's conversation belongs to none that could keep them.
  onStart?: (message: TurnMessage) => Promise<void>;
  // The library's agent is making this part right now, so its turn shows here.
  fromLibrary?: boolean;
  /** There is something to pick on the stage, and saying something else is fine too. */
  choosing?: boolean;
  /** This chat starts a system of their own, until something is said in it. */
  begins?: boolean;
  /** A message that waits for an answer first. */
  held?: HeldView | null;
  /** Asks before a message goes to the agent. True when it waits for that. */
  onHold?: (message: TurnMessage, saw: boolean) => Promise<TurnMessage | null>;
  /** A message that comes back into the box, with its files. */
  back?: TurnMessage | null;
  onBack?: () => void;
  // The library's column can be put away; a part's conversation is always there.
  onClose?: () => void;
}) {
  const own = (runner?.status.chatId ?? null) === chatId ? runner : null;
  const libraryTurn = useTurn(fromLibrary ? LIBRARY : null);
  const beside = libraryTurn && isWorking(libraryTurn.status.phase) ? libraryTurn : null;
  const turn = beside ?? own;
  // Whose turn Stop and the questions on screen are about.
  const running = beside ? LIBRARY : projectId;
  const waiting = !!runner && !own && isWorking(runner.status.phase);
  const status = turn?.status;
  // A part that was started in the library goes on with the agent that made it.
  const agent = status?.agent ?? messages.find((m) => m.from_library && m.agent)?.agent ?? defaultAgent;
  const phase = status?.phase ?? "idle";
  const restoring = phase === "restoring";
  const busy = isWorking(phase);
  const permissions = status?.permissions ?? [];
  const queued = runner?.status.queue.filter((message) => (message.chatId ?? null) === chatId) ?? [];
  // The model by its own name, for what is about it: picking it, starting it, signing in, and what
  // it asks leave to do. In a sentence, "Starting Your own model" reads badly; "your model" does not.
  const label = AGENT_LABEL[agent] ?? agent;
  const named = agent === "own" ? "your model" : label;
  // Known signed out, not merely unknown: an unknown status stays quiet.
  // Not installed counts too: signing in installs it first.
  const agentStatus = agents.find((option) => option.id === agent);
  const signedOut = agentStatus ? agentStatus.loggedIn === false : agents.length > 0 && agent !== "own";
  const isClaude = agent === "claude";
  const isOwn = agent === "own";
  const isOpencode = agent === "opencode";
  const [copiedLogin, setCopiedLogin] = useState(false);
  // Something went wrong in this window rather than in the turn: a photo that would
  // not save, a sign-in that failed. The next send clears it.
  const [note, setNote] = useState<string | null>(null);
  // Switching agents cannot move a conversation across two different session
  // stores, so an agent that needs signing in says so here, with a button. Claude's
  // own sign-in happens in a terminal, so its words are a note.
  const trouble = status?.trouble ?? null;
  const signInNeeded = Boolean(trouble?.includes("auth_required") || trouble?.includes("claude_missing"));
  const refusedModel = trouble ? modelRefused(trouble) : null;
  const troubleNote = !trouble || signInNeeded || refusedModel !== null ? null : (isClaude && claudeNote(trouble)) || trouble;
  // The library's turn on this part broke off, and this is where the person is looking.
  const libraryTrouble = libraryTurn?.status.phase === "idle" ? libraryTurn.status.trouble : null;
  useEffect(() => {
    if (libraryTrouble) setNote(modelRefused(libraryTrouble) !== null ? "The chosen model doesn’t work with your account. Choose another one above the chat." : claudeNote(libraryTrouble) || libraryTrouble);
  }, [libraryTrouble]);
  const opening = useRef<string | null>(null);
  const draftKey = chatId ?? `standalone-${projectId}`;
  const [signingIn, setSigningIn] = useState(false);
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
  const attachmentDraftRef = useRef<AttachmentDraft | null>(null);
  if (!attachmentDraftRef.current) {
    attachmentDraftRef.current = new AttachmentDraft(setAttachments);
  }
  const attachmentDraft = attachmentDraftRef.current;
  // A photo in the draft shows as a picture. One request per path, kept.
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
  // The request as it is typed, read only before the first message, for the tested pieces it could use.
  const [draft, setDraft] = useState("");
  const [piecesClosed, setPiecesClosed] = useState(false);
  const [showCanDo, setShowCanDo] = useState(false);
  const gridfinityAt = useRef(0);
  // The project's transcript in the order it was written, then whatever this
  // turn has produced that has not reached the store yet.
  const ordered = [...messages].sort(bySequence);
  const items = useMemo(
    () => (beside ? librarySide(beside, messages) : pruneLanded(own?.items ?? [], messages)),
    [beside, own?.items, messages],
  );
  // The message being answered, until its row is in the transcript.
  const asked = own?.status.current;
  // On its way to the agent, which may take a moment before it says so.
  const [leaving, setLeaving] = useState<TurnMessage | null>(null);
  const current = asked && (asked.chatId ?? null) === chatId && !messages.some((m) => m.id === asked.id) ? asked : held?.message ?? (leaving && asked?.id !== leaving.id && !messages.some((m) => m.id === leaving.id) ? leaving : null);
  const said = messages.length > 0 || items.length > 0 || current !== null;
  // Which of the agent's messages are notes on the way to its reply. The same order the page has.
  const [told, turnNow] = useMemo(() => {
    const entries: Entry[] = [...messages].sort(bySequence).map(entryOf);
    items.forEach((item, index) => {
      const id = liveId(item, index);
      if (item.kind === "agent") entries.push({ id, by: "agent", text: item.text });
      else if (item.kind === "step") entries.push({ id, by: "work", text: "" });
      else if (item.kind === "note") entries.push({ id, by: "app", text: item.text });
    });
    if (current) entries.push({ id: current.id, by: "person", text: current.text });
    const start = [...entries].reverse().find((entry) => entry.by === "person") ?? entries[0];
    return [tell(entries, busy), start?.id] as const;
  }, [messages, items, current, busy]);
  // The turns whose notes the person opened, by the message that started them.
  const [opened, setOpened] = useState<ReadonlySet<string>>(new Set());
  const toggle = (turn: string) => setOpened((was) => {
    const now = new Set(was);
    if (!now.delete(turn)) now.add(turn);
    return now;
  });
  // A turn that ends under someone reading further up leaves its notes where they are.
  const wasBusy = useRef(busy);
  useLayoutEffect(() => {
    if (wasBusy.current && !busy && !pinnedRef.current && turnNow) setOpened((was) => new Set([...was, turnNow]));
    wasBusy.current = busy;
  }, [busy, turnNow]);
  const pieces = library || said || piecesClosed || makesFor ? [] : piecesFor(canDo, draft);
  // When the agent last said anything, so a long silent think shows its length.
  // The clock only ticks while a turn runs.
  const quietSince = Math.max(turn?.heard ?? 0, status?.since ?? 0);
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => {
    if (!busy) return;
    setClock(Date.now());
    const timer = setInterval(() => setClock(Date.now()), 5_000);
    return () => clearInterval(timer);
  }, [busy]);
  // The model and effort this conversation runs on. Empty before the agent has
  // ever reported its lists, which is only ever the first chat on this computer.
  const session = own?.status.session ?? null;
  // What to do next, once the reply is in: until the person writes something or picks one.
  const steps = useNextSteps();
  // A part's chat has the library's ideas, for the tools they have. What is printing is the library's to answer.
  const [owned] = useOwned();
  const tries = begins ? OWN_SYSTEMS : ideas?.tries ?? (owned === undefined ? [] : libraryIdeas({ have: knownOf(owned), saved: true, printers: 0, connected: false }).tries);
  const [, redraw] = useState(0);
  const lastSaid = [...ordered].reverse().find((m) => m.content && m.role !== "event") ?? null;
  const offering =
    !library && !busy && !restoring && !waiting && !trouble && !current && !items.some((item) => item.kind === "agent") && queued.length === 0 &&
    empty && spots.length === 0 && attachments.length === 0 &&
    // A part that was imported or started from a finished one has no reply yet, and the same steps.
    (lastSaid ? lastSaid.role === "assistant" && !stepsGone.has(lastSaid.id) : !newPart) && !askedTools(messages) && !askedFound(messages) && !messages.some((m) => m.payload?.type === "ask" && m.payload.ask.state === "open");
  const stepIds = offering ? steps.map((step) => step.id).join() : "";
  const dropSteps = () => {
    if (lastSaid?.role !== "assistant" || stepsGone.has(lastSaid.id)) return;
    stepsGone.add(lastSaid.id);
    redraw((n) => n + 1);
  };
  // Every number shows while the person writes a message that may name one.
  const [naming, setNaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // Kept as it is written. A page the system ends never gets to say goodbye.
  const keepDraft = () =>
    stashDraft(draftKey, {
      text: joinSpots(spotsRef.current, inputRef.current?.value ?? ""),
      files: attachmentDraft.current,
    });
  // The composer grows with its text, two lines at rest and twelve at most,
  // then scrolls. Called after every programmatic write too, because only
  // typing fires onInput.
  const grow = () => {
    const box = inputRef.current;
    if (!box) return;
    box.style.height = "auto";
    box.style.height = `${box.scrollHeight}px`;
    setEmpty(box.value.trim().length === 0);
    setNaming(NAMES_MESSAGE.test(box.value));
    if (!said) setDraft(box.value);
    keepDraft();
  };
  // Into the composer, at the end, the way the person would have typed it.
  const putInComposer = (text: string) => {
    const box = inputRef.current;
    if (!box) return;
    box.value = text;
    grow();
    box.focus();
    box.setSelectionRange(text.length, text.length);
  };
  const dictation = useDictation(inputRef, grow, setNote);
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
  useEffect(() => {
    // The scroller is ChatPanel's own column; the ref rides the transcript it
    // wraps, since the panel shell keeps that element to itself.
    const pane = scrollRef.current?.parentElement;
    if (!pane) return;
    let was = pane.scrollTop;
    const onScroll = () => {
      const atEnd = pane.scrollHeight - pane.scrollTop - pane.clientHeight <= PINNED_SLACK_PX;
      // Only going up leaves the end. Words that arrive while the last scroll is still
      // being reported put the end further down without anybody having moved.
      const up = pane.scrollTop < was;
      was = pane.scrollTop;
      if (!atEnd && !up) return;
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
  }, [messages, items, permissions, busy, hidden, stepIds]);

  // The sizes the agent is waiting for. One answered on a phone closes here too, because
  // the answer is written into the same row.
  const sizes = useMemo(() => askedSizes(messages), [messages]);
  const foundAsked = useMemo(() => askedFound(messages), [messages]);
  const toolsAsked = useMemo(() => askedTools(messages), [messages]);
  const [settingUp, setSettingUp] = useState(false);
  const offered = useMemo(() => (parts ?? []).filter((p) => p.name !== onStage), [parts, onStage]);
  // The same answer keeps its id until it is in, so a repeat is not a second one.
  const answerIds = useRef(new Map<string, string>());
  const answerCard = async (ask: { id: string }, size: SizeAnswer | ToolsAnswer | FoundAnswer) => {
    const id = answerIds.current.get(ask.id) ?? crypto.randomUUID().replace(/-/g, "");
    answerIds.current.set(ask.id, id);
    if ("printer" in size && size.printer) await addFirstPrinter(size.printer);
    const message = { id, text: "", files: [], agent, chatId, wholeProject, onStage: onStage ?? null };
    await invoke("turn_size", { projectId, ask: ask.id, size, message });
  };

  useEffect(() => {
    if (!answerSize) return;
    answerSize.current = answerCard;
    return () => { answerSize.current = null; };
  });

  // Everything the agent has put on screen, counted so a reply that is still
  // streaming moves the number. The user's own lines are not news to the user.
  const replyMark =
    messages.filter((m) => m.role !== "user").length +
    items.reduce(
      (n, item) => n + (item.kind === "agent" ? item.text.length : 1),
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

  useEffect(() => {
    const box = inputRef.current;
    returnToComposer(unstashDraft(draftKey));
    return () => {
      stashDraft(draftKey, {
        text: joinSpots(spotsRef.current, box?.value ?? ""),
        files: attachmentDraft.current,
      });
      // A development remount can reuse the same textarea. Restore the draft once.
      if (box) box.value = "";
    };
  }, [draftKey, attachmentDraft, addSpots]);
  // After the restore above, which reads what this writes.
  useEffect(keepDraft, [spots, attachments]);

  // Unsent messages become a draft again. One that was starting a new part still is,
  // and one that lands after this column has gone waits with its project's draft.
  const takeBack = (back: TurnMessage[]) => {
    if (back.length === 0) return;
    if (back.some((message) => message.id === opening.current)) {
      opening.current = null;
    }
    const draft = foldDrafts(back);
    if (inputRef.current) returnToComposer(draft);
    else stashDraft(draftKey, foldDrafts([draft, unstashDraft(draftKey)]));
  };

  const holds = useRef(onHold);
  holds.current = onHold;
  useEffect(() => {
    if (!back || hidden) return;
    takeBack([back]);
    onBack?.();
  }, [back, hidden]);

  // A stopped or failed turn is the person's move: what it left unsent comes back
  // to the composer, in order, ahead of anything typed since.
  const unsent = Boolean(own?.status.paused) && own?.status.phase === "idle" && !hidden;
  useEffect(() => {
    if (!unsent) return;
    invoke<TurnMessage[]>("turn_reclaim", { projectId, chatId })
      .then(takeBack)
      .catch(() => {});
  }, [unsent, projectId, chatId]);

  useEffect(() => {
    // Dev-only test hook: the Rust side forwards loopback-socket text here so
    // UI automation can fill the composer without stealing keyboard focus.
    if (!import.meta.env.DEV || hidden) return;
    const unlisten = listen<string>("test-type", (event) => {
      if (inputRef.current) inputRef.current.value = event.payload;
      grow();
    });
    return () => {
      unlisten.then((stop) => stop()).catch(() => {});
    };
  }, [hidden]);

  useEffect(() => {
    // Same hook, submit half.
    if (!import.meta.env.DEV || hidden) return;
    const unlisten = listen("test-send", () => {
      submitForm(inputRef.current?.form);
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
    if (spotPlace(seed) || featureChip(seed)) {
      addSpots([seed]);
      box?.focus();
    } else if (box) {
      // Idempotent: StrictMode double-runs mount effects, and the clearing of
      // the seed above only lands after this commit.
      // A draft that was kept has lost the space at its end.
      const had = box.value.trim(), says = seed.trim();
      if (had === says) box.value = seed;
      else if (!had.endsWith(`\n${says}`)) box.value = had ? `${box.value}\n${seed}` : seed;
      grow();
      box.focus();
    }
    onSeed?.();
  }, [hidden, seed, onSeed, addSpots]);

  const onFilesRef = useRef(onFiles);
  onFilesRef.current = onFiles;
  useEffect(() => {
    // OS file drags arrive as Tauri window events with paths, not HTML5 drops.
    if (hidden) return;
    const unlisten = getCurrentWebview().onDragDropEvent((event) => {
      if (event.payload.type === "enter") setDropping(true);
      if (event.payload.type === "leave") setDropping(false);
      if (event.payload.type === "drop") {
        setDropping(false);
        const paths = event.payload.paths;
        attachmentDraft.add(paths);
        onFilesRef.current?.();
      }
    });
    return () => {
      unlisten.then((stop) => stop()).catch(() => {});
    };
  }, [hidden, attachmentDraft]);

  const activePicker = useModelPicker(turn ? agent : null, path, session);
  const config = activePicker.rows;
  const modelRow = config.find((row) => row.category === "model");
  const modelName = modelRow?.options.find((option) => option.value === modelRow.value)?.name;

  useEffect(() => {
    const unlisten = listen("agent-config", () => activePicker.load());
    return () => {
      unlisten.then((stop) => stop()).catch(() => {});
    };
  }, [activePicker.load]);

  // Back into the composer to be changed, ahead of anything typed since.
  const editQueued = async (id: string) => {
    const back = await invoke<TurnMessage | null>("turn_unqueue", { projectId, id });
    if (!back) return;
    takeBack([back]);
    inputRef.current?.focus();
  };

  // One send at a time leaves this window, so a message typed while a pasted photo
  // is still saving cannot overtake the one the photo belongs to.
  const sending = useRef(Promise.resolve());
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const box = inputRef.current;
    const said = joinSpots(spots, box?.value.trim() ?? "");
    // A photo alone is a legitimate message ("model this"), so attachments count. A picked
    // feature is only what the words are about.
    if (!said && !attachmentDraft.hasContent) return;
    onSend?.();
    const text = feature ? joinSpots([feature], said) : said;
    if (feature) onFeatureDone?.();
    dictation.drop();
    setSpots([]);
    setNote(null);
    if (box) {
      box.value = "";
      grow();
    }
    send(text, attachmentDraft.take());
  };

  const send = (text: string, files: Promise<string[]>) => {
    const message = {
      id: crypto.randomUUID().replace(/-/g, ""),
      text,
      agent,
      wholeProject,
      onStage: onStage ?? null,
    };
    // Only a send that starts a turn makes a sound; a queued one is not the turn yet.
    if (!busy) cue("press");
    if (!library && !primed) {
      try {
        localStorage.setItem(PRIMED_KEY, "1");
      } catch {
        // The examples stay for another session; nothing else depends on this.
      }
      setPrimed(true);
    }
    const saw = !!held?.card;
    sending.current = sending.current.then(async () => {
      const taken = await files;
      // A photo that failed to save leaves nothing to send.
      if (!text && taken.length === 0) return;
      const starts = Boolean(newPart) && !opening.current;
      if (starts) opening.current = message.id;
      let outgoing: TurnMessage = { ...message, files: taken, chatId, newPart: starts };
      try {
        // One that was typed while another still waited goes by how it stands now.
        if (holds.current && !busy && !(onStart && taken.length > 0)) {
          setLeaving(outgoing);
          const next = await holds.current(outgoing, saw);
          if (!next) return;
          setLeaving((outgoing = next));
        }
        if (onStart && taken.length > 0) await onStart(outgoing);
        else await invoke("turn_send", { projectId, message: outgoing });
      } catch (e) {
        takeBack([outgoing]);
        setNote(String(e));
      } finally {
        setLeaving(null);
      }
    });
  };

  // Sent once, however often this renders. With nobody signed in it waits in the box, under the way to connect one.
  const lastSay = useRef(0);
  const [sizeWaits, setSizeWaits] = useState(false);
  useEffect(() => {
    if (hidden || !say || lastSay.current === say.id) return;
    lastSay.current = say.id;
    onSaid?.();
    if (!signedOut) return void send(say.text, Promise.resolve([]));
    setSizeWaits(true);
    const box = inputRef.current;
    if (!box) return;
    box.value = restoreDraftText(say.text, box.value);
    grow();
    box.focus();
  });

  const attach = async () => {
    try {
      const picked = await openFileDialog({ multiple: true, title: "Attach files" });
      if (!picked) return;
      const paths = Array.isArray(picked) ? picked : [picked];
      attachmentDraft.add(paths);
    } catch (e) {
      setNote(e instanceof Error ? e.message : String(e));
    }
  };

  // A photo in place of a size is an ordinary message, with its first words written.
  const photoOfSize = async (ask: AskedSize) => {
    try {
      const picked = await openFileDialog({ multiple: true, title: "Choose a photo", filters: [{ name: "Photos", extensions: ["jpg", "jpeg", "png", "heic", "webp"] }] });
      if (!picked) return;
      attachmentDraft.add(Array.isArray(picked) ? picked : [picked]);
      const box = inputRef.current;
      if (!box) return;
      box.value = restoreDraftText(`I can't measure the ${words(ask.name).toLowerCase()}. Here is a photo.`, box.value);
      grow();
      box.focus();
    } catch (e) {
      setNote(e instanceof Error ? e.message : String(e));
    }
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
      .catch((e) => setNote(String(e)));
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
    dropSteps();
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
    // 229 is a key that an input method takes, like the Enter that picks Japanese characters.
    if (event.key === "Enter" && !event.shiftKey && event.keyCode !== 229) {
      event.preventDefault();
      submitForm(event.currentTarget.form);
    }
  };

  const cancel = () => void invoke("turn_stop", { projectId: running }).catch(() => {});

  // A different agent cannot read this one's conversation, so either way it is new.
  const startFresh = (next: string | null) =>
    invoke("turn_fresh", { projectId, agent: next, chatId }).catch((e) => setNote(String(e)));

  // One menu: which agent, then that agent's own settings (its model, and how
  // hard it thinks). Picking an agent only turns the menu to it, because the
  // real switch starts a fresh conversation; it lands when the menu closes.
  const [focus, setFocus] = useState<string | null>(null);
  const preview = useModelPicker(focus, path, null, true);
  const looking = focus ?? agent;
  const lookingLabel = AGENT_LABEL[looking] ?? looking;
  const { rows: shownRows, pick: pickFor, error } = focus ? preview : activePicker;
  // When an agent exposes a long model catalog (such as OpenCode with many
  // providers), keep Thinking above Models so it isn't buried at the bottom.
  const orderedRows = shownRows.some((row) => row.category === "model" && row.options.length > 12)
    ? [...shownRows.filter((row) => row.category !== "model"), ...shownRows.filter((row) => row.category === "model")]
    : shownRows;
  const pickerItems: MenuItem[] = [
    // Starting over belongs beside the agent, because switching agents starts a
    // fresh conversation too.
    ...(said
      ? [
          {
            section: "Conversation",
            label: "New conversation",
            disabled: busy || restoring,
            onSelect: () => {
              setSpots([]);
              for (const file of attachmentDraft.current) attachmentDraft.remove(file);
              if (inputRef.current) inputRef.current.value = "";
              grow();
              void startFresh(null);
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
              <span className="rounded-[2px] border border-line px-1 py-px text-caption font-medium text-faint">
                {option.id === "own" ? "Set up" : "Sign in"}
              </span>
            ) : undefined,
          onSelect: () => {
            if (option.id === agent) activePicker.load(true);
            setFocus(option.id === agent ? null : option.id);
          },
        }))
      : []),
    ...orderedRows.flatMap((row) => {
      // Your own model lists every model its runner knows; the setup dialog is where it changes.
      // For a long model catalog, float the active model to the top so it is visible immediately.
      const options =
        looking === "own" && row.category === "model"
          ? row.options.filter((option) => option.value === row.value)
          : row.category === "model" && row.options.length > 12
            ? [
                ...row.options.filter((option) => option.value === row.value),
                ...row.options.filter((option) => option.value !== row.value),
              ]
            : row.options;
      return [
        ...options.map((option) => {
          // A word fits beside the name; Codex's sentences go on hover.
          const short = option.description && option.description.length <= 16;
          return {
            section: SECTION_LABEL[row.category] ?? row.name,
            label: option.name,
            checked: option.value === row.value,
            keepOpen: true,
            trailing: short ? (
              <span className="text-caption text-faint">{option.description}</span>
            ) : undefined,
            title: short ? undefined : option.description,
            onSelect: () => pickFor(row.category, option.value),
          };
        }),
        ...(looking === "own" && row.category === "model"
          ? [{ section: SECTION_LABEL.model, label: "Change model…", onSelect: () => void onSignIn("own").catch(() => {}) }]
          : []),
      ];
    }),
    ...(!shownRows.length && !error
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
    ...(!shownRows.length && error
      ? [
          {
            section: "Model",
            label: error,
            disabled: true,
            onSelect: () => {},
          },
          {
            label: "Try again",
            keepOpen: true,
            onSelect: () => (focus ? preview : activePicker).load(true),
          },
        ]
      : []),
  ];
  // The menu closing is the commit: the agent it was turned to takes over.
  const menuClosed = () => {
    if (focus && focus !== agent) {
      if (!said) onAgent(focus);
      void startFresh(focus);
    }
    setFocus(null);
  };
  const footer =
    focus && focus !== agent
      ? said
        ? `${lookingLabel} starts a fresh conversation`
        : `Switches to ${lookingLabel} when this closes`
      : shownRows.length > 0 && looking !== "own" && looking !== "opencode"
        ? "Bigger models use up your plan"
        : undefined;

  const signIn = async () => {
    const answered = status?.retry;
    setSigningIn(true);
    setNote(null);
    try {
      if (!(await onSignIn(agent))) return;
      await invoke("turn_signed_in", { projectId });
      // A message already in the transcript is answered now. One that never went
      // out is back in the composer, and sending it is the person's call.
      if (signInNeeded && !answered && !empty) setNote("Signed in. Send your message again.");
    } catch (e) {
      setNote(String(e));
    } finally {
      setSigningIn(false);
    }
  };

  // The refused message is in the transcript already, so choosing a model also asks it again.
  const useModel = async (value: string) => {
    if (await activePicker.pick("model", value)) await invoke("turn_signed_in", { projectId }).catch((e) => setNote(String(e)));
    else setNote("The model couldn’t be changed. Try again.");
  };

  // The permission event carries no tool kind, so only pattern matches
  // translate; anything else reads as "use: <title>". The Rust fallback title
  // is already a full sentence.
  const askedFor = (title: string) => {
    if (title.startsWith(`${label} `)) return title;
    const asked = describe(title, undefined, 1);
    return asked === title ? `${label} wants to use: ${title}` : `${label} wants to ${asked}`;
  };

  // First run, an idle composer, nothing said or typed: the examples have the floor. A part
  // made from the library chat already has its story, and examples of other parts read as noise.
  const priming = !library && !wholeProject && !begins && !primed && !said && !busy && !restoring && empty;

  const answerPermission = (permission: Permission, option: string) => {
    invoke("turn_answer", { projectId: running, request: permission.id, option }).catch(() => {});
  };

  // Turn numbers run across the stored transcript and whatever this turn has
  // produced that has not reached the store yet. A stored message carries the
  // engine's number, the one an agent can look up when the person quotes it.
  let counted = 0;
  // The library chat has nothing to go back to, so its messages carry no numbers.
  const nextTurn = () => (library ? undefined : ++counted);
  const numbers = new Map<string, number>();

  // Several messages from one speaker read as one reply, named once.
  let speaker = "";
  // Whether the entry before was a changed size, which this one then shares a border with.
  let afterChange = false;
  const startsRun = (who: string, fromLibrary = false) => {
    const before = speaker;
    speaker = `${who} ${fromLibrary}`;
    return speaker !== before;
  };

  // Going back while a turn runs would race the agent's own edits, so it waits.
  const goBackTo = (message: Message): GoBack | undefined => {
    if (busy || !message.number || (message.role !== "user" && message.role !== "assistant")) return undefined;
    return {
      label: message.role === "user" ? `Go back to before message ${message.number}` : `Go back to message ${message.number}`,
      onSelect: () => {
        setNote(null);
        restoreToMessage(projectId, message.id).catch((e) => setNote(e instanceof Error ? e.message : String(e)));
      },
    };
  };

  // Two designs stay choosable until the person says anything after them.
  const settled = settledDesigns(ordered);
  let openChoice: string | null = null;
  for (const message of ordered) {
    if (message.payload?.type === "designs") openChoice = settled.has(message.id) ? openChoice : message.id;
    else if (message.role === "user") openChoice = null;
  }

  // The conversation in order: what was said, and the cards that carry meaning. The
  // tool calls in between are how it got there, and stay off the page.
  let flow: ({ kind: "stored"; message: Message } | { kind: "live"; item: Item; index: number })[] = [];
  const changed = changeLines(ordered);
  const newestChange = newestOf(ordered, changed);
  for (const message of ordered) if (!settled.has(message.id) && changed.get(message.id) !== null && (message.content || !isWork(message))) flow.push({ kind: "stored", message });
  items.forEach((item, index) => {
    if (item.kind === "step") return;
    // The prose between two thoughts moves into the transcript when it lands, which
    // would leave two Thinking rows touching. They read as one.
    const prior = flow[flow.length - 1];
    if (item.kind === "thought" && prior?.kind === "live" && prior.item.kind === "thought") {
      prior.item = { ...prior.item, text: prior.item.text + item.text };
      return;
    }
    flow.push({ kind: "live", item, index });
  });

  flow = sizesLast(flow, (entry) =>
    entry.kind === "live" ? (entry.item.kind === "agent" ? "agent" : null)
      : isListed(entry.message.payload) ? "sizes"
      : entry.message.role === "user" ? "person"
      : entry.message.role === "assistant" && entry.message.content ? "agent" : null);

  // Every message has its number, also one that is folded away or on the page once for two.
  const folds = new Map<string, { count: number; numbers: number[] }>();
  const sinceOf = new Map<string, number>();
  for (const entry of flow) {
    const id = entry.kind === "stored" ? entry.message.id : liveId(entry.item, entry.index);
    const n = entry.kind === "stored" ? entry.message.number ?? undefined : entry.item.kind === "agent" ? nextTurn() : undefined;
    if (n) numbers.set(id, (counted = n));
    const shown = told.repeats.get(id) ?? id;
    if (n && !sinceOf.has(shown)) sinceOf.set(shown, n);
    const of = told.notes.get(shown);
    if (!of) continue;
    const fold = folds.get(of) ?? { count: 0, numbers: [] };
    if (shown === id) fold.count += 1;
    if (n) fold.numbers.push(n);
    folds.set(of, fold);
  }
  // Where words like "message 4" lead: to that message, out of its fold when it is in one.
  const byNumber = new Map([...numbers].map(([id, n]) => [n, told.repeats.get(id) ?? id]));
  const linkTo = (n: number) => {
    const id = byNumber.get(n);
    if (!id) return undefined;
    return () => {
      const of = told.notes.get(id);
      if (of && !opened.has(of)) flushSync(() => toggle(of));
      const pane = scrollRef.current?.parentElement;
      const at = pane?.querySelector<HTMLElement>(`[data-message="${numbers.get(id)}"]`);
      if (!pane || !at) return;
      pane.scrollTop += at.getBoundingClientRect().top - pane.getBoundingClientRect().top - 32;
      // Its number shows for as long as it has the focus, and a click on it later must not give it that.
      at.tabIndex = -1;
      at.focus({ preventScroll: true });
      at.dataset.found = "";
      at.addEventListener("blur", () => {
        at.removeAttribute("tabindex");
        delete at.dataset.found;
      }, { once: true });
    };
  };
  const drawn = new Set<string>();
  // Notes in a row sit close together, as one list.
  let afterNote = false;
  /** How one of the agent's messages shows, and the line its turn's notes fold into when it is the first of them. */
  const place = (id: string, by: string | undefined, fromLibrary: boolean) => {
    const of = told.notes.get(id);
    const repeat = told.repeats.has(id);
    const fold = of && !(busy && of === turnNow) ? folds.get(of) : undefined;
    let line: ReactNode = null;
    if (of && fold && !drawn.has(of)) {
      drawn.add(of);
      line = <Steps count={fold.count} numbers={span(fold.numbers)} open={opened.has(of)} by={by} named={startsRun(SPEAKER, fromLibrary)} fromLibrary={fromLibrary} onToggle={() => toggle(of)} />;
      afterNote = true;
    }
    const silent = repeat || Boolean(of && fold && !opened.has(of));
    const tight = Boolean(of) && afterNote;
    if (!silent) afterNote = Boolean(of);
    return { line, silent, note: Boolean(of), tight };
  };

  // A tool write owns its card's place in the transcript. Prose can link parts
  // the agent referred to without writing.
  const assembly = parts?.find((part) => part.id === chatId && part.assembly);
  const chatLabel = begins && !said ? "New system" : wholeProject && chatId === projectId ? "Project chat" : "Chat";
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
      afterNote = false;
      const shown = offered.find((p) => p.name === name);
      return (
        <PartLink
          key={`part-${name}`}
          name={shown?.title ?? partWords(name)}
          thumbnail={shown?.thumbnail ?? null}
          onOpen={() => onOpenPart?.(name)}
        />
      );
    });

  const renderEntry = (entry: (typeof flow)[number]) => {
    if (entry.kind === "stored") {
      const { message } = entry;
      if (message.payload?.type === "part_written") return null;
      if (message.role === "event" && message.content) {
        // What the person did on the part. Nobody said it, so nobody signs it, and whoever speaks next is named again.
        speaker = "";
        afterNote = false;
        const change = changed.get(message.id);
        const joined = afterChange;
        afterChange = !!change;
        if (change) return <div key={message.id} className={joined ? "-mt-4" : undefined}><ChangeLine message={message} change={change} last={newestChange.has(message.id)} joined={joined} /></div>;
        return <p key={message.id} className="text-caption text-muted">{message.content}</p>;
      }
      afterChange = false;
      const mine = message.role === "user";
      const fromLibrary = Boolean(message.from_library);
      const { line, silent, note, tight } = mine
        ? { line: null, silent: false, note: false, tight: false }
        : place(message.id, writtenBy(message.agent, message.model), fromLibrary);
      if (mine || hasCard(message)) afterNote = false;
      const spoke = !silent && Boolean(message.content || message.files?.length);
      return (
        <Fragment key={message.id}>
          {line}
          <Stored
            projectId={projectId}
            message={message}
            silent={silent}
            note={note}
            tight={tight}
            named={spoke && startsRun(mine ? "You" : SPEAKER, fromLibrary)}
            n={numbers.get(message.id)}
            since={sinceOf.get(message.id)}
            goBack={goBackTo(message)}
            onSetup={() => setSettingUp(true)}
            onChoose={message.id === openChoice ? (design) => send(`Use ${design.method}`, Promise.resolve([])) : undefined}
          />
        </Fragment>
      );
    }
    const { item, index } = entry;
    switch (item.kind) {
      case "agent": {
        const id = liveId(item, index);
        const by = writtenBy(agent, modelName);
        const { line, silent, note, tight } = place(id, by, false);
        return (
          <Fragment key={id}>
            {line}
            {silent ? null : (
              <div className={clsx(tight && "-mt-1")}>
                <Turn note={note} by={by} named={startsRun(SPEAKER)} n={numbers.get(id)} since={sinceOf.get(id)} text={item.text}>
                  <AssistantMarkdown
                    content={item.text}
                    streaming={busy && index === items.length - 1}
                  />
                </Turn>
              </div>
            )}
          </Fragment>
        );
      }
      case "thought":
        return (
          <details key={index} className="group">
            <summary className="text-label chrome cursor-default list-none text-faint hover:text-muted">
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
          <p key={index} className="text-chat whitespace-pre-line break-words text-muted">
            {item.text}
          </p>
        );
    }
  };

  const picker = (
        <Menu
          label={config.length > 0 ? `${label} is set to ${summarize(config)}` : "Switch agents"}
          disabled={!turn || busy || restoring}
          triggerClassName={clsx(
            "text-caption h-[22px] gap-1.5 border border-line pr-1.5 pl-2 font-medium text-ink hover:border-panel-edge disabled:opacity-40",
            // A longer title leaves less of a narrow panel to the picker.
            !library && chatLabel === "Chat" ? "max-w-[212px]" : "max-w-[148px] min-[1360px]:max-w-[212px]",
          )}
          trigger={() => (
            <>
              <span className="shrink-0">{label}</span>
              {config.length > 0 && (
                <span className="truncate font-normal text-muted">· {summarize(config)}</span>
              )}
              <Icon name="chevron-down" className="shrink-0 text-muted" />
            </>
          )}
          filter={pickerItems.length > 14 ? "Find a model" : undefined}
          menuClassName={
            pickerItems.length > 14
              ? "w-[272px] max-h-[min(600px,calc(100vh-120px))] normal-case"
              : "w-[240px] max-h-[min(480px,70vh)] normal-case"
          }
          items={pickerItems}
          footer={footer}
          onOpenChange={(open) => {
            if (open) activePicker.load(true);
            else menuClosed();
          }}
        />
  );
  const composer = (
        <form
          onSubmit={submit}
          onDragEnter={dragEnter}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={dragLeave}
          onDrop={dragDrop}
          className={clsx(
            "relative flex flex-col gap-2.5 rounded-[6px] border pt-2.5 pr-2.5 pb-2 pl-3 transition-colors",
            library && "focus-within:border-panel-edge",
            dropping ? "border-accent bg-accent-wash" : "border-line bg-ground",
          )}
        >
          <DropHint active={dropping} label="Drop a drawing, photo, scan, STEP file or logo here" />
          {queued.length > 0 && (
            <ol className="flex flex-col gap-1.5 border-b border-line pb-2" aria-label="Queued messages">
              {queued.map((entry, at) => (
                <QueuedRow
                  key={entry.id}
                  entry={entry}
                  label={at === 0 ? "Next" : "Queued"}
                  onEdit={() => void editQueued(entry.id)}
                  onRemove={() => void invoke<TurnMessage | null>("turn_unqueue", { projectId, id: entry.id }).then((back) => {
                    if (back?.id === opening.current) opening.current = null;
                  }).catch(() => {})}
                />
              ))}
            </ol>
          )}
          {(attachments.length + spots.length > 0 || feature) && (
            <div className="flex flex-wrap items-start gap-1.5">
              {feature && <SpotChip sentence={feature} onRemove={onFeatureDone} />}
              {feature && spots.length === 0 && (
                <span className="text-caption self-center text-muted pointer-coarse:hidden">Shift-click the part to add another</span>
              )}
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
                    className="text-caption inline-flex items-center gap-1 self-start rounded-[3px] bg-raised px-1.5 py-0.5 text-muted"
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
              aria-label={library ? "Library message" : undefined}
              placeholder={
                library && !busy
                  ? ideas?.placeholder
                  : priming
                  ? ""
                  : busy
                    ? `${SPEAKER} is working. Anything you send now goes next.`
                    : choosing || held?.card
                      ? "Or say what you have in mind"
                    : begins && !said
                      ? "Say what it’s for"
                    : newPart
                      ? `Describe the new part for ${subject}…`
                      : wholeProject && onStage
                        ? `Change ${parts?.find((p) => p.name === onStage)?.title ?? partWords(onStage)}…`
                        : wholeProject
                          ? "Ask about a decision or change the project…"
                          : `Describe or change ${subject}…`
              }
              rows={2}
              readOnly={dictation.state !== "off"}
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
                label="Attach dimensioned drawings, photos, scans, logos or files"
                className="size-6.5"
                onClick={attach}
              />
              {dictation.available !== "none" && (
                <IconButton
                  icon="microphone"
                  label={dictation.state === "off" ? "Dictate a message" : "stop dictating"}
                  active={dictation.state !== "off"}
                  className="size-6.5"
                  onClick={dictation.toggle}
                />
              )}
              {(dictation.state === "listening" || dictation.state === "preparing") && (
                <p className="text-caption ml-1.5 flex items-center gap-2 truncate text-muted">
                  <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-accent" aria-hidden="true" />
                  {dictation.state === "preparing" ? "Setting up dictation, first time only…" : "Listening"}
                </p>
              )}
            </div>
            {busy ? (
              <div className="flex items-center gap-1.5">
                {(!empty || spots.length > 0 || attachments.length > 0) && (
                  <Button type="submit" variant="ink" trailingIcon="arrow-up">
                    Queue
                  </Button>
                )}
                <Button variant="accent" onClick={cancel}>
                  {phase === "stopping" ? "Stopping" : "Stop"}
                </Button>
              </div>
            ) : (
              <Button type="submit" variant="ink" trailingIcon="arrow-up">
                {waiting ? "Queue" : "Send"}
              </Button>
            )}
          </div>
        </form>
  );
  const transcript = (
      <div ref={scrollRef} data-numbers={naming || undefined} className="group/chat flex flex-col gap-4 px-4 pt-4 pb-3">
        {library && !said && !busy && <p className="text-chat text-ink-soft">{ideas?.sentence}</p>}
        {!library && !said && !busy && (
          <p className="text-chat text-muted">
            {begins
              ? <><span className="block font-semibold text-ink">Start your own</span>Say what it’s for. {SPEAKER} works out with you how the pieces hold together{standsOn ? `, and all of it goes on ${standsOn}` : ""}.</>
              : newPart
              ? `Describe the new part. ${SPEAKER} can use the other parts in ${subject} for reference.`
              : assembly
              ? `This chat covers ${assembly.title ?? partWords(assembly.name)} and its pieces. Open Overview for changes across ${subject}.`
              : wholeProject && onStage
              ? `Ask ${SPEAKER} about ${parts?.find((p) => p.name === onStage)?.title ?? partWords(onStage)}. For changes across ${subject}, open Overview.`
              : makesFor
              ? <><span className="block font-semibold text-ink">What should it hold?</span>Say it, or add a photo of it. {SPEAKER} makes a part that goes on {makesFor}.</>
              : wholeProject
              ? `Ask ${SPEAKER} for a change across ${subject}, or ask why a part was designed that way. ${SPEAKER} can look back through the part chats.`
              : `Describe ${subject} or ask for changes, and ${SPEAKER} will model it in the viewer.`}
          </p>
        )}
        {/* A blank box is the hardest start: an idea fills the composer, and the person adds their sizes before sending. A part that is built has next steps instead. */}
        {!said && !busy && !restoring && !signedOut && pieces.length > 0 && (
          <TestedPieces
            pieces={pieces}
            onAdd={(item) => putInComposer(withPiece(inputRef.current?.value ?? "", item))}
            onMore={() => setShowCanDo(true)}
            onClose={() => setPiecesClosed(true)}
          />
        )}
        {!said && !busy && !restoring && !wholeProject && !signedOut && pieces.length === 0 && (library || steps.length === 0) && tries.length > 0 && (
          <div className="flex flex-col items-start gap-2">
            <p className={library ? "text-[13px] leading-[18px] text-ink-soft" : "text-caption text-faint"}>Try one</p>
            {tries.map((line) => (
              <button
                key={line}
                type="button"
                className={clsx("text-chat rounded-[6px] border border-line px-3 py-1.5 text-left transition-colors hover:border-panel-edge hover:text-ink", library ? "text-ink" : "text-ink-soft")}
                onClick={() => {
                  const box = inputRef.current;
                  if (!box) return;
                  box.value = line;
                  grow();
                  box.focus();
                }}
              >
                {line}
              </button>
            ))}
            <SeeEverything onClick={() => setShowCanDo(true)} />
          </div>
        )}
        {showCanDo && (
          <CanDoDialog
            onPick={(item) => {
              setShowCanDo(false);
              putInComposer(withPiece(inputRef.current?.value ?? "", item));
            }}
            onAsk={(text) => {
              setShowCanDo(false);
              const typed = inputRef.current?.value.trim() ?? "";
              putInComposer(typed ? `${typed}\n${text}` : text);
            }}
            onClose={() => setShowCanDo(false)}
          />
        )}
        {/* Nothing said yet and the agent is known to be signed out: ask before the first message bounces. */}
        {(!said || sizeWaits) && !busy && !restoring && !trouble && signedOut && (
          <div className="flex flex-col items-start gap-2 rounded-[6px] border border-panel-edge p-3">
            <p className="text-chat text-muted">
              {sizeWaits
                ? "Connect an AI to change this size."
                : isOwn
                ? "Choose which model to use to start."
                : isOpencode
                  ? "Connect a provider in OpenCode with opencode auth login in your terminal, then come back here."
                  : `Sign in to ${label} to start.`}
            </p>
            {isOpencode ? (
              <Button
                variant="accent"
                onClick={() => {
                  void writeText("opencode auth login").then(() => {
                    setCopiedLogin(true);
                    setTimeout(() => setCopiedLogin(false), 1500);
                  });
                }}
              >
                {copiedLogin ? "Copied" : "Copy command"}
              </Button>
            ) : (
              <Button variant="accent" disabled={signingIn} onClick={signIn}>
                {isOwn ? "Set up" : signingIn ? "Signing in…" : "Sign in"}
              </Button>
            )}
          </div>
        )}
        {flow.map((entry, at) => (
          <Fragment key={entry.kind === "stored" ? entry.message.id : liveId(entry.item, entry.index)}>
            {renderEntry(entry)}
            {cardsAfter(at)}
          </Fragment>
        ))}
        {offer && !busy && !restoring ? (
          <Offer title={`${offer} can remember these`} onConnect={connectOnHand}>And which drawer they’re in. {aboutOnHand(offer)}</Offer>
        ) : null}
        {current && (
          <Turn mine n={nextTurn()} text={current.text}>
            <Said text={current.text} />
            {current.files.length > 0 && <Attached names={current.files.map(basename)} />}
          </Turn>
        )}
        {held?.card ? <div className="flex flex-col"><Name />{held.card}</div> : null}
        {(restoring || (phase === "starting" && !status?.scanning)) && (
          <p className="text-caption text-muted">
            {restoring ? "Restoring conversation…" : `Starting ${named}…`}
          </p>
        )}
        {/* A first build can run ten minutes or more; a silent transcript
            reads as a hang, so the turn keeps a heartbeat on screen. Hidden
            while a dialog is up, since then it is the user's move. */}
        {status?.scanning ? <PixelStatus>Checking photos for hardware labels…</PixelStatus> : busy && phase !== "starting" && permissions.length === 0 && (
          <p className="text-caption flex items-center gap-2 text-muted">
            <span
              className="size-1.5 shrink-0 animate-pulse rounded-full bg-accent"
              aria-hidden="true"
            />
            {SPEAKER} is {activity(items, Math.max(0, clock - quietSince))}…
          </p>
        )}
        {waiting && elsewhere ? (
          <p className="text-caption flex items-baseline gap-2 text-muted">
            <span className="size-1.5 shrink-0 -translate-y-px animate-pulse rounded-full bg-accent" aria-hidden="true" />
            <span>
              {SPEAKER} is working {elsewhere.where}. Anything you send here goes next.{" "}
              <button type="button" className="font-medium text-accent-ink hover:underline" onClick={elsewhere.onOpen}>{elsewhere.open}</button>
            </span>
          </p>
        ) : null}
        {[troubleNote, note, isOwn && !busy && agentStatus?.warning].map((text) => text && <p key={text} className="text-chat text-muted">{text}</p>)}
        {refusedModel !== null && (
          <div className="flex flex-col items-start gap-2 rounded-[6px] border border-panel-edge p-3">
            <p className="text-chat text-muted">
              {label} can’t use {refusedModel ? `the model ${refusedModel}` : "this model"} with your account. Choose another one, and your message is sent again.
            </p>
            <Menu
              above
              align="left"
              label="Choose another model"
              triggerClassName="text-caption h-[26px] gap-1.5 border border-line pr-1.5 pl-2 font-medium text-ink hover:border-panel-edge"
              trigger={() => (
                <>
                  Choose another model
                  <Icon name="chevron-down" className="shrink-0 text-muted" />
                </>
              )}
              menuClassName="w-[240px] max-h-[min(480px,70vh)] normal-case"
              items={(modelRow?.options ?? [])
                .filter((option) => option.value !== modelRow?.value)
                .map((option) => ({ label: option.name, title: option.description, onSelect: () => void useModel(option.value) }))}
            />
          </div>
        )}
        {signInNeeded && (
          <div className="flex flex-col items-start gap-2 rounded-[6px] border border-panel-edge p-3">
            <p className="text-chat text-muted">
              {isOwn
                ? "Your own model isn't set up on this computer."
                : isOpencode
                  ? "OpenCode has no provider signed in on this computer. Run opencode auth login in your terminal, then come back here."
                  : `${label} isn't signed in on this computer.`}
            </p>
            {isOpencode ? (
              <div className="flex items-center gap-2">
                <Button
                  variant="accent"
                  onClick={() => {
                    void writeText("opencode auth login").then(() => {
                      setCopiedLogin(true);
                      setTimeout(() => setCopiedLogin(false), 1500);
                    });
                  }}
                >
                  {copiedLogin ? "Copied" : "Copy command"}
                </Button>
                <Button
                  onClick={() => {
                    setNote(null);
                    void invoke("turn_signed_in", { projectId }).catch((e) => setNote(String(e)));
                  }}
                >
                  Try again
                </Button>
              </div>
            ) : (
              <Button variant="accent" disabled={signingIn} onClick={signIn}>
                {isOwn ? "Set up" : signingIn ? "Signing in…" : "Sign in"}
              </Button>
            )}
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
        {offering && !openChoice && (
          <NextSteps
            steps={steps}
            onPick={(step) => {
              // The way to a finished thing goes on after a step of it: the next one takes its place.
              if (!step.way) dropSteps();
              // What the page can answer itself never waits for the agent.
              if (step.run) step.run();
              else if (step.start) putInComposer(step.start);
              else if (step.say) send(step.say, Promise.resolve([]));
            }}
          />
        )}
        <FoundCard ask={foundAsked} onAnswer={answerCard} wait={busy} />
        <SizeCard asks={foundAsked || sizes.some((ask) => ask.id === sizeOnStage) ? [] : sizes} onAnswer={answerCard} onPhoto={photoOfSize} wait={busy ? `You can answer when ${SPEAKER} is done.` : null} />
        <ToolsCard ask={toolsAsked} owned={owned ?? null} onAnswer={answerCard} wait={busy} />
        {settingUp ? <ToolsSetupHost onPrinters={onPrinters} onClose={() => setSettingUp(false)} /> : null}
        {/* The pill rides the end of the transcript, so a reply that lands while
            the user is reading further up is an offer rather than a jump. */}
        <div className="sticky bottom-2 z-10 h-0">
          <NewItemsPill count={newReply ? 1 : 0} onClick={jumpToLatest} label={() => "New reply"} />
        </div>
      </div>
  );

  return (
    <ChatPanel
      hidden={hidden}
      dragRegion
      strip={{
        label: library ? "Library chat" : chatLabel,
        // The close sits last, at the column's corner, past the agent picker.
        trailing: onClose ? <>{picker}<IconButton icon="xmark" label="Hide library chat" className="-mr-1.5 size-6" onClick={onClose} /></> : undefined,
      }}
      picker={onClose ? undefined : picker}
      composer={composer}
    >
      <MessageLinks.Provider value={linkTo}>{transcript}</MessageLinks.Provider>
    </ChatPanel>
  );
}

export default Chat;

/** The tested pieces a request being typed could use: one press adds one to the request. */
function TestedPieces({
  pieces,
  onAdd,
  onMore,
  onClose,
}: {
  pieces: CanDoItem[];
  onAdd: (item: CanDoItem) => void;
  onMore: () => void;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-col gap-1 rounded-[6px] border border-line p-2.5">
      <div className="flex items-start justify-between gap-2 pl-0.5">
        <div className="flex flex-col gap-0.5">
          <p className="text-[13px] leading-[18px] font-semibold text-ink">nurb can add these</p>
          <p className="text-xs leading-4 text-muted">Press one to add it to your request.</p>
        </div>
        <IconButton icon="xmark" label="Hide these" className="size-6 shrink-0" onClick={onClose} />
      </div>
      {pieces.map((item) => (
        <button
          key={item.name}
          type="button"
          onClick={() => onAdd(item)}
          className="flex items-start gap-2 rounded-[4px] px-1.5 py-1.5 text-left hover:bg-raised focus-visible:bg-raised focus-visible:outline-none"
        >
          <Icon name="plus" className="mt-[3px] size-3 shrink-0 text-accent" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[13px] leading-[18px] font-medium text-ink">{item.name}</span>
            <span className="text-xs leading-4 text-muted">{item.line}</span>
          </span>
        </button>
      ))}
      <SeeEverything onClick={onMore} />
    </div>
  );
}

function SeeEverything({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-0.5 self-start px-0.5 text-left text-xs leading-4 font-medium text-accent-ink hover:underline"
    >
      See everything nurb can do →
    </button>
  );
}
