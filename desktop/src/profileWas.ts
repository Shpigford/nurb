/** Who had a profile on this computer, for the moment nobody is signed in or nurb.app doesn't answer. */
export type ProfileWas = { name: string; about: string; /** Others could see it when nurb looked last. */ open?: boolean; /** They signed out here themselves. */ left?: boolean };

const KEY = "nurb-profile";
const OPENED = "nurb-profile-opened";
const read = (key: string) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key: string, value: string) => { try { localStorage.setItem(key, value); } catch { /* It is only a convenience. */ } };

export function profileWas(): ProfileWas | null {
  try {
    return JSON.parse(read(KEY) ?? "null") as ProfileWas | null;
  } catch {
    return null;
  }
}
export const remember = (was: ProfileWas) => write(KEY, JSON.stringify(was));
/** Signed out here: that there is a profile stays known, and nothing it says. */
export const leave = () => { const was = profileWas(); if (was) remember({ name: was.name, about: "", left: true }); };

/** Has somebody looked at Profile once? Until then it says "New". */
export const wasOpened = () => read(OPENED) !== null;
export const opened = () => write(OPENED, "1");
