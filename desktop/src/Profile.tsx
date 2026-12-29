import { useCallback, useEffect, useState, type ReactNode } from "react";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Button, Icon, Stage, StageWaiting, useIsDark } from "@nurb/ui";
import type { LibraryPart } from "@nurb/workbench/api";
import { cardPicture, spokenName } from "@nurb/workbench/cards";
import { dayOf, reasonSaid } from "@nurb/workbench/publishing";
import { link } from "@nurb/workbench/ToolFields";
import Letter from "./Letter";
import PlaceHeader from "./PlaceHeader";
import ProfileStart, { Bare } from "./ProfileStart";
import Tile from "./Tile";
import { buildSaid, couldPublish, lineOf, madeLine, madeSaid, midSentence, pageHas, realSaid, type Build, type Made, type OwnProject } from "@nurb/workbench/mine";
import { otherPicture, whyNot, type Why } from "./others";
import { say, usePhoto, type Person, type Waiting } from "./people";
import { profileWas, remember } from "./profileWas";
import { callOff, readBuilds, readMade, readPage } from "./useMine";

type Seen = { about: string; words: Waiting; projects: OwnProject[]; own: Made[] };
type Builds = { builds: Build[]; next: string | null };

/** The person's own profile: what others built of theirs, and what everybody sees. Before that, how to get one, and what to put on it first. */
export default function Profile({ hidden, person, face, faceWaits, stands, parts, tabs, onHome, onNewPart, onFind, onOpen, onPreview, onFace }: {
  hidden: boolean;
  person: Person;
  /** The name of their own picture, for `otherPicture`. */
  face: string | null;
  /** A newer one that others don't see yet, or never will. */
  faceWaits: Waiting;
  /** Changes whenever one of their designs may stand somewhere else. */
  stands: unknown;
  parts: LibraryPart[];
  tabs: ReactNode;
  onHome: () => void;
  onNewPart: () => void;
  onFind: () => void;
  onOpen: (part: LibraryPart) => void;
  /** Opens a design on its publish screen. */
  onPreview: (part: LibraryPart) => void;
  /** Their picture is another one now. */
  onFace: () => void;
}) {
  const name = person.email === null ? null : person.name;
  const [seen, setSeen] = useState<Seen | null>(null);
  const [made, setMade] = useState<Builds | null>(null);
  const [error, setError] = useState<Why | null>(null);
  const [older, setOlder] = useState(false);
  const load = useCallback(() => {
    if (!name) return;
    Promise.all([readPage(), readBuilds(), readMade()]).then(
      ([page, builds, own]) => {
        setSeen({ ...page, own });
        setMade(builds);
        setError(null);
        remember({ name, about: page.about, open: page.projects.some((one) => one.project.shown) });
      },
      (e) => setError({ code: (e as Partial<Why>)?.code ?? "other", says: whyNot(e) }),
    );
  }, [name]);
  // Whoever signs in next has another profile.
  useEffect(() => {
    setSeen(null);
    setMade(null);
    setError(null);
  }, [name]);
  useEffect(() => {
    if (hidden) return;
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [hidden, load, stands]);
  const waits = seen?.projects.some((one) => one.project.waiting?.state === "checking") || seen?.own.some((one) => one.waiting?.state === "checking") || seen?.words?.state === "checking";
  useEffect(() => {
    if (hidden || !waits) return;
    const timer = setInterval(load, 5_000);
    return () => clearInterval(timer);
  }, [hidden, waits, load]);

  const more = async () => {
    if (!made?.next) return;
    setOlder(true);
    try {
      const next = await readBuilds(made.next);
      setMade({ builds: [...made.builds, ...next.builds.filter((one) => !made.builds.some((had) => had.id === one.id))], next: next.next });
    } catch (e) {
      setError({ code: "other", says: whyNot(e) });
    } finally {
      setOlder(false);
    }
  };

  const frame = (quiet: boolean, inside: ReactNode) => (
    <Stage dragRegion header={<PlaceHeader tabs={tabs} onHome={onHome} onNewPart={onNewPart} quiet={quiet} />}>
      <div className="@container -mr-4 -mb-4 min-w-0 flex-1 overflow-y-auto pr-8 pb-8 pl-5">{inside}</div>
    </Stage>
  );
  if (person.email === null || !name) return frame(true, <ProfileStart person={person} />);

  const things = (seen?.projects.length ?? 0) + (seen?.own.length ?? 0) + (made?.builds.length ?? 0);
  const open = Boolean(seen?.projects.some((one) => one.project.shown) || seen?.own.some((one) => madeSaid(one, name).seen));
  // One thing and nothing else: what happens to it now is the news.
  const only = things === 1 ? seen?.projects[0] : undefined;
  const single = only && (only.project.shown || ["checking", "held"].includes(only.project.waiting?.state ?? "")) ? only : undefined;
  const could = person.offers ? couldPublish(parts) : [];
  const offline = !seen && error?.code === "offline";
  const title = (one: OwnProject) => { const part = parts.find(({ id }) => id === one.part); return one.title ?? (part ? spokenName(part) : "project"); };
  const who = (
    <Who
      person={person}
      name={name}
      about={seen?.about ?? profileWas()?.about ?? ""}
      words={seen?.words ?? null}
      face={face}
      faceWaits={faceWaits}
      open={open}
      offline={offline}
      alone={Boolean(single)}
      note={!seen ? null : single && !open ? `It goes public once your ${midSentence(title(single))} is through.` : things ? "Others can once something on it is public." : "Others can once you put something on it."}
      onSaid={load}
      onFace={onFace}
      onAgain={load}
    />
  );
  return frame(Boolean(seen && !things), (
    <>
      {who}
      {offline ? (
        <div role="alert" className="pt-9">
          <h2 className="font-display text-[26px] leading-8 font-bold tracking-[-0.02em] text-ink">You’re offline</h2>
          <p className="max-w-[600px] pt-1.5 text-[16px] leading-[25px] text-pretty text-ink-soft">Your profile is still on nurb.app{profileWas()?.open ? ", and others see it as always" : ""}. It shows up here when you’re back online. You can still open the designs on this computer.</p>
        </div>
      ) : error ? (
        <div role="alert" className="flex items-center gap-4 pt-6">
          <p className="text-[15px] leading-[22px] text-ink">{error.says}</p>
          <Button onClick={load}>Try again</Button>
        </div>
      ) : null}
      {!seen || !made ? (error ? null : <StageWaiting title="Getting your profile" doing="What’s public, and what others built" />)
        : !things ? (could.length ? <Ready parts={could} all={parts.length > could.length} onPreview={onPreview} onAll={onHome} /> : <Bare designs={person.offers === false && parts.length > 0} onNewPart={onNewPart} onFind={onFind} />)
        : single ? <Single one={single} title={title(single)} page={person.page} parts={parts} next={could.filter(({ id }) => id !== single.part).slice(0, 3)} onOpen={onOpen} onPreview={onPreview} onCalledOff={load} />
        : <Filled name={name} page={person.page} seen={seen} made={made} parts={parts} onOpen={onOpen} older={older} onOlder={() => void more()} />}
    </>
  ));
}

const quietLink = `${link} text-[15px]! leading-[22px]! font-semibold! text-ink! decoration-ink!`;

function Who({ person, name, about, words, face, faceWaits, open, offline, alone, note, onSaid, onFace, onAgain }: {
  person: Person & { email: string };
  name: string;
  about: string;
  words: Waiting;
  face: string | null;
  faceWaits: Waiting;
  open: boolean;
  offline: boolean;
  /** One thing is on it, with the button for the address beside it. */
  alone: boolean;
  note: string | null;
  onSaid: () => void;
  onFace: () => void;
  onAgain: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const photo = usePhoto(name, face, onFace);
  const shown = person.shown || name;
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2_000);
    return () => clearTimeout(timer);
  }, [copied]);
  const save = (form: HTMLFormElement) => {
    const typed = new FormData(form);
    const [called, sentence] = [String(typed.get("shown")).trim(), String(typed.get("about")).trim()];
    const news = { ...(called && called !== shown ? { shown: called } : {}), ...(sentence !== about ? { about: sentence } : {}) };
    if (!Object.keys(news).length) return setEditing(false);
    setBusy(true);
    setError("");
    say(news).then(() => { setEditing(false); onSaid(); }, (e) => setError(whyNot(e))).finally(() => setBusy(false));
  };
  // The photo they have just picked is theirs to see at once.
  const waiting = photo.waiting ?? faceWaits;
  const still = [
    words?.state === "refused" ? `${reasonSaid(words.reason ?? undefined, true) || "Your new words weren’t taken."} So the old ones are back.` : words && open ? "Others see your new words once they’ve been checked." : "",
    waiting?.state === "refused" ? `${reasonSaid(waiting.reason ?? undefined, true) || "That photo wasn’t taken."} Pick another one.` : waiting && open ? "Others see your photo once it’s been checked." : "",
  ].filter(Boolean);
  const field = "h-9 w-full rounded-[3px] border border-panel-edge bg-ground px-3 text-[15px] text-ink focus:border-accent focus:outline-none";
  return (
    <div className="flex items-center justify-between gap-8 pt-4">
      <div className="flex min-w-0 flex-1 items-center gap-5">
        <Face name={shown} face={photo.picked ?? face} className="size-[84px] self-start rounded-[6px] border border-panel-edge bg-ground" />
        {editing ? (
          <form aria-label="Change your profile" className="flex max-w-[560px] flex-1 flex-col gap-2.5" onSubmit={(event) => { event.preventDefault(); save(event.currentTarget); }} onKeyDown={(event) => { if (event.key === "Escape") { event.stopPropagation(); setEditing(false); } }}>
            <label className="flex flex-col gap-1 text-[13px] leading-[18px] font-medium text-ink">Your name<input name="shown" defaultValue={shown} maxLength={50} autoComplete="off" className={field} /></label>
            <label className="flex flex-col gap-1 text-[13px] leading-[18px] font-medium text-ink">What you make, in a sentence<input name="about" defaultValue={about} maxLength={300} autoComplete="off" autoFocus placeholder="Mostly benches. Sometimes a bowl." className={field} /></label>
            <div className="flex items-center gap-2 pt-1">
              <Button type="submit" size="md" variant="accent" disabled={busy}>{busy ? "Saving…" : "Save"}</Button>
              <Button size="md" disabled={busy} onClick={() => { setEditing(false); setError(""); }}>Cancel</Button>
            </div>
          </form>
        ) : (
          <div className="min-w-0 flex-1">
            <h1 className="line-clamp-2 wrap-anywhere font-display text-[32px] leading-[38px] font-bold tracking-[-0.03em] text-ink">{shown}</h1>
            {about ? <p className="line-clamp-2 text-[15px] leading-[22px] text-pretty wrap-anywhere text-ink-soft">{about}</p> : null}
            {open || offline ? <p className="truncate text-[14px] leading-[22px] text-on-stage-muted select-text">{person.address}</p> : (
              <p className="flex items-center gap-6 pt-1 text-ink">
                <span className="flex items-center gap-2">{about ? null : <Icon name="plus" className="size-3!" />}<button type="button" className={quietLink} onClick={() => setEditing(true)}>{about ? "Change your name or sentence" : "Say in a sentence what you make"}</button></span>
                <span className="flex items-center gap-2"><Icon name="camera" className="size-3.5!" /><button type="button" className={quietLink} disabled={photo.busy} onClick={photo.pick}>{photo.busy ? "Sending your photo…" : photo.picked || face ? "Use another photo" : "Use a photo"}</button></span>
              </p>
            )}
          </div>
        )}
        {photo.input}
      </div>
      {/* Only its sentences wrap. The buttons take the room they need. */}
      <div className="flex shrink-0 flex-col gap-1 *:[p]:max-w-[330px] text-[14px] leading-5 text-pretty text-ink-soft">
        {offline ? <Button size="md" onClick={onAgain}>Try again</Button> : open ? (
          <div className="flex gap-2">
            {editing ? (
              <>
                <Button size="md" icon="camera" disabled={photo.busy} onClick={photo.pick}>{photo.busy ? "Sending…" : photo.picked || face ? "Use another photo" : "Use a photo"}</Button>
                {face || photo.picked ? <Button size="md" disabled={photo.busy} onClick={photo.drop}>Take it off</Button> : null}
              </>
            ) : (
              <>
                {/* Until something is on it, there is nothing at that address for anybody else. */}
                {alone ? null : <Button size="md" icon="link" aria-live="polite" onClick={() => void writeText(person.page!).then(() => setCopied(true), () => {})}>{copied ? "Copied" : "Copy the address"}</Button>}
                <Button size="md" icon="eye" onClick={() => void openUrl(person.page!).catch(() => {})}>See it in the browser</Button>
                <Button size="md" onClick={() => setEditing(true)}>Edit</Button>
              </>
            )}
          </div>
        ) : note ? <p><b className="font-semibold text-ink">Only you can see this.</b> {note}</p> : null}
        {error || photo.error ? <p role="alert" className="text-fail">{error || photo.error}</p> : still.map((one) => <p key={one} role="status">{one}</p>)}
      </div>
    </div>
  );
}

/** The picture they chose, or the letter cut out of wood. */
export function Face({ name, face, className }: { name: string; /** For `otherPicture`, or a photo they have just picked. */ face: string | null; className: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  return face && failed !== face ? <img src={face.startsWith("blob:") ? face : otherPicture("me", face)} alt="" draggable={false} onError={() => setFailed(face)} className={`shrink-0 object-cover ${className}`} /> : <Letter name={name} className={className} />;
}

const grid = "grid grid-cols-3 gap-x-6 gap-y-[26px] @min-[1000px]:grid-cols-4";

function Row({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="pt-8">
      <h2 className="pb-3 font-display text-[20px] leading-[26px] font-semibold tracking-[-0.01em] text-ink">{title}</h2>
      <ul className={grid}>{children}</ul>
    </section>
  );
}

function Filled({ name, page, seen, made, parts, onOpen, older, onOlder }: { name: string; page: string | null; seen: Seen; made: Builds; parts: LibraryPart[]; onOpen: (part: LibraryPart) => void; older: boolean; onOlder: () => void }) {
  const dark = useIsDark();
  const visit = (address: string | null) => { if (address) void openUrl(address).catch(() => {}); };
  const tile = (one: OwnProject) => {
    const part = parts.find(({ id }) => id === one.part);
    const local = part && cardPicture(part).thumbnailUrl;
    return (
      <li key={one.project.id} className="flex min-w-0">
        <Tile
          title={one.title ?? (part ? spokenName(part) : "Your project")}
          picture={one.picture ? otherPicture(one.project.id, one.picture) : local ? `${local}${dark ? "&theme=dark" : ""}` : null}
          photo={one.photo}
          lines={[lineOf(one)]}
          hint={part ? undefined : "Isn’t on this computer. Opens its page in the browser"}
          onOpen={() => (part ? onOpen(part) : visit(one.project.address))}
        />
      </li>
    );
  };
  const self = (one: Made) => {
    const { title, lines, note, own } = madeSaid(one, name);
    const thing = own ? seen.projects.find(({ project }) => project.id === one.project.id) : undefined;
    const picture = one.photo ? otherPicture(one.id, one.photo) : thing?.picture ? otherPicture(one.project.id, thing.picture) : null;
    return (
      <li key={one.id} className="flex min-w-0">
        <Tile title={title} picture={picture} photo={one.photo ? true : Boolean(thing?.photo)} words={note} lines={lines} note={picture ? note : undefined} hint="Opens it in the browser" onOpen={() => visit(one.project.address ? `${one.project.address}#people` : page)} />
      </li>
    );
  };
  const everybody = seen.projects.filter((one) => one.project.shown);
  const own = seen.projects.filter((one) => !one.project.shown);
  const built = seen.own.filter((one) => madeSaid(one, name).seen);
  const alone = seen.own.filter((one) => !built.includes(one));
  return (
    <>
      {made.builds.length ? (
        <>
          <Row title="People built your things">
            {made.builds.map((one) => {
              const { title, note } = buildSaid(one);
              // Without a photo of theirs, the thing itself.
              const thing = seen.projects.find(({ project }) => project.id === one.project.id);
              return (
                <li key={one.id} className="flex min-w-0">
                  <Tile
                    title={title}
                    picture={one.photo ? otherPicture(one.id, one.photo) : thing?.picture ? otherPicture(one.project.id, thing.picture) : null}
                    photo={one.photo ? true : Boolean(thing?.photo)}
                    lines={[dayOf(one.on)]}
                    note={note}
                    hint="Opens it in the browser"
                    onOpen={() => visit(one.project.address && `${one.project.address}#people`)}
                  />
                </li>
              );
            })}
          </Row>
          {made.next ? <div className="flex justify-center pt-6"><Button size="md" disabled={older} onClick={onOlder}>{older ? "Getting more…" : "Show older ones"}</Button></div> : null}
        </>
      ) : null}
      {everybody.length || built.length ? <Row title="What everybody sees">{everybody.map(tile)}{built.map(self)}</Row> : null}
      {own.length || alone.length ? <Row title="Only you see these">{own.map(tile)}{alone.map(self)}</Row> : null}
    </>
  );
}

const pictureOf = (part: LibraryPart, dark: boolean) => { const url = cardPicture(part).thumbnailUrl; return url && `${url}${dark ? "&theme=dark" : ""}`; };

/** A profile with nothing on it: the design they finished last, and others beside it. */
function Ready({ parts: [first, ...others], all, onPreview, onAll }: { parts: LibraryPart[]; all: boolean; onPreview: (part: LibraryPart) => void; onAll: () => void }) {
  const dark = useIsDark();
  const picture = pictureOf(first, dark);
  return (
    <>
      <section aria-label="Start with this one" className="mt-7 flex overflow-hidden rounded-[12px] border border-panel-edge bg-ground">
        <div className="flex h-[340px] w-[42%] shrink-0 items-center justify-center border-r border-line">
          {picture ? <img src={picture} alt="" draggable={false} className="h-[86%] w-[90%] object-contain" /> : null}
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start justify-center px-11">
          <h2 className="font-display text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-balance text-ink">Your profile is ready.<br />Start with your {midSentence(spokenName(first))}?</h2>
          <p className="pt-2.5 text-[16px] leading-[25px] text-pretty text-ink-soft">{realSaid(first)}nurb has a page ready for it{pageHas(first)}, so others can build it too.</p>
          <Button variant="accent" className="mt-6 h-[46px]! px-[22px]! text-[16px]!" onClick={() => onPreview(first)}>See its page</Button>
          <p className="pt-2.5 text-[14px] leading-5 text-muted">Looking doesn’t publish it. That’s a button of its own.</p>
        </div>
      </section>
      {others.length ? (
        <Others title="Or another one" parts={others} onPreview={onPreview}>
          {all ? (
            <li className="flex min-w-0 flex-col">
              <button type="button" onClick={onAll} className="flex aspect-[4/2.72] w-full cursor-default items-center justify-center rounded-[6px] border border-dashed border-on-stage-muted text-[15px] leading-[22px] font-semibold text-ink transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">All your designs</button>
            </li>
          ) : null}
        </Others>
      ) : null}
    </>
  );
}

function Others({ title, parts, onPreview, children }: { title: string; parts: LibraryPart[]; onPreview: (part: LibraryPart) => void; children?: ReactNode }) {
  const dark = useIsDark();
  return (
    <Row title={title}>
      {parts.map((part) => (
        <li key={part.id} className="flex min-w-0">
          <Tile title={spokenName(part)} picture={pictureOf(part, dark)} photo={false} lines={[madeLine(part)]} hint="Shows how its page would look" onOpen={() => onPreview(part)} />
        </li>
      ))}
      {children}
    </Row>
  );
}

/** The first and only thing on it, on its way or public. */
function Single({ one, title, page, parts, next, onOpen, onPreview, onCalledOff }: { one: OwnProject; title: string; page: string | null; parts: LibraryPart[]; next: LibraryPart[]; onOpen: (part: LibraryPart) => void; onPreview: (part: LibraryPart) => void; onCalledOff: () => void }) {
  const dark = useIsDark();
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const part = parts.find(({ id }) => id === one.part);
  const { shown, waiting, address } = one.project;
  const held = waiting?.state === "held";
  const off = () => {
    setBusy(true);
    callOff(one).then(onCalledOff, (e) => setError(whyNot(e))).finally(() => setBusy(false));
  };
  return (
    <>
      <section aria-label={title} className="pt-8">
        <h2 className="pb-3 font-display text-[20px] leading-[26px] font-semibold tracking-[-0.01em] text-ink">{shown ? "What everybody sees" : held ? "Waiting for a look" : "Being checked"}</h2>
        <div className="flex items-center gap-7">
          <div className="w-[calc((100%-72px)/4)] min-w-[250px] shrink-0">
            <Tile title={title} picture={one.picture ? otherPicture(one.project.id, one.picture) : part ? pictureOf(part, dark) : null} photo={one.photo} lines={[shown ? lineOf(one) : held ? "You get an email" : "Usually less than a minute"]} onOpen={() => { if (part) onOpen(part); else if (address) void openUrl(address).catch(() => {}); }} />
          </div>
          <div className="max-w-[400px] pb-12">
            <h3 className="text-[16px] leading-6 font-semibold text-ink">{shown ? "Your profile is public now." : "You don’t have to wait here."}</h3>
            <p className="pt-1 pb-3 text-[15px] leading-[22px] text-pretty text-ink-soft">
              {shown ? "Send the address to somebody who could use one. When they’ve built it, their photo shows up here, and you get an email."
                : held ? "The program wasn’t sure, so a person looks at it. You get an email when it’s up, or if something has to change."
                : "A program looks at it before anybody else does. If it isn’t sure, a person looks, and you get an email."}
            </p>
            {shown ? <Button size="md" variant="ink" icon="link" aria-live="polite" onClick={() => { if (page) void writeText(page).then(() => setCopied(true), () => {}); }}>{copied ? "Copied" : "Copy your profile’s address"}</Button> : part ? <Button size="md" disabled={busy} onClick={off}>Don’t publish it</Button> : null}
            {error ? <p role="alert" className="pt-2 text-[14px] leading-5 text-fail">{error}</p> : null}
          </div>
        </div>
      </section>
      {shown && next.length ? <Others title="What’s next?" parts={next} onPreview={onPreview} /> : null}
    </>
  );
}
