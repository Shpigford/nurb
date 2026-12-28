import { Button } from "@nurb/ui"
import type { Circuit } from "./api"
import type { Desk } from "./board"
import { goesOnline, onlineWords } from "./wifi"

/** The card's own row for a board that has somebody's Wi-Fi on it: how it is with the internet, and what they can do about it. */
export default function WifiRow({ desk, circuit }: { desk: Desk; circuit: Circuit }) {
  const { board, wifi } = desk
  const words = onlineWords(board, circuit)
  if (!words || board.state === "working") return null
  const busy = wifi.at !== null || desk.putting
  const alone = board.state === "running"
  return (
    <section aria-label="Wi-Fi" className="flex flex-col gap-2.5 border-t border-line px-4 pt-3 pb-3.5">
      <div className="flex flex-col gap-0.5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-label text-ink">Wi-Fi</h2>
          {/* What it said before its program stopped is no news of now. */}
          {alone && !words.again && board.online !== "no_answer" ? <span className="text-label text-ink">{words.big}</span> : null}
        </div>
        {alone && (words.again || board.online === "no_answer") ? <p className="text-label text-pretty text-ink">{words.big}</p> : null}
        {alone && words.small ? <p className="text-[13px] leading-[18px] text-pretty text-muted">{words.small}</p> : null}
        {wifi.why ? <p role="alert" className="text-[13px] leading-[18px] text-pretty text-fail">{wifi.why}</p> : null}
      </div>
      {wifi.door ? (
        <div className="flex flex-col items-start gap-2">
          {alone && words.again && goesOnline(board) ? <Button variant="ink" size="md" className="w-full" disabled={busy} onClick={() => wifi.show("wifi")}>Connect it again</Button> : null}
          {alone && board.online === "yes" && wifi.messages ? <Button size="md" className="w-full" disabled={busy} onClick={() => wifi.show("wifi_online")}>Send a test message</Button> : null}
          <button type="button" disabled={busy} onClick={() => wifi.show("wifi_off")} className="rounded-[3px] text-[13px] leading-[18px] text-muted underline decoration-line underline-offset-2 hover:text-ink focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50">Take my Wi-Fi off it</button>
        </div>
      ) : null}
    </section>
  )
}
