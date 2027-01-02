import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import type { Finished, Part } from "@nurb/workbench/api";
import AskOnce from "@nurb/workbench/AskOnce";
import { sayHowItWent } from "./others";
import { goesOnPage, justPrinted, midSentence, printedLately, savedBefore } from "@nurb/workbench/mine";
import { possessive } from "@nurb/workbench/systemPublishing";
import { readMade } from "./useMine";

/** After somebody made it for real, once for a project: would they publish it, or tell whoever designed it how it went? A day after
 *  they saved a file to make it from, nurb doesn't know that they did, and asks that first. */
export default function AfterMade({ part, title, after, finished, busy, say, ownName, free, onPreview }: {
  part: Part;
  title: string;
  after: "steps" | "print" | "saved";
  finished: Finished;
  /** Something is being worked on, and then nobody is asked. */
  busy: boolean;
  say: (said: { asked?: true; never?: true }) => void;
  /** The person's own name on nurb.app, to tell their own project from somebody else's. */
  ownName: string | null;
  /** Nothing of it is on nurb.app, as far as the site says. False while nobody knows. */
  free: boolean;
  /** With true they have said that they built it. */
  onPreview: (built?: true) => void;
}) {
  const from = part.origin;
  // One that came by a link was never published, so there is no page to write on, and it isn't theirs to publish.
  const [page, setPage] = useState<string | null>(null);
  const theirs = from?.version != null ? from : null;
  // For a saved file that is the moment the design was opened, so nobody is asked in the middle of their work.
  const [later] = useState(() => savedBefore(finished.saved));
  const made = after === "steps" ? Boolean(finished.steps) : after === "print" ? printedLately(finished.printed) : later;
  useEffect(() => {
    setPage(null);
    if (!theirs || finished.asked || !made) return;
    let live = true;
    // Whoever has told already isn't asked, and neither is anybody while the site can't say.
    const told = ownName ? readMade().then((builds) => builds.some((one) => one.project.id === theirs.id)) : Promise.resolve(false);
    Promise.all([invoke<{ address: string }>("people_now", { kind: "where", about: { id: theirs.id } }), told]).then(([{ address }, told]) => { if (live && !told) setPage(address); }, () => {});
    return () => { live = false; };
  }, [theirs?.id, made, ownName]);
  const tell = page && !(ownName && page.includes(`/@${ownName}/`)) ? page : null;
  const may = from ? tell !== null : free;
  const due = !finished.asked && made && may && !busy;

  // It counts as asked as soon as it is there, so closing nurb doesn't bring it back. It stays until somebody answers or leaves.
  const [shown, setShown] = useState<boolean | null>(null);
  useEffect(() => {
    if (!due || shown !== null) return;
    setShown(true);
    say({ asked: true });
  }, [due, shown]);
  const answer = (never = false) => {
    setShown(false);
    if (never) say({ never: true });
  };
  const maker = (from?.name ?? "").split(" ")[0];
  const tellThem = () => { answer(); void sayHowItWent(theirs!.id).catch(() => void openUrl(`${tell}/made`).catch(() => {})); };
  const asks = !shown || !may || busy ? null : after === "saved" ? (
    <AskOnce
      card
      title={`Did you make ${from ? (maker ? possessive(maker) : "this") : "your"} ${midSentence(title)}?`}
      yes={from ? `Yes, tell ${maker || "them"}` : "Yes, publish it…"}
      no="No"
      onYes={from ? tellThem : () => { answer(); onPreview(true); }}
      onNo={() => answer()}
      onNever={() => answer(true)}
    >
      {from ? "Your words go on its public page and help the next person. A photo is nice, not needed." : "Others could make one too. It gets a page with your name. You see all of it before anybody else does."}
    </AskOnce>
  ) : from ? (
    <AskOnce
      title={`Tell ${maker || "them"} how it went?`}
      yes={`Tell ${maker || "them"}`}
      accent
      onYes={tellThem}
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
  if (after !== "print" || !asks) return asks;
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
