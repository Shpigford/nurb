import { afterEach, describe, expect, it, vi } from "vitest"
import { startTheme } from "./theme"

afterEach(() => {
  vi.restoreAllMocks()
  delete document.documentElement.dataset.scrollbars
})

describe("startTheme", () => {
  it.each([
    ["Win32", "nurb"],
    ["MacIntel", undefined],
    ["Linux x86_64", undefined],
  ])("on %s the app's own scrollbars are %s", (platform, expected) => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue(platform)
    startTheme()
    expect(document.documentElement.dataset.scrollbars).toBe(expected)
  })
})
