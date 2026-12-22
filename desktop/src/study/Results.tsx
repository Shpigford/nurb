import { useEffect, useState, type ReactNode } from "react";
import { invoke } from "@tauri-apps/api/core";
import { emit } from "@tauri-apps/api/event";
import { Button, Icon } from "@nurb/ui";
import type { ConfigRow } from "../useModelPicker";
import { levels, models, versions } from "../../../study/public/models.mjs";
import { effortLeader, favoriteChoice, leader, percent, personalFavorite, provider, type Score, type Scores } from "./evidence";
import { useStudy } from "./context";
import { host } from "./session";
import reliability from "./reliability.json";

export type Access = {
  agents: { id: string; loggedIn: boolean | null }[];
  choose: (id: string) => void;
};

const note = "text-xs leading-4 text-muted";
const heading = "font-display text-[15px] leading-5 font-bold tracking-[-0.02em]";
const select = "h-7 rounded-[3px] border border-line bg-ground pr-1 pl-2 text-[13px] text-ink outline-none focus:border-accent";

function UseFavorite({ model, agents, choose }: Access & { model: string }) {
  const agent = provider[model];
  const [choice, setChoice] = useState<ReturnType<typeof favoriteChoice>>();
  const connected = agents.some(a => a.id === agent && a.loggedIn === true);
  const [status, setStatus] = useState("checking");
  useEffect(() => {
    if (!connected) return;
    let cancelled = false;
    void (async () => {
      try {
        const args = { agent, sessionId: null };
        const rows = agent === "claude"
          ? await invoke<ConfigRow[]>("chat_config", args)
          : await invoke<ConfigRow[]>("probe_chat_config", { ...args, path: (await invoke<[string, string]>("library_chat"))[0] });
        if (cancelled) return;
        const found = favoriteChoice(model, rows.find(row => row.category === "model")?.options ?? []);
        setChoice(found);
        setStatus(found ? "available" : "missing");
      } catch {
        if (!cancelled) setStatus("failed");
      }
    })();
    return () => { cancelled = true; };
  }, [agent, connected, model]);
  async function apply() {
    if (!choice) return;
    setStatus("saving");
    try {
      await invoke("set_chat_config", { agent, sessionId: null, category: "model", value: choice.value });
      choose(agent);
      void emit("agent-config").catch(() => {});
      setStatus("saved");
    } catch { setStatus("error"); }
  }
  if (!connected || status === "missing") return <p className={note}>This version isn’t available from your connected agents.</p>;
  if (status === "failed") return <p className={note}>Couldn’t check model availability.</p>;
  if (!choice) return <p className={note}>Checking availability…</p>;
  if (status === "saved") return <p role="status" className="flex items-center gap-1.5 text-xs leading-4 font-medium text-pass">
    <Icon name="check" />New chats use {choice.name}.
  </p>;
  return <Button variant="accent" size="md" disabled={status === "saving"} onClick={apply}>
    {status === "error" ? "Retry selection" : "Use " + choice.name + " for new chats"}
  </Button>;
}

function Rate({ score, weighted = false }: { score?: Score; weighted?: boolean }) {
  if (!score) return <span className="text-faint">–</span>;
  return <span className="study-rate">
    <strong>{percent(score.rate)}</strong>
    <small>{weighted ? score.histories + (score.histories === 1 ? " history" : " histories") + " · " + score.seen + (score.seen === 1 ? " pick" : " picks") : score.wins + " of " + score.seen}</small>
  </span>;
}

function Counts({ cell }: { cell?: { seen: number; wins: number } }) {
  return cell ? <span className="study-rate"><strong>{percent(cell.wins / cell.seen)}</strong>
    <small>{cell.wins} of {cell.seen}</small></span> : <span className="text-faint">–</span>;
}

function Block({ title, about, children }: { title?: ReactNode; about?: string; children: ReactNode }) {
  return <section className="flex flex-col gap-3">
    {title && <div className="flex flex-col gap-0.5">
      <h3 className={heading}>{title}</h3>
      {about && <p className={note}>{about}</p>}
    </div>}
    {children}
  </section>;
}

function Thinking({ scores, mine }: { scores?: Scores; mine?: Scores }) {
  return <Block title="Thinking levels" about="Only comparisons between settings of the same model count here.">
    <table className="study-table">
      <thead><tr><th>Requested level</th><th>Community</th><th>You</th></tr></thead>
      <tbody>{Object.entries(levels).map(([key, name]) => <tr key={key}>
        <td>{name}</td><td><Rate score={scores?.[key]} weighted /></td><td><Rate score={mine?.[key]} /></td>
      </tr>)}</tbody>
    </table>
  </Block>;
}

// What a tab says before it has anything to show, with the one way forward.
function Waiting({ title, children, action, onAction }: { title: string; children?: string; action?: string; onAction?: () => void }) {
  return <div className="m-auto flex max-w-[44ch] flex-col items-center gap-2 text-center">
    <h2 className="font-display text-[18px] leading-6 font-bold tracking-[-0.02em] text-balance">{title}</h2>
    {children && <p className="text-muted">{children}</p>}
    {action && <Button variant="accent" size="md" className="mt-2" onClick={onAction}>{action}</Button>}
  </div>;
}

export function Personal(access: Access) {
  const { profile, community, count, open, offline, reportFailed, refreshReport } = useStudy();
  if (!profile && offline) return <Waiting title="Connect to the internet to see your results" />;
  if (!profile && count >= 12) return reportFailed
    ? <Waiting title="Your picks are saved" action="Refresh your results" onAction={refreshReport}>Your results didn’t load.</Waiting>
    : <Waiting title="Counting picks…" />;
  if (!profile) return <Waiting title="See your breakdown after 12 picks" action={"Make " + (12 - count) + " more " + (12 - count === 1 ? "pick" : "picks")}
    onAction={() => open("vote")}>Compare two designs for the same object and choose the one you’d print. The model names stay hidden while you vote.</Waiting>;
  const group = profile.insights.all;
  const match = personalFavorite(profile, count);
  const best = match && group.models[match];
  const remaining = 50 - count;
  return <div className="flex flex-col gap-7">
    <section className="flex flex-col items-start">
      {profile.count !== count && <p className={note} role="status">
        Showing saved results for {profile.count} of {count} picks.{" "}
        {!offline && (reportFailed ? <button className="study-link" onClick={refreshReport}>Refresh results</button> : "Updating…")}
      </p>}
      <p className="text-caption text-muted">{match ? "Your favorite" : "Your picks"} · {profile.count} blind picks</p>
      <h2 className="mt-1.5 font-display text-[26px] leading-8 font-bold tracking-[-0.022em]">{match ? models[match] : remaining > 0 ? "Still gathering picks" : "No clear favorite yet"}</h2>
      <p className="mt-0.5 text-ink-soft">
        {best ? `You picked it ${best.wins} out of ${best.seen} times against other models.`
          : remaining > 0 ? `${remaining} more ${remaining === 1 ? "pick" : "picks"} to see if you have a clear favorite.`
          : "Keep voting to see if one model pulls ahead."}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
        {match && <UseFavorite key={match} model={match} {...access} />}
        <Button size="md" onClick={() => open("vote")}>Keep voting</Button>
        {count < 25 && <span className={note}>Compare thinking levels at 25 picks</span>}
      </div>
    </section>
    {profile.count >= 50 && !offline && <Block title="Your most picked prints">
      <ul className="grid grid-cols-4 gap-3">{profile.favorites.slice(0, 4).map(item => {
        const [key, level] = item.name.split(":");
        return <li key={item.id} className="min-w-0">
          <figure className="flex flex-col gap-2">
            <div className="study-plate"><span className="study-frame">
              <img alt={item.title} referrerPolicy="no-referrer" src={host + "/models/" + item.id + "-0.webp?v=2"} />
            </span></div>
            <figcaption className="flex flex-col">
              <span className="truncate font-semibold">{models[key]}</span>
              <span className={note + " truncate"}>{item.title} · {levels[level]}</span>
            </figcaption>
          </figure>
        </li>;
      })}</ul>
    </Block>}
    {profile.count >= 25 && <Thinking scores={community?.insights.all?.direct} mine={group.direct} />}
    <Block title="Your picks by model and setting">
      <table className="study-table">
        <thead><tr><th>Model</th>{Object.values(levels).map(level => <th key={level}>{level}</th>)}</tr></thead>
        <tbody>{Object.keys(models).map(key => <tr key={key}>
          <td>{models[key]}</td>
          {Object.keys(levels).map(level => <td key={level}><Rate score={group.configs[key + ":" + level]} /></td>)}
        </tr>)}</tbody>
      </table>
    </Block>
  </div>;
}

export function Results() {
  const { community, profile, offline, stale, open } = useStudy();
  const [scope, setScope] = useState("all");
  const [level, setLevel] = useState("");
  const group = community?.insights[scope];
  const mine = profile?.insights[scope];
  const scopes: Record<string, string> = { all: "All objects", functional: "Functional", decorative: "Decorative" };
  for (const [id, object] of Object.entries(community?.objects ?? {})) scopes[id] = object.title;
  const score = (key: string, data: typeof group | undefined) => level ? data?.configs[key + ":" + level] : data?.models[key];
  const top = !level && leader(group?.models);
  const ordered = Object.keys(models).sort((a,b) => (score(b, group)?.rate ?? -1) - (score(a, group)?.rate ?? -1));
  const when = community && new Date(community.updated).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  return <div className="flex flex-col gap-7">
    <Block>
      <div className="flex flex-wrap items-center gap-2">
        <select className={select} aria-label="Object" value={scope} onChange={e => setScope(e.target.value)}>
          {Object.entries(scopes).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
        <select className={select} aria-label="Thinking level" value={level} onChange={e => setLevel(e.target.value)}>
          <option value="">All thinking levels</option>
          {Object.entries(levels).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
        <p className="text-caption ml-auto text-muted">{when ? (offline || stale ? "Saved " : "Updated ") + when : offline || stale ? "No saved community results" : "Updating…"}</p>
      </div>
      {top && <h3 className={heading + " mt-2"}>{models[top]} leads for {scopes[scope].toLowerCase()}</h3>}
      <table className="study-table">
        <thead><tr><th>Model</th><th>Study checks</th><th>Community</th><th>You</th></tr></thead>
        <tbody>{ordered.map(key => {
          const effort = !level && effortLeader(group?.within, key);
          return <tr key={key}>
            <td>{models[key]}{effort && <small>{levels[effort]} leads head-to-head</small>}</td>
            <td><Counts cell={reliability.study[versions[key] as keyof typeof reliability.study]} /></td>
            <td><Rate score={score(key, group)} weighted /></td>
            <td><Rate score={score(key, mine)} /></td>
          </tr>;
        })}</tbody>
      </table>
      {!profile && <button className="study-link self-start" onClick={() => open("vote")}>Unlock your column with 12 picks →</button>}
      <div className={note + " flex max-w-[84ch] flex-col gap-1.5"}>
        <p>Study checks show how often a run produced an eligible print. These totals cover all audited runs, regardless of filters. Prompts and settings vary by model.</p>
        <p>Each anonymous voting history counts equally. {level ? "A setting includes all its opponents." : "Model rates exclude same-model pairs."} Only A and B picks count. Small samples can swing quickly.</p>
      </div>
    </Block>
    <Thinking scores={group?.direct} mine={mine?.direct} />
    <details className="study-details border-t border-line-soft pt-4">
      <summary><Icon name="chevron-down" />Technical benchmarks · Other model versions</summary>
      <div className="mt-3 flex flex-col gap-3">
        <p className={note + " max-w-[84ch]"}>First-attempt passes across the six Nurb benchmark tasks, pooled across settings and harness revisions. These versions differ from the study lineup.</p>
        <table className="study-table"><tbody>{Object.entries(reliability.benchmarks).map(([key, cell]) => <tr key={key}>
          <td className="font-mono text-xs">{key}</td><td><Counts cell={cell} /></td>
        </tr>)}</tbody></table>
      </div>
    </details>
  </div>;
}
