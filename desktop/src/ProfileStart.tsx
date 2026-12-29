import { useState, type ReactNode } from "react";
import { Button, Icon, useIsDark } from "@nurb/ui";
import { link } from "@nurb/workbench/ToolFields";
import bench from "./example/bench.webp";
import built1 from "./example/built-1.webp";
import built2 from "./example/built-2.webp";
import chest from "./example/tea-chest.webp";
import chestDark from "./example/tea-chest-dark.webp";
import lamp from "./example/lamp.webp";
import lampDark from "./example/lamp-dark.webp";
import Letter from "./Letter";
import { signIn, signOut, type Person } from "./people";
import { profileWas } from "./profileWas";

const words = "text-[17px] leading-[26px] text-pretty text-ink-soft";
const low = `${link} text-[15px]! leading-[22px]! font-normal! text-ink! decoration-ink!`;

/** Before there is a profile: what one is, on an example, and the way to one. Also for somebody who stopped before the name, or signed out here. */
export default function ProfileStart({ person }: { person: Person }) {
  const [error, setError] = useState("");
  const run = (work: Promise<void>) => { setError(""); work.catch((e) => setError(String(e))); };
  const was = person.email === null ? profileWas() : null;
  const at = person.email !== null ? "half" : was ? "out" : "new";
  return (
    <div className="grid min-h-full grid-cols-[380px_minmax(0,1fr)] gap-9 @min-[1250px]:grid-cols-[440px_minmax(0,1fr)] @min-[1250px]:gap-[72px]">
      <div className="flex flex-col items-start pt-9 @min-[1250px]:pt-[88px]">
        <h1 className="font-display text-[36px] leading-10 font-bold tracking-[-0.03em] text-ink @min-[1250px]:text-[44px] @min-[1250px]:leading-[48px]">
          {at === "half" ? "One step left: your name" : at === "out" ? "Sign in to your profile" : "Share your designs, see what others build"}
        </h1>
        <div className="pt-6 @min-[1250px]:pt-7">
          {at === "half" ? <p className={words}>You’re signed in as <span className="wrap-anywhere">{person.email}</span>. Pick a name, and you have a profile.</p>
            : at === "out" ? <p className={words}>{was?.left ? "You signed out on this computer. Your profile is still on nurb.app, just as you left it." : "You’re signed out on this computer. Sign in, and your profile is back here."}</p>
            : <ul className="flex flex-col gap-2 text-[16px] leading-6 text-ink">{["A profile with your name and your designs", "Others get the plans and can build them too", "You get to see their photos"].map((one) => <li key={one} className="flex items-center gap-[11px]"><Icon name="check" className="size-[13px]! shrink-0 text-pass" />{one}</li>)}</ul>}
        </div>
        {at === "out" ? null : (
          <div className="pt-6 @min-[1250px]:pt-7">
            <p className="text-[16px] leading-6 font-semibold text-ink">Nothing is public until you publish it.</p>
            {at === "new" ? <p className="pt-[3px] text-[15px] leading-[22px] text-ink-soft">It’s free. All you need is an email address and a name.</p> : null}
          </div>
        )}
        <Button variant="accent" className="mt-6 h-12! px-[22px]! text-[16px]! @min-[1250px]:mt-7" onClick={() => run(signIn(at !== "out"))}>
          {at === "half" ? "Pick your name" : at === "out" ? "Sign in" : "Create your profile"}
        </Button>
        <p className="pt-3.5 text-[15px] leading-[22px] text-ink-soft">
          {at === "half" ? <>Not you? <button type="button" className={low} onClick={() => run(signOut(false))}>Sign out</button></>
            : at === "out" ? <>New here? <button type="button" className={low} onClick={() => run(signIn(true))}>Create your profile</button></>
            : <>Already have one? <button type="button" className={low} onClick={() => run(signIn())}>Sign in</button></>}
        </p>
        {error ? <p role="alert" className="pt-2 text-[14px] leading-5 text-fail">{error}</p> : null}
      </div>
      <Example />
    </div>
  );
}

function Example() {
  const dark = useIsDark();
  const tile = "aspect-[1/.46] w-full rounded-[6px] @min-[1250px]:aspect-[1/.66]";
  const thing = (picture: string, title: string, line: string, note?: string) => (
    <li key={picture} className="flex min-w-0 flex-col gap-[7px]">
      {note ? <img src={picture} alt="" draggable={false} className={`${tile} object-cover`} /> : <span className={`${tile} relative border border-panel-edge bg-ground`}><img src={picture} alt="" draggable={false} className="absolute inset-0 m-auto h-[78%] w-[74%] object-contain" /></span>}
      <span className="flex flex-col">
        <span className="truncate text-[15px] leading-[22px] font-semibold text-ink">{title}</span>
        <span className="truncate text-[13px] leading-[19px] text-on-stage-muted">{line}</span>
        {note ? <span className="truncate text-[14px] leading-5 text-ink-soft">{note}</span> : null}
      </span>
    </li>
  );
  const row = (title: string, things: ReactNode) => (
    <section className="flex flex-col gap-2.5">
      <h3 className="font-display text-[19px] leading-6 font-semibold tracking-[-0.01em] text-ink">{title}</h3>
      <ul className="grid grid-cols-3 gap-4 @min-[1250px]:gap-5">{things}</ul>
    </section>
  );
  return (
    <figure aria-label="An example of a profile" className="min-w-0">
      <div className="overflow-hidden rounded-[12px] border border-panel-edge shadow-[var(--shadow-panel)]">
        <div className="flex h-[38px] items-center justify-between border-b border-line bg-raised px-4 text-[13px] leading-[18px] text-ink-soft">
          <span className="flex items-center gap-2"><Icon name="link" className="size-[11px]! text-muted" />nurb.app/@tilly-mallet</span>
          <b className="font-semibold">Example</b>
        </div>
        <div className="flex flex-col gap-[18px] p-6 @min-[1250px]:gap-[26px] @min-[1250px]:px-8 @min-[1250px]:pt-[26px] @min-[1250px]:pb-10">
          <div className="flex items-center gap-4">
            <Letter name="Tilly" className="size-[60px] rounded-[6px] border border-panel-edge bg-ground @min-[1250px]:size-[76px]" />
            <div className="min-w-0">
              <h2 className="font-display text-[26px] leading-[30px] font-bold tracking-[-0.03em] text-ink @min-[1250px]:text-[32px] @min-[1250px]:leading-9">Tilly Mallet</h2>
              <p className="pt-0.5 text-[15px] leading-[22px] text-ink-soft">I make things for a very small apartment.</p>
            </div>
          </div>
          {row("Designed by Tilly", <>{thing(bench, "Hall bench", "Saw and drill")}{thing(dark ? chestDark : chest, "Tea chest", "Laser cutter")}{thing(dark ? lampDark : lamp, "Desk lamp", "Laser cutter, 3D printer")}</>)}
          {row("Built by others", <>{thing(built1, "Hall bench", "Built by Bea Dowel", "“Holds four pairs.”")}{thing(built2, "Hall bench", "Built by Mo Rivet", "“One shelf less, so boots fit.”")}</>)}
        </div>
      </div>
      <figcaption className="pt-2.5 text-[14px] leading-5 text-on-stage-muted">Tilly is made up. Yours looks like this, with your things on it.</figcaption>
    </figure>
  );
}

/** A profile with nothing on it, and nothing here that could go on it. */
export function Bare({ designs, onNewPart, onFind }: { /** There are some, and nurb.app takes nothing from this version of nurb. */ designs: boolean; onNewPart: () => void; onFind: () => void }) {
  const dark = useIsDark();
  const card = (picture: string, title: string, says: string, button: ReactNode) => (
    <section aria-label={title} className="flex flex-1 overflow-hidden rounded-[12px] border border-panel-edge bg-ground">
      <div className="flex h-[220px] w-[42%] shrink-0 items-center justify-center border-r border-line"><img src={picture} alt="" draggable={false} className="h-[77%] w-[78%] object-contain" /></div>
      <div className="flex min-w-0 flex-1 flex-col items-start justify-center px-7">
        <h3 className="font-display text-[20px] leading-[26px] font-semibold tracking-[-0.01em] text-ink">{title}</h3>
        <p className="pt-1 pb-4 text-[15px] leading-[22px] text-pretty text-ink-soft">{says}</p>
        {button}
      </div>
    </section>
  );
  const big = "h-[42px]! px-[18px]! text-[15px]!";
  return (
    <div className="pt-7">
      <h2 className="font-display text-[28px] leading-[34px] font-bold tracking-[-0.02em] text-ink">{designs ? "Your profile is ready. Update nurb to publish your designs." : "Your profile is ready. Now make the first thing for it."}</h2>
      <div className="flex gap-6 pt-5">
        {card(bench, "New part", "Say what you want to make, and nurb designs it for the tools you have.", <Button variant="accent" className={big} onClick={onNewPart}>New part</Button>)}
        {card(dark ? lampDark : lamp, "Build something from Find", "Then say how it went. That goes on your profile too.", <Button className={big} onClick={onFind}>Find something to make</Button>)}
      </div>
    </div>
  );
}
