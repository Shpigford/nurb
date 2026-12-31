/** Asks again until there is an answer: after a second, then after twice as long each time, and at most ten minutes later.
 *  Right after the start the engine, the internet or the site may not be there yet. Returns what ends it. */
export function untilAnswered(ask: () => Promise<boolean>, after = (ms: number, work: () => void) => { const timer = setTimeout(work, ms); return () => clearTimeout(timer); }): () => void {
  let live = true;
  let off = () => {};
  const go = (wait: number) => {
    void ask().catch(() => false).then((answered) => {
      if (live && !answered) off = after(wait, () => go(Math.min(wait * 2, 600_000)));
    });
  };
  go(1000);
  return () => {
    live = false;
    off();
  };
}
