/** Whether this part of the stage is shown and nothing covers it, so its keys are its to take. */
export function stageOnTop(tools: HTMLElement | null): boolean {
  if (!tools || tools.closest("[hidden]")) return false
  // jsdom has no layout, so a missing hit test counts as uncovered.
  if (!document.elementFromPoint) return true
  // A row that lets clicks through to the stage is mostly empty, and a hit test skips it,
  // so ask about the controls in it instead.
  const probes = getComputedStyle(tools).pointerEvents === "none" ? Array.from(tools.children) : [tools]
  return probes.some((probe) => {
    const box = probe.getBoundingClientRect()
    if (!box.width || !box.height) return false
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
    return !hit || tools.contains(hit)
  })
}
