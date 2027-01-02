// The live half of a chat column: what the agent is doing right now, before the
// project's own transcript has it. Pure functions so the mapping is testable
// without a renderer.

import { partWords, type StepStatus, type ToolStep } from "@nurb/ui";

export type PlanEntry = { content: string; status: string };
export type PermissionOption = { optionId: string; name: string; kind: string };
export type PartWrite = { project_id: string; part_name: string };

// Mirrors ChatEvent in src-tauri/src/acp.rs.
export type ChatEvent =
  | { type: "agent_text"; text: string }
  | { type: "agent_thought"; text: string }
  // A finished block of assistant prose, which the driver sends once the
  // streamed deltas are complete.
  | { type: "prose"; text: string }
  | { type: "session_info"; title: string | null }
  | { type: "note"; text: string }
  | { type: "tool_call"; id: string; title: string; kind?: string; status: string; part_write?: PartWrite; input?: string; output?: string; locations?: string[] }
  | { type: "tool_call_update"; id: string; title?: string; status?: string; part_write?: PartWrite; input?: string; output?: string; locations?: string[] }
  | { type: "part_written"; part_write: PartWrite }
  | { type: "plan"; entries: PlanEntry[] }
  | { type: "permission_request"; id: number; title: string; options: PermissionOption[] }
  | { type: "permission_resolved"; id: number }
  | { type: "session_error"; message: string };

export type Item =
  // `row` names the transcript row a finished block is being written to.
  | { kind: "agent"; text: string; row?: string }
  | { kind: "thought"; text: string }
  // `tool` and the step's start time let a nurb step find its own transcript row:
  // the dispatcher writes it when the call ends.
  | { kind: "step"; toolKind?: string; tool?: string; step: ToolStep }
  | { kind: "plan"; entries: PlanEntry[] }
  | { kind: "note"; text: string };

// Tool titles arrive as developer-speak ("Edit parts/lid.py", "nurb check").
// The app's audience is hobbyists, so rows and permission dialogs translate what
// they can into plain activity language and fall back to the raw title.
const FILE_TITLE = /^(Read|Edit|Write)\s+(?:.*\/)?parts\/([A-Za-z0-9_]+)\.py$/;
const NURB_TITLE = /^(?:uv run\s+)?nurb\s+([a-z]+)/;
const FILE_VERBS: Record<string, [string, string]> = {
  Read: ["looking at", "look at"],
  Edit: ["editing", "edit"],
  Write: ["creating", "create"],
};
const NURB_VERBS: Record<string, [string, string]> = {
  build: ["building the part", "build the part"],
  check: ["checking printability", "check printability"],
  inspect: ["inspecting the part", "inspect the part"],
  verify: ["double-checking the part", "double-check the part"],
  compare: ["measuring against the original", "measure against the original"],
  render: ["rendering a preview", "render a preview"],
  export: ["exporting print files", "export print files"],
  rules: ["reading the design rules", "read the design rules"],
  api: ["checking the toolbox", "check the toolbox"],
  card: ["updating the part's notes", "update the part's notes"],
};
const KIND_VERBS: Record<string, [string, string]> = {
  read: ["reading project files", "read project files"],
  edit: ["editing project files", "edit project files"],
  delete: ["removing project files", "remove project files"],
  search: ["searching the project", "search the project"],
  execute: ["running a command", "run a command"],
  fetch: ["looking something up", "look something up"],
  think: ["thinking", "think"],
};

/**
 * mode 0 is the activity form ("editing lid"); mode 1 the plain verb form for
 * permission dialogs ("edit lid").
 */
export function describe(title: string, kind: string | undefined, mode: 0 | 1): string {
  const file = title.match(FILE_TITLE);
  if (file) return `${FILE_VERBS[file[1]][mode]} ${file[2]}`;
  const nurb = title.match(NURB_TITLE);
  if (nurb && NURB_VERBS[nurb[1]]) return NURB_VERBS[nurb[1]][mode];
  if (kind && KIND_VERBS[kind]) return KIND_VERBS[kind][mode];
  return title;
}

// What the working line says while a tool runs, in the person's words. The chat no
// longer lists the calls, so this is the one place the work shows.
const ACTIVITY: [RegExp, string][] = [
  [/^read_project_chat$/, "checking earlier chats"],
  [/^(pin|amend)_spec$/, "planning the part"],
  [/^sketch_part$/, "sketching the part"],
  [/^show_inside$/, "looking inside the case"],
  [/^show_things_needed$/, "laying out what it takes"],
  [/^look_up_prices$/, "looking up what it costs"],
  [/^save_component$/, "checking what it found out"],
  [/^show$/, "pointing at the part"],
  [/^record_measurement$/, "noting the sizes"],
  [/^profile_object$/, "checking the scan"],
  [/^ask_found$/, "checking which one you have"],
  [/^read_page$/, "reading the datasheet"],
  [/^ask_measurement$/, "asking for a size"],
  [/^show_base$/, "drawing what you have"],
  [/^offer_joints$/, "drawing ways to hold together"],
  [/^(ask|save)_tools$/, "checking what you can use"],
  [/^find_photos$/, "looking at the photos"],
  [/^(set|delete)_label$/, "labelling the part"],
  [/^(write|edit)_(part|shared)_source$|^run_build$/, "building the part"],
  [/^(render|inspect|check|verify|compare)/, "checking the part"],
  [/^export_document$/, "drawing the pages"],
  [/^(export|slice)/, "preparing the print"],
];

// A search of the web is a "search" for some agents, like one in files, so its name says which. Each writes it its own way.
const LOOKS_UP = /web[ _-]?(search|fetch)|search(ing|es|ed)?( for .*)?( on| in)? the web|open[ _]page|read[ _]url|on (the )?web$/i;

// How long a silence lasts before the line says how long. A model can think for
// twenty minutes with nothing to show, and a line that never changes reads as a hang.
export const QUIET_MS = 30_000;

// What a long silence is called, one after another, so the line keeps moving. Every
// agent plans in silence before its first call, so none of these depend on which one.
const QUIET_VERBS = [
  "thinking",
  "measuring twice",
  "sketching on graph paper",
  "counting millimeters",
  "weighing the options",
  "doodling in the margins",
];
const VERB_MS = 40_000;

/**
 * "building the part" while that is the newest running call. With no call running
 * the agent is thinking, and once it has been quiet a while the line says for how
 * long, under a verb that changes now and then: "measuring twice (4 min)".
 */
export function activity(items: Item[], quietMs = 0): string {
  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    if (item.kind !== "step" || item.step.status !== "running") continue;
    const tool = (item.tool ?? "").replace(/^mcp__nurb__/, "");
    if (item.toolKind === "fetch" || LOOKS_UP.test(tool)) return "looking something up";
    return ACTIVITY.find(([pattern]) => pattern.test(tool))?.[1] ?? "working";
  }
  if (quietMs < QUIET_MS) return "thinking";
  const seconds = Math.floor(quietMs / 1000);
  const verb = QUIET_VERBS[Math.floor((quietMs - QUIET_MS) / VERB_MS) % QUIET_VERBS.length];
  return `${verb} (${seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min`})`;
}

const STEP_STATUS: Record<string, StepStatus> = {
  pending: "running",
  in_progress: "running",
  completed: "done",
  failed: "failed",
};

/** The tool input as the card wants it: an object when it parses, the raw text otherwise. */
function payload(input: string | undefined): unknown {
  if (!input) return undefined;
  try {
    return JSON.parse(input);
  } catch {
    return input;
  }
}

function subject(input: string | undefined): string | null {
  const parsed = payload(input);
  if (!parsed || typeof parsed !== "object") return null;
  const named = parsed as Record<string, unknown>;
  const name = named.part_name ?? named.name;
  return typeof name === "string" ? name : null;
}

/** Verb and object for one tool call, in the words the card prints. */
export function toolWords(
  title: string,
  kind: string | undefined,
  input: string | undefined,
): [string, string] {
  if (kind === "nurb") {
    const [verb, ...rest] = title.split("_");
    return [verb, subject(input) ?? rest.join(" ")];
  }
  const [verb, ...rest] = describe(title, kind, 1).split(" ");
  return [verb, rest.join(" ")];
}

export function stepFrom(
  event: Extract<ChatEvent, { type: "tool_call" }>,
  at: number,
): ToolStep {
  const [verb, object] = toolWords(event.title, event.kind, event.input);
  return {
    id: event.id,
    verb,
    object,
    status: STEP_STATUS[event.status] ?? "running",
    started_at: new Date(at).toISOString(),
    input: payload(event.input),
    output: event.output,
  };
}

export function advanceStep(
  step: ToolStep,
  event: Extract<ChatEvent, { type: "tool_call_update" }>,
  at: number,
  kind: string | undefined,
): ToolStep {
  const status = event.status ? STEP_STATUS[event.status] ?? step.status : step.status;
  const input = event.input ?? undefined;
  const [verb, object] = event.title
    ? toolWords(event.title, kind, input)
    : [step.verb, step.object];
  return {
    ...step,
    verb,
    object,
    status,
    input: input === undefined ? step.input : payload(input),
    output: event.output ?? step.output,
    elapsed_s:
      status === "running"
        ? step.elapsed_s
        : Math.max(0, (at - Date.parse(step.started_at)) / 1000),
  };
}

function settled(status: StepStatus): boolean {
  return status !== "running";
}

/** Fold one event into the overlay. `row` is where a finished block is being stored. */
export function applyChatEvent(items: Item[], event: ChatEvent, at: number, row?: string): Item[] {
  const last = items[items.length - 1];
  switch (event.type) {
    case "note":
    case "session_error":
      return [...items, { kind: "note", text: event.type === "note" ? event.text : event.message }];
    case "agent_text":
    case "agent_thought": {
      const kind = event.type === "agent_text" ? "agent" : "thought";
      if (last && last.kind === kind && !("row" in last)) {
        return [...items.slice(0, -1), { ...last, text: last.text + event.text }];
      }
      // Steps are not drawn, so a thought after a few tool calls would otherwise
      // open a fresh Thinking row under the last one. Antigravity thinks between
      // every call, which stacked a dozen of them.
      if (kind === "thought") {
        let at = items.length - 1;
        while (at >= 0 && items[at].kind === "step") at--;
        const prior = items[at];
        if (prior?.kind === "thought") {
          const next = [...items];
          next[at] = { ...prior, text: prior.text + event.text };
          return next;
        }
      }
      return [...items, { kind, text: event.text } as Item];
    }
    case "prose": {
      // The whole block, in place of its streamed copy, until its row arrives. The
      // finished steps before it go too: the transcript keeps the ones that matter,
      // in order, and left here they would pile up. A failure stays.
      const before = last?.kind === "agent" && !("row" in last) ? items.slice(0, -1) : items;
      return [
        ...before.filter((item) => item.kind !== "step" || item.step.status !== "done"),
        { kind: "agent", text: event.text, row },
      ];
    }
    case "tool_call":
      return [...items, { kind: "step", toolKind: event.kind, tool: event.title, step: stepFrom(event, at) }];
    case "tool_call_update":
      return items.map((item) =>
        item.kind === "step" && item.step.id === event.id
          ? { ...item, step: advanceStep(item.step, event, at, item.toolKind) }
          : item,
      );
    case "plan": {
      let index = -1;
      for (let i = items.length - 1; i >= 0; i--) {
        if (items[i].kind === "plan") {
          index = i;
          break;
        }
      }
      if (index < 0) return [...items, { kind: "plan", entries: event.entries }];
      const next = [...items];
      next[index] = { kind: "plan", entries: event.entries };
      return next;
    }
    default:
      return items;
  }
}

const CLAUDE_OUTDATED = /claude_outdated:\s*([^\s"']+)/;

/**
 * What to say when Claude Code itself is the problem and a button can't fix it.
 * Missing and signed out are both fixed by the sign-in button, which installs it first.
 */
export function claudeNote(message: string): string | null {
  const outdated = message.match(CLAUDE_OUTDATED);
  if (outdated) {
    return `Update Claude Code: in a terminal run claude update (you have ${outdated[1]}, 2.1.221 or newer is needed).`;
  }
  return null;
}

/** The name of the model that the person's account can't use, empty when it isn't known, or null when that isn't the trouble. */
export function modelRefused(message: string): string | null {
  return message.match(/model_refused:?\s*(.*)$/)?.[1] ?? null;
}

type Landed = { id: string; created_at: string; payload?: unknown };

/**
 * Drop what the transcript now has: a block of prose by its row, and a finished nurb
 * step by the row its own call wrote. A call that never reached the serve (the tools
 * dropped, a transport error) has no row and stays on screen with its failure.
 */
export function pruneLanded(items: Item[], messages: Landed[]): Item[] {
  return items.filter((item) => {
    if (item.kind === "agent") return !item.row || !messages.some((m) => m.id === item.row);
    if (item.kind !== "step" || item.toolKind !== "nurb" || !settled(item.step.status)) return true;
    const called = Date.parse(item.step.started_at);
    return !messages.some(
      (m) =>
        (m.payload as { tool?: string } | null | undefined)?.tool === item.tool &&
        Date.parse(m.created_at) >= called,
    );
  });
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The parts a block of agent prose names, by slug ("puck_fit_test"), by the slug as
 * words ("puck fit test"), or by the title the person gave it. Whole words only, so
 * a part called "lid" is not found inside "lidded".
 */
export function mentionedParts(
  text: string,
  parts: { name: string; title?: string | null }[],
): string[] {
  let of = finders.get(parts);
  if (!of) {
    const patterns = parts.map((p) => ({
      name: p.name,
      said: [p.name, p.name.replace(/_+/g, " "), partWords(p.name), p.title ?? ""]
        .filter((said) => said.trim().length > 0)
        .map((said) => new RegExp(`(^|[^\\w])${escape(said)}(?![\\w])`, "i")),
    }));
    finders.set(parts, (of = { patterns, found: new Map() }));
  }
  let names = of.found.get(text);
  if (!names) {
    if (of.found.size > 2000) of.found.clear(); // a reply being written is new words each time
    names = of.patterns.filter((p) => p.said.some((said) => said.test(text))).map((p) => p.name);
    of.found.set(text, names);
  }
  return names;
}

// A long conversation asks about every message each time it renders, and neither what was
// said nor the parts there are changes in between.
const finders = new WeakMap<object, { patterns: { name: string; said: RegExp[] }[]; found: Map<string, string[]> }>();
