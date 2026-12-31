import { useState } from "react";
import { Button } from "@nurb/ui";
import { gridWords, madeWords, many, type MadePart, type PublicSystem, type Question } from "./joining";
import { otherPicture } from "./others";

/** A drawing from nurb.app, clear where nothing is drawn. */
export function Drawing({ of, name, alt = "", className }: { of: string; name: string | null; alt?: string; className: string }) {
  const [gone, setGone] = useState(false);
  return name && !gone ? <img src={otherPicture(of, name)} alt={alt} draggable={false} onError={() => setGone(true)} className={className} /> : null;
}

export type Answers = { onYes: () => void; onNo: () => void; busy: boolean; error: string | null };

/** nurb's question in the chat, under the message that waits for it. */
export default function JoinQuestion({ question, onYes, onNo, busy, error }: Answers & { question: Question }) {
  if (question.kind === "made") {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-chat text-ink-soft select-text">{madeWords(question)}</p>
        {error ? <p role="alert" className="text-[13px] leading-[18px] text-fail">{error}</p> : null}
      </div>
    );
  }
  const { system } = question;
  const words = gridWords(question);
  return (
    <div className="flex flex-col gap-4">
      <p className="text-chat text-ink-soft select-text">{words.asks}</p>
      <section aria-label={system.title} className="flex flex-col overflow-hidden rounded-[6px] border border-panel-edge bg-ground">
        {system.picture ? <span className="grid h-[158px] place-items-center bg-stage"><Drawing of={system.id} name={system.picture} className="max-h-[130px] max-w-[82%] object-contain" /></span> : null}
        <div className="flex flex-col gap-0.5 px-3.5 py-3">
          <h3 className="text-[14px] leading-5 font-semibold text-ink">{system.title}</h3>
          <p className="text-[13px] leading-[19px] text-pretty text-ink-soft">By {system.by.shown}. {many(system.parts, "part")}{system.people > 1 ? ` by ${system.people.toLocaleString("en-US")} people` : ""}.</p>
        </div>
        <div className="flex flex-col gap-2 px-3.5 pb-3.5">
          <div className="flex flex-wrap gap-2">
            <Button variant="ink" size="md" disabled={busy} onClick={onYes}>{busy ? "One moment…" : words.yes}</Button>
            <Button size="md" disabled={busy} onClick={onNo}>{words.no}</Button>
          </div>
          {error ? <p role="alert" className="text-[13px] leading-[18px] text-fail">{error}</p> : null}
        </div>
      </section>
    </div>
  );
}

/** The same question on the stage: all of the system they may have, or the parts others made already. */
export function JoinStage({ question, onOpen, onNo, busy }: { question: Question; onOpen: (part: MadePart) => void; onNo: () => void; busy: boolean }) {
  return question.kind === "grid" ? <Whole system={question.system} /> : (
    <div className="absolute inset-0 overflow-y-auto overscroll-contain">
      <section aria-label="Somebody made one already" className="mx-auto flex min-h-full max-w-[760px] flex-col justify-center gap-[22px] px-6 py-8">
        <div className="flex flex-col gap-1">
          <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] text-balance text-ink">Somebody made one already</h2>
          <p className="text-[15px] leading-[22px] text-ink-soft">Print {question.parts.length === 1 ? "this one" : "one of these"}, or go on and get your own.</p>
        </div>
        <ul className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(200px,224px))]">
          {question.parts.map((part) => (
            <li key={part.id} className="flex min-w-0 flex-col overflow-hidden rounded-[8px] border border-panel-edge bg-ground">
              <span className="grid h-[146px] place-items-center border-b border-line-soft"><Drawing of={part.id} name={part.picture} className="max-h-[110px] max-w-[180px] object-contain" /></span>
              <span className="flex flex-1 flex-col gap-px px-3.5 pt-3">
                <span className="text-[15px] leading-[21px] font-semibold text-pretty wrap-anywhere text-ink">{part.title}</span>
                {part.by.shown ? <span className="truncate text-[13px] leading-[18px] text-muted">By {part.by.shown}</span> : null}
                {part.say ? <span className="truncate text-[13px] leading-[18px] text-muted">{part.say}</span> : null}
              </span>
              <span className="px-3.5 pt-3 pb-3.5"><Button size="md" onClick={() => onOpen(part)}>Open this one</Button></span>
            </li>
          ))}
        </ul>
        <Button variant="accent" size="md" className="self-start" disabled={busy} onClick={onNo}>Make my own</Button>
      </section>
    </div>
  );
}

function Whole({ system }: { system: PublicSystem }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <Drawing of={system.id} name={system.picture} alt={`Everything in ${system.title} together`} className="max-h-full w-[min(640px,100%)] object-contain" />
    </div>
  );
}
