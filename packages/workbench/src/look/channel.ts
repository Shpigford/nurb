// A guest's end of an invitation to look at one part: the link, and the encrypted channel
// to the computer that made it. `relay/PROTOCOL.md` is the contract, and the other end is
// `desktop/src-tauri/src/phone/channel.rs`. The browser's own cryptography does the work.

type Bytes = Uint8Array<ArrayBuffer>

const NAME = "Noise_NNpsk0_25519_AESGCM_SHA256"
const LAST = 0
const MORE = 1
const BLOB = 2
const TAG = 16
/** The longest message the computer sends as words. Shapes come in pieces and are counted apart. */
const MOST = 8 << 20

const text = (words: string): Bytes => new TextEncoder().encode(words)

function join(...parts: Uint8Array[]): Bytes {
  const all = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0))
  let at = 0
  for (const part of parts) {
    all.set(part, at)
    at += part.length
  }
  return all
}

export function b64(bytes: Uint8Array): string {
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")
}

function unb64(words: string): Bytes | null {
  // Thirty-two bytes are always 43 characters.
  if (!/^[A-Za-z0-9_-]{43}$/.test(words)) return null
  return Uint8Array.from(atob(words.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))
}

export const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")

const sha = async (bytes: Bytes): Promise<Bytes> => new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))

export interface Link {
  room: Bytes
  secret: Bytes
}

/** What follows the `#` in an invitation, or null when the link is cut short or not one. */
export function readLink(hash: string): Link | null {
  const [version, room, secret, ...rest] = hash.replace(/^#/, "").split(".")
  if (version !== "1" || !room || !secret || rest.length) return null
  const [a, b] = [unb64(room), unb64(secret)]
  return a && b ? { room: a, secret: b } : null
}

/** What the relay checks, which gives away nothing about the key. */
export const joinToken = async ({ secret }: Link) => b64(await sha(join(text("nurb-look-join-1"), secret)))

export const sharedKey = ({ secret }: Link) => sha(join(text("nurb-look-key-1"), secret))

/** False in a browser too old to make the keys this needs. */
export async function canJoin(): Promise<boolean> {
  try {
    await newKeys()
    return true
  } catch {
    return false
  }
}

const newKeys = async () => (await crypto.subtle.generateKey({ name: "X25519" }, false, ["deriveBits"])) as CryptoKeyPair

async function hmac(key: Bytes, data: Bytes): Promise<Bytes> {
  const signer = await crypto.subtle.importKey("raw", key, { name: "HMAC", hash: "SHA-256" }, false, ["sign"])
  return new Uint8Array(await crypto.subtle.sign("HMAC", signer, data))
}

async function derive(chain: Bytes, input: Bytes): Promise<[Bytes, Bytes, Bytes]> {
  const seed = await hmac(chain, input)
  const one = await hmac(seed, Uint8Array.of(1))
  const two = await hmac(seed, join(one, Uint8Array.of(2)))
  return [one, two, await hmac(seed, join(two, Uint8Array.of(3)))]
}

/** One direction's key and how many messages it has carried. The count is what stops a repeat. */
class Cipher {
  private count = 0
  private constructor(private key: CryptoKey) {}

  static async of(key: Bytes) {
    return new Cipher(await crypto.subtle.importKey("raw", key, "AES-GCM", false, ["encrypt", "decrypt"]))
  }

  private next(extra: Bytes) {
    const iv = new Uint8Array(12)
    new DataView(iv.buffer).setBigUint64(4, BigInt(this.count++))
    return { name: "AES-GCM", iv, additionalData: extra }
  }

  async seal(plain: Bytes, extra: Bytes = new Uint8Array()): Promise<Bytes> {
    return new Uint8Array(await crypto.subtle.encrypt(this.next(extra), this.key, plain))
  }

  async open(sealed: Bytes, extra: Bytes = new Uint8Array()): Promise<Bytes> {
    return new Uint8Array(await crypto.subtle.decrypt(this.next(extra), this.key, sealed))
  }
}

/** The greeting's running state, the same on both ends when both hold the secret. */
export class Greeting {
  private constructor(private chain: Bytes, private hash: Bytes) {}

  static async start(link: Link) {
    const greeting = new Greeting(text(NAME), text(NAME))
    await greeting.mixHash(join(text("nurb-look-1"), link.room))
    const [chain, hash, key] = await derive(greeting.chain, await sharedKey(link))
    greeting.chain = chain
    await greeting.mixHash(hash)
    greeting.cipher = await Cipher.of(key)
    return greeting
  }

  private cipher!: Cipher

  private async mixHash(data: Bytes) {
    this.hash = await sha(join(this.hash, data))
  }

  private async mixKey(input: Bytes) {
    const [chain, key] = await derive(this.chain, input)
    this.chain = chain
    this.cipher = await Cipher.of(key)
  }

  /** A public key goes into both the hash and the key, because the secret alone is not fresh. */
  async publicKey(key: Bytes) {
    await this.mixHash(key)
    await this.mixKey(key)
  }

  async shared(mine: CryptoKey, theirs: Bytes) {
    const key = await crypto.subtle.importKey("raw", theirs, { name: "X25519" }, false, [])
    await this.mixKey(new Uint8Array(await crypto.subtle.deriveBits({ name: "X25519", public: key }, mine, 256)))
  }

  async proof(): Promise<Bytes> {
    const sealed = await this.cipher.seal(new Uint8Array(), this.hash)
    await this.mixHash(sealed)
    return sealed
  }

  async check(sealed: Bytes) {
    await this.cipher.open(sealed, this.hash)
    await this.mixHash(sealed)
  }

  /** The keys for what the one who called says, then for what the other says. */
  async split(): Promise<[Cipher, Cipher]> {
    const [first, second] = await derive(this.chain, new Uint8Array())
    return [await Cipher.of(first), await Cipher.of(second)]
  }
}

export interface Call {
  first: Bytes
  /** Takes the computer's answer, which proves it holds the secret too. */
  second: (answer: Bytes) => Promise<Channel>
}

export async function call(link: Link): Promise<Call> {
  const greeting = await Greeting.start(link)
  const mine = await newKeys()
  const mineOut = new Uint8Array(await crypto.subtle.exportKey("raw", mine.publicKey))
  await greeting.publicKey(mineOut)
  return {
    first: join(mineOut, await greeting.proof()),
    second: async (answer) => {
      if (answer.length !== 32 + TAG) throw new Error("not an answer")
      const theirs = answer.slice(0, 32)
      await greeting.publicKey(theirs)
      await greeting.shared(mine.privateKey, theirs)
      await greeting.check(answer.slice(32))
      const [says, hears] = await greeting.split()
      return new Channel(says, hears)
    },
  }
}

export type Heard = { json: unknown } | { piece: Bytes }

export class Channel {
  private partial: Bytes[] = []
  private size = 0

  constructor(private says: Cipher, private hears: Cipher) {}

  seal(message: unknown): Promise<Bytes> {
    return this.says.seal(join(Uint8Array.of(LAST), text(JSON.stringify(message))))
  }

  /** Opens one frame. Null while a longer message is still arriving. */
  async open(frame: Bytes): Promise<Heard | null> {
    const plain = await this.hears.open(frame)
    const body = plain.slice(1)
    if (plain[0] === BLOB && plain.length >= 5) return { piece: plain.slice(5) }
    if (plain[0] !== LAST && plain[0] !== MORE) throw new Error("not a message")
    this.partial.push(body)
    this.size += body.length
    if (this.size > MOST) throw new Error("a message that is too long")
    if (plain[0] === MORE) return null
    const whole = join(...this.partial)
    this.partial = []
    this.size = 0
    return { json: JSON.parse(new TextDecoder().decode(whole)) }
  }
}
