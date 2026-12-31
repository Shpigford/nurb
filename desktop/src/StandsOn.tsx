import { useIsDark } from "@nurb/ui";
import type { ChatPart } from "./Chat";

/** Beside the chat of a new system of one's own that stands on somebody else's, until something is said: what it goes on. */
export default function StandsOn({ title, parts }: { title: string; parts?: ChatPart[] }) {
  const dark = useIsDark();
  const shown = parts?.filter((part) => part.thumbnail).sort((a, b) => Number(a.name === "fit_test") - Number(b.name === "fit_test"))[0];
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 px-6">
      {shown ? <img src={dark ? `${shown.thumbnail}&theme=dark` : shown.thumbnail!} alt="" draggable={false} className="max-h-[260px] max-w-[60%] object-contain" /> : null}
      <div className="flex max-w-[420px] flex-col gap-1 text-center">
        <h2 className="text-[28px] leading-[34px] font-semibold tracking-[-0.02em] text-balance text-ink">Your own system on {title}</h2>
        <p className="text-[15px] leading-[22px] text-pretty text-ink-soft">What you make holds on to this.</p>
      </div>
    </div>
  );
}
