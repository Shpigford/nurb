import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";
import { openUrl } from "@tauri-apps/plugin-opener";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import type { PublishSystemView, SystemDesign } from "@nurb/workbench/PartView";
import PublishSystem from "@nurb/workbench/PublishSystem";
import type { Writer } from "@nurb/workbench/PartTexts";
import SystemButton from "@nurb/workbench/SystemButton";
import SystemPart, { partSaid } from "@nurb/workbench/SystemPart";
import JoinedPart, { joinedPart } from "@nurb/workbench/JoinedPart";
import SystemNews from "@nurb/workbench/SystemNews";
import { videosOf } from "@nurb/workbench/pageVideo";
import { allNew, fetchSystemDraft, keepSystemVideo, keepSystemWords, makeReady, onlyItsPage, packSystem, systemStanding, type Going, type SystemAsk, type SystemPublication } from "@nurb/workbench/systemPublishing";
import type { Failure } from "@nurb/workbench/publishing";
import { MyFace } from "./Face";
import type { Person } from "./people";
import { untilAnswered } from "./untilAnswered";

const now = <T,>(kind: "system" | "system-videos" | "system-go" | "system-stop" | "system-renew" | "systems-going", about: object) => invoke<T>("people_now", { kind, about });
const question = (kind: "publish-system" | "take-down-system", about: object) => invoke<void>("people_ask", { kind, about });
const says = (e: unknown) => (e as Partial<Failure>)?.says ?? (e instanceof Error ? e.message : String(e));
/** A part with a video on its page doesn't lose it because it goes up together with others. One that still shows the part comes from the
 *  site, and the others are made here. One that can't be made is said in the question. */
async function remake(project: string, parts: string[], say: (doing: string) => void) {
  const videos = await now<{ part: string; title: string }[]>("system-videos", { project, parts }).catch(() => []);
  for (const { part, title } of videos) {
    say(`Making the video of ${title}`);
    const off = new AbortController();
    const timer = setTimeout(() => off.abort(), LONGEST);
    try {
      const made = await videosOf(part, title, off.signal, (all) => say(`Making the video of ${title}, ${Math.floor(all * 100)}%`));
      for (const [n, video] of (made ?? []).entries()) await keepSystemVideo(project, part, n === 1, title, video);
    } catch (e) {
      console.error("no video for the page:", e);
    } finally {
      clearTimeout(timer);
    }
  }
}
/** What ended the sending for now. It is tried again by itself, and that has to be said. */
const paused = (e: unknown) => {
  const { code } = e as Partial<Failure>;
  return code === "signed_out" ? "Sign in again, and it goes on." : code === "offline" ? "You’re offline. It goes on by itself." : `${says(e)} The rest goes on by itself.`;
};
/** For one video. After that the question says that it doesn't go along. */
const LONGEST = 180_000;
const NEXT_LOOK = 5_000;
/** Right after all of it is there, because the site's check is mostly through within seconds. */
const SOON = 1_000;
const SOON_TIMES = 6;
const FIRST = "Look at its page once before it goes up.";
const AGAIN = 30_000;

/** A whole system on nurb.app, for the header and the stage: its button, its screen, and the sending, which goes on wherever somebody is in
 *  nurb and after it was closed. Undefined while the site takes no systems from this nurb. */
export function useSystemPublishing(person: Person | null, /** Opens the page of one part, before anything is sent. */ onPage: (part: string, why?: string) => void, /** Who can write the texts of its parts. */ writer?: Writer): PublishSystemView | undefined {
  const page = useRef(onPage);
  page.current = onPage;
  const [project, setProject] = useState<string | null>(null);
  const [at, setAt] = useState<{ project: string; publication: SystemPublication } | null>(null);
  const [here, setHere] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [trouble, setTrouble] = useState<{ project: string; says: string } | null>(null);
  const offers = person?.offers === true && person.systems === true;
  const signedIn = !!person?.email;
  const publication = at?.project === project ? at.publication : null;
  const shown = useMemo(() => (offers ? publication : onlyItsPage(publication)), [offers, publication]);

  const asking = useRef(() => {});
  const look = useCallback(() => {
    asking.current();
    asking.current = () => {};
    if (!project || !signedIn) return setAt(null);
    let live = true;
    const stop = untilAnswered(() => now<SystemPublication>("system", { project }).then((publication) => {
      if (live) setAt({ project, publication });
      return true;
    }));
    asking.current = () => { live = false; stop(); };
  }, [project, signedIn]);
  useEffect(() => () => asking.current(), []);
  // The modal says when it closes with a person that is new here, and a yes there changes where all of it stands.
  useEffect(look, [look, person]);
  useEffect(() => {
    window.addEventListener("focus", look);
    return () => window.removeEventListener("focus", look);
  }, [look]);
  const latest = useRef(look);
  latest.current = look;
  const shownProject = useRef(project);
  shownProject.current = project;
  // One that went up from its own page is looked at there, and nothing here drives that.
  const waiting = Object.values(publication?.parts ?? {}).some((one) => one.waiting?.state === "checking") && !publication?.going?.checking;
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => latest.current(), NEXT_LOOK);
    return () => clearInterval(timer);
  }, [waiting]);

  // What is on its way, one step after the other for as long as there is something. The engine keeps where each is.
  const waits = useRef(new Set<string>());
  const drives = useRef(false);
  const left = useRef(new Map<string, number>());
  const drive = useCallback(async () => {
    if (drives.current) return;
    drives.current = true;
    const stopped = new Set<string>();
    let looks = 0;
    try {
      for (;;) {
        const those = [...waits.current].filter((id) => !stopped.has(id));
        if (!those.length) return;
        let moved = false;
        for (const id of those) {
          try {
            const going = await now<Going | null>("system-go", { project: id });
            setTrouble((was) => (was?.project === id ? null : was));
            setAt((was) => (was?.project === id ? { project: id, publication: { ...was.publication, going } } : was));
            if (going?.left && going.left !== left.current.get(id)) moved = true;
            left.current.set(id, going?.left ?? 0);
            // The site wants them to see it first. It is still on this computer as it was.
            for (const part of going?.page ?? []) if (shownProject.current === id) page.current(part, FIRST);
            if (!going?.left) latest.current();
            if (!going || (!going.left && !going.checking)) waits.current.delete(id);
          } catch (e) {
            // This one waits for its next time, and the others go on.
            stopped.add(id);
            setTrouble({ project: id, says: paused(e) });
          }
        }
        looks = moved ? 0 : looks + 1;
        if (!moved) await new Promise((done) => setTimeout(done, looks > SOON_TIMES ? NEXT_LOOK : SOON));
      }
    } finally {
      drives.current = false;
    }
  }, []);
  useEffect(() => {
    if (!signedIn) return;
    const ask = () => now<string[]>("systems-going", {}).then((ids) => {
      for (const id of ids) waits.current.add(id);
      void drive();
      return true;
    });
    const go = () => void ask().catch(() => {});
    const stop = untilAnswered(ask);
    const timer = setInterval(() => { if (waits.current.size) void drive(); }, AGAIN);
    window.addEventListener("online", go);
    window.addEventListener("focus", go);
    return () => {
      stop();
      clearInterval(timer);
      window.removeEventListener("online", go);
      window.removeEventListener("focus", go);
    };
  }, [signedIn, person, drive]);

  // "Look first" in the question that came without the screen.
  const asked = useRef<string | null>(null);
  useEffect(() => {
    const off = listen("look-first", () => { if (asked.current) setHere(asked.current); });
    return () => void off.then((stop) => stop());
  }, []);
  // What was said yes to is not on the screen any more.
  const sending = !!publication?.going?.left;
  useEffect(() => { if (sending) setHere(null); }, [sending]);

  const fail = useCallback((project: string, e: unknown) => setTrouble({ project, says: says(e) }), []);
  /** Straight to the question about these parts. The screen opens in place of it when there is something to say first. */
  const add = useCallback(async (project: string, parts: string[], publication: SystemPublication) => {
    setTrouble(null);
    try {
      if (publication.fits.length || (publication.theirs && !publication.theirs.one_press)) return setHere(project);
      const draft = await fetchSystemDraft(project);
      if (draft.parts.some((one) => one.unseen && parts.includes(one.id))) return setHere(project);  // nobody has read what nurb wrote
      const license = draft.words.license ?? publication.project?.list?.license;
      if (!license) return setHere(project);
      if (!draft.words.license) await keepSystemWords(project, { ...draft.words, license });
      for (const [n, part] of parts.entries()) {
        setBusy(`${n} of ${parts.length}`);
        const ready = await makeReady(project, part).catch(() => null);
        if (!ready || ready.exposed.some((one) => !draft.words.left?.includes(one.text))) return setHere(project);
      }
      await remake(project, parts, setBusy);
      asked.current = project;
      await question("publish-system", { project, parts, whole: false, short: true, stamp: await packSystem(project, parts, false) });
    } catch (e) {
      if ((e as Partial<Failure>)?.code === "show_page") return setHere(project);
      fail(project, e);
    } finally {
      setBusy(null);
    }
  }, [fail]);

  /** The button beside a finished part for somebody else's system. That press is the yes, unless the engine says that its page comes first. */
  const put = useCallback(async (project: string, part: string, build: string) => {
    setTrouble(null);
    setBusy("Getting it ready…");
    try {
      await makeReady(project, part);
      await remake(project, [part], (doing) => setBusy(`${doing}…`));
      const going = await invoke<Going>("people_add", { project, part, build });
      setAt((was) => (was?.project === project ? { project, publication: { ...was.publication, going } } : was));
      waits.current.add(project);
      void drive();
    } catch (e) {
      const { code } = e as Partial<Failure>;
      if (code === "show_page") return page.current(part, says(e));
      fail(project, e);
    } finally {
      setBusy(null);
    }
  }, [drive, fail]);
  /** Takes over what somebody's system is now. The parts here are built with it, and nothing is sent. */
  const renew = useCallback(async (project: string, part?: string) => {
    setTrouble(null);
    setBusy("Checking it…");
    try {
      await now("system-renew", { project, part });
      latest.current();
    } catch (e) {
      fail(project, e);
    } finally {
      setBusy(null);
    }
  }, [fail]);

  return useMemo<PublishSystemView | undefined>(() => {
    const known = (design: SystemDesign) => publication ?? (!signedIn && design.theirs ? allNew(design.theirs) : null);
    if (!person || !(offers || shown?.project)) return undefined;
    const says = trouble && trouble.project === project ? trouble.says : null;
    return {
      stands: JSON.stringify([project, publication?.project?.state, publication?.going?.rows.map((row) => row.state)]),
      onProject: (id) => {
        setProject(id);
        setHere((was) => (was === id ? was : null));
      },
      look,
      open: here !== null && here === project,
      leave: () => setHere(null),
      // On somebody else's system there is nothing to say before one of their own parts is there.
      button: (design) => (design.theirs && here !== design.projectId && !known(design)?.going && systemStanding(known(design)) === "none" ? null : (
        <SystemButton
          one={design.many ? "design" : "part"}
          publication={signedIn ? shown : known(design)}
          title={design.title}
          here={here === design.projectId}
          busy={busy}
          trouble={says}
          thumb={design.thumb}
          whole={design.whole}
          page={design.theirs?.address}
          actions={{
            open: () => { setTrouble(null); setHere(design.projectId); },
            addNew: () => { const at = known(design)!; return add(design.projectId, at.new, at); },
            stop: async () => {
              const going = await now<Going | null>("system-stop", { project: design.projectId });
              setAt((was) => (was?.project === design.projectId ? { ...was, publication: { ...was.publication, going } } : was));
              setTrouble(null);
              look();
            },
            takeDown: () => question("take-down-system", { project: design.projectId }),
            copy: writeText,
            visit: (address) => void openUrl(address).catch(() => {}),
            write: (about) => void openUrl(`mailto:hello@nurb.app?subject=${encodeURIComponent(about)}`).catch(() => {}),
          }}
        />
      )),
      beside: (design, part, build) => {
        const at = known(design);
        const joined = offers && design.theirs?.own.includes(part) ? joinedPart(at, part) : null;
        if (!joined || !design.theirs) return null;
        return {
          alone: joined.is === "offer" || joined.is === "sending" || (joined.is === "behind" && !joined.there) || (joined.is === "wrong" && !at?.parts[part]),
          shows: (
            <JoinedPart
              key={part}
              joined={joined}
              title={design.theirs.title}
              license={design.theirs.license}
              by={person.email !== null && person.name ? person.shown || person.name : null}
              page={design.theirs.address}
              busy={busy}
              trouble={says}
              onAdd={() => void put(design.projectId, part, build)}
              onLook={() => page.current(part)}
              onVisit={(address) => void openUrl(address).catch(() => {})}
              onCopy={writeText}
              onFix={design.onAgent}
              onRenew={() => void renew(design.projectId, part)}
            />
          ),
        };
      },
      news: (design) => {
        const at = known(design);
        const behind = !!design.theirs && !!at?.theirs?.behind?.length && !at.theirs.gone;
        const title = design.theirs?.title ?? at?.project?.list?.title ?? design.title;
        if (!offers || !(behind || at?.others)) return null;
        return (
          <SystemNews
            title={title}
            others={behind ? null : at!.others!}
            busy={busy !== null}
            trouble={behind ? says : null}
            onPress={() => (behind ? void renew(design.projectId) : void openUrl(at!.project!.address!).catch(() => {}))}
          />
        );
      },
      part: (design, part) => { const at = known(design); return offers && at && !design.theirs && partSaid(at, part) ? (
        <SystemPart
          key={part}
          at={at}
          part={part}
          title={at.theirs?.title ?? at.project?.list?.title ?? design.title}
          busy={busy !== null}
          trouble={says}
          onPress={() => add(design.projectId, [part], at)}
        />
      ) : null; },
      screen: (design) => (
        <PublishSystem
          key={design.projectId}
          projectId={design.projectId}
          state={design.state}
          by={person.email !== null && person.name ? person.shown || person.name : null}
          face={person.email !== null && person.name ? <MyFace name={person.shown || person.name} className="size-8 rounded-[4px] bg-raised" /> : undefined}
          publication={known(design)}
          thumb={design.thumb}
          writer={writer}
          onVideos={(parts, say) => remake(design.projectId, parts, say)}
          onAsk={(about: SystemAsk) => question("publish-system", { project: design.projectId, ...about })}
          onAgent={design.onAgent}
          onLeave={() => setHere(null)}
        />
      ),
    };
  }, [person, signedIn, offers, shown, publication, project, here, busy, trouble, look, add, put, renew, writer]);
}
