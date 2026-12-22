import type { Verdict } from "@nurb/ui"
import type { PartBuild } from "./api"

export type { Verdict }

// Warnings are left out on purpose: they are the agent's to act on, and a part that
// shows one every time teaches people to stop reading the color that matters.
export function verdictOf(build: PartBuild | null | undefined): Verdict {
  if (!build || build.checking) return "none"
  if (build.status === "error") return "fail"
  const findings = build.findings ?? []
  if (!build.passed || findings.some((f) => f.severity === "fail")) return "fail"
  return "pass"
}

export function verdictCaption(verdict: Verdict, build: PartBuild | null | undefined): string {
  if (verdict === "none") return build?.checking ? "Checking for problems" : "Not built yet"
  if (build && build.status === "error") return "Build failed"
  if (verdict === "pass") return "Ready to print"
  return "Needs a fix before printing"
}

export function verdictDot(verdict: Verdict): string {
  if (verdict === "fail") return "bg-fail"
  if (verdict === "pass") return "bg-pass"
  return "bg-line"
}
