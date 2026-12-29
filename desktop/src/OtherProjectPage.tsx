import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Button, Icon, StageWaiting, useIsDark } from "@nurb/ui";
import { PlanSections, Rows, Section } from "@nurb/workbench/PublishedPage";
import { openUrl } from "@tauri-apps/plugin-opener";
import { link } from "@nurb/workbench/ToolFields";
import Face, { MyFace } from "./Face";
import { follow, howFar, lookAtOther, otherPicture, sayHowItWent, takeOther, whyNot, type OtherDetails, type OtherProject } from "./others";

/** Somebody else's project before it is opened: what it is, and everything it takes. */
export default function OtherProjectPage({ project, me, follows, onBack, onTaken }: {
  project: OtherProject;
  /** The person's own name on nurb.app, once they have one. */
  me: string | null;
  /** Whom they follow, and null until nurb.app has said it. */
  follows: string[] | null;
  onBack: () => void;
  onTaken: (projectId: string, part: string) => Promise<void>;
}) {
  const [seen, setSeen] = useState<OtherDetails | null>(null);
  const [error, setError] = useState("");
  const [opening, setOpening] = useState(false);
  const [far, setFar] = useState("");
  // One with large meshes takes a while to get here.
  useEffect(() => {
    if (!opening) return setFar("");
    const mb = (bytes: number) => Math.round(bytes / 1024 / 1024);
    const timer = setInterval(() => void howFar(project.id).then((now) => setFar(now && mb(now.all) > 4 && now.got < now.all ? ` ${mb(now.got)} of ${mb(now.all)} MB` : ""), () => {}), 500);
    return () => clearInterval(timer);
  }, [opening, project.id]);
  const load = useCallback(() => {
    setError("");
    lookAtOther(project.id).then(setSeen, (e) => setError(whyNot(e)));
  }, [project.id]);
  useEffect(load, [load]);
  const by = project.by;
  const following = Boolean(follows?.includes(by.name));
  const [asking, setAsking] = useState(false);
  const ask = (work: Promise<void>) => {
    setAsking(true);
    setError("");
    work.catch((e) => setError(whyNot(e))).finally(() => setAsking(false));
  };

  const open = async () => {
    if (!seen) return;
    setOpening(true);
    setError("");
    try {
      const made = await takeOther(seen.id, seen.version);
      await onTaken(made.project_id, made.part);
      onBack();
    } catch (e) {
      setError(whyNot(e));
    } finally {
      setOpening(false);
    }
  };

  const picture = seen?.picture ? otherPicture(seen.id, seen.picture) : project.picture ? otherPicture(project.id, project.picture) : null;
  const photo = seen ? seen.photo : project.photo;
  return (
    <section aria-label={project.title} className="panel flex min-w-0 flex-1 flex-col overflow-hidden">
      <div className="flex h-12 shrink-0 items-center border-b border-line px-2.5">
        <button type="button" onClick={onBack} className="chrome flex h-8 items-center gap-2 rounded-[4px] px-1.5 text-[14px] leading-5 font-medium text-ink hover:bg-raised focus-visible:outline-2 focus-visible:outline-accent">
          <Icon name="chevron-left" />
          Back to Find
        </button>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="flex w-[350px] shrink-0 flex-col border-r border-line px-7 pt-6 pb-7 min-[1300px]:w-[440px]">
          <h1 className="line-clamp-3 shrink-0 font-display text-[36px] leading-10 font-bold tracking-[-0.03em] wrap-anywhere text-ink">{project.title}</h1>
          <div className="mt-2.5 flex shrink-0 items-center gap-2 text-[15px] leading-[22px] text-ink-soft">
            {by.name && by.name === me ? <MyFace name={by.shown} className="size-7 rounded-[4px] bg-raised" /> : <Face name={by.shown} face={by.picture} of={project.id} className="size-7 rounded-[4px] bg-raised" />}
            <span className="min-w-0 wrap-anywhere">Designed by{" "}
              {seen?.page ? (
                <button type="button" title="Opens their page in your browser" className={`${link} text-left text-[15px]! leading-[22px]! font-semibold! text-ink!`} onClick={() => void openUrl(seen.page!).catch(() => {})}>{project.by.shown}</button>
              ) : <span className="font-semibold text-ink">{project.by.shown}</span>}
            </span>
            {by.name && by.name !== me && (!me || follows) ? (
              <button type="button" aria-pressed={following} disabled={asking} title={following ? "Stops the emails about their new projects" : "An email once a week at most, when there’s something new. Nobody sees that you follow them"} onClick={() => ask(follow(project.id, !following))} className={`chrome ml-auto flex h-8 shrink-0 items-center gap-[7px] rounded-[4px] px-3 text-[14px] leading-5 font-semibold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-60 ${following ? "bg-raised" : "border border-panel-edge hover:border-ink"}`}>
                {following ? <><Icon name="check" className="size-[11px]!" />Following</> : "Follow"}
              </button>
            ) : null}
          </div>
          <div className="my-4 flex min-h-0 flex-1 items-center justify-center overflow-hidden">
            {picture ? <img src={picture} alt="" draggable={false} className={photo ? "max-h-full max-w-full rounded-[6px] object-contain" : "h-full max-h-[300px] w-full object-contain"} /> : null}
          </div>
          {seen?.about ? <p className="mb-[18px] max-h-[40%] shrink-0 overflow-y-auto text-[15px] leading-[22px] text-pretty wrap-anywhere whitespace-pre-wrap text-ink-soft select-text">{seen.about}</p> : null}
          {error ? <p role="alert" className="mb-3 shrink-0 text-[14px] leading-5 font-medium text-pretty text-fail">{error}</p> : null}
          {error && !seen ? (
            <Button size="lg" className="h-[52px]! w-full shrink-0" onClick={load}>Try again</Button>
          ) : (
            <Button variant="accent" size="lg" className="h-[52px]! w-full shrink-0" disabled={!seen || opening} onClick={() => void open()}>{opening ? `Opening…${far}` : "Open"}</Button>
          )}
          {seen ? <p className="mt-4 shrink-0 text-center text-[14px] leading-5 text-ink-soft">Built it already? <button type="button" disabled={asking} className={`${link} text-[14px]! leading-5! font-semibold! text-ink! decoration-ink!`} onClick={() => ask(sayHowItWent(project.id))}>Say how it went</button></p> : null}
        </div>
        <div tabIndex={0} aria-label="How to make it" className="min-w-0 flex-1 overflow-y-auto px-8 pt-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent">
          {seen ? <Takes seen={seen} /> : error ? null : <StageWaiting title="Getting the plan" doing="What it takes, and how it goes together" />}
        </div>
      </div>
    </section>
  );
}

// The tools a list can name, as a plan would.
const KINDS: Record<string, string> = { Saw: "saw", Drill: "drill", "3D printer": "printer", "Laser cutter": "laser", "CNC router": "cnc", "Cutting machine": "cutter" };

function Takes({ seen }: { seen: OtherDetails }) {
  const dark = useIsDark();
  const shot = (name: string, className?: string): ReactNode => {
    const known = seen.plan?.pictures?.[name];
    const file = (dark && known?.dark && seen.pictures[`steps/${name}-dark.png`]) || seen.pictures[`steps/${name}.png`];
    // A picture that was hidden is named and not there, and the words stand without it.
    return known && file ? <img src={otherPicture(seen.id, file)} width={known.size[0]} height={known.size[1]} alt="" draggable={false} loading="lazy" className={`h-auto max-w-full ${className ?? ""}`} /> : null;
  };
  const beside = (tool: string) =>
    seen.have.includes(tool) ? (
      <span className="flex shrink-0 items-center gap-1.5 text-[14px] leading-6 text-ink-soft">
        <Icon name="check" className="text-pass" />
        You have it
      </span>
    ) : null;
  const plan = seen.plan ?? { need: seen.tools.map((name) => ({ name, kind: KINDS[name] })) };
  return (
    // Its first section starts level with the name beside it.
    <div className="*:first:pt-0">
      <PlanSections plan={plan} buy={seen.buy} shot={shot} wide beside={beside} />
      {!seen.plan && seen.pieces.length ? (
        <Section title="The pieces">
          <Rows rows={seen.pieces.map((one) => [String(one.count), one.name, one.material ?? ""])} />
        </Section>
      ) : null}
    </div>
  );
}
