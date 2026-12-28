import { useCallback, useEffect, useState, type ReactNode } from "react";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Button, relativeTime, Stage, StageWaiting, useIsDark } from "@nurb/ui";
import type { LibraryPart } from "@nurb/workbench/api";
import { cardPicture, spokenName } from "@nurb/workbench/cards";
import { dayOf } from "@nurb/workbench/publishing";
import { link } from "@nurb/workbench/ToolFields";
import Letter from "./Letter";
import PlaceHeader from "./PlaceHeader";
import Tile from "./Tile";
import { buildSaid, madeSaid, couldPublish, lineOf, type Build, type Made, type OwnProject } from "@nurb/workbench/mine";
import { otherPicture, whyNot } from "./others";
import { signIn, type Person } from "./people";
import { readBuilds, readMade, readPage } from "./useMine";

type Seen = { about: string; projects: OwnProject[]; own: Made[] };
type Builds = { builds: Build[]; next: string | null };

/** The person's own page: what others built of theirs, and what everybody sees. Before that, what it would be. */
export default function MyPage({ hidden, person, face, stands, parts, tabs, onHome, onNewPart, onOpen, onPreview }: {
  hidden: boolean;
  person: Person;
  /** The name of their own picture, for `otherPicture`. */
  face: string | null;
  /** Changes whenever one of their designs may stand somewhere else. */
  stands: unknown;
  parts: LibraryPart[];
  tabs: ReactNode;
  onHome: () => void;
  onNewPart: () => void;
  onOpen: (part: LibraryPart) => void;
  /** Opens a design on its publish screen. */
  onPreview: (part: LibraryPart) => void;
}) {
  const name = person.email === null ? null : person.name;
  const [seen, setSeen] = useState<Seen | null>(null);
  const [made, setMade] = useState<Builds | null>(null);
  const [error, setError] = useState("");
  const [older, setOlder] = useState(false);
  const load = useCallback(() => {
    if (!name) return;
    Promise.all([readPage(), readBuilds(), readMade()]).then(
      ([page, builds, own]) => {
        setSeen({ ...page, own });
        setMade(builds);
        setError("");
      },
      (e) => setError(whyNot(e)),
    );
  }, [name]);
  // Whoever signs in next has another page.
  useEffect(() => {
    setSeen(null);
    setMade(null);
    setError("");
  }, [name]);
  useEffect(() => {
    if (hidden) return;
    load();
    window.addEventListener("focus", load);
    return () => window.removeEventListener("focus", load);
  }, [hidden, load, stands]);
  const waits = seen?.projects.some((one) => one.project.waiting?.state === "checking") || seen?.own.some((one) => one.waiting?.state === "checking");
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
      setError(whyNot(e));
    } finally {
      setOlder(false);
    }
  };

  const nothing = !name || (seen && made && !seen.projects.length && !seen.own.length && !made.builds.length);
  return (
    <Stage dragRegion header={<PlaceHeader tabs={tabs} onHome={onHome} onNewPart={onNewPart} />}>
      <div className="@container -mr-4 -mb-4 min-w-0 flex-1 overflow-y-auto pr-8 pb-8 pl-4">
        {nothing ? (
          <Nothing person={person} parts={parts} onPreview={onPreview} />
        ) : (
          <>
            <Who person={person} name={name} about={seen?.about ?? ""} face={face} open={Boolean(seen?.projects.some((one) => one.project.shown) || seen?.own.some((one) => madeSaid(one, name).seen))} />
            {error ? (
              <div role="alert" className="flex items-center gap-4 pt-6">
                <p className="text-[15px] leading-[22px] text-ink">{error}</p>
                <Button onClick={load}>Try again</Button>
              </div>
            ) : null}
            {seen && made ? <Filled name={name} page={person.email === null ? null : person.page} seen={seen} made={made} parts={parts} onOpen={onOpen} older={older} onOlder={() => void more()} /> : error ? null : <StageWaiting title="Getting your page" doing="What’s public, and what others built" />}
          </>
        )}
      </div>
    </Stage>
  );
}

function Who({ person, name, about, face, open }: { person: Person; name: string; about: string; face: string | null; open: boolean }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2_000);
    return () => clearTimeout(timer);
  }, [copied]);
  if (person.email === null || !person.page) return null;
  const { page, address } = person;
  const visit = (url: string) => void openUrl(url).catch(() => {});
  return (
    <div className="flex items-center gap-5 pt-4">
      <Face name={person.shown || name} face={face} className="size-[84px] rounded-[6px] border border-panel-edge bg-ground" />
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-display text-[30px] leading-9 font-bold tracking-[-0.03em] text-ink">{person.shown || name}</h1>
        {about ? <p className="line-clamp-2 text-[15px] leading-[22px] text-pretty wrap-anywhere text-ink-soft">{about}</p> : null}
        <p className="truncate text-[14px] leading-[22px] text-on-stage-muted select-text">{open ? address : "Nothing on it is public yet."}</p>
      </div>
      <div className="flex shrink-0 gap-2">
        {/* Until something is on it, there is nothing at that address for anybody else. */}
        {open ? (
          <>
            <Button size="md" icon="link" aria-live="polite" onClick={() => void writeText(page).then(() => setCopied(true), () => {})}>{copied ? "Copied" : "Copy the address"}</Button>
            <Button size="md" icon="eye" onClick={() => visit(page)}>See it in the browser</Button>
          </>
        ) : null}
        {/* Its owner changes it there, and signs in first where the browser doesn't know them. */}
        <Button size="md" title="Opens your page in the browser, where you change your name, picture and sentence" onClick={() => visit(`${page.slice(0, page.lastIndexOf("/@"))}/account?back=${encodeURIComponent(`/@${name}`)}`)}>Edit</Button>
      </div>
    </div>
  );
}

/** The picture they chose, or the letter cut out of wood. */
export function Face({ name, face, className }: { name: string; face: string | null; className: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  return face && failed !== face ? <img src={otherPicture("me", face)} alt="" draggable={false} onError={() => setFailed(face)} className={`shrink-0 object-cover ${className}`} /> : <Letter name={name} className={className} />;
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

function Nothing({ person, parts, onPreview }: { person: Person; parts: LibraryPart[]; onPreview: (part: LibraryPart) => void }) {
  const dark = useIsDark();
  const [error, setError] = useState("");
  const start = person.offers ? couldPublish(parts) : [];
  const named = person.email !== null && person.name;
  return (
    <div className="flex flex-col pt-9 pl-5">
      <h1 className="font-display text-[36px] leading-[44px] font-bold tracking-[-0.03em] text-ink">{named ? "Nothing you designed is public yet." : "This would be your page."}</h1>
      <p className="mt-3 max-w-[640px] text-[17px] leading-[26px] text-pretty text-ink-soft">Publish something you designed, and it gets a page where anybody can build it. They can tell you how it went, and it all comes together here, under your name.</p>
      {named ? null : <p className="mt-3 text-[17px] leading-[26px] font-semibold text-ink">Nothing of yours is public until you publish it.</p>}
      {person.email === null ? (
        <p className="mt-3 text-[14px] leading-5 text-ink-soft">
          Have a page already?{" "}
          <button type="button" className={`${link} text-[14px]! leading-5!`} onClick={() => signIn().then(() => setError(""), (e) => setError(String(e)))}>Sign in</button>
        </p>
      ) : null}
      {error ? <p role="alert" className="mt-2 text-[14px] leading-5 text-fail">{error}</p> : null}
      {start.length ? (
        <section aria-label="You could start with one of these" className="pt-10">
          <h2 className="pb-4 font-display text-[20px] leading-[26px] font-semibold tracking-[-0.01em] text-ink">You could start with one of these</h2>
          <ul className={grid}>
            {start.map((part) => {
              const picture = cardPicture(part).thumbnailUrl;
              return (
                <li key={part.id} className="flex min-w-0 flex-col items-start gap-3">
                  <Tile title={spokenName(part)} picture={picture && `${picture}${dark ? "&theme=dark" : ""}`} photo={false} lines={[`Built ${relativeTime(part.build?.finished_at)}`]} onOpen={() => onPreview(part)} />
                  <Button size="md" onClick={() => onPreview(part)}>See how its page would look</Button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <p className="pt-10 text-[14px] leading-5 text-on-stage-muted">Built something by somebody else? Say how it went, and that’s on your page too.</p>
    </div>
  );
}
