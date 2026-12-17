import { expect, it } from "vitest"
import { photoDescription } from "./photoDescription"

it("describes only the matching attachment and leaves older messages alone", () => {
  const reading = { index: 1, opening: "left", reader: "claude-v1", sha256: "a".repeat(64) } as const
  expect(photoDescription("clip.jpg", 0, undefined)).toBe("clip.jpg")
  expect(photoDescription("clip.jpg", 0, [reading])).toBe("clip.jpg")
  expect(photoDescription("clip.jpg", 1, [reading])).toContain("appears to face left")
  expect(photoDescription("clip.jpg", 1, [{ ...reading, opening: "unclear" }])).toContain("hard to see")
})
