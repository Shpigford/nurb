import { useEffect, useRef, useState, type FormEvent } from "react"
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
  onDelete: (name: string) => void
}

// Named sets of slider values on one part: a 0.4 and a 0.6 nozzle version, three
// sizes of a stand. Most parts never get one, so the picker lives in the rail's title
// and only once one is saved; saving lives in the changes bar, the only time there is
// something to save.
export default function VariantPicker({ variants, current, dirty, onPick, onDelete }: VariantPickerProps) {
  const [deleting, setDeleting] = useState<string | null>(null)
  if (variants.length === 0) return null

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
    <>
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
      <Menu
        label="Pick a variant"
        items={items}
        align="right"
        className="-mr-1.5 max-w-[170px]"
        menuClassName="min-w-[200px]"
        triggerClassName="flex h-[22px] max-w-full items-center gap-1 rounded-[3px] px-1.5 transition-colors hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent"
        trigger={(open) => (
          <>
            <span className={clsx("min-w-0 truncate font-sans text-[12px] font-medium normal-case tracking-normal", current ? "text-ink" : "text-ink-soft")}>
              {shown}
            </span>
            <Icon name={open ? "chevron-up" : "chevron-down"} className="shrink-0 text-muted" />
          </>
        )}
      />
    </>
  )
}

export interface VariantNamerProps {
  variants: Variant[]
  /** Rejects with the sentence to show when the name is refused. */
  onSave: (name: string) => Promise<void>
  onDone: () => void
}

// The name field that replaces the changes bar's buttons while a variant is being saved.
export function VariantNamer({ variants, onSave, onDone }: VariantNamerProps) {
  const form = useRef<HTMLFormElement>(null)
  const [name, setName] = useState("")
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const trimmed = name.trim()
  const replacing = variants.some((v) => v.name === trimmed)

  // A longer refusal can extend below the visible part of a short rail.
  useEffect(() => {
    if (error) form.current?.scrollIntoView?.({ block: "nearest" })
  }, [error])

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!trimmed || saving) return
    setSaving(true)
    setError(null)
    try {
      await onSave(trimmed)
      onDone()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "That variant did not save.")
      setSaving(false)
    }
  }

  return (
    <form ref={form} className="flex flex-col gap-1.5" onSubmit={(e) => void submit(e)}>
      <label htmlFor="variant-name" className="mono-caption text-accent-ink [letter-spacing:0.12em]">
        Save these values as
      </label>
      <div className="flex items-center gap-1.5">
        <input
          id="variant-name"
          autoFocus
          value={name}
          maxLength={40}
          placeholder="0.6 nozzle, Large, PETG"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") onDone()
          }}
          className="h-[30px] min-w-0 flex-1 rounded-[3px] border border-accent bg-ground px-2.5 text-[13px] text-ink outline-none placeholder:text-faint"
        />
        <button
          type="submit"
          disabled={!trimmed}
          aria-disabled={saving || undefined}
          aria-busy={saving || undefined}
          className="mono-label h-[30px] shrink-0 rounded-[3px] bg-ink px-3 text-ground transition-opacity disabled:opacity-40"
        >
          {saving ? "Saving" : replacing ? "Replace" : "Save"}
        </button>
      </div>
      <div className="flex items-start gap-2">
        <p role="status" className={clsx("flex-1 text-xs leading-4", error ? "text-fail" : "text-ink-soft")}>
          {error ??
            (replacing
              ? `${trimmed} gets these values in place of the ones it has.`
              : "Pick it at the top of this panel later. The part's defaults stay as they are.")}
        </p>
        <button type="button" onClick={onDone} className="mono-label shrink-0 text-ink-soft hover:text-ink">
          Cancel
        </button>
      </div>
    </form>
  )
}
