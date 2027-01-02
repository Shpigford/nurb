import type { CommonTool, MotionTrack, NamedView, ExportFormat, Finding, HardwareItem, FaceControl, HoleControl, InsideLook, MadeFrom, Message, Param, Params, Sketch, SavedChange, Spec, ValueChange, Variant, Vec3, Told } from "@nurb/ui"

export interface ProjectSummary {
  id: string
  name: string
  created_at: string
  parts: number
  last_built: string | null
  /** False for the invisible container that holds one part and nothing else. */
  folder: boolean
  /** Its parts share a way to fit together. Only while the engine says that systems are open. */
  system?: SystemSummary
}

/** What a system's card in the library says. */
export interface SystemSummary {
  parts: number
  printed: number
  /** What its picture goes by, null while nothing that fits is built. */
  picture: string | null
  /** What it goes on when that was bought, and else how it holds. */
  says: string
}

/** A project whose parts share a way to fit together. */
/** Who had the idea of a system, when it is a known one of somebody else's. A link has a label and never comes without one. */
export interface Invented { by: string; link?: string; label?: string; license?: string }
export interface SystemOf {
  whole: "wall" | "drawer" | "desk" | "stack"
  invented?: Invented
  /** Names of the parts somebody needs first. */
  first: string[]
  base: { name: string; how: "bought" | "printed" | "system"; part?: string } | null
  /** `steps` in mm across and away: null where it doesn't repeat and for a fit that has another one's. */
  fits: { name: string; says: string; stays: string; steps: (number | null)[] | null }[]
  /** Its parts by id. The test print isn't one. `needs` is what a part can't be used without, by name: the brackets it hangs on, its pins. */
  parts: Record<string, { printed: boolean; needs?: Record<string, number> }>
  /** What is made for a part that is put together, by id. Those are in it and stand nowhere beside it. */
  pieces?: string[]
  picture: string | null
  /** What the person found out about the fit on their own printer. Null for a system that has nothing to try. */
  your_fit?: YourFit | null
  /** Somebody else's system that the parts here are made for. */
  theirs?: { title: string; name: string | null; address: string | null; system: string; license: "CC-BY-4.0" | "CC-BY-NC-4.0" | null }
}

/** A printer as its owner calls it, null when it is gone, with a filament and a nozzle. */
export interface TestedOn {
  printer: string | null
  material: string
  nozzle: string
}

/** `state` is about `here`, the project's printer and filament now: "answer" when a file of the test went out and nobody said a number,
 * "again" when none of its numbers was right. `test` is the test print's name, `others` where it is settled besides. */
export interface YourFit {
  test: string | null
  state: "new" | "answer" | "again" | "fits"
  here: TestedOn
  others: TestedOn[]
}

/** Which part is where on the picture of a whole: `where` is a part's number from 1, 0 for none, and how many pixels in a row have it. */
export interface WholeMap {
  key: string
  across: number
  parts: string[]
  left: string[]
  where: number[]
}

/** What the slicer said, or why it could not say anything. Only "slice" is a number. */
export interface SliceResult {
  kind: "slicer" | "printer" | "choose" | "profile" | "slice" | "build"
  error?: string
  profiles?: string[]
  seconds?: number
  spoken?: string
  grams?: number | null
  weight?: string | null
  profile?: string
  /** The full preset chain, worth having next to the number it produced. */
  settings?: string
  /** The process's layer height in mm, from its settings rather than its name. */
  layer?: string | null
  /** The slicer that said so. Missing from a price stored before it was kept. */
  slicer?: string
  run_id?: string
}

export interface PocketSpan {
  section?: { object: string; along: string; across: string; at_mm: number }
  clearance?: {
    axis: string
    status: "estimated" | "loose" | "tight" | "overlap" | "uncertain"
    gaps_mm: [number, number]
    play_mm?: number
  }
  clearance_note?: string
  extra_mm?: number
  axis: string
  name: string
  label: string
  opening_mm: number
  measured_mm: number | null
  state: "unconfirmed" | "unused" | "blocked" | "checked"
  question: string
}

export interface BendingReport {
  question?: "weight" | "load" | "support" | "use"
  deflection_mm?: [number, number]
  message: string
  setup?: {
    grams: number
    span_mm: number
    width_mm: number
    thickness_mm: number
    material: string
    orientation: "flat" | "edge"
    walls: number
    infill: number
  }
}

/** One kind of piece that is not printed, and how many of it. */
export interface MadeRow {
  /** "loose" is drawn in the design, and nothing says how to get it. */
  how: "sheet" | "cnc" | "laser" | "cutter" | "leather" | "ordered" | "bought" | "loose"
  name: string
  /** 0 is "some", like glue. */
  count: number
  material?: string
  /** In mm: longest side and the one across it, or all three for a piece that is not flat. */
  size?: number[]
  thick?: number
  /** What to write on a panel, the same in Make, Assemble and the printed cut list. */
  letter?: string
  /** They said that they have it already. */
  have?: boolean
  /** A circuit board of their own: ordered from a file, and in no shop. */
  board?: boolean
  /** How many pins each row has that is snapped off this strip of 40, for one of the design. */
  snap?: number[]
  price?: RowPrice | null
}

/** How a build's pieces are made, when they are not all printed. Without it, they are. */
export interface Making {
  /** Prices are still coming. */
  looking?: boolean
  /** What to look at before buying, where a maker doesn't publish it. */
  check?: string
  /** How many of the pieces are prints. */
  printed: number
  rows: MadeRow[]
  /** What is drawn and comes in the package of something else, so it is on no list. */
  along?: string[]
}

export interface PartBuild {
  motion?: MotionTrack[]
  /** The runs of its job that can be watched, each at its own address. */
  played?: { job: string; which: string; url: string }[]
  id: string
  status: "ok" | "error"
  passed: boolean
  started_at: string
  finished_at: string | null
  /** Why it did not build, in one sentence for the person. */
  error: string | null
  /** The slider moves that broke it, and the values that built. Absent when a slider did not cause it. */
  undo?: { values: Params; changed: ValueChange[]; /** The size of that shape, as it is drawn. */ bbox?: [number, number, number] | null } | null
  findings: Finding[]
  stats: { bending?: BendingReport; face_controls?: FaceControl[]; hole_controls?: HoleControl[]; object_fit?: { insert: string | null; access: string[] | null; spans?: PocketSpan[] }; bbox?: [number, number, number]; volume?: number; ms?: number; hardware?: HardwareItem[]; snaps?: SnapRow[]; springs?: SpringRow[]; pegboard?: PegboardRow[]; fits?: FitRow[]; channel?: ChannelRow[]; print_settings?: string[]; gridfinity?: boolean; meshes?: MadeFrom[]; making?: Making; circuit?: { devices: { called: string; piece?: string; runs?: string | null }[]; joins: { pairs: string[][]; through?: string }[] }; inside?: boolean; [key: string]: unknown }
  glb_url: string | null
  render_url: string | null
  // One view on a transparent ground, for a library card.
  thumbnail_url: string | null
  // The revision whose geometry the URLs point at: the run's own, or the last one that built.
  shown_revision: number | null
  label_features?: boolean
  stale: boolean
  slice: SliceResult | null
  /** The geometry is new and its checks are still running, so nothing here has judged it yet. */
  checking?: boolean
}

/** A build's geometry, sent before its checks have run. The finished build has the same id and the same `glb_url`. */
export interface EarlyShape {
  part_id: string
  revision_id: string
  started_at: string
  overrides: Params
  stats: PartBuild["stats"]
  glb_url: string
}

export interface Part {
  id: string
  name: string
  /** What the person calls it, exactly as typed; null until they rename it. */
  title?: string | null
  kind: string
  /** Hidden from active lists and the print plate without deleting it. */
  archived?: boolean
  /** It has a page of its own on nurb.app. Left out while it has none. */
  published?: boolean
  /** Null while the part is a draft: described, and not written yet. */
  revision_id: string | null
  revision: number | null
  source: string | null
  card_md: string | null
  /** The material this part prints in when it differs from its project's; null when it prints in the project's. */
  material?: string | null
  /** What points up when it prints, once it was laid on another side than it was designed on. */
  side?: number[] | null
  params: Param[]
  /** What shared files set for this part and none of its own sizes stands for, named "file.NAME". */
  shared?: Param[]
  /** Dimensions fixed by this part’s plan. Older engines send only the newest project plan. */
  set_by_plan?: string[]
  /** The slider values the newest run was built at; empty when it ran on the defaults. */
  overrides: Params
  /** Those of them that were typed or picked and never saved. */
  not_saved?: string[]
  /** Named sets of slider values saved on the part. */
  variants?: Variant[]
  /** The part at its own sizes, sent with saved ones, because its last build may be of one of those. */
  own_thumbnail_url?: string
  build: PartBuild | null
  /** What its sizes are said in: inches when the person writes in them, or when Make gives its pieces in inches. Left out for mm. */
  unit?: "in"
  /** It never built, and its source says that some of it is not printed. */
  makes?: boolean
  /** What to do next, picked by the engine from the build. Older engines send none. */
  next_steps?: NextStep[]
  /** Saved before its size check finished; the engine is finishing it now. */
  checking_sizes?: boolean
  /** The agent's rough shape, until a build takes its place. Older engines send none. */
  sketch?: Sketch | null
  /** What an electronics project takes, until there is a shape. */
  needed?: WhatItTakes
  /** A thing nurb had never heard of, looked up for them, until there is a shape. Older engines send none. */
  looked_up?: WhatIsKnown
  /** The ways the pieces of a new system could hold each other, until one is picked. Older engines send none. */
  joints?: JointChoice
  /** nurb asks once whether these parts should become a system, until somebody answers. Older engines send none. */
  system_offer?: SystemOffer
  /** A thing they have and want their own system around, until there is a shape. */
  base?: BaseThing
  /** The slicer's price for the current revision at its defaults, which is how the plate prints it. */
  default_slice?: SliceResult | null
  labels?: PartLabel[]
  /** Camera views saved with the part, by the agent or the person. Older engines send none. */
  views?: NamedView[]
  /** The sibling parts this assembly places; empty for a plain part. */
  uses?: string[]
  /** The assembly this part is inside, which the library shows in its place. */
  assembly?: string | null
  created_at?: string
  /** The part's public link on nurb.app, or null when it is not shared. */
  share?: PartShare | null
  /** What it was opened from. Today's links say nothing of who made it. */
  origin?: { host: string; id: string; version: number | null; title: string | null; name: string | null; license: string | null }
  fixed_copy?: boolean
  /** The project measurements its source reads. */
  measures?: string[]
  can_compare_print?: boolean
  /** The latest print export eligible to confirm this coupon's measurements. */
  fit_export_id?: string | null
  /** What the test print of a system asks. */
  which_fits?: { fits: FitAsked[] }
  /** A stepped fit test's printed values: the person picks the one that fit. */
  fit_steps?: { name: string; values: number[] } | null
}

/** The picture has the place that is the same in all of the parts marked. */
export interface SystemOffer {
  picture: string
  shared: string
}

/** One thing to do next. `say` is a request for the chat; without it the page does the step. */
export interface NextStep {
  id: string
  label: string
  say?: string
  /** The start of a message, put in the message box for the person to finish. */
  start?: string
  /** A step on the way from a design to a thing that works. The page shows one of these at a time. */
  way?: boolean
  /** Known to be behind them. */
  done?: boolean
}

/** A part's public link. `current` is false once the part has built again since. */
export interface PartShare {
  /** Recorded on upload. Older links have no saved summary. */
  snapshot?: {
    fixed: boolean
    size_mm: number[] | null
    helpers: number
    files: number
    measurements: number
  } | null
  url: string
  shared_at: string
  current: boolean
}

/** A person's name for a spot on the part, in the part's own mm. */
export interface PartLabel {
  role?: "hole" | "slot" | "face"
  name: string
  point: [number, number, number]
  normal: [number, number, number]
  facing: string
  /** How far the spot sits from the geometry on screen; missing when nothing has built. */
  off_mm?: number
  /** False once an edit moved the surface away, so the name no longer marks anything. */
  on_part?: boolean
}

export interface ProjectMeasurement {
  fit_family?: string
  name: string
  value_mm: number
  unit: string | null
  how: string
  provisional: boolean
  value_changed_at: string | null
}

export type PrintChoice = { material?: string; nozzle?: string | null; process?: string; filament?: string }

export interface Printer {
  id?: string | null
  label?: string
  nozzle_override?: boolean
  name: string
  bed: number[] | null
  /** What the project prints in and through, which pick the slicer's presets. */
  material: string
  nozzle: string
  materials: string[]
  nozzles: string[]
  /** The person's own slicer presets, by name; null is nurb's standard pick. */
  process: string | null
  filament: string | null
  /** The presets they saved that fit this machine and nozzle, empty when none. An
   * engine before 1.21 sends neither, and the app can be talking to one it adopted. */
  processes?: string[]
  filaments?: string[]
}

export interface PrinterStatus {
  state: "printing" | "paused" | "finished" | "failed" | "idle" | "not_reachable"
  percent: number | null
  minutes_left: number | null
  layer: number | null
  file_name: string | null
  error: string | null
}

/** A machine on the bench. The workshop list, not the project's one choice. */
export interface PrinterProfile {
  /** Absent when unsupported. Null until connected. */
  status?: PrinterStatus | null
  /** Engines before machine support send the profile key as name and no id. */
  id?: string
  profile?: string
  nozzle?: string
  nozzles?: string[]
  name: string
  label: string
  brand: string
  bed: number[]
  default: boolean
  /** True for a printer created by the user rather than shipped in nurb. */
  custom?: boolean
  /** True when a shipped printer has custom build-plate or slicer overrides. */
  customized?: boolean
  /** Original shipped build volume, for resetting a customized built-in printer. */
  default_bed?: number[]
  /** Slicer machine profile name, or null when unset. */
  slicer?: string | null
  /** Preferred slicer id, or null for automatic. */
  slicer_app?: string | null
}

/** A shipped model, available even when already owned. */
export interface PrinterCatalogueEntry {
  name: string
  label: string
  brand: string
  bed: number[]
}

/** An installed or user-added slicer, which is where weight, print time and Open in slicer come from. */
export interface Slicer {
  name: string
  label?: string
  path: string
  custom?: boolean
  slices?: boolean
  kind?: string
  missing?: boolean
}

/** Everything the printer surfaces read: the bench, the catalogue, the slicers. */
export interface Workshop {
  machines?: PrinterProfile[]
  printer_discovery?: boolean
  /** One row per model for older desktops, keyed by profile. */
  printers: PrinterProfile[]
  catalogue: PrinterCatalogueEntry[]
  /** Every slicer app found or added, including ones that only open files. */
  slicers: Slicer[]
  /** The slicer app a part for the asked-about printer opens in. */
  opener: Slicer | null
}

const SLICER_LABELS: Record<string, string> = {
  BambuStudio: "Bambu Studio",
  OrcaSlicer: "OrcaSlicer",
  PrusaSlicer: "PrusaSlicer",
  ElegooSlicer: "Elegoo Slicer",
  SnapmakerOrca: "Snapmaker Orca",
  CrealityPrint: "Creality Print",
  AnycubicSlicerNext: "Anycubic Slicer Next",
  QIDIStudio: "QIDI Studio",
  FlashStudio: "Flash Studio",
}

/** A slicer's name as people write it. */
export function slicerName(name: string, label?: string): string {
  return label || SLICER_LABELS[name] || name
}

/** Where a part uses a fit of its system, one side of it turned one way: `goes_on.py`. */
export interface FitRow {
  fit: string
  /** What the system says of this fit, in one sentence for the person. */
  says: string
  side: "gives" | "takes"
  /** Whether this side goes onto something, and isn't what others go onto. */
  added: boolean
  count: number
  /** The two nearest places, in mm. */
  apart?: number
}

export interface Project {
  id: string
  /** The number of the newest change this answer has seen (`rereading`). */
  at?: number
  name: string
  created_at: string
  /** What its sizes read in, by the person's own words: inches, or left out for mm. */
  unit?: "in"
  /** False for the invisible container that holds one part and nothing else. */
  folder: boolean
  /** True while someone else's code waits for the person to say it may run: a shared
   * link that nobody trusted yet, or an imported folder. */
  needs_approval?: boolean
  /** nurb keeps the code it builds away from the person's files and the internet: on a Mac. */
  walled?: boolean
  printer: Printer | null
  /** Every profile the project could name, whether or not it has named one. */
  printers: string[]
  /** The hardware the person saved in Settings, kept for the whole computer. */
  hardware?: HardwareItem[]
  /** The other app that lists what the person owns, once nurb knows one. `hardware` is empty while it is connected. */
  on_hand?: OnHand
  spec: Spec | null
  measurements: ProjectMeasurement[]
  /** The first parts of a new system, in place of the overview until its test print is answered. */
  first_set?: FirstSet
  /** The test print that nurb asked about last. The page goes there once. */
  asks_fit?: { id: string; part: string }
  /** How many of each plate row go on the print plate, by row key, and whether it is split. */
  plate?: { parts: Record<string, PlateChoice>; split: boolean }
  parts: Part[]
  /** The family's shared files (system.py and the like) and the parts that import each. */
  shared?: { name: string; used_by: string[] }[]
  messages: (Message & { project_chat?: boolean })[]
  /** Systems are open in this nurb. */
  systems?: boolean
  /** The name of the system that this one of their own stands on. */
  stands_on?: string
  /** This project is one. */
  system?: SystemOf
  /** The designs that go on one page of nurb.app together when they don't fit one another. Only when there are several, and a piece of an assembly is none. */
  designs?: string[]
}

/** One part anywhere in the library, carrying the project it sits in. */
export interface CardPart extends Pick<Part, "id" | "name" | "title" | "assembly" | "uses" | "published" | "created_at" | "revision" | "archived" | "unit"> {
  /** Only drafts need this field. Older engines send the full source. */
  source?: string | null
  build: (Pick<PartBuild, "id" | "status" | "started_at" | "finished_at" | "thumbnail_url" | "stats"> &
    Partial<Pick<PartBuild, "passed" | "findings">>) | null
}

export interface LibraryPart extends CardPart {
  project_id: string
  project_name: string
  /** Whether that project is a folder the person named, or a container for this part alone. */
  folder: boolean
  /** It came from somebody else, by a link or from nurb.app. */
  opened?: boolean
  finished?: Pick<Finished, "steps" | "printed">
}

/** What somebody made of a design for real, as far as nurb saw it. */
export interface Finished {
  steps?: { count: number; on: string }
  /** When its print finished. */
  printed?: string
  /** When a file to print or cut was last saved, of it or one of its pieces. That alone doesn't say that it was made. */
  saved?: string
  /** nurb has asked about it, or shall never ask. */
  asked: boolean
}

export interface ApplyResult {
  revision_id: string
  revision: number
  written: string[]
  skipped: { name: string; why: string }[]
  build: PartBuild
}

/** What one saved revision came to: built, did not build, or never tried. */
export type RevisionStatus = "ok" | "error" | "unbuilt"

/** One row of a part's history. */
export interface RevisionEntry {
  id: string
  revision: number
  created_at: string
  /** What changed, when the change said ("Applied width from the sliders"). */
  note: string | null
  /** What it changed in words: "Wall 2.4 to 3", or the note. Older engines send none. */
  change?: string | null
  /** The same for the whole message's edits together. */
  group_change?: string | null
  current: boolean
  status: RevisionStatus
  /** The chat message it was made for, when one was stored. */
  prompt: string | null
  /** That message's number in the chat. */
  message: number | null
  /** The id of the oldest revision made for the same message: one message, one group. */
  group: string
  thumbnail_url: string | null
  /** The one saved size it is about, when it changed no design. `deleted` when that size went with it. */
  variant?: { name: string; deleted: boolean }
  /** The circuit board somebody saved a file of then: "Board 1, ordered". */
  board?: string
  /** The program it is a version of: what a board of this design runs. The design didn't change. */
  program?: string
}

/** One value an earlier build was made at. `value` differs from `default` when a drag moved it. */
export interface RevisionParam {
  name: string
  kind: Param["kind"]
  value: Param["default"]
  default: Param["default"]
  /** As on a part's own sizes. */
  unit?: "in" | "mm"
  mm?: number
}

export interface RevisionComparison {
  glb: string
  before: ComparisonSide
  after: ComparisonSide
  added?: MaterialChange
  removed?: MaterialChange
  restorable: Record<string, number>
  comparison_key?: string
}

interface MaterialChange {
  mm3: number
  bounds_mm: [number[], number[]] | null
}

interface ComparisonSide {
  size_mm: number[] | null
  holes: { center: number[]; diameter: number }[]
  values: Record<string, unknown>
}

export function compareRevisions(partId: string, before: string, after: string): Promise<RevisionComparison> {
  return get(partUrl(partId, `revisions/${encodeURIComponent(before)}/compare/${encodeURIComponent(after)}`))
}

/** An earlier revision, as the stage shows it: its own geometry, never a later one's. */
export interface RevisionView {
  can_compare?: boolean
  id: string
  revision: number
  created_at: string
  note: string | null
  change?: string | null
  current: boolean
  status: RevisionStatus
  /** Why it did not build, when it did not. */
  error: string | null
  source: string
  /** The run that shows this revision, in the shape the part's own build has. Null when nothing built. */
  build: PartBuild | null
  /** The values that run was built at. */
  params: RevisionParam[]
  variant?: RevisionEntry["variant"]
  program?: string
}

export interface RestoreResult {
  /** The saved size that came back, when it was one. */
  variant?: string
  /** The program that came back, when it was one. */
  program?: string
  revision_id: string
  revision: number
  build: PartBuild
}

let base = ""
let resolver: (() => Promise<string>) | null = null

/** Point the client at another origin. The page leaves the base empty and stays same-origin. */
export function configure(opts: { base: string; resolve?: () => Promise<string> }): void {
  base = opts.base
  resolver = opts.resolve ?? null
}

/** The origin every request carries, which the live socket builds its own url from. */
export function apiBase(): string {
  return base
}

/** A reconnect's chance to learn a new port. Null when nobody asked to be asked. */
export function resolveBase(): Promise<string> | null {
  if (!resolver) return null
  return resolver().then((next) => (base = next))
}

/** A root-relative url from the server, made reachable from wherever the page runs. */
/** What one thing on the stage costs, as the page of a shop says it. */
export interface ThingPrice { says: string; /** "for 25", when it comes in packs. */ for: string | null; sold_out: boolean; link: string; /** What the shop calls it. */ page: string; /** "today", or "December 27". */ read: string; /** The thing before it on the list whose pack has this one too. */ with?: string | null }
/** `price` is missing for what nobody buys, and null while there is none. `photo` is the one from the page of a certain product, and null while it may still come. */
export interface ThingNeeded { name: string; note: string; url?: string; width?: number; height?: number; photo?: { url: string; width: number; height: number } | null; price?: ThingPrice | null }
/** The same for a row of a finished design: one pack of `for` costs `amount`. */
export interface RowPrice { amount: number; currency: string; for: number; stock: "in" | "out" | "later" | null; link: string; page: string; /** When the page was read, in seconds. */ read: number; /** Counted one by one and only sold in packs. */ packed: boolean; /** The money where they live. */ home: string | null }

/** What a project takes, in the rows the stage shows. The pictures are the engine's, with their size in px, and a thing that nobody has a picture of has none. A certain product has the photo from its page, and null while that may still come. */
export interface WhatItTakes {
  id: string
  /** What it costs together, and that a computer is needed once. Older engines send none. */
  words?: string[]
  /** Prices are still coming. */
  looking?: boolean
  groups: { title: string; things: ThingNeeded[] }[]
}

/** What an agent found out about a board, sensor or motor. What nobody knows yet is in `open`, with a "?" as its value. */
/** One way for the pieces of a new system to hold each other. It has a picture once its pieces are built and go together. */
export interface JointWay { name: string; says: string; picture?: string }

export interface JointChoice {
  id: string
  question: string
  /** Until the last picture is there, about. */
  left_s: number
  ways: JointWay[]
  /** The picture of the one that was picked, while nothing is designed yet. */
  picked?: string
}

/** One fit that a system's test print tries. Its numbers go on from the fit before. */
export interface FitAsked {
  fit: string
  says: string
  /** "gap": a higher number is looser. "catch": it holds harder. */
  of: "gap" | "catch"
  first: number
  count: number
  chosen: number | null
  /** The file that was printed, or null while there is none for this printer and filament. */
  export_id: string | null
}

/** An answer to a test print, as nurb kept it. */
export interface FitKept { id: string; fit: string; outcome: "fits" | "tight" | "loose"; parts: number }

export function answerFit(partId: string, said: { fit: string; said: number | "tight" | "loose"; export_id?: string }): Promise<FitKept> {
  return post(partUrl(partId, "fit-room"), said)
}

export function undoFit(partId: string, id: string): Promise<{ undone: boolean }> {
  return post(partUrl(partId, "fit-room"), { undo: id })
}

/** The first parts of a new system, until its test print is answered. */
export interface FirstSet {
  /** All of them together, once they are built, and until then the way somebody picked. */
  picture?: string
  picked?: string
  test: string | null
  parts: { name: string; many: number; picture?: string; tries?: { of: "gap" | "catch"; values: number[] }[] }[]
}

/** Keeps the way somebody picked. Their agent hears of it with the next message. */
export function pickJoint(projectId: string, name: string): Promise<{ picked: string }> {
  return post(projectUrl(projectId, "joint"), { name })
}

export interface WhatIsKnown {
  title: string
  under?: string
  rows: { what: string; value: string; note?: string }[]
  open_title: string
  open: { what: string; value: string; note?: string }[]
  picture: { url: string; width: number; height: number; says: string }
}

/** A thing somebody has, drawn with the places where something can hold on: see `HoldsWhere`. */
export interface BaseThing {
  name: string
  rows: { what: string; value: string; note: string }[]
  /** The size nurb asks for next, which is also a card in the chat. */
  need: { id: string; what: string; measure: string; why: string; unit: "mm" | "in"; guess_mm: number } | null
  picture: { url: string; width: number; height: number; says: string }
}

export function absolute(url: string): string {
  return base && url.startsWith("/") ? base + url : url
}

/**
 * A refusal the server answered with. The message stays the server's own sentence,
 * and the status rides along so a caller can tell a gone project from an outage.
 */
export class ApiError extends Error {
  status: number
  /** One word for what is wrong, where the server gives one: a board does. */
  why?: string

  /** What nurb's agent can be asked to do about it. */
  ask?: string

  constructor(message: string, status: number, why?: string, ask?: string) {
    super(message)
    this.ask = ask
    this.name = "ApiError"
    this.status = status
    this.why = why
  }
}

// Every refusal is a sentence the server wrote for the person reading it, so it is
// passed through rather than replaced with a status code.
async function refusal(res: Response, fallback: string): Promise<ApiError> {
  const text = (await res.text()).trim()
  try {
    const said = JSON.parse(text) as { error?: string; why?: string; ask?: string }
    if (said.error) return new ApiError(said.error, res.status, said.why, said.ask)
  } catch {
    // Not every failure gets as far as the json writer.
  }
  return new ApiError(text || fallback, res.status)
}

async function get<T>(url: string): Promise<T> {
  const res = await fetch(base + url)
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
  return (await res.json()) as T
}

async function post<T>(url: string, body: unknown, signal?: AbortSignal): Promise<T> {
  const res = await fetch(base + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal,
  })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
  return (await res.json()) as T
}

const partUrl = (id: string, tail: string) => `/api/parts/${encodeURIComponent(id)}/${tail}`
const projectUrl = (id: string, tail: string) => `/api/projects/${encodeURIComponent(id)}/${tail}`

export function fetchLibraryMessages(): Promise<Message[]> {
  return get("/api/library/messages")
}

export function fetchProjects(): Promise<{ at?: number; projects: ProjectSummary[]; /** Somebody can make a system. */ systems?: boolean }> {
  return get("/api/projects")
}

/** One project. Naming a part narrows the transcript to that part's conversation. */
export function fetchProject(id: string, part?: string): Promise<Project> {
  const tail = part === undefined ? "" : `?part=${encodeURIComponent(part)}`
  return get(`/api/projects/${encodeURIComponent(id)}${tail}`)
}

/** Every part in the library, whichever project holds it. */
export function listParts(): Promise<{ at?: number; parts: LibraryPart[] }> {
  return get("/api/parts?view=cards")
}

export function buildWithParams(
  partId: string,
  values: Params,
  signal?: AbortSignal,
  expected?: string | null,
  attempt?: string,
  /** Those that were typed or picked, and are the part's only once they are saved. */
  typed?: string[]
): Promise<{ build: PartBuild }> {
  return post(partUrl(partId, "params"), { values, expected_revision_id: expected, attempt, ...(typed?.length && { typed }) }, signal)
}

/** Put the list of the part's sizes in its chat. nurb knows them, so no AI is asked. */
export function listSizes(partId: string): Promise<unknown> {
  return post(partUrl(partId, "sizes"), {})
}

/** Back to the saved sizes, when somebody leaves a part or opens one that was left at a size nurb didn't save. */
export function letGo(partId: string): Promise<unknown> {
  return post(partUrl(partId, "params/let-go"), {})
}

/** A newer size is waiting: the engine stops checking the one this attempt was for. */
export function callOffParams(partId: string, attempt: string): Promise<unknown> {
  return post(partUrl(partId, "params/call-off"), { attempt })
}

/** Somebody opened this part, so the engine gets ready for its first change. */
export function openPart(partId: string): Promise<unknown> {
  return post(partUrl(partId, "open"), {})
}

/** Somebody stopped this attempt: it ends, also where it has not begun, and nothing of it is saved. */
export function stopAttempt(partId: string, attempt: string): Promise<unknown> {
  return post(partUrl(partId, "params/call-off"), { attempt, stop: true })
}

// A legacy host accepts the same payload on the original paths without checking the size.
async function checkedSave<T>(partId: string, action: "apply" | "variants", body: unknown): Promise<T> {
  try {
    return await post<T>(partUrl(partId, `checked/${action}`), body)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404 && error.message === "Not Found") {
      throw new ApiError("Not saved. Update nurb on the computer building this part so it can check these values.", 404)
    }
    throw error
  }
}

export function applyParams(partId: string, values: Params, expected?: string | null, trying?: Params): Promise<ApplyResult> {
  return checkedSave(partId, "apply", { values, expected_revision_id: expected, ...(trying && { trying }) })
}

export type SizeSaved =
  | { revision_id: string; change: SavedChange | null }
  /** "check" is a size that breaks something, "moved" one that is no longer what it was, "tied" one worked out from another, "stopped" that this page asked for. */
  | { refused: string; why: "check" | "moved" | "tied" | "slow" | "stopped"; now?: SavedChange["from"] }

export interface SizeAsked {
  name: string
  value: SavedChange["to"]
  was: SavedChange["from"]
  variant?: string | null
  /** Everything else on the page that is not saved. */
  trying?: Params
  undo?: boolean
  /** Of what is being tried, the sizes that were typed or picked and not saved. */
  typed?: string[]
  /** Names this save, to stop it by. */
  attempt?: string
}

/** Save one size on the part as it is by then. It says what it was, so nothing else has to have stood still. */
export async function saveSize(partId: string, asked: SizeAsked): Promise<SizeSaved> {
  try {
    return await post(partUrl(partId, "size"), asked)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404 && error.message === "Not Found") {
      return { refused: "Update nurb on the computer building this part, so it can save sizes from here.", why: "tied" }
    }
    throw error
  }
}

/** The size closest to one that was refused that does work, or null. It takes a few builds. */
export async function nearestSize(partId: string, asked: SizeAsked & { grid?: number }): Promise<number | null> {
  return (await post<{ value: number | null }>(partUrl(partId, "size/nearest"), asked)).value
}

/** Save the slider values under a name on the part, replacing a variant of that name, or refusing one when it is a `fresh` name. */
export function saveVariant(partId: string, name: string, values: Params, fresh = false): Promise<{ name: string; values: Params; warning?: string }> {
  return checkedSave(partId, "variants", { name, values, ...(fresh && { new: true }) })
}

export async function renameVariant(partId: string, name: string, to: string): Promise<{ name: string }> {
  const res = await fetch(base + partUrl(partId, `variants/${encodeURIComponent(name)}`), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: to }),
  })
  if (!res.ok) throw await refusal(res, `${name} was not renamed.`)
  return res.json()
}

export async function deleteVariant(partId: string, name: string): Promise<void> {
  const url = partUrl(partId, `variants/${encodeURIComponent(name)}`)
  const res = await fetch(base + url, { method: "DELETE" })
  if (!res.ok) throw await refusal(res, `${name} was not deleted.`)
}

/** Every saved revision of the part, newest first. */
export function fetchRevisions(partId: string): Promise<{ revisions: RevisionEntry[] }> {
  return get(partUrl(partId, "revisions"))
}

/** One earlier revision, to look at. Reading it builds nothing. */
export function fetchRevision(partId: string, revisionId: string): Promise<RevisionView> {
  return get(partUrl(partId, `revisions/${encodeURIComponent(revisionId)}`))
}

/** Bring an earlier revision back as a new one. `expected` is the revision the page
 * showed as current; if another edit landed since, the server refuses with a 409. */
export function restoreRevision(partId: string, revisionId: string, expected: string | null,
  choice?: { parameter: string; comparison_key: string }
): Promise<RestoreResult> {
  return post(partUrl(partId, `revisions/${encodeURIComponent(revisionId)}/${choice ? "reapply" : "restore"}`), {
    ...choice,
    expected_revision_id: expected,
  })
}

/** Every part and shared file back as it stood at one chat message, each as a new revision on top. */
export function restoreToMessage(
  projectId: string,
  messageId: string
): Promise<{ restored: string[]; made_later: string[]; rebuilding: string[] }> {
  return post(`/api/projects/${encodeURIComponent(projectId)}/messages/${encodeURIComponent(messageId)}/restore`, {})
}

/** The file, and the server's one line about what is in it: how many parts went on the
 * plate, and which print settings rode along or why none did. */
export async function exportPart(
  partId: string,
  format: ExportFormat,
  values: Params
): Promise<{ blob: Blob; note: string | null }> {
  const res = await fetch(base + partUrl(partId, "export"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ format, values }),
  })
  if (!res.ok) throw await refusal(res, "The download did not finish.")
  return { blob: await res.blob(), note: res.headers.get("X-Nurb-Print-Settings") }
}

export const makingOf = (part: Part | null | undefined): Making | null => part?.build?.stats?.making ?? null

/** Is there nothing to print here? */
export const unprinted = (part: Part | null | undefined): boolean => makingOf(part)?.printed === 0

/** Is there nothing to print in the whole project? Only once every design in it has said so. */
export function nothingPrints(parts: Part[]): boolean {
  const active = parts.filter((p) => !p.archived)
  const designs = (active.length ? active : parts).filter((p) => p.source !== null)
  return designs.length > 0 && designs.every(unprinted)
}

/** Whether there is anything to put together: several pieces, or one with hardware to put in.
 * The build says so with its shape. One from before it did is judged by what it lists. */
export function assembles(part: Part): boolean {
  const stats = part.build?.stats
  return (stats?.assembles as boolean | undefined) ?? (!!stats?.hardware?.length || !!stats?.joint || !!part.uses?.length)
}

/** An assembly's flat-pack instructions as a PDF, drawn by the engine from its build:
 * the parts, a step per part bottom up, and the finished thing. */
export async function exportInstructions(partId: string, values: Params): Promise<{ blob: Blob; filename: string }> {
  const res = await fetch(base + partUrl(partId, "instructions"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values }),
  })
  if (!res.ok) throw await refusal(res, "The instructions did not finish.")
  const named = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")
  return { blob: await res.blob(), filename: named?.[1] ?? "instructions.pdf" }
}

/** One kind of sheet the panels come from, and what the person has said about theirs. */
export interface SheetStock {
  material: string
  /** What the design is drawn for, in mm and in words. */
  thick: number
  said: string
  /** The size of a whole sheet, and whether nurb guessed it. */
  sheet: string
  sheet_guess: boolean
  /** A board like a 2×4 comes as wide as it is, so its size is how long it is. */
  thing?: "sheet" | "board"
  /** What theirs measures, or null when nobody has. */
  measured: string | null
  differs: boolean
}

export interface SheetSizes {
  unit: "in" | "mm"
  /** The width of the cut, and whose it is. */
  blade: { said: string; guess: boolean; saw: string | null }
  /** The saw to show, by its drawing. No name while nobody has said which one they have. */
  saw: { name: string | null; kind: string; takes: string | null }
  stocks: SheetStock[]
}

/** The panels laid out on sheets. Every size is in words already, the ones the printed cut list has. */
export interface SheetPlan extends SheetSizes {
  panels: { letter: string; name: string; count: number; size: string; material: string; drawing: boolean }[]
  sheets: {
    number: number
    material: string
    thick: number
    thing?: "sheet" | "board"
    /** In mm: along the grain, and across it. */
    size: [number, number]
    pieces: { letter: string; u: number; v: number; along: number; across: number; size: string }[]
    /** Where the cuts across the whole sheet go, in mm from its left end. */
    cuts: number[]
    /** How far each of them is from the left end, or from the cut before it, as the printed page says it. */
    across: string[]
    /** Which other cuts there are. `trims` is by letter. */
    rips: boolean
    lengths: boolean
    trims: string[]
    /** Is there a cut that a small table saw can't take? */
    wide: boolean
    /** The board that the last cut across leaves whole, from `at` mm to the end. */
    left: { at: number; size: string } | null
    /** The biggest board left of a sheet that is all but used up, and how many paint stirrers it makes. */
    strip?: { size: string; stirrers: number } | null
    notes: string[]
  }[]
}

/** The checked plan, or why there is no cut list, with the sizes to change either way. */
export function fetchSheets(partId: string, values: Params, signal?: AbortSignal): Promise<{ plan: SheetPlan } | ({ refused: string[] } & SheetSizes)> {
  return post(partUrl(partId, "sheets"), { values }, signal)
}

/** Keeps a thickness, a saw, its blade width and widest cut, sheet size, width of a laser’s cut, its cutting area a cutting machine's mat, or a CNC router's bit, room in joints or reach on the person's list. For a thickness it also answers with
 * the size in the design to change, or none when no one size sets it. */
export function setSheetSize(partId: string, values: Params, sent: { kind: "thickness" | "blade" | "saw" | "rip" | "sheet" | "kerf" | "area" | "mat" | "bit" | "room" | "reach" | "model" | /** Which of their routers it is for, by its name as the size. */ "router"; size: string; material?: string; saw?: string | null; /** Whose model it is, with its name as the size. */ way?: "laser" | "cnc" | "cutter"; /** The unit Make showed when it was picked. */ shown_in?: "in" | "mm" }): Promise<{ saved: true; param?: string | null; value?: number | null; /** The design stopped building at that thickness. */ broke?: boolean }> {
  return post(partUrl(partId, "sheets/size"), { values, ...sent })
}

/** The machine on the person's list: the program its maker names for it, or null when nurb has no page that says one,
 * and the models to pick from while nobody knows which it is. */
interface OwnMachine {
  name: string | null
  guess: boolean
  program: string | null
  models: string[] | null
}

/** One material the laser cuts, and what the person has said about theirs. */
export interface LaserStock extends SheetStock {
  /** How wide the laser's cut is in it, and whether nobody has measured that. */
  kerf: string
  kerf_guess: boolean
}

export interface LaserSizes {
  unit: "in" | "mm"
  /** What it reaches, and whether nurb guessed it. */
  laser: OwnMachine & { area: string }
  /** The materials nurb makes a file for. One it refuses is left out. */
  stocks: LaserStock[]
}

/** The pieces laid out for the laser. Paths are in mm, seen from above, with y down. */
export interface LaserPlan extends LaserSizes {
  /** Does something go into something, so that the thickness has to be right? */
  joined: boolean
  pieces: { letter: string; name: string; count: number; size: string; /** The size to tell it by, in fractions or whole mm. */ about: string; material: string; engraved: boolean }[]
  sheets: {
    number: number
    material: string
    thick: number
    size: [number, number]
    pieces: { letter: string; path: string; engraved: string; /** x, y, wide, tall. */ box: [number, number, number, number]; /** The middle of its biggest clear place, and how far that is from any line. */ label: [number, number, number] }[]
    /** What each color in the file is for, in the order to burn them. */
    colors: { kind: "engrave" | "score" | "inside" | "outside"; color: string }[]
    /** What the laser's program says it measures, with all of it selected. */
    selected: string
    notes: string[]
  }[]
}

/** The checked laser files, or why there are none, with the sizes to change either way. */
export function fetchLaser(partId: string, values: Params, signal?: AbortSignal): Promise<{ plan: LaserPlan } | ({ refused: string[] } & LaserSizes)> {
  return post(partUrl(partId, "laser"), { values }, signal)
}

/** One sheet as an SVG for the laser's program, or the fit test for a material. */
export async function exportLaser(partId: string, values: Params, what: { sheet: number } | { test: string }): Promise<{ blob: Blob; filename: string }> {
  const res = await fetch(base + partUrl(partId, "laser/file"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values, ...what }),
  })
  if (!res.ok) throw await refusal(res, "The laser file did not finish.")
  const named = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")
  return { blob: await res.blob(), filename: named?.[1] ?? "laser.svg" }
}

export interface CncSizes {
  unit: "in" | "mm"
  /** How far the router reaches and how wide its bit is, and whether nurb guessed each. */
  machine: OwnMachine & { area: string; bit: string; bit_guess: boolean; /** How much looser than drawn a joint is. */ room: string; /** A Shaper Origin, which is held in the hand: a file for each piece, and no sheets. */ origin?: true; /** Every router on their list, when there are several to pick from. */ choice?: string[] }
  stocks: { material: string; thick: number; said: string; measured: string | null; differs: boolean; sheet: string; sheet_guess: boolean }[]
}

/** What a Shaper Origin does in one file, in the order to cut it, with how deep each goes. */
export interface OriginCut { kind: "pocket" | "groove" | "hole" | "drill" | "outline"; deep: string | null; count: number }

/** A USB stick that is plugged in. */
export interface Stick { path: string; name: string; /** FAT32, which is all that a Shaper Origin reads. */ fat: boolean; read_only: boolean }

export async function fetchSticks(signal?: AbortSignal): Promise<Stick[]> {
  const res = await fetch(`${base}/api/sticks`, { signal })
  if (!res.ok) throw await refusal(res, "nurb could not look for USB sticks.")
  return (await res.json()).sticks
}

/** Saves every file for a Shaper Origin on that stick. */
export const saveOnStick = (partId: string, values: Params, stick: string): Promise<{ stick: string; files: number }> => post(partUrl(partId, "cnc/stick"), { values, stick })

/** The pieces laid out for a CNC router. Paths are in mm, seen from above, with y down. */
export interface CncPlan extends CncSizes {
  /** Does something fit into something, so that its corners are cleared? */
  joined: boolean
  /** One for each different piece, only for a Shaper Origin. `sheets` are then the pieces of each material. */
  files?: { number: number; /** The number of the one in `sheets` it is drawn in. */ sheet: number; letter: string; count: number; cuts: OriginCut[] }[]
  pieces: { letter: string; name: string; count: number; size: string; about: string; material: string }[]
  sheets: {
    number: number
    material: string
    thick: number
    size: [number, number]
    pieces: { letter: string; path: string; pocket: string; /** x, y, wide, tall. */ box: [number, number, number, number]; /** Where the letter goes, and the room there. */ label: [number, number, number] }[]
    /** The kinds of line in the file, in the order to cut them. */
    kinds: ("pocket" | "drill" | "inside" | "outside" | "groove" | "hole" | "outline")[]
    deep: string | null
    /** What the CAM program says it all measures. */
    selected: string
    notes: string[]
  }[]
}

/** The checked files for a CNC router, or why there are none. */
export function fetchCnc(partId: string, values: Params, signal?: AbortSignal): Promise<{ plan: CncPlan } | ({ refused: string[] } & CncSizes)> {
  return post(partUrl(partId, "cnc"), { values }, signal)
}

/** One sheet as an SVG for the person's CAM program. */
export async function exportCnc(partId: string, values: Params, sheet: number): Promise<{ blob: Blob; filename: string }> {
  const res = await fetch(base + partUrl(partId, "cnc/file"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values, sheet }),
  })
  if (!res.ok) throw await refusal(res, "The CNC file did not finish.")
  const named = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")
  return { blob: await res.blob(), filename: named?.[1] ?? "cnc.svg" }
}

export interface CutterSizes {
  unit: "in" | "mm"
  /** The mat they have, and whether nurb guessed it. */
  machine: OwnMachine & { mat: string }
  /** Each material, with the color it has on the mat and in the file. */
  stocks: { material: string; color: string; sheet: string; sheet_guess: boolean }[]
}

/** The pieces laid out on a cutting machine's mat. Paths are in mm, seen from above, with y down. */
export interface CutterPlan extends CutterSizes {
  pieces: { letter: string; name: string; count: number; size: string; about: string; material: string }[]
  sheets: {
    number: number
    /** Whether the person's machine is a Cricut, whose program turns iron-on over by the material picked in it. */
    cricut: boolean
    material: string
    color: string
    /** Iron-on: the machine's program turns it over, so it is drawn here the way it lies on the mat. The file is not. */
    mirrored: boolean
    /** The mat, the material in its corner, and how far in from that corner the pieces' own page starts. */
    mat: [number, number]
    lies: [number, number]
    at: number
    pieces: { letter: string; path: string; /** Lines to fold on, open. */ folds: string; /** x, y, wide, tall. */ box: [number, number, number, number] }[]
    folds: boolean
    /** What the machine's program says it measures. */
    selected: string
    notes: string[]
    /** Where each piece goes on the color under it, once it is cut. */
    places: string[]
  }[]
}

/** The checked files for a cutting machine, or why there are none. */
export function fetchCutter(partId: string, values: Params, signal?: AbortSignal): Promise<{ plan: CutterPlan } | ({ refused: string[] } & CutterSizes)> {
  return post(partUrl(partId, "cutter"), { values }, signal)
}

/** One mat as an SVG for the machine's program. */
export async function exportCutter(partId: string, values: Params, sheet: number): Promise<{ blob: Blob; filename: string }> {
  const res = await fetch(base + partUrl(partId, "cutter/file"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values, sheet }),
  })
  if (!res.ok) throw await refusal(res, "The cutting file did not finish.")
  const named = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")
  return { blob: await res.blob(), filename: named?.[1] ?? "cut.svg" }
}

export type LeatherWay = "paper" | "laser" | "cutter" | "die"

/** The flat pieces of leather. Paths are in mm, seen from the smooth side, with y down. */
export interface LeatherPlan {
  unit: "in" | "mm"
  size: [number, number]
  pieces: { letter: string; name: string; count: number; size: string; about: string; material: string; holes: number; /** Its holes are made once it is formed. */ after: boolean }[]
  laid: { letter: string; path: string; folds: string; /** x, y, radius. */ holes: [number, number, number][]; box: [number, number, number, number]; label: [number, number, number] }[]
  /** Only the machines on their list. */
  machines: Partial<Record<"laser" | "cutter", { name: string; sheets: number } | { refused: string[] }>>
}

/** The flat pieces, or why there is no pattern. */
export function fetchLeather(partId: string, values: Params, signal?: AbortSignal): Promise<{ plan: LeatherPlan } | { refused: string[] }> {
  return post(partUrl(partId, "leather"), { values }, signal)
}

/** One file to cut leather by. */
export async function exportLeather(partId: string, values: Params, way: LeatherWay, more: { sheet?: number; paper?: "letter" | "a4" } = {}): Promise<{ blob: Blob; filename: string }> {
  const res = await fetch(base + partUrl(partId, "leather/file"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values, way, ...more }),
  })
  if (!res.ok) throw await refusal(res, "The file did not finish.")
  const named = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")
  return { blob: await res.blob(), filename: named?.[1] ?? "leather.pdf" }
}

/** The cut list as a PDF. */
export async function exportCutList(partId: string, values: Params, paper: "letter" | "a4"): Promise<{ blob: Blob; filename: string }> {
  const res = await fetch(base + partUrl(partId, "sheets/pdf"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values, paper }),
  })
  if (!res.ok) throw await refusal(res, "The cut list did not finish.")
  const named = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")
  return { blob: await res.blob(), filename: named?.[1] ?? "cut list.pdf" }
}

/** A flat piece a cutting service makes, with every size in words already. */
export interface OrderPiece {
  name: string
  count: number
  material: string
  /** Why there is no file for it. The rest is missing then. */
  refused?: string
  /** The same in a few words, when there are some. */
  short?: string
  size?: string
  /** The size to tell it by, rounded and without its unit. */
  about?: string
  thick?: string
  /** What the file can't say, like a countersink to ask for. */
  notes?: string[]
  /** The services whose published limits it is inside of. */
  fits?: string[]
  /** What is outside a service's limits. */
  wrong?: string[]
  /** Who doesn't sell it, when another does. */
  other?: string[]
  /** What nobody publishes, so nobody checked it. */
  unknown?: string[]
  /** The day somebody read those limits: "23 Dec 2026", and as "2026-12-23". */
  read?: string
  read_on?: string
  /** All of that in parts. "unlisted" is a material or a thickness a service doesn't have, "no_limits" one nobody
   * has limits for, with its name as the text, and "thickness" a piece whose material says another one. */
  answers?: { is: "fits" | "wrong" | "unlisted" | "unknown" | "no_limits" | "thickness"; service: string | null; text: string }[]
}

export function fetchOrder(partId: string, values: Params, signal?: AbortSignal): Promise<{ unit: "in" | "mm"; pieces: OrderPiece[]; /** All of them lying flat, for the stage. */ glb_url?: string }> {
  return post(partUrl(partId, "order"), { values }, signal)
}

/** One ordered piece as the DXF to upload, or with `paper` as a PDF at true size. Paper without a name is every piece in
 * one PDF, and `left` says why one is not in it. */
export async function exportOrder(partId: string, values: Params, { name, paper }: { name?: string; paper?: "letter" | "a4" }): Promise<{ blob: Blob; filename: string; left: string | null }> {
  const res = await fetch(base + partUrl(partId, "order/file"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values, name, paper }),
  })
  if (!res.ok) throw await refusal(res, "The file did not finish.")
  const header = res.headers.get("Content-Disposition") ?? ""
  // A name in other letters comes beside a plain one that has lost them.
  const full = /filename\*=UTF-8''([^;]+)/.exec(header)?.[1]
  const filename = full ? decodeURIComponent(full) : /filename="([^"]+)"/.exec(header)?.[1]
  const left = res.headers.get("X-Nurb-Left-Out")
  return { blob: await res.blob(), filename: filename ?? (paper ? "on paper.pdf" : "piece.dxf"), left: left && decodeURIComponent(left) }
}

/** The circuit board of a design, for the step in which somebody orders it. One that can't be made has `refused` and little else. */
export interface OwnBoard {
  size: [number, number]
  /** Where its pictures are. */
  pictures: string
  refused?: { why: string; size: [number, number] | null; part: string | null }
  number?: number
  file?: string
  saved?: boolean
  /** The company it is ordered at, empty when nobody said which, and null when it isn't. */
  ordered?: string | null
  /** The newest file of another board, when there is none of this one. */
  before?: { number: number; ordered: boolean; file: string; said: string; now: string } | null
  words?: string[]
  corners?: number
  holes?: number
  thick?: number
  rows?: string[]
  pins?: number[]
  /** The places where a thing's own wires are soldered in, by the word printed there. */
  wires?: string[]
  missing?: string | null
  makers?: { name: string; url: string; color: "green" | "purple"; count: string; choose: string; us: { time: string; way: string; tax: string; price: string } }[]
}

export const fetchOwnBoard = (partId: string, values: Params) => post<OwnBoard>(partUrl(partId, "own-board"), { values })

/** That board from above, small, for a list. */
export const boardPicture = (part: Part, dark: boolean) => absolute(partUrl(part.id, `own-board/${part.build!.id}/front.png?w=240&h=240&theme=${dark ? "dark" : "light"}`))

/** The ZIP a company makes the board from, checked before it is handed out. */
export async function saveOwnBoard(partId: string, values: Params): Promise<{ blob: Blob; filename: string }> {
  const res = await fetch(base + partUrl(partId, "own-board/save"), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ values }) })
  if (!res.ok) throw await refusal(res, "The file did not finish.")
  return { blob: await res.blob(), filename: /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? "board.zip" }
}

/** Marks a board as ordered. With `back`, the whole project goes back to the day its file was saved. */
export const orderedOwnBoard = (partId: string, sent: { number: number; maker: string; back?: boolean }) => post<{ number: number }>(partUrl(partId, "own-board/ordered"), sent)

/** One thing a part prints as, and how it lies on the bed. */
export interface PrintPiece {
  /** The part it is, which for an assembly is one of its pieces. */
  id: string
  name: string
  /** What the assembly steps call it: "Shelf B" beside another shelf. Null for pieces that never join. */
  label: string | null
  /** What points up as it prints, in the part's own axes. */
  up: [number, number, number]
  /** Why it can only print the way it was designed. */
  fixed: string | null
  size: [number, number, number]
  /** Needs supports: "on" when the print file turns them on, "off" when that is left to the person. */
  supports: "on" | "off" | null
  too_big: boolean
  /** From the shape alone. */
  grams: number
}

/** A part as its Print view shows it: see `_print_in_process` in the engine. */
export interface PrintBed {
  bed: [number, number]
  /** The slicer that writes print settings into the file, or null when nothing can. */
  arranger: string | null
  pieces: PrintPiece[]
  /** What the part is made for and shown with, which is not printed. A count of 0 is "some". */
  beside: { name: string; count: number }[]
  /** Whether the pieces print together, as assembled. Left out where there is nothing to pick. */
  in_place?: boolean
  /** How many sets of plates one color each comes to. */
  colors: number
  plates: (Purging & { pieces: number[]; colors: (string | null)[]; nozzle?: string | null; glb_url: string })[]
  /** How many files the plates come to when they go out apart: one for each color or nozzle. */
  files?: number
  /** The pieces a finer nozzle prints sharper. Null when it would change nothing. */
  finer?: { nozzle: string; now: string; on: boolean; offered: boolean; pieces: number[] } | null
  price: SliceResult | null
}

/** A finer nozzle for small letters: which, how many pieces it helps, and whether they have it. */
export interface FinerNozzle {
  nozzle: string
  now: string
  count: number
}

/** How much longer that takes, and the smallest letters drawn with each nozzle, the usual one first. */
export interface FinerOffer {
  longer: string
  pictures: [string, string] | null
}

export function fetchPartFiner(partId: string, values: Params): Promise<{ offer: FinerOffer | null }> {
  return post(partUrl(partId, "print/finer"), { values })
}

export function fetchProjectFiner(projectId: string): Promise<{ offer: FinerOffer | null }> {
  return post(projectUrl(projectId, "plate/finer"), {})
}

/** Yes, no for good, or back on one nozzle. For the whole project, its plate and each part's Print. */
export function chooseFiner(projectId: string, choice: "yes" | "no" | "back", count: number, part?: string): Promise<unknown> {
  return post(projectUrl(projectId, "plate/finer/choice"), { choice, count, part })
}

/** With `along` the parts it can't be used without lie on the same plates. */
export function fetchPrintBed(partId: string, values: Params, byColor: boolean, along: boolean, signal?: AbortSignal): Promise<PrintBed> {
  return post(partUrl(partId, "print"), { values, by_color: byColor, ...(along && { along }) }, signal)
}

/** What every color's plate, or every nozzle's, costs together. */
export function slicePrintBed(partId: string, values: Params, byColor: boolean, along: boolean): Promise<SliceResult> {
  return post(partUrl(partId, "print/slice"), { values, by_color: byColor, ...(along && { along }) })
}

/** One of the files as a 3MF: a color's plate, or everything one nozzle prints. */
export function exportPrintFile(partId: string, values: Params, plate: number, byColor: boolean, along: boolean) {
  return file(partUrl(partId, "print/export"), { values, plate, by_color: byColor, ...(along && { along }) })
}

/** Where a change by hand can go, once nurb has worked it out, or why it can't. */
export type HandPlan =
  | { refused: string }
  | {
      id: string
      part_id: string
      part: string
      /** A size that fits, to start from. */
      size: number
      /** The clicked thing is one of a row that a count makes. Which one to follow when the count changes. */
      asks: { param: string; count: number; options: { id: string; say: string }[] }[]
    }

export type HandResult =
  /** `size` is when another size may do. */
  | { refused: string; size?: boolean }
  | {
      part_id: string
      revision_id: string
      /** The revision to go back to. */
      before: string
      /** The setting that holds its size. */
      param: string
      /** Checks that passed before it and fail now. */
      problems: string[]
      /** What would fail at another size. */
      later: { param: string; value: number; message: string }[]
    }

export function planByHand(
  partId: string,
  asked: { kind: "round" | "hole"; at: number[]; normal: number[]; values: Params; piece?: string; attempt?: string }
): Promise<HandPlan> {
  return post(partUrl(partId, "hand/plan"), asked)
}

export function changeByHand(partId: string, asked: { plan: string; size: number; stay: Record<string, string> }): Promise<HandResult> {
  return post(partUrl(partId, "hand"), asked)
}

/** Lays a part on the flat side that faces `normal`, as it stands with `up` pointing up, or
 * back the way it was designed for null. */
export function setPrintSide(partId: string, side: { normal: number[]; up: number[] } | null): Promise<{ side: number[] | null }> {
  return post(partUrl(partId, "side"), side ?? { normal: null })
}

/** Prints an assembly as assembled, or as separate pieces. Its card remembers it. */
export function setPrintInPlace(partId: string, inPlace: boolean): Promise<{ in_place: boolean }> {
  return post(partUrl(partId, "in-place"), { in_place: inPlace })
}

/** A step of putting a part together: what the PDF prints, for the page to show. */
/** Where somebody is in the steps of a design, on this computer or on their phone. */
export interface Place {
  step: string
  /** The number people read. The first pages have none. */
  n?: number
  of?: number
  end?: "first" | "last"
  /** It is done at the computer, and a phone went there. */
  computer?: boolean
  /** The code went on the board while they were at that step. */
  coded?: boolean
  /** When, by the engine's clock. */
  moved: number
}

export interface AssemblyStep {
  /** Its name, which stays while others come and go before it. */
  id?: string
  /** The step's number, or what the page is: Parts, Hardware, Done. */
  heading: string
  text: string
  /** A second, smaller sentence: how the hands do it. */
  more?: string
  /** Why this step can't be done as the thing is designed. */
  wrong?: string
  /** `fits` for one that is drawn to the room it gets: ask for it with `w` and `h`. */
  pictures: { url: string; label: string; fits?: boolean }[]
  /** The number of the wire this step connects, as `AssemblyPlan.wires` has it. */
  wire?: number
  /** Every wire this step is about: two that go in together, or all that are soldered in it. None while they are being cut. */
  wires?: number[]
  /** How many joints are made in it, for its button. */
  joints?: number
  /** What stands in place of its words while somebody compares a joint with a good and a bad one. That is its second picture. */
  compare?: { text: string; more: string }
  /** Its one wire can be drawn onto the picture: `fetchWay` has the way. */
  draws?: boolean
  /** What a wiring picture shows, in words. */
  says?: string
  /** The step that puts the code on the board. The page has its own picture and button for it. */
  code?: boolean
  /** The step in which somebody orders the design's own circuit board, with screens of its own. */
  board?: boolean
  /** That board is in somebody's hand for the first time, so this is where they see whether everything fits. */
  arrived?: boolean
  /** What nurb checks on the real board before the next step. */
  check?: WireCheck
  /** A servo that turns to where its arm goes on, by its name in the design. nurb holds it there until the step where USB comes out. */
  turn?: { device: string; at: number }
  /** The step where somebody sees the first drink. */
  watch?: WatchStep
  /** A step of the first try of something that drives. */
  first?: FirstStep
  /** The step where somebody tries it, in the project’s own words: what to do, what happens then, and the state its board says for it. Empty when the design doesn’t say. */
  try?: string[]
  /** The step where somebody holds a soil sensor in dry and in wet soil: the name its board says the number under. */
  feels?: string
  hardware: { url: string; count: number; name: string }[]
  /** The names of what goes on in this step, as `AssemblyPlan.needs` and the hardware list say them. */
  uses: string[]
  /** What to get ready, on the first page of a thing that is not all printed: one for each picture. */
  groups?: { title: string; text: string; /** The step's `things` stand here, each with its own picture. */ each?: boolean }[]
  things?: { url?: string; count: number; name: string }[]
  /** Questions somebody has at this step and their answers, under its picture. */
  notes?: { title: string; text: string }[]
  /** What to pick up for it: "Drill, 7/64 in bit, screwdriver". */
  use?: string
  /** It says what to try before somebody uses the thing, so it stays a page of its own. */
  careful?: boolean
}

/** What the page needs to show a drink: the wire that tests the pump, the words on its button, and the way of the water on the step's picture. */
export interface WatchStep {
  wire: number
  run: string
  /** What starts it again once the glass is full. */
  again?: string
  flow?: { d: string; width: number; height: number }
}

/** Where things are on one picture of the first try, in its own pixels. What the case hides isn't there. */
export interface FirstMark {
  width: number
  height: number
  /** Which wheel is in front. */
  side: "left" | "right"
  battery?: [number, number]
  button?: [number, number]
  usb?: [number, number]
  /** The socket is on the other side, and `usb` is where the cable goes behind the robot. */
  behind?: boolean
  stand?: [number, number]
  /** Its face, where the design has a screen that looks ahead: the left top, right top and left bottom corner. */
  face?: [[number, number], [number, number], [number, number]]
  /** Over that wheel, the way it turns when it goes forward. */
  arrow: [number, number][]
  /** On the floor, from each wheel back along the way it came. */
  tracks?: [number, number][][]
}

/** One of the four steps in which something that drives moves for the first time. */
export interface FirstStep {
  is: "stand" | "wheels" | "code" | "drive"
  /** Where its switch is, in a sentence, and where its button is when only the board has one. */
  switch?: string
  button?: string
  marks: FirstMark[]
}

/** A motor of it, in the order nurb's test turns them, and which wheel the person saw then. */
export interface FirstTurn {
  motor: string
  wheel?: string
  forward?: boolean
}

/** A thing the job takes. A count of 0 is "some". */
export interface Needed {
  name: string
  count: number
  /** Only in a thing that is not all printed. */
  how?: MadeRow["how"] | "printed"
  material?: string
  letter?: string
  /** What it is cut with, when that isn’t what others have for it. */
  tool?: string
}

export interface AssemblyPlan {
  title: string
  place?: Place | null
  steps: AssemblyStep[]
  needs: { pieces: Needed[]; things: Needed[] }
  /** Every wire of a thing with electronics, under the part it comes from. */
  wires?: WireGroup[]
  /** Why there are no steps: a check of the wiring fails. */
  trouble?: string
  /** Where to ask how the pieces move, and for their shapes. */
  moves?: string
  shapes?: string
  /** What those belong to. It stays the same when the very same design is built again. */
  moving?: string
}

/** A step where nurb looks at the board on the desk: a sensor feels, a motor runs for a moment, the cable comes out. */
export interface WireCheck {
  test: "feel" | "pressed" | "nudge" | "turn" | "unplug"
  /** The wire that made the test possible, for `testWire`. */
  wire?: number
  /** Wires to look at when it fails. */
  wires?: number[]
  /** The numbers of the steps that put this part in, as `AssemblyStep.wire` has them. */
  part?: number[]
  /** Nothing in the design can do harm when this never works, so somebody may go on without it. */
  harmless?: boolean
  /** What each picture of the step shows: the USB plug out or in, or the sensor in water. */
  looks: ("out" | "in" | "water")[]
  /** A line and a smaller one for each state. */
  states: Record<string, [string, string]>
  /** The words over the readings before and after, for a sensor that feels water. */
  wet?: [string, string]
  /** The button that runs a motor. */
  run?: string
}

/** A motor that a person can run for half a second, or a servo that turns and is held there, and what to say meanwhile. */
export interface Motor {
  wire: number
  /** The servo to turn instead, by its name in the design. */
  servo?: string
  /** "Run the pump" */
  run: string
  states: Record<string, [string, string]>
}

export interface WireGroup {
  title: string
  rows: { n: number; colors: string[]; edge: string; name: string; to: string }[]
}

/** What to look at when some wires may be loose. */
export interface LooseWires {
  title: string
  more: string
  /** What the picture shows, in words. */
  says: string
  /** The picture, for `WiringPicture`. */
  url: string
  /** Every wire of the design, for `WireList`. */
  wires: WireGroup[]
  /** The motor these wires go to, to try it again. */
  motor?: Motor
}

/** `wires` are numbers as the design counts its wires from 1: what a wire test and a finding of the board give. */
export function fetchLooseWires(partId: string, wires: number[], closed: boolean, signal?: AbortSignal): Promise<LooseWires> {
  return post(partUrl(partId, "wiring"), { wires, closed }, signal)
}

/** `ahead`: nobody waits for them yet, so everything else on the computer goes first. */
export function fetchSteps(partId: string, values: Params, signal?: AbortSignal, ahead = false): Promise<AssemblyPlan> {
  return post(partUrl(partId, "steps"), { values, ...(ahead ? { ahead } : {}) }, signal)
}

/** How the pieces move. The first to ask starts nurb working it out, and "none" says that nothing moves. */
/** `at` is the step somebody is at, which nurb looks at first. With `after`, the number of the answer that is here already, only a newer one comes back. `more`: nurb still looks for ways in. */
export const fetchMoves = (url: string, at?: string, after?: number): Promise<{ state: "working" | "none" } | ({ state: "ready"; n: number; more?: boolean } & Told)> => get(`${url}?${new URLSearchParams({ ...(at ? { at } : {}), ...(after === undefined ? {} : { after: String(after) }) })}`)

export async function fetchShapes(url: string): Promise<ArrayBuffer> {
  const res = await fetch(base + url)
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
  return res.arrayBuffer()
}

export const fetchPlace = (partId: string): Promise<Place | null> => get<{ place: Place | null }>(partUrl(partId, "place")).then(({ place }) => place)

/** Somebody went to this step. The answer is where they are, which is another one when somebody else moved later. */
export const movePlace = (partId: string, place: Omit<Place, "moved" | "coded">): Promise<{ place: Place | null }> => post(partUrl(partId, "place"), place)

/** What is inside the case, measured on the build with this id. */
export interface Inside extends InsideLook {
  lines: { from: Vec3; to: Vec3; says: string; why: string; short?: boolean }[]
}

export function fetchInside(partId: string, values: Params): Promise<Inside> {
  return post(partUrl(partId, "inside"), { values })
}

/** One row on a folder's print plate: a part at its defaults or at one variant, and
 * what the person chose for it. A part with several variants on can have several rows. */
export interface PlateItem {
  machine_id?: string
  fits?: string[]
  /** The row's key in the plate's settings: the part id, or the part id, "/" and the variant. */
  key: string
  part_id: string
  name: string
  count: number
  on: boolean
  /** The variant this row prints at, or null for the part's defaults. */
  variant: string | null
  /** Every variant the part has, on the plate or not. */
  variants: string[]
  /** How many pieces one of it prints as: an assembly is its parts. Null until it builds. */
  pieces: number | null
  /** Bigger than the bed, so no plate can hold it. */
  too_big: boolean
  /** Some of it prints with a finer nozzle than its price is for. */
  finer?: boolean
  /** Why it did not build for the plate, when it did not. */
  error: string | null
}

export interface PlatePiece {
  name: string
  /** False for a piece that hangs off the bed's edge. */
  on: boolean
}

export type PlateChoice = { count?: number; on?: boolean; machine_id?: string | null }

/** The tower a slicer purges into on a plate in several colors, as the engine lays the parts around it. */
export interface Purging {
  /** Where it will stand, [x0, y0, x1, y1, height] from the bed's middle. */
  tower?: [number, number, number, number, number] | null
  /** The plate needs one and has no room for it. */
  crowded?: boolean
}

export interface PlateLayout {
  printers?: { id: string; name: string }[]
  project_machine_id?: string
  bed: [number, number] | null
  /** The slicer that can take the whole set and arrange it onto its own plates, as the
   * engine names it ("BambuStudio"); null when the plates go out one file each. */
  arranger: string | null
  split: boolean
  /** The plate's settings this layout was made from, exactly as the project carries them. */
  settings: { parts: Record<string, PlateChoice>; split: boolean; finer?: boolean }
  /** By printer, how many pieces of each row a finer nozzle prints sharper. */
  finer?: Record<string, { nozzle: string; now: string; pieces: Record<string, number> }>
  /** Whether that may still be offered: never after a no. */
  offers_finer?: boolean
  /** How many plates the set takes once split. */
  needed: number
  items: PlateItem[]
  plates: (Purging & {
    pieces: PlatePiece[]
    glb_url: string | null
    machine_id?: string
    nozzle?: string | null
    index?: number
    bed?: [number, number]
    arranger?: string | null
    opener?: Slicer | null
  })[]
}

export function fetchPlate(projectId: string): Promise<PlateLayout> {
  return get(projectUrl(projectId, "plate"))
}

/** Change counts, what is left off, or the split, and get the plate laid out again.
 * `parts` is by row key; a key for a variant not on the plate adds its row, and null
 * takes a variant's row off. */
export function setPlate(
  projectId: string,
  change: { parts?: Record<string, PlateChoice | null>; split?: boolean }
): Promise<PlateLayout> {
  return post(projectUrl(projectId, "plate"), change)
}

/** The picture of a whole system with so many pixels to a point. `key` is what it goes by, so an address never shows an older one. */
export const wholePicture = (projectId: string, key: string, dark = false, density = 1) => absolute(projectUrl(projectId, `whole.png?v=${key}${dark ? "&theme=dark" : ""}${density > 1 ? `&density=${density}` : ""}`))
/** The map that has a number for each of its pixels. */
export const fetchWholeMap = (projectId: string, density: number) => get<WholeMap>(projectUrl(projectId, `whole/where?density=${density}`))
/** How many of which part are left to print, by id, with what those parts hang on. */
export const fetchRest = (projectId: string) => get<{ parts: Record<string, number> }>(projectUrl(projectId, "whole/rest"))
/** Puts exactly that on the print plate. */
/** Exactly so many of this part on the print plate, with what they can't be used without. */
export const plateWithNeeds = (partId: string, count: number) => post(partUrl(partId, "plate"), { count })
export const plateRest = (projectId: string) => post<{ parts: Record<string, number> }>(projectUrl(projectId, "whole/plate"), {})
/** The person says that they have printed it, or that they haven't. */
export const sayPrinted = (partId: string, printed: boolean) => post(partUrl(partId, "finished"), { printed })

/** One plate as a 3MF, or "all" for the whole set as a project the slicer arranges,
 * with its name and the server's line about what is in it. */
export async function exportPlate(
  projectId: string,
  plate: number | "all",
  machine_id?: string,
  nozzle?: string | null
): Promise<{ blob: Blob; filename: string; note: string | null }> {
  const res = await fetch(base + projectUrl(projectId, "plate/export"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ plate, machine_id, ...(nozzle ? { nozzle } : {}) }),
  })
  if (!res.ok) throw await refusal(res, "The download did not finish.")
  const named = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")
  return {
    blob: await res.blob(),
    filename: named?.[1] ?? (plate === "all" ? "plate.3mf" : `plate_${plate + 1}.3mf`),
    note: res.headers.get("X-Nurb-Print-Settings"),
  }
}

/** A part's copies on its printer's bed: what is laid out, and how the search for more goes. */
export interface Copies {
  id: string
  version: number
  status: "searching" | "done"
  /** How many the person wants, or null for as many as fit. */
  asked: number | null
  /** How many are on one plate. */
  fits: number
  /** One more was tried and would not go on. */
  full: boolean
  stopped: boolean
  trying: number | null
  error: string | null
  /** One plate holds as many as nurb lays out. */
  most: boolean
  gap: number
  bed: [number, number]
  kept_clear: [number, number, number, number][]
  /** Plates that come out the same are one entry, printed `times` times. */
  plates: { count: number; times: number }[]
  price: SliceResult | null
}

/** The copies as they are now or, with `after`, once they are not that version any more.
 * Null when nothing is laid out, or the part or printer changed since. */
export async function fetchCopies(partId: string, after?: number, signal?: AbortSignal): Promise<Copies | null> {
  const res = await fetch(base + partUrl(partId, "copies") + (after === undefined ? "" : `?after=${after}`), { signal })
  if (!res.ok) throw await refusal(res, "The copies did not load.")
  return (await res.json()) as Copies | null
}

export function askCopies(
  partId: string,
  ask: { copies: number | null; gap: number | null; values: Params; again?: boolean },
  signal?: AbortSignal
): Promise<Copies> {
  return post(partUrl(partId, "copies"), ask, signal)
}

export function stopCopies(partId: string): Promise<Copies | null> {
  return post(partUrl(partId, "copies/stop"), {})
}

export function sliceCopies(partId: string): Promise<SliceResult> {
  return post(partUrl(partId, "copies/slice"), {})
}

export function copiesGlbUrl(partId: string, plate: number, drawn: string): string {
  return absolute(partUrl(partId, `copies/${plate}.glb?v=${encodeURIComponent(drawn)}`))
}

/** One plate of copies, each where the stage shows it. */
export function exportCopies(partId: string, plate: number) {
  return file(partUrl(partId, "copies/export"), { format: "3mf", plate })
}

/** A print file the engine answers a request with, its name, and what it carries besides the shape. */
async function file(url: string, body: unknown): Promise<{ blob: Blob; filename: string; note: string | null }> {
  const res = await fetch(base + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw await refusal(res, "The download did not finish.")
  const named = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")
  return {
    blob: await res.blob(),
    filename: named?.[1] ?? "part.3mf",
    note: res.headers.get("X-Nurb-Print-Settings"),
  }
}

export function slicePart(partId: string): Promise<SliceResult> {
  return post(partUrl(partId, "slice"), {})
}

export function fetchPrinters(printer?: string | null): Promise<Workshop> {
  return get(printer ? `/api/printers?printer=${encodeURIComponent(printer)}` : "/api/printers")
}

export type NearbyPrinter = {
  host: string
  serial: string
  name: string
  profile: string | null
  machine_id: string | null
}

export function discoverPrinters(signal: AbortSignal) {
  return post<{ printers: NearbyPrinter[]; busy: boolean; blocked: boolean }>("/api/printers/discover", {}, signal)
}

export function connectPrinter(id: string, connection: { host: string; serial: string; code: string; profile?: string } | { disconnect: true }) {
  return post<Workshop>(`/api/printers/${encodeURIComponent(id)}/connect`, connection)
}

export function addPrinter(profile: string): Promise<Workshop & { id?: string }> {
  return post("/api/printers", { profile })
}

/** The first printer, from a list of tools. Sent again after an error it adds no second one. */
export async function addFirstPrinter(profile: string): Promise<void> {
  if (!(await fetchPrinters()).machines?.length) await addPrinter(profile)
}

export function createCustomPrinter(input: {
  label: string
  bed: [number, number, number]
  brand?: string
  slicer?: string
  slicer_app?: string
}): Promise<Workshop & { profile: string; id?: string }> {
  return post("/api/printers/custom", input)
}

export async function updatePrinter(
  profile: string,
  input: {
    label?: string
    name?: string
    nozzle?: string
    bed?: [number, number, number]
    brand?: string
    slicer?: string
    slicer_app?: string
  }
): Promise<Workshop> {
  const url = `/api/printers/${encodeURIComponent(profile)}`
  const res = await fetch(base + url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await refusal(res, "Those printer settings did not save.")
  return (await res.json()) as Workshop
}

export function resetPrinter(profile: string): Promise<Workshop> {
  return post(`/api/printers/${encodeURIComponent(profile)}/reset`, {})
}

export function setDefaultPrinter(profile: string): Promise<Workshop> {
  return post("/api/printers/default", { profile })
}

export async function removePrinter(profile: string): Promise<Workshop> {
  const url = `/api/printers/${encodeURIComponent(profile)}`
  const res = await fetch(base + url, { method: "DELETE" })
  if (!res.ok) throw await refusal(res, "That printer did not come off the list.")
  return (await res.json()) as Workshop
}

export function addCustomSlicer(input: {
  label: string
  path: string
  kind?: string
}): Promise<Workshop & { slicer: string }> {
  return post("/api/slicers", input)
}

export async function updateCustomSlicer(
  slicerId: string,
  input: { label?: string; path?: string; kind?: string }
): Promise<Workshop> {
  const url = `/api/slicers/${encodeURIComponent(slicerId)}`
  const res = await fetch(base + url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  if (!res.ok) throw await refusal(res, "Those slicer settings did not save.")
  return (await res.json()) as Workshop
}

export async function removeCustomSlicer(slicerId: string): Promise<Workshop> {
  const url = `/api/slicers/${encodeURIComponent(slicerId)}`
  const res = await fetch(base + url, { method: "DELETE" })
  if (!res.ok) throw await refusal(res, "That slicer did not come off the list.")
  return (await res.json()) as Workshop
}

/** A snap fit the part carries, judged in the material it prints in: `strain` against `limit`. */
export interface SnapRow {
  kind: "arm" | "ring"
  /** An arm's length or a ring's diameter, mm. */
  size: number
  depth: number
  strain: number
  limit: number
  material: string
  /** True when the material has no published limit and PLA's stands in. */
  stand_in: boolean
  often: boolean
  release: boolean
  /** Drawn by the rule from before nurb 1.62. Its percent is right, and only a finding calls it wrong. */
  old?: boolean
}

/** One cable channel piece on the part: its inside, how it mounts, and how many cables of a few sizes fit. */
export interface ChannelRow {
  width: number
  height: number
  mount: "adhesive" | "screws" | "opengrid" | "multiboard"
  /** How many catches hold the lid on. */
  catches: number
  /** Cables of each diameter that fit at 40% fill. */
  fits: { diameter: number; count: number }[]
}

/** One pegboard call on the part: the board, and on the face it hangs by, where each connector is and could be. */
export interface PegboardRow {
  /** "SKÅDIS", "openGrid" or "Multiboard". */
  board: string
  /** SKÅDIS hooks stand out of the face; the seats for its T-clips and Multiconnect slots are cut into it. */
  kind: "hook" | "seat" | "slot"
  /** Across and up the board between holes, mm. */
  pitch: [number, number]
  /** Which way the face points, in the part's axes ("-Y", "up", "sloped"). */
  facing: string
  /** The face's extent in its own frame: low across, low up, high across, high up, mm. */
  face: [number, number, number, number]
  /** Where a connector went, across and up the face from its middle, mm: the middle of a SKÅDIS slot, the round end of a Multiconnect slot. */
  active: [number, number][]
  /** Every place the face had room for one, used or not. */
  available: [number, number][]
}

/** A spring the part carries, judged in the material it prints in: `strain` at full travel against `limit`. */
export interface SpringRow {
  kind: "serpentine" | "leaf" | "spiral" | "centering"
  /** A serpentine's or a leaf's length, or a spiral's or a centering ring's bore, mm. */
  size: number
  /** How far it moves, mm, or for a spiral how far it turns, degrees. */
  travel: number
  /** Folds, coils or arms. */
  count: number
  strain: number
  limit: number
  material: string
  /** True when the material has no published limit and PLA's stands in. */
  stand_in: boolean
  often: boolean
}

/** A tool the person has, with its sizes as they wrote them. */
export interface OwnedTool {
  name: string
  /** The width of the cut it leaves. */
  blade?: string
  /** The biggest piece it takes. */
  takes?: string
  /** How wide a CNC router's bit cuts, and the room its joints need. */
  bit?: string
  room?: string
  /** The common machine it is, and what nurb knows of its model. Only the engine writes these. */
  is?: string
  model?: string
  reach?: { in: string; mm: string }
  sure?: boolean
}

/** Sheet material on hand: its measured thickness, the day somebody measured it, and the size of a sheet. */
export interface OwnedMaterial {
  name: string
  thickness?: string
  measured?: string
  sheet?: string
  /** How wide a laser cuts in it. */
  kerf?: string
}

export interface Owned {
  tools: OwnedTool[]
  materials: OwnedMaterial[]
  /** The tools to pick from, and which sizes are worth keeping about each. `takes` is what its biggest piece is called. */
  common: CommonTool[]
  /** What sizes to cut are shown in, or null for what the person writes in. */
  units?: "in" | "mm" | null
  /** The unit Make goes by for this list: that choice, what they write in, or what the setup showed. Null while nothing says one. */
  unit?: "in" | "mm" | null
  /** The 3D printer to tick, with its models, where none is saved. */
  printer: CommonTool
  /** The printers already saved, with their sizes. */
  printers: { name: string; reach: { in: string; mm: string } }[]
  /** What they said about having one. A saved printer answers for itself. */
  has_printer?: boolean | null
  /** They answered, or a chat asked. */
  asked: boolean
  /** They closed the setup without an answer. */
  dismissed: boolean
}

/** The tools and materials saved for every project on this computer. */
export function fetchOwned(): Promise<Owned> {
  return get("/api/tools")
}

/** Add a row (no `name`), change the row called `name`, or remove it (a null `row`). `shown_in` is the unit a machine's size showed in. */
export function changeOwned(kind: "tools" | "materials", name: string | null, row: OwnedTool | OwnedMaterial | null, shown_in?: "in" | "mm"): Promise<Owned> {
  return post("/api/tools", { kind, name, row, shown_in })
}

/** The whole list as the setup leaves it. `was` is the name a machine had before it got another model. `shown_in` is the unit it showed sizes in. */
export function setUpTools(tools: (string | (OwnedTool & { was?: string }))[], other: string, shown_in: "in" | "mm"): Promise<Owned> {
  return post("/api/tools", { kind: "setup", tools, other, shown_in })
}

/** Closed without an answer. */
export function dismissTools(): Promise<Owned> {
  return post("/api/tools", { kind: "dismiss" })
}

/** Shows sizes to cut in inches or mm, or in what the person writes in for null. */
export function setUnits(units: "in" | "mm" | null): Promise<Owned> {
  return post("/api/tools", { kind: "units", units })
}

/** Another app's list of what somebody owns, which takes the place of the hardware saved in nurb while it is connected. */
export interface OnHand {
  name: string
  site: string
  /** "lost" is ended by the other app, until the person says what counts now. */
  state: "on" | "off" | "lost"
  /** Where this project offers it, or null for nowhere. */
  offer: "chat" | "list" | null
}

export interface OnHandRow {
  name: string
  group: "buy" | "check" | "have"
  count: number
  /** Where it is, or why it has to be looked for. */
  says?: string
  /** They said themselves that they have it. */
  ticked?: boolean
}

export interface OnHandSaid {
  rows: OnHandRow[]
  /** Why nobody answered. */
  quiet?: string
  /** There are parts of theirs on it, which the other app can hold for this design. */
  keep?: boolean
  /** It holds them: these, or what the list was before. */
  kept?: "same" | "changed"
  /** They were taken off, and that can be taken back. "done" is built without a way back in nurb. */
  built?: "undo" | "done"
}

/** What of a list somebody has. `again` is in how many seconds to ask anew, `back` that they just came back to nurb's window. */
export function fetchOnHand(projectId: string, list: string, rows: object[], tick?: { name: string; on: boolean }, back = false): Promise<OnHandSaid | { again: number }> {
  return post(`/api/projects/${encodeURIComponent(projectId)}/on_hand`, { list, rows, ...(tick && { tick }), ...(back && { back }) })
}

/** The same for Settings, or null while nurb has no such thing. `parts` is how many are listed there. */
export function fetchOnHandList(): Promise<(Omit<OnHand, "offer"> & { dismissed: boolean; parts?: number | null; /** How much of nurb's own list was never sent there. */ bring?: number; /** Where the list that was sent waits. */ waits?: string; quiet?: string }) | null> {
  return get("/api/on_hand")
}

/** Whether the other app takes new accounts today. */
export function fetchOnHandOpen(): Promise<{ open: boolean }> {
  return get("/api/on_hand/open")
}

/** No offers any more, in any project. */
export function sayNoThanks(): Promise<unknown> {
  return post("/api/on_hand/no_thanks", {})
}

/** The hardware saved for this computer, each named by the engine. */
export function fetchHardware(): Promise<{ hardware: HardwareItem[] }> {
  return get("/api/hardware")
}

export interface HardwareQuestion {
  kind: string
  label: string
  reason: string
}

export function importHardware(items: unknown[], save = false): Promise<{
  hardware: HardwareItem[]
  additions: HardwareItem[]
  skipped: number
  clarify: HardwareQuestion[]
  unsupported: HardwareQuestion[]
  duplicates: number
}> {
  return post("/api/hardware/import", { items, save })
}

/** Save one piece of hardware; the numbers are checked and the name built by the engine. */
export function saveHardware(item: Partial<HardwareItem>): Promise<{ hardware: HardwareItem[] }> {
  return post("/api/hardware", item)
}

export async function removeHardware(name: string): Promise<{ hardware: HardwareItem[] }> {
  const res = await fetch(base + `/api/hardware/${encodeURIComponent(name)}`, { method: "DELETE" })
  if (!res.ok) throw await refusal(res, "That did not come off the list.")
  return (await res.json()) as { hardware: HardwareItem[] }
}

/** Sync with the person's other computers through a folder they already sync. */
export interface SyncStatus {
  folder: string | null
  synced_at: string | null
  /** The other computers whose copies this one has read. */
  computers: string[]
  problems: string[]
}

export function fetchSync(): Promise<SyncStatus> {
  return get("/api/sync")
}

export function syncNow(): Promise<SyncStatus> {
  return post("/api/sync", {})
}

export function setSyncFolder(folder: string | null): Promise<SyncStatus> {
  return post("/api/sync/folder", { folder })
}

export function setPrinter(projectId: string, profile: string, machineId?: string): Promise<{ printer: Printer }> {
  return post(`/api/projects/${encodeURIComponent(projectId)}/printer`, machineId ? { machine_id: machineId } : { profile })
}

/** Change the material, the nozzle or a saved preset ("" for the standard one), and keep the machine. */
export function setPrintChoice(
  projectId: string,
  choice: PrintChoice
): Promise<{ printer: Printer }> {
  return post(`/api/projects/${encodeURIComponent(projectId)}/printer`, choice)
}

/** Give one part its own material, or null to print in its project's. The part builds again. */
export function setPartMaterial(partId: string, material: string | null): Promise<{ material: string | null; build: PartBuild }> {
  return post(`/api/parts/${encodeURIComponent(partId)}/material`, { material })
}

/** A finished part New part offers to start from, with a picture of it. */
export type Starter = {
  name: string
  title: string
  picture_url: string
  /** Every tool it takes, each as the ones that do the job. Missing for a print. */
  needs?: string[][]
  /** Tools that make it better and can be missing. */
  nice?: string[]
  /** The smallest machine it fits on, both ways in mm, by the tool. */
  area?: Record<string, [number, number]>
}

/** All of them, the ones for other tools than a printer too. */
export function fetchStarters(): Promise<{ starters: Starter[] }> {
  return get("/api/starters?all=1")
}

/** Write a starter into a project as a new part, built. Answers with the part's name. `without` is the nice-to-have tools they lack. */
export function startFrom(projectId: string, name: string, without: string[] = []): Promise<{ part: string }> {
  return post(projectUrl(projectId, "starters"), without.length ? { name, without } : { name })
}

/** A folder is a project the person named; without one the project holds a single part. */
export function createProject(name?: string, folder = false): Promise<{ id: string; name: string }> {
  return post("/api/projects", name === undefined ? { folder } : { name, folder })
}

/** Give the part's own container a name, and it becomes a folder others can join. */
/** The person says this project's code may build. */
export function approveProject(id: string): Promise<{ ok: true }> {
  return post(projectUrl(id, "approve"), {})
}

export function promoteToFolder(id: string, name: string): Promise<ProjectSummary> {
  return post(projectUrl(id, "folder"), { name })
}

/** Move one part into another project. Refused when that project has the name already. */
export function movePart(partId: string, projectId: string): Promise<{ id: string; project_id: string }> {
  return post(partUrl(partId, "project"), { project_id: projectId })
}

export function importFolder(path: string): Promise<{ id: string; name: string; parts: number }> {
  return post("/api/import", { path })
}

/** Call a project something else. The name is a label, so nothing on disk moves. */
/** A project read as a system: its shared files with their settings (the plain
 * numbers at the top of each) and pieces (the functions parts call), and its
 * measurements, each with the parts that rebuild when it changes. */
export interface ProjectSystem {
  files: {
    name: string
    used_by: string[]
    settings: { name: string; value: number; kind: "int" | "float"; note: string }[]
    pieces: { name: string; used_by: string[] }[]
  }[]
  /** What sibling parts build twice: a system waiting to be lifted. */
  repeats: { parts: string[]; statements: number; source: string }[]
  measurements: {
    name: string
    value_mm: number
    how: string
    provisional: boolean
    used_by: string[]
    /** What a fit test on this printer, material and nozzle turned the same start into, in another project. */
    printed_before?: FitOffer | null
  }[]
}

export interface FitOffer {
  value_mm: number
  project: string
  printer: string
  material: string
  nozzle: string
  count?: number
  family?: string
  axis?: string
}

export async function getSystem(id: string): Promise<ProjectSystem> {
  const url = `/api/projects/${encodeURIComponent(id)}/system`
  const res = await fetch(base + url)
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
  return (await res.json()) as ProjectSystem
}

/** Correct a measurement's value; every part that reads it rebuilds. */
export async function setMeasurement(id: string, name: string, valueMm: number, how?: string, offer?: FitOffer): Promise<ProjectSystem> {
  const url = `/api/projects/${encodeURIComponent(id)}/measurements/${encodeURIComponent(name)}`
  const res = await fetch(base + url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ value_mm: valueMm, how, offer }),
  })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
  return (await res.json()) as ProjectSystem
}

/** Confirm a printed fit test. A stepped one names the step that fit, by its value. */
export function confirmFit(partId: string, exportId: string, valueMm?: number): Promise<{ confirmed: boolean }> {
  return post(partUrl(partId, "confirm-fit"), valueMm === undefined ? { export_id: exportId } : { export_id: exportId, value_mm: valueMm })
}

/** Write a project out as a folder of part files (the 0.x layout) at `directory`,
 * which must be empty or not exist yet. */
export async function exportProject(id: string, directory: string): Promise<{ directory: string; parts: string[] }> {
  const url = `/api/projects/${encodeURIComponent(id)}/checkout`
  const res = await fetch(base + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ directory }),
  })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
  return (await res.json()) as { directory: string; parts: string[] }
}

export interface ShareReview {
  fixed?: string
  digest: string
  engine: string
  inputs: { name: string; kind: string; value: unknown }[]
  helpers: string[]
  files: string[]
  measurements: string[]
  preview: boolean
}

export function reviewShare(id: string, values: Params): Promise<ShareReview> {
  return post(partUrl(id, "share/review"), { values, offer_fixed: true })
}

export function previewShare(id: string, values: Params, digest: string, preview: Record<string, number>): Promise<{ size: number[] }> {
  return post(partUrl(id, "share/review"), { values, digest, preview })
}

/** Put the part on nurb.app at these slider values, or bring its link up to date. */
export function sharePart(id: string, values: Params, digest: string): Promise<{ share: PartShare }> {
  return post(partUrl(id, "share"), { values, digest })
}

/** Take the part's link down. */
export async function unsharePart(id: string): Promise<void> {
  const url = partUrl(id, "share")
  const res = await fetch(base + url, { method: "DELETE" })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
}

/** What a shared link holds, before anything is copied: name, picture, how many numbers. */
export interface SharedPeek {
  fixed?: boolean
  name: string
  title: string | null
  params: number
  size_mm?: number[] | null
  picture: string
  /** This exact part, for a yes that covers nothing else the link holds later. An older engine has none, and asks again before it builds. */
  mark?: string
  /** See `Project.walled`. */
  walled?: boolean
}

export function peekSharedPart(link: string, projects = false): Promise<SharedPeek> {
  return post("/api/shares/peek", { link, projects })
}

/** Copy a part someone shared into this library. With the `mark` of what the person saw and trusts, it builds too. */
export function openSharedPart(link: string, trusted?: string, projects = false): Promise<{ project_id: string; part: string }> {
  return post("/api/shares/open", { link, trusted, projects })
}

export async function renamePart(
  id: string,
  name: string,
): Promise<{ id: string; name: string; title: string | null; was: string }> {
  const url = `/api/parts/${encodeURIComponent(id)}`
  const res = await fetch(base + url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
  return (await res.json()) as { id: string; name: string; title: string | null; was: string }
}

export async function renameProject(id: string, name: string): Promise<ProjectSummary> {
  const url = `/api/projects/${encodeURIComponent(id)}`
  const res = await fetch(base + url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
  return (await res.json()) as ProjectSummary
}

export async function deleteProject(id: string): Promise<void> {
  const url = `/api/projects/${encodeURIComponent(id)}`
  const res = await fetch(base + url, { method: "DELETE" })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
}

/** Hide a part without deleting it, or bring it back. */
export async function archivePart(
  id: string,
  archived = true,
): Promise<{ id: string; project_id: string; archived: boolean }> {
  const url = `/api/parts/${encodeURIComponent(id)}/archive`
  const res = await fetch(base + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ archived }),
  })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
  return (await res.json()) as { id: string; project_id: string; archived: boolean }
}

/** Delete a part and its revisions. A part alone in its container takes the container with it. */
export async function deletePart(id: string): Promise<{ project_id: string; project_deleted: boolean }> {
  const url = `/api/parts/${encodeURIComponent(id)}`
  const res = await fetch(base + url, { method: "DELETE" })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
  return (await res.json()) as { project_id: string; project_deleted: boolean }
}

export async function labelFeature(partId: string, runId: string, point: PartLabel["point"]): Promise<PartLabel["role"]> {
  const res = await fetch(base + `/api/parts/${encodeURIComponent(partId)}/labels`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ preview: true, point, run_id: runId }),
  })
  return res.ok ? (await res.json()).role : undefined
}

export async function setLabel(partId: string, name: string, point: PartLabel["point"], runId?: string, role?: PartLabel["role"]): Promise<void> {
  const url = `/api/parts/${encodeURIComponent(partId)}/labels`
  const res = await fetch(base + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, point, run_id: runId, role }),
  })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
}

export async function renameLabel(partId: string, name: string, to: string): Promise<void> {
  const url = `/api/parts/${encodeURIComponent(partId)}/labels/${encodeURIComponent(name)}`
  const res = await fetch(base + url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: to }),
  })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
}

export async function deleteLabel(partId: string, name: string): Promise<void> {
  const url = `/api/parts/${encodeURIComponent(partId)}/labels/${encodeURIComponent(name)}`
  const res = await fetch(base + url, { method: "DELETE" })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
}

export async function saveView(partId: string, view: NamedView): Promise<void> {
  const url = `/api/parts/${encodeURIComponent(partId)}/views`
  const res = await fetch(base + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(view),
  })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
}

export async function deleteView(partId: string, name: string): Promise<void> {
  const url = `/api/parts/${encodeURIComponent(partId)}/views/${encodeURIComponent(name)}`
  const res = await fetch(base + url, { method: "DELETE" })
  if (!res.ok) throw await refusal(res, `${url} answered ${res.status}`)
}

export interface ExportSettings {
  printer: string
  material: string
  nozzle: string
  process?: string
  filament?: string
  walls?: number
  infill?: number
  layer?: number
  supports?: boolean
  brim?: "preset" | "none" | "outer" | "inner" | "both"
  seam?: "preset" | "nearest" | "aligned" | "back" | "random"
  wall_generator?: "preset" | "classic" | "arachne"
  support_regions?: "preset" | "critical" | "all"
}

export interface ExportOptions {
  printers: Record<string, { name: string; profile: string; bed: number[]; nozzle: string; nozzles: string[] }>
  materials: string[]
  defaults: ExportSettings
  proposal?: {
    summary: string
    settings: ExportSettings
    overrides: Record<string, Partial<ExportSettings>>
    revisions: Record<string, string>
  }
}

export type ExportProposal = NonNullable<ExportOptions["proposal"]>

export function checkExportSettings(id: string, reply: unknown, signal: AbortSignal): Promise<ExportProposal> {
  return post(projectUrl(id, "export/check"), reply, signal)
}

export function exportOptions(id: string): Promise<ExportOptions> {
  return get(projectUrl(id, "export"))
}

export function exportPresets(profile: string, nozzle: string): Promise<{ available: boolean; processes: string[]; filaments: string[] }> {
  return get(`/api/export-presets?${new URLSearchParams({ profile, nozzle })}`)
}

export interface ProjectFile {
  format: "3mf" | "stl" | "step"
  parts: { id: string; revision: string | null; variant?: string }[]
  settings?: ExportSettings
}

export function estimateProjectFile(id: string, file: ProjectFile, signal: AbortSignal): Promise<{ seconds: number; grams: number }> {
  return post(projectUrl(id, "export"), { ...file, estimate: true }, signal)
}

export async function exportProjectFile(id: string, file: ProjectFile, signal: AbortSignal) {
  const response = await fetch(base + projectUrl(id, "export"), {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(file), signal,
  })
  if (!response.ok) throw await refusal(response, "The file could not be exported.")
  return response.blob()
}

export interface PrintDownload {
  id: string
  revision: number
  created_at: string
  format: string
  overrides: Params
  machine: [string | null, string, string]
  printer_name: string | null
  changed: boolean
}

export function printDownloads(partId: string): Promise<{ downloads: PrintDownload[] }> {
  return get(partUrl(partId, "prints"))
}

export interface PrintDifference {
  feature: string
  design_mm: number
  measured_mm: number
  difference_mm: number
  material: "extra" | "missing" | "even"
  correction_mm: number
}

export interface PrintResult {
  download: PrintDownload
  message: string
  unseen?: boolean
  reference_png?: string
  result?: PrintDifference
  differences?: PrintDifference[]
  evidence?: { coverage: Record<string, number> }
}

export async function comparePrint(partId: string, exportId: string, kind: string, value: string, file: File | null) {
  const url = partUrl(partId, "prints")
  if (kind === "scan" && file) {
    const res = await fetch(base + url + "?export_id=" + encodeURIComponent(exportId), {
      method: "POST",
      headers: { "Content-Type": "application/octet-stream" },
      body: file,
    })
    if (!res.ok) throw await refusal(res, "The scan could not be compared.")
    return (await res.json()) as PrintResult
  }
  if (kind === "photo" && file) {
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()))
    const photo_sha256 = Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("")
    return post<PrintResult>(url, { export_id: exportId, photo_sha256 })
  }
  return post<PrintResult>(url, { export_id: exportId, axis: kind, measured_mm: Number(value) })
}

/** GET /api/projects/{id}/board: the hobby board a design's program is for, as it is on the desk now. */
export interface BoardState {
  state:
    | "no_board" | "other_board" | "two_boards" | "needs_python" | "old_python" | "closed" | "no_drive" | "locked"
    | "which" | "press" | "ready" | "other_project" | "other_design" | "newer_here" | "changed_there" | "starting" | "running" | "stopped" | "working" | "busy"
    /** nurb's own test for the wheels is on it. */
    | "testing"
  /** One plain sentence about it, and with "working" the step nurb is at. With "starting" the code is on the board and the program hasn't said a word of its own yet, so nobody knows whether it works. */
  says: string
  /** With "working": what the person has to do now, like pressing the board's button. */
  press?: string
  board?: string
  /** With "other_design": what the design of this project is called whose code is on this board. */
  other?: string
  version?: string | null
  /** Whether somebody pressed the button for this project on this board. Until then no agent may load it. */
  pressed?: boolean
  /** Only for what drives: what the person saw on the stand, and whether that is all. `again` is new code since, whose first drive is a gentle one. */
  first?: { turns: FirstTurn[]; head: boolean; passed: boolean; again?: boolean }
  /** The code needs a yes first: to the project, to somebody else's code, or to one that acts as a keyboard. `hash` is what the yes is to. */
  ask?: "project" | "code" | "keyboard"
  hash?: string
  /** A check that failed. Nothing goes on the board until it is fixed. */
  blocked?: string
  /** With "which": nurb watches which cable goes and comes back, and opens no port before the yes. `which` is the question a yes is to. */
  step?: "pull" | "push" | "yes" | "printer"
  which?: number
  /** How many things hang on this computer that could be the board. */
  things?: number
  /** One that says itself that it is a 3D printer hangs there too, or did a moment ago. */
  printer?: boolean
  /** It was plugged in while nurb was watching, without coming out first. */
  new?: boolean
  /** While somebody presses the buttons on the board: what for, how often it only started again, and what to say next. "on" is nurb putting its first software on it. */
  buttons?: { step: "hold" | "on" | "start"; again?: number; hint?: "order" | "normal" | "one" | "chat" }
  /** With "press": what is printed beside the button to hold and the one to press, where nurb knows it. */
  names?: [string, string]
  /** What the board looks like, so somebody finds it on their desk. */
  color?: string
  /** Only for a program that goes online: whether somebody's Wi-Fi is on the board. Such a program goes on it from the app's own window alone. */
  wifi?: boolean
  /** Its program goes online, so a press on the code opens the app’s window for the Wi-Fi. */
  connects?: true
  /** With it, what this design is called in a sentence, whole and short: "freezer alarm", "alarm". */
  called?: [string, string]
  /** The last word of nurb's own piece on the board about the internet. */
  online?: "yes" | "wrong_password" | "not_found" | "no_wifi" | "no_answer" | "refused"
  /** What the program printed last, by name. */
  values?: Record<string, string>
  /** What time its clock says, "14:32", and how many minutes that is away from this computer's. */
  clock?: string
  clock_off?: number
  ended?: boolean
  /** "again" is a program that keeps starting anew, for a reason nurb doesn't know. */
  trouble?: { is: "error" | "safe_mode" | "again"; kind?: string; said: string; why?: string; at?: { file: string; line: number; in: string | null } | null }
  /** With "working": how much is done, from 0 to 1. It never goes back. */
  progress?: number
  /** What the last test of a wire came to, for ten minutes. `wires` are the ones to look at, the likeliest first; after a motor's test they are for a "no, I heard nothing". */
  tried?: { by: "person" | "agent"; at: number; test: "feel" | "nudge" | "pressed"; wire: number; why: string | null; says: string; wires: number[] }
  /** With "needs_python": a program that is on the board now can't be copied and will be gone. `says` tells it. */
  loses?: boolean
  /** With "other_board": why nurb puts nothing on that one, when there is more to say than that it is another. */
  why_not?: string
  /** With "ready": how many MB nurb fetches first, only once. */
  fetches?: number
  /** With "other_board": it is the right one, and nurb can't put CircuitPython on it. */
  bare?: boolean
  /** The servo that nurb holds right now where its arm goes on, by its name in the design. */
  holds?: string
  /** Why the last attempt failed. */
  last?: { why: string; says: string }
  /** With "no_board": nurb has looked for a while. */
  waited?: boolean
  /** With "ready": a program is on the board that nurb didn't put there. A copy of it is kept first. */
  theirs?: boolean
  /** With "newer_here": the numbers in the code that differ, as [on the board, here]. */
  changes?: [number, number][]
  story?: BoardStory
  /** The version of the code to go back to on this board: the last one that worked when this one is broken, and otherwise the one before. `at` is when it first went on, `newer` whether that was after the one that is on now, and `fits` whether the design still has its wires. */
  back?: { rev: string; worked: boolean; failed: boolean; at: number; newer: boolean; fits: boolean }
}

/** What a board has told lately. Times are in seconds, and a point without a value is where nurb stopped hearing it. */
export interface BoardStory {
  since: number | null
  /** What the curve is of, as the program calls it. */
  name: string | null
  points: [number, number | null][]
  happened: { at: number; is: "woke" | "drink" | "learned"; first?: boolean; seconds?: number; was?: number; now?: number }[]
  drinks: number[]
}

/** The question before somebody else's code goes on a board. The yes is to `hash`. */
export interface BoardAsks {
  hash: string
  /** nurb would run it here behind walls. */
  walled?: boolean
  can: string[]
  code: { name: string; text: string }[]
}

/** What nurb can test once a wire is in, by the wire's number. */
export type BoardTests = Record<string, { device: string; pin: string; test: "feel" | "nudge" | "pressed"; says: string }>

export interface BoardAnswer {
  board: BoardState | null
  tests: BoardTests
  asks: BoardAsks | null
  picture: BoardPicture | null
  /** How its pump goes on after an empty glass, as the program did it in the pretend week. Null when nobody has seen it. */
  again?: string | null
}

/** The boards as they are wired. All in millimeters from the picture's left top corner. */
export interface BoardPicture {
  url: string
  size: [number, number]
  boards: [number, number, number, number]
  /** Where the cable goes in, at the top of the board with the code, or at its left side. */
  plug: [number, number]
  side?: "left"
  screen: [number, number, number, number] | null
}

/** Which board of a project this page is about, as "design.board". Every design can have one of its own. */
const about = new Map<string, string>()
export const aboutBoard = (projectId: string, which: string | null) => void (which ? about.set(projectId, which) : about.delete(projectId))
const boardUrl = (projectId: string, path = "") => `${projectUrl(projectId, `board${path}`)}${about.has(projectId) ? `?board=${encodeURIComponent(about.get(projectId)!)}` : ""}`

/** Asking keeps nurb looking for the board for half a minute. */
export const fetchBoard = (projectId: string) => get<BoardAnswer>(boardUrl(projectId))
export const sayYesToCode = (projectId: string, hash: string) => post<unknown>(boardUrl(projectId, "/yes"), { hash })
/** `copy` is where what was on the board before is kept. An old board is updated first. */
export const putOnBoard = (projectId: string) => post<{ rev: string; copy: string | null; stopped: string | null }>(boardUrl(projectId, "/load"), {})
/** nurb's own test for the wheels, before any other code. */
export const testOnBoard = (projectId: string) => post<{ rev: string }>(boardUrl(projectId, "/try"), {})
/** What somebody saw as that test turned one motor: which wheel, and whether it went forward. */
export const sawWheel = (projectId: string, turn: string, wheel: string, forward: boolean) => post<{ board: BoardState }>(boardUrl(projectId, "/saw"), { turn, wheel, forward })
/** Brings that version back in the history and on the board. `window` is for one that needs the app's own window for its last press. */
export const goBackOnBoard = (projectId: string, rev: string) => post<{ rev?: string; copy?: string | null; window?: boolean }>(boardUrl(projectId, "/back"), { rev })
/** Whether what somebody just plugged in is the board. After a yes nurb opens its port, and before that none. */
export const thatOne = (projectId: string, which: number, yes: boolean) => post<unknown>(boardUrl(projectId, "/which"), { which, yes })
/** Nobody is at the step with the buttons any more. */
export const leaveBoard = (projectId: string) => post<unknown>(boardUrl(projectId, "/leave"), {})
/** A new board can't be asked anything yet, so this gives it CircuitPython before the first check of a wire. */
export const updateBoard = (projectId: string) => post<{ copy: string | null }>(boardUrl(projectId, "/update"), {})
/** `test` is the one that is meant: a wire can have another number by now, and a motor never runs by mistake. */
/** nurb is still at the last test, like the one of a page that somebody just left. That is over in a moment and says nothing about a wire. */
export const stillBusy = (failure: unknown) => failure instanceof ApiError && failure.why === "busy_here"
export const testWire = (projectId: string, wire: number, test: WireTest["test"], step: "first" | "changed" = "first") => post<WireTest>(boardUrl(projectId, "/test"), { wire, test, step })
/** Takes back one change to a program, when it is the last one. */
/** What became of the prints somebody has, after the fit of their system changed. */
export interface Refit {
  /** The change it is about. */
  id: string
  closed: boolean
  /** The parts are still being built with the new fit. */
  waiting?: boolean
  parts: { id: string; verdict: "again" | "still" | "unknown" | "not_yet"; says?: string }[]
  /** What the parts go on is printed too, so old prints still fit each other. */
  printed_base?: boolean
  /** Parts that others can see on nurb.app with the fit from before. */
  public: string[]
  version: number | null
}

export const fetchRefit = (projectId: string) => get<{ at?: number; refit: Refit | null }>(projectUrl(projectId, "refit"))
/** `printed` are parts the person has, made before the change. */
export const sayRefit = (projectId: string, said: { id: string; printed?: string[]; closed?: boolean }) => post<{ refit: Refit | null }>(projectUrl(projectId, "refit"), said)
/** Takes back a changed measurement or shared file, for every part that followed it. */
export const undoFollowed = (projectId: string, messageId: string) => post<unknown>(projectUrl(projectId, `followed/${encodeURIComponent(messageId)}/undo`), {})
export const undoCode = (projectId: string, programId: string, revision: string, part?: string | null) => post<unknown>(projectUrl(projectId, `code/${encodeURIComponent(programId)}/undo`), { revision, ...(part ? { part } : {}) })
/** The tests are over, so the board's own program runs again. */
/** Turns a servo to the angle the design says and holds it there. `wires` are the ones to look at when it doesn’t move. */
export const turnServo = (projectId: string, device: string) => post<WireTest & { wires: number[] }>(boardUrl(projectId, "/turn"), { device })
export const letGoServo = (projectId: string) => post<unknown>(boardUrl(projectId, "/let-go"), {})
export const restBoard = (projectId: string) => post<unknown>(boardUrl(projectId, "/rest"), {})

/** A design's wires and programs, as the engine tells them. */
export interface Circuit {
  /** `piece` is its number in the assembly, for one that is drawn. */
  devices: { called: string; name: string; piece?: string; runs?: string | null; /** Of its glass, in mm. */ screen?: [number, number]; pins: { pin: string; does: string }[] }[]
  joins: { n: number; kind: "wire" | "plug"; pairs: [string, string][]; color?: string; how?: string; signal?: string; /** It turns something on, and brings in nothing a sensor reads. */ drives?: boolean }[]
  programs: { device: string; code: string; signals: Record<string, string>; week?: PretendWeek; /** The project’s own sentence for a state, with {names} of numbers in it. A stranger’s design brings a stranger’s: see `own`. */ says?: Record<string, string>; /** What a number in the program’s line is called, and its unit. */ numbers?: Record<string, string[]>; /** How somebody tries it: what to do, what happens, and the state that says so. */ tries?: string[]; /** The person’s own project, and no program in it came from somebody else. */ own?: boolean; /** What it can say on a phone. */ tells?: { called: string; says: [string, string][] } }[]
  /** Every sentence it can send to a phone, for the row on the design. */
  messages?: string[]
}

/** What the program does in a pretend week, which nurb runs on this computer in the background. */
export interface PretendWeek {
  state: "running" | "done" | "cant" | "waiting"
  /** What came of it, in one sentence for the person. */
  short: string
  /** With "waiting": "yes" when it is tried as soon as somebody says yes to this code. */
  why?: string
}

/** The electronics of a design with a program for a board, or null for every other design. */
export function circuitOf(part: Pick<Part, "build"> | null | undefined): Circuit | null {
  const circuit = (part?.build?.stats as { circuit?: Circuit } | null | undefined)?.circuit
  return circuit?.programs?.length ? circuit : null
}

/** What a test of one wire on the real board found. `why` is null where plain code has no answer. */
export interface WireTest {
  test: "feel" | "pressed" | "nudge" | "turn"
  why: "nothing" | "zero" | "plus" | "jumps" | "works" | "same" | "down" | null
  says: string
  volts?: { low: number; middle: number; high: number }
  /** What the sensor read, about ten times a second. */
  readings?: number[]
}

/** The way of a wire on its picture, from its own end to where it goes, a line for each of its colors. */
export interface WireWay {
  lines: { d: string; color: string; edge?: string }[]
  width: number
}

export async function fetchWay(url: string): Promise<WireWay> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url} answered ${res.status}`)
  return (await res.json()) as WireWay
}

// --- publishing ---

/** What somebody types about a design before it is published. It is kept on this computer. */
export interface PublishWords {
  title?: string
  about?: string
  news?: string
  license?: "CC-BY-4.0" | "CC-BY-NC-4.0"
  built?: boolean
  /** Names of photos that are kept with it. */
  photos?: string[]
  /** False once they left the video out. */
  video?: boolean
  /** What nurb pointed out and the person wants to show all the same. */
  left?: string[]
  /** Whether their scan goes along, once they said so. */
  scan?: "in" | "out"
}

/** Something somebody may not want to show. */
export interface Exposed {
  what: "email" | "phone" | "password" | "name"
  text: string
  where: string
}

export interface PublishFile {
  path: string
  kind: "design" | "view" | "picture" | "film" | "stl" | "3mf" | "dxf" | "svg" | "cut-list" | "steps" | "true-size" | "shopping" | "wiring" | "board" | "code" | "licenses"
  label?: string
  note?: string
  paper?: "letter" | "a4"
  bytes: number
  sha256?: string
}

/** Everything of one build that would go along. */
export interface Publishable {
  run_id: string
  /** The name in the videos that the engine still has for it. */
  video?: string | null
  kind: "whole" | "fixed"
  size_mm: number[] | null
  pieces: { name: string; count: number }[]
  files: PublishFile[]
  /** What there is no file for. With `in_make`, picking a machine there makes one. */
  lost: { what: string; why: string; in_make: boolean }[]
  design: { what: "part" | "helper" | "code" | "file" | "measurements"; name: string; text: string; bytes?: number }[]
  notes: { what: string; where: string; text: string }[]
  exposed: Exposed[]
  /** What it means for others that only the shape goes along. */
  fixed: string | null
  /** The scans that the design is built from. `names` are the person's own words for them, or null where there are none, and with
   *  `needed` the design can't go along without them. */
  scan?: { names: (string | null)[]; paths: string[]; needed: boolean; in: boolean } | null
  /** What nurb's agent can be asked to do about that. */
  help?: string | null
  /** Buy, as the list has it. */
  buy: { name: string; count: number; note?: string }[]
  /** Why others are asked before it opens, each in a sentence. Mostly there is nothing. */
  asks: { where: string; what: string }[]
  /** What it can't be used without: for all of its sizes, or for the print files that are named. */
  needs?: { parts: { name: string; count: number }[]; files: string[]; sizes?: string[] }[]
  /** Whose projects it was made from. They are named on its page. */
  sources: { id: string; version: number; title: string | null; name: string | null; license: NonNullable<PublishWords["license"]> }[]
}

/** A design as its page shows how to make it: `project_plan.py`. */
export interface PagePlan {
  need?: { name: string; kind?: string; why?: string }[]
  home?: string[]
  cuts?: {
    tool: "saw" | "cnc" | "laser" | "cutter"
    unit: "in" | "mm"
    say?: string
    sheets: { picture: string; material: string; size: string; left?: string; mirrored?: boolean; notes?: string[] }[]
    rows: { letter: string; name: string; count: number; size: string }[]
  }[]
  order?: { name: string; count: number; say?: string; picture: string }[]
  prints?: { bed: number[]; rows: { name: string; count: number; say?: string; picture: string }[] }
  steps?: { title: string; say?: string; picture: string; takes?: { count: number; name: string }[]; use?: string; careful?: boolean }[]
  wiring?: { picture: string; closer?: string; rows: { text: string; where?: string; color?: string }[] }
  /** Missing for a design whose plan nurb can't make. */
  pictures?: Record<string, { size: [number, number]; dark?: boolean }>
}

export const fetchFinished = (partId: string) => get<Finished>(partUrl(partId, "finished"))
/** `file` is the whole design handed out to print, `saved` is any file to print or cut, and `never` ends the question for every project. */
export const sayFinished = (partId: string, said: { steps?: number; file?: string; saved?: true; asked?: true; never?: true }) => post<Finished>(partUrl(partId, "finished"), said)

const publishUrl = (id: string, tail = "") => partUrl(id, `publishing${tail}`)

/** The words as they were left, and what the design is called. */
export const fetchPublishWords = (partId: string) => get<{ title: string; words: PublishWords; found: Exposed[] }>(publishUrl(partId, "/words"))

export async function keepPublishWords(partId: string, words: PublishWords): Promise<Exposed[]> {
  const res = await fetch(base + publishUrl(partId, "/words"), { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(words) })
  if (!res.ok) throw await refusal(res, "nurb could not keep what you typed.")
  return ((await res.json()) as { found: Exposed[] }).found
}

/** Makes every file that would go along. It can take half a minute. */
export const fetchPublishable = (partId: string, scan?: "in" | "out") => post<Publishable>(publishUrl(partId), scan ? { scan } : {})
export const scanPicture = (partId: string, run: string) => absolute(publishUrl(partId, `/${run}/scan.png`))
export const fetchPagePlan = (partId: string, run: string) => get<PagePlan>(publishUrl(partId, `/${run}/plan`))
/** `path` is picture.png or steps/<name>.png: the files that would go along. */
export const publishPicture = (partId: string, run: string, path: string) => absolute(publishUrl(partId, `/${run}/pictures/${path}`))
export const lookInto = (partId: string, run: string, path: string, page: number) => get<{ pages: number; picture: string }>(publishUrl(partId, `/${run}/look?path=${encodeURIComponent(path)}&page=${page}`))
export const publishPhoto = (partId: string, name: string) => absolute(publishUrl(partId, `/photos/${name}.jpg`))
export const publicPicture = (partId: string) => absolute(publishUrl(partId, "/public.png"))
const publishVideo = (partId: string, run: string, dark: boolean) => publishUrl(partId, `/${run}/film${dark ? "-dark" : ""}.mp4`)
/** With the name that is in it, so a new video has another address. */
export const publishVideoAt = (partId: string, run: string, dark: boolean, title: string) => `${absolute(publishVideo(partId, run, dark))}?title=${encodeURIComponent(title)}`
export async function keepPublishVideo(partId: string, run: string, dark: boolean, title: string, video: Blob, signal: AbortSignal): Promise<void> {
  const res = await fetch(`${base}${publishVideo(partId, run, dark)}?title=${encodeURIComponent(title)}`, { method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body: video, signal })
  if (!res.ok) throw await refusal(res, "nurb could not keep the video.")
}
export async function fetchPublishVideo(partId: string, run: string, dark: boolean): Promise<Blob> {
  const res = await fetch(base + publishVideo(partId, run, dark))
  if (!res.ok) throw await refusal(res, "nurb could not open the video.")
  return res.blob()
}
/** The fingerprint of everything as it is now, which the last question is about. */
export const packPublication = (partId: string, run: string, keeps: { id: string; version: number }[] = [], without?: "late" | "failed" | "slow", system?: string) => post<{ mark: string }>(publishUrl(partId, `/${run}/pack`), { keeps, without, system }).then((said) => said.mark)

export async function addPublishPhoto(partId: string, photo: Blob): Promise<string> {
  const res = await fetch(base + publishUrl(partId, "/photos"), { method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: photo })
  if (!res.ok) throw await refusal(res, "nurb could not read this photo.")
  return ((await res.json()) as { name: string }).name
}

export async function exportPublishable(partId: string): Promise<{ blob: Blob; filename: string }> {
  const { run_id } = await fetchPublishable(partId)
  const res = await fetch(base + publishUrl(partId, `/${run_id}/files.zip`))
  if (!res.ok) throw await refusal(res, "The files did not finish.")
  const named = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")
  return { blob: await res.blob(), filename: named?.[1] ?? "files.zip" }
}
