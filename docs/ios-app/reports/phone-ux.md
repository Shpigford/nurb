# nurb on iPhone and iPad: recommended structure and screens

The phone is for describing, photographing, answering and approving. One part fills the top of the screen and its conversation sits below. There is no right sidebar.

The phone does not print. The desktop doesn't print either; it hands the part to a slicer. I found no evidence that Bambu Handy opens your own 3MF, but my sources were forum posts and store listings.

## 1. Core loop

**First screen: the library.** A two-column grid of parts with picture, name, size and status. Projects appear as stacked cards.
- The top shows the computer's name and a status dot, as in [ChatGPT Remote](https://mobbin.com/flows/8bf1d076-2b68-4d11-97bb-2b2e7453191f).
- The bottom is a composer, not a "+": a camera button and "What do you want to make?" Sending creates the part and opens it.
- There is no tab bar. Settings sits behind the computer's name.

**Starting a part**
- **Camera:** full screen, with Photos and Describe beside the shutter ([Bevel](https://mobbin.com/screens/eb0d52eb-7db4-410f-9459-e95ed9cc28ec)) and one coaching line ([eBay](https://mobbin.com/screens/d93f7537-4ac7-49b7-8902-f8484e1c1dcd)): "Get the whole thing in frame. Add one from the side." Allow three photos, because the agent looks at three at most. Then ask "What should it do?"
- **Voice:** use the keyboard's dictation. It is free and lets people fix mistakes before sending. Don't build a voice mode.

**The wait**
- Reuse the desktop's four real steps: Thinking it through, Noting the sizes, Pinning the plan, Building the first version.
- Show no percentage, because nobody knows it. [TikTok's "Around 6m left"](https://mobbin.com/screens/27813f2f-decc-412a-b028-47710b83486c) would be invented here.
- The plan card appears as soon as it exists, so people can catch a wrong number early.
- Copy: "Claude works out the whole part before building it. This can take several minutes. You can close nurb. Your computer keeps going."
- That last line needs work. The message queue lives in the desktop's chat screen today, so the computer must own the turn and queue before the copy is true.
- During a change, keep the old part on screen, dimmed, as the desktop does.

**Sharing a small screen**

| Layout | For | Against |
|---|---|---|
| Chat with an inline part card ([Bevel](https://mobbin.com/screens/190268cc-f8d8-4ad6-aa2f-af64e5fd7177)) | Easiest to build | The part scrolls away, and old cards show old shapes |
| Build/Preview tabs ([Mimo](https://mobbin.com/screens/4dd36136-83f2-4cb2-979c-e91b07945c09)) | Full space for each | You can't look at the part while describing a change |
| **Part above, conversation panel below** | The part stays visible while you talk | Needs careful keyboard work |

**Commit to the third**, with three resting positions:
1. **Look:** part nearly full screen, with only the latest line and composer below.
2. **Split (default):** part about 45%, conversation about 55%.
3. **Talk:** conversation nearly full, part shrunk to a thin live strip. The keyboard triggers this.

Build it as a docked panel that behaves like a sheet, not a system sheet. [Apple](https://developer.apple.com/design/human-interface-guidelines/sheets) says to show one sheet at a time and to consider alternatives for prolonged flows. The camera, size editor and share sheet all need that slot.

Drags on the part orbit it. Only the grabber and conversation move the panel. Keep the conversation background opaque, and use Liquid Glass only for floating controls.

## 2. Parameters

**None on the phone in v1.** Sizes change through chat, and measurements come in on number cards. Sliders are a poor fit for exact numbers on glass.

## 3. Measurements

**Commit: number cards in the conversation.**
- One question per card: name, what to measure, decimal keypad, mm/in switch. Copy [HBX's per-field unit switch and "How to measure"](https://mobbin.com/screens/ad216623-7949-482b-8a59-a06f95444623).
- Offer three ways out: "Use this size", "I don't know, use a guess" (recorded as a guess), and "Send a photo instead".
- Ask how it was measured: Calipers, Ruler, or Product listing. The engine already stores this.

**This needs one new agent tool.** Today the agent asks in prose; the tool list has nothing for structured questions. Build the card for desktop too.

**Skip photo-with-a-coin and LiDAR.** The doctrine says "A photo is a shape, never a dimension." Apple calls its [Measure app](https://support.apple.com/en-euro/102468) approximate and best at 0.5 to 3 m, which is wrong for a snug fit. Photos still help identify standard items whose sizes are published.

## 4. Tapping a spot

**Yes, in v1.** It replaces the hardest sentence to type on a phone: "the inside edge on the left, near the back".
- Touch and hold the part. A marker lands, a "This spot" chip joins the composer, and the keyboard opens.
- Add a visible "Point" button too, because a hidden gesture isn't enough.
- Follow [Cursor's numbered mark tied to a comment](https://mobbin.com/screens/98ccb3f5-a86d-4d61-b958-f4d4a34215fb). The desktop's spot text can be reused as is.
- Show saved labels, but don't create or edit them on the phone.

## 5. What "done" looks like

The status above the conversation says one of three things:
- **Ready to print**
- **Ready, 2 things to check**
- **Needs a fix**, with "Ask Claude to fix it"

Checks open as plain sentences. Tapping one marks the spot.

**Main action: "Open in Bambu Studio on Sam's MacBook".** It uses the slicer found on that computer, and the part is waiting when you sit down. Confirmation: "Open on Sam's MacBook. Start the print from there." The desktop does this locally today, so it needs a remote trigger.

**Secondary actions:** Copy link, and Share 3MF through the iOS share sheet. The public link includes how the part was made, so say so: "Anyone with the link can download this part, see how it was made, and change their own copy."

For long prints with an untested fit, show "Fit not tested" first. Later, "Did it fit?" with It fits, Too loose and Too tight is an ideal phone moment.

## 6. Pairing, states and consent

**Welcome**
> **Design parts from anywhere**
> nurb on your computer does the work. Your phone is where you ask, take photos, and see the part.
> [Connect my computer] [Try a demo]

**Pair**
> **Scan the code on your computer**
> Open nurb on your computer, then choose Settings, Connect a phone.
> [Scan code] [I don't have nurb on my computer]

This follows [Opera](https://mobbin.com/screens/311067b8-4d20-412a-bfab-1146a9d72d7e). Offer a typed code as a fallback ([Brave](https://mobbin.com/screens/f78f212b-8641-4431-835b-314ec4dae5f4)). The desktop should confirm the phone's name and list connected phones with Remove.

**Can't reach the computer**
> **Can't reach Sam's MacBook**
> Last connected 18 minutes ago. It may be asleep, or nurb may be closed. Wake it and open nurb.
> [Try again]

- [ChatGPT](https://mobbin.com/flows/0a126f6c-fd31-4900-ae34-823e516b77bf) has the right facts (name, offline, last seen) but blanks the library. Use a banner and keep saved pictures and parts viewable.
- Hold an unsent message visibly: "Waiting for Sam's MacBook. Sends when nurb is open and connected." Let people edit or delete it.
- Don't promise to wake the computer.
- I found no keep-awake code in the desktop app. Add "Keep this computer awake while nurb is open" to pairing.

Other states need their own words:
- "Your phone has no internet connection."
- "Claude is signed out on Sam's MacBook. Sign in there to continue."
- "Update nurb on Sam's MacBook to keep going."

**AI consent**, at the first send and again if the provider changes:
> **Send this to Claude?**
> Your messages, photos, and part details go from your computer to Anthropic, the company that makes Claude, through your own Claude account.
> [Agree and send] [Not now]

[Apple's guideline 5.1.2(i)](https://developer.apple.com/app-store/review/guidelines/) requires disclosure and explicit permission for third-party AI. [Structured](https://mobbin.com/screens/fd506bc7-2c02-4ba0-ab7c-85f42d286c8e) lists exactly what is sent. If messages pass through a nurb relay, disclose that too.

**Notifications:** ask during the first wait, never at launch. Put a "Tell me when it's ready" button in the wait card. Send only two kinds: "Drawer bin is ready" and "Claude has a question about Drawer bin".

**Demo mode**
- Three real parts you can turn, one recorded conversation and a number card.
- A permanent bar: "Demo. Connect your computer to make your own parts." This copies the Taste sample [Copilot](https://buildwithtaste.com/tgold49/2c471f1b-0957-40ac-8225-c323f29f2182).
- Never fake replies to free text.

## 7. iPad

- **Wide window:** conversation on the left (about 360 pt), part on the right, matching the desktop. Actions float over the part. No right sidebar.
- **Library:** its own full screen with 3 to 4 columns, not a third pane.
- **Narrow window:** switch to the iPhone layout. [Apple](https://developer.apple.com/design/human-interface-guidelines/split-views) asks for support at narrow and in-between widths.
- Support dropping photos into the chat and Return to send. Skip Pencil markup.

## 8. Not in v1

Full parameter panel, slicing and printer setup, print plate, assembly editing, revision browsing (keep a single "Undo last change"), creating projects, label editing, AR, scanning, custom voice mode, model picking, multiple computers, Live Activities, widgets, and Watch.

Live Activities suit this wait and should come next. Apple says not to send push notifications for the same updates.

## Best references

1. [ChatGPT, connecting to desktop](https://mobbin.com/flows/8bf1d076-2b68-4d11-97bb-2b2e7453191f): pairing, and the computer's name always visible.
2. [ChatGPT, Codex](https://mobbin.com/flows/0a126f6c-fd31-4900-ae34-823e516b77bf): "Offline, last seen".
3. [Apple Store 3D viewer](https://mobbin.com/screens/a9004fb9-c1e8-4f58-8993-f1138449a78e): quiet stage, object first, small inset panel.
4. [Bevel camera](https://mobbin.com/screens/eb0d52eb-7db4-410f-9459-e95ed9cc28ec): Import and Describe beside the shutter.
5. [Perplexity question card](https://mobbin.com/screens/f721480e-fc00-48b9-b7c8-230aa6a526a2): structured questions with "Awaiting response".
6. [HBX](https://mobbin.com/screens/ad216623-7949-482b-8a59-a06f95444623): measurement entry with units and help.
7. [Cursor](https://mobbin.com/screens/98ccb3f5-a86d-4d61-b958-f4d4a34215fb): a mark tied to a comment.
8. [Meta AI](https://mobbin.com/screens/ec848afc-743d-4488-8937-7a8b74a51144): "You'll be notified" under the pending result.
9. [IKEA Kreativ](https://mobbin.com/screens/cf9aaa49-ec37-4132-8882-83ab3b7d6333): library cards with picture, name and age.
10. [Structured](https://mobbin.com/screens/fd506bc7-2c02-4ba0-ab7c-85f42d286c8e): itemized AI consent.
11. [Theme Park App, Taste](https://buildwithtaste.com/teamtaste/ba60369e-de6c-43c9-bb1c-f49da2119876): picture above, status strip on the seam, panel below.
12. [Copilot, Taste](https://buildwithtaste.com/tgold49/2c471f1b-0957-40ac-8225-c323f29f2182): persistent demo bar.

**For the mockups:** keep nurb's slate colors, orange part and one accent. Don't carry over the desktop's 10 px uppercase mono labels; use mono only for sizes. No shipped app we looked at combines a live 3D part with a docked conversation, so prototype that panel first.