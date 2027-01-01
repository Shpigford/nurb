import type { BoardState, Circuit } from "./api"

/** What only the app has for a board that goes online: its own window, where somebody types their Wi-Fi, and the phones it knows. */
export interface WifiDoor {
  /** The phones that nurb's app is connected on. */
  phones: number
  /** What was put to the phones, and on which of them somebody said yes or no to these very sentences. */
  things: { project: string; board: string; yes: string[]; no: string[] }[]
  /** Asks the phones whether this board's thing may send them messages. Its error is a sentence for the person. */
  ask: (projectId: string, board: string) => Promise<unknown>
  /** Opens the window, and is done once it is closed. Its error is a sentence for the person. */
  open: (kind: WifiWindow, projectId: string, board: string) => Promise<void>
  /** Opens where a phone is connected. */
  connectPhone: () => void
}
/** "wifi" puts the program on with the Wi-Fi, "wifi_online" sends a test message, "wifi_off" takes it off. */
export type WifiWindow = "wifi" | "wifi_online" | "wifi_off"

/** How far one press on "Put it on the board" has come, for a program that goes online. */
export interface Wifi {
  /** Without it this page isn't in the app. */
  door: WifiDoor | null
  /** The thing says something on a phone. */
  messages: boolean
  /** Waiting for a phone, or for the window. */
  at: "phone" | "window" | null
  /** Why the last press came to nothing. */
  why: string | null
  /** What a phone said about it. */
  said: "yes" | "no" | null
  show: (kind: WifiWindow) => void
  /** Doesn't wait for the phone any longer. */
  goOn: () => void
}

/** For a page outside the app, and for a program that stays offline. */
export const NO_WIFI: Wifi = { door: null, messages: false, at: null, why: null, said: null, show: () => {}, goOn: () => {} }

/** Whether this board's program goes online, so that a press opens the window. */
export const goesOnline = (board: BoardState | null | undefined) => !!board?.connects

export interface WifiWords {
  big: string
  small: string
  /** "wait" is a button nobody can press, and says what nurb waits for. */
  offer: { do: "put" | "phone" | "wait"; label: string }
  /** Somebody can go on without the phone's answer. */
  goOn?: boolean
}

/** What stands in the way between the press and the window, or null when nothing does. */
export function wifiWords(board: BoardState, wifi: Wifi): WifiWords | null {
  const [whole] = board.called ?? ["thing", "thing"]
  if (!wifi.door) return { big: "This goes on your Wi-Fi.", small: "Its password can only be typed in the nurb app. Open this there.", offer: { do: "wait", label: "Put it on the board" } }
  // The app's modal lies over the page, which stays as it was.
  if (wifi.at === "window") return null
  if (wifi.messages && !wifi.door.phones) return { big: "Connect your phone first.", small: `Your ${whole} sends its messages to the nurb app on your phone. The app is free.`, offer: { do: "phone", label: "Connect my phone" } }
  if (wifi.at === "phone" && wifi.said === "no") return { big: "Your phone said not now.", small: "To say yes, open nurb there, tap this computer’s name, then Messages from your things.", offer: { do: "wait", label: "Waiting for your phone…" }, goOn: true }
  if (wifi.at === "phone") return { big: "Your phone has a question for you.", small: `Open nurb on it. It asks whether your ${whole} may send you messages.`, offer: { do: "wait", label: "Waiting for your phone…" }, goOn: true }
  // The window says that itself for what nobody expected, and there is nothing here to close.
  if (wifi.why) return { big: "That didn’t work.", small: /^That didn[’']t work/.test(wifi.why) ? "Leave the cable in and try it once more." : wifi.why, offer: { do: "put", label: "Try again" } }
  return null
}

/** How it is with the internet, by the last word of nurb's own piece on the board. */
export function onlineWords(board: BoardState, circuit: Circuit): { big: string; small: string; again: boolean } | null {
  if (!board.wifi) return null
  const [, short] = board.called ?? ["thing", "thing"]
  const tells = !!circuit.programs[0]?.tells
  // Without that nobody can type anything new, so nothing says to.
  const can = goesOnline(board)
  switch (board.online) {
    case "yes": return { big: "Online", small: tells ? "It can send messages to your phone." : "", again: false }
    case "wrong_password": return { big: "The password doesn’t seem right.", small: can ? "Big and small letters count." : "", again: true }
    case "not_found": return { big: `Your ${short} can’t find your Wi-Fi.`, small: "Is your router on? Or does your Wi-Fi have another name now?", again: true }
    case "no_wifi": return { big: `Your ${short} didn’t get online.`, small: "It doesn’t say why, and keeps trying. Try it closer to your router.", again: true }
    case "no_answer": return { big: "On your Wi-Fi, but not online yet.", small: `It can’t reach ${tells ? "nurb.app" : "the internet"}, and keeps trying. Does your phone get online on the same Wi-Fi?`, again: false }
    case "refused": return { big: `nurb.app doesn’t know your ${short} any more.`, small: can ? "Connect it once more, then it can send messages again." : "It can’t send messages now.", again: true }
    default: return { big: "Not online yet", small: "It says so here as soon as it is.", again: false }
  }
}
