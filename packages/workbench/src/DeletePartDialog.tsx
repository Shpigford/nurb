import { ConfirmDialog } from "@nurb/ui"
import type { Part } from "./api"
import { spokenName } from "./cards"

/** The one question asked before a part goes, wherever Delete was chosen. */
export default function DeletePartDialog({
  part,
  parts,
  onConfirm,
  onCancel,
}: {
  part: Part
  /** The project's parts, to name an assembly that still places this one. */
  parts: Part[]
  onConfirm: () => void
  onCancel: () => void
}) {
  // An assembly that places a missing part stops building, which is news to someone
  // tidying up a piece they think of as spare (including an archived piece an active assembly still places).
  const assembly =
    (part.assembly ? parts.find((p) => p.name === part.assembly) : undefined) ??
    parts.find((p) => !p.archived && p.uses?.includes(part.name))
  return (
    <ConfirmDialog title={`Delete ${spokenName(part)}?`} confirmLabel="Delete" hold onConfirm={onConfirm} onCancel={onCancel}>
      Every revision goes with it. There is no undo.
      {assembly ? ` ${spokenName(assembly)} uses this part and will stop building without it.` : null}
    </ConfirmDialog>
  )
}
