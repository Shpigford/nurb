/** The photo somebody chose for themselves, kept small on this computer until others can see it: the site hands out no photo that is still being checked. */
const KEY = "nurb-own-photo";
const SIDE = 256;

export function ownPhoto(who: string): string | null {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY) ?? "null") as { who: string; photo: string } | null;
    return kept?.who === who ? kept.photo : null;
  } catch {
    return null;
  }
}

export function forgetPhoto() {
  try { localStorage.removeItem(KEY); } catch { /* It is only a convenience. */ }
}

export async function keepPhoto(who: string, photo: Blob) {
  forgetPhoto();
  const address = URL.createObjectURL(photo);
  try {
    const shot = new Image();
    shot.src = address;
    await shot.decode();
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIDE;
    // The middle of it, as the site cuts it.
    const side = Math.min(shot.naturalWidth, shot.naturalHeight);
    canvas.getContext("2d")!.drawImage(shot, (shot.naturalWidth - side) / 2, (shot.naturalHeight - side) / 2, side, side, 0, 0, SIDE, SIDE);
    localStorage.setItem(KEY, JSON.stringify({ who, photo: canvas.toDataURL("image/jpeg", 0.9) }));
  } catch {
    // A HEIC this system can't draw. Then their old one stays until the site has the new one.
  } finally {
    URL.revokeObjectURL(address);
  }
}
