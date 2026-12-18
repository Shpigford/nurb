# nurb relay

A small Cloudflare Worker that lets a phone reach a person's own computer. Each computer gets one Durable Object, a room that holds at most one computer and six phones and passes encrypted frames between them. It cannot read them and stores none. An invitation to look at a part together gets a room of its own, with one computer and up to eight browsers, for at most a day. One more object, `Push`, signs the alerts that go to Apple. `PROTOCOL.md` is the contract all three programs follow.

```
npm ci
npm run dev     a local relay on http://localhost:8787
npm test        the Worker and its room, hibernation included
npm run check   types, and a deploy that stops before deploying
```

This folder is not part of the npm workspace at the repo root, and it keeps its own `wrangler.jsonc`. Do not move one to the root: the site's Pages build would read it.

To run your own, change `routes` in `wrangler.jsonc`, run `npx wrangler deploy`, start the desktop app with `NURB_RELAY_URL=wss://your.relay`, and set `NURB_RELAY_URL` in `ios/Configs/Signing.local.xcconfig`.

Alerts need a push key from Apple, and everything else works without one. Set them as secrets with `npx wrangler secret put <name>`:

```
APNS_TEAM               the ten-character team id
APNS_KEY                the whole .p8 file, for the App Store and TestFlight
APNS_KEY_ID             that key's id
APNS_SANDBOX_KEY        the same two for builds run from Xcode, with a sandbox key
APNS_SANDBOX_KEY_ID
```

`APNS_TOPIC` in `wrangler.jsonc` is the iOS app's bundle id. Apple only takes a key from the team that owns it, so your own build needs your own.

To stop the relay, set `RELAY` to `off` in `wrangler.jsonc` and deploy with `--durable-objects-code-update-mode immediate`. New connections get 503, and open ones end on their next frame.
