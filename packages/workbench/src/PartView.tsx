import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import {
  BuildFailedBanner,
  Button,
  EmptyProject,
  ExportMenu,
  FindingsList,
  SharpEdges,
  FloatingHeader,
  HeaderDivider,
  HeaderIcons,
  HeaderStack,
  Icon,
  Lockup,
  Menu,
  ParamRail,
  ParamsPanel,
  RailDisclosure,
  HardwareList,
  Stage,
  StageBuilding,
  StageColumn,
  StageNotice,
  VariantPicker,
  ViewerIsland,
  cue,
  currentVariant,
  dirtyValues,
  dimensionSource,
  rev,
  type BuildStats,
  type CameraState,
  type FeatureControl,
  type ExportFormat,
  type ExportStatus,
  type MeasurePoints,
  type Param,
  type Params,
  type PinnedParam,
  type Section,
  type SharpEdge,
  type FontChoice,
  type ViewerAnchor,
  type ViewerSize,
} from "@nurb/ui"
import { FitMeasurements } from "./FitMeasurements"
import { EarlierChats } from "./Transcript"
import ApproveBuild, { APPROVAL_CAPTION } from "./ApproveBuild"
import DesignWait from "./DesignWait"
import { MotionBar, usePlayback } from "./MotionBar"
import StageTools from "./StageTools"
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
  exportCopies,
  exportInstructions,
  exportPart,
  fetchFonts,
  fetchPrinters,
  labelFeature,
  renameLabel,
  renamePart,
  saveVariant,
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
import { HistoryMenu, RevisionBanner, RevisionParams, useRevisionHistory } from "./History"
import { ShareMenu } from "./Share"
import { useLive } from "./live"
import { activity } from "./activity"
import { loadCamera, saveCamera } from "./camera"
import { LabelEditor, LabelTag } from "./Labels"
import { SizeTag } from "./SizeTag"
import { sizeHandles } from "./sizeHandles"
import AssemblyStrip, { assemblyOf, partTree } from "./AssemblyStrip"
import FolderOverview from "./FolderOverview"
import InstructionsRow from "./InstructionsRow"
import NameField from "./NameField"
import ProjectNav, { type FolderView } from "./ProjectNav"
import PlateView, { type PlateCount } from "./PlateView"
import ObjectFitChecks from "./ObjectFitChecks"
import AssemblyHint, { redrawnSiblings } from "./AssemblyHint"
import Slice from "./Slice"
import FitTest from "./FitTest"
import SnapList from "./SnapList"
import Bending from "./Bending"
import SpringList from "./SpringList"
import PegboardList from "./PegboardList"
import ChannelList, { channelSize } from "./ChannelList"
import { isFitTest } from "./fits"
import { joinSpots, measureReadout, measureText, spotText } from "./spot"
import { spokenName } from "./cards"
import { verdictOf } from "./verdict"
import { useParamBuild } from "./useParamBuild"
import { CopiesPanel, FillingBar, PlateCaption, PlateTabs, useCopies } from "./Copies"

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

/** How many pieces of hardware a list adds up to. */
const hardwareCount = (items: { count: number }[]) => items.reduce((n, item) => n + item.count, 0)

/** The scanned objects a build showed beside the part, by name, in words. */
function scannedNames(stats: unknown): string[] {
  const objects = (stats as { objects?: { name?: unknown }[] } | undefined)?.objects
  return Array.isArray(objects) ? objects.map((o) => String(o.name ?? "")).filter(Boolean) : []
}
const MARKERS_HIDDEN_KEY = "nurb.markers-hidden"
const SCENERY_HIDDEN_KEY = "nurb.scenery-hidden"
const HARDWARE_HIDDEN_KEY = "nurb.hardware-hidden"
const SIZES_HIDDEN_KEY = "nurb.sizes-hidden"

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

// A View menu choice that outlives a reload.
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

// The agent builds at the defaults, so a request about moved sliders has to name them.
function fixRequest(part: Part, undo: PartBuild["undo"]): string {
  if (!undo) return `${rev(part.revision ?? 0)} of ${spokenName(part)} did not build. Read the error from that build, fix it and rebuild.`
  const moved = undo.changed.map(({ name, from, to }) => `${name.replace(/_/g, " ")} at ${to} (${from} builds)`)
  return `${spokenName(part)} does not build with ${moved.join(", ")}. Read the error from that build, then make it work at these values or say why it can't.`
}

// How long the run on screen took, so the header's detail is about this geometry.
function buildSeconds(build: PartBuild | null): number | null {
  if (!build?.started_at || !build.finished_at) return null
  const seconds = (new Date(build.finished_at).getTime() - new Date(build.started_at).getTime()) / 1000
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : null
}

// What "Suggest colors" puts in the chat. The person sends it, so it reads as theirs.
// It sends the agent back to the guide first: a conversation that began before an
// update still holds the old guide, and one from before colors told the agent that
// only text could have a color of its own.
const SUGGEST_COLORS =
  "Suggest colors for a multi-color print of this part. First re-read the nurb guide's rule on color, then split the part into regions that each print in their own filament, give each a color I can change, and tell me how many filaments it needs."
// What "Choose how the pieces join" puts in the chat, for a part cut to fit the bed.
const CHOOSE_JOINT =
  "Let me choose how this part's pieces join, beside the sliders: filament pins, dovetails or puzzle tabs. First re-read the nurb guide's section on parts bigger than the bed."
const SUGGEST_OTHER_COLORS = "Suggest three other color schemes for this part, set the one you like best, and list the others."

// The footer's g/hr readouts and the SLICE row are the same two numbers, so the
// cached price on the part seeds both. Without this the row read them off the part
// payload and the readouts above it reverted to dashes on every load.
function seedStatus(slice: SliceResult | null | undefined): ExportStatus | null {
  if (slice?.kind !== "slice") return null
  return { state: "succeeded", grams: slice.grams, seconds: slice.seconds }
}

// One change is worth naming, because the user wants to see it landed where they put
// it. Several are worth counting, because the list would be longer than the rail.
function applyNote(result: ApplyResult, params: Param[], diff: Params): string {
  const written = result.written
  let note: string
  if (written.length === 0) {
    note = "Nothing to save."
  } else if (written.length === 1) {
    const name = written[0]
    const before = params.find((p) => p.name === name)?.default
    note = `Saved as rev ${result.revision}. ${name} ${before} → ${diff[name]}`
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
  designer,
  newPart = false,
  onSelectPart,
  onPartRenamed,
  onOpenProject,
  onNewPart,
  onMovePart,
  libraryOpen,
  earlierChats,
  onAddToProject,
  header,
  chat,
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
  onOpenInSlicer,
  onCopyText,
  onOpenLink,
  onStartFrom,
}: {
  project: Project | null
  /** A project is chosen and its read has not landed, which a running build can hold up. */
  opening?: boolean
  partName: string | null
  /** Who is designing the part right now ("Claude"), while that turn runs. Only a
   * part with no design yet says so on its stage. */
  designer?: string | null
  /** A new part was asked for in this project, and its first message has not been sent. */
  newPart?: boolean
  /** The header's part switcher changes parts, and whoever owns the selection is told.
   * Null is a folder's own view, with no one part chosen. */
  onSelectPart?: (name: string | null) => void
  /** A rename from the header. The host moves its selection (and any conversation) along. */
  onPartRenamed?: (was: string, name: string) => void
  /** Opens the project panel; the switcher offers it when the host can show one. */
  onOpenProject?: () => void
  /** Starts another part in this part's folder. The switcher offers it when the host can. */
  onNewPart?: () => void
  onMovePart?: (part: Part) => void
  libraryOpen?: boolean
  earlierChats?: Project["messages"]
  /** Opens a starter as this project's new part. The empty stage offers the starters when the host can. */
  onStartFrom?: (name: string) => Promise<void>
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
  const [gridHidden, setGridHidden] = useHidden("nurb.grid-hidden")
  const [sizesHidden, setSizesHidden] = useHidden(SIZES_HIDDEN_KEY)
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
  const [camera, setCamera] = useState<CameraState | null>(null)

  const [values, setValues] = useState<Params>({})
  const { building, setBuilding, buildError, setBuildError, sendParams, cancelDrag, flush, pending } = useParamBuild()
  const editId = useRef(0)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  const [sliceStatus, setSliceStatus] = useState<ExportStatus | null>(null)
  const [settleKey, setSettleKey] = useState(0)
  const [purge, setPurge] = useState(false)

  const [checksOpen, setChecksOpen] = useState(false)
  const [sliceOpen, setSliceOpen] = useState(false)
  const [hardwareOpen, setHardwareOpen] = useState(false)
  const [snapsOpen, setSnapsOpen] = useState(false)
  const [springsOpen, setSpringsOpen] = useState(false)
  const [pegboardOpen, setPegboardOpen] = useState(true)
  const [channelOpen, setChannelOpen] = useState(true)
  // Once the user has opened or closed a row themselves, the part's own answer stops
  // overruling them.
  const touched = useRef({ checks: false, slice: false })

  const parts = project?.parts ?? []
  const activeParts = useMemo(() => parts.filter((p) => !p.archived), [parts])
  // A part the agent adds lands in the project menu, so the menu says so until it is opened.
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
  // Asked only once a part has a choice, since only a choice can be a font picker.
  const [fonts, setFonts] = useState<FontChoice[]>([])
  const hasChoice = Boolean(part?.params?.some((p) => p.kind === "choice"))
  useEffect(() => {
    if (hasChoice) void fetchFonts().then(setFonts)
  }, [hasChoice])
  const partAdded = seenParts?.id === project?.id && activeParts.some((p) => !seenParts?.ids.has(p.id))
  // The folder's own views: its overview, or its print plate. Choosing a part leaves both.
  const [plateOpen, setPlateOpen] = useState(false)
  useEffect(() => {
    if (partName || libraryOpen || newPart) setPlateOpen(false)
  }, [partName, libraryOpen, newPart])
  useEffect(() => setPlateOpen(false), [projectId])
  const drafting = inFolder && !part && newPart
  const folderBoard = inFolder && !part && !opening && !drafting
  const folderView: FolderView = part
    ? { kind: "part", name: part.name }
    : drafting
    ? { kind: "new" }
    : plateOpen
    ? { kind: "plate" }
    : { kind: "overview" }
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
  const plateNote = !plateLaid
    ? null
    : plateLaid.arranges && plateLaid.plates > 0
      ? { text: `up to ${mostPlates} ${mostPlates === 1 ? "plate" : "plates"}`, warn: false }
      : plateLaid.hanging > 0
      ? { text: "Does not fit", warn: true }
      : plateLaid.plates === 0
        ? { text: "Nothing on it", warn: false }
        : { text: `${plateLaid.plates} ${plateLaid.plates === 1 ? "plate" : "plates"}`, warn: false }
  const build = part?.build ?? null
  const hardware = build?.stats?.hardware ?? []
  const snaps = build?.stats?.snaps ?? []
  const springs = build?.stats?.springs ?? []
  const pegboard = build?.stats?.pegboard ?? []
  const channels = build?.stats?.channel ?? []
  const printSettings = build?.stats?.print_settings ?? []
  const savedHardware = project?.hardware ?? null
  const runId = build?.id ?? null
  const printer = project?.printer ?? null
  const copies = useCopies({
    // A fit test is printed once and then answered for.
    partId: part && !part.archived && !isFitTest(part.name) ? part.id : null,
    runId,
    built: build?.status === "ok",
    values: part?.overrides ?? {},
    params: part?.params ?? [],
    printerKey: bedOf(project) ? JSON.stringify([printer?.id, printer?.name, printer?.bed, printer?.nozzle, printer?.material, printer?.process, printer?.filament]) : null,
  })

  // An earlier revision on stage in place of the current one. It is read-only: the
  // sliders, labels, exports and slicing all act on the part as it is now.
  const openPrint = useRef<() => void>(null)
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
    restored: (from, to, parameter) => {
      setValues({})
      setNote(`Restored ${parameter ? parameter.replace(/_/g, " ") + " from " : ""}${rev(from).toLowerCase()} as ${rev(to).toLowerCase()}.`)
    },
    failed: setStageError,
  })
  const viewing = history.viewing
  // The old revision's own run while looking back, or the part's; never one for the other.
  const shownBuild = viewing ? viewing.build : build
  const verdict = verdictOf(shownBuild)
  const objectFit = !building && shownBuild?.status === "ok" ? shownBuild.stats?.object_fit : undefined
  const glbUrl = shownBuild?.glb_url ?? null
  const findings = shownBuild?.findings ?? []
  // What polish() kept, from the same run as the findings, so it goes when that run does.
  const polished = shownBuild?.stats?.polish as { asked: number; kept: number; sharp: SharpEdge[] } | undefined
  const failedBuild = !viewing && build?.status === "error"
  // Described and not written yet: the person's words are all there is.
  const noDesign = part != null && part.source == null
  // An empty stage the person can fill without the chat, from a finished part.
  // A starter being opened has a part before it has a build, and the stage keeps its
  // card saying so rather than offering to build what is already building.
  const [startingFrom, setStartingFrom] = useState(false)
  const offerStarters = (startingFrom || drafting || (!inFolder && !part && !opening)) && !viewing && Boolean(onStartFrom)
  const pickStarter = async (name: string) => {
    setStartingFrom(true)
    try {
      await onStartFrom?.(name)
    } finally {
      setStartingFrom(false)
    }
  }

  const hasFindings = findings.length > 0

  // The two cues a build is allowed to make, and the one flourish on a pass. Both
  // fire only when the build happened while the user was watching: opening a part
  // that was already built is not news, and a warn is not worth a sound either.
  const wasBuilding = useRef(false)
  const resizing = useRef(false)
  useEffect(() => {
    const was = wasBuilding.current
    wasBuilding.current = building
    if (!was || building) return
    if (verdict === "fail") {
      cue("error")
      return
    }
    if (verdict !== "pass") return
    cue("ready")
    // Leave a deliberately composed view alone, especially an exact face view.
    if (!camera && !resizing.current) setSettleKey((n) => n + 1)
    if (claimFirstBuild()) setPurge(true)
  }, [building, verdict])
  const hasSlice = Boolean(build?.slice)

  // Another part is another question, so the rows go back to answering it themselves.
  useEffect(() => {
    touched.current = { checks: false, slice: false }
  }, [part?.id])

  // A row opens on the part that has something to say there: findings, a price. The row
  // itself is always in the rail, so a closed one is still one click away.
  useEffect(() => {
    if (!touched.current.checks) setChecksOpen(hasFindings)
    if (!touched.current.slice) setSliceOpen(hasSlice)
  }, [part?.id, hasFindings, hasSlice])

  // The stored view is the proof a rebuild did not move the camera.
  useEffect(() => {
    if (!projectId || !part) {
      setCamera(null)
      return
    }
    setCamera(loadCamera(part.id, projectId, part.name))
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

  const onParamsChange = useCallback(
    (next: Params) => {
      editId.current++
      setValues(next)
      setNote(null)
      setSaveError(null)
      const partId = part?.id
      const changed = Object.keys({ ...values, ...next }).filter((key) => values[key] !== next[key])
      // Nothing moved, so there is nothing to build or slice.
      if (!partId || changed.length === 0) return
      // Let typing settle longer than a numeric nudge. A switch is one click.
      const kinds = changed.map((key) => typeof (next[key] ?? values[key]))
      sendParams(partId, next, kinds.includes("string") ? 250 : kinds.includes("number") ? 75 : 0, part.revision_id)
    },
    [part?.id, part?.revision_id, sendParams, values]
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

  const runExport = useCallback(
    async (format: ExportFormat) => {
      if (!part) throw new Error("There is no part to download yet.")
      // The solid and the GIF are about the part itself. What gets printed is the plates.
      const plates = copies.plated && (format === "3mf" || format === "stl") ? copies.laid!.plates : null
      const filename = plates ? `${copies.total} copies of ${spokenName(part)}` : `${part.name}.${format}`
      const id = `export-${part.id}-${format}-${Date.now()}`
      activity({ id, title: `Exporting ${filename}`, tone: "working" })
      try {
        if (plates) {
          const done: string[] = []
          for (const [i, { times }] of plates.entries()) {
            const made = await exportCopies(part.id, format as "3mf" | "stl", i)
            const where = await save(made.filename, made.blob)
            done.push(`${where ? `Saved to ${where}` : `Saved ${made.filename}`}.${made.note ? ` ${made.note}.` : ""}${times > 1 ? ` Print it ${times} times.` : ""}`)
          }
          activity({ id, title: `Exporting ${filename}`, detail: done.join(" "), tone: "done" })
          return
        }
        const { blob, note } = await exportPart(part.id, format, values)
        const where = await save(filename, blob)
        const saved = where ? `Saved to ${where}` : "Saved"
        activity({ id, title: `Exporting ${filename}`, detail: note ? `${saved}. ${note}` : saved, tone: "done" })
      } catch (failure) {
        activity({
          id,
          title: `Exporting ${filename}`,
          detail: failure instanceof Error ? failure.message : "The export did not finish.",
          tone: "fail",
        })
        throw failure
      }
    },
    [part?.id, part?.name, values, save, copies.plated, copies.laid, copies.total]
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

  // One click on the part, then back to orbiting: pointing is a single question.
  const [pointing, setPointing] = useState(false)
  // Labelling is the same single click, which opens a name field on the spot.
  const [labelling, setLabelling] = useState(false)
  // Hanging is one click too: the face that goes against the board, for the board chosen.
  const [hanging, setHanging] = useState<keyof typeof BOARDS | null>(null)
  // Cross-section cut plane: null when off, reset when switching parts so a cut never carries over.
  const [section, setSection] = useState<Section | null>(null)
  // Point-to-point measurement mode: two clicks place a ruler on the part.
  const [measuring, setMeasuring] = useState(false)
  const [measurePoints, setMeasurePoints] = useState<MeasurePoints | null>(null)
  // An assembly's pieces, as the viewer counts them, and how far they are pulled apart.
  // Kept for one part: another starts assembled, and its viewer counts again.
  const [split, setSplit] = useState({ part: "", pieces: 0, apart: 0 })
  const { pieces, apart } = split.part === part?.id ? split : { pieces: 0, apart: 0 }
  const onPieces = useCallback(
    (count: number) => setSplit((was) => ({ part: part?.id ?? "", pieces: count, apart: was.part === part?.id ? was.apart : 0 })),
    [part?.id]
  )
  // The label being named or renamed: `was` is its saved name, missing for a new spot.
  const [draft, setDraft] = useState<{ point: PartLabel["point"]; was?: string; feature?: PartLabel["role"] } | null>(null)
  // A label waiting for its new spot: label mode, but the click moves it instead of naming one.
  const [moving, setMoving] = useState<string | null>(null)
  const resetStageTools = useCallback(() => {
    setPointing(false)
    setLabelling(false)
    setHanging(null)
    setSection(null)
    setMeasuring(false)
    setMeasurePoints(null)
    setDraft(null)
    setMoving(null)
  }, [])
  useEffect(resetStageTools, [part?.id])
  const toggleSection = () => setSection((was) => (was ? null : { axis: "z", t: 0.5 }))
  // Picking a spot shows the whole part, but the cut keeps its side for when it comes back.
  const picking = pointing || labelling || measuring || hanging !== null
  const shownSection = useMemo(() => (section && picking ? { ...section, hidden: true } : section), [section, picking])
  // A measurement belongs to the geometry it was picked on, so clear it whenever a new build lands.
  useEffect(() => {
    setMeasurePoints(null)
    setDraft(null)
    setMoving(null)
    setLabelling(false)
  }, [glbUrl])
  const labelRun = glbUrl ? new URLSearchParams(glbUrl.split("?")[1]).get("run") ?? undefined : undefined
  const toggleLabelling = () => {
    setPointing(false)
    setHanging(null)
    setMeasuring(false)
    setMeasurePoints(null)
    setDraft(null)
    setMoving(null)
    setLabelling((v) => !v)
    // Labelling among hidden labels would mean naming spots blind.
    setLabelsHidden(false)
  }
  const togglePointing = () => {
    setLabelling(false)
    setHanging(null)
    setMeasuring(false)
    setMeasurePoints(null)
    setMoving(null)
    setPointing((v) => !v)
  }
  const startHanging = (board: keyof typeof BOARDS) => {
    setPointing(false)
    setLabelling(false)
    setMeasuring(false)
    setMeasurePoints(null)
    setDraft(null)
    setMoving(null)
    setHanging(board)
  }
  const toggleMeasuring = () => {
    setPointing(false)
    setHanging(null)
    setLabelling(false)
    setDraft(null)
    setMoving(null)
    setMeasuring((was) => {
      if (was) setMeasurePoints(null)
      return !was
    })
  }
  const plateShown = viewing ? null : copies.shown
  // The stage's keys, shown beside the controls they press. Typing in a field
  // or a dialog never reaches them, and a key held with Cmd or Ctrl belongs to
  // the browser or the app, except Cmd+\, which hides the conversation.
  const tools = useRef<HTMLDivElement>(null)
  const tabs = useRef<HTMLDivElement>(null)
  const keys = useRef<(event: KeyboardEvent) => void>(() => {})
  keys.current = (event) => {
    // The shell keeps this screen mounted under the library and lays settings
    // over it; a stage whose tools are hidden or covered takes no keys.
    // A revision that never built has no stage tools, so the banner stands in for them.
    if (event.defaultPrevented || event.isComposing || !stageOnTop(viewing ? history.banner.current : plateShown !== null ? tabs.current : tools.current)) return
    const target = event.target
    if (target instanceof Element && target.closest("input, textarea, select, [contenteditable=''], [contenteditable='true'], [role='dialog']")) return
    const mod = event.metaKey || event.ctrlKey
    if (mod && !event.altKey && !event.shiftKey && event.key === "\\" && chat) {
      setChatHidden(!chatHidden)
    } else if (mod || event.altKey || plateShown !== null) {
      // The rest are about the part, and the plate is on the stage.
      return
    } else if (history.comparing) {
      if (event.key !== "Escape" || history.restoring) return
      history.back()
    } else if (viewing) {
      // Labels and pointing are about the part as it is now, not the one on stage.
      if ((event.key === "s" || event.key === "S") && glbUrl) {
        toggleSection()
      } else if ((event.key === "m" || event.key === "M") && glbUrl) {
        toggleMeasuring()
      } else if (event.key === "Escape" && measuring) {
        setMeasuring(false)
        setMeasurePoints(null)
      } else if (event.key === "Escape" && section) {
        // The cut closes first, the same as on the current part; the next Escape leaves the revision.
        setSection(null)
      } else if (event.key === "Escape") {
        history.back()
      } else return
    } else if (event.key === "s" || event.key === "S") {
      toggleSection()
    } else if (event.key === "m" || event.key === "M") {
      toggleMeasuring()
    } else if (event.key === "l" || event.key === "L") {
      toggleLabelling()
    } else if ((event.key === "p" || event.key === "P") && onPointAt) {
      togglePointing()
    } else if (event.key === "Escape" && (labelling || pointing || measuring || hanging) && !draft) {
      setHanging(null)
      setLabelling(false)
      setPointing(false)
      setMeasuring(false)
      setMeasurePoints(null)
      setMoving(null)
    } else if (event.key === "Escape" && section && !draft) {
      setSection(null)
    } else return
    event.preventDefault()
  }
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => keys.current(event)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [])
  const onPick = useCallback(
    ({ point, normal, on }: { point: [number, number, number]; normal: [number, number, number]; on: "part" | "object" }) => {
      if (measuring) {
        setMeasurePoints((was) => (!was || was.length === 2 ? [point] : [was[0], point]))
        return
      }
      // A label names a place on the part; the object beside it is not the part.
      if ((labelling || hanging) && on === "object") return
      if (hanging) {
        setHanging(null)
        setChatHidden(false)
        onPointAt?.(joinSpots([spotText(point, normal, on)], BOARDS[hanging].ask))
        return
      }
      if (labelling) {
        setLabelling(false)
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
        return
      }
      setPointing(false)
      setChatHidden(false)
      onPointAt?.(spotText(point, normal, on))
    },
    [measuring, labelling, hanging, moving, part, build?.label_features, labelRun, onPointAt, setChatHidden]
  )
  const partId = part?.id
  const anchors = useMemo<ViewerAnchor[]>(() => {
    const measureAnchor: ViewerAnchor[] =
      measurePoints && measurePoints.length === 2
        ? (() => {
            const [a, b] = measurePoints
            const readout = measureReadout(a, b)
            return [
              {
                key: `measure:${a.join(",")}:${b.join(",")}`,
                point: readout.midpoint,
                node: (
                  <div
                    role="status"
                    aria-label="Measurement readout"
                    className="-translate-y-full -mt-2 flex flex-col gap-0.5 whitespace-nowrap rounded-[3px] border border-ink bg-ground px-2 py-1 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="mono-label text-ink">{readout.distance} mm</span>
                      <div className="flex items-center gap-1">
                        {onPointAt && !viewing ? (
                          <button
                            type="button"
                            onClick={() => {
                              setChatHidden(false)
                              onPointAt(measureText(a, b))
                            }}
                            title="Send this measurement to the chat"
                            className="mono-caption rounded-[2px] border border-line px-1.5 py-0.5 text-ink-soft transition-colors hover:border-panel-edge hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                          >
                            Ask
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => setMeasurePoints(null)}
                          aria-label="Clear measurement"
                          title="Clear measurement"
                          className="flex h-5 w-5 items-center justify-center rounded-[2px] text-muted transition-colors hover:bg-raised hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
                        >
                          <Icon name="xmark" />
                        </button>
                      </div>
                    </div>
                    <span className="mono-caption text-ink-soft">
                      X {readout.dx} · Y {readout.dy} · Z {readout.dz}
                    </span>
                  </div>
                ),
              },
            ]
          })()
        : []
    // A label marks the current surface; on an older shape it would mark nothing.
    if (!partId || viewing) return measureAnchor
    const shown: ViewerAnchor[] = (labelsHidden ? [] : part?.labels ?? [])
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
                close()
                setPointing(false)
                setMeasuring(false)
                setMeasurePoints(null)
                setMoving(was)
                setLabelling(true)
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
  }, [partId, part?.labels, labelRun, draft, labelsHidden, viewing, measurePoints, onPointAt, setChatHidden])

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
    const filename = copies.plated ? `a plate of ${spokenName(part)}` : `${part.name}.3mf`
    const id = `slicer-${part.id}-${Date.now()}`
    activity({ id, title: `Opening ${filename} in ${slicer.name}`, tone: "working" })
    try {
      const { blob, note, filename: file } = copies.plated
        ? await exportCopies(part.id, "3mf", copies.shown ?? 0)
        : { ...(await exportPart(part.id, "3mf", values)), filename }
      await onOpenInSlicer(file, blob, slicer.app)
      const plates = copies.plated ? copies.laid!.plates : []
      const times = plates[copies.shown ?? 0]?.times ?? 1
      const detail = [
        note ? `Saved to Downloads. ${note}` : "Saved to Downloads",
        times > 1 ? `Print it ${times} times` : null,
        plates.length > 1 ? "The other plate is a separate file. Pick its tab, then open it too" : null,
      ].filter(Boolean).join(". ")
      activity({ id, title: `Opening ${filename} in ${slicer.name}`, detail, tone: "done" })
    } catch (failure) {
      const detail = failure instanceof Error ? failure.message : `${slicer.name} did not open it.`
      activity({ id, title: `Opening ${filename} in ${slicer.name}`, detail, tone: "fail" })
      throw failure
    }
  }, [part?.id, part?.name, values, slicer, onOpenInSlicer, copies.plated, copies.shown, copies.laid])

  const onCamera = useCallback(
    (state: CameraState) => {
      if (part) saveCamera(part.id, state)
      setCamera(state)
    },
    [part?.id]
  )

  // With several copies on the plate, the plate is what prints, so it is what is priced.
  const printStatus = copies.busy ? null : copies.plated ? copies.status : sliceStatus
  const strip = onSelectPart && !part?.archived ? assemblyOf(part, activeParts) : []

  // The build records its bounding box; the panel's footer reads a size.
  const stats = useMemo<BuildStats | null>(() => {
    const raw = shownBuild?.stats
    if (!raw) return null
    return { ...raw, size_mm: (raw.size_mm as BuildStats["size_mm"]) ?? raw.bbox }
  }, [shownBuild?.stats])

  // A dimension of a real object the plan fixed (a measured phone, a published screw
  // size) is not the user's to drag, so the rail shows it locked instead of as a slider.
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
        .map((p) => ({ name: p.name, value: `${values[p.name] ?? p.default} mm` })),
    [part?.params, locked, values]
  )

  // Instead of, not as well as: a pinned dimension listed above and offered as a
  // slider below would be the same number twice, and only one of them locked.
  const draggable = useMemo<Param[]>(
    () => (part?.params ?? []).filter((p) => !locked.has(p.name)),
    [part?.params, locked]
  )

  // The variant last picked or saved, so of two that hold the same values the title names that one.
  const [preferred, setPreferred] = useState<{ part: string; name: string | null } | null>(null)
  const variants = part?.variants ?? []
  const currentPicked = useMemo(
    () => currentVariant(draggable, values, variants, preferred?.part === part?.id ? preferred?.name : null),
    [draggable, values, variants, preferred, part?.id]
  )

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
  const lastGood = useRef<{ part: string; box: [number, number, number]; values: Params } | null>(null)
  const runBox = build?.stats?.bbox as [number, number, number] | undefined
  if (part && runBox) lastGood.current = { part: part.id, box: runBox, values: part.overrides ?? {} }
  const matched = lastGood.current?.part === part?.id ? lastGood.current : null
  const currentBuild = !viewing && !picking && !building && !buildError && !build?.stale && build?.status === "ok"
  // The build request can finish before the change bus delivers its matching run.
  const bending = currentBuild && build.stats.bending && part?.params.every(
    (p) => (values[p.name] ?? p.default) === (part.overrides?.[p.name] ?? p.default)
  ) ? build.stats.bending : undefined
  const ready = currentBuild && !apart
  const motion = currentBuild && !section && !part?.archived && build?.motion?.length ? build.motion : undefined
  const playback = usePlayback(runId, apart ? undefined : motion)
  const canSeparate = pieces >= 2 && !viewing && !picking
  const setApart = (apart: number) => setSplit({ ...split, apart })
  const previewing = playback && playback.track.positions[playback.frame] !== playback.track.at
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
  const faces = sizesHidden || !ready
    ? undefined : stats?.face_controls?.filter((f) => draggable.some((p) => p.name === f.param))
  const scope = JSON.stringify([part?.id, part?.revision_id])
  const [selection, select] = useState<{ scope: string; feature: FeatureControl; held?: boolean } | null>(null)
  const selected = selection?.scope === scope ? selection.feature : null
  resizing.current = !!selected
  // Keep the captured button alive while previews replace the mesh. Once released,
  // only the same measured feature can bring its handle back.
  const match = selected && ("diameter" in selected
    ? stats?.hole_controls?.find((h) => h.editable && h.param === selected.param && h.axis === selected.axis &&
        h.center.every((v, i) => Math.abs(v - selected.center[i]) < 0.001))
    : stats?.face_controls?.find((f) => f.param === selected.param && f.axis === selected.axis && f.sign === selected.sign))
  const feature = selection?.held ? selected : !build?.stale && build?.status === "ok" ? match : null
  if (selection && (!selected || viewing || picking || apart || sizesHidden || !draggable.some((p) => p.name === selected.param))) select(null)

  const sizes = useMemo<ViewerSize[]>(() => {
    if (sizesHidden || viewing || picking || apart) return []
    const param = feature && draggable.find((p) => p.name === feature.param)
    const handles = param && feature
      ? [{ param, axis: (["x", "y", "z"] as const)[feature.axis] }]
      : sizeHandles(draggable, matched?.values ?? {}, matched?.box)
    return handles.map(({ param, axis }) => ({
      key: feature ? `feature:${scope}:${param.name}` : `size:${param.name}`,
      axis,
      feature: feature ?? undefined,
      node: (
        <SizeTag
          param={param}
          value={(values[param.name] ?? param.default) as number}
          feature={feature ? ("position" in feature && feature.position ? "position" : "size") : undefined}
          onDrag={feature ? (held) => select({ scope, feature, held }) : undefined}
          onRelease={flush}
          onValue={(v) => {
            const next = { ...values, [param.name]: v }
            if (v === param.default) delete next[param.name]
            onParamsChange(next)
          }}
        />
      ),
    }))
  }, [draggable, matched, feature, scope, sizesHidden, viewing, picking, apart, values, onParamsChange, flush])

  const visibleFindings = useMemo(
    () => !markersHidden ? findings : highlight != null && findings[highlight] ? [findings[highlight]] : [],
    [markersHidden, findings, highlight]
  )

  const counts = useMemo(() => {
    const fail = findings.filter((f) => f.severity === "fail").length
    return { fail, warn: findings.length - fail }
  }, [findings])

  const heightMm = stats?.size_mm?.[2] ?? null
  const seconds = buildSeconds(build)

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
          {/* Inside a project the breadcrumb is how to move about it. */}
          {inFolder && project && onSelectPart && (part || folderBoard || drafting) ? (
            <>
              <ProjectNav
                project={project.name}
                parts={parts}
                view={folderView}
                onView={showFolderView}
                onRename={
                  part
                    ? (name) =>
                        renamePart(part.id, name)
                          .then((renamed) => onPartRenamed?.(renamed.was, renamed.name))
                          .catch(stageFail)
                    : undefined
                }
                onArchive={
                  part
                    ? (next) =>
                        archivePart(part.id, next)
                          .then(() => {
                            if (next) showFolderView({ kind: "overview" })
                          })
                          .catch(stageFail)
                    : undefined
                }
                onDelete={
                  part
                    ? () =>
                        deletePart(part.id)
                          .then(() => showFolderView({ kind: "overview" }))
                          .catch(stageFail)
                    : undefined
                }
                plate={plateNote}
                onNewPart={onNewPart}
                onSettings={onOpenProject}
                added={partAdded}
                onMenuOpen={() => setSeenParts({ id: project.id, ids: new Set(parts.map((p) => p.id)) })}
                showProject={!header?.nav}
              />
              <HeaderDivider />
            </>
          ) : header?.nav ? null : (
            <>
              {/* The part is the unit, so it is what the header names. A part that has
               * no source yet wears its container's placeholder name until it has one. */}
              <HeaderStack
                label={folderBoard ? (plateOpen ? "VIEW" : "PROJECT") : "PART"}
                value={
                  folderBoard && project ? (
                    plateOpen ? "Print plate" : project.name
                  ) : part ? (
                    <PartName
                      name={part.title ?? part.name}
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
          {part && build?.glb_url && !viewing && !isFitTest(part.name) ? (
            <ShareMenu
              buildId={build.id}
              partId={part.id}
              share={part.share ?? null}
              values={values}
              onCopy={onCopyText}
              onOpenLink={onOpenLink}
            />
          ) : null}
          {part && part.revision_id && !noDesign ? (
            <HistoryMenu
              key={part.id + ":" + part.revision_id + ":" + part.build?.id}
              ref={openPrint}
              partId={part.id}
              canComparePrint={part.can_compare_print}
              onAsk={part.archived || viewing ? undefined : ask}
              revision={part.revision ?? 0}
              viewing={viewing}
              comparing={history.comparing}
              onView={history.open}
            />
          ) : null}
          {/* One cell names the project and opens its parts, because a row of tabs
           * runs off the header once a project holds a dozen. */}
          {/* Inside a project its strip holds the parts, so the header keeps to the breadcrumb. */}
          {project && !project.folder && parts.length > 1 ? (
            <Menu
              label={`Parts in ${project.name}`}
              portal
              filter={parts.length > 8 ? "Find a part" : undefined}
              menuClassName="w-[260px] max-h-[min(420px,70vh)] overflow-y-auto!"
              triggerClassName="h-[50px] rounded-none border-l border-line"
              onOpenChange={(open) => {
                if (open) setSeenParts({ id: project.id, ids: new Set(parts.map((p) => p.id)) })
              }}
              trigger={(open) => (
                <span
                  className={
                    open
                      ? "flex h-full items-center gap-2 bg-raised px-3.5 text-ink"
                      : "flex h-full items-center gap-2 px-3.5 text-muted transition-colors hover:text-ink"
                  }
                >
                  <Icon name="folder" />
                  <span className="mono-label max-sm:sr-only">In {project.name}</span>
                  <span className="mono-caption text-faint max-sm:hidden">
                    · {parts.length} {parts.length === 1 ? "part" : "parts"}
                  </span>
                  {partAdded ? (
                    <span className="size-1.5 rounded-full bg-accent" title="A part was added" aria-label="A part was added" />
                  ) : null}
                  <Icon name="chevron-down" />
                </span>
              )}
              items={[
                ...(onNewPart ? [{ label: `New part in ${project.name}`, onSelect: onNewPart }] : []),
                ...partTree(parts).map(({ part: p, depth }, index) => ({
                  separated: Boolean(onNewPart) && index === 0,
                  label: p.title ?? p.name,
                  depth,
                  checked: p.name === part?.name,
                  onSelect: () => onSelectPart?.(p.name),
                })),
                ...(onOpenProject ? [{ label: "Project settings", separated: true, onSelect: onOpenProject }] : []),
              ]}
              footer={sharedLine(project.shared ?? [])}
            />
          ) : part && onAddToProject ? (
            <button
              type="button"
              onClick={onAddToProject}
              className="chrome flex h-[50px] items-center gap-2 border-l border-line px-3.5 text-muted transition-colors hover:text-ink"
            >
              <Icon name="folder" />
              <span className="mono-label">Add to project</span>
            </button>
          ) : null}
          {folderBoard && !libraryOpen && earlierChats ? <EarlierChats key={projectId} messages={earlierChats} /> : null}
          {header?.end ? <HeaderIcons className="border-l border-line">{header.end}</HeaderIcons> : null}
        </>
      }
    />
  )

  return (
    <Stage className={viewing && !history.comparing ? "max-md:[&>div:last-child]:flex-col max-md:[&_aside]:max-h-[35%] max-md:[&_aside]:w-full" : "max-md:[&>div:last-child]:overflow-x-auto"} header={headerEl} topInset={topInset} dragRegion={dragRegion}>
      {chat ? (
        <div hidden={chatHidden} className={chatHidden ? undefined : viewing ? "hidden lg:contents" : "contents"}>
          {chat}
        </div>
      ) : null}

      {part && viewing && history.comparing ? (
        <RevisionCompare key={viewing.id} partId={part.id} view={viewing} current={part.revision ?? 0} history={history} camera={camera} />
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
          />
        ) : (
          <StageColumn>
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
            />
          </StageColumn>
        )
      ) : (
      <StageColumn className={viewing ? undefined : "max-md:min-w-64"}>
        {/* The column is the package's; the geometry on it is what the tests read. */}
        <div
          data-testid="stage"
          data-glb-url={glbUrl ?? ""}
          className="relative flex min-h-0 min-w-0 flex-1 flex-col"
        >
        {glbUrl && plateShown !== null ? (
          <ViewerIsland
            key={`plate-${part?.id}`}
            glbUrl={copies.glbUrl(plateShown)}
            instantSwap
            bed={copies.laid!.bed}
            keptClear={copies.laid!.kept_clear}
            floorGrid={!gridHidden}
            viewCube
            className={`min-h-0 flex-1 transition-opacity duration-300 ${building ? "opacity-45" : ""}`}
          />
        ) : glbUrl ? (
          <ViewerIsland
            key={viewing?.id ?? part?.id}
            glbUrl={absolute(glbUrl)}
            gridfinity={!!shownBuild?.stats?.gridfinity}
            // A finding picked in the checks panel still shows its marker while the rest are hidden.
            findings={visibleFindings}
            holes={holes}
            activeSize={size.hover ?? size.focus}
            faces={faces}
            onFeature={(feature) => {
              select(feature && !sizesHidden && (!("diameter" in feature) || feature.editable) ? { scope, feature } : null)
              if (feature) setSize({ owner, focus: feature.param, reveal: { param: feature.param } })
            }}
            instantSwap={!viewing && !!part && Object.keys(part.overrides ?? {}).length > 0}
            highlight={markersHidden && highlight != null ? 0 : highlight}
            sharpEdges={sharpShown ? polished?.sharp : null}
            measure={measurePoints}
            // With one marker shown, its index in the viewer is 0, not its index in the checks.
            onHighlight={markersHidden ? (index) => index == null && setHighlight(null) : setHighlight}
            onPick={pointing || labelling || measuring || hanging ? onPick : null}
            // A piece is a part of its own, and clicking it opens that part.
            onPiece={onSelectPart && !viewing ? onSelectPart : null}
            onPieces={onPieces}
            // Spots and labels are where the pieces sit assembled, so marking one puts them
            // back, and a past revision shows assembled, with no slider to pull it apart.
            explode={picking || viewing ? 0 : apart}
            section={shownSection}
            playback={playback}
            anchors={previewing ? [] : anchors}
            sizes={previewing ? [] : sizes}
            scenery={!sceneryHidden}
            hardware={!hardwareHidden}
            bed={bedOf(project)}
            floorGrid={!gridHidden}
            viewCube
            camera={camera}
            settleKey={settleKey}
            purge={purge}
            onCamera={viewing ? undefined : onCamera}
            // The model on screen is the one before the change until the new one lands.
            className={`min-h-0 flex-1 transition-opacity duration-300 ${building ? "opacity-45" : ""}`}
          />
        ) : noDesign && designer && !viewing ? (
          <DesignWait designer={designer} spec={project?.spec} measurements={project?.measurements} />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4">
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
                  : noDesign
                  ? "No design yet"
                  : drafting
                  ? "New part"
                  : part
                  ? failedBuild
                    ? `${part.name} did not build`
                    : `${part.name} is not built yet`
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
                  : noDesign || drafting
                  ? "Describe the part in the chat and it appears here."
                  : !part
                  ? opening
                    ? "This can take a moment while another part is building."
                    : "It appears here, live, as soon as the plan is set."
                  : failedBuild
                    ? "The rail says what went wrong. Change a value or ask for a fix, and it rebuilds."
                    : project?.needs_approval
                    ? APPROVAL_CAPTION
                    : "Build it once and it appears here. Dragging a parameter rebuilds it from then on."
              }
            />
            {offerStarters ? <Starters onPick={pickStarter} /> : null}
            {/* Only where there is a composer to attach to: the app's, not the served page. */}
            {(noDesign || drafting || (!part && !opening)) && !viewing && onPointAt ? (
              <>
                <p className="max-w-[34ch] text-center text-[13px] leading-[19px] text-balance text-on-stage-muted">
                  Making it for something you own? Attach a 3D scan of it, or the STEP file from its maker, with + in the chat, and the part is built to fit around it.
                </p>
                <p className="max-w-[34ch] text-center text-[13px] leading-[19px] text-balance text-on-stage-muted">
                  Want your logo or a drawing on it? Attach the SVG or PNG the same way.
                </p>
              </>
            ) : null}
            {part && !build && !noDesign && !viewing && !offerStarters && project?.needs_approval ? (
              <ApproveBuild bare projectId={project.id} what={part.name} onApproved={() => void sendParams(part.id, {})} />
            ) : part && !build && !noDesign && !viewing && !offerStarters ? (
              <>
                <Button
                  variant="accent"
                  size="md"
                  disabled={building}
                  onClick={() => void sendParams(part.id, {})}
                >
                  {building ? "Building…" : `Build ${part.name}`}
                </Button>
                {buildError ? <p className="mono-caption max-w-sm text-center text-fail">{buildError}</p> : null}
              </>
            ) : null}
          </div>
        )}
        {glbUrl && motion && plateShown === null && (
          <MotionBar key={runId} playback={playback} apart={apart} setApart={canSeparate ? setApart : undefined} />
        )}
        {glbUrl && !viewing && copies.plated ? <PlateTabs ref={tabs} copies={copies} lower={strip.length > 1} /> : null}
        {glbUrl && !viewing ? <FillingBar copies={copies} raised={plateShown === null} /> : null}
        {glbUrl && plateShown !== null ? <PlateCaption copies={copies} printer={printer?.label ?? "Plate"} /> : null}
        {glbUrl && plateShown === null ? (
          <StageTools
            ref={tools}
            viewItems={[
              ...(chat
                ? [{ label: "Conversation", checkbox: true, checked: !chatHidden, keepOpen: true, trailing: <Shortcut keys={"⌘\\"} />, onSelect: () => setChatHidden(!chatHidden) }]
                : []),
              { label: "Floor grid", checkbox: true, checked: !gridHidden, keepOpen: true, onSelect: () => setGridHidden((v) => !v) },
              { label: "Spot labels", checkbox: true, checked: !labelsHidden, keepOpen: true, onSelect: () => setLabelsHidden((v) => !v) },
              { label: "Check markers", checkbox: true, checked: !markersHidden, keepOpen: true, onSelect: () => setMarkersHidden((v) => !v) },
              { label: "Stand-in objects", checkbox: true, checked: !sceneryHidden, keepOpen: true, onSelect: () => setSceneryHidden((v) => !v) },
              { label: "Size handles", checkbox: true, checked: !sizesHidden, keepOpen: true, onSelect: () => setSizesHidden((v) => !v) },
              { label: "Hardware", checkbox: true, checked: !hardwareHidden, keepOpen: true, onSelect: () => setHardwareHidden((v) => !v) },
              { label: "Section cut", checkbox: true, checked: section !== null, trailing: <Shortcut keys="S" />, onSelect: toggleSection },
            ]}
            section={picking ? null : section}
            setSection={setSection}
            apart={canSeparate && !motion ? apart : null}
            setApart={setApart}
            measuring={measuring}
            measureCount={measurePoints?.length ?? 0}
            toggleMeasuring={toggleMeasuring}
            labelling={labelling}
            moving={moving}
            toggleLabelling={viewing ? undefined : toggleLabelling}
            boards={onPointAt && !viewing ? (Object.keys(BOARDS) as (keyof typeof BOARDS)[]).map((board) => ({
              label: BOARDS[board].label,
              onSelect: () => startHanging(board),
            })) : []}
            stopHanging={hanging ? () => setHanging(null) : undefined}
            pointing={pointing}
            togglePointing={onPointAt && !viewing ? togglePointing : undefined}
          />
        ) : null}
        {onSelectPart && strip.length > 0 ? (
          <AssemblyStrip
            group={strip}
            selected={part}
            onSelect={onSelectPart}
            onInstructions={runInstructions}
          />
        ) : null}
        {part?.archived && !viewing ? (
          <div
            role="status"
            aria-label="Archived part"
            className="panel chrome absolute inset-x-0 top-4 z-20 mx-auto flex w-fit max-w-[calc(100%-2rem)] items-center gap-3 rounded-[6px] py-1.5 pr-1.5 pl-3"
          >
            <span className="flex min-w-[140px] flex-col">
              <span className="mono-label whitespace-nowrap text-ink">Archived</span>
              <span className="mono-caption truncate text-muted">
                {inFolder ? "Hidden from this project and its print plate" : "Hidden from your library"}
              </span>
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void archivePart(part.id, false).catch(stageFail)}
            >
              Unarchive
            </Button>
          </div>
        ) : null}
        <StageBuilding open={building && !!glbUrl && !viewing} expected={seconds} top={copies.plated ? (strip.length > 1 ? "top-32" : "top-16") : undefined} />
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
        {stageError ? <StageNotice>{stageError}</StageNotice> : null}
        {failedBuild ? (
          <StageNotice>
            {build?.undo
              ? "Showing the last shape that built"
              : `${build?.shown_revision != null && build.shown_revision !== part?.revision ? `Showing ${rev(build.shown_revision)} · ` : ""}${rev(part?.revision ?? 0)} did not build`}
          </StageNotice>
        ) : null}
        </div>
      </StageColumn>
      )}

      {/* Sheet 30: an empty project has no rail; the stage runs to the edge. So does a
       * part with no design yet, which has nothing to adjust. */}
      {part && !noDesign && !history.comparing ? (
        <ParamRail
          count={viewing ? viewing.params.length : (part?.params?.length ?? 0)}
          variantPicker={
            viewing || variants.length === 0 ? undefined : (
              <VariantPicker
                variants={variants}
                current={currentPicked}
                dirty={Object.keys(dirtyValues(draggable, values)).length > 0}
                // A variant holds every value, so picking one replaces the sliders whole.
                onPick={(variant) => {
                  setPreferred({ part: part.id, name: variant?.name ?? null })
                  onParamsChange(variant ? { ...variant.values } : {})
                }}
                onDelete={(name) => {
                  deleteVariant(part.id, name).then(
                    () => setNote(`Deleted ${name}. The sliders keep its values until you change them.`),
                    (failure: Error) => setNote(failure.message)
                  )
                }}
              />
            )
          }
          pinned={viewing ? undefined : pinned}
          params={
            viewing ? (
              <RevisionParams view={viewing} current={part.revision ?? 0} />
            ) : (
            <>
              <BuildFailedBanner
                open={failedBuild}
                revision={part?.revision ?? 0}
                shownRevision={build?.shown_revision ?? null}
                error={failedBuild ? build?.error : null}
                changes={build?.undo?.changed}
                onUndo={() => build?.undo && onParamsChange(build.undo.values)}
                onAsk={ask && !part.archived ? () => ask(fixRequest(part, build?.undo)) : undefined}
              />
              {part.fixed_copy && (
                <p className="px-4 py-3 text-[13px] leading-[19px] text-muted">
                  Fixed-size copy. The original size controls weren’t shared.
                </p>
              )}
              <ParamsPanel
                // One panel per part: an answer that lands late (an artwork still
                // tracing) must not set a value on the part someone switched to.
                key={part.id}
                params={draggable}
                holes={holes}
                revealSize={size.reveal}
                onSizeHighlight={(source, name) => setSize((prior) =>
                  source === "focus" ? { owner, focus: name } : { owner, focus: prior.focus, hover: name }
                )}
                values={values}
                onChange={onParamsChange}
                onRelease={flush}
                onApply={onApply}
                building={building}
                stats={stats}
                measurements={project?.measurements}
                nozzle={project?.printer ? Number(project.printer.nozzle) : undefined}
                artwork={artwork}
                // While the banner is open it carries the reason; this is for a rebuild that never answered.
                error={failedBuild ? null : buildError}
                note={note ?? saveError}
                variants={part.variants}
                fonts={fonts}
                onSaveVariant={async (name) => {
                  const id = editId.current
                  const { warning } = await saveVariant(part.id, name, values)
                  if (id !== editId.current) return
                  setPreferred({ part: part.id, name })
                  setNote(warning ?? `Saved ${name}. Pick it at the top of this panel any time.`)
                }}
                onChooseJoint={
                  onPointAt
                    ? () => {
                        setChatHidden(false)
                        onPointAt(CHOOSE_JOINT)
                      }
                    : undefined
                }
                onSuggestColors={
                  onPointAt
                    ? (hasColors) => {
                        setChatHidden(false)
                        onPointAt(hasColors ? SUGGEST_OTHER_COLORS : SUGGEST_COLORS)
                      }
                    : undefined
                }
              />
            </>
            )
          }
          copies={
            copies.supported && build && !viewing ? (
              <CopiesPanel
                key={part.id}
                copies={copies}
                printer={!!bedOf(project)}
                onChoosePrinter={() => {
                  touched.current.slice = true
                  setSliceOpen(true)
                }}
              />
            ) : undefined
          }
          readouts={{
            // A price is the current part's; the older shape was never sliced.
            grams: !viewing && printStatus?.state === "succeeded" ? (printStatus.grams ?? null) : null,
            seconds: !viewing && printStatus?.state === "succeeded" ? (printStatus.seconds ?? null) : null,
            heightMm,
            pending: !viewing && copies.plated && printStatus?.state === "queued",
            eachSeconds: viewing || !copies.plated
              ? undefined
              : printStatus?.state === "succeeded" && printStatus.seconds ? printStatus.seconds / copies.total : null,
          }}
          warnCount={counts.warn}
          failCount={counts.fail}
          disclosures={
            <>
              <RailDisclosure
                label="CHECKS"
                tone={verdict}
                summary={findings.length === 0 ? undefined : `${counts.fail} fail · ${counts.warn} warn`}
                open={checksOpen}
                onToggle={() => {
                  touched.current.checks = true
                  setChecksOpen((v) => !v)
                }}
              >
                {/* A check is marked on the part, so picking one puts the part back on the stage. */}
                <div onClick={plateShown !== null && findings.length > 0 ? () => copies.show(null) : undefined}>
                  <FindingsList
                    findings={findings}
                    verdict={verdict}
                    highlight={highlight}
                    onHighlight={setHighlight}
                  />
                </div>
                {objectFit ? <ObjectFitChecks fit={objectFit} onAsk={viewing || part?.archived ? undefined : ask} /> : null}
                {polished ? (
                  <SharpEdges
                    asked={polished.asked}
                    kept={polished.kept}
                    placed={polished.sharp.length}
                    shown={sharpShown}
                    onToggle={() => {
                      copies.show(null)
                      setSharpShown((v) => !v)
                    }}
                  />
                ) : null}
              </RailDisclosure>

              <Bending key={`bending-${part.id}`} report={bending} onAsk={part.archived ? undefined : ask} />

              {project && !viewing && !part.archived ? (
                <FitMeasurements key={part.id} project={project} part={part} onError={stageFail} />
              ) : null}

              {hardware.length > 0 ? (
                <RailDisclosure
                  label="HARDWARE"
                  summary={`${hardwareCount(hardware)} ${hardwareCount(hardware) === 1 ? "PIECE" : "PIECES"}`}
                  open={hardwareOpen}
                  onToggle={() => setHardwareOpen((v) => !v)}
                >
                  <HardwareList items={hardware} saved={savedHardware} onManage={onManageHardware} />
                </RailDisclosure>
              ) : null}

              {strip.length === 0 && (hardware.length > 0 || stats?.joint) ? (
                <InstructionsRow key={`instructions-${part.id}`} onInstructions={() => runInstructions(part.name)} />
              ) : null}

              {channels.length > 0 ? (
                <RailDisclosure
                  label="CABLE CHANNEL"
                  summary={channelSize(channels)}
                  open={channelOpen}
                  onToggle={() => setChannelOpen((v) => !v)}
                >
                  <ChannelList channels={channels} />
                </RailDisclosure>
              ) : null}

              {snaps.length > 0 ? (
                <RailDisclosure
                  label="SNAPS"
                  summary={`${snaps.length} · ${snaps[0].material}`}
                  open={snapsOpen}
                  onToggle={() => setSnapsOpen((v) => !v)}
                >
                  <SnapList snaps={snaps} />
                </RailDisclosure>
              ) : null}

              {springs.length > 0 ? (
                <RailDisclosure
                  label="SPRINGS"
                  summary={`${springs.length} · ${springs[0].material}`}
                  open={springsOpen}
                  onToggle={() => setSpringsOpen((v) => !v)}
                >
                  <SpringList springs={springs} />
                </RailDisclosure>
              ) : null}

              {pegboard.length > 0 ? (
                <RailDisclosure
                  label="PEGBOARD"
                  summary={`${pegboard.reduce((n, row) => n + row.active.length, 0)} · ${[...new Set(pegboard.map((row) => row.board))].join(", ")}`}
                  open={pegboardOpen}
                  onToggle={() => setPegboardOpen((v) => !v)}
                >
                  <PegboardList boards={pegboard} />
                </RailDisclosure>
              ) : null}

              {/* Hidden, not unmounted: the row prices the current run when it mounts,
               * and coming back from an old revision is not a reason to slice again. */}
              <div hidden={!!viewing} className={viewing ? undefined : "contents"}>
              <RailDisclosure
                label="SLICE"
                summary={
                  (project?.printers ?? []).length === 0
                    ? "NO PRINTER"
                    : printSettings.length > 0
                      ? `${printSettings.length} ${printSettings.length === 1 ? "SETTING" : "SETTINGS"}`
                      : undefined
                }
                open={sliceOpen}
                onToggle={() => {
                  touched.current.slice = true
                  setSliceOpen((v) => !v)
                }}
              >
                <div className="px-4 py-2">
                  {printSettings.length > 0 ? (
                    // What the part asked for with print_settings, which the 3MF carries to the slicer.
                    <div className="mb-2 flex flex-col gap-0.5">
                      <span className="mono-caption text-muted">This part's slicer settings</span>
                      {printSettings.map((line) => (
                        <span key={line} className="text-[13px] leading-[18px] text-ink-soft">
                          {line}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {part && projectId ? (
                    <Slice
                      key={`slice-${part.id}`}
                      partId={part.id}
                      projectId={projectId}
                      printer={project?.printer?.name ?? null}
                      choice={project?.printer ?? null}
                      ownMaterial={part.material ?? null}
                      folder={project?.folder ?? false}
                      runId={runId}
                      seed={build?.slice ?? null}
                      oneCopy={copies.plated}
                      onStatus={setSliceStatus}
                      // A choice clears the stored price, and an untouched row follows the
                      // stored price, so without this it closes under the hand that chose.
                      onChoose={() => (touched.current.slice = true)}
                      onManagePrinters={onManagePrinters}
                      onAsk={ask}
                      archived={part.archived}
                    />
                  ) : (
                    <p className="mono-caption text-muted">Build the part first.</p>
                  )}
                </div>
              </RailDisclosure>
              </div>
            </>
          }
          actions={
            <div className="flex w-full flex-col gap-3">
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
                  atSavedValues={Object.entries(values).every(([name, value]) => part.params.some((p) => p.name === name && p.default === value))}
                  onSelectPart={onSelectPart}
                  onAsk={ask}
                  scanned={scannedNames(build?.stats)}
                />
              ) : null}
            <div className="flex w-full gap-2">
              {viewing ? (
                <Button variant="accent" size="md" className="flex-1" disabled={history.restoring} onClick={() => void history.restore()}>
                  {history.restoring ? "Restoring…" : `Restore ${rev(viewing.revision).toLowerCase()}`}
                </Button>
              ) : part ? (
                <ExportMenu
                  key={`export-${part.id}`}
                  partId={part.id}
                  export={runExport}
                  onComparePrint={part.can_compare_print && part.revision_id && !noDesign ? () => openPrint.current?.() : undefined}
                  status={printStatus}
                  disabled={copies.busy || (building && copies.plated)}
                  revision={part.revision ?? 0}
                  runId={runId}
                  openIn={slicer ? { name: slicer.name, open: openInSlicer } : null}
                />
              ) : null}
            </div>
            </div>
          }
        />
      ) : null}
    </Stage>
  )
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
function sharedLine(shared: { name: string; used_by: string[] }[]): string | undefined {
  if (shared.length === 0) return undefined
  const users = new Set(shared.flatMap((file) => file.used_by)).size
  const files = shared.length === 1 ? "1 shared file" : `${shared.length} shared files`
  if (users === 0) return `${files} · no part uses ${shared.length === 1 ? "it" : "them"} yet`
  const parts = users === 1 ? "1 part uses" : `${users} parts use`
  return `${files} · ${parts} ${shared.length === 1 ? "it" : "them"}`
}

/** A key hint at the end of a menu row. */
function Shortcut({ keys }: { keys: string }) {
  const label = /Mac/i.test(navigator.platform) ? keys : keys.replace(/⌘/g, "Ctrl+")
  return <kbd aria-hidden="true" className="mono-caption text-faint">{label}</kbd>
}

/** Whether these stage tools are shown and nothing covers them. */
function stageOnTop(tools: HTMLElement | null): boolean {
  if (!tools || tools.closest("[hidden]")) return false
  // jsdom has no layout, so a missing hit test counts as uncovered.
  if (!document.elementFromPoint) return true
  // A row that lets clicks through to the stage is mostly empty, and a hit test skips it,
  // so ask about the controls in it instead.
  const probes = getComputedStyle(tools).pointerEvents === "none" ? Array.from(tools.children) : [tools]
  return probes.some((probe) => {
    const box = probe.getBoundingClientRect()
    if (!box.width || !box.height) return false
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
    return !hit || tools.contains(hit)
  })
}
