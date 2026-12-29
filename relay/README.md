# nurb relay

A small Cloudflare Worker that lets a phone reach a person's own computer. Each computer gets one Durable Object, a room that holds at most one computer and six phones and passes encrypted frames between them. It cannot read them and stores none. One more object, `Push`, signs the alerts that go to Apple, and `Things` lets something a person made tell their phone a sentence while their computer is off. `PROTOCOL.md` is the contract all three programs follow.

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

For Android it takes the key file of a Google service account that may send messages in your Firebase project and nothing else, whole, as `FCM_KEY`. The app carries that project's public numbers, so your own build needs your own.

## Reports about a reply

The phone app can report something the AI said. Google Play asks that of apps that make things with AI. A report is a `POST` to `/v1/report` with the reply and the person's reason. The Durable Object `Reports` keeps those two and the day, nothing about who sent them, and deletes them after 30 days. Cloudflare's own recovery copy of the object goes back up to 30 days more.

They need a key that only the people who read them have, and without one the relay takes none. The app shows Report by itself as soon as the relay takes reports, so the privacy page has to be public before the key is set. Deploy first and set the key after, because the key is the switch. It lives in the Keychain of the Mac that reads the reports, and `REPORTS_KEY` in the environment stands in for it elsewhere:

```
key=$(openssl rand -hex 32)
echo "add-generic-password -U -a nurb -s nurb-reports-key -w $key" | security -i
echo "$key" | npx wrangler secret put REPORTS_KEY; unset key
npm run reports               prints the newest 200
npm run reports delete 12     deletes number 12
npx wrangler secret delete REPORTS_KEY     takes no more reports, and changes nothing else
```

Cloudflare can't roll the relay back to a version from before `Things` was added on December 29, 2026, nor to one from before `Reports` was added. After that first deploy, the way back is to delete the key, or to deploy a fix.

## Things somebody made

`THINGS` in `wrangler.jsonc` is the switch, on since December 29, 2026, and `off` ends it. To turn it on again, write the moment you do, like `2027-01-01T12:00:00Z`: silence counts from there at the earliest, so nobody is told that their freezer fell silent when it was the relay. Write a new moment after each time `THINGS` or `RELAY` was off. With it on, the relay keeps a phone's push token for each thing that phone said yes to, so the privacy page has to say so first. `off` takes nothing new and sends nothing. What is there stays until the phone, the computer or 180 days of silence take it away, and a phone can still say no.

The limits are in `src/limits.ts`. `THING_EVERY` is how often a board speaks, which is most of what this costs, and boards follow a new value by themselves.

To stop the relay, set `RELAY` to `off` in `wrangler.jsonc` and deploy with `--durable-objects-code-update-mode immediate`. New connections get 503, and open ones end on their next frame.
