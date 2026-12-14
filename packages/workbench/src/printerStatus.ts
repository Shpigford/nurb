import { useEffect, useState } from "react"
import { fetchPrinters, type PrinterProfile, type PrinterStatus } from "./api"
import { subscribe } from "./live"

const labels = {
  printing: "Printing", paused: "Paused", failed: "Failed", finished: "Finished",
  idle: "Idle", not_reachable: "Not reachable",
}

export function progressText(status: PrinterStatus) {
  const { state, percent, minutes_left } = status
  const parts: string[] = [labels[state]]
  if (state === "printing" || state === "paused") {
    if (percent != null) parts.push(`${percent}%`)
    if (minutes_left != null) parts.push(`${minutes_left} min left`)
  }
  return parts.join(" · ")
}

export function usePrinters() {
  const [canDiscover, setCanDiscover] = useState(false)
  const [printers, setPrinters] = useState<PrinterProfile[]>([])
  useEffect(() => {
    let version = 0
    const offline = () => {
      version++
      pending = null
      setPrinters((rows) => rows.map((p) => p.status ? {
        ...p, status: { state: "not_reachable", percent: null, minutes_left: null, layer: null, file_name: null, error: null },
      } : p))
    }
    const load = () => {
      const request = ++version
      const updates = new Map<string, PrinterStatus | null>()
      pending = updates
      fetchPrinters().then((data) => {
        if (request !== version) return
        pending = null
        setCanDiscover(data.printer_discovery === true)
        setPrinters((data.machines ?? []).map((p) => p.id && updates.has(p.id) ? { ...p, status: updates.get(p.id) } : p))
      }).catch(() => {
        if (request === version) offline()
      })
    }
    let pending: Map<string, PrinterStatus | null> | null = null
    const off = subscribe((event) => {
      if (event.kind === "workshop" && "status" in event) {
        pending?.set(event.id, event.status ?? null)
        setPrinters((rows) => rows.map((p) => p.id === event.id ? { ...p, status: event.status } : p))
      } else if (event.kind === "workshop" || !event.id) load()
    }, offline)
    load()
    return () => { version++; off() }
  }, [])
  return { printers, canDiscover }
}
