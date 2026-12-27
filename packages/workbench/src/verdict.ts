import type { Verdict } from "@nurb/ui"
import type { PartBuild } from "./api"

export type { Verdict }

// Warnings are left out on purpose: they are the agent's to act on, and a part that
// shows one every time teaches people to stop reading the color that matters.
export function verdictOf(build: PartBuild | null | undefined): Verdict {
  if (!build || build.checking) return "none"
  if (build.status === "error") return "fail"
  // A wrong wire is said on the design, and it keeps nobody from printing or cutting the pieces.
  const findings = (build.findings ?? []).filter((f) => f.label !== "wiring")
  if (!build.passed || findings.some((f) => f.severity === "fail")) return "fail"
  return "pass"
}

export function verdictDot(verdict: Verdict): string {
  if (verdict === "fail") return "bg-fail"
  if (verdict === "pass") return "bg-pass"
  return "bg-line"
}
