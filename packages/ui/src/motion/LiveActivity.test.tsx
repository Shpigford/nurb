import { describe, it, expect, afterEach, vi } from "vitest"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import LiveActivity, { type Activity } from "./LiveActivity"

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const working: Activity = { id: "a1", title: "Building shelf", detail: "notch/shelf", tone: "working" }

describe("LiveActivity", () => {
  it("wears the running work and announces that it started", () => {
    render(<LiveActivity activity={working} onDismiss={() => {}} />)
    expect(screen.getByText("Building shelf")).toBeTruthy()
    expect(screen.getByText("notch/shelf")).toBeTruthy()
    expect(screen.getByRole("status").textContent).toBe("Building shelf started.")
    // Running work has nothing to dismiss yet.
    expect(screen.queryByRole("button", { name: "Dismiss activity" })).toBeNull()
  })

  it("offers the close once the work has resolved", () => {
    let gone = 0
    const { rerender } = render(<LiveActivity activity={working} onDismiss={() => (gone += 1)} />)
    rerender(<LiveActivity activity={{ ...working, tone: "done" }} onDismiss={() => (gone += 1)} />)
    expect(screen.getByRole("status").textContent).toBe("Building shelf finished.")
    fireEvent.click(screen.getByRole("button", { name: "Dismiss activity" }))
    expect(gone).toBe(1)
  })

  it("shows a failure's whole message and reads it out", () => {
    const message = "the label '1 x Chore board name strip' is wider than its picture; shorten it"
    render(<LiveActivity activity={{ ...working, title: "Drawing assembly instructions", detail: message, tone: "fail" }} />)
    expect(screen.getByText(message).className).not.toContain("truncate")
    expect(screen.getByRole("status").textContent).toBe(`Drawing assembly instructions failed. ${message}`)
  })

  it("is gone, not hidden, on a null activity", () => {
    render(<LiveActivity activity={null} />)
    expect(screen.queryByText("Building shelf")).toBeNull()
    expect(screen.getByRole("region", { name: "Activity" })).toBeTruthy()
  })

  // A hidden WKWebView can leave an exit animation unfinished for good, so the pod
  // must not wait on one to leave.
  it("leaves on a timer once the activity ends", () => {
    vi.useFakeTimers()
    const done: Activity = { ...working, tone: "done" }
    const { rerender } = render(<LiveActivity activity={done} onDismiss={() => {}} />)
    rerender(<LiveActivity activity={null} onDismiss={() => {}} />)
    expect(screen.getByText("Building shelf")).toBeTruthy()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.queryByText("Building shelf")).toBeNull()
  })
})
