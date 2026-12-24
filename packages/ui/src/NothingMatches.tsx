import { useEffect, useState } from "react"
import Button from "./Button"

const PAUSE_MS = 300
const LINE_KEY = "nurb.odd-drawer"
const LONG = 40

const today = () => new Date().toLocaleDateString("en-CA")

/** Has the line not been said yet today? Without storage it stays unsaid, because a line heard on every search wears out. */
function unsaidToday() {
  try {
    return localStorage.getItem(LINE_KEY) !== today()
  } catch {
    return false
  }
}

/** A search that finds nothing: what it looked for, and the way to have it made. It waits for a pause in the typing, so it never flickers under a word that is half there. */
export default function NothingMatches({ query, onAsk }: { query: string; /** Takes the word to the chat. */ onAsk: (word: string) => void }) {
  const [word, setWord] = useState<string | null>(null)
  const [line] = useState(unsaidToday)
  const shown = word !== null
  useEffect(() => {
    const timer = setTimeout(() => setWord(query.trim()), PAUSE_MS)
    return () => clearTimeout(timer)
  }, [query])
  useEffect(() => {
    if (!shown || !line) return
    try {
      localStorage.setItem(LINE_KEY, today())
    } catch {
      // It was said, and nothing remembers.
    }
  }, [shown, line])
  const letters = [...(word ?? "")]
  const said = letters.length > LONG ? `${letters.slice(0, LONG).join("").trimEnd()}…` : word
  return (
    <div className="flex flex-col items-center gap-5 pt-[146px] pb-4 text-center">
      {shown ? <Drawer /> : null}
      <div className="flex max-w-full flex-col items-center gap-1">
        <p role="status" className="max-w-full text-[15px] leading-[22px] font-semibold wrap-anywhere text-ink">{shown ? `Nothing here matches “${said}”.` : null}</p>
        {shown && line ? <p aria-hidden className="text-[14px] leading-5 text-ink-soft">Not in the odd drawer either.</p> : null}
      </div>
      {shown ? (
        <Button size="md" className="max-w-full px-3.5!" onClick={() => onAsk(word)}>
          <span className="min-w-0 truncate">Ask for “{said}” in the chat</span>
        </Button>
      ) : null}
    </div>
  )
}

const DARK = "#2B3748"
const STEEL = "#CBD3DE"
const FLOOR = "#8E6D3C"
const KEY = "M109.9 60.4 129.9 69.9M127.7 68.9 122.9 71.1M122.3 66.3 118.5 68.1"

/** One screw lying in the drawer: its shaft, its head and the slot in it. */
function Screw({ shaft, head: [cx, cy], slot, color = STEEL }: { shaft: string; head: [number, number]; slot?: string; color?: string }) {
  return (
    <>
      <path d={shaft} stroke={DARK} strokeWidth="4.8" />
      <path d={shaft} stroke={color} strokeWidth="2.6" />
      <ellipse cx={cx} cy={cy} rx="4.3" ry="2" fill={color} stroke={DARK} />
      {slot ? <path d={slot} stroke={DARK} strokeWidth="0.9" /> : null}
    </>
  )
}

/** Wood and steel look the same in the dark, as the drawn tools do. Only the shadow changes. */
function Drawer() {
  return (
    <svg aria-hidden width="212" height="114" viewBox="-26 0 212 114" fill="none" strokeLinecap="round" strokeLinejoin="round" className="relative -left-4 shrink-0">
      <polygon points="12.8,53.8 108.3,102.2 82.8,111.3 -25.4,59.8" className="fill-[#2B4A7821] in-data-[theme=dark]:fill-[#00000061]" />
      <g stroke="#7D623B" strokeWidth="1.1">
        <polygon points="86,21.7 177,65 111.5,96.1 20.5,52.9" fill={FLOOR} />
        <polygon points="86,21.7 177,65 177,50.7 86,7.4" fill="#B28B4E" />
        <polygon points="86,21.7 20.5,52.9 20.5,38.6 86,7.4" fill="#C99C58" />
        <polygon points="86,3.8 184.6,50.7 180.8,52.5 82.2,5.6" fill="#E9CA94" />
        <polygon points="86,3.8 89.8,5.6 16.6,40.4 12.8,38.6" fill="#E9CA94" />
      </g>
      <Screw shaft="M87.9 30.3 101.7 41.3" head={[87.9, 28.7]} slot="M90 28.1 85.8 29.3" />
      <Screw shaft="M89.2 44.8 68.7 43.4" head={[89.2, 43.2]} slot="M88.8 44.4 89.5 42" color="#D9B25A" />
      <path d="M117.8 44.5 144.9 57.4 135.3 61.9" stroke={DARK} strokeWidth="4.8" />
      <path d="M117.8 44.5 144.9 57.4 135.3 61.9" stroke="#5C6B80" strokeWidth="2.6" />
      <ellipse cx="101.3" cy="50.5" rx="8.5" ry="4.1" fill={STEEL} stroke={DARK} />
      <ellipse cx="101.3" cy="50.5" rx="4" ry="1.9" fill={FLOOR} stroke={DARK} />
      <polygon points="66,46.5 58.6,47.4 53.2,44.8 55.1,41.3 62.5,40.4 67.9,42.9" fill="#8293AA" stroke={DARK} />
      <ellipse cx="60.5" cy="43.9" rx="3.6" ry="1.7" fill={FLOOR} stroke={DARK} />
      <path d={KEY} stroke="#6E5216" strokeWidth="4.2" />
      <path d={KEY} stroke="#E0B04A" strokeWidth="2" />
      <ellipse cx="106.7" cy="58.9" rx="8.1" ry="3.9" fill="#E0B04A" stroke="#6E5216" />
      <ellipse cx="106.7" cy="58.9" rx="3.1" ry="1.5" fill={FLOOR} stroke="#6E5216" />
      <Screw shaft="M156 66.3 137 71.9" head={[156, 64.7]} />
      <ellipse cx="68.2" cy="54.8" rx="6.8" ry="3.2" fill="#FF7050" stroke="#A32409" />
      <Screw shaft="M82.2 60.2 101.3 67.4" head={[82.2, 58.6]} slot="M83.7 57.7 80.7 59.6" />
      <g stroke="#7D623B" strokeWidth="1.1">
        <polygon points="16.6,36.8 115.3,83.7 111.5,85.5 12.8,38.6" fill="#E9CA94" />
        <polygon points="180.8,48.9 184.6,50.7 115.3,83.7 111.5,81.9" fill="#E9CA94" />
        <polygon points="12.8,56.8 111.5,103.7 111.5,85.5 12.8,38.6" fill="#D5AC6C" />
        <polygon points="184.6,68.9 111.5,103.7 111.5,85.5 184.6,50.7" fill="#B28B4E" />
      </g>
      <g stroke="#A32409" strokeWidth="1.1">
        <polygon points="49.4,61.2 73.3,72.5 67.5,75.2 43.7,63.9" fill="#FF7050" />
        <polygon points="43.7,71.8 67.5,83.1 67.5,75.2 43.7,63.9" fill="#F0421F" />
        <polygon points="73.3,80.4 67.5,83.1 67.5,75.2 73.3,72.5" fill="#C42D12" />
      </g>
    </svg>
  )
}
