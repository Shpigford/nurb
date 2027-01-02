import { useEffect, useRef, useState, type RefObject } from "react"
import { isDark, type MenuItem, type PictureWish, type TakePicture } from "@nurb/ui"
import { activity } from "./activity"

/** How long the button says what came of it, in ms. */
const SAID = 2000

interface Given {
  take: RefObject<TakePicture | null>
  /** What the design is called, which names the file. */
  title: string
  apart: boolean
  keep: (filename: string, blob: Blob) => Promise<string | void>
  /** The desktop's clipboard. A browser uses the page's. */
  copy?: (picture: Blob) => Promise<void>
}

/** `take` is asked for the picture inside the press, because Safari gives the clipboard to nothing that comes later. */
const inBrowser = (picture: Promise<Blob>) => navigator.clipboard.write([new ClipboardItem({ "image/png": picture })])

/** Saving and copying what stands on the stage as a picture. */
export function usePicture({ take, title, apart, keep, copy }: Given): { onSave: () => void; items: MenuItem[]; busy: boolean; said: string | null } {
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState<string | null>(null)
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const page = (): PictureWish["ground"] => (isDark() ? "dark" : "light")
  const run = async (saving: boolean, work: () => Promise<string | void>) => {
    if (busy || !take.current) return
    const id = `picture-${Date.now()}`
    const what = saving ? `Saving a picture of ${title}` : `Copying a picture of ${title}`
    clearTimeout(timer.current)
    setSaid(null)
    setBusy(true)
    try {
      const where = await work()
      activity({ id, title: what, detail: !saving ? "Copied" : where ? `Saved to ${where}` : "Saved", tone: "done" })
      setSaid(saving ? "Saved" : "Copied")
    } catch (failure) {
      console.error("no picture:", failure)
      activity({ id, title: what, detail: failure instanceof Error && /[.!]$/.test(failure.message) ? failure.message : saving ? "The picture could not be saved." : "The picture could not be copied. Save it instead.", tone: "fail" })
      setSaid(saving ? "Not saved" : "Not copied")
    }
    setBusy(false)
    timer.current = window.setTimeout(() => setSaid(null), SAID)
  }
  const save = (wish: PictureWish) => () =>
    void run(true, async () => keep(`${title.replace(/[\\/:*?"<>|]+/g, " ").trim() || "Picture"}${apart ? ", pulled apart" : ""}.${wish.as}`, await take.current!(wish)))
  return {
    busy,
    said,
    onSave: () => save({ ground: page(), as: "png" })(),
    items: [
      {
        label: "Copy picture",
        onSelect: () => void run(false, async () => {
          const picture = take.current!({ ground: page(), as: "png" })
          await (copy ? copy(await picture) : inBrowser(picture))
        }),
      },
      { label: "Save on a light background", separated: true, onSelect: save({ ground: "light", as: "png" }) },
      { label: "Save on a dark background", onSelect: save({ ground: "dark", as: "png" }) },
      { label: "Save without a background", onSelect: save({ ground: "none", as: "png" }) },
      { label: "Save as a line drawing (SVG)", separated: true, onSelect: () => save({ ground: page(), as: "svg" })() },
    ],
  }
}
