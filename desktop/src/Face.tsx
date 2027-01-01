import { createContext, useContext, useState } from "react";
import Letter from "./Letter";
import { otherPicture } from "./others";

/** The photo somebody chose, or the first letter of their name cut out of wood. */
export default function Face({ name, face, of = "me", className }: { name: string; /** For `otherPicture`, or a photo they have just picked. */ face: string | null; /** Whose it is, the first half of `otherPicture`. */ of?: string; className: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  return face && failed !== face ? <img src={/^(blob|data):/.test(face) ? face : otherPicture(of, face)} alt="" draggable={false} onError={() => setFailed(face)} className={`shrink-0 object-cover ${className}`} /> : <Letter name={name} className={className} />;
}

/** The person's own photo, wherever they are shown themselves: also one that others can't see yet. */
export const OwnFace = createContext<string | null>(null);
export function MyFace({ name, className }: { name: string; className: string }) {
  return <Face name={name} face={useContext(OwnFace)} className={className} />;
}
