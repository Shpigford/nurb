import { useCallback, useEffect, useRef, useState } from "react";
import { compatible, reachedGoal, sameRoster, type Choice, type Community, type Hand, type Profile } from "./evidence.ts";

export const host = "https://study.nurb.app";
export type Tab = "vote" | "personal" | "results";
const saved = "nurb.study.";
const ticketKey = saved + "ticket";
const countKey = saved + "picks";

function cached<T extends Community | Profile>(key: "results" | "profile") {
  try {
    const data = JSON.parse(localStorage.getItem(saved + key) ?? "null");
    if (compatible(data, key)) return data as T;
  } catch { /* Ignore an unreadable snapshot. */ }
}

async function request<T>(path: string, body?: object) {
  const response = await fetch(host + "/api/" + path, {
    credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(15000),
    ...(body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  if (!response.ok) throw Error("Study unavailable");
  return await response.json() as T;
}

export function useStudySession() {
  const [tab, open] = useState<Tab | null>(null);
  const [dismissed, setDismissed] = useState(() => !!localStorage.getItem(saved + "dismissed"));
  const [community, setCommunity] = useState(() => cached<Community>("results"));
  const [profile, setProfile] = useState(() => cached<Profile>("profile"));
  const [hand, setHand] = useState<Hand>();
  const [offline, setOffline] = useState(!navigator.onLine);
  const [stale, setStale] = useState(!!community);
  const [outdated, setOutdated] = useState(false);
  const [reportFailed, setReportFailed] = useState(false);
  const [attempt, retry] = useState(0);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const working = useRef(false);
  const count = hand?.total ?? (Number(localStorage.getItem(countKey)) || profile?.count || 0);
  const ticket = hand?.ticket ?? localStorage.getItem(ticketKey);
  const card = hand?.cards[hand.votes.length];

  useEffect(() => {
    let disposed = false;
    let pending = false;
    const refresh = async () => {
      if (disposed || pending || document.hidden) return;
      if (!navigator.onLine) return setOffline(true);
      setOffline(false);
      pending = true;
      try {
        const data = await request<Community>("community");
        if (disposed) return;
        if (data?.versions && !sameRoster(data)) {
          setOutdated(true);
          return;
        }
        if (!compatible(data, "results")) throw Error("Unavailable results");
        setOutdated(false);
        setCommunity(data);
        setStale(false);
        setFailed(false);
        localStorage.setItem(saved + "results", JSON.stringify(data));
      } catch {
        if (!disposed) setStale(true);
      } finally { pending = false; }
    };
    const disconnect = () => setOffline(true);
    const reconnect = () => {
      setOffline(false);
      setFailed(false);
      void refresh();
    };
    const timer = window.setInterval(refresh, 60000);
    window.addEventListener("offline", disconnect);
    window.addEventListener("online", reconnect);
    document.addEventListener("visibilitychange", refresh);
    void refresh();
    return () => {
      disposed = true;
      clearInterval(timer);
      window.removeEventListener("offline", disconnect);
      window.removeEventListener("online", reconnect);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  // A slow report must never hold up the next vote. Coalesce quick picks and
  // ignore a late response for a previous count or ticket.
  useEffect(() => {
    if (offline || outdated || !ticket || count < 12 || profile?.count === count) return;
    let cancelled = false;
    setReportFailed(false);
    const timer = window.setTimeout(async () => {
      try {
        const report = await request<Profile>("profile", { ticket, breakdown: true });
        if (cancelled) return;
        if (!compatible(report, "profile") || report.count !== count) throw Error("Unavailable report");
        setProfile(report);
        localStorage.setItem(saved + "profile", JSON.stringify(report));
      } catch {
        if (!cancelled) setReportFailed(true);
      }
    }, tab === "vote" ? 800 : 0);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [count, ticket, profile, offline, outdated, tab, attempt]);

  // Re-read the deal on retry. A lost acknowledgement may already have
  // committed a ballot, so never transfer an old choice to a new pair.
  const play = useCallback(async (choice?: Choice) => {
    if (working.current || offline || outdated || !navigator.onLine || (choice && !card)) return;
    working.current = true;
    setBusy(true);
    setFailed(false);
    try {
      let next: Hand;
      if (choice && hand) {
        await request("pick", { ticket: hand.ticket, position: hand.votes.length, choice });
        const picked = choice === "A" || choice === "B";
        next = { ...hand, votes: [...hand.votes, choice], total: hand.total + Number(picked) };
      } else {
        next = await request<Hand>("play", { ticket, continuous: true });
      }
      localStorage.setItem(ticketKey, next.ticket);
      localStorage.setItem(countKey, String(next.total));
      setHand(next);
      if (reachedGoal(count, next.total)) open(active => active === "vote" ? "personal" : active);
      if (next.total < 12 && profile) {
        setProfile(undefined);
        localStorage.removeItem(saved + "profile");
      }
    } catch {
      setHand(undefined);
      setFailed(true);
    } finally {
      working.current = false;
      setBusy(false);
    }
  }, [hand, card, count, ticket, offline, outdated, profile]);

  const start = useCallback(() => {
    if (!card && !failed) void play();
  }, [card, failed, play]);

  const dismiss = () => {
    setDismissed(true);
    localStorage.setItem(saved + "dismissed", "1");
  };
  return { tab, open, dismissed, dismiss, count, card, stale, outdated, reportFailed, refreshReport: () => retry(n => n + 1),
    community: outdated ? undefined : community, profile: outdated ? undefined : profile,
    busy, offline, failed, play, start };
}
