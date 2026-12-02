# nurb iOS app: research

The plan is `IMPLEMENTATION.md`, and `PROGRESS.md` says where it stands. Update `PROGRESS.md` in the same PR as the work.

## Overview
A native iPhone and iPad app for making parts away from the computer: describe it, photograph it, answer questions, see the part. The person's own computer runs their own agent and the geometry builds. The phone connects through a small relay on Cloudflare that cannot read the traffic. No accounts.

## Problem
nurb only works in front of the computer. The need for a part shows up in the garage, at the sink, in the store. Several people asked for this.

## Use cases
- Photograph a broken bracket, say what it must do, put the phone away, get told when the part is ready.
- The agent needs a size. Answer on a number card with the calipers in the other hand.
- Look at the part from the sofa, touch a spot, say "make this thicker".
- Sit down at the computer with the part already there.

## Approach
Options: wrap the workbench in a web view (rejected: unusable at phone width, weak under App Review 4.2); LAN only (rejected: no push, not away from home); documented Claude Remote Control (a stopgap, no 3D view, not for hobbyists); a managed tunnel per user (rejected: an API quota in the path of every reconnect, and $4.50 a month for each tunnel past 1,000).

**Chosen:** SwiftUI app, iOS 18+, no packages, RealityKit with our own GLB reader. One Worker at `relay.nurb.app` with one Durable Object per computer. Noise IK end to end (`snow` in Rust, CryptoKit in Swift). A turn runner in the desktop's Rust core owns every chat turn, and the desktop window and the phone are two clients of it.

Detail lives in `reports/`: `turn-runner.md` (invariants 1-11 are binding), `relay-and-wire-spec.md` (the wire spec is binding), `phone-ux.md`. Where a report and "Decisions made" below disagree, the decision wins.

## Data
- `messages` rows hold every agent's turns, not only Claude's. The client mints the row id, so a retry is safe. `agent` goes in the payload. No schema migration.
- Paired phones (key, name, join hash, push token) live on the computer. Private keys live in the Keychain on both sides.
- The relay stores only the allow list hashes and daily counters.

## Platforms
- **Desktop (macOS):** build. The turn runner, pairing, number cards, stay running.
- **iPhone:** build.
- **iPad:** adapt. Conversation on the left, part on the right; the iPhone layout in a narrow window. Same phases as iPhone.
- **Served workbench in a browser:** skip pairing, because the phone needs the app's agents. Number cards show there as transcript rows.
- **Site (`site/`, `functions/`):** adapt. `/pair` page and the app-association file in phase 2; a privacy policy and the product page in the last phase.
- **Windows and Linux:** skip. No desktop build ships for them.

## Decisions made
- A hosted relay of this shape is fine, despite 1.0's "no hosted service".
- The phone is for chat, create and photograph. No printing from the phone.
- **Chat only for sizes.** No size chips, no slider sheet.
- Closing the window keeps nurb running in the menu bar **only when a phone is paired**.
- Number cards in v1, on phone and desktop, through a new agent tool.
- One PR per phase to main. Pairing stays hidden in release builds until the iOS app is on TestFlight.
- Free app, no purchases. All agents the desktop supports, with the agent picked on the computer.
- iOS versions independently with `ios-vX.Y.Z` tags and never makes a GitHub release marked Latest, which would break the site's DMG link.
- The iOS project is a committed `.xcodeproj` with synchronized folders and Swift 6. The signing team comes from an ignored `Signing.local.xcconfig`, so a stranger's build never fails on ours.
- `relay/` is outside the npm workspace, with its own lockfile and `wrangler.jsonc`. Never put one at the repo root, where Pages would read it.

## Risks
- The turn rewrite touches the busiest desktop file and no test mounts `Chat`. Runner tests come before the JavaScript is deleted.
- APNs over HTTP/2 from a deployed Worker is likely but unproven. Prove it with one real push before phase 5 builds on it.
- rustls has two crypto providers enabled in the desktop build; `tokio-tungstenite` panics unless one is installed at startup.
- Sleep. Keep awake during turns, and say plainly when the computer cannot be reached.

## Unconfirmed
APNs from a Worker. Whether Bambu Handy opens a shared 3MF. Behavior on a physical phone. Whether `xcode-27` counts as a free standard runner.
