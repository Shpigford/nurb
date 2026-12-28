// The app asks GitHub for its updates anyway, and most of what setup downloads is there.
const SITE = "https://github.com/favicon.ico";

/** Calls `go` once the internet has been away and is back. With a site that is blocked but an internet that
    works it stays quiet, because trying again would end the same way. Returns how to stop watching. */
export function whenBackOnline(go: () => void, ask: () => Promise<unknown> = () => fetch(SITE, { mode: "no-cors", cache: "no-store" }), every = 5000): () => void {
  let away = false;
  let done = false;
  const timer = setInterval(() => {
    ask().then(
      () => {
        if (done || !away) return;
        stop();
        go();
      },
      () => {
        away = true;
      },
    );
  }, every);
  const stop = () => {
    done = true;
    clearInterval(timer);
  };
  return stop;
}
