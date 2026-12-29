import { useEffect, useRef, type ReactNode } from "react"
import Button from "./Button"
import HoldToConfirm from "./motion/HoldToConfirm"
import { useModal } from "./motion/useModal"

// The one confirmation in the app, for anything that cannot be undone. Native
// <dialog> gives us the top layer, Escape and focus containment for free.
// Mount it to open it; Cancel takes focus first so a stray Enter deletes
// nothing.

export default function ConfirmDialog({
  title,
  children,
  confirmLabel = "Delete",
  hold = false,
  onConfirm,
  onCancel,
}: {
  title: string
  children: ReactNode
  confirmLabel?: string
  /** Press and hold to confirm, for a delete with no undo behind it. */
  hold?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  const ref = useModal()
  const cancelRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    cancelRef.current?.focus()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby="confirm-title"
      onCancel={(e) => {
        e.preventDefault()
        onCancel()
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel()
      }}
      // The header can hold this dialog, and a press here must not drag the window as the header does.
      data-tauri-drag-region="false"
      className="modal panel m-auto w-[320px] max-w-[calc(100vw-32px)] p-0 text-ink backdrop:bg-scrim/30"
    >
      <div className="flex flex-col gap-1.5 px-4 pt-4 pb-3.5">
        <h2 id="confirm-title" className="font-display text-[16px] leading-5 font-bold tracking-[-0.02em] text-ink">
          {title}
        </h2>
        <p className="text-xs leading-4 text-muted">{children}</p>
      </div>
      <div className="flex justify-end gap-1.5 border-t border-line-soft px-4 py-3">
        <Button ref={cancelRef} variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        {hold ? (
          // The label says to hold, because a click does nothing and a person has no other way to know.
          <HoldToConfirm label={`Hold to ${confirmLabel.toLowerCase()}`} confirmLabel="Done" holdMs={1200} onConfirm={onConfirm} />
        ) : (
          <Button variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        )}
      </div>
    </dialog>
  )
}
