import { useState } from "react"
import { Button } from "@nurb/ui"
import { approveProject } from "./api"
import { Card } from "./FitTest"

// A shared link or an imported folder carries code someone else wrote, and on a computer
// with no sandbox around the build, building it runs that code with the person's own
// access. So the first build waits for a yes.
export default function ApproveBuild({ projectId, what, onApproved }: { projectId: string; what: string; onApproved?: () => void }) {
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
  return (
    <div className="w-full max-w-[440px]">
      <Card icon="warning" heading="Made by someone else">
        <p className="text-xs leading-4 text-muted">
          Building {what} runs code someone else wrote on your computer, with the same access to your files that you have. Build it only if you trust where it came from.
        </p>
        <div className="mt-1 flex">
          <Button size="sm" variant="accent" disabled={busy} onClick={() => void approve()}>
            {busy ? "Building…" : "Trust and build"}
          </Button>
        </div>
        {error ? <p className="mono-caption text-fail">{error}</p> : null}
      </Card>
    </div>
  )
}
