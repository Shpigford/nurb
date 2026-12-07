import { useState, type FormEvent } from "react"
import clsx from "clsx"
import ConfirmDialog from "../ConfirmDialog"
import Icon from "../Icon"
import Menu, { type MenuItem } from "../Menu"
import type { Variant } from "../types"

export interface VariantPickerProps {
  variants: Variant[]
  /** The variant the sliders are standing on, or null. */
  current: Variant | null
  /** The sliders are off the part's defaults. */
  dirty: boolean
  onPick: (variant: Variant | null) => void
  /** Rejects with the sentence to show when the name is refused. */
  onSave: (name: string) => Promise<void>
  onDelete: (name: string) => void
}

const CONTROL =
  "chrome flex h-[30px] items-center rounded-[3px] border border-line transition-colors focus-visible:outline-2 focus-visible:outline-accent"

// Named sets of slider values on one part: a 0.4 and a 0.6 nozzle version, three
// sizes of a stand. Picking one moves the sliders; saving names what they show now.
export default function VariantPicker({ variants, current, dirty, onPick, onSave, onDelete }: VariantPickerProps) {
  const [naming, setNaming] = useState(false)
  const [name, setName] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<string | null>(null)
  const trimmed = name.trim()
  const replacing = variants.some((v) => v.name === trimmed)

  const start = () => {
    setName(current?.name ?? "")
    setError(null)
    setNaming(true)
  }
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!trimmed || saving) return
    setSaving(true)
    setError(null)
    try {
      await onSave(trimmed)
      setNaming(false)
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "That variant did not save.")
    } finally {
      setSaving(false)
    }
  }

  if (naming) {
    return (
      <form className="flex flex-col gap-1.5 pb-3" onSubmit={(e) => void submit(e)}>
        <Heading htmlFor="variant-name">Save these values as</Heading>
        <div className="flex flex-col gap-1.5 px-4">
        <div className="flex items-center gap-1.5">
          <input
            id="variant-name"
            autoFocus
            value={name}
            maxLength={40}
            placeholder="0.6 nozzle, Large, PETG"
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setNaming(false)
            }}
            className="h-[30px] min-w-0 flex-1 rounded-[3px] border border-accent bg-transparent px-2.5 text-[13px] text-ink outline-none placeholder:text-faint"
          />
          <button
            type="submit"
            disabled={!trimmed || saving}
            className="mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40"
          >
            {saving ? "Saving" : replacing ? "Replace" : "Save"}
          </button>
          <button
            type="button"
            onClick={() => setNaming(false)}
            className="mono-label h-[30px] shrink-0 px-1.5 text-ink-soft hover:text-ink"
          >
            Cancel
          </button>
        </div>
        <p className={clsx("text-xs leading-4", error ? "text-fail" : "text-muted")}>
          {error ??
            (replacing
              ? `${trimmed} gets these values in place of the ones it has.`
              : "Pick it here later. The part's defaults stay as they are.")}
        </p>
        </div>
      </form>
    )
  }

  const shown = current?.name ?? (dirty ? "Not saved" : "Defaults")
  const items: MenuItem[] = [
    { label: "Defaults", checked: !current && !dirty, onSelect: () => onPick(null) },
    ...variants.map((v) => ({
      label: v.name,
      checked: current?.name === v.name,
      title: v.dropped.length ? `Saved with ${v.dropped.join(", ")}, which this part no longer has` : undefined,
      onSelect: () => onPick(v),
    })),
    ...(current
      ? [{ label: `Delete ${current.name}`, tone: "danger" as const, separated: true, onSelect: () => setDeleting(current.name) }]
      : []),
  ]
  return (
    <div className="flex flex-col pb-3">
      {deleting ? (
        <ConfirmDialog
          title={`Delete ${deleting}?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            onDelete(deleting)
            setDeleting(null)
          }}
        >
          Its saved values are gone for good. The part and its other variants stay as they are.
        </ConfirmDialog>
      ) : null}
      <Heading>Variant</Heading>
      <div className="flex items-center gap-1.5 px-4">
      {variants.length > 0 ? (
        <Menu
          label="Pick a variant"
          items={items}
          align="left"
          className="min-w-0 flex-1"
          menuClassName="min-w-[200px]"
          triggerClassName={clsx(CONTROL, "w-full gap-2 px-2.5")}
          trigger={(open) => (
            <>
              <span className={clsx("min-w-0 flex-1 truncate text-left text-[13px] font-medium", current ? "text-ink" : "text-ink-soft")}>
                {shown}
              </span>
              <Icon name={open ? "chevron-up" : "chevron-down"} className="shrink-0 text-muted" />
            </>
          )}
        />
      ) : (
        <span className="min-w-0 flex-1 text-xs leading-4 text-muted">
          Save these values under a name to come back to them.
        </span>
      )}
      <button type="button" onClick={start} className={clsx(CONTROL, "mono-label shrink-0 px-2.5 text-ink-soft hover:border-accent hover:text-ink")}>
        Save as new
      </button>
      </div>
    </div>
  )
}

// The panel's section rule, as a label when it names a field.
function Heading({ children, htmlFor }: { children: string; htmlFor?: string }) {
  return (
    <div className="chrome flex items-center gap-2 px-4 pt-[11px] pb-2">
      <label htmlFor={htmlFor} className="mono-caption text-faint [letter-spacing:0.12em]">
        {children}
      </label>
      <span className="h-px flex-1 bg-line-soft" />
    </div>
  )
}
