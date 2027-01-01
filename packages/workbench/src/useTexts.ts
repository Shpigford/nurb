import { useEffect, useMemo, useRef, useState } from "react"
import type { Exposed } from "./api"
import type { Writer, Writing } from "./PartTexts"
import { keepText, textsAsked, type SystemPart } from "./systemPublishing"

const AT_ONCE = 3
const SOON = 350

/** The texts of a system's parts while they are on the screen: what stands in each box, kept as it is typed, and the ones nurb writes. */
export function useTexts(projectId: string, parts: SystemPart[], everybody: Record<string, string> | undefined, writer: Writer | undefined, /** The list is in front of them, so what comes in is seen. */ open: boolean, onUnseen: (part: string) => void, onTrouble: (says: string) => void) {
  const [typed, setTyped] = useState<Record<string, string>>({})
  const [exposed, setExposed] = useState<Record<string, Exposed[]>>({})
  const [writing, setWriting] = useState<Writing | null>(null)
  const [wrote, setWrote] = useState(false)
  const [failed, setFailed] = useState<{ parts: string[]; why: string | null } | null>(null)
  const text = (part: SystemPart) => typed[part.id] ?? part.about ?? everybody?.[part.id] ?? ""
  const shown = useRef(open)
  shown.current = open
  useEffect(() => () => { shown.current = false }, [])
  const now = useRef(text)
  now.current = text

  const waits = useRef(new Map<string, { timer: number; text: string }>())
  const saving = useRef<Promise<unknown>>(Promise.resolve())
  const save = (part: string, text: string, drafted = false) => {
    const one = keepText(projectId, part, text, drafted).then((found) => setExposed((all) => ({ ...all, [part]: found })))
    saving.current = Promise.all([saving.current.catch(() => {}), one])
    saving.current.catch((e) => onTrouble(e instanceof Error ? e.message : String(e)))
    return one
  }
  const flush = () => {
    for (const [part, { timer, text }] of waits.current) {
      clearTimeout(timer)
      void save(part, text).catch(() => {})
    }
    waits.current.clear()
    return saving.current
  }
  const last = useRef(flush)
  last.current = flush
  useEffect(() => () => void last.current(), [])
  const change = (part: string, text: string) => {
    setTyped((all) => ({ ...all, [part]: text }))
    clearTimeout(waits.current.get(part)?.timer)
    waits.current.set(part, { text, timer: window.setTimeout(() => { waits.current.delete(part); void save(part, text).catch(() => {}) }, SOON) })
  }

  /** Fills the boxes as the texts come. One that somebody typed in meanwhile stays as they left it. */
  const write = async (wanted: SystemPart[]) => {
    if (!writer || writing) return
    setFailed(null)
    setWriting({ done: 0, of: wanted.length })
    const missing = new Set(wanted.map((part) => part.id))
    let why: string | null = null
    try {
      const portions = await textsAsked(projectId, [...missing])
      const next = async (): Promise<void> => {
        const portion = portions.shift()
        if (!portion) return
        try {
          const said = await writer.write(portion.input)
          for (const [key, id] of Object.entries(portion.parts)) {
            const part = wanted.find((one) => one.id === id)
            if (!said[key] || !part) continue
            missing.delete(id)
            if (now.current(part).trim()) continue
            setTyped((all) => ({ ...all, [id]: said[key] }))
            const seen = shown.current
            await save(id, said[key], !seen)
            if (!seen) onUnseen(id)
            setWrote(true)
          }
        } catch (e) {
          why = e instanceof Error ? e.message : String(e)
        }
        setWriting({ done: wanted.length - missing.size, of: wanted.length })
        return next()
      }
      await Promise.all(Array.from({ length: AT_ONCE }, next))
    } catch (e) {
      why = e instanceof Error ? e.message : String(e)
    }
    setWriting(null)
    if (missing.size) setFailed({ parts: [...missing], why })
  }

  const changed = useMemo(() => parts.filter((part) => everybody?.[part.id] !== undefined && text(part).trim() !== everybody[part.id].trim()).map((part) => part.id), [parts, typed, everybody])
  return { text, found: (part: SystemPart) => exposed[part.id] ?? part.exposed ?? [], changed, change, flush, write, writing, wrote, failed }
}
