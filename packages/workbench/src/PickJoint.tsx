import { useEffect, useState } from "react"
import { Button, useIsDark } from "@nurb/ui"
import { absolute, pickJoint, type JointChoice, type JointWay } from "./api"

/** How long until the last picture is there, as somebody would say it. */
export function untilThere(seconds: number, many: number): string {
  const when = seconds >= 100 ? `in about ${Math.round(seconds / 60)} minutes` : seconds >= 45 ? "in about a minute" : "in a moment"
  return many > 1 ? `${many === 2 ? "The other two" : "All three"} pictures are here ${when}.` : `The last picture is here ${when}.`
}

/**
 * The ways the pieces of a new system could hold each other, on the stage until one is picked. nurb says their names first,
 * and each picture comes when its pieces are built and really go together. `working` is false once nobody draws any more.
 */
export default function PickJoint({ projectId, choice, working, onSay }: { projectId: string; choice: JointChoice; working: boolean; onSay?: (text: string) => void }) {
  const dark = useIsDark()
  const [picking, setPicking] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [left, setLeft] = useState(choice.left_s)
  useEffect(() => {
    const until = Date.now() + choice.left_s * 1000
    const say = () => setLeft(Math.round((until - Date.now()) / 1000))
    say()
    const clock = setInterval(say, 5000)
    return () => clearInterval(clock)
  }, [choice])
  const pick = async (way: JointWay) => {
    setPicking(way.name)
    setError(null)
    try {
      await pickJoint(projectId, way.name)
      onSay?.(way.name)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setPicking(null)
    }
  }
  if (choice.picked) {
    return (
      <div className="absolute inset-0 flex items-center justify-center p-6">
        <img src={absolute(dark ? `${choice.picked}&theme=dark` : choice.picked)} alt="The way they hold together" draggable={false} className="max-h-full w-[min(640px,100%)] object-contain" />
      </div>
    )
  }
  const ways = working ? choice.ways : choice.ways.filter((way) => way.picture)
  const missing = ways.filter((way) => !way.picture).length
  if (!ways.length) return null
  return (
    <div className="@container-[size] absolute inset-0 overflow-y-auto overscroll-contain">
      <section aria-label={choice.question} className="mx-auto flex min-h-full max-w-[1180px] flex-col justify-center px-6 pt-4 pb-[12cqh] [@container(max-width:640px)]:justify-start [@container(max-width:640px)]:px-4 [@container(max-width:640px)]:pb-6">
        <h2 className="text-[28px] leading-9 font-semibold tracking-[-0.02em] text-balance text-ink [@container(max-width:640px)]:text-[20px] [@container(max-width:640px)]:leading-7">{choice.question}</h2>
        <p role="status" className="mt-1 min-h-5 text-[14px] leading-5 text-on-stage-muted">{error ? <span className="text-fail">{error}</span> : missing ? untilThere(left, missing) : null}</p>
        <ul className="mt-4 grid gap-3 [grid-template-columns:repeat(auto-fit,minmax(min(230px,100%),1fr))]">
          {ways.map((way) => (
            <li key={way.name} className="panel flex max-w-[420px] min-w-0 flex-col overflow-hidden">
              <div className="flex aspect-[105/82] items-center justify-center border-b border-panel-edge">
                {way.picture ? (
                  <img
                    src={absolute(dark ? `${way.picture}&theme=dark` : way.picture)}
                    alt={way.name}
                    draggable={false}
                    className="size-full object-contain transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none"
                  />
                ) : (
                  <span className="text-[13px] leading-[18px] text-muted">Drawing it</span>
                )}
              </div>
              <div className="flex flex-1 flex-col items-start px-4 pt-4 pb-4">
                <h3 className="text-[16px] leading-6 font-semibold text-ink">{way.name}</h3>
                <p className="mt-1 mb-5 flex-1 text-[14px] leading-5 text-pretty text-muted">{way.says}</p>
                {way.picture ? (
                  <Button variant="ink" size="md" disabled={picking !== null} onClick={() => void pick(way)}>Use this one</Button>
                ) : (
                  <span aria-hidden className="h-9" />
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
