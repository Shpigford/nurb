import { useEffect, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import type { Finished, Part } from "@nurb/workbench/api";
import AskOnce from "@nurb/workbench/AskOnce";
import { sayHowItWent } from "./others";
import { goesOnPage, justPrinted, printedLately } from "@nurb/workbench/mine";

/** After somebody made it for real, once for a project: would they publish it, or tell whoever designed it how it went? */
export default function AfterMade({ part, title, after, finished, busy, say, ownName, free, onPreview }: {
  part: Part;
  title: string;
  after: "steps" | "print";
  finished: Finished;
  /** Something is being worked on, and then nobody is asked. */
  busy: boolean;
  say: (said: { asked?: true; never?: true }) => void;
  /** The person's own name on nurb.app, to tell their own project from somebody else's. */
  ownName: string | null;
  /** Nothing of it is on nurb.app, as far as the site says. False while nobody knows. */
  free: boolean;
  onPreview: () => void;
}) {
  const from = part.origin;
  // One that came by a link was never published, so there is no page to write on, and it isn't theirs to publish.
  const [page, setPage] = useState<string | null>(null);
  const theirs = from?.version != null ? from : null;
  useEffect(() => {
    setPage(null);
    if (!theirs || finished.asked) return;
    let live = true;
    invoke<{ address: string }>("people_now", { kind: "where", about: { id: theirs.id } }).then(({ address }) => { if (live) setPage(address); }, () => {});
    return () => { live = false; };
  }, [theirs?.id]);
  const tell = page && !(ownName && page.includes(`/@${ownName}/`)) ? page : null;
  const due = !finished.asked && (after === "steps" ? Boolean(finished.steps) : printedLately(finished.printed)) && (from ? tell !== null : free);

  // Once asked, it stays until somebody answers or leaves, and leaving is an answer too.
  const [answered, setAnswered] = useState(false);
  const shown = useRef(false);
  if (due && !busy) shown.current = true;
  const tells = useRef(say);
  tells.current = say;
  useEffect(() => () => { if (shown.current) tells.current({ asked: true }); }, []);
  const answer = (never = false) => {
    shown.current = false;
    setAnswered(true);
    say(never ? { never: true } : { asked: true });
  };
  const asks = !due || busy || answered ? null : from ? (
    <AskOnce
      title={`Tell ${(from.name ?? "").split(" ")[0] || "them"} how it went?`}
      yes={`Tell ${(from.name ?? "").split(" ")[0] || "them"}`}
      accent
      onYes={() => { answer(); void sayHowItWent(theirs!.id).catch(() => void openUrl(`${tell}/made`).catch(() => {})); }}
      onNo={() => answer()}
      onNever={() => answer(true)}
    >
      {from.name ? `${from.name} designed this. ` : ""}Your words go on its public page and help the next person. A photo is nice, not needed.
    </AskOnce>
  ) : (
    <AskOnce title="Publish it?" yes="See how its page would look" onYes={() => { answer(); onPreview(); }} onNo={() => answer()} onNever={() => answer(true)}>
      {after === "steps" ? `Others could build your ${title} too. ` : ""}It gets a page with your name{goesOnPage(part, after)}. You see all of it before anybody else does.
    </AskOnce>
  );
  if (after === "steps" || !asks) return asks;
  return (
    <div className="flex flex-col gap-3 border-b border-line-soft p-3">
      <div className="px-1 pt-1">
        <h2 className="text-[16px] leading-[22px] font-semibold text-pretty text-ink">Your {title} is printed.</h2>
        {justPrinted(finished.printed) ? <p className="text-[13px] leading-[18px] text-pretty text-ink-soft">Let the plate cool down before you take it off.</p> : null}
      </div>
      {asks}
    </div>
  );
}
