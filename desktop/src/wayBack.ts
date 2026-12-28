/** Long enough to read that the phone is connected. */
const READ = 1500;

/** Leads back once the phone is there that somebody went to Settings to connect from the middle of something else. */
export function wayBack(go: () => void) {
  let waiting = false;
  let soon: ReturnType<typeof setTimeout> | undefined;
  return {
    /** They left for Settings. */
    left() {
      waiting = true;
    },
    /** How many phones are connected now. */
    phones(count: number) {
      if (!count || !waiting) return;
      waiting = false;
      soon = setTimeout(go, READ);
    },
    stop: () => clearTimeout(soon),
  };
}
