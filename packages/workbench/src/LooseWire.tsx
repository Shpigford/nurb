import { Button, EmptyProject, useIsDark } from "@nurb/ui"
import { useEffect, useState, type ReactNode } from "react"
import { absolute, fetchLooseWires, type LooseWires, type Part } from "./api"
import { MotorButton, SilentButton, useMotor } from "./TryMotor"
import WiringPicture from "./WiringPicture"

/**
 * "This wire may be loose": where it is, and how a good one and a loose one look. A panel for the stage, with the
 * caller's own buttons at its foot. `wires` are the numbers of the design's wires, several for a motor's two leads.
 */
export default function LooseWire({ part, projectId, wires, closed = true, children, onWires, onClose, onHums, onSilent }: {
  part: Part
  projectId: string
  wires: number[]
  /** Whether the case is shut, so that it has to be opened first. */
  closed?: boolean
  /** A foot of the caller's own. Without one it has Close, and for a motor the button that tries it again. */
  children?: ReactNode
  onClose?: () => void
  /** The motor runs again. */
  onHums?: () => void
  /** It was tried here, and it still doesn't. */
  onSilent?: () => void
  /** Every wire of the design once it is known, for a `WireList` beside the panel. */
  onWires?: (wires: LooseWires["wires"]) => void
}) {
  const dark = useIsDark()
  const [found, setFound] = useState<LooseWires | null>(null)
  const [failed, setFailed] = useState(false)
  const [again, setAgain] = useState(0)
  const which = wires.join(",")
  useEffect(() => {
    const controller = new AbortController()
    setFailed(false)
    fetchLooseWires(part.id, which.split(",").map(Number), closed, controller.signal).then(
      (now) => {
        setFound(now)
        onWires?.(now.wires)
      },
      () => !controller.signal.aborted && setFailed(true)
    )
    return () => controller.abort()
    // A caller's new function is no reason to ask again.
  }, [part.id, part.build?.id, which, closed, again])
  const motor = found?.motor
  const trying = useMotor(projectId, motor)
  const asked = trying?.phase === "asked"
  return (
    <section aria-label="A loose wire" className="panel z-10 flex min-h-0 flex-1 flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1 flex-col p-6 max-[1100px]:p-4">
        {found ? (
          <>
            <p role="status" className="text-[20px] leading-[26px] font-semibold text-pretty text-ink">{found.title}</p>
            <p className="mt-1.5 text-[13px] leading-[18px] text-pretty text-ink-soft">{found.more}</p>
          </>
        ) : null}
        {failed ? (
          <div role="alert" className="flex flex-1 flex-col items-center justify-center gap-4">
            <EmptyProject title="The picture did not load" caption="nurb could not draw the wires of this design." />
            <Button size="md" onClick={() => setAgain((n) => n + 1)}>Try again</Button>
          </div>
        ) : (
          <div className="relative -mx-6 mt-4 -mb-6 min-h-[260px] flex-1 max-[1100px]:-mx-4 max-[1100px]:-mb-4">
            {found ? <WiringPicture src={`${absolute(found.url)}?theme=${dark ? "dark" : "light"}`} alt={`${found.title} ${found.says} ${found.more}`} failed={failed} onError={() => setFailed(true)} /> : null}
          </div>
        )}
      </div>
      <footer className="flex h-14 shrink-0 items-center justify-between border-t border-line-soft px-3">
        {children ?? (
          <>
            {asked ? <SilentButton trying={trying} onSilent={() => onSilent?.()} /> : <Button size="md" className="min-w-20" onClick={onClose}>Close</Button>}
            <span role="status" className="text-label font-normal text-muted">{asked ? trying.line[0] : trying && motor && trying.line !== motor.states.ready ? trying.line[1] : "Looking for the fault"}</span>
            {trying && motor ? <MotorButton trying={trying} motor={motor} onHums={() => (onHums ?? onClose)?.()} /> : <Button variant="ink" size="md" onClick={onClose}>It’s tight now</Button>}
          </>
        )}
      </footer>
    </section>
  )
}
