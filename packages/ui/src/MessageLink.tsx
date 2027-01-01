import { createContext, useContext, type ReactNode } from "react"

/** Takes somebody to a message of this chat by its number, or undefined when the chat has none with it. */
export const MessageLinks = createContext<(number: number) => (() => void) | undefined>(() => undefined)

/** Words that name a message, like "message 4". A number this chat doesn't have stays plain text. */
export function MessageLink({ number, children }: { number: number; children?: ReactNode }) {
  const go = useContext(MessageLinks)(number)
  if (!go) return <>{children}</>
  return (
    <button
      type="button"
      title={`Show message ${number}`}
      onClick={go}
      className="rounded-[3px] underline decoration-1 underline-offset-[3px] hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
    >
      {children}
    </button>
  )
}

type Node = { type: string; value?: string; url?: string; children?: Node[] }

const HREF = "#message-"
export const messageOf = (href?: string) => (href?.startsWith(HREF) ? Number(href.slice(HREF.length)) : undefined)

/** Makes "message 4" in a reply a link to it. */
export function remarkMessages() {
  const walk = (node: Node) => {
    if (!node.children || node.type === "link") return
    node.children = node.children.flatMap((child) => {
      if (child.type !== "text") {
        walk(child)
        return [child]
      }
      return (child.value ?? "").split(/(\bmessages? \d+\b)/i).filter(Boolean).map((value): Node => {
        const number = /^messages? (\d+)$/i.exec(value)?.[1]
        return number ? { type: "link", url: HREF + number, children: [{ type: "text", value }] } : { type: "text", value }
      })
    })
  }
  return walk
}
