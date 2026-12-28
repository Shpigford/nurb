import { invoke } from "@tauri-apps/api/core";

/** Calls `go` once the internet has been away and is back. With a site that is blocked but an internet that
    works it stays quiet, because trying again would end the same way. Returns how to stop watching. */
export function whenBackOnline(go: () => void, ask = () => invoke<boolean>("online"), every = 5000): () => void {
  let away = false;
  let done = false;
  const timer = setInterval(() => {
    ask().then((there) => {
      if (!there) away = true;
      if (!there || !away || done) return;
      stop();
      go();
    }, () => {});
  }, every);
  const stop = () => {
    done = true;
    clearInterval(timer);
  };
  return stop;
}
