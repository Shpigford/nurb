import clsx from "clsx"
import { useEffect, useState } from "react"
import { Button, Icon } from "@nurb/ui"
import { chooseFiner, type FinerNozzle, type FinerOffer } from "./api"

const section = "flex flex-col gap-3 border-b border-line-soft px-4 py-3.5"
const heading = "text-label font-semibold text-ink"
const words = "text-label font-normal text-ink-soft"

/** What the offer says, asked for once the rest of Print is there, so that never waits for it.
 * Undefined while it is on its way, and null when there is nothing to say. */
export function useFinerOffer(wanted: boolean, ready: boolean, about: string, ask: () => Promise<{ offer: FinerOffer | null }>) {
  const [got, setGot] = useState<{ about: string; offer: FinerOffer | null } | null>(null)
  useEffect(() => {
    if (!wanted || !ready || got?.about === about) return
    let live = true
    ask().then(
      ({ offer }) => live && setGot({ about, offer }),
      () => live && setGot({ about, offer: null })
    )
    return () => {
      live = false
    }
  }, [wanted, ready, about])
  return got?.about === about ? got.offer : undefined
}

/** Small letters come out sharper through a finer nozzle: one offer, and gone for good after a no.
 * Its room is there from the start, so nothing under it moves when the pictures arrive. */
export function FinerNozzleOffer({ finer, offer, all, projectId, part, onChosen }: {
  finer: FinerNozzle
  offer: FinerOffer | null | undefined
  /** Everything that prints is on this list, so there is no second plate. */
  all: boolean
  projectId: string
  /** Whose chat hears of the answer. */
  part?: string
  onChosen: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const count = finer.count
  const one = count === 1
  if (offer === null) return null
  const choose = async (choice: "yes" | "no") => {
    setBusy(true)
    setError(null)
    try {
      await chooseFiner(projectId, choice, count, part)
      onChosen()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "That did not change.")
    } finally {
      setBusy(false)
    }
  }
  return (
    <section aria-label="Sharper letters" aria-busy={!offer} className={clsx(section, "min-h-[259px]", !offer && "justify-center")}>
      {offer ? (
        <>
          <h2 className={heading}>
            {all && one ? "This part comes" : `${count} small ${one ? "part comes" : "parts come"}`} out sharper<br />with a {finer.nozzle} nozzle
          </h2>
          {offer.pictures ? (
            <div className="flex gap-2">
              {offer.pictures.map((picture, i) => {
                const nozzle = i ? finer.nozzle : finer.now
                return (
                  <figure key={nozzle} className="m-0 flex min-w-0 flex-1 flex-col gap-1">
                    <img src={picture} alt={`The letters as a ${nozzle} nozzle draws them`} className="aspect-[123/70] w-full rounded-[4px] object-cover" />
                    <figcaption className="text-xs leading-4 text-muted">{nozzle} nozzle</figcaption>
                  </figure>
                )
              })}
            </div>
          ) : null}
          <p className={words}>
            {all ? (one ? "It takes" : "They take") : one ? "On its own plate it takes" : "On their own plate they take"} {offer.longer} longer, with one nozzle change.
          </p>
          <div className="flex items-center gap-1">
            <Button variant="outline" className="h-8 flex-1 text-ink" disabled={busy} onClick={() => void choose("yes")}>Use a {finer.nozzle} for {one ? "this" : "these"}</Button>
            <Button variant="ghost" className="h-8 w-[88px]" disabled={busy} title="nurb won’t offer this for your printer again" onClick={() => void choose("no")}>No thanks</Button>
          </div>
          {error ? <p role="alert" className="text-xs leading-4 text-fail">{error}</p> : null}
        </>
      ) : (
        <p role="status" className="flex items-center justify-center gap-2 text-xs leading-4 text-muted">
          <Icon name="loader" className="motion-safe:animate-spin" /> Looking at the small letters…
        </p>
      )}
    </section>
  )
}

/** "Plate 3", "Plates 1 and 2" or "Plates 1-4". */
const platesNamed = (at: number[]) =>
  at.length === 1 ? `Plate ${at[0]}` : at.length === 2 ? `Plates ${at[0]} and ${at[1]}` : `Plates ${at[0]}-${at[at.length - 1]}`

/** Which plate takes which nozzle, once small letters have a plate of their own. */
export function TwoNozzles({ finer, nozzles, projectId, part, onChosen }: {
  finer: FinerNozzle
  /** The nozzle of each plate, in the order of the tabs. */
  nozzles: (string | null | undefined)[]
  projectId: string
  part?: string
  onChosen: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const on = (nozzle: string) => nozzles.flatMap((n, i) => (n === nozzle ? [i + 1] : []))
  const usual = on(finer.now)
  const small = on(finer.nozzle)
  const back = async () => {
    setBusy(true)
    setError(null)
    try {
      await chooseFiner(projectId, "back", finer.count, part)
      onChosen()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "That did not change.")
    } finally {
      setBusy(false)
    }
  }
  if (!small.length) return null
  return (
    <section aria-label="Nozzles" className={clsx(section, "gap-2")}>
      <h2 className={heading}>{usual.length ? "Two nozzles" : `Print with a ${finer.nozzle} nozzle`}</h2>
      {usual.length ? (
        <dl className="flex flex-col gap-1.5">
          {[[platesNamed(usual), finer.now], [`${platesNamed(small)}, small parts`, finer.nozzle]].map(([label, nozzle]) => (
            <div key={nozzle} className="flex justify-between gap-2">
              <dt className={words}>{label}</dt>
              <dd className="text-label text-ink">{nozzle} nozzle</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <p className={words}>Use plain filament {usual.length ? `on ${platesNamed(small).toLowerCase()}` : "for it"}. Wood, fiber and glitter can clog the {finer.nozzle}.</p>
      <button type="button" disabled={busy} onClick={() => void back()} className="text-label self-start rounded-[3px] text-accent-ink hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-40">
        {usual.length ? "Put them back on one nozzle" : `Go back to the ${finer.now} nozzle`}
      </button>
      {error ? <p role="alert" className="text-xs leading-4 text-fail">{error}</p> : null}
    </section>
  )
}
