import { effortLeader, leader, modelKey, onboardingResult, percent, personalFavorite, pickerStudy, provider } from "./evidence";
import { useStudy } from "./context";

export function useGuidance() {
  const { community, profile, count, open, offline, stale } = useStudy();
  const scores = offline || stale ? undefined : community?.insights.all?.models;
  const favorite = leader(scores);
  const personal = personalFavorite(profile, count);
  const suggested = leader(scores, "default");
  return {
    open,
    suggested: suggested && provider[suggested] !== "grok" ? provider[suggested] : "codex",
    onboarding(agent: string) {
      return onboardingResult(agent, scores);
    },
    hint(agent: string, category: string, value: string, active?: string) {
      if (category === "thought_level") {
        const key = modelKey(agent, active ?? "");
        if (key && effortLeader(community?.insights.all?.within, key) === value) {
          return <span className="mono-caption text-accent-ink" title="Leads in direct comparisons for this model">Preferred</span>;
        }
      }
      if (category !== "model") return;
      const study = pickerStudy(agent, value);
      if (!study) return;
      const { key, tested } = study;
      const score = scores?.[key];
      const badge = key === personal ? "Your favorite" : key === favorite ? "Community favorite" : "";
      if (!score && !badge) return;
      const title = [
        tested && `The study used Claude ${tested}. Your plan determines the version.`,
        score && `Blind win rate across ${score.histories} equally weighted histories and ${score.seen} picks.`,
      ].filter(Boolean).join(" ");
      return <span className="mono-caption flex items-center gap-2" title={title}>
        {badge && <span className="font-medium text-accent-ink">{badge}</span>}
        {tested && <span className="text-muted">{tested.split(" ").pop()} in study</span>}
        {score && <span className="text-muted">{percent(score.rate)}{!badge && ` · ${score.seen} ${score.seen === 1 ? "pick" : "picks"}`}</span>}
      </span>;
    },
  };
}
