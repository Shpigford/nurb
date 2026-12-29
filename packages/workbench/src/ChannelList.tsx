import { sizeIn, useSizeSaid } from "@nurb/ui"
import type { ChannelRow } from "./api"

const MOUNT: Record<ChannelRow["mount"], string> = {
  adhesive: "Sticks on with double-sided tape.",
  screws: "Screws on with #6 (3.5 mm) wood screws.",
  opengrid: "Hangs on Multiconnect heads in an openGrid board.",
  multiboard: "Hangs on Multiconnect heads in a Multiboard wall.",
}

/** The inside of the channel. */
export function channelSize(rows: ChannelRow[], unit?: "in"): string {
  const row = rows[0]
  return row ? `${sizeIn(row.width, unit, 3).replace(/ \w+$/, "")} × ${sizeIn(row.height, unit, 3)}` : ""
}

// How many cables fit inside the channel, how it mounts, and how the lid comes off.
export default function ChannelList({ channels }: { channels: ChannelRow[] }) {
  const said = useSizeSaid()
  return (
    <div className="flex flex-col">
      {channels.map((channel, i) => (
        <div key={i} className="flex flex-col">
          <p className="pb-1 text-[12px] leading-4 text-muted">
            Cables that fit, laid in by hand
          </p>
          <ul className="flex flex-col">
            {channel.fits.map((fit) => (
              <li key={fit.diameter} className="flex items-center gap-2 py-1">
                <span className="flex-1 text-[13px] leading-[18px] text-ink-soft">{said(fit.diameter)} across</span>
                <span className="w-10 shrink-0 text-right font-mono text-[11px] leading-[18px] text-ink">
                  {fit.count === 0 ? "None" : fit.count}
                </span>
              </li>
            ))}
          </ul>
          <p className="pt-1.5 text-[12px] leading-4 text-muted">
            {MOUNT[channel.mount]} The lid snaps on with {channel.catches} catches and pulls off to add a cable.
          </p>
        </div>
      ))}
    </div>
  )
}
