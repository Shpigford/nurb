import { useIsDark } from "@nurb/ui"
import { absolute, type SystemOffer as Asked } from "./api"

/** The parts nurb asks about, with the place that is the same in all of them marked. The question and its two answers are in the chat. */
export default function SystemOffer({ offer }: { offer: Asked }) {
  const dark = useIsDark()
  return (
    <figure className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6">
      <img
        src={absolute(dark ? `${offer.picture}?theme=dark` : offer.picture)}
        alt="Your parts side by side"
        draggable={false}
        className="min-h-0 w-[min(860px,100%)] object-contain transition-opacity duration-300 starting:opacity-0 motion-reduce:transition-none"
      />
      <figcaption className="flex items-center gap-2 text-[15px] leading-[22px] text-ink">
        <span aria-hidden className="h-1 w-4 shrink-0 bg-[#2f62b8]" />
        {offer.shared}
      </figcaption>
    </figure>
  )
}
