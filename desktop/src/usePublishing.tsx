import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { writeText } from "@tauri-apps/plugin-clipboard-manager";
import { exportPublishable, fetchPublishWords, keepPublishWords } from "@nurb/workbench/api";
import type { PublishView } from "@nurb/workbench/PartView";
import PublishButton from "@nurb/workbench/PublishButton";
import PublishScreen from "@nurb/workbench/PublishScreen";
import PublishedAddress, { showsAddress, willShowAddress } from "@nurb/workbench/PublishedAddress";
import { onlyDown, standing, type Failure, type Publication } from "@nurb/workbench/publishing";
import AfterMade from "./AfterMade";
import { MyFace } from "./Face";
import { onPerson, readPerson, type Person } from "./people";
import { saveToDownloads } from "./downloads";
import { untilAnswered } from "./untilAnswered";

const now = <T,>(kind: "state" | "call-off", about: object) => invoke<T>("people_now", { kind, about });
/** The last question, in nurb's modal. It comes back once that stands there. */
const question = (kind: "publish" | "take-down", about: object) => invoke<void>("people_ask", { kind, about });

/** Everything public about the open design, for the header and the stage. `publish` is undefined while the site takes
 *  nothing from this nurb and the design isn't on it, and then nothing of it is shown. `person` is null while there is no site. */
export function usePublishing(): {
  publish: PublishView | undefined;
  person: Person | null;
  /** Changes whenever the open design may stand somewhere else. */
  stands: unknown;
  /** Opens the publish screen of a design that is being opened. */
  /** `why` says on the screen what brought them there. */
  preview: (part: string, why?: string) => void;
  /** Whether nurb.app has people's projects, asked now. */
  isOpen: () => Promise<boolean>;
} {
  const [person, setPerson] = useState<Person | null>(null);
  const [part, setPart] = useState<string | null>(null);
  const [at, setAt] = useState<{ part: string; publication: Publication } | null>(null);
  const [failed, setFailed] = useState<{ part: string; failure: Failure } | null>(null);
  const [here, setHere] = useState<string | null>(null);
  // The design whose publish screen opens once it is on the stage.
  const wanted = useRef<string | null>(null);
  const [why, setWhy] = useState<{ part: string; says: string } | null>(null);
  const preview = (id: string, says?: string) => {
    setWhy(says ? { part: id, says } : null);
    if (id !== part) wanted.current = id;
    setHere(id);
  };
  const offers = person?.offers === true;
  const known = at?.part === part ? at.publication : null;
  const publication = useMemo(() => (offers ? known : onlyDown(known)), [offers, known]);
  const failure = failed?.part === part ? failed.failure : null;
  const signedIn = !!person?.email;

  // Ends the question before this one.
  const asking = useRef(() => {});
  const look = useCallback(() => {
    asking.current();
    asking.current = () => {};
    if (!part || !signedIn) return setAt(null);
    // Without an answer the button says what it said, because nurb never guesses, and it asks again.
    let live = true;
    const stop = untilAnswered(() => now<Publication>("state", { part }).then((publication) => {
      if (live) setAt({ part, publication });
      return true;
    }));
    asking.current = () => { live = false; stop(); };
  }, [part, signedIn]);
  useEffect(() => () => asking.current(), []);

  useEffect(() => {
    let live = true;
    const off = onPerson((next) => {
      if (!live) return;
      setPerson(next);
      latest.current();
    });
    // No answer counts as closed, and somebody can be offline when nurb starts. So it asks again until it knows, and at once
    // when they come back to nurb: every nurb that is open does, also before there is a site.
    // The same while the site takes no whole systems yet: that is switched on after this version is out.
    let answered = false;
    const once = () => readPerson().then((next) => {
      if (live && next) { answered = next.offers !== null && next.systems !== false; setPerson(next); }
      return answered;
    });
    const stop = untilAnswered(() => (answered ? Promise.resolve(true) : once()));
    const ask = () => { if (!answered) once().catch(() => {}); };
    window.addEventListener("focus", ask);
    return () => {
      live = false;
      stop();
      window.removeEventListener("focus", ask);
      void off.then((stop) => stop());
    };
  }, []);
  // The modal says when it closes, and a yes there changes where the design stands.
  const latest = useRef(look);
  latest.current = look;
  useEffect(look, [look]);
  useEffect(() => {
    window.addEventListener("focus", look);
    return () => window.removeEventListener("focus", look);
  }, [look]);
  const stands = standing(publication);
  useEffect(() => {
    if (stands !== "checking" && stands !== "held") return;
    const timer = setInterval(look, stands === "checking" ? 5_000 : 60_000);
    return () => clearInterval(timer);
  }, [stands, look]);
  // What was sent is not on the screen any more.
  useEffect(() => { if (stands === "checking" || (part && (stands === "held" || stands === "public") && showsAddress(part))) setHere(null); }, [stands]);

  const publish = useMemo<PublishView | undefined>(() => {
    if (!person || !(offers || publication)) return undefined;
    const project = publication?.project;
    const callOff = async () => {
      if (!project?.waiting) return;
      await now("call-off", { part, project: project.id, version: project.waiting.version });
      look();
    };
    return {
      onPart: (id) => {
        setPart(id);
        // While the one they want is still opening, nothing is on the stage, or the one from before.
        if (wanted.current && id !== wanted.current) return;
        setHere((was) => (was === id ? was : null));
        wanted.current = null;
      },
      look,
      open: here !== null && here === part,
      leave: () => setHere(null),
      button: (design) => (
        <PublishButton
          publication={publication}
          failure={failure}
          here={here === design.partId}
          says={design.title}
          assembles={design.assembles}
          films={design.films}
          actions={{
            open: () => setHere(design.partId),
            openWithout: async (what) => {
              await callOff();
              const { words } = await fetchPublishWords(design.partId);
              await keepPublishWords(design.partId, what === "video" ? { ...words, video: false } : { ...words, photos: words.photos?.filter((_, n) => n !== what) });
              setFailed(null);
              setHere(design.partId);
            },
            addScan: async () => {
              const { words } = await fetchPublishWords(design.partId);
              await keepPublishWords(design.partId, { ...words, scan: "in" });
              setHere(design.partId);
            },
            callOff,
            takeDown: () => question("take-down", { part: design.partId }),
            copy: writeText,
            visit: (address) => void openUrl(address).catch(() => {}),
            write: (about) => void openUrl(`mailto:hello@nurb.app?subject=${encodeURIComponent(about)}`).catch(() => {}),
            sendLink: design.sendLink,
            shared: design.shared,
            saveFiles: async () => {
              const { blob, filename } = await exportPublishable(design.partId);
              await saveToDownloads(filename, blob);
            },
            seen: () => setFailed(null),
          }}
        />
      ),
      question: (design, { part: made, after, finished, busy, say }) => (
        <AfterMade
          key={`${design.partId} ${after}`}
          part={made}
          title={design.title}
          after={after}
          finished={finished}
          busy={busy}
          say={say}
          ownName={person.email === null ? null : person.name}
          // Signed in, the site says it. Signed out, nurb remembers no page of theirs here.
          free={at?.part === design.partId ? standing(publication) === "none" : !signedIn}
          onPreview={async (built) => {
            // They have just said so, and can still change it on the screen.
            if (built) await fetchPublishWords(design.partId).then(({ words }) => keepPublishWords(design.partId, { ...words, built })).catch(() => {});
            setHere(design.partId);
          }}
        />
      ),
      address: (design) => (
        <PublishedAddress key={design.partId} partId={design.partId} title={design.title} publication={publication} onCopy={writeText} onVisit={(address) => void openUrl(address).catch(() => {})} />
      ),
      screen: (design) => (
        <PublishScreen
          partId={design.partId}
          buildId={design.buildId}
          picture={design.picture}
          unit={design.unit}
          system={design.system}
          notice={why?.part === design.partId ? why.says : undefined}
          by={person.email !== null && person.name ? person.shown || person.name : null}
          face={person.email !== null && person.name ? <MyFace name={person.shown || person.name} className="size-8 rounded-[4px] bg-raised" /> : undefined}
          publication={publication}
          doing={design.doing}
          onAsk={async (mark) => {
            setFailed(null);
            if (!publication?.project?.shown) willShowAddress(design.partId);
            try {
              await question("publish", { part: design.partId, mark });
            } catch (e) {
              const failure = e as Failure;
              setFailed({ part: design.partId, failure });
              if (failure.code === "paused") setHere(null);
              look();
              throw failure;
            }
          }}
          onAgent={design.onAgent}
          onMake={design.onMake}
          onLeave={() => setHere(null)}
        />
      ),
    };
  }, [person, offers, part, here, at, publication, failure, look, why]);
  const isOpen = useCallback(async () => {
    const next = await readPerson().catch(() => null);
    if (next) setPerson(next);
    return next !== null;
  }, []);
  return { publish, person, stands: publication, preview, isOpen };
}
