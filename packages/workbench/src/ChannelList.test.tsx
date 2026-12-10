import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import type { ChannelRow } from "./api"
import ChannelList, { channelSize } from "./ChannelList"

const piece: ChannelRow = {
  width: 22,
  height: 15,
  mount: "adhesive",
  catches: 4,
  fits: [
    { diameter: 4, count: 10 },
    { diameter: 6, count: 4 },
    { diameter: 8, count: 0 },
  ],
}

describe("ChannelList", () => {
  it("says how many cables of each size fit, how it mounts, and how the lid comes off", () => {
    render(<ChannelList channels={[piece]} />)
    expect(screen.getByText("4 mm across")).toBeTruthy()
    expect(screen.getByText("10")).toBeTruthy()
    expect(screen.getByText("None")).toBeTruthy()
    expect(screen.getByText(/double-sided tape/)).toBeTruthy()
    expect(screen.getByText(/snaps on with 4 catches/)).toBeTruthy()
  })

  it("names the inside in the header", () => {
    expect(channelSize([piece])).toBe("22 × 15 MM")
  })
})
