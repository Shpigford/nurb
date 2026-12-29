import { useCallback, useEffect, useState } from "react";
import { openUrl } from "@tauri-apps/plugin-opener";
import { Button } from "@nurb/ui";
import { fetchOnHandList } from "@nurb/workbench/api";
import { useLive } from "@nurb/workbench/live";
import { about, useConnecting } from "@nurb/workbench/onHand";
import { bring, connect, disconnect } from "./onHand";
import { RowAction, said } from "./SettingRows";

type List = Awaited<ReturnType<typeof fetchOnHandList>>;

/** The other app's list of what somebody owns. Null while nurb has no such thing, or before the engine answered. */
export function useOnHandList(): List {
  const [list, setList] = useState<List>(null);
  const load = useCallback(() => void fetchOnHandList().then(setList, () => {}), []);
  useEffect(load, [load]);
  useLive((event) => { if (event.kind === "workshop" || !event.id) load(); });
  return list;
}

function useAct() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const act = (run: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    run().catch((e) => setError(e?.says ?? said(e))).finally(() => setBusy(false));
  };
  return { busy, act, error: error ? <p role="alert" className="text-[13px] leading-[18px] text-fail">{error}</p> : null };
}

/** Under nurb's own hardware: another app can keep the list instead. One line for somebody who said no. */
export function OnHandOffer({ list }: { list: NonNullable<List> }) {
  const { start, label, says } = useConnecting(connect);
  if (list.dismissed) {
    return (
      <div className="flex flex-col gap-1 pt-3">
        <p className="flex items-baseline justify-between gap-3 text-[13px] leading-[18px] text-ink-soft">
          {list.name} knows what’s in every drawer.
          <RowAction onClick={start}>{label(`Connect ${list.name}`)}</RowAction>
        </p>
        {says}
      </div>
    );
  }
  return (
    <section aria-label={list.name} className="mt-4 flex flex-col gap-3 rounded-[6px] bg-stage p-4">
      <div className="flex items-center gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="text-[14px] leading-5 font-semibold text-ink">Know what’s in every drawer</h3>
          <p className="text-[13px] leading-[18px] text-pretty text-ink-soft">{about(list.name)}</p>
        </div>
        <Button className="shrink-0" onClick={start}>{label(`Connect ${list.name}`)}</Button>
      </div>
      {says}
    </section>
  );
}

/** In place of nurb's own hardware, while the other app's list counts. */
export function OnHandList({ list }: { list: NonNullable<List> }) {
  const { busy, act, error } = useAct();
  const { start, label, says } = useConnecting(connect);
  const [leaving, setLeaving] = useState(false);
  const lost = list.state === "lost";
  const title = leaving ? `Disconnect ${list.name}?` : lost ? `${list.name} isn’t connected any more` : `Your parts are in ${list.name}`;
  const note = leaving
    ? `Projects that keep parts there stay in ${list.name} until you remove them there, and what was taken off can’t be undone in nurb any more.`
    : lost
    ? "nurb can’t see what you have. Connect again, or go back to the list that nurb keeps itself."
    : `${list.parts != null ? `${list.parts} ${list.parts === 1 ? "part" : "parts"}. ` : list.quiet ? `nurb can’t reach ${list.name} right now. ` : ""}nurb’s own list is put away until you disconnect.`;
  return (
    <section aria-label={title} className="flex flex-col gap-3 rounded-[6px] border border-line p-4">
      <div className="flex items-center gap-6">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="text-[14px] leading-5 font-semibold text-ink">{title}</h3>
          <p className="text-[13px] leading-[18px] text-pretty text-ink-soft">{note}</p>
        </div>
        <div className="flex shrink-0 gap-2">
          {leaving ? <Button onClick={() => setLeaving(false)}>Cancel</Button> : lost ? <Button variant="ink" onClick={start}>{label("Connect again")}</Button> : <Button variant="ink" onClick={() => act(() => openUrl(list.site))}>Open</Button>}
          <Button variant={leaving ? "ink" : undefined} disabled={busy} onClick={() => (lost || leaving ? act(disconnect) : setLeaving(true))}>{lost ? "Use nurb’s own list" : "Disconnect"}</Button>
        </div>
      </div>
      {list.bring && !leaving ? (
        <p className="flex items-baseline justify-between gap-3 border-t border-line-soft pt-3 text-[13px] leading-[18px] text-ink-soft">
          Send your {list.bring} {list.bring === 1 ? "thing" : "things"} from nurb to {list.name}? They wait there until you keep them.
          <RowAction wanted disabled={busy} onClick={() => act(bring)}>Send them</RowAction>
        </p>
      ) : list.waits && !leaving ? (
        <p className="flex items-baseline justify-between gap-3 border-t border-line-soft pt-3 text-[13px] leading-[18px] text-ink-soft">
          Your list from nurb is in {list.name}. Say there what you want to keep.
          <RowAction wanted onClick={() => act(() => openUrl(list.waits!))}>Look at it</RowAction>
        </p>
      ) : null}
      {says ?? error}
    </section>
  );
}
