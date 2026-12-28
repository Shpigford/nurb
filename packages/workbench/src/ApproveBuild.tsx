import { useState } from "react"
import { Button } from "@nurb/ui"
import { approveProject } from "./api"
import { Card } from "./FitTest"

/** What somebody else's code can reach while nurb builds it. Only a Mac has walls around it, and an engine that says
 * nothing has none. */
export const reach = (walled?: boolean) => (walled ? "nurb keeps it away from your files and the internet." : "It can do whatever you can, with the same access to your files.")

// A shared link or an imported folder carries code someone else wrote, so the first build waits for a yes.
export const approvalCaption = (walled?: boolean) => `Someone else made it. Building it runs their code on your computer. ${reach(walled)} Build it only if you trust where it came from.`

/** The card, or with `bare` only its button, for a stage whose caption already says why. */
export default function ApproveBuild({
  projectId,
  what,
  onApproved,
  walled,
  bare = false,
  inCard = false,
}: {
  projectId: string
  what: string
  onApproved?: () => void
  /** The project's own `walled`. */
  walled?: boolean
  bare?: boolean
  /** At the top of the card beside a part that is there already, like what is wrong with one. */
  inCard?: boolean
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const approve = async () => {
    setBusy(true)
    setError(null)
    try {
      await approveProject(projectId)
      onApproved?.()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "That did not go through. Try again.")
      setBusy(false)
    }
  }
  const button = (
    <Button size={bare ? "md" : "sm"} variant={inCard ? undefined : "accent"} disabled={busy} onClick={() => void approve()}>
      {busy ? "Building…" : "Trust and build"}
    </Button>
  )
  const failed = error ? <p className="text-caption max-w-sm text-center text-fail">{error}</p> : null
  if (bare)
    return (
      <>
        {button}
        {failed}
      </>
    )
  if (inCard)
    return (
      <section aria-label="Made by someone else" className="chrome flex flex-col items-start gap-2 border-b border-line px-3.5 py-3 text-[13px] leading-[18px]">
        <p className="font-semibold text-ink">Made by someone else</p>
        <p className="text-ink-soft">Building it again runs their code on your computer. {reach(walled)} Build it only if you trust where it came from.</p>
        {button}
        {failed}
      </section>
    )
  return (
    <div className="w-full max-w-[440px]">
      <Card icon="warning" heading="Made by someone else">
        <p className="text-xs leading-4 text-muted">
          Building {what} runs code someone else wrote on your computer. {reach(walled)} Build it only if you trust where it came from.
        </p>
        <div className="mt-1 flex">{button}</div>
        {failed}
      </Card>
    </div>
  )
}
