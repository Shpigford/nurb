import { useEffect, useRef, useState } from "react"
import type { Params } from "@nurb/ui"
import { setSheetSize, type Part } from "./api"
import { useLive } from "./live"

const message = (failure: unknown, fallback: string) => (failure instanceof Error ? failure.message : fallback)

/** A checked answer about the build, asked for again whenever the build or what the person owns changes. */
export function useChecked<T>(part: Part, values: Params, on: boolean, ask: (id: string, values: Params, signal: AbortSignal) => Promise<T>, failed: string) {
  const [found, setFound] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(true)
  const [again, setAgain] = useState(0)
  const at = JSON.stringify(values)
  const refresh = () => setAgain((n) => n + 1)
  useLive((event) => {
    if (event.kind === "tools") refresh()
  })
  useEffect(() => {
    if (!on) return
    const controller = new AbortController()
    setBusy(true)
    ask(part.id, values, controller.signal)
      .then(
        (now) => {
          if (controller.signal.aborted) return
          setFound(now)
          setError(null)
        },
        (failure) => {
          if (controller.signal.aborted) return
          // Sizes from before are not sizes to cut to.
          setFound(null)
          setError(message(failure, failed))
        }
      )
      .finally(() => !controller.signal.aborted && setBusy(false))
    return () => controller.abort()
  }, [part.id, part.build?.id, part.build?.checking, at, on, again])
  return { found, error, busy, refresh }
}

/** Keeps a size from a box on the person's list, and puts a thickness into the design too. */
export function useSizes(part: Part, values: Params, onApply: (values: Params) => Promise<void>, refresh: () => void) {
  const [saving, setSaving] = useState(false)
  const [said, setSaid] = useState<{ text: string; ask?: string; bad?: boolean } | null>(null)
  // The box goes gray while a size is saved, which takes the focus off it, and that sends it too.
  const sending = useRef(false)
  const setSize = async (sent: Parameters<typeof setSheetSize>[2]) => {
    if (sending.current) return
    sending.current = true
    setSaving(true)
    setSaid(null)
    try {
      const now = await setSheetSize(part.id, values, sent)
      if (sent.kind === "thickness") {
        if (now.param && now.value != null) await onApply({ [now.param]: now.value })
        else if (now.value == null) {
          setSaid({ text: now.broke ? "Saved. The design doesn’t go together at that thickness, so its panels are still for the old one." : "Saved. The design doesn’t have one size for this, so its panels are still for the old thickness.", ask: `My ${sent.material} measures ${sent.size}. Change the design to that thickness, with every joint.` })
        }
      }
      refresh()
    } catch (failure) {
      setSaid({ text: message(failure, "The size did not save."), bad: true })
    } finally {
      sending.current = false
      setSaving(false)
    }
  }
  return { saving, said, setSize }
}
