# nurb relay

A small Cloudflare Worker that lets a phone reach a person's own computer. Each computer gets one Durable Object, a room that holds at most one computer and six phones and passes encrypted frames between them. It cannot read them and stores none. `PROTOCOL.md` is the contract all three programs follow.

```
npm ci
npm run dev     a local relay on http://localhost:8787
npm test        the Worker and its room, hibernation included
npm run check   types, and a deploy that stops before deploying
```

This folder is not part of the npm workspace at the repo root, and it keeps its own `wrangler.jsonc`. Do not move one to the root: the site's Pages build would read it.

To run your own, change `routes` in `wrangler.jsonc`, run `npx wrangler deploy`, start the desktop app with `NURB_RELAY_URL=wss://your.relay`, and set `NURB_RELAY_URL` in `ios/Configs/Signing.local.xcconfig`.

To stop the relay, set `RELAY` to `off` in `wrangler.jsonc` and deploy with `--durable-objects-code-update-mode immediate`. New connections get 503, and open ones end on their next frame.
