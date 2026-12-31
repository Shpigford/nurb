import type { Exposed, PublishFile, Publishable, PublishWords } from "./api"

/** Why a version waits, was refused, or a project was taken away. `where` is a path of the list, like photos/1.jpg. */
export interface Reason {
  code: string
  where?: string
  say: string
}
interface Version {
  version: number
  state: "draft" | "checking" | "held" | "public" | "refused" | "gone"
  reason?: Reason
}
/** A design's project as nurb.app tells its owner. */
export interface SiteProject {
  id: string
  address: string | null
  state: "new" | "public" | "hidden" | "down" | "removed"
  /** Others can see it right now. Only this says that something is public. */
  shown: boolean
  latest: number
  waiting?: Version | null
  refused?: Version | null
  reason?: Reason
  list?: { from?: { id: string; version: number }[]; title: string; about?: string | null; license: NonNullable<PublishWords["license"]>; built?: boolean | null; size_mm?: number[] | null; pieces?: { name: string; count: number }[]; files: PublishFile[] }
  versions?: { version: number; news?: string | null; on: string }[]
}
/** What nurb knows of a design on nurb.app. */
export interface Publication {
  project: SiteProject | null
  /** The design is another one than the version sent from this computer. */
  changed?: boolean
  /** The person took it down, and hasn't published it again. */
  down?: boolean
}
/** Why the last press came to nothing. */
export interface Failure {
  code: string
  says: string
}

export type Standing = "none" | "checking" | "held" | "public" | "changed" | "down" | "removed" | "refused" | "hidden"

/** Where a design stands, by what the site says and never by what nurb remembers. */
export function standing(at: Publication | null): Standing {
  const project = at?.project
  if (!project) return at?.down ? "down" : "none"
  if (project.waiting?.state === "checking") return "checking"
  if (project.waiting?.state === "held") return "held"
  if (project.state === "removed" || project.state === "down" || project.state === "hidden") return project.state
  if (project.refused) return "refused"
  if (!project.shown) return project.latest ? "hidden" : "none"
  return at?.changed ? "changed" : "public"
}

/** What is left of it when the site takes nothing new from this nurb, or null when nothing is: a page that is up can still be looked at
 *  and taken down. */
export function onlyDown(at: Publication | null): Publication | null {
  const project = at?.project
  if (!project || !(project.shown || project.state === "hidden" || ["checking", "held"].includes(project.waiting?.state ?? ""))) return null
  const { waiting } = project
  // Leaving a photo out would send another version.
  return { project: { ...project, refused: null, waiting: waiting && { ...waiting, reason: waiting.reason && { ...waiting.reason, where: undefined } } }, changed: false }
}

const DAY = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "long", timeZone: "UTC" })
/** "December 12" for the day a version became public. */
export const dayOf = (on: string) => DAY.format(new Date(`${on}T00:00:00Z`))
export const publicSince = (project: SiteProject) => {
  const first = project.versions?.find((one) => one.version === project.latest)
  return first ? dayOf(first.on) : null
}

/** What the page of a design that goes together could have by now and hasn't, or null. An older nurb made no video, and for some designs no steps either. So only the design itself knows whether it goes together, and never the files from back then. What is sewn or folded by hand has no video. */
export function pageLacks({ list }: SiteProject, films = true): "Add a video" | "Add steps and a video" | "Add steps" | null {
  if (!list || list.files.some((file) => file.kind === "film")) return null
  const steps = list.files.some((file) => file.kind === "steps")
  if (!films) return steps ? null : "Add steps"
  return steps ? "Add a video" : "Add steps and a video"
}

const photoAt = (reason?: Reason) => /^photos\/(\d+)\.jpg$/.exec(reason?.where ?? "")?.[1]
/** What can be left out so that the rest is fine: a photo, counted from 0, or the video. */
export const leftOut = (reason?: Reason): number | "video" | null => (/^film(-dark)?\.mp4$/.test(reason?.where ?? "") ? "video" : photoIn(reason))
/** Which photo it is about, counted from 0, or null when it is about something else. */
export const photoIn = (reason?: Reason) => (photoAt(reason) ? Number(photoAt(reason)) - 1 : null)

const PLACES: Record<string, string> = { title: "name", about: "text", news: "text", note: "text", code: "code", design: "design" }
const SHOWS: Record<string, string> = {
  child: "a child’s face",
  person: "somebody who may not want to be seen",
  nudity: "nudity",
  violence: "violence",
  hateful: "something hateful",
  weapon: "a weapon or a part of one",
  mains: "something that is wired to a wall outlet",
  private: "an address, a phone number or the like",
}
/** In nurb's own words where it has some. While a person still has to look, it only "may" be so. */
export function reasonSaid(reason: Reason | undefined, sure: boolean): string {
  const what = reason && SHOWS[reason.code]
  if (!reason || !what) return reason?.say ?? ""
  const where = photoAt(reason) ? "photo" : leftOut(reason) === "video" ? "video" : PLACES[reason.where ?? ""] ?? "project"
  return `The ${where} ${sure ? "shows" : "may show"} ${what}.`
}

const WHAT: Record<Exposed["what"], string> = { email: "an email address", phone: "a phone number", password: "a password", name: "somebody’s name" }
export const exposedSaid = (what: Exposed["what"]) => WHAT[what]
const THE: Record<Exposed["what"], string> = { email: "the email address", phone: "the phone number", password: "the password", name: "the name" }
/** What still stands against publishing, in the order it is on the screen. */
export interface Open {
  id: "title" | "words" | "built" | "license" | "design"
  said: string
}
export function stillOpen(words: PublishWords, found: Exposed[], ready: Publishable | null, update: boolean): Open[] {
  const left = new Set(words.left)
  const open: Open[] = []
  if (!words.title?.trim()) open.push({ id: "title", said: "its name" })
  for (const one of found) if (!left.has(one.text)) open.push({ id: "words", said: THE[one.what] })
  if (!update && words.built === undefined) open.push({ id: "built", said: "whether you built it" })
  const nc = ready?.sources.some((one) => one.license === "CC-BY-NC-4.0")
  if (!words.license || (nc && words.license === "CC-BY-4.0")) open.push({ id: "license", said: "what others may do with it" })
  if (ready?.exposed.some((one) => !left.has(one.text))) open.push({ id: "design", said: `${THE[ready.exposed.find((one) => !left.has(one.text))!.what]} in the design` })
  return open
}
const COUNT = ["", "One thing is", "Two things are", "Three things are", "Four things are", "Five things are"]
export function openSaid(open: Open[]): string {
  const said = [...new Set(open.map((one) => one.said))]
  const list = said.length < 3 ? said.join(", and ") : `${said.slice(0, -1).join(", ")}, and ${said.at(-1)}`
  return `${COUNT[said.length] ?? `${said.length} things are`} open: ${list}.`
}

/** What the agent is asked to change, so that a design opens for others without a question. The names in the code are for the
 *  agent: they say nothing to somebody who designed a bench. */
export const askPlainer = (asks: Publishable["asks"]) =>
  `Change the code of this design so that it only draws, and keep the shape the same. I want to publish it, and others are asked before it opens because of this:\n${asks.map((one) => `- ${one.where}: ${one.what}`).join("\n")}`

/** Takes a text out of what somebody wrote, and the room it leaves. */
export const takeOut = (text: string, what: string) => text.split(what).join("").replace(/[ \t]{2,}/g, " ").replace(/ +([.,!?])/g, "$1").trim()

/** The files as somebody would call them, one row for all of a kind. */
export interface FileRow {
  id: string
  title: string
  note: string
  files: PublishFile[]
}
const ROWS: { id: string; title: string; kinds: PublishFile["kind"][]; note?: (files: PublishFile[]) => string }[] = [
  { id: "cut", title: "Cut list", kinds: ["cut-list"] },
  { id: "print", title: "Print files", kinds: ["3mf", "stl"], note: () => "For any 3D printer" },
  { id: "machine", title: "Cutting files", kinds: ["svg"] },
  { id: "order", title: "Files for a cutting service", kinds: ["dxf"] },
  { id: "steps", title: "Building steps", kinds: ["steps"] },
  { id: "true", title: "Patterns at true size", kinds: ["true-size"] },
  { id: "shop", title: "Shopping list", kinds: ["shopping"] },
  { id: "wires", title: "Wiring", kinds: ["wiring"] },
  { id: "board", title: "Circuit board", kinds: ["board"] },
  { id: "code", title: "Code", kinds: ["code", "licenses"], note: () => "What runs on the board" },
]
const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"]
/** What stands under "Download the files", in the site's own words (`projectPage` there): everything to make it from counts, print files too. */
export function filesSaid(files: PublishFile[]): string {
  const many = files.filter((file) => ROWS.some(({ kinds }) => kinds.includes(file.kind))).length
  return `${many ? `${NUMBERS[many] ?? many} ${many === 1 ? "file" : "files in one ZIP"}. ` : ""}Free, and no account.`
}
const firstSentence = (note = "") => (/^.*?[.!?](?=\s|$)/.exec(note)?.[0] ?? note).replace(/\.$/, "")
/** From this many on, the pages of nurb.app show files of one kind as one row, with these same words. */
const MANY = 6
export function fileRows(files: PublishFile[]): FileRow[] {
  const pieces = files.filter((file) => file.kind === "stl")
  return ROWS.flatMap(({ id, title, kinds, note }) => {
    const mine = files.filter((file) => kinds.includes(file.kind))
    // The first sentence says what it is for, the rest stands beside the file itself.
    if (id !== "print" || pieces.length < MANY) return mine.length ? [{ id, title, note: note?.(mine) ?? firstSentence(mine[0].note), files: mine }] : []
    const plates = mine.filter((file) => file.kind === "3mf")
    return [
      ...(plates.length ? [{ id, title: plates.length < MANY ? title : `${title}, ${plates.length} plates`, note: "All the pieces, laid out on plates", files: plates }] : []),
      { id: "pieces", title: `Every piece by itself, ${pieces.length} files`, note: "For any printer program, or to send to a print service", files: pieces },
    ]
  })
}

/** What is another one than what everybody sees: the size, how many of a piece, the files. */
export function changes(before: NonNullable<SiteProject["list"]>, now: Publishable, size: (mm: number[]) => string): { what: string; was?: string; now: string }[] {
  const rows: { what: string; was?: string; now: string }[] = []
  if (now.size_mm && before.size_mm && size(now.size_mm) !== size(before.size_mm)) rows.push({ what: "Size", was: size(before.size_mm), now: size(now.size_mm) })
  const old = new Map(before.pieces?.map((piece) => [piece.name, piece.count]))
  for (const piece of now.pieces) {
    const was = old.get(piece.name)
    old.delete(piece.name)
    if (was === undefined) rows.push({ what: piece.name, was: "None", now: String(piece.count) })
    else if (was !== piece.count) rows.push({ what: piece.name, was: String(was), now: String(piece.count) })
  }
  for (const [name, count] of old) rows.push({ what: name, was: String(count), now: "None" })
  return rows
}
