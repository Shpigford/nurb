# nurb for iPhone and iPad

Makes and shows parts with nurb on your own computer. The computer does the work; this reaches it through the relay in `relay/`, which cannot read what passes. `relay/PROTOCOL.md` is the contract, and `docs/ios-app/` has the plan.

Pairing is off in release builds of the desktop app until this is on TestFlight, so you need a debug build of it to connect to.

## Run it

Open `nurb.xcodeproj` in Xcode 27 and run it in a simulator. It needs no packages and no signing team.

`ios/bin/e2e` runs the whole chain on one Mac: a local relay, a debug desktop app with a scratch library, and a simulator. It pairs them and checks both sides. Claude is a stand-in there (`ios/bin/stub-claude`). `--keep` leaves it all running to try by hand, and `--pair` does so right after pairing. Apple's push server and nurb.app are stand-ins too (`ios/bin/outside`), and so is the slicer. Its first lines say what to build first.

To run on your own iPhone, put your team and a bundle id of your own in `Configs/Signing.local.xcconfig`, which git ignores:

```
DEVELOPMENT_TEAM = ABCDE12345
NURB_BUNDLE_ID = com.example.nurb
```

Alerts on your own phone take a paid team and a relay with your own push key (`relay/README.md`). Add `CODE_SIGN_ENTITLEMENTS = Configs/nurb.entitlements` to that file for them, and the app offers none without it.

## Where things are

```
nurb/App/       the app, the one model behind every screen (AppState), alerts, colors and type
nurb/Link/      the encrypted channel, the socket, pairing, the Keychain
nurb/Library/   what a part is, how the library is arranged, what is saved on the phone
nurb/Talk/      the conversation: what is said, what is not sent yet, and photos
nurb/Part/      the GLB reader, the drawing, the view you turn, and the spot you point at
nurb/Screens/   the screens
nurbTests/      tests, among them the published Noise vector and the engine's own GLB
```

Colors come from `packages/ui/tokens.css` and a test compares them. Fonts come from `packages/ui/fonts` at build time. The GLB reader reads only what the engine writes: `engine/tests/golden/part.glb` is tested from both sides.
