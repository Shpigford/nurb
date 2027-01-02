import { absolute, ApiError, type Invented, type Exposed, type PublishWords } from "./api"
import type { Reason, SiteProject } from "./publishing"

/** What somebody says about a system, and which of its parts stay home. */
export interface SystemWords extends PublishWords {
  /** Parts they took out. */
  out?: string[]
  /** Parts they put in although nurb had left them out. */
  back?: string[]
  /** Up to three things they'd like other people to make. */
  wishes?: Wish[]
  /** They had the texts of the parts in front of them once. */
  read?: boolean
}
export interface Wish { name?: string; say?: string }
export const WISHES = 3
/** A part as the list has it. */
export interface SystemPart {
  id: string
  title: string
  /** "2 × 2 holes" */
  say: string | null
  /** What it can't be used without. */
  needs?: { name: string; count: number }[]
  /** Why it can't go, in words for the person. */
  why: string | null
  /** What nurb's agent can be asked to do about that. */
  ask: string | null
  /** Ticked while nobody said anything about it. */
  on: boolean
  built: boolean
  /** What people read about it, once somebody said something here. */
  about?: string | null
  /** nurb wrote that, and nobody has read it yet. */
  unseen?: boolean
  /** What in it they may not want to show. */
  exposed?: Exposed[]
}
export interface SystemDraft {
  title: string
  words: SystemWords
  found: Exposed[]
  /** "set" is a project with many designs that don't fit one another. */
  whole: "wall" | "drawer" | "desk" | "stack" | "set"
  facts: { name: string; say: string }[]
  invented?: Invented | null
  parts: SystemPart[]
  /** Parts that hold something and are shown without it. */
  empty?: string[]
  /** What somebody needs first: what everything stands on, and the test print. */
  first: (SystemPart & { test: boolean; said: { name: string; say: string | null } })[]
  /** It stands on a system that nobody may sell, so nobody may sell this either. */
  nc?: boolean
  /** What they buy first. */
  buy: string | null
  /** A small picture of it, when nurb can draw it. */
  buy_picture?: string | null
}
/** One part, once its files are made. */
export interface ReadyPart {
  id: string
  files: { path: string; kind: string; bytes: number; /** Which of its saved sizes this prints. */ size?: string }[]
  sizes: string[]
  /** Sizes that stay here, and why. */
  missing: { what: string; why: string }[]
  /** Why it goes along as a shape only. */
  fixed: string | null
  exposed: Exposed[]
  notes: number
  /** What it takes to make it: "3D printer". */
  tools: string[]
  /** It is made from something that nobody may sell, so nobody may sell this either. */
  nc: boolean
}
/** Cobble’s, Pegs’ */
export const possessive = (name: string) => `${name}${name.endsWith("s") ? "’" : "’s"}`
export type SendState = "next" | "checking" | "held" | "public" | "refused" | "failed"
export interface Going {
  rows: { part: string | null; title: string; state: SendState; why: string | null }[]
  /** How many still have to be sent. */
  left: number
  checking: number
  /** Parts whose page has to be seen before the yes counts. */
  page?: string[]
}
/** Somebody else's system, as it is on the site now. */
export interface Theirs {
  title: string
  name: string | null
  system: string
  license?: string | null
  /** Nobody can see it any more. */
  gone?: boolean
  /** The fits that are newer there than here. */
  behind?: string[]
  /** They have put a part on somebody's system before, so the button beside the next one is enough. */
  one_press?: boolean
}
/** Where a system stands on nurb.app. */
export interface SystemPublication {
  project: SiteProject | null
  /** Its parts there, by their id here. */
  parts: Record<string, SiteProject>
  /** Parts with a page of their own that don't stand on the system's. */
  apart: string[]
  /** Parts that could go up and haven't. */
  new: string[]
  /** Parts they keep home, which can still go up by themselves. */
  rest: string[]
  /** Parts that are another now than what everybody sees. */
  changed: string[]
  /** What everybody reads now about the parts that are public. */
  texts?: Record<string, string>
  /** The system itself has to go again. */
  whole: boolean
  /** Fits that no longer go together with what is public. */
  fits: string[]
  /** Somebody else's system that parts are made for here. */
  theirs: Theirs | null
  /** Parts that don't go on, with why, in words for the person, and what nurb's agent can be asked. */
  wrong?: Record<string, { why: string; ask: string | null }>
  /** How many parts by other people came since they last looked at the page. */
  others?: number
  going: Going | null
  down: boolean
}
export interface SystemAsk { parts: string[]; whole: boolean; stamp: string }

const at = (project: string, tail = "") => absolute(`/api/projects/${encodeURIComponent(project)}/publishing${tail}`)
async function said<T>(answer: Promise<Response>): Promise<T> {
  const res = await answer
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(body.error ?? "That didn’t work. Try again.", res.status, undefined, body.ask)
  return body
}
const send = <T,>(url: string, body: unknown, method = "POST") => said<T>(fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }))
export const fetchSystemDraft = (project: string) => said<SystemDraft>(fetch(at(project)))
export const keepSystemWords = (project: string, words: SystemWords) => send<{ found: Exposed[] }>(at(project, "/words"), words, "PUT").then((kept) => kept.found)
export const keepText = (project: string, part: string, about: string, drafted = false) => send<{ found: Exposed[] }>(at(project, `/texts/${encodeURIComponent(part)}`), { about, drafted }, "PUT").then((kept) => kept.found)
export const textsSeen = (project: string) => send<unknown>(at(project, "/texts/seen"), {})
/** What the AI gets to write the texts of these parts, in portions, and which part each of its keys is. */
export const textsAsked = (project: string, parts: string[]) => send<{ portions: { parts: Record<string, string>; input: string }[] }>(at(project, "/texts/asked"), { parts }).then((asked) => asked.portions)
/** The bin, the rail and the hook */
export const listed = (names: string[]) => (names.length < 2 ? names.join() : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`)
export const makeReady = (project: string, part: string) => send<ReadyPart>(at(project, "/ready"), { part })
export const packSystem = (project: string, parts: string[], whole: boolean) => send<{ stamp: string }>(at(project, "/pack"), { parts, whole }).then((packed) => packed.stamp)
export async function keepSystemVideo(project: string, part: string, dark: boolean, title: string, video: Blob): Promise<void> {
  await said(fetch(`${at(project, `/videos/${encodeURIComponent(part)}/film${dark ? "-dark" : ""}.mp4`)}?title=${encodeURIComponent(title)}`, { method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body: video }))
}
export const systemPicture = (project: string, parts: string[]) => at(project, `/whole.png?parts=${parts.join(",")}`)
export const systemPhoto = (project: string, name: string) => at(project, `/photos/${name}.jpg`)
export const addSystemPhoto = (project: string, photo: Blob) => said<{ name: string }>(fetch(at(project, "/photos"), { method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: photo })).then((kept) => kept.name)

/** Does it go along? What they said last counts, and before that nurb's own tick. */
export const goes = (part: SystemPart, words: SystemWords) => !part.why && (part.on ? !words.out?.includes(part.id) : !!words.back?.includes(part.id))

/** The words after a tick on some parts. */
export function ticked(words: SystemWords, parts: SystemPart[], on: boolean): SystemWords {
  const ids = new Set(parts.map((part) => part.id))
  const out = (words.out ?? []).filter((id) => !ids.has(id))
  const back = (words.back ?? []).filter((id) => !ids.has(id))
  for (const part of parts) if (!part.why) (on === part.on ? [] : on ? back : out).push(part.id)
  return { ...words, out, back }
}

/** Before somebody has a profile nurb.app says nothing about them: whatever they made for somebody's system is new there. */
export const allNew = (theirs: { title: string; name: string | null; own: string[] }): SystemPublication => ({ project: null, parts: {}, apart: [], new: theirs.own, rest: [], changed: [], whole: false, fits: [], theirs: { ...theirs, system: "" }, going: null, down: false })

/** What is left of it once the site takes nothing new: a page that is up can still be looked at and taken down. */
export const onlyItsPage = (at: SystemPublication | null): SystemPublication | null => (at?.project?.shown || at?.project?.state === "hidden" ? { ...at, new: [], changed: [], whole: false, fits: [] } : null)

/** What one of them is called: a system has parts, and any other project has designs. */
export type One = "part" | "design"
export const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`
/** "Cobble and 8 parts", "Mini building materials with 8 designs" */
export const withParts = (title: string, n: number, one: One = "part") => (n ? `${title} ${one === "part" ? "and" : "with"} ${many(n, one)}` : title)

/** What an update holds: "2 new parts and 1 changed part". */
export function updateSaid(news: number, changed: number, whole: boolean, one: One = "part"): string {
  const said = [news ? many(news, `new ${one}`) : "", changed ? many(changed, `changed ${one}`) : ""].filter(Boolean)
  return said.join(" and ") || (whole ? "The page and its picture" : "")
}

export type SystemStanding = "none" | "going" | "stopped" | "new" | "changed" | "public" | "checking" | "held" | "refused" | "hidden" | "removed" | "down"
/** Where all of it stands. `stopped` is a sending that needs the person: something in it didn't go. */
export function systemStanding(at: SystemPublication | null): SystemStanding {
  if (!at) return "none"
  if (at.going && (at.going.left || at.going.checking)) return "going"
  if (at.going?.rows.some((row) => row.state === "failed" || row.state === "refused")) return "stopped"
  if (at.theirs) return at.new.length ? "new" : at.changed.length ? "changed" : Object.keys(at.parts).length ? "public" : "none"
  const project = at.project
  if (!project) return at.down ? "down" : "none"
  if (project.state === "removed" || project.state === "hidden") return project.state
  if (!project.latest) return project.waiting?.state === "held" ? "held" : project.waiting?.state === "checking" ? "checking" : project.refused ? "refused" : "none"
  if (at.changed.length || at.whole) return "changed"
  return at.new.length ? "new" : "public"
}

/** The button in the header. */
export function buttonSaid(at: SystemPublication | null, one: One = "part"): string {
  switch (systemStanding(at)) {
    case "going": return !at!.going!.left ? "Being checked…" : `Publishing, ${at!.going!.rows.filter((row) => row.state === "public").length} of ${at!.going!.rows.length}`
    case "stopped": return "Not everything went"
    case "new": return `Publish ${many(at!.new.length, `new ${one}`)}…`
    case "changed": return "Update the page…"
    case "public": return "Public"
    case "checking": return "Being checked…"
    case "held": return "Waiting for a look"
    default: return "Publish…"
  }
}

export const STATES: Record<SendState, string> = { next: "Next", checking: "Being checked", held: "A person looks first", public: "Public", refused: "Not published", failed: "Not sent" }

/** Only new parts, and nothing about the page itself: then nobody has to see the whole screen first. */
export const onlyNew = (at: SystemPublication) => at.new.length > 0 && !at.changed.length && !at.whole
export type { Reason }

/** The lines of their own words that say once more what stands at the top of the page: who had the idea, and where the link goes. */
const twice = (line: string, idea: Invented) => [idea.by, idea.link?.replace(/^https:\/\/(www\.)?/, "")].some((one) => one && line.toLowerCase().includes(one.toLowerCase()))
export const saidTwice = (about: string, idea?: Invented | null) => !!idea && about.split("\n").some((line) => twice(line, idea))
export const saidOnce = (about: string, idea: Invented) => about.split("\n").filter((line) => !twice(line, idea)).join("\n").replace(/\n{3,}/g, "\n\n").trim()
