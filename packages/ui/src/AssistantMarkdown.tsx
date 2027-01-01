import { useMemo } from "react"
import Markdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import clsx from "clsx"
import { ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS } from "./assistantMarkdownPolicy"
import { MessageLink, messageOf, remarkMessages } from "./MessageLink"

// Assistant replies are GitHub-flavored markdown (the intake model bolds its
// questions and numbers them, and size comparisons come as tables). react-markdown escapes raw HTML by default, so model output
// cannot inject markup; skipHtml drops it entirely instead of showing tags.
// `streaming` draws the caret after the last rendered node (see .md-streaming
// in tokens.css); a sibling span would land below the paragraph or list that
// markdown closes.
// Built once: a components map rebuilt on every render makes react-markdown
// replace its nodes, which detaches text a test or a screen reader is holding.
const COMPONENTS: Components = {
  p: ({ node: _node, ...props }) => <p className="text-pretty [&:not(:first-child)]:mt-2" {...props} />,
  ol: ({ node: _node, ...props }) => (
    <ol className="mt-2 list-decimal space-y-2 pl-7 marker:font-mono marker:text-[11px] marker:text-accent-ink" {...props} />
  ),
  ul: ({ node: _node, ...props }) => <ul className="mt-2 list-disc space-y-2 pl-7 marker:text-faint" {...props} />,
  strong: ({ node: _node, ...props }) => <strong className="font-semibold text-ink" {...props} />,
  // A fenced block is a <pre> around a <code>; the pre resets the pill so the
  // block reads as one surface. The className merge keeps react-markdown's
  // language-* class, which it sets on fenced code only.
  pre: ({ node: _node, ...props }) => (
    <pre className="mt-2 overflow-x-auto rounded-[6px] bg-raised px-2.5 py-2 font-mono text-[11.5px] leading-[17px] text-ink-soft [&_code]:rounded-none [&_code]:bg-transparent [&_code]:px-0 [&_code]:text-[inherit]" {...props} />
  ),
  code: ({ node: _node, className, ...props }) => (
    <code className={clsx("rounded-[3px] bg-raised px-1 font-mono text-[0.85em] text-ink", className)} {...props} />
  ),
  // Replies compare sizes in tables. The wrapper scrolls a wide one sideways
  // instead of letting it push the chat column wider.
  table: ({ node: _node, ...props }) => (
    <div className="mt-2 overflow-x-auto">
      <table className="w-full border-collapse text-left text-[12.5px] leading-[18px]" {...props} />
    </div>
  ),
  th: ({ node: _node, ...props }) => (
    <th className="border-b border-line px-2 py-1.5 align-bottom font-semibold text-ink first:pl-0" {...props} />
  ),
  td: ({ node: _node, ...props }) => (
    <td className="border-b border-line px-2 py-1.5 align-top first:pl-0" {...props} />
  ),
  a: ({ node: _node, ...props }) => {
    const number = messageOf(props.href)
    if (number) return <MessageLink number={number}>{props.children}</MessageLink>
    return <a className="underline decoration-1 underline-offset-[3px] hover:text-accent-ink" target="_blank" rel="noreferrer" {...props} />
  },
}

const REMARK_PLUGINS = [remarkGfm, remarkMessages]

export default function AssistantMarkdown({ content, streaming = false }: { content: string; streaming?: boolean }) {
  // A long chat renders again with every word that streams in, and reading the markdown of all of it is most of that.
  const read = useMemo(
    () => (
      <Markdown
        skipHtml
        remarkPlugins={REMARK_PLUGINS}
        disallowedElements={ASSISTANT_MARKDOWN_DISALLOWED_ELEMENTS}
        components={COMPONENTS}
      >
        {content}
      </Markdown>
    ),
    [content]
  )
  return <div className={clsx(streaming && "md-streaming")}>{read}</div>
}
