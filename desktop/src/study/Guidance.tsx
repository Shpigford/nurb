import { models } from "../../../study/public/models.mjs";
import { effortLeader, leader, modelKey, percent, provider, ranked } from "./evidence";
import { useStudy } from "./context";

export function useGuidance() {
  const { community, profile, count, open, offline, stale } = useStudy();
  const scores = community?.insights.all?.models;
  const favorite = leader(scores);
  const personal = profile?.count === count && leader(profile.insights.all.models, "personal");
  const suggested = !offline && !stale && leader(scores, "default");
  return {
    open,
    suggested: suggested && provider[suggested] !== "grok" ? provider[suggested] : "codex",
    onboarding(agent: string) {
      const best = ranked(scores).find(([key, s]) => provider[key] === agent && s.histories >= 5);
      return best && models[best[0]] + " · " + percent(best[1].rate) + " blind wins · " + best[1].seen + " picks";
    },
    hint(agent: string, category: string, value: string, active?: string) {
      const key = modelKey(agent, category === "model" ? value : active ?? "");
      if (!key) return;
      if (category === "thought_level" && effortLeader(community?.insights.all?.within, key) === value) {
        return <span className="mono-caption text-accent-ink" title="Leads in direct comparisons for this model">Preferred</span>;
      }
      if (category !== "model") return;
      const score = scores?.[key];
      const badge = key === personal ? "Your favorite" : key === favorite ? "Community favorite" : "";
      if (!score && !badge) return;
      return <span className="mono-caption flex items-center gap-2" title={score &&
        "Blind win rate across " + score.histories + " equally weighted histories and " + score.seen + " picks"}>
        {badge && <span className="font-medium text-accent-ink">{badge}</span>}
        {score && <span className="text-faint">{percent(score.rate)} · {score.seen} {score.seen === 1 ? "pick" : "picks"}</span>}
      </span>;
    },
  };
}
