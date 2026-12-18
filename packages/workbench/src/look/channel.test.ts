// @vitest-environment node
import { expect, test } from "vitest"
import { b64, call, canJoin, Greeting, hex, joinToken, readLink, sharedKey, type Channel, type Link } from "./channel"

const link: Link = { room: new Uint8Array(32).fill(7), secret: new Uint8Array(32).fill(9) }

/** The computer's end, from the same steps taken in the other order. */
export async function answer(link: Link, first: Uint8Array<ArrayBuffer>) {
  const greeting = await Greeting.start(link)
  const theirs = first.slice(0, 32)
  await greeting.publicKey(theirs)
  await greeting.check(first.slice(32))
  const mine = (await crypto.subtle.generateKey({ name: "X25519" }, false, ["deriveBits"])) as CryptoKeyPair
  const out = new Uint8Array(await crypto.subtle.exportKey("raw", mine.publicKey))
  await greeting.publicKey(out)
  await greeting.shared(mine.privateKey, theirs)
  const proof = await greeting.proof()
  const [hears, says] = await greeting.split()
  return { second: new Uint8Array([...out, ...proof]), hears, says }
}

const said = (kind: number, body: Uint8Array | string) =>
  new Uint8Array([kind, ...(typeof body === "string" ? new TextEncoder().encode(body) : body)])

async function joined(): Promise<{ guest: Channel; computer: Awaited<ReturnType<typeof answer>> }> {
  const greeting = await call(link)
  expect(greeting.first.length).toBe(48)
  const computer = await answer(link, greeting.first)
  return { guest: await greeting.second(computer.second), computer }
}

test("the secret makes the same token and key the computer works out", async () => {
  // The same two are in desktop/src-tauri/src/phone/look_tests.rs.
  expect(await joinToken(link)).toBe("B1VANntc6xreILRMqsu1Jv6yA0NKRnVkrP6h_8fK8PI")
  expect(hex(await sharedKey(link))).toBe("363263688c4841ac747975021a7ccde47a7b99f65a36d532edd319a166ec7ccf")
})

test("a link is read whole or not at all", () => {
  const whole = `#1.${b64(link.room)}.${b64(link.secret)}`
  expect(readLink(whole)).toEqual(link)
  for (const wrong of ["", "#", whole.slice(0, -1), whole + ".x", whole.replace("#1", "#2"), whole.replace(".", "")]) {
    expect(readLink(wrong)).toBeNull()
  }
})

test("both ends hear each other, in pieces or whole", async () => {
  expect(await canJoin()).toBe(true)
  const { guest, computer } = await joined()
  const heard = new TextDecoder().decode(await computer.hears.open(await guest.seal({ op: "here" })))
  expect(heard).toBe('\0{"op":"here"}')
  expect(await guest.open(await computer.says.seal(said(1, '{"ev":')))).toBeNull()
  expect(await guest.open(await computer.says.seal(said(0, '"end"}')))).toEqual({ json: { ev: "end" } })
  expect(await guest.open(await computer.says.seal(said(2, new Uint8Array([0, 0, 0, 0, 5, 6]))))).toEqual({ piece: new Uint8Array([5, 6]) })
})

test("a repeated or altered frame does not open", async () => {
  const { guest, computer } = await joined()
  const frame = await computer.says.seal(said(0, "{}"))
  await guest.open(frame)
  await expect(guest.open(frame)).rejects.toThrow()
  const other = await joined()
  const altered = await other.computer.says.seal(said(0, "{}"))
  altered[0] ^= 1
  await expect(other.guest.open(altered)).rejects.toThrow()
})

test("someone without the secret, or in another room, gets no answer", async () => {
  const { first } = await call({ ...link, secret: new Uint8Array(32).fill(8) })
  await expect(answer(link, first)).rejects.toThrow()
  const { first: elsewhere } = await call({ ...link, room: new Uint8Array(32).fill(1) })
  await expect(answer(link, elsewhere)).rejects.toThrow()
})
