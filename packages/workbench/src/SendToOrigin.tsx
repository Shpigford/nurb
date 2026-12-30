import clsx from "clsx"
import { useEffect, useState, type ReactNode } from "react"
import { Button, useModal, type Params } from "@nurb/ui"
import { exportCnc, fetchSticks, saveOnStick, type CncPlan, type Part, type Stick } from "./api"
import { Warning, heading, soft, type MakeProps } from "./MakeParts"

// The page of somebody's own files, as Shaper's help center links it. It takes no file from outside, so nurb only opens it.
const MY_FILES = "https://hub.shapertools.com/cloud"

interface Props extends Pick<MakeProps, "save" | "onOpenLink"> {
  part: Part
  values: Params
  files: NonNullable<CncPlan["files"]>
}

export function SendToOrigin({ off, ...props }: Props & { off: boolean }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="accent" size="md" disabled={off} onClick={() => setOpen(true)}>Send to Shaper Origin</Button>
      {open ? <Ways {...props} close={() => setOpen(false)} /> : null}
    </>
  )
}

/** The sticks that are plugged in, looked for again while somebody goes and gets one. */
function useSticks() {
  const [sticks, setSticks] = useState<Stick[] | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    let wait: ReturnType<typeof setTimeout>
    const look = () => fetchSticks(controller.signal).then(setSticks, () => {}).finally(() => { if (!controller.signal.aborted) wait = setTimeout(look, 1500) })
    void look()
    return () => {
      controller.abort()
      clearTimeout(wait)
    }
  }, [])
  return sticks
}

const Way = ({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) => (
  <section aria-label={title} className="flex items-start gap-4 border-t border-line-soft py-4 first:border-t-0">
    <div className="min-w-0 flex-1">
      <h3 className={heading}>{title}</h3>
      <div className={clsx(soft, "flex flex-col gap-1.5 pt-0.5 text-pretty wrap-anywhere")}>{children}</div>
    </div>
    {action}
  </section>
)

/** The two ways Shaper has for files from another program: a USB stick, and the person's own account. */
function Ways({ part, values, files, save, onOpenLink, close }: Props & { close: () => void }) {
  const dialog = useModal()
  const sticks = useSticks()
  const [busy, setBusy] = useState<"stick" | "account" | null>(null)
  const [done, setDone] = useState<{ way: "stick" | "account"; said: string } | null>(null)
  const [wrong, setWrong] = useState<{ way: "stick" | "account"; said: string } | null>(null)
  const good = sticks?.filter((one) => one.fat && !one.read_only) ?? []
  const all = files.length === 1 ? "the file" : `all ${files.length} files`

  const run = async (way: "stick" | "account", work: () => Promise<string>) => {
    setBusy(way)
    setWrong(null)
    setDone(null)
    try {
      setDone({ way, said: await work() })
    } catch (failure) {
      setWrong({ way, said: failure instanceof Error ? failure.message : "The files were not saved." })
    } finally {
      setBusy(null)
    }
  }
  const onStick = (stick: Stick) => run("stick", async () => {
    const { stick: name } = await saveOnStick(part.id, values, stick.path)
    return `Saved on ${name}. Eject it and plug it into Origin. There, tap Design, Import, USB.`
  })
  const inAccount = () => run("account", async () => {
    // All of them first, so nobody uploads some of a design that changed meanwhile.
    const written = []
    for (const { number } of files) written.push(await exportCnc(part.id, values, number))
    let where: string | void = undefined
    for (const { blob, filename } of written) where = await save(filename, blob)
    if (onOpenLink) onOpenLink(MY_FILES)
    else window.open(MY_FILES, "_blank", "noopener")
    const folder = where?.replace(/[\\/][^\\/]*$/, "")
    return `Saved ${folder ? `in ${folder}` : "in your downloads"}. On Shaper’s page, sign in and upload ${written.length > 1 ? "them" : "it"} to My Files. On Origin, tap Design, Import, My Files.`
  })
  const said = (way: "stick" | "account") => (
    <>
      {done?.way === way ? <p role="status" className="text-ink">{done.said}</p> : null}
      {wrong?.way === way ? <Warning>{wrong.said}</Warning> : null}
    </>
  )

  return (
    <dialog ref={dialog} aria-label="Send to Shaper Origin" onCancel={(e) => { e.preventDefault(); if (!busy) close() }}
      className="modal panel m-auto max-h-[calc(100vh-48px)] w-[480px] max-w-[94vw] flex-col overflow-hidden p-0 text-ink backdrop:bg-scrim/50 open:flex">
      <header className="mx-5 flex h-[53px] shrink-0 items-center gap-3 border-b border-line-soft">
        <h2 className="min-w-0 flex-1 truncate text-[17px] leading-6 font-semibold">Send to Shaper Origin</h2>
        <Button disabled={!!busy} onClick={close}>Close</Button>
      </header>
      <div className="min-h-0 overflow-y-auto px-5">
        <Way title="USB stick" action={good.length === 1 ? <Button variant={done?.way === "stick" ? undefined : "accent"} className="h-8! px-4!" disabled={!!busy} onClick={() => void onStick(good[0])}>{busy === "stick" ? "Saving…" : done?.way === "stick" ? "Save again" : `Save ${all}`}</Button> : undefined}>
          {done?.way === "stick" ? null : good.length === 1 ? <p>{good[0].name} is plugged in.</p>
            : good.length ? <p>Which one?</p>
              : sticks?.length ? sticks.map((one) => <Warning key={one.path}>{one.fat ? `${one.name} is locked, so nothing can be saved on it.` : `${one.name} is formatted as exFAT, and Origin reads only FAT32. Use another stick, or format this one, which erases it.`}</Warning>)
                : <p>Plug one in, formatted as FAT32.</p>}
          {good.length > 1 ? (
            <div className="flex flex-wrap gap-2 pt-1">
              {good.map((one) => <Button key={one.path} className="h-8! px-3!" disabled={!!busy} onClick={() => void onStick(one)}>{one.name}</Button>)}
            </div>
          ) : null}
          {said("stick")}
        </Way>
        <Way title="Shaper account" action={<Button className="h-8! px-4!" disabled={!!busy} onClick={() => void inAccount()}>{busy === "account" ? "Saving…" : "Save and open"}</Button>}>
          {done?.way === "account" ? null : <p>Saves {all} on this computer and opens My Files on Shaper’s site, where you upload {files.length > 1 ? "them" : "it"}.</p>}
          {said("account")}
        </Way>
      </div>
    </dialog>
  )
}
