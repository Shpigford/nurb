import { useCallback, useEffect, useMemo, useRef, useState, type ComponentProps, type ReactNode } from "react"
import { createPortal } from "react-dom"
import {
  Button,
  EmptyProject,
  SharpEdges,
  FloatingHeader,
  HeaderDivider,
  HeaderIcons,
  HeaderStack,
  Icon,
  Lockup,
  ParamRail,
  paramWords,
  splitParams,
  ParamsPanel,
  PartSize,
  FoldChatContext,
  RailDisclosure,
  SegmentedControl,
  Stage,
  StageBuilding,
  StageColumn,
  StageNotice,
  StageSize,
  StageWorking,
  WorkingFrame,
  VariantPicker,
  ViewerIsland,
  cue,
  plug,
  motionUnit,
  currentVariant,
  dirtyValues,
  dimensionSource,
  rev,
  sizeSaid,
  words,
  type BuildStats,
  type CameraState,
  type ExportFormat,
  type ExportStatus,
  type Measurement,
  type MotionTrack,
  type Param,
  type Params,
  type Piece,
  type PinnedParam,
  type Section,
  type Selected,
  type SharpEdge,
  type SavedChange,
  type HandSpot,
  type FontChoice,
  type ViewerAnchor,
  type ViewerSize,
  inches,
} from "@nurb/ui"
import { FitMeasurements } from "./FitMeasurements"
import { EarlierChats } from "./Transcript"
import ApproveBuild, { APPROVAL_CAPTION } from "./ApproveBuild"
import { NextStepsContext, useSteadySteps, type OfferedStep } from "./nextSteps"
import { MotionControls, usePlayback, useSweep } from "./MotionBar"
import PieceMenu from "./PieceMenu"
import { HandCard, HandMenu, handRequest, useHandEdit, type HandClick } from "./HandEdit"
import StageTools, { type Tool } from "./StageTools"
import { stageOnTop } from "./stageOnTop"
import type { StarterPick } from "./starterPicks"
import Starters from "./Starters"
import {
  addArtwork,
  archivePart,
  artworkPicture,
  absolute,
  applyParams,
  deleteLabel,
  deletePart,
  deleteVariant,
  deleteView,
  assembles,
  makingOf,
  nothingPrints,
  type Making,
  unprinted,
  exportInstructions,
  exportPart,
  letGo,
  listSizes,
  fetchFonts,
  fetchPrinters,
  labelFeature,
  renameLabel,
  renamePart,
  renameVariant,
  saveVariant,
  saveView,
  setLabel,
  slicerName,
  type ApplyResult,
  type Part,
  type PartBuild,
  type PartLabel,
  type Project,
  type SliceResult,
} from "./api"
import { RevisionCompare } from "./RevisionCompare"
import { HistoryMenu, RevisionBanner, RevisionParams, restoreSaid, useRevisionHistory } from "./History"
import { ShareMenu } from "./Share"
import { useLive } from "./live"
import { progressLine, useProgress } from "./progress"
import { ShowPointer, foundThere, useFollowing, useShownFrame } from "./following"
import { activity } from "./activity"
import { loadCamera, saveCamera } from "./camera"
import { LabelEditor, LabelTag } from "./Labels"
import Choices from "./Choices"
import Trouble, { type Wrong } from "./Trouble"
import { SizeTag } from "./SizeTag"
import SizeLine, { SizeRow, limitOf, type LineSize, type Typing } from "./SizeLine"
import { numbersOf } from "./SizesCard"
import { ChangesContext } from "./SavedChange"
import { inUnit, lineText, moveSaid, onlyShared, sizeOf, valueSaid, nameOf as sizeName, useTypedSizes } from "./useTypedSizes"
import { inParts, partsSaid, sharedSaid } from "./sharedSizes"
import { LooseNotice, looseIn, looseSaid, type Loose } from "./NotSaved"
import { sideCalled, sizeHandles, type Axis } from "./sizeHandles"
import { changedParams, shows, sizeChange } from "./sizeChange"
import { aloneIn, besideProject } from "./partTree"
import FolderOverview from "./FolderOverview"
import NameField from "./NameField"
import { fileStem } from "./projectFiles"
import ProjectStrip, { type FolderView, type StripActions } from "./ProjectStrip"
import PlateView, { type PlateCount } from "./PlateView"
import AssemblyHint, { redrawnSiblings } from "./AssemblyHint"
import Slice from "./Slice"
import FitTest from "./FitTest"
import SnapList from "./SnapList"
import Bending from "./Bending"
import SpringList from "./SpringList"
import PegboardList from "./PegboardList"
import ChannelList, { channelSize } from "./ChannelList"
import { isFitTest } from "./fits"
import { featureText, joinSpots, measureReadout, measureText, spotText } from "./spot"
import { spokenName } from "./cards"
import { verdictOf } from "./verdict"
import { useParamBuild } from "./useParamBuild"
import type { CopiesPrinter } from "./Copies"
import AssembleView from "./AssembleView"
import MakeView from "./Making"
import OrderView, { orderRows, useOrder } from "./Order"
import PrintView from "./PrintView"
import CncView, { cncRows, useCnc } from "./CncView"
import CutterView, { cutterRows, useCutter } from "./CutterView"
import LaserView, { laserRows, useLaser } from "./LaserView"
import MakeTabs from "./MakeTabs"
import SheetView, { sheetRows, useSheets } from "./SheetView"
import type { MakeProps } from "./MakeParts"

// The boards "Hang on a board" offers, and what the chat is asked once the face is picked.
const BOARDS = {
  skadis: { label: "IKEA SKÅDIS pegboard", ask: "Hang this on an IKEA SKÅDIS pegboard, with the hooks on this face." },
  opengrid: { label: "openGrid wall", ask: "Hang this on an openGrid wall, with Multiconnect slots on this face." },
  multiboard: { label: "Multiboard wall", ask: "Hang this on a Multiboard wall, with Multiconnect slots on this face." },
} as const

// Board 10's purge line greets the first part anyone ever builds on this machine,
// and only that one. Reading and claiming the key in one step means two builds
// landing together cannot both think they were first.
const FIRST_BUILD_KEY = "nurb-first-build"
const CONVERSATION_HIDDEN_KEY = "nurb.conversation-hidden"
const LABELS_HIDDEN_KEY = "nurb.labels-hidden"
// Folded until the person opens it: most changes are asked for in the chat.
const SETTINGS_OPEN_KEY = "nurb.part-settings-open"
const SIZES_OPEN_KEY = "nurb.sizes-open"

const TOOL_KEYS: Partial<Record<Tool, string>> = { measure: "m", section: "s", label: "l" }

interface Split {
  part: string
  pieces: Piece[]
  apart: number
  hidden: number[]
}
const WHOLE: Split = { part: "", pieces: [], apart: 0, hidden: [] }

/** The scanned objects a build showed beside the part, by name, in words. */
function scannedNames(stats: unknown): string[] {
  const objects = (stats as { objects?: { name?: unknown }[] } | undefined)?.objects
  return Array.isArray(objects) ? objects.map((o) => String(o.name ?? "")).filter(Boolean) : []
}
const MARKERS_HIDDEN_KEY = "nurb.markers-hidden"
const SCENERY_HIDDEN_KEY = "nurb.scenery-hidden"
const HARDWARE_HIDDEN_KEY = "nurb.hardware-hidden"
const HANDLES_HIDDEN_KEY = "nurb.move-handles-hidden"
// A new key: every page wrote the last one, so it does not say who really turned them off.
const SIZES_HIDDEN_KEY = "nurb.size-handles-hidden"

function readHidden(key: string): boolean {
  try {
    return localStorage.getItem(key) === "true"
  } catch {
    return false
  }
}

function saveHidden(key: string, hidden: boolean) {
  try {
    localStorage.setItem(key, String(hidden))
  } catch {
    // The View menu still works when a webview refuses storage.
  }
}

export function conversationHidden(): boolean {
  return readHidden(CONVERSATION_HIDDEN_KEY)
}

// A choice that is off until it is made, and outlives a reload.
function useHidden(key: string) {
  const [hidden, setHidden] = useState(() => readHidden(key))
  useEffect(() => saveHidden(key, hidden), [key, hidden])
  return [hidden, setHidden] as const
}

function claimFirstBuild(): boolean {
  try {
    if (localStorage.getItem(FIRST_BUILD_KEY) !== null) return false
    localStorage.setItem(FIRST_BUILD_KEY, new Date().toISOString())
    return true
  } catch {
    // A locked-down webview just never gets the greeting.
    return false
  }
}

function bedOf(project: Project | null): [number, number] | null {
  const bed = project?.printer?.bed
  return Array.isArray(bed) && bed.length >= 2 ? [Number(bed[0]), Number(bed[1])] : null
}

// How long the run on screen took, so the header's detail is about this geometry.
function buildSeconds(build: PartBuild | null): number | null {
  if (!build?.started_at || !build.finished_at) return null
  const seconds = (new Date(build.finished_at).getTime() - new Date(build.started_at).getTime()) / 1000
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null
}

// What "Choose how the pieces join" puts in the chat, for a part cut to fit the bed.
const CHOOSE_JOINT =
  "Let me choose how this part's pieces join, beside the part: filament pins, dovetails or puzzle tabs. First re-read the nurb guide's section on parts bigger than the bed."

// The price stored with the build, so the Print view has it before the slicer is asked again.
function seedStatus(slice: SliceResult | null | undefined): ExportStatus | null {
  if (slice?.kind !== "slice") return null
  return { state: "succeeded", grams: slice.grams, seconds: slice.seconds, slicer: slice.slicer }
}

// One change is worth naming, because the user wants to see it landed where they put
// it. Several are worth counting, because the list would be longer than the rail.
function applyNote(result: ApplyResult, params: Param[], diff: Params): string {
  const written = result.written
  let note: string
  if (written.length === 0) {
    // Why is all there is to say, when there is a why.
    if (result.skipped.length) return result.skipped[0].why
    note = "Nothing to save."
  } else if (written.length === 1) {
    const name = written[0]
    const param = params.find((p) => p.name === name)
    const said = (value: unknown) => sizeSaid(param, value) ?? value
    note = `Saved as rev ${result.revision}. ${name.replace(/_/g, " ")} ${said(param?.default)} → ${said(diff[name])}`
  } else {
    note = `Saved as rev ${result.revision}. ${written.length} changes.`
  }
  if (result.skipped.length > 0) note += ` ${result.skipped[0].why}`
  return note
}


function browserDownload(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const link = Object.assign(document.createElement("a"), { href: url, download: filename })
  link.click()
  // The click has handed the bytes over by the next task; the URL is not needed after.
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export default function PartView({
  project,
  opening,
  partName,
  designer: who,
  elsewhere,
  stopping,
  onStopDesigner,
  turnEnded,
  newPart = false,
  onSelectPart,
  overviewKey,
  onPartRenamed,
  onOpenProject,
  onNewPart,
  onMovePart,
  libraryOpen,
  earlierChats,
  onAddToProject,
  header,
  chat,
  chatReplies = 0,
  chatHidden: hostChatHidden,
  onChatHiddenChange,
  topInset,
  dragRegion,
  onManagePrinters,
  onManageHardware,
  onSaveFile,
  onChooseExportFolder,
  onSuggestExportSettings,
  onPointAt,
  onSay,
  pickedFeature,
  onPickFeature,
  onOpenInSlicer,
  onCopyText,
  onOpenLink,
  onStartFrom,
}: {
  project: Project | null
  /** A project is chosen and its read has not landed, which a running build can hold up. */
  opening?: boolean
  partName: string | null
  /** Who is at work in this project right now ("nurb"), while that turn runs. The stage
   * says so. Null is nobody, and a page that cannot know leaves it out. */
  designer?: string | null
  /** Set when that turn belongs to another conversation than the one on screen: what it is about, and the way there. */
  elsewhere?: ComponentProps<typeof StageWorking>["elsewhere"]
  /** That turn was stopped and has not ended yet. */
  stopping?: boolean
  onStopDesigner?: () => void
  /** How the last turn about this part ended, if it did since the app opened. */
  turnEnded?: "finished" | "stopped" | "failed" | null
  /** A new part was asked for in this project, and its first message has not been sent. */
  newPart?: boolean
  /** The strip changes parts, and whoever owns the selection is told.
   * Null is a folder's own view, with no one part chosen. */
  onSelectPart?: (name: string | null) => void
  /** Changes each time the host asks for a folder's overview, which also leaves the print plate. */
  overviewKey?: number
  /** A rename from the page. The host moves its selection (and any conversation) along. */
  onPartRenamed?: (was: string, name: string) => void
  /** Opens the project panel, from the overview. Left out when the host has none. */
  onOpenProject?: () => void
  /** Starts another part in this part's folder. All parts and the overview offer it when the host can. */
  onNewPart?: () => void
  onMovePart?: (part: Part) => void
  libraryOpen?: boolean
  earlierChats?: Project["messages"]
  /** Opens a starter as this project's new part. The empty stage offers the starters when the host can. */
  onStartFrom?: (name: string, without: string[]) => Promise<void>
  /** Puts a part that is in no folder into one. Shown where the folder cell would be. */
  onAddToProject?: () => void
  /** What the host adds to the floating header: the project picker, its own icons.
   * `before` sits ahead of the lockup (the desktop's traffic lights), `nav` stands in
   * for the part name (the desktop's tabs, which name the part themselves), `start`
   * after it (the served page's project picker). */
  header?: {
    before?: ReactNode
    onHome?: () => void
    nav?: ReactNode
    start?: ReactNode
    end?: ReactNode
  }
  /** The conversation column, 372 wide, left of the stage. Hiding it keeps it mounted. */
  chat?: ReactNode
  /** How many replies the conversation holds, so a folded chat can say one came in. */
  chatReplies?: number
  /** Controls part conversations only. Project chat is always visible. */
  chatHidden?: boolean
  onChatHiddenChange?: (hidden: boolean) => void
  /** Room for a window titlebar above the header. */
  topInset?: number
  /** The desktop drags its window by the stage and the header bar. */
  dragRegion?: boolean
  /** Opens the app's Settings screen, where the bench is managed. The served page has none. */
  onManagePrinters?: () => void
  /** Opens Settings at the saved hardware. */
  onManageHardware?: () => void
  /** Puts a downloaded file somewhere and says where. The desktop writes it to
   * Downloads and shows it in Finder; without one the browser downloads it. */
  onSuggestExportSettings?: (input: unknown) => Promise<unknown>
  onChooseExportFolder?: import("./projectFiles").ChooseDestination
  onSaveFile?: (filename: string, blob: Blob) => Promise<string | void>
  /** Puts a sentence naming a clicked spot on the part into this part's chat. */
  onPointAt?: (text: string) => void
  /** Sends a sentence to this part's agent, as the person who wrote it. The served page has nobody to send it to. */
  onSay?: (text: string) => void
  /** The sentence about the feature clicked on the part, which the chat holds for the next message.
   * The host clears it when that message goes, and the light on the part goes with it. */
  pickedFeature?: string | null
  onPickFeature?: (text: string | null) => void
  /** Saves a file and opens it in the named slicer app. Only the desktop can. */
  onOpenInSlicer?: (filename: string, blob: Blob, app: string) => Promise<void>
  /** The desktop's clipboard and browser; a page in a browser uses its own. */
  onCopyText?: (text: string) => Promise<void>
  onOpenLink?: (url: string) => void
}) {
  const projectId = project?.id ?? null
  const [localPartHidden, setLocalPartHidden] = useState(conversationHidden)
  const overview = project?.folder && !partName && !newPart
  const chatHidden = !overview && (hostChatHidden ?? localPartHidden)
  const setChatHidden = onChatHiddenChange ?? setLocalPartHidden
  // A card's request goes in the chat for the person to send, so the chat opens with it.
  const ask = onPointAt
    ? (text: string) => {
        if (!overview) setChatHidden(false)
        onPointAt(text)
      }
    : undefined
  useEffect(() => {
    if (projectId && !overview) saveHidden(CONVERSATION_HIDDEN_KEY, chatHidden)
  }, [chatHidden, projectId, overview])
  const [labelsHidden, setLabelsHidden] = useHidden(LABELS_HIDDEN_KEY)
  const [markersHidden, setMarkersHidden] = useHidden(MARKERS_HIDDEN_KEY)
  const [sceneryHidden, setSceneryHidden] = useHidden(SCENERY_HIDDEN_KEY)
  const [hardwareHidden, setHardwareHidden] = useHidden(HARDWARE_HIDDEN_KEY)
  const [handlesHidden, setHandlesHidden] = useHidden(HANDLES_HIDDEN_KEY)
  const [gridHidden, setGridHidden] = useHidden("nurb.grid-hidden")
  const [sizesHidden, setSizesHidden] = useHidden(SIZES_HIDDEN_KEY)
  // Kept for one part: another opens solid.
  const [through, setThrough] = useState<string | null>(null)
  const [settingsOpen, setSettingsOpen] = useHidden(SETTINGS_OPEN_KEY)
  const [sizesOpen, setSizesOpen] = useHidden(SIZES_OPEN_KEY)
  const [highlight, setHighlight] = useState<number | null>(null)
  const [sharpShown, setSharpShown] = useState(false)
  // A refused rename, delete or label move says why for a few seconds, then gets out of the way.
  const [stageError, setStageError] = useState<string | null>(null)
  useEffect(() => {
    if (!stageError) return
    const timer = setTimeout(() => setStageError(null), 5000)
    return () => clearTimeout(timer)
  }, [stageError])
  const stageFail = (e: unknown) => setStageError(e instanceof Error ? e.message : String(e))
  // Kept with its part: the first render of another part must not see this one's view.
  const [view, setView] = useState<{ part: string; camera: CameraState | null } | null>(null)

  const [shownValues, setValues] = useState<Params>({})
  const { building, setBuilding, buildError, setBuildError, sendParams, cancelDrag, hold, holding, pending } = useParamBuild()
  const editId = useRef(0)
  // The size last moved, which is the one the stage names while it is held.
  const moved = useRef<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [sliceStatus, setSliceStatus] = useState<ExportStatus | null>(null)
  const [settleKey, setSettleKey] = useState(0)
  const [purge, setPurge] = useState(false)

  const [sliceOpen, setSliceOpen] = useState(false)
  // Where the printer's row is drawn: in the Print view, and nowhere while the design is on
  // the stage. It is mounted all along, because it is also what prices each build.
  const [sliceHost] = useState(() => document.createElement("div"))
  // One ref for good: a new one each render would take the row out and back, and the keyboard's place with it.
  const sliceSlot = useCallback((el: HTMLDivElement | null) => void el?.append(sliceHost), [sliceHost])
  const [snapsOpen, setSnapsOpen] = useState(false)
  const [springsOpen, setSpringsOpen] = useState(false)
  const [pegboardOpen, setPegboardOpen] = useState(true)
  const [channelOpen, setChannelOpen] = useState(true)

  const parts = project?.parts ?? []
  const activeParts = useMemo(() => parts.filter((p) => !p.archived), [parts])
  // A part the agent adds lands in the strip's All parts, so that says so until it is opened.
  const [seenParts, setSeenParts] = useState<{ id: string; ids: Set<string> } | null>(null)
  useEffect(() => {
    if (project && seenParts?.id !== project.id) {
      setSeenParts({ id: project.id, ids: new Set(project.parts.map((p) => p.id)) })
    }
  }, [project, seenParts?.id])
  // Selection is by name and a rename changes the name, so for the round trip the host
  // and the project disagree on it. The part on stage stays put until they agree.
  const shownId = useRef<string | null>(null)
  // A folder with no part chosen shows the folder itself; anything else stands its
  // first part in for one that was not named.
  const inFolder = Boolean(project?.folder)
  const part =
    parts.find((p) => p.name === partName) ??
    (partName ? parts.find((p) => p.id === shownId.current) : undefined) ??
    (inFolder ? null : activeParts.find((p) => !p.assembly) ?? activeParts[0] ?? parts[0] ?? null)
  shownId.current = part?.id ?? null
  const camera = view && view.part === part?.id ? view.camera : null
  // What had been said when the chat was last open, for this conversation.
  const read = useRef({ of: "", replies: 0 })
  const conversationOf = part?.id ?? projectId ?? ""
  if (!chatHidden || read.current.of !== conversationOf) read.current = { of: conversationOf, replies: chatReplies }
  const unread = Math.max(0, chatReplies - read.current.replies)
  // The stage between the panels, which the viewer runs on under.
  const free = useRef<HTMLDivElement>(null)
  const printCard = useRef<HTMLElement>(null)
  const settingsCard = useRef<HTMLElement>(null)
  const handCard = useRef<HTMLElement>(null)
  const covers = useMemo(() => [printCard, settingsCard, handCard], [])
  // Asked only once a part has a choice, since only a choice can be a font picker.
  const [fonts, setFonts] = useState<FontChoice[]>([])
  const hasChoice = Boolean(part?.params?.some((p) => p.kind === "choice"))
  useEffect(() => {
    if (hasChoice) void fetchFonts().then(setFonts)
  }, [hasChoice])
  const partAdded = seenParts?.id === project?.id && activeParts.some((p) => !seenParts?.ids.has(p.id))
  // The folder's own views: its overview, or its print plate. Choosing a part leaves both.
  const [plateAsked, setPlateOpen] = useState(false)
  // Asked of the parts, so nobody is left on a bed that the last print has gone from.
  const noPrints = useMemo(() => nothingPrints(parts), [parts])
  const plateOpen = plateAsked && !noPrints
  useEffect(() => {
    if (partName || libraryOpen || newPart) setPlateOpen(false)
  }, [partName, libraryOpen, newPart])
  useEffect(() => setPlateOpen(false), [projectId, overviewKey])
  const drafting = inFolder && !part && newPart
  const folderBoard = inFolder && !part && !opening && !drafting
  const openName = part?.name
  const folderView = useMemo<FolderView>(
    () => (openName ? { kind: "part", name: openName } : { kind: drafting ? "new" : plateOpen ? "plate" : "overview" }),
    [openName, drafting, plateOpen]
  )
  const showFolderView = (view: FolderView) => {
    setPlateOpen(view.kind === "plate")
    onSelectPart?.(view.kind === "part" ? view.name : null)
  }
  // Anything a plate was laid out from changes with any active part's latest run or archive state.
  const buildKey = activeParts.map((p) => `${p.id}:${p.build?.finished_at ?? ""}:${p.revision ?? ""}`).join("|")
  // What the plate last came to, for the strip: a count of plates, or that it does not
  // fit yet. Only known once laid out, and cleared when anything rebuilds.
  const [plateLaid, setPlateLaid] = useState<PlateCount | null>(null)
  useEffect(() => setPlateLaid(null), [projectId, buildKey])
  // The slicer packs the set itself, so the rows' count is the most it takes.
  const mostPlates = plateLaid ? Math.max(plateLaid.plates, plateLaid.needed) : 0
  const plateText = !plateLaid
    ? null
    : plateLaid.arranges && plateLaid.plates > 0
      ? `up to ${mostPlates} ${mostPlates === 1 ? "plate" : "plates"}`
      : plateLaid.hanging > 0
      ? "Does not fit"
      : plateLaid.plates === 0
        ? "Nothing on it"
        : `${plateLaid.plates} ${plateLaid.plates === 1 ? "plate" : "plates"}`
  const plateNote = useMemo(() => (plateText ? { text: plateText, warn: plateText === "Does not fit" } : null), [plateText])
  // Sizes typed or picked on this part, which are nobody's once it is left unless nurb saved them.
  const tried = useRef(new Set<string>())
  const looseNow = useRef<string[]>([])
  // Sizes typed over the button, which are saved at once. Until the page has read them back it goes by what was typed.
  const typed = useTypedSizes(part, tried, (name, value, variant) => showValue.current(name, value, variant))
  const showValue = useRef<(name: string, value: Params[string], variant: string | null) => void>(() => {})
  const values = useMemo(() => (Object.keys(typed.patch.values).length ? { ...shownValues, ...typed.patch.values } : shownValues), [shownValues, typed.patch])
  const build = part?.build ?? null
  const hardware = build?.stats?.hardware ?? []
  const snaps = build?.stats?.snaps ?? []
  const springs = build?.stats?.springs ?? []
  const pegboard = build?.stats?.pegboard ?? []
  const channels = build?.stats?.channel ?? []
  const printSettings = build?.stats?.print_settings ?? []
  const savedHardware = project?.hardware ?? null
  const runId = build?.id ?? null
  // The shape is new and the checks have not come back. Nothing on the page may judge it yet.
  const checking = !!build?.checking
  // The wait a person sees ends when the shape at these values is on the stage.
  const rebuilding = building && !(checking && changedParams(part?.params ?? [], values, part?.overrides ?? {}).length === 0)
  const printer = project?.printer ?? null
  const copiesPrinter: CopiesPrinter | null = bedOf(project)
    ? {
        key: JSON.stringify([printer?.id, printer?.name, printer?.bed, printer?.nozzle, printer?.material, printer?.process, printer?.filament]),
        name: printer?.label ?? "Plate",
      }
    : null
  // What stands in place of the design. It holds from one part of a project to the next, and `fill`
  // is the part whose bed opens full of copies.
  const [open, setOpen] = useState<"design" | "print" | "assemble">("design")
  const [fillFor, setFillFor] = useState<string | null>(null)
  useEffect(() => setOpen("design"), [projectId, libraryOpen])
  const openPrint = (fill?: string) => {
    stopShowing.current()
    setFillFor(fill ?? null)
    setOpen("print")
  }
  const openAssemble = () => {
    stopShowing.current()
    setOpen("assemble")
  }
  const stopShowing = useRef(() => {})
  const canCopy = (p: Part) => !p.archived && !unprinted(p) && !isFitTest(p.name) && !!p.build?.glb_url

  // An earlier revision on stage in place of the current one. It is read-only: the
  // sliders, labels, exports and slicing all act on the part as it is now.
  const openHistory = useRef<() => void>(null)
  const history = useRevisionHistory(part, {
    enter: () => {
      // A drag still settling would build the current part under the old one's picture,
      // and the thumb it left would sit over geometry nobody built. The cancelled build
      // is not one to celebrate.
      cancelDrag()
      wasBuilding.current = false
      setBuilding(false)
      setValues(part?.overrides ?? {})
      resetStageTools()
      setHighlight(null)
    },
    restored: (from, to, parameter, size) => {
      // A saved size that came back is the build on its way to the page.
      if (size) setPreferred({ part: part!.id, name: size })
      else setValues({})
      setNote(`Restored ${size ? `${size} from ` : parameter ? parameter.replace(/_/g, " ") + " from " : ""}${rev(from).toLowerCase()} as ${rev(to).toLowerCase()}.`)
    },
    failed: setStageError,
  })
  const viewing = history.viewing
  // The old revision's own run while looking back, or the part's; never one for the other.
  const shownBuild = viewing ? viewing.build : build
  const verdict = verdictOf(shownBuild)
  const glbUrl = shownBuild?.glb_url ?? null
  const findings = shownBuild?.findings ?? []
  // What a person sees of the checks: the failures. A warning is the agent's to act on.
  const problems = useMemo(() => findings.filter((f) => f.severity === "fail"), [findings])
  // A picked problem is a place in one build's list, so another build lets it go.
  useEffect(() => setHighlight(null), [shownBuild?.id])
  // What polish() kept, from the same run as the findings, so it goes when that run does.
  const polished = shownBuild?.stats?.polish as { asked: number; kept: number; sharp: SharpEdge[] } | undefined
  // Another revision on the stage may be only a print, and those are in mm.
  const unit = shownBuild?.stats?.making ? part?.unit : undefined
  const failedBuild = !viewing && build?.status === "error"
  const checkingSizes = !!part?.checking_sizes
  // Described and not written yet: the person's words are all there is.
  const noDesign = part != null && part.source == null
  // Who works on what is on screen. A turn in another chat of the project says nothing about this part.
  const designer = elsewhere ? null : who
  // A turn that broke off takes its sketch along, without waiting for the engine to say
  // so. One that came after it is somebody else's.
  const brokeOff = !designer && (turnEnded === "stopped" || turnEnded === "failed")
  const during = useRef<string | undefined>(undefined)
  if (designer) during.current = part?.sketch?.id
  const sketch = viewing || (brokeOff && part?.sketch?.id === during.current) ? null : part?.sketch ?? null
  // No shape yet, and somebody is on it: the stage is a bed, with the agent's sketch once there is one.
  const drawing = !!part && !viewing && !glbUrl && !!(designer || sketch) && !project?.needs_approval
  const doing = glbUrl
    ? undefined
    : !noDesign || project?.spec
      ? "Building the first version"
      : project?.measurements.length
        ? "Noting the sizes"
        : "Thinking it through"
  // An empty stage the person can fill without the chat, from a finished part.
  // A starter being opened has a part before it has a build, and the stage keeps its
  // card saying so rather than offering to build what is already building.
  const [startingFrom, setStartingFrom] = useState(false)
  const offerStarters = (startingFrom || drafting || (!inFolder && !part && !opening)) && !viewing && !designer && Boolean(onStartFrom)
  const pickStarter = async ({ starter, without }: StarterPick) => {
    setStartingFrom(true)
    try {
      await onStartFrom?.(starter.name, without)
    } finally {
      setStartingFrom(false)
    }
  }

  // The two cues a build is allowed to make, and the one flourish on a pass. Both
  // fire only when the build happened while the user was watching: opening a part
  // that was already built is not news.
  const wasBuilding = useRef(false)
  useEffect(() => {
    if (building) wasBuilding.current = true
    if (!wasBuilding.current || building || checking) return
    wasBuilding.current = false
    if (verdict === "fail") {
      cue("error")
      return
    }
    if (verdict !== "pass") return
    cue("ready")
    // Leave a deliberately composed view alone, especially an exact face view. A size that
    // moved is compared with where it was, so the view holds still for that too.
    if (!camera && !moved.current) setSettleKey((n) => n + 1)
    if (claimFirstBuild()) setPurge(true)
  }, [building, checking, verdict])
  // The stored view is the proof a rebuild did not move the camera.
  useEffect(() => {
    if (!projectId || !part) {
      setView(null)
      return
    }
    setView({ part: part.id, camera: loadCamera(part.id, projectId, part.name) })
    setHighlight(null)
    setSharpShown(false)
  }, [part?.id])

  // A part carries the overrides its newest run was built at, so the sliders open
  // where they were left rather than back at the declared defaults.
  useEffect(() => {
    editId.current++
    cancelDrag()
    setValues(part?.overrides ?? {})
    setNote(null)
    setSaveError(null)
    setBuildError(null)
    setBuilding(false)
    // The child's own effect runs before this one, so clearing here would wipe the
    // price it just reported and leave the readouts disagreeing with the row.
    setSliceStatus(seedStatus(part?.build?.slice))
  }, [projectId, part?.name])

  // A queued preview belongs to one revision, even when chat edits the same part.
  useEffect(() => {
    cancelDrag()
    setBuilding(false)
    setValues(part?.overrides ?? {})
  }, [part?.revision_id])

  useEffect(() => {
    if (!part) return
    const { id, not_saved: left } = part
    tried.current = new Set(left)
    if (left?.length) void letGo(id).catch(() => {})
    return () => {
      if (tried.current.size) void letGo(id).catch(() => {})
    }
  }, [part?.id])

  // ?variant=<name> opens the part at that saved variant: a link to one configuration.
  useEffect(() => {
    const query = new URLSearchParams(location.search)
    const wanted = query.get("variant")
    const found = wanted ? part?.variants?.find((v) => v.name === wanted) : undefined
    if (!part || !found) return
    // Once: the link names one configuration, not every part switched to after it.
    query.delete("variant")
    window.history.replaceState(null, "", `${location.pathname}?${query}`)
    setValues({ ...found.values })
    void sendParams(part.id, { ...found.values })
  }, [projectId, part?.name])

  // The variant last picked or saved, so of two that hold the same values that one is named.
  const [preferred, setPreferred] = useState<{ part: string; name: string | null } | null>(null)
  // A saved size of a part that was not open: the part comes first.
  const [wantedSize, setWantedSize] = useState<{ part: string; name: string | null } | null>(null)
  useEffect(() => {
    if (!wantedSize || part?.id !== wantedSize.part) return
    setWantedSize(null)
    setPreferred(wantedSize)
    const found = wantedSize.name === null ? null : part.variants?.find((v) => v.name === wantedSize.name)
    if (found === undefined || (currentVariant(part.params, part.overrides, part.variants ?? [], wantedSize.name)?.name ?? null) === wantedSize.name) return
    const next = found ? { ...found.values } : {}
    setValues(next)
    void sendParams(part.id, next)
  }, [part?.id, wantedSize])

  // A chat edit, a shared setting or a measurement rebuilds the part at its own
  // values, so the sliders follow the run on screen. Otherwise a download would
  // send the old numbers onto the new shape, or a parameter that no longer exists.
  useEffect(() => {
    setSaveError(null)
    if (!pending()) {
      setBuildError(null)
      setValues(part?.overrides ?? {})
    }
  }, [runId])

  // `seen` says the preview is only about the revision on the page. A size being saved makes a new one as it goes.
  const tryValues = useCallback(
    (next: Params, seen = true) => {
      editId.current++
      setValues(next)
      setNote(null)
      setSaveError(null)
      const partId = part?.id
      const changed = Object.keys({ ...values, ...next }).filter((key) => values[key] !== next[key])
      // Nothing moved, so there is nothing to build or slice.
      if (!partId || changed.length === 0) return
      moved.current = changed[0]
      // Let typing settle longer than a numeric nudge. A switch is one click.
      const kinds = changed.map((key) => typeof (next[key] ?? values[key]))
      sendParams(partId, next, kinds.includes("string") ? 250 : kinds.includes("number") ? 75 : 0, seen ? part.revision_id : undefined, [...tried.current].filter((name) => name in next))
    },
    [part?.id, part?.revision_id, sendParams, values]
  )

  const onParamsChange = useCallback((next: Params) => {
    // Set some other way now, so it is not what was typed any more.
    for (const name of tried.current) if (values[name] !== next[name]) tried.current.delete(name)
    typed.release(next)
    tryValues(next)
  }, [tryValues, typed.release, values])

  const onHold = useCallback(
    (on: boolean) => hold(on, (next) => changedParams(part?.params ?? [], next, part?.overrides ?? {}).length === 0),
    [hold, part?.params, part?.overrides]
  )

  const onApply = useCallback(
    async (diff: Params) => {
      if (!part) return
      // Applying already builds these values as a new revision.
      cancelDrag()
      wasBuilding.current = false
      setBuilding(false)
      const id = ++editId.current
      setNote(null)
      setSaveError(null)
      try {
        const result = await applyParams(part.id, diff, part.revision_id)
        if (id !== editId.current) return
        // The refetch brings the new defaults, so nothing is dirty any more.
        setBuildError(null)
        setValues({})
        setNote(applyNote(result, part.params, diff))
      } catch (failure) {
        if (id === editId.current) setSaveError(failure instanceof Error ? failure.message : "The values did not save.")
        throw failure
      }
    },
    [part?.id, part?.params, part?.revision_id, cancelDrag, setBuilding, setBuildError]
  )

  const save = useCallback(
    async (filename: string, blob: Blob) => (onSaveFile ? onSaveFile(filename, blob) : browserDownload(filename, blob)),
    [onSaveFile]
  )

  /** What a file of what is on the page is called: a saved size says which. */
  const fileName = useRef("")
  const runExport = useCallback(
    async (format: ExportFormat) => {
      if (!part) throw new Error("There is no part to download yet.")
      const filename = `${fileName.current}.${format}`
      const id = `export-${part.id}-${format}-${Date.now()}`
      activity({ id, title: `Downloading ${filename}`, tone: "working" })
      try {
        const { blob, note } = await exportPart(part.id, format, values)
        const where = await save(filename, blob)
        const saved = where ? `Saved to ${where}` : "Saved"
        activity({ id, title: `Downloading ${filename}`, detail: note ? `${saved}. ${note}` : saved, tone: "done" })
      } catch (failure) {
        activity({
          id,
          title: `Downloading ${filename}`,
          detail: failure instanceof Error ? failure.message : "The download did not finish.",
          tone: "fail",
        })
        throw failure
      }
    },
    [part?.id, part?.name, values, save]
  )

  const runInstructions = useCallback(
    async (assembly: string) => {
      const target = parts.find((p) => p.name === assembly)
      if (!target) return
      const id = `instructions-${target.id}-${Date.now()}`
      const title = "Drawing assembly instructions"
      activity({ id, title, tone: "working" })
      try {
        // The sliders hold the assembly's values only while the assembly is on screen.
        const { blob, filename } = await exportInstructions(target.id, target.id === part?.id ? values : {})
        const where = await save(filename, blob)
        activity({ id, title, detail: where ? `Saved to ${where}` : `Saved ${filename}`, tone: "done" })
      } catch (failure) {
        activity({ id, title, detail: failure instanceof Error ? failure.message : "The instructions did not finish.", tone: "fail" })
        throw failure
      }
    },
    [parts, part?.id, values, save]
  )

  // What the bar is doing to the part. A build takes a moment, and so does a part's own state
  // after a switch, so a tool the part cannot use right now waits without its controls.
  const [tool, setTool] = useState<Tool | null>(null)
  // Measuring has a bar of its own, and can also be turned on over a tool that changes how the part stands.
  const [over, setOver] = useState(false)
  const measuring = tool === "measure" || (over && (tool === "section" || tool === "apart" || tool === "move"))
  const labelling = tool === "label"
  // Hanging is one click too: the face that goes against the board, for the board chosen.
  const [board, setBoard] = useState<keyof typeof BOARDS>("skadis")
  const hanging = tool === "hang"
  // Where the section cut stands. Null when that tool is off.
  const [section, setSection] = useState<Section | null>(null)
  const [measurement, setMeasurement] = useState<Measurement | null>(null)
  // The feature that was clicked, lit with the ones like it. The chat has it as context.
  const [selected, setSelected] = useState<Selected | null>(null)
  const pickFeature = useCallback((feature: Selected | null, param?: string) => {
    setSelected(feature)
    onPickFeature?.(feature && featureText(feature, param))
  }, [onPickFeature])
  const held = useRef(false)
  useEffect(() => {
    // Sent, or taken off in the chat.
    if (held.current && !pickedFeature) setSelected(null)
    held.current = !!pickedFeature
  }, [pickedFeature])
  const progress = useProgress(projectId, part?.name ?? null)
  const nameOf = (name: string) => spokenName(parts.find((p) => p.name === name) ?? { name })
  // An assembly's pieces, as the viewer finds them, how far they are pulled apart and which
  // are hidden. Kept for one part: another starts whole, and its viewer looks again.
  const [split, setSplit] = useState<Split>(WHOLE)
  const { pieces, apart, hidden } = split.part === part?.id ? split : WHOLE
  const onPieces = useCallback(
    (pieces: Piece[]) =>
      setSplit((was) => {
        if (was.part !== part?.id) return { ...WHOLE, part: part?.id ?? "", pieces }
        // A number means the same piece only while the set is the same.
        const same = was.pieces.length === pieces.length && was.pieces.every((p, i) => p.part === pieces[i].part)
        return { ...was, pieces, hidden: same ? was.hidden : [] }
      }),
    [part?.id]
  )
  // The piece that was clicked, whose name and actions stand beside it.
  const [chosen, setChosen] = useState<number | null>(null)
  // What was clicked on it, which goes with a change asked for from its menu.
  const chosenAt = useRef<Selected | null>(null)
  // What can be done by hand where the part was clicked, and the change once it is asked for.
  const [clickedAt, setClickedAt] = useState<HandClick | null>(null)
  const revisions = useMemo(() => new Map(parts.map((p) => [p.id, p.revision_id])), [parts])
  const byHand = useHandEdit({ partId: part?.id, values, revisions, onSaved: (changed) => {
    setClickedAt(null)
    // An assembly draws its pieces as they were when it was built.
    if (part && changed !== part.id) sendParams(part.id, values)
  }, onResize: async (param, size) => {
    // Only this size is saved. Any other the person is trying stays as it is.
    const { [param]: _, ...trying } = values
    return (await applyParams(part!.id, { [param]: size }, part!.revision_id, trying)).revision_id
  } })
  const handling = byHand.edit?.step === "asked" || byHand.edit?.step === "saving" || byHand.edit?.step === "refused"
  const leaveHand = useRef(() => {})
  leaveHand.current = () => {
    setClickedAt(null)
    // A change being saved is finished, and its card comes back with Undo.
    if (byHand.edit && byHand.edit.step !== "saving") byHand.close()
  }
  const pieceSet = pieces.map((p) => p.part).join("\n")
  useEffect(() => setChosen(null), [part?.id, viewing?.id, tool, pieceSet])
  useEffect(() => {
    if (tool || viewing) leaveHand.current()
  }, [viewing?.id, tool])
  // A problem marks a spot on the part, so showing one brings every piece back.
  useEffect(() => {
    if (highlight != null) setSplit((was) => (was.hidden.length ? { ...was, hidden: [] } : was))
  }, [highlight])
  // The label being named or renamed: `was` is its saved name, missing for a new spot.
  const [draft, setDraft] = useState<{ point: PartLabel["point"]; was?: string; feature?: PartLabel["role"] } | null>(null)
  // A label waiting for its new spot: label mode, but the click moves it instead of naming one.
  const [moving, setMoving] = useState<string | null>(null)
  /** Turns a tool on in place of the one that was, or puts the part back as it was. */
  const pickTool = useCallback((next: Tool | null) => {
    setTool(next)
    setOver(false)
    setMeasurement(null)
    setDraft(null)
    setMoving(null)
    setSection(next === "section" ? { axis: "z", t: 0.5 } : null)
    setSplit((was) => ({ ...was, apart: next === "apart" ? 1 : 0 }))
    // Naming a spot among hidden names would be naming it blind.
    if (next === "label") setLabelsHidden(false)
  }, [])
  const resetStageTools = useCallback(() => pickTool(null), [pickTool])
  useEffect(resetStageTools, [part?.id])
  const picking = labelling || measuring || hanging
  // A measurement belongs to the geometry it was picked on, so clear it whenever a new build lands.
  useEffect(() => {
    setMeasurement(null)
    pickFeature(null)
    setClickedAt(null)
    setDraft(null)
    setMoving(null)
    setTool((was) => (was === "label" ? null : was))
  }, [glbUrl])
  const labelRun = glbUrl ? new URLSearchParams(glbUrl.split("?")[1]).get("run") ?? undefined : undefined
  // A part that has never been built has nothing to lay on a bed.
  const canPrint = !!part && !viewing && !noDesign && !!build?.glb_url
  const onPrint = open === "print" && canPrint
  const canAssemble = canPrint && assembles(part)
  const making = makingOf(part)
  const partUnprinted = unprinted(part)
  // The whole project's, so the header says one thing from piece to piece.
  const mixed = !!making || activeParts.some((p) => makingOf(p))
  const onAssemble = open === "assemble" && canAssemble
  // Make opens on the sheet, because the cutting comes first. Null is the plates.
  const cuts = onPrint && sheetTabs(making).length > 0
  const [sheet, showSheet] = useState<Cut | null>(FIRST_CUT)
  // The sheets by their tabs, once somebody has seen how many it takes, for beside the plates.
  const [sheets, setSheets] = useState<CutTab[] | null>(null)
  // The tool somebody came for from the project's overview, until its design is open.
  const cutFor = useRef<{ part: string; cut: Cut } | null>(null)
  useEffect(() => {
    showSheet(cutFor.current?.part === part?.name && cutFor.current ? cutFor.current.cut : FIRST_CUT)
    cutFor.current = null
    setSheets(null)
  }, [part?.id])
  // The design is off the stage, with its tools and its keys.
  const away = onPrint || onAssemble
  // Asked for once: coming back to the part later keeps the count it was left at.
  useEffect(() => {
    if (onPrint && fillFor === part?.id) setFillFor(null)
  }, [onPrint, fillFor, part?.id])
  // The stage's keys, shown beside the controls they press. Typing in a field
  // or a dialog never reaches them, and a key held with Cmd or Ctrl belongs to
  // the browser or the app, except Cmd+\, which hides the conversation.
  const tools = useRef<HTMLDivElement>(null)
  const awayStage = useRef<HTMLDivElement>(null)
  const emptyStage = useRef<HTMLDivElement>(null)
  const onPick = useCallback(
    ({ point, normal, on }: { point: [number, number, number]; normal: [number, number, number]; on: "part" | "object" }) => {
      // A label names a place on the part; the object beside it is not the part.
      if ((labelling || hanging) && on === "object") return
      if (hanging) {
        pickTool(null)
        setChatHidden(false)
        onPointAt?.(joinSpots([spotText(point, normal, on)], BOARDS[board].ask))
        return
      }
      if (!labelling) return
      setTool(null)
      if (moving && part) {
        setMoving(null)
        const role = part.labels?.find((label) => label.name === moving)?.role
        void setLabel(part.id, moving, point, labelRun, role).catch((failure: unknown) =>
          setStageError(failure instanceof Error ? failure.message : "The label did not move.")
        )
      } else {
        setDraft({ point })
        if (part && build?.label_features && labelRun) {
          void labelFeature(part.id, labelRun, point).then(
            (feature) => setDraft((d) => d?.point === point ? { ...d, feature } : d),
            () => {} // A point can still be named without tracking.
          )
        }
      }
    },
    [labelling, hanging, board, pickTool, moving, part, build?.label_features, labelRun, onPointAt, setChatHidden]
  )
  const partId = part?.id
  // Where the pieces are, for a measurement between two that are not where they were built.
  const [posedAt, setPosedAt] = useState<string | undefined>()
  const stands = apart > 0 ? "pulled apart" : posedAt
  const anchors = useMemo<ViewerAnchor[]>(() => {
    const measureAnchor: ViewerAnchor[] = []
    if (measurement) {
      // One thing clicked says its own size where it was clicked, and two say the gap between them.
      const { from, to } = measurement.gap ?? { from: measurement.first.at, to: measurement.first.at }
      const readout = measureReadout(measurement, stands)
      measureAnchor.push({
        key: `measure:${from.join(",")}:${to.join(",")}`,
        point: [0, 1, 2].map((k) => (from[k] + to[k]) / 2) as [number, number, number],
        asShown: true,
        node: (
          <div
            role="status"
            aria-label="Measurement readout"
            className="-translate-y-full -mt-2 flex flex-col gap-0.5 whitespace-nowrap rounded-[4px] border border-ink bg-ground px-2.5 py-1.5 shadow-sm"
          >
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-label font-semibold text-ink" title={measurement.gap?.about ? "One of these is curved, and its shape on screen is drawn with flat pieces." : undefined}>{readout.main}</span>
              <div className="flex items-center gap-1">
                {onPointAt && !viewing && measurement.second ? (
                  <button
                    type="button"
                    onClick={() => {
                      setChatHidden(false)
                      onPointAt(measureText(measurement, stands))
                    }}
                    title="Send this measurement to the chat"
                    className="text-caption rounded-[2px] border border-line px-1.5 py-0.5 text-ink-soft transition-colors hover:border-panel-edge hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                  >
                    Ask
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setMeasurement(null)}
                  aria-label="Clear measurement"
                  title="Clear measurement"
                  className="flex h-5 w-5 items-center justify-center rounded-[2px] text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                >
                  <Icon name="xmark" />
                </button>
              </div>
            </div>
            {readout.more.map((line) => <span key={line} className="text-caption text-ink-soft">{line}</span>)}
          </div>
        ),
      })
    }
    // A label marks the current surface; on an older shape it would mark nothing.
    if (!partId || viewing) return measureAnchor
    const shown: ViewerAnchor[] = (labelsHidden || hidden.length > 0 ? [] : part?.labels ?? [])
      .filter((label) => label.name !== draft?.was)
      .map((label) => ({
        key: `label:${label.name}`,
        point: label.point,
        keepVisible: !!label.role && label.on_part === false,
        node: <LabelTag label={label} onOpen={() => setDraft({ point: label.point, was: label.name })} />,
      }))
    if (!draft) return [...shown, ...measureAnchor]
    const was = draft.was
    const close = () => setDraft(null)
    const editor = (
      <LabelEditor
        key={was ?? draft.point.join(",")}
        was={was}
        feature={draft.feature}
        onCancel={close}
        onSave={async (name, role) => {
          if (was === undefined) {
            // Saving under a taken name would move that label here; Move is the way to do that.
            if (part?.labels?.some((label) => label.name === name)) {
              throw new Error(`This part already has a label called ${name}.`)
            }
            await setLabel(partId, name, draft.point, labelRun, role)
          } else if (name !== was) await renameLabel(partId, was, name)
          close()
        }}
        onMove={
          was === undefined
            ? undefined
            : () => {
                pickTool("label")
                setMoving(was)
              }
        }
        onRemove={
          was === undefined
            ? undefined
            : async () => {
                await deleteLabel(partId, was)
                close()
              }
        }
      />
    )
    return [...shown, { key: "label-draft", point: draft.point, keepVisible: true, node: editor }, ...measureAnchor]
  }, [partId, part?.labels, labelRun, draft, labelsHidden, hidden.length, viewing, measurement, stands, onPointAt, setChatHidden])

  // Pass a stable slicer name to the desktop. Its native command resolves the
  // installed or user-configured executable, including Windows paths with spaces.
  const printerName = project?.printer?.name ?? null
  const [slicer, setSlicer] = useState<{ name: string; app: string } | null>(null)
  const loadSlicer = useCallback(() => {
    if (!onOpenInSlicer) return
    let live = true
    fetchPrinters(printerName)
      .then((workshop) => {
        if (!live) return
        const opener = workshop.opener
        setSlicer(opener?.name ? { name: slicerName(opener.name, opener.label), app: opener.name } : null)
      })
      .catch(() => {})
    return () => {
      live = false
    }
  }, [onOpenInSlicer, printerName])
  useEffect(() => loadSlicer(), [loadSlicer])
  useLive((event) => {
    if (event.kind === "workshop") loadSlicer()
  })

  const openInSlicer = useCallback(async () => {
    if (!part || !slicer || !onOpenInSlicer) return
    const filename = `${fileName.current}.3mf`
    const id = `slicer-${part.id}-${Date.now()}`
    activity({ id, title: `Opening ${filename} in ${slicer.name}`, tone: "working" })
    try {
      const { blob, note } = await exportPart(part.id, "3mf", values)
      await onOpenInSlicer(filename, blob, slicer.app)
      const detail = note ? `Saved to Downloads. ${note}` : "Saved to Downloads"
      activity({ id, title: `Opening ${filename} in ${slicer.name}`, detail, tone: "done" })
    } catch (failure) {
      const detail = failure instanceof Error ? failure.message : `${slicer.name} did not open it.`
      activity({ id, title: `Opening ${filename} in ${slicer.name}`, detail, tone: "fail" })
      throw failure
    }
  }, [part?.id, values, slicer, onOpenInSlicer])

  const onCamera = useCallback(
    (state: CameraState) => {
      if (!part) return
      saveCamera(part.id, state)
      setView({ part: part.id, camera: state })
    },
    [part?.id]
  )

  // The build records its bounding box; the panel's footer reads a size.
  const stats = useMemo<BuildStats | null>(() => {
    const raw = shownBuild?.stats
    if (!raw) return null
    return { ...raw, size_mm: (raw.size_mm as BuildStats["size_mm"]) ?? raw.bbox }
  }, [shownBuild?.stats])

  // A dimension of a real object the plan fixed (a measured phone, a published screw
  // size) is not the user's to drag, so the page shows it locked.
  // A size the person asked for or a rule of thumb stays a slider: it is a starting
  // point, and locking it took away the one control the person most wants.
  const locked = useMemo(() => {
    if (part?.set_by_plan) return new Set(part.set_by_plan)
    const plan = project?.spec
    if (!plan || plan.part_name !== part?.name) return new Set<string>()
    return new Set(plan.dimensions.filter((d) => ["measured", "standard"].includes(dimensionSource(d))).map((d) => d.name))
  }, [project?.spec, part?.name, part?.set_by_plan])

  // The spec fixed the name; the part holds the number, so the row reads the part.
  const pinned = useMemo<PinnedParam[]>(
    () =>
      (part?.params ?? [])
        .filter((p) => locked.has(p.name))
        .map((p) => ({ name: p.name, value: sizeSaid(p, values[p.name] ?? p.default) ?? `${values[p.name] ?? p.default} mm` })),
    [part?.params, locked, values]
  )

  // Instead of, not as well as: a pinned dimension listed above and offered as a
  // size below would be the same number twice, and only one of them locked.
  const unlocked = useMemo<Param[]>(
    () => (part?.params ?? []).filter((p) => !locked.has(p.name)),
    [part?.params, locked]
  )
  // One that only drives a motion is what Move is for. Standing anywhere else than it was
  // written, it shows, because Move puts nothing back.
  const draggable = useMemo<Param[]>(
    () => unlocked.filter((p) => !p.pose || (values[p.name] ?? p.default) !== p.default),
    [unlocked, values]
  )

  // What a person picks leads the card, and the sizes wait behind a row under it. With nothing
  // to pick, the card is the sizes.
  const { choices } = useMemo(() => splitParams(draggable), [draggable])
  const choosing = !!part?.variants?.length
  const variants = useMemo(() => typed.patch.variants(part?.variants ?? []), [part?.variants, typed.patch])
  const currentPicked = useMemo(
    () => currentVariant(unlocked, values, variants, preferred?.part === part?.id ? preferred?.name : null),
    [unlocked, values, variants, preferred, part?.id]
  )
  fileName.current = `${part?.name}${currentPicked && !viewing ? ` - ${fileStem(currentPicked.name)}` : ""}`

  const artwork = useMemo(
    () =>
      project
        ? {
            kept: (project.artwork ?? []).map((art) => ({ name: art.name, picture: artworkPicture(project.id, art) })),
            onAdd: (file: File) => addArtwork(project.id, file),
          }
        : undefined,
    [project?.id, project?.artwork]
  )

  // Matched against the run on screen, at the values it was built at, so a drag still
  // rebuilding keeps its handle. Off for an old revision, while a click marks a spot,
  // and for a part whose sizes are not its own to change.
  // A run with no box (failed, or still going) keeps the last good model on screen, so
  // its handles stay too: a drag that breaks the build must still be able to drag back.
  const lastGood = useRef<{ part: string; revision: string | null; box: [number, number, number]; values: Params } | null>(null)
  // The box the page draws, screws in the wall and all, because a handle stands on it.
  const runBox = (build?.stats?.drawn_bbox ?? build?.stats?.bbox) as [number, number, number] | undefined
  // Opened on a size that doesn't build, the page starts from the shape the engine still has.
  const shownBox = build?.undo?.bbox
  if (part && !runBox && shownBox && lastGood.current?.part !== part.id) lastGood.current = { part: part.id, revision: part.revision_id, box: shownBox, values: build!.undo!.values }
  const shown = useRef(new Map<string, boolean>())
  if (part && runBox) {
    const was = lastGood.current
    const now = { part: part.id, box: runBox, values: part.overrides ?? {} }
    // What moves where is this source's own answer, so another revision starts over.
    if (was?.part !== part.id || was.revision !== part.revision_id) shown.current = new Map()
    else {
      const said = shows(part.params, was, now)
      if (said) shown.current.set(...said)
    }
    lastGood.current = { ...now, revision: part.revision_id }
  }
  const matched = lastGood.current?.part === part?.id ? lastGood.current : null
  const currentBuild = !viewing && !rebuilding && !buildError && !build?.stale && build?.status === "ok"
  // The build request can finish before the change bus delivers its matching run.
  const bending = currentBuild && build.stats.bending && part?.params.every(
    (p) => (values[p.name] ?? p.default) === (part.overrides?.[p.name] ?? p.default)
  ) ? build.stats.bending : undefined
  // A typed size that is not saved has its own row over the button.
  const settled = useMemo(() => typed.patch.params(draggable), [draggable, typed.patch])
  const told = typed.row && (typed.row.kind === "held" || typed.row.kind === "lost") ? typed.row.param.name : null
  // The choices are in the print card, which saves them itself. One left unsaved from before still says so here.
  const choiceNames = useMemo(() => new Set(choices.map((p) => p.name)), [choices])
  const [trying, setTrying] = useState<Set<string>>(new Set())
  useEffect(() => setTrying(new Set()), [part?.id])
  const rest = useMemo(() => {
    const dirty = dirtyValues(settled, values)
    return settled.filter((p) => !choiceNames.has(p.name) || (p.name in dirty && !trying.has(p.name) && !currentPicked))
  }, [settled, values, choiceNames, trying, currentPicked])
  const nothingToSet = !viewing && !rest.length && !part?.variants?.length && !pinned.length && !polished && !bending && !snaps.length && !springs.length && !pegboard.length && !channels.length && !part?.fixed_copy && !project?.measurements.some((m) => m.fit_family && part?.measures?.includes(m.name))
  // Folded, the stage runs on under the button and beside the print card.
  const settingsShown = settingsOpen && !nothingToSet
  const sizesShown = settingsShown && (sizesOpen || !choosing)
  // Folded, the card still says what is not saved, unless a saved variant holds exactly that.
  const unsaved = !viewing && !currentPicked && Object.keys(dirtyValues(rest, values)).some((name) => name !== told && !tried.current.has(name))
  const said = note ?? saveError
  const settingsPending = !viewing && (unsaved || !!said)
  // What a folded card said is read in a moment, and then it is a button again.
  useEffect(() => {
    if (settingsShown || !note) return
    const timer = setTimeout(() => setNote(null), 6000)
    return () => clearTimeout(timer)
  }, [settingsShown, note])
  const ready = currentBuild && !picking && !apart
  const motion = currentBuild && !part?.archived && build?.motion?.length ? build.motion : undefined
  // Taking hold of a piece that moves is the tool too, so the bar follows the hand.
  // In a section cut it only moves: the cut stays open and stays the tool.
  const swings = tool === "move" || tool === "section"
  const played = usePlayback(runId, tool === null || swings ? motion : undefined, swings)
  const playback = played && { ...played, seek: (...at: Parameters<typeof played.seek>) => {
    if (at[2] && tool !== "section") setTool("move")
    played.seek(...at)
  } }
  // What an agent is showing stands in for the person's own cut, pose and camera, which stay as they are underneath.
  const { show, held: theirs, stop: endShowing, turned: onTurned } = useFollowing({
    partId: part?.id,
    runId: currentBuild && !checking && !away ? runId : null,
    // Any turn in the project can point at this part.
    working: !!who,
    busy: picking || !!draft || holding,
  })
  stopShowing.current = endShowing
  // Its last pointer can outlast the turn, so the name is kept with the turn.
  const shower = useRef<{ turn: string | null; who: string } | null>(null)
  if (show && who) shower.current = { turn: show.turn, who }
  const agent = show && shower.current?.turn === show.turn ? shower.current.who : null
  const shownFrame = useShownFrame(show, motion)
  const shownTrack = show?.motion && motion ? motion[show.motion.track] : undefined
  const stagePlayback = !show ? playback : shownTrack && motion && shownFrame !== undefined
    ? {
        tracks: motion, track: shownTrack, frame: shownFrame,
        // A hand on the handle takes over from where it is.
        seek: (...at: Parameters<NonNullable<typeof playback>["seek"]>) => {
          endShowing()
          if (tool === "apart") return pickTool("move")
          played?.seek(...at)
          if (tool !== "section") setTool("move")
        },
      }
    : undefined
  const position = playback && playback.track.positions[playback.frame] !== playback.track.at
    ? `at ${Number(playback.track.positions[playback.frame].toFixed(1))}${motionUnit(playback.track) === "mm" ? " mm" : "°"}` : undefined
  if (position !== posedAt) setPosedAt(position)
  const sweep = useSweep(playback)
  const setApart = (apart: number) => setSplit((was) => ({ ...was, apart }))
  // Every tool this part can use, in the order the bar shows them.
  const previewing = playback && playback.track.positions[playback.frame] !== playback.track.at
  const usable: Tool[] = !glbUrl ? [] : viewing ? ["measure", "section"] : [
    "measure",
    "section",
    ...(pieces.length >= 2 ? ["apart" as const] : []),
    ...(motion ? ["move" as const] : []),
    ...(onPointAt && pegboard.length > 0 ? ["hang" as const] : []),
    "label",
  ]
  const startTool = (next: Tool | null) => {
    endShowing()
    pickTool(next)
    // Pressing Move shows what moves, once, and leaves it where it was.
    if (next === "move") setTimeout(() => sweepNow.current(), 50)
  }
  const sweepNow = useRef(sweep)
  sweepNow.current = sweep
  // Edges and faces are the kernel's own, on a part that is one shape as it was built. A mesh has
  // none, a part cut for the bed is drawn in pieces, and while an agent works the part is its to change.
  const handy = currentBuild && !checking && !designer && !part?.archived && !part?.fixed_copy && !project?.needs_approval &&
    !Array.isArray(build?.stats?.meshes) && !build?.stats?.pieces && !previewing && (tool === null || tool === "apart")
  const onHand = (spot: HandSpot | null, piece: Piece | null) => {
    if (byHand.edit?.step === "saving") return
    if (byHand.edit) byHand.close()
    setClickedAt(spot && (!pieces.length || piece?.part) ? { spot, piece: piece?.part || undefined } : null)
  }
  const handEdits = (build?.stats?.hand_edits ?? []) as MadeByHand[]
  const made = selected ? madeByHand(selected, handEdits) : undefined
  const startHand = (click: HandClick) => {
    setClickedAt(null)
    setChosen(null)
    pickFeature(null)
    void byHand.start(click)
  }
  const askByHand = ask && ((text: string) => {
    leaveHand.current()
    pickFeature(null)
    ask(text)
  })
  const placing = handling && byHand.edit ? byHand.edit : null
  const plugged = placing && placing.step !== "refused" && placing.click.spot.kind === "hole" ? { ...placing.click.spot, size: placing.size } : null
  const handSketch = useMemo(
    () => plugged && { id: `by-hand:${plugged.id}:${plugged.at.join()}:${plugged.size}`, shapes: [plug(plugged.at, plugged.normal, plugged.size)], motion: null },
    [plugged?.id, plugged?.at.join(), plugged?.size]
  )
  const keys = useRef<(event: KeyboardEvent) => void>(() => {})
  keys.current = (event) => {
    // The shell keeps this screen mounted under the library and lays settings
    // over it; a stage whose tools are hidden or covered takes no keys.
    // A revision that never built has no stage tools, so the banner stands in for them.
    if (event.defaultPrevented || event.isComposing || !stageOnTop(viewing ? history.banner.current : away ? awayStage.current : tools.current ?? emptyStage.current)) return
    const target = event.target
    // A slider takes keys too, and so does a list in the bar, but Escape there still ends the tool.
    const leaving = event.key === "Escape" && target instanceof Element && (target.matches("input[type=range]") || (target.matches("select") && tools.current?.contains(target)))
    if (!leaving && target instanceof Element && target.closest("input, textarea, select, [contenteditable=''], [contenteditable='true'], [role='dialog']")) return
    const mod = event.metaKey || event.ctrlKey
    if (mod && !event.altKey && !event.shiftKey && event.key === "\\" && chat) {
      setChatHidden(!chatHidden)
    } else if (mod && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "z" && !away && !viewing) {
      if (!undoTyped()) return
    } else if (mod || event.altKey || away) {
      // The rest are about the design, and something else is on the stage.
      return
    } else if (history.comparing) {
      if (event.key !== "Escape" || history.restoring) return
      history.back()
    } else if (viewing) {
      // Labels are about the part as it is now, not the one on stage.
      const wanted = usable.find((t) => TOOL_KEYS[t] === event.key.toLowerCase())
      if (wanted) pickTool(tool === wanted ? null : wanted)
      // The tool ends first, the same as on the current part; the next Escape leaves the revision.
      else if (event.key === "Escape" && tool) pickTool(null)
      else if (event.key === "Escape") history.back()
      else return
    } else if (event.key === "Escape" && show) {
      endShowing()
    } else if (event.key === "Escape" && (clickedAt || (byHand.edit && byHand.edit.step !== "saving"))) {
      setChosen(null)
      leaveHand.current()
      if (selected) pickFeature(null)
    } else if (event.key === "Escape" && clicked) {
      setChosen(null)
    } else if (event.key === "Escape" && tool && !draft) {
      pickTool(null)
    } else if (event.key === "Escape" && selected && !draft) {
      pickFeature(null)
    } else {
      const wanted = usable.find((t) => TOOL_KEYS[t] === event.key.toLowerCase())
      if (!wanted) return
      endShowing()
      // Measuring goes over a cut, a swing or pieces pulled apart, and leaves them as they are.
      if (wanted === "measure" && (tool === "section" || tool === "apart" || tool === "move")) {
        setOver(!over)
        setMeasurement(null)
        return event.preventDefault()
      }
      pickTool(tool === wanted ? null : wanted)
    }
    event.preventDefault()
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => keys.current(event)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  // The rail's own button writes the same request in the chat, for the person to send.
  const fix = part?.archived ? undefined : part?.next_steps?.find((step) => step.id === "fix")?.say
  const askForFix = ask && fix ? () => ask(fix) : undefined
  // How the page does each step the engine offers. One it cannot do right now is left out.
  const offered: OfferedStep[] = !part || viewing || building || checking || away || checkingSizes ? [] : (part.next_steps ?? []).flatMap((step) => {
    if (step.id === "sizes" && step.say) {
      // It is in the chat already, and the numbers in it are the ones of now.
      if (project?.messages.filter((m) => !inFolder || m.part === part.name).at(-1)?.payload?.type === "sizes") return []
      return [{ ...step, run: () => void listSizes(part.id).catch(() => onSay?.(step.say!)) }]
    }
    if (step.say) return [step]
    const at = problems.findIndex((p) => p.where)
    const run = {
      print_file: canPrint ? () => openPrint() : undefined,
      make: canPrint ? () => openPrint() : undefined,
      copies: canCopy(part) ? () => openPrint(part.id) : undefined,
      pull_apart: pieces.length >= 2 ? () => startTool("apart") : undefined,
      motion: motion ? () => startTool("move") : undefined,
      show_problem: at >= 0 ? () => setHighlight(at) : undefined,
      history: () => openHistory.current?.(),
    }[step.id]
    return run ? [{ ...step, run }] : []
  })
  const nextSteps = useSteadySteps(offered)
  const holes = useMemo(() => {
    if (!ready) return
    return stats?.hole_controls?.filter((h) => draggable.some((p) =>
      p.name === h.param && (p.kind === "float" || p.kind === "int") &&
      (values[p.name] ?? p.default) === (part?.overrides?.[p.name] ?? p.default)
    ))
  }, [ready, stats, draggable, values, part?.overrides])
  // Scope both directions to this mesh, even on the first render after a switch.
  const owner = holes?.length ? `${part?.id}:${runId}` : null
  const [size, setSize] = useState<{ owner: string | null; focus?: string; hover?: string; reveal?: { param: string } }>({ owner })
  if (size.owner !== owner) setSize({ owner })
  const highlightSize = (source: "focus" | "hover", name?: string) =>
    setSize((prior) => (source === "focus" ? { owner, focus: name } : { owner, focus: prior.focus, hover: name }))
  const faces = !ready
    ? undefined : stats?.face_controls?.filter((f) => draggable.some((p) => p.name === f.param))

  // The size line over the button. A number can be typed in where one size is known to be that number, and it is the
  // same number on the line and in the box the page draws.
  const measures = stats?.size_mm ?? matched?.box
  const plain = viewing || !part || part.archived || part.fixed_copy || !!stats?.finished_bbox || !!position || !!project?.needs_approval
  const lineSizes = useMemo<LineSize[] | null>(() => {
    if (plain || !measures) return null
    const known = sizeHandles(draggable, matched?.values ?? {}, matched?.box)
    const taken = known.map((h) => h.param.name)
    return (["x", "y", "z"] as const).map((axis, i) => {
      const mm = measures[i]
      const param = known.find((h) => h.axis === axis && matched && lineText(matched.box[i]) === lineText(mm) && Math.abs(matched.box[i] - mm) < 0.05)?.param
      if (!param) {
        // A size the plan has fixed is not for the agent to get around, and without a chat there is nobody to ask.
        const fixed = matched && sizeHandles((part?.params ?? []).filter((p) => locked.has(p.name)), matched.values, matched.box).some((h) => h.axis === axis)
        if (fixed || !onSay) return { axis, mm }
        const asked = inUnit({ name: sideCalled(axis, taken).name, kind: "float", default: mm }, unit)
        return { axis, mm, ask: true, param: asked, value: unit ? mm : Math.round(mm * 10) / 10 }
      }
      const refused = typed.row?.kind === "held" && told === param.name && (typed.row.limit || failedBuild) ? (typed.row.to as number) : null
      const value = refused ?? ((values[param.name] ?? param.default) as number)
      // The line says one unit, and so does the number typed in it, whatever the design counts in.
      return { axis, mm, param: inUnit(param, unit), value, bad: refused !== null || (failedBuild && !!build?.undo?.changed.some((move) => move.name === param.name)) }
    })
  }, [plain, measures, draggable, matched, values, unit, told, typed.row, failedBuild, build?.undo, part?.params, locked, !onSay])
  const [pointed, setPointed] = useState<Axis | null>(null)
  const [typing, setTyping] = useState<Typing | null>(null)
  // The sizes that are neither on the line nor in a row of their own over it, for Tab.
  const others = useMemo(() => {
    const placed = new Set([...choices.map((p) => p.name), ...(lineSizes ?? []).flatMap((s) => (s.param && !s.ask ? [s.param.name] : []))])
    return numbersOf(draggable).filter((p) => !placed.has(p.name)).map((p) => ({ param: inUnit(p, unit), value: (values[p.name] ?? p.default) as number }))
  }, [draggable, choices, lineSizes, values, unit])
  useEffect(() => {
    setPointed(null)
    setTyping(null)
  }, [part?.id, viewing?.id, plain])
  const lineOn = !lineSizes || picking || apart ? undefined : lineSizes.find((s) => s.param && s.axis === (typing ? typing.axis : pointed))
  const lineMm = lineOn && (typing ? typing.value : lineOn.value!) * (lineOn.param!.mm ?? 1)
  const lineAt = useMemo<ViewerSize | null>(() => {
    if (!lineOn || lineMm === undefined) return null
    return {
      key: `line:${lineOn.axis}`,
      axis: lineOn.axis,
      line: true,
      node: (
        <div className="pointer-events-none! flex h-[26px] items-center gap-2 rounded-[4px] border border-ink bg-ground px-2 text-[13px] leading-[18px] font-medium whitespace-nowrap text-ink">
          {sizeName(lineOn.param!)}
          <span className="mono-value">{lineText(lineMm, unit)} <span className="font-normal text-muted">{unit ?? "mm"}</span></span>
        </div>
      ),
    }
  }, [lineOn?.axis, lineOn?.param?.name, lineMm, unit])
  const shownPart = useRef(part?.id)
  shownPart.current = part?.id
  /** A choice is on the part before it is saved, so what it was is what the part holds. */
  const saveChoice = (param: Param, value: Params[string]) => {
    setLive(null)
    tried.current.add(param.name)
    const variant = currentPicked?.name ?? standing.current
    if (!part) return
    const from = typed.holds(part, param.name, variant)
    if (from === undefined) return
    const next = { ...values, [param.name]: value }
    const own = part?.params.find((p) => p.name === param.name)
    if (!variant && value === own?.default) delete next[param.name]
    if (shownPart.current === part.id) tryValues(next, false)
    if (from === value) return
    const { [param.name]: _, ...trying } = variant ? {} : dirtyValues(settled, values)
    if (variant) setPreferred({ part: part!.id, name: variant })
    typed.save(part, param, from, value, variant, trying)
  }
  // The saved variant somebody is on, also while a word of it is being typed and nothing is equal to it.
  const standing = useRef<string | null>(null)
  const stood = variants.find((v) => v.name === standing.current)
  if (currentPicked) standing.current = currentPicked.name
  else if (!trying.size || !stood || settled.some((p) => !trying.has(p.name) && (values[p.name] ?? p.default) !== (stood.values[p.name] ?? p.default))) standing.current = null
  // The choice whose field somebody is still in, or whose count still rests, which is saved in a moment.
  const [live, setLive] = useState<string | null>(null)
  const tryChoice = (name: string, value: Params[string]) => {
    setLive(name)
    tried.current.add(name)
    if (!trying.has(name)) setTrying(new Set(trying).add(name))
    tryValues({ ...values, [name]: value })
  }
  const saveTyped = (param: Param, value: number) => {
    const { name } = param
    const variant = currentPicked?.name ?? standing.current
    const own = part?.params.find((p) => p.name === name)
    if (!own) return
    const from = (values[name] ?? own.default) as number
    if (value === from) return typed.setRow(null)
    const over = limitOf(param, value)
    if (over) return typed.setRow({ kind: "held", param, from, to: value, why: over.why, near: over.near, limit: true, variant })
    tried.current.add(name)
    if (!trying.has(name)) setTrying(new Set(trying).add(name))
    const next = { ...values, [name]: value }
    if (!variant && value === own.default) delete next[name]
    if (variant) setPreferred({ part: part!.id, name: variant })
    const { [name]: _, ...others } = variant ? {} : dirtyValues(settled, values)
    typed.save(part!, param, from, value, variant, others)
    tryValues(next, false)
  }
  // What was put back is what shows, so a change to a saved variant brings that one up.
  const askForSize = (param: Param, value: number, axis: Axis) => {
    if (value <= 0) return
    setChatHidden(false)
    const { word } = sideCalled(axis, (lineSizes ?? []).flatMap((s) => (s.param && s.axis !== axis ? [s.param.name] : [])))
    onSay?.(`Make it ${valueSaid(param, value)} ${word}.`)
  }
  showValue.current = (name, value, variant) => {
    // No build of this part takes it. Every part that does is built by the save.
    if (onlyShared(name)) return
    tried.current.add(name)
    const own = part?.params.find((p) => p.name === name)
    const its = variant === null ? undefined : variants.find((v) => v.name === variant)?.values
    const next = { ...(its ?? (currentPicked || standing.current ? {} : values)), [name]: value }
    if (variant === null && own?.default === value) delete next[name]
    if (variant) setPreferred({ part: part!.id, name: variant })
    tryValues(next, false)
  }
  // What the page is at and the part is not, against the saved size it stands on or its own.
  const standsOn = variants.find((v) => v.name === (currentPicked?.name ?? standing.current))
  const savedAt = (p: Param) => standsOn?.values[p.name] ?? p.default
  const notSaved = viewing || currentPicked ? [] : settled.filter((p) => (values[p.name] ?? p.default) !== savedAt(p)).map((p) => p.name)
  const looseOf = (names: string[]): Loose | null => names.length ? {
    said: looseSaid(settled, values, names),
    onUndo: () => {
      const next = { ...(standsOn?.values ?? {}), ...values }
      for (const p of settled) if (names.includes(p.name)) standsOn ? (next[p.name] = savedAt(p)) : delete next[p.name]
      typed.setRow(null)
      onParamsChange(next)
    },
  } : null
  // In Design a size left in the settings panel is said there, and one just refused has the row with its reason.
  const heldName = typed.row?.kind === "held" || typed.row?.kind === "lost" ? typed.row.param.name : null
  const looseHere = looseOf(failedBuild ? [] : notSaved.filter((name) => tried.current.has(name) && name !== heldName && name !== live))
  looseNow.current = notSaved.filter((name) => name !== live)
  const looseAway = <LooseNotice loose={looseOf(notSaved)} />
  const flushChoices = useRef(() => {})
  const undoTyped = () => {
    flushChoices.current()
    return typed.undo(currentPicked || standing.current ? {} : dirtyValues(settled, values))
  }
  typed.onOwed.current = undoTyped
  const showSizeNow = useRef<(of: Part, size: string | null) => void>(() => {})
  const changes = useMemo(() => ({
    parts,
    undo: (of: Part, change: SavedChange) => {
      const own = sizeOf(of, change.name)
      if (own) void typed.putBack(of, inUnit(own, of.unit), change)
    },
    values: (of: Part) => (of.id === part?.id ? values : of.overrides ?? {}),
    loose: (of: Part) => (of.id === part?.id ? looseNow.current : looseIn(of)),
    save: (of: Part, param: Param, value: number) => {
      if (of.id === part?.id && !onlyShared(param.name)) return saveNumber.current(param, value)
      const own = sizeOf(of, param.name)
      if (!own) return
      const { [param.name]: _, ...trying } = of.overrides ?? {}
      typed.save(of, param, own.default, value, null, trying)
    },
    show: onSelectPart ? (of: Part, size: string) => showSizeNow.current(of, size) : undefined,
    fixed: (of: Part, name: string) => {
      const plan = project?.spec?.part_name === of.name ? project.spec.dimensions.find((d) => d.name === name) : undefined
      const kept = of.set_by_plan ? of.set_by_plan.includes(name) : !!plan && ["measured", "standard"].includes(dimensionSource(plan))
      if (!kept) return null
      const how = plan?.how?.trim()
      // Often it is only "calipers".
      const said = how && plan && dimensionSource(plan) === "measured" && !/measured/i.test(how) ? `Measured: ${how}` : how
      return {
        said: said ? `${said.charAt(0).toUpperCase()}${said.slice(1).replace(/\.$/, "")}.` : "Fixed by the plan.",
        ...(onSay && plan && dimensionSource(plan) === "measured" ? { again: () => onSay(`I want to measure the ${name.replace(/_/g, " ")} again.`) } : {}),
      }
    },
  }), [parts, typed.putBack, typed.save, values, part?.id, project?.spec, onSay])

  /** Put the open part at one of its saved sizes, or with null at its own. */
  const pickSize = (name: string | null) => {
    if (!part) return
    const found = name === null ? null : variants.find((v) => v.name === name)
    if (found === undefined) return
    flushChoices.current()
    if (viewing) history.back()
    setPreferred({ part: part.id, name })
    // Whatever was being tried on the one before is no part of this one.
    setTrying(new Set())
    standing.current = null
    onParamsChange(found ? { ...found.values } : {})
  }
  const removeSize = (name: string) => {
    if (!part) return
    // The engine takes the page to the part's own sizes, when it was on this one.
    deleteVariant(part.id, name).then(() => setPreferred((was) => (was?.name === name ? { part: part.id, name: null } : was)), stageFail)
  }

  // Parts a sentence is about, picked out in the strip while somebody points at it.
  const [lit, setLit] = useState<string[]>([])
  // A saved size has its own number, so changing that one changes nothing else.
  const shared = part && !currentPicked && !standing.current ? (param: Param) => sharedSaid(part.params.find((p) => p.name === param.name) ?? param, part, parts) : undefined

  const saveNumber = useRef(saveTyped)
  saveNumber.current = saveTyped

  const sizes = useMemo<ViewerSize[]>(() => {
    if (lineAt) return [lineAt]
    // Only with the sizes open, which the person asked for. Nothing on the model brings one up.
    if (viewing || picking || apart || !sizesShown || sizesHidden) return []
    return sizeHandles(draggable, matched?.values ?? {}, matched?.box).map(({ param, axis }) => ({
      key: `size:${param.name}`,
      axis,
      node: (
        <SizeTag
          param={param}
          value={(values[param.name] ?? param.default) as number}
          onDrag={onHold}
          onValue={(v) => {
            const next = { ...values, [param.name]: v }
            if (v === param.default) delete next[param.name]
            onParamsChange(next)
          }}
        />
      ),
    }))
  }, [draggable, matched, sizesShown, sizesHidden, viewing, picking, apart, values, onParamsChange, onHold, lineAt])

  // While a size is held and until its shape lands, the stage draws where it is going.
  const going = typing && !typing.ask ? typing.param : null
  const heading = useMemo(() => (going && typing ? { ...values, [going.name]: typing.value } : values), [going?.name, typing, values])
  const changing = (holding || rebuilding || !!going) && !!glbUrl && !viewing && !picking && !apart
  const change = useMemo(
    () =>
      typing?.ask && typing.axis && !viewing && !picking && !apart
        ? // Asked of the agent: how big the whole part is to be, and nothing of how it gets there.
          { outline: { [typing.axis]: typing.value * (typing.param.mm ?? 1) } }
        : changing
        ? sizeChange({
            params: part?.params ?? [],
            values: heading,
            built: matched?.values ?? {},
            box: matched?.box,
            stats,
            handles: sizeHandles(draggable, matched?.values ?? {}, matched?.box),
            shown: shown.current,
          })
        : null,
    [changing, part?.params, heading, matched, stats, draggable, typing, viewing, picking, apart]
  )
  // The number, when no tag on the part is already showing it. It is in mm when it is known
  // to move a side or a hole; anything else can be an angle or a count.
  const heldSize = holding && !viewing ? draggable.find((p) => p.name === moved.current && typeof p.default === "number") : undefined
  const heldValue = heldSize && (values[heldSize.name] ?? heldSize.default)
  const heldLabel =
    heldSize && heldValue !== (part?.overrides?.[heldSize.name] ?? heldSize.default) && !sizes.some((s) => s.key.endsWith(`:${heldSize.name}`))
      ? `${paramWords(heldSize)} ${sizeSaid(heldSize, heldValue) ?? `${heldValue}${change ? " mm" : ""}`}`
      : null



  const visibleFindings = useMemo(
    () => !markersHidden ? problems : highlight != null && problems[highlight] ? [problems[highlight]] : [],
    [markersHidden, problems, highlight]
  )

  // A build brought back from before took no time, so its first one says how long the next may take.
  const seconds = buildSeconds(build) || Number(build?.stats?.ms ?? 0) / 1000 || null

  const foldChat = useMemo(() => (overview ? null : { fold: () => setChatHidden(true), keys: keyHint("⌘\\") }), [overview, setChatHidden])
  // What is wrong stands at the top of the print card. A typed size that failed is said there and nowhere else.
  const failedSize = typed.row?.kind === "held" && failedBuild ? typed.row : null
  const wrong: Wrong | null = viewing || (failedBuild && typed.saving)
    ? null
    : failedSize
      ? {
          kind: "build", title: failedSize.param.kind === "float" || failedSize.param.kind === "int" ? "That size doesn’t build" : "That doesn’t build", why: failedSize.why,
          changes: [moveSaid(inUnit(failedSize.param, part?.unit), failedSize.from, failedSize.to)],
          onUndo: undoTyped,
          use: failedSize.near === undefined ? undefined : { say: `Use ${valueSaid(failedSize.param, failedSize.near)}`, onUse: () => saveTyped(failedSize.param, failedSize.near!) },
        }
      : failedBuild
        ? {
            kind: "build",
            title: build?.undo ? (build.undo.changed.length === 1 ? "That size doesn’t build" : "These values don’t build") : `${rev(part?.revision ?? 0)} did not build`,
            why: build?.error,
            showing: build?.shown_revision != null && build.shown_revision !== part?.revision ? `Showing ${rev(build.shown_revision).toLowerCase()}, the last one that built.` : undefined,
            changes: (build?.undo?.changed ?? []).map((move) => {
              const param = part?.params.find((p) => p.name === move.name)
              return param ? moveSaid(param, move.from, move.to) : { name: words(move.name), said: "Changed" }
            }),
            onUndo: build?.undo ? () => onParamsChange(build.undo!.values) : undefined,
          }
        : problems.length > 0
          ? { kind: "problems", problems, highlight, onHighlight: setHighlight }
          : buildError && !typed.saving
            ? { kind: "build", title: "That size didn’t rebuild", why: buildError, changes: [] }
            : null

  const clicked = tool === null || tool === "apart" ? pieces.find((p) => p.index === chosen && !hidden.includes(p.index)) : undefined
  const copies = clicked ? pieces.filter((p) => p.part === clicked.part) : []
  const pieceMenu = clicked
    ? {
        index: clicked.index,
        node: (
          <PieceMenu
            part={clicked.part}
            at={copies.indexOf(clicked) + 1}
            of={copies.length}
            onChange={
              ask
                ? () => {
                    setChosen(null)
                    pickFeature(chosenAt.current)
                    ask(`Change the ${clicked.part.replace(/_/g, " ")}: `)
                  }
                : undefined
            }
            byHand={clickedAt?.piece === clicked.part && !clickedAt.spot.tight ? { kind: clickedAt.spot.kind, start: () => startHand(clickedAt) } : undefined}
            onShowOnly={() => {
              setChosen(null)
              setSplit((was) => ({ ...was, hidden: was.pieces.filter((p) => p.index !== clicked.index).map((p) => p.index) }))
            }}
            onHide={() => {
              setChosen(null)
              setSplit((was) => ({ ...was, hidden: [...was.hidden, clicked.index] }))
            }}
            onOpen={() => onSelectPart?.(clicked.part)}
          />
        ),
      }
    : null

  const shownCut = useMemo<Section | null>(
    () => (show?.cut ? { axis: show.cut.axis, t: 0.5, mm: show.cut.mm, away: show.cut.away } : null),
    [show]
  )
  const shownPiece = useMemo(() => (show && show.piece !== null ? { index: show.piece, node: null } : null), [show])
  const handMenu: ViewerAnchor[] = clickedAt && !clickedAt.piece && handy && !draft
    ? [{
        key: `by-hand:${clickedAt.spot.id}:${clickedAt.spot.shown.join()}`,
        point: clickedAt.spot.shown,
        asShown: true,
        node: (
          <HandMenu
            click={clickedAt}
            onStart={() => startHand(clickedAt)}
            onAsk={askByHand && (() => askByHand(handRequest(clickedAt)))}
          />
        ),
      }]
    : made && !handling && handy
      ? [{
          key: `made-by-hand:${made.name}`,
          point: selected!.at,
          asShown: true,
          node: <HandMenu made onChangeSize={() => {
            pickFeature(null)
            const normal = made.kind === "hole" ? (made.facing as [number, number, number]) : selected!.normal
            byHand.resize({ spot: { id: selected!.id, kind: made.kind, at: made.at, normal, shown: made.at } }, made.param!, made.size)
          }} />,
        }]
      : []
  const shownAnchors = useMemo<ViewerAnchor[]>(
    () => (show ? [...anchors.filter((a) => !a.asShown), { key: `show:${show.id}`, point: show.at, asShown: true, node: <ShowPointer say={show.say} /> }] : anchors),
    [show, anchors]
  )

  // The strip needs somewhere to go: a part that is alone in its project has no use for it.
  // The plate is the project's and not a part's, so it always says where the person is.
  const stripShown = inFolder && !!onSelectPart && (part ? !aloneIn(parts, part.name) : plateOpen || (drafting && activeParts.length > 0))
  // Alone, it has one all the same once it has other sizes to go to.
  const sizesOnly = !stripShown && !!part?.variants?.length && !part.archived
  const showSize = (of: Part, name: string | null) => {
    if (of.id === part?.id) return pickSize(name)
    setWantedSize({ part: of.id, name })
    showFolderView({ kind: "part", name: of.name })
  }
  showSizeNow.current = showSize
  const stripActions = useRef<StripActions>(null!)
  stripActions.current = {
    view: showFolderView,
    rename: (of, name) => void renamePart(of.id, name).then((renamed) => onPartRenamed?.(renamed.was, renamed.name)).catch(stageFail),
    archive: (of, next) =>
      void archivePart(of.id, next)
        .then(() => {
          if (next) showFolderView({ kind: "overview" })
        })
        .catch(stageFail),
    remove: (of) => void deletePart(of.id).then(() => showFolderView({ kind: "overview" })).catch(stageFail),
    move: onMovePart,
    newPart: onNewPart,
    seen: () => project && setSeenParts({ id: project.id, ids: new Set(parts.map((p) => p.id)) }),
    size: showSize,
    makeSize: (of, name) => {
      flushChoices.current()
      return saveVariant(of.id, name, values, true).then(({ warning }) => {
        setPreferred({ part: of.id, name })
        if (warning) setNote(warning)
      }, stageFail)
    },
    renameSize: (of, name, to) =>
      void renameVariant(of.id, name, to).then((renamed) => {
        typed.renamed(name, renamed.name)
        if (standing.current === name || standing.current === renamed.name) setPreferred({ part: of.id, name: renamed.name })
      }, stageFail),
    removeSize: (_, name) => removeSize(name),
  }
  const strip = (stripShown || sizesOnly) && project ? (
    <ProjectStrip key={project.id} project={project.name} parts={parts} view={folderView} lit={lit} size={viewing ? viewing.variant?.name ?? null : currentPicked?.name ?? standing.current} lone={stripShown ? undefined : inFolder ? "project" : "part"} plate={plateNote} added={partAdded} actions={stripActions} />
  ) : null

  const headerEl = (
    <FloatingHeader
      dragRegion={dragRegion}
      start={
        <>
          {header?.before}
          <div className="hidden h-full items-center px-4 sm:flex">
            <Lockup onNavigate={header?.onHome} />
          </div>
          <HeaderDivider />
        </>
      }
      cells={
        <>
          {/* The desktop's tabs come first and name what is open. */}
          {header?.nav}
          {/* Without tabs, the page names the project here, and the name goes to its overview. */}
          {header?.nav ? null : inFolder && project && onSelectPart ? (
            <>
              <HeaderStack
                className="max-sm:px-2!"
                label="Project"
                value={
                  <button
                    type="button"
                    title={folderView.kind === "overview" ? undefined : `Overview of ${project.name}`}
                    aria-current={folderView.kind === "overview" ? "page" : undefined}
                    onClick={() => showFolderView({ kind: "overview" })}
                    className="chrome -mx-1 flex max-w-[220px] items-center gap-1.5 rounded-[2px] px-1 text-ink-soft transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-accent max-sm:max-w-[22vw]"
                  >
                    <Icon name="folder" />
                    <span className="truncate">{project.name}</span>
                  </button>
                }
              />
              {part && !stripShown && besideProject(part, project.name) ? (
                <>
                  <span aria-hidden="true" className="text-label text-faint max-sm:hidden">/</span>
                  <HeaderStack className="max-sm:hidden!" label="Part" value={spokenName(part)} />
                </>
              ) : null}
              <HeaderDivider />
            </>
          ) : (
            <>
              {/* The part is the unit, so it is what the header names. A part that has
               * no source yet wears its container's placeholder name until it has one. */}
              <HeaderStack
                label={folderBoard ? (plateOpen ? "View" : "Project") : "Part"}
                value={
                  folderBoard && project ? (
                    plateOpen ? "Print plate" : project.name
                  ) : part ? (
                    <PartName
                      name={spokenName(part)}
                      onRename={(name) =>
                        renamePart(part.id, name)
                          .then((renamed) => onPartRenamed?.(renamed.was, renamed.name))
                          .catch(stageFail)
                      }
                    />
                  ) : project && !project.folder ? (
                    project.name
                  ) : project ? (
                    "New part"
                  ) : opening ? (
                    "Opening part"
                  ) : (
                    "No part yet"
                  )
                }
              />
              <HeaderDivider />
            </>
          )}
          {header?.start ? (
            <>
              {header.start}
              <HeaderDivider />
            </>
          ) : null}
        </>
      }
      end={
        <>
          {canPrint ? (
            <div className="flex h-full shrink-0 items-center border-l border-line px-2">
              <SegmentedControl
                fit
                label="What to do with the part"
                value={onPrint ? "print" : onAssemble ? "assemble" : "design"}
                onValueChange={(next) => (next === "print" ? openPrint() : next === "assemble" ? openAssemble() : setOpen("design"))}
                options={[
                  { value: "design", label: "Design" },
                  { value: "print", label: mixed ? "Make" : "Print" },
                  ...(canAssemble ? [{ value: "assemble", label: "Assemble" }] : []),
                ]}
              />
            </div>
          ) : null}
          {part && build?.glb_url && !viewing && !isFitTest(part.name) ? (
            <ShareMenu
              buildId={build.id}
              partId={part.id}
              share={part.share ?? null}
              values={values}
              loose={notSaved.length ? looseSaid(settled, values, notSaved) : null}
              onCopy={onCopyText}
              onOpenLink={onOpenLink}
              onModel={making?.printed === 0 && sheetTabs(making).length ? () => runExport("step") : undefined}
            />
          ) : null}
          {part && part.revision_id && !noDesign ? (
            <HistoryMenu
              key={part.id + ":" + part.revision_id + ":" + part.build?.id}
              ref={openHistory}
              partId={part.id}
              canComparePrint={part.can_compare_print && !partUnprinted && !part.makes}
              onAsk={part.archived || viewing ? undefined : ask}
              revision={part.revision ?? 0}
              viewing={viewing}
              comparing={history.comparing}
              onView={history.open}
            />
          ) : null}
          {part && onAddToProject ? (
            <button
              type="button"
              onClick={onAddToProject}
              title="Add to project"
              className="chrome flex h-[50px] items-center gap-2 border-l border-line px-3.5 text-muted transition-colors hover:text-ink"
            >
              <Icon name="folder" />
              <span className="text-label whitespace-nowrap max-[1360px]:sr-only">Add to project</span>
            </button>
          ) : null}
          {folderBoard && !libraryOpen && earlierChats ? <EarlierChats key={projectId} messages={earlierChats} /> : null}
          {header?.end ? <HeaderIcons className="border-l border-line">{header.end}</HeaderIcons> : null}
        </>
      }
    />
  )

  const working = viewing ? null : (
    <StageWorking
      key={`working:${part?.id ?? project?.id}`}
      who={who}
      elsewhere={elsewhere}
      doing={show && !theirs ? "Pointing at the part" : part ? doing : undefined}
      // A turn that left no shape has asked something, and the chat has it.
      finished={turnEnded === "finished" && !!(glbUrl || folderBoard)}
      stopping={stopping}
      onStop={onStopDesigner}
    />
  )

  return (
    <>
    <Stage className={viewing && !history.comparing ? "max-md:[&>div:last-child]:flex-col max-md:[&_aside]:max-h-[35%] max-md:[&_aside]:w-full" : "max-md:[&>div:last-child]:overflow-x-auto"} header={headerEl} topInset={topInset} dragRegion={dragRegion}>
      {chat ? (
        <>
          <div hidden={chatHidden} className={chatHidden ? undefined : viewing ? "hidden lg:contents" : "contents"}>
            <FoldChatContext.Provider value={foldChat}>
              <NextStepsContext value={nextSteps}><ChangesContext value={changes}>{chat}</ChangesContext></NextStepsContext>
            </FoldChatContext.Provider>
          </div>
          {chatHidden && !history.comparing ? (
            <button
              type="button"
              aria-expanded={false}
              title={`Show the chat (${keyHint("⌘\\")})`}
              onClick={() => setChatHidden(false)}
              // A column of its own, so nothing on the stage can run under it.
              className="panel chrome z-10 flex w-[62px] shrink-0 flex-col items-center gap-[5px] self-start py-[9px] text-[11px] leading-[14px] font-medium text-ink-soft transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Icon name="chat" className="size-4! text-ink" />
              <span>Chat</span>
              {pickedFeature ? <span>1 picked</span> : null}
              {unread ? <span className="text-accent-ink">{unread} new</span> : null}
            </button>
          ) : null}
        </>
      ) : null}

      {part && viewing && history.comparing ? (
        <RevisionCompare key={viewing.id} partId={part.id} view={viewing} current={part.revision ?? 0} unit={part.unit} history={history} camera={camera} strip={strip} />
      ) : folderBoard && project ? (
        plateOpen ? (
          <PlateView
            projectId={project.id}
            folder={project.name}
            // An assembly goes on the plate as its parts, so the plate takes the top level.
            parts={activeParts.filter((p) => !p.assembly)}
            buildKey={JSON.stringify([buildKey, project.printer])}
            settingsKey={JSON.stringify(project.plate ?? null)}
            save={save}
            slicer={slicer}
            onOpenInSlicer={onOpenInSlicer}
            onLayout={setPlateLaid}
            strip={<>{strip}{working}</>}
            fillable={activeParts.filter(canCopy)}
            onFill={(p) => {
              openPrint(p.id)
              onSelectPart?.(p.name)
            }}
          />
        ) : (
          // The panel at its edge has a shadow, which needs the room beside it.
          <StageColumn className="overflow-visible!">
            <div className="relative z-10 flex flex-col items-center px-6 *:mt-4 empty:hidden">{working}</div>
            <FolderOverview
              key={project.id}
              folder={project.name}
              sharedSettings={project.shared?.some(file => file.tunable && file.used_by.length > 0)}
              exportProps={{
                dragRegion,
                suggest: onSuggestExportSettings, choose: onChooseExportFolder, save, manage: onManagePrinters,
                plate: () => showFolderView({ kind: "plate" }),
              }}
              projectId={project.id}
              needsApproval={project.needs_approval}
              parts={parts}
              onOpen={(name) => onSelectPart?.(name)}
              onNewPart={onNewPart}
              onMovePart={onMovePart}
              onAsk={ask}
              onRenamed={onPartRenamed}
              saved={project.hardware ?? null}
              onManageHardware={onManageHardware}
              onPlate={onSelectPart && (() => showFolderView({ kind: "plate" }))}
              onMake={onSelectPart && ((name, way) => {
                cutFor.current = { part: name, cut: { way: way === "ordered" ? "order" : way, n: 0 } }
                openPrint()
                onSelectPart(name)
              })}
              onCopy={onCopyText}
              printer={!!bedOf(project)}
              plateKey={JSON.stringify([buildKey, project.printer, project.plate ?? null])}
              onSettings={onOpenProject}
            />
          </StageColumn>
        )
      ) : onAssemble ? (
        <AssembleView
          ref={awayStage}
          key={part.id}
          part={part}
          named={nameOf}
          values={values}
          building={building}
          progress={progress}
          expected={pieces}
          hardware={hardware}
          savedHardware={savedHardware}
          onManageHardware={onManageHardware}
          notices={<>{working}{stageError ? <StageNotice>{stageError}</StageNotice> : null}{looseAway}</>}
          onInstructions={() => runInstructions(part.name)}
          onDesign={() => setOpen("design")}
        />
      ) : cuts && (sheet !== null || making?.printed === 0) ? (
        <SheetMake
          ref={awayStage}
          key={part.id}
          part={part}
          making={making!}
          values={values}
          building={building}
          shown={sheet ?? FIRST_CUT}
          onShow={showSheet}
          onSheets={setSheets}
          hardware={hardware}
          savedHardware={savedHardware}
          onManageHardware={onManageHardware}
          notices={
            <>
              {strip}
              {working}
              {stageError ? <StageNotice>{stageError}</StageNotice> : null}{looseAway}
            </>
          }
          save={save}
          onApply={onApply}
          onAsk={ask}
          onOpenLink={onOpenLink}
          onCopy={onCopyText}
          onDesign={() => setOpen("design")}
        />
      ) : onPrint && making?.printed === 0 ? (
        <MakeView
          ref={awayStage}
          key={part.id}
          part={part}
          making={making}
          values={values}
          building={building}
          floorGrid={!gridHidden}
          hardware={hardware}
          savedHardware={savedHardware}
          onManageHardware={onManageHardware}
          notices={
            <>
              {strip}
              {working}
              {stageError ? <StageNotice>{stageError}</StageNotice> : null}{looseAway}
            </>
          }
          onExport={() => runExport("step")}
          onDesign={() => setOpen("design")}
        />
      ) : onPrint ? (
        <PrintView
          ref={awayStage}
          key={part.id}
          part={part}
          named={nameOf}
          values={values}
          building={building}
          printer={copiesPrinter}
          slice={<div ref={sliceSlot} />}
          sliceStatus={sliceStatus}
          hardware={hardware}
          savedHardware={savedHardware}
          onManageHardware={onManageHardware}
          progress={progress}
          expected={pieces.filter((piece) => !unprinted(parts.find((p) => p.name === piece.part)))}
          floorGrid={!gridHidden}
          fill={fillFor === part.id}
          beforePlates={cuts ? { sheets: sheets ?? sheetTabs(making), onShow: (i) => showSheet((sheets ?? sheetTabs(making))[i]) } : undefined}
          notices={
            <>
              {strip}
              {working}
              {stageError ? <StageNotice>{stageError}</StageNotice> : null}{looseAway}
            </>
          }
          save={save}
          slicer={slicer}
          onOpenInSlicer={onOpenInSlicer}
          onExport={(format) => (format ? runExport(format) : openInSlicer())}
          onDesign={() => setOpen("design")}
        />
      ) : (
      <StageColumn className={viewing ? undefined : "max-md:min-w-64"}>
        {/* The column is the package's; the geometry on it is what the tests read. */}
        <div
          ref={free}
          data-testid="stage"
          data-glb-url={glbUrl ?? ""}
          className="relative flex min-h-0 min-w-0 flex-1 flex-col"
        >
        {glbUrl || drawing ? (
          // The whole window, under the header and the panels, so a panel that folds away
          // uncovers the part instead of resizing it.
          <div className="fixed inset-0 z-0">
          <ViewerIsland
            free={free}
            covers={covers}
            key={viewing?.id ?? part?.id}
            glbUrl={glbUrl && absolute(glbUrl)}
            sketch={sketch ?? handSketch}
            change={change}
            gridfinity={!!shownBuild?.stats?.gridfinity}
            // A problem picked in the rail still shows its marker while the rest are hidden.
            findings={visibleFindings}
            // With the sizes open, a hole or a face on the part leads to its number box.
            holes={sizesShown ? holes : undefined}
            activeSize={size.hover ?? size.focus}
            faces={sizesShown ? faces : undefined}
            onFeature={(feature) => {
              if (feature) setSize({ owner, focus: feature.param, reveal: { param: feature.param } })
            }}
            instantSwap={!viewing && !!part && Object.keys(part.overrides ?? {}).length > 0}
            highlight={markersHidden && highlight != null ? 0 : highlight}
            sharpEdges={sharpShown ? polished?.sharp : null}
            measuring={measuring}
            measurement={measurement}
            onMeasure={setMeasurement}
            selected={placing?.click.spot.id ?? (clickedAt?.spot.kind === "round" ? clickedAt.spot.id : null) ?? selected?.id ?? null}
            onHand={handy && !picking && !show && !draft ? onHand : undefined}
            onSelect={viewing || picking || show || part?.archived ? undefined : (feature, add) => {
              // The one before goes on in the chat, beside the new one.
              if (add && pickedFeature && onPointAt) {
                setChatHidden(false)
                onPointAt(pickedFeature)
              }
              pickFeature(feature, feature ? drivenBy(feature, stats) : undefined)
            }}
            // With one marker shown, its index in the viewer is 0, not its index in the rail.
            onHighlight={markersHidden ? (index) => index == null && setHighlight(null) : setHighlight}
            onPick={labelling || hanging ? onPick : null}
            onPiece={onSelectPart && !viewing && !picking && !show && (tool === null || tool === "apart") ? (piece, at) => {
              setChosen(piece?.index ?? null)
              chosenAt.current = at ?? null
            } : null}
            piece={show ? shownPiece : pieceMenu}
            hiddenPieces={viewing || show ? undefined : hidden}
            onPieces={onPieces}
            // A past revision shows assembled, with no slider to pull it apart.
            explode={viewing || show ? 0 : apart}
            section={show ? shownCut : section}
            onSection={show ? undefined : setSection}
            follow={show && !theirs ? show : null}
            onTurned={onTurned}
            posedBy={show?.id}
            seeThrough={through === part?.id}
            views={viewing ? undefined : part?.views}
            onSaveView={part && !viewing ? (view) => saveView(part.id, view) : undefined}
            onRemoveView={part && !viewing ? (name) => deleteView(part.id, name).catch(stageFail) : undefined}
            playback={stagePlayback}
            motionHandles={!handlesHidden}
            trail={show ? !!show.motion : tool === "move"}
            anchors={show ? shownAnchors : [...shownAnchors, ...handMenu]}
            // Nothing on the part takes a size while there is something to do by hand beside it.
            sizes={previewing || show || placing || handMenu.length ? [] : sizes}
            scenery={!sceneryHidden}
            hardware={!hardwareHidden}
            bed={bedOf(project) ?? (glbUrl || sketch ? null : [200, 200])}
            floorGrid={!gridHidden}
            openFloor={!!shownBuild?.stats?.making}
            viewCube
            camera={camera}
            settleKey={settleKey}
            purge={purge}
            onCamera={viewing ? undefined : onCamera}
            // The model on screen is the one before the change until the new one lands. With the
            // change drawn over it, it already reads as that, and fading would hide both.
            className={`transition-opacity duration-300 ${rebuilding && !change ? "opacity-45" : ""}`}
          />
          </div>
        ) : (
          <div ref={emptyStage} className={`flex min-h-0 flex-1 flex-col items-center justify-center-safe gap-4 overflow-y-auto ${strip && who ? "mt-[112px]" : strip || who ? "mt-[60px]" : ""}`}>
            <EmptyProject
              compact={offerStarters}
              title={
                viewing
                  ? viewing.status === "error"
                    ? `${rev(viewing.revision)} did not build`
                    : `${rev(viewing.revision)} was never built`
                  : offerStarters
                  ? drafting
                    ? "New part"
                    : "No part yet"
                  : noDesign && brokeOff
                  ? turnEnded === "stopped"
                    ? "Stopped before the first version"
                    : "The first version didn’t get made"
                  : noDesign
                  ? "No design yet"
                  : drafting
                  ? "New part"
                  : part
                  ? failedBuild
                    ? `${spokenName(part)} did not build`
                    : `${spokenName(part)} is not built yet`
                  : opening
                    ? "Opening part"
                    : "No part yet"
              }
              caption={
                viewing
                  ? viewing.error
                    ? `${viewing.error} Restore it to try again, or go back.`
                    : "Nothing was built from it, so there is no shape to show. Restore it to build it."
                  : offerStarters
                  ? "Describe it in the chat and it appears here."
                  : noDesign && brokeOff
                  ? turnEnded === "stopped"
                    ? "Send a message in the chat to carry on."
                    : "The chat says what went wrong. Send a message there to try again."
                  : noDesign || drafting
                  ? "Describe the part in the chat and it appears here."
                  : !part
                  ? opening
                    ? "This can take a moment while another part is building."
                    : "It appears here, live, as soon as the plan is set."
                  : checkingSizes
                    ? "The part is saved. It appears here when the check finishes."
                    : failedBuild
                    ? "Part settings says what went wrong. Change a size or ask for a fix, and it rebuilds."
                    : project?.needs_approval
                    ? APPROVAL_CAPTION
                    : "Build it once and it appears here. Changing a size rebuilds it from then on."
              }
            />
            {offerStarters ? <Starters onPick={pickStarter} /> : null}
            {/* Only where there is a composer to attach to: the app's, not the served page. */}
            {(noDesign || drafting || (!part && !opening)) && !brokeOff && !viewing && onPointAt ? (
              <>
                <p className="max-w-[34ch] text-center text-[13px] leading-[19px] text-balance text-on-stage-muted">
                  Making it for something you own? Attach a 3D scan of it, or the STEP file from its maker, with + in the chat, and the part is built to fit around it.
                </p>
                <p className="max-w-[34ch] text-center text-[13px] leading-[19px] text-balance text-on-stage-muted">
                  Want your logo or a drawing on it? Attach the SVG or PNG the same way.
                </p>
              </>
            ) : null}
            {part && !build && !checkingSizes && !noDesign && !viewing && !offerStarters && project?.needs_approval ? (
              <ApproveBuild bare projectId={project.id} what={spokenName(part)} onApproved={() => void sendParams(part.id, {})} />
            ) : part && !build && !checkingSizes && !noDesign && !viewing && !offerStarters ? (
              <>
                <Button
                  variant="accent"
                  size="md"
                  disabled={building}
                  onClick={() => void sendParams(part.id, {})}
                >
                  {building ? "Building…" : `Build ${spokenName(part)}`}
                </Button>
                {buildError ? <p className="text-caption max-w-sm text-center text-fail">{buildError}</p> : null}
              </>
            ) : null}
          </div>
        )}
        {glbUrl ? (
          <StageTools
            beside={!settingsShown}
            ref={tools}
            viewItems={[
              { label: "See-through", checkbox: true, checked: !!part && through === part.id, keepOpen: true, onSelect: () => setThrough((v) => (v === part?.id ? null : part?.id ?? null)) },
              { label: "Floor grid", separated: true, checkbox: true, checked: !gridHidden, keepOpen: true, onSelect: () => setGridHidden((v) => !v) },
              { label: "Spot labels", checkbox: true, checked: !labelsHidden, keepOpen: true, onSelect: () => setLabelsHidden((v) => !v) },
              { label: "Problem markers", checkbox: true, checked: !markersHidden, keepOpen: true, onSelect: () => setMarkersHidden((v) => !v) },
              { label: "Stand-in objects", checkbox: true, checked: !sceneryHidden, keepOpen: true, onSelect: () => setSceneryHidden((v) => !v) },
              // They stand on the part while the sizes are open, so closed there is nothing to turn off.
              ...(sizesShown ? [{ label: "Size handles", checkbox: true, checked: !sizesHidden, keepOpen: true, onSelect: () => setSizesHidden((v) => !v) }] : []),
              ...(motion ? [{ label: "Move handles", checkbox: true, checked: !handlesHidden, keepOpen: true, onSelect: () => setHandlesHidden((v) => !v) }] : []),
              { label: "Hardware", checkbox: true, checked: !hardwareHidden, keepOpen: true, onSelect: () => setHardwareHidden((v) => !v) },
            ]}
            tools={usable}
            tool={tool}
            onTool={startTool}
            section={section}
            setSection={setSection}
            // Moved, nothing says how far the drawn screws reach, so there is no number to type then.
            size={position && build?.stats?.drawn_bbox ? undefined : (position && playback?.track.sizes?.[playback.frame]) || ((shownBuild?.stats?.drawn_bbox ?? shownBuild?.stats?.bbox) as [number, number, number] | undefined)}
            apart={apart}
            setApart={setApart}
            measured={{ text: measurement ? measureReadout(measurement, stands).main : undefined, half: !!measurement && !measurement.second }}
            onMeasureAgain={() => setMeasurement(null)}
            measuring={over}
            onMeasuring={(on) => {
              setOver(on)
              setMeasurement(null)
            }}
            moving={moving}
            boards={(Object.keys(BOARDS) as (keyof typeof BOARDS)[]).map((next) => ({
              label: BOARDS[next].label,
              onSelect: () => {
                setBoard(next)
                pickTool("hang")
              },
            }))}
            motion={playback ? <MotionControls playback={playback} /> : null}
            shown={show ? {
              title: theirs ? "You turned the view" : `Following ${agent ?? "the agent"}`,
              found: foundThere(show, motion),
              action: theirs ? "Put it back" : "Stop following",
              hint: theirs ? "Put the part back the way it was (Esc)" : `Go back to your own view. ${agent ?? "The agent"} keeps working. (Esc)`,
              onAction: endShowing,
            } : null}
          />
        ) : null}
        {glbUrl && hidden.length > 0 && !viewing && !show ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-16 z-10 flex">
            <span className="min-w-24 flex-1" />
            <div role="status" className="panel chrome pointer-events-auto flex h-9 max-w-full items-center gap-[9px] rounded-[8px] pr-1 pl-3">
              <Icon name="eye-slash" className="text-ink-soft" />
              <span className="text-label min-w-0 truncate font-normal text-ink-soft">{hiddenNote(pieces, hidden)}</span>
              <button
                type="button"
                onClick={() => setSplit((was) => ({ ...was, hidden: [] }))}
                className="text-label h-[26px] shrink-0 rounded-[4px] bg-raised px-2.5 font-semibold text-ink transition-colors hover:bg-line focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
              >
                Show all
              </button>
            </div>
            <span className={`flex-1 ${settingsShown ? "" : "min-w-[260px]"}`} />
          </div>
        ) : null}
        {/* Everything that says something at the top of the stage, one under the other, so none can cover another. */}
        <div className={`pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center gap-2 *:pointer-events-auto ${settingsShown || nothingToSet ? "" : settingsPending || currentPicked ? "pr-[260px]" : "pr-[148px]"}`}>
          {strip}
          {part?.archived && !viewing ? (
            <div role="status" aria-label="Archived part" className="panel chrome flex max-w-full items-center gap-3 rounded-[8px] py-1.5 pr-1.5 pl-3.5">
              <span className="flex min-w-[140px] flex-col">
                <span className="text-label whitespace-nowrap text-ink">Archived</span>
                <span className="text-caption truncate text-muted">
                  {inFolder ? noPrints ? "Hidden from this project" : "Hidden from this project and its print plate" : "Hidden from your library"}
                </span>
              </span>
              <Button variant="outline" size="sm" onClick={() => void archivePart(part.id, false).catch(stageFail)}>
                Unarchive
              </Button>
            </div>
          ) : null}
          {viewing && part ? (
            <RevisionBanner
              ref={history.banner}
              view={viewing}
              current={part.revision ?? 0}
              restoring={history.restoring}
              error={history.error}
              onBack={history.back}
              onCompare={history.compare}
              onRestore={() => void history.restore()}
            />
          ) : null}
          {working}
          <StageBuilding
            open={!viewing && !heldLabel && ((rebuilding && !!glbUrl) || checking || checkingSizes)}
            expected={rebuilding ? seconds : null}
            label={checkingSizes ? "Still checking sizes" : checking && !rebuilding ? progress && progress.doing !== "waiting" ? progressLine(progress, nameOf) : "Checking for problems" : progress ? progressLine(progress, nameOf) : undefined}
          />
          {heldLabel ? <StageSize hint={change ? undefined : "Let go to see the new shape"}>{heldLabel}</StageSize> : null}
          {stageError ? <StageNotice>{stageError}</StageNotice> : null}
          {failedBuild && !drawing ? (
            <StageNotice>
              {build?.undo
                ? "Showing the last shape that built"
                : `${build?.shown_revision != null && build.shown_revision !== part?.revision ? `Showing ${rev(build.shown_revision).toLowerCase()} · ` : ""}${rev(part?.revision ?? 0)} did not build`}
            </StageNotice>
          ) : null}
        </div>
        {drawing ? (
          <p className="pointer-events-none absolute inset-x-6 bottom-8 z-10 text-center text-[14px] leading-[20px] text-balance text-on-stage-muted">
            {!sketch
              ? "A rough sketch shows up here first. The real part can take several minutes."
              : who === null
                ? "Rough sketch. Send a message in the chat to carry on."
                : "Rough sketch. Sizes and details come with the real part."}
          </p>
        ) : null}
        </div>
      </StageColumn>
      )}

      {/* Sheet 30: an empty project has no rail; the stage runs to the edge. So does a
       * part with no shape yet, which has nothing to adjust or download. */}
      {part && !noDesign && !drawing && !(checking && !part.params.length) && !history.comparing && !away ? (
        <ParamRail
          empty={nothingToSet}
          pending={settingsPending}
          variant={viewing ? null : currentPicked?.name}
          folded={!settingsShown}
          printRef={printCard}
          cardRef={settingsCard}
          handRef={handCard}
          handDone={!handling}
          hand={byHand.edit && !viewing ? (
            <HandCard
              key={byHand.edit.click.spot.at.join()}
              edit={byHand.edit}
              copies={pieces.filter((p) => p.part === byHand.edit!.click.piece).length}
              onSize={byHand.setSize}
              onFollow={byHand.follow}
              onSave={() => void byHand.save()}
              onUndo={() => void byHand.undo()}
              onClose={() => leaveHand.current()}
              onAsk={askByHand}
            />
          ) : undefined}
          onFold={(folded) => {
            setSettingsOpen(!folded)
            if (folded) setNote(null)
          }}
          problem={wrong ? <Trouble key={part.id} wrong={wrong} onAsk={askForFix} /> : null}
          variantPicker={
            viewing || variants.length === 0 ? undefined : (
              <VariantPicker
                variants={variants}
                current={currentPicked}
                dirty={Object.keys(dirtyValues(settled, values)).length > 0}
                // A variant holds every value, so picking one replaces the sliders whole.
                onPick={(variant) => pickSize(variant?.name ?? null)}
                onDelete={removeSize}
              />
            )
          }
          pinned={viewing ? undefined : pinned}
          params={({ top, details }) =>
            viewing ? (
              settingsShown && <>
                <RevisionParams view={viewing} current={part.revision ?? 0} />
                {details}
              </>
            ) : (
            <>
              {part.fixed_copy && settingsShown && (
                <p className="px-4 py-3 text-[13px] leading-[19px] text-muted">
                  Fixed-size copy. The original size controls weren’t shared.
                </p>
              )}
              <ParamsPanel
                // One panel per part: an answer that lands late (an artwork still
                // tracing) must not set a value on the part someone switched to.
                key={part.id}
                open={sizesShown}
                onOpen={choosing ? setSizesOpen : undefined}
                folded={!settingsShown}
                variant={currentPicked?.name}
                top={top}
                details={details}
                // Folded, it only says what is not saved, and a typed size has said that over the button.
                params={settingsShown ? rest : rest.filter((p) => p.name !== told && !tried.current.has(p.name))}
                holes={holes}
                revealSize={size.reveal}
                onSizeHighlight={highlightSize}
                values={values}
                onChange={onParamsChange}
                onHold={onHold}
                onApply={onApply}
                stats={stats}
                artwork={artwork}
                note={said}
                variants={part.variants}
                fonts={fonts}
                onSaveVariant={async (name) => {
                  const id = editId.current
                  const { warning } = await saveVariant(part.id, name, values)
                  if (id !== editId.current) return
                  setPreferred({ part: part.id, name })
                  setNote(warning ?? `Saved ${name}. Pick it at the top of Part settings any time.`)
                }}
              />
            </>
            )
          }
          notes={
            <>
              {polished ? (
                <SharpEdges
                  asked={polished.asked}
                  kept={polished.kept}
                  placed={polished.sharp.length}
                  shown={sharpShown}
                  unprinted={partUnprinted}
                  onToggle={() => setSharpShown((v) => !v)}
                />
              ) : null}

              <Bending key={`bending-${part.id}`} report={bending} onAsk={part.archived ? undefined : ask} />

              {project && !viewing && !part.archived ? (
                <FitMeasurements key={part.id} project={project} part={part} onError={stageFail} />
              ) : null}

              {channels.length > 0 ? (
                <RailDisclosure
                  label="Cable channel"
                  summary={channelSize(channels)}
                  open={channelOpen}
                  onToggle={() => setChannelOpen((v) => !v)}
                >
                  <ChannelList channels={channels} />
                </RailDisclosure>
              ) : null}

              {snaps.length > 0 ? (
                <RailDisclosure
                  label="Snaps"
                  summary={`${snaps.length} · ${snaps[0].material}`}
                  open={snapsOpen}
                  onToggle={() => setSnapsOpen((v) => !v)}
                >
                  <SnapList snaps={snaps} />
                </RailDisclosure>
              ) : null}

              {springs.length > 0 ? (
                <RailDisclosure
                  label="Springs"
                  summary={`${springs.length} · ${springs[0].material}`}
                  open={springsOpen}
                  onToggle={() => setSpringsOpen((v) => !v)}
                >
                  <SpringList springs={springs} />
                </RailDisclosure>
              ) : null}

              {pegboard.length > 0 ? (
                <RailDisclosure
                  label="Pegboard"
                  summary={`${pegboard.reduce((n, row) => n + row.active.length, 0)} · ${[...new Set(pegboard.map((row) => row.board))].join(", ")}`}
                  open={pegboardOpen}
                  onToggle={() => setPegboardOpen((v) => !v)}
                >
                  <PegboardList boards={pegboard} />
                </RailDisclosure>
              ) : null}

            </>
          }
          print={
            <>
              {viewing || !part || part.archived || part.fixed_copy || project?.needs_approval ? null : (
                <Choices
                  key={part.id}
                  partId={part.id}
                  unit={part.unit}
                  choices={choices}
                  values={values}
                  fonts={fonts}
                  artwork={artwork}
                  stats={stats}
                  shared={shared}
                  onLight={setLit}
                  flush={flushChoices}
                  onHighlight={highlightSize}
                  onTry={tryChoice}
                  onSave={saveChoice}
                />
              )}
              {viewing ? null : (
                <SizeRow
                  // What was changed in one saved size is not said over another.
                  row={failedSize || (typed.row?.kind === "saved" && typed.row.variant !== (currentPicked?.name ?? standing.current)) ? null : typed.row}
                  checking={typed.checking ? partsSaid(typed.checking.shared!.parts, parts).said : null}
                  where={typed.row?.kind === "saved" && typed.row.variant === null ? inParts(typed.row.param.shared, parts) : ""}
                  loose={looseHere}
                  onUndo={undoTyped}
                  onUse={saveTyped}
                  onAgain={() => typed.again(currentPicked ? {} : dirtyValues(settled, values))}
                />
              )}
              <PartSize stats={stats} unit={unit} building={rebuilding} line={lineSizes ? <SizeLine key={part?.id} fresh={currentBuild && !part?.archived} sizes={lineSizes} unit={unit} fading={typed.waiting || (rebuilding && !lineSizes.some((s) => s.param))} others={others} shared={shared} onLight={setLit} called={part ? spokenName(part).toLowerCase() : undefined} onPoint={setPointed} onTyping={setTyping} onSave={(param, value, ask) => (ask ? askForSize(param, value, ask) : saveTyped(param, value))} /> : undefined} now={position ? playback?.track.sizes?.[playback.frame] : undefined} room={motionRoom(motion, stats?.size_mm, unit)} onChooseJoint={onPointAt && !viewing && !part.params.some((p) => p.name === "joint") ? () => ask?.(CHOOSE_JOINT) : undefined} />
              {part.side && !viewing ? <p className="border-b border-line-soft px-3.5 py-2 text-xs leading-4 text-ink-soft">Prints lying on another side. See Print.</p> : null}
              <div className="flex flex-col gap-3 border-t border-line-soft px-3 py-2.5 empty:hidden">
              {part && project && !viewing && !part.archived ? (
                <AssemblyHint siblings={redrawnSiblings(part, activeParts, project.shared ?? [], findings)} onAsk={ask} />
              ) : null}
              {part && projectId && project && !viewing ? (
                <FitTest
                  key={`fit-${part.id}`}
                  part={part}
                  parts={activeParts}
                  measurements={project.measurements}
                  seconds={sliceStatus?.state === "succeeded" ? (sliceStatus.seconds ?? null) : null}
                  atSavedValues={!!currentPicked || Object.entries(values).every(([name, value]) => part.params.some((p) => p.name === name && p.default === value))}
                  onSelectPart={onSelectPart}
                  onAsk={ask}
                  scanned={scannedNames(build?.stats)}
                />
              ) : null}
              </div>
            </>
          }
          // Nothing to press before there is a part to make.
          actions={viewing || canPrint ? (
            <div className="flex w-full gap-2">
              {viewing ? (
                <Button variant="accent" size="md" className="flex-1" disabled={history.restoring} onClick={() => void history.restore()}>
                  {history.restoring ? "Restoring…" : restoreSaid(viewing)}
                </Button>
              ) : (
                <Button variant="accent" size="md" className="flex-1" title={making ? partUnprinted ? "See what to cut, order and buy" : "See what to cut, print and buy" : "Lay it on your printer’s bed and get the file"} onClick={() => openPrint()}>
                  {making ? "Make this" : "Print this part"}
                </Button>
              )}
            </div>
          ) : null}
        />
      ) : null}
      {part && projectId && !noDesign && !drawing && !unprinted(part)
        ? createPortal(
            <Slice
              key={`slice-${part.id}`}
              partId={part.id}
              projectId={projectId}
              printer={project?.printer?.name ?? null}
              choice={project?.printer ?? null}
              ownMaterial={part.material ?? null}
              folder={project?.folder ?? false}
              // Nothing is priced until the checks are in, and the run then has its stored price.
              runId={checking ? null : runId}
              seed={build?.slice ?? null}
              onStatus={setSliceStatus}
              onManagePrinters={onManagePrinters}
              onAsk={ask}
              archived={part.archived}
              open={sliceOpen}
              onOpen={setSliceOpen}
            >
              {printSettings.length > 0 ? (
                // What the part asked for with print_settings, which the 3MF carries to the slicer.
                <div className="mt-1 flex flex-col gap-0.5">
                  <span className="text-label text-muted">This part’s slicer settings</span>
                  {printSettings.map((line) => <span key={line} className="text-[13px] leading-[18px] text-ink-soft">{line}</span>)}
                </div>
              ) : null}
            </Slice>,
            sliceHost
          )
        : null}
    </Stage>
    {/* Beside the stage, so every view has it and none loses it on the way to another. */}
    <WorkingFrame on={!!who && !viewing} />
    </>
  )
}

/** The setting that drives a clicked hole or face, where the build could tell. */
function drivenBy(feature: Selected, stats: BuildStats | null): string | undefined {
  const { center, across, at, normal } = feature
  const hole = center && stats?.hole_controls?.find((h) => Math.abs(h.diameter - (across ?? 0)) < 0.01 && Math.hypot(...h.center.map((c, i) => c - center[i])) < 0.05)
  const face = stats?.face_controls?.find((f) => f.sign * normal[f.axis] > 0.999 && Math.abs(at[f.axis] - f.center[f.axis]) < 0.01)
  return hole?.param ?? (feature.kind === "face" ? face?.param : undefined)
}

/** A hole or a rounded edge the person made by hand, as the build found it on the part. */
interface MadeByHand {
  name: string
  kind: "round" | "hole"
  param: string | null
  size: number
  at: [number, number, number]
  facing: number[] | number[][]
  /** Along the edge it was, for a rounded one. */
  line?: [number, number, number][]
}

function madeByHand({ kind, across, center, axis, at }: Selected, edits: MadeByHand[]): MadeByHand | undefined {
  const off = (p: number[], q: number[]) => Math.hypot(...p.map((v, i) => v - q[i]))
  return edits.find((e) => {
    if (!e.param || across === undefined || Math.abs(across - e.size * (e.kind === "hole" ? 1 : 2)) > 0.02) return false
    if (e.kind === "hole") {
      if (kind !== "hole" || !center || !axis) return false
      const along = e.at.reduce((n, v, i) => n + (v - center[i]) * axis[i], 0)
      return off(e.at, center.map((v, i) => v + along * axis[i])) < 0.05
    }
    if (kind !== "round" || !e.line || e.line.length !== 2) return false
    const [a, b] = e.line
    const span = b.map((v, i) => v - a[i])
    const t = Math.max(0, Math.min(1, at.reduce((n, v, i) => n + (v - a[i]) * span[i], 0) / span.reduce((n, v) => n + v * v, 0)))
    return off(at, a.map((v, i) => v + t * span[i])) < e.size
  })
}

/** What a part needs around it to move: its height where that is what grows, or its footprint too. */
function motionRoom(motion: MotionTrack[] | undefined, size: [number, number, number] | undefined, unit?: "in"): { text: string; title: string } | undefined {
  const rooms = (motion ?? []).flatMap((track) => (track.room ? [track.room] : []))
  if (!rooms.length || !size) return
  const [x, y, z] = [0, 1, 2].map((k) => Math.max(...rooms.map((room) => room[k])))
  const swings = motion!.some((track) => "axis" in track)
  const said = (v: number) => (unit ? inches(v) : String(Math.round(v * 10) / 10))
  // Rounded up: a shelf set to exactly this height should clear it.
  const up = (v: number) => (unit ? inches((Math.ceil((v / 25.4) * 16 - 1e-6) / 16) * 25.4) : String(Math.ceil(v * 10 - 1e-6) / 10))
  const of = unit ?? "mm"
  const text = z > size[2] + 0.5 ? `Needs ${up(z)} ${of} of height to ${swings ? "swing" : "move"}`
    : x > size[0] + 0.5 || y > size[1] + 0.5 ? `Needs ${up(x)} × ${up(y)} ${of} to move` : null
  return text ? { text, title: `Passes through ${said(x)} × ${said(y)} × ${said(z)} ${of} on the way` } : undefined
}

// The part's name in the header, which is also where it is renamed: click it, type,
// Enter. The engine turns what was typed into a part name, so "Shelf Bracket" works.
function PartName({ name, onRename }: { name: string; onRename: (name: string) => void }) {
  const [editing, setEditing] = useState(false)
  if (editing) {
    return (
      <NameField
        name={name}
        onDone={(next) => {
          setEditing(false)
          if (next) onRename(next)
        }}
      />
    )
  }
  return (
    <button
      type="button"
      title="Rename this part"
      onClick={() => setEditing(true)}
      className="chrome max-sm:max-w-[22vw] max-sm:truncate rounded-[2px] text-left decoration-line underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {name}
    </button>
  )
}

// "1 shared file · 29 parts use it": the line that says this project is a system, so
// one change to it moves the set. Nothing when the project shares nothing.
/** A shortcut as this computer writes it. */
const keyHint = (keys: string) => (/Mac/i.test(navigator.platform) ? keys : keys.replace(/⌘/g, "Ctrl+"))

/** What is not on the stage, for the line that brings it back. */
function hiddenNote(pieces: Piece[], hidden: number[]): string {
  const left = pieces.filter((p) => !hidden.includes(p.index))
  if (left.length === 1 && hidden.length > 1) return `Showing only ${words(left[0].part).toLowerCase()}`
  return `${hidden.length} ${hidden.length === 1 ? "piece" : "pieces"} hidden`
}

/** What is on the stage: a sheet by saw, by router, by laser or on a cutting machine's mat, and which of those, from 0, or what is ordered. No way is whichever comes first. */
type Cut = { way?: "sheet" | "cnc" | "laser" | "cutter" | "order"; n: number }
type CutTab = Cut & { label: string; tool: string }
const FIRST_CUT: Cut = { n: 0 }

/** Each sheet by its tab: "Sheet 2" of the only machine there is, "Laser, sheet 2" beside another, and a mat with what is on it. */
const sheetTabs = (making: Making | null, sawn = 1, routed = 1, burned = 1, mats: string[] = [""], saw = "table-saw"): CutTab[] => {
  const ways = [sheetRows, cncRows, laserRows, cutterRows].filter((rows) => rows(making).length).length
  const many = (way: "cnc" | "laser", tool: string, name: string, count: number): CutTab[] =>
    Array.from({ length: count }, (_, n) => ({ way, n, tool, label: count < 2 ? name : ways > 1 ? `${name}, sheet ${n + 1}` : `Sheet ${n + 1}` }))
  return [
    ...(sheetRows(making).length ? Array.from({ length: sawn }, (_, n) => ({ way: "sheet" as const, n, tool: saw, label: `Sheet ${n + 1}` })) : []),
    ...(cncRows(making).length ? many("cnc", "cnc-machine", "CNC", routed) : []),
    ...(laserRows(making).length ? many("laser", "laser-cutter", "Laser", burned) : []),
    ...(cutterRows(making).length ? mats.map((on, n) => ({ way: "cutter" as const, n, tool: "cricut", label: mats.length > 1 ? `Mat ${n + 1}${on && `, ${on}`}` : "Mat" })) : []),
    ...(orderRows(making).length ? [{ way: "order" as const, n: 0, tool: "cutting-service", label: "Order" }] : []),
  ]
}

/** What lies on each mat, when that is one thing with a name short enough for a tab. */
const matNames = (found: ReturnType<typeof useCutter>["found"]): string[] | undefined =>
  found && "plan" in found ? found.plan.sheets.map((sheet) => {
    const names = [...new Set(sheet.pieces.map((p) => found.plan.pieces.find((one) => one.letter === p.letter)?.name ?? ""))]
    return names.length === 1 && names[0].length <= 20 ? names[0].replace(/^[A-Z](?![A-Z])/, (c) => c.toLowerCase()) : ""
  }) : undefined

/** The sheets with their tabs. The print plates have one tab here, and count themselves once they are open. */
function SheetMake({ shown, onShow, onSheets, ...rest }: Omit<MakeProps, "tabs" | "shown"> & { shown: Cut; onShow: (cut: Cut | null) => void; onSheets: (tabs: CutTab[]) => void }) {
  const sheets = useSheets(rest.part, rest.values, sheetRows(rest.making).length > 0)
  const cnc = useCnc(rest.part, rest.values, cncRows(rest.making).length > 0)
  const laser = useLaser(rest.part, rest.values, laserRows(rest.making).length > 0)
  const cutter = useCutter(rest.part, rest.values, cutterRows(rest.making).length > 0)
  const order = useOrder(rest.part, rest.values, orderRows(rest.making).length > 0)
  const saw = sheets.found && ("plan" in sheets.found ? sheets.found.plan : sheets.found).saw
  const count = (found: { plan: { sheets: unknown[] } } | object | null) => (found && "plan" in found ? found.plan.sheets.length : 1)
  const all = sheetTabs(rest.making, count(sheets.found), count(cnc.found), count(laser.found), matNames(cutter.found), saw?.name ? saw.kind : undefined)
  useEffect(() => onSheets(all), [all.map((tab) => tab.tool + tab.label).join()])
  // The one somebody chose, or the last of its kind when there are fewer now.
  const mine = all.filter((tab) => tab.way === (shown.way ?? all[0].way))
  const on = mine[Math.min(shown.n, mine.length - 1)] ?? all[0]
  const plates = rest.making.printed ? [{ label: "Plates", tool: "3d-printer" }] : []
  const strip = [...all, ...plates]
  const show = (i: number) => onShow(all[i] ?? null)
  const tabs = <MakeTabs tabs={strip} shown={all.indexOf(on)} onShow={show} />
  if (on.way === "order") return <OrderView {...rest} order={order} alone={all.length === 1} tabs={tabs} />
  if (on.way === "cnc") return <CncView {...rest} cnc={cnc} shown={on.n} tabs={tabs} />
  if (on.way === "cutter") return <CutterView {...rest} cutter={cutter} shown={on.n} tabs={tabs} />
  return on.way === "sheet" ? <SheetView {...rest} sheets={sheets} shown={on.n} tabs={tabs} /> : <LaserView {...rest} laser={laser} shown={on.n} tabs={tabs} />
}
