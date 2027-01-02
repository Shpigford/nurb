import clsx from "clsx"
import { useContext, useRef, useState, type ReactNode, type Ref } from "react"
import { Button, EmptyProject, Icon, StageBuilding, StageColumn, ViewerIsland, type HardwareItem, HardwareList, formatBbox, sizeIn, useUnit, type Params } from "@nurb/ui"
import { absolute, type MadeRow, type Making, type Part } from "./api"
import { spokenName } from "./cards"
import { isConnected, ListOffer, OnHandContext, TheirParts } from "./onHand"
import { shopping } from "./shopping"

const heading = "text-label font-semibold text-ink"
const section = "flex flex-col gap-2.5 border-b border-line-soft px-4 py-3.5 last:border-b-0"

/** "3/4 in plywood, 17.9 mm thick": what the pieces under it are made from. */
export const stock = ({ material = "", thick }: MadeRow, unit?: "in") =>
  // "18 mm plywood" has said it.
  !thick || new RegExp(`(^|[^\\d.])${thick} ?mm\\b`).test(material) ? material : `${material}, ${sizeIn(thick, unit, 3)} thick`

function Rows({ rows, count }: { rows: MadeRow[]; count: number }) {
  const unit = useUnit()
  return (
    <ul className="flex flex-col gap-1.5">
      {rows.map((row) => (
        <li key={row.name} className="flex items-baseline gap-3">
          <span className="text-label min-w-0 flex-1 truncate font-normal text-ink-soft" title={row.name}>
            {row.name}{row.size && row.count * count > 1 ? <span className="text-ink"> ×{row.count * count}</span> : null}
          </span>
          <span className={clsx("text-label shrink-0 tabular-nums", row.have ? "font-normal text-muted" : "text-ink")}>{row.have ? "You have this" : row.size ? `${formatBbox(row.size, unit)} ${unit ?? "mm"}` : row.count ? `×${row.count * count}` : null}</span>
        </li>
      ))}
    </ul>
  )
}

/** What is not printed and not from a shop: what to cut, what to order and what nobody has said how to make. */
export function MadeSections({ making, count = 1, ways = ["sheet", "cnc", "laser", "cutter", "leather", "ordered", "loose"] }: { making: Making; count?: number; ways?: MadeRow["how"][] }) {
  const unit = useUnit()
  return (
    <>
      {ways.map((how) => {
        const rows = making.rows.filter((row) => row.how === how)
        if (!rows.length) return null
        const one = rows.length === 1 && rows[0].count * count === 1
        const title = { sheet: "Cut", cnc: "Cut on your CNC", laser: "Laser-cut", cutter: "Cut on your machine", leather: "Cut from leather", ordered: "Order", bought: "Buy", loose: "" }[how]
        return (
          <section key={how} aria-label={title || "Other pieces"} className={section}>
            <h2 className={heading}>{how === "cutter" || how === "cnc" || how === "leather" ? title : title ? `${title} ${one ? "this" : "these"}` : "Other pieces"}</h2>
            {how === "loose" ? <p className="text-xs leading-4 text-muted">nurb doesn’t know yet how these are made. Ask in the chat.</p> : null}
            {[...new Set(rows.map((row) => stock(row, unit)))].map((from) => (
              <div key={from} className="flex flex-col gap-1.5">
                {from ? <p className="text-[13px] leading-[18px] text-muted first-letter:uppercase">{from}</p> : null}
                <Rows rows={rows.filter((row) => stock(row, unit) === from)} count={count} />
              </div>
            ))}
          </section>
        )
      })}
    </>
  )
}

/** Make, for a thing with nothing to print, cut or order: the design itself, beside what to buy. */
export default function MakeView({ ref, part, making, values, building, floorGrid, hardware, savedHardware, onManageHardware, about, notices, onExport, onDesign }: {
  ref?: Ref<HTMLDivElement>
  part: Part
  making: Making
  values: Params
  building: boolean
  floorGrid?: boolean
  hardware: HardwareItem[]
  savedHardware: HardwareItem[] | null
  onManageHardware?: () => void
  about?: ReactNode
  notices?: ReactNode
  /** Saves the design as a STEP file, which cutting services and other CAD programs read. */
  onExport: () => Promise<void>
  onDesign: () => void
}) {
  const free = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLElement>(null)
  const covers = useRef([panel])
  const [saving, setSaving] = useState(false)
  const failed = part.build?.status === "error"
  const glb = part.build?.glb_url
  const toBuy = making.rows.some((row) => row.how === "bought")
  const connected = isConnected(useContext(OnHandContext)?.list)
  const all = shopping([part], savedHardware)
  const onlyBought = making.rows.every((row) => row.how === "bought")
  const step = () => {
    setSaving(true)
    // The caller says why when it fails; the button only has to come back.
    onExport().catch(() => {}).finally(() => setSaving(false))
  }
  return (
    <>
      <StageColumn className="max-md:min-w-64">
        <div
          ref={(el) => {
            free.current = el
            if (typeof ref === "function") ref(el)
            else if (ref) ref.current = el
          }}
          data-testid="make-stage"
          className="relative flex min-h-0 min-w-0 flex-1 flex-col"
        >
          {glb ? (
            <div className="fixed inset-0 z-0">
              <ViewerIsland key={JSON.stringify(values) + part.id} free={free} covers={covers.current} glbUrl={absolute(glb)} floorGrid={floorGrid} openFloor viewCube className={building ? "opacity-45 transition-opacity duration-300" : "transition-opacity duration-300"} />
            </div>
          ) : (
            <EmptyProject title="The last change did not build" caption="It appears here once the design builds." />
          )}
          <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center gap-2 *:pointer-events-auto">
            {notices}
            <StageBuilding open={building} />
          </div>
        </div>
      </StageColumn>
      <aside ref={panel} aria-label="Make" className="panel z-10 flex max-h-full w-[288px] shrink-0 flex-col self-start overflow-hidden">
        <div className="min-h-0 overflow-y-auto">
          {failed ? (
            <p role="alert" className="flex items-start gap-2 border-b border-line-soft bg-fail-wash px-4 py-3 text-[13px] leading-[18px] text-ink">
              <Icon name="warning" className="mt-[3px] shrink-0 text-fail" />
              The last change did not build. This list is for the design before it.
            </p>
          ) : null}
          {connected && all.length ? <TheirParts of={`${part.id} make`} rows={all} looking={making.looking} /> : null}
          <MadeSections making={making} ways={connected ? ["loose"] : ["bought", "loose"]} />
          {making.check ? <p className="border-b border-line-soft px-4 py-3 text-[13px] leading-[18px] text-ink last:border-b-0">{making.check}</p> : null}
          {hardware.length && !connected ? (
            <div className="border-b border-line-soft pt-3.5 pb-2.5 last:border-b-0">
              <h2 className={`${heading} px-4 pb-1.5`}>{toBuy ? "Hardware" : "You’ll also need"}</h2>
              <HardwareList plain items={hardware} saved={savedHardware} onManage={onManageHardware} />
            </div>
          ) : null}
          <ListOffer rows={all} className="pt-3" />
          {about}
        </div>
        {failed || !onlyBought ? (
          <div className="flex shrink-0 flex-col border-t border-line-soft p-3">
            {failed ? (
              <Button variant="accent" size="md" onClick={onDesign}>Fix it in Design</Button>
            ) : (
              <Button
                size="md"
                icon="download"
                title={`${spokenName(part)} as a 3D model, for a cutting service or another CAD program`}
                disabled={saving || building}
                onClick={step}
              >
                {saving ? "Saving…" : "Download STEP"}
              </Button>
            )}
          </div>
        ) : null}
      </aside>
    </>
  )
}
