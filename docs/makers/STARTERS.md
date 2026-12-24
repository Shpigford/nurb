# Starters for every maker

The empty library and New part offer these by the tools a person has (`starterPicks.ts`). The data is in `engine/src/nurb/starters.py`, the parts and pictures in `engine/src/nurb/starter_parts/`.

## What you get

`GET /api/starters` gives the ten printed ones, with `name`, `title` and `picture_url`, for a page that knows nothing of tools.

`GET /api/starters?all=1` gives every starter, and it's the one the library and New part call. Each row also has the tools:

```json
{
  "name": "step_stool",
  "title": "Step stool",
  "picture_url": "/starters/step_stool.png",
  "needs": [["Table saw", "Circular saw"], ["Drill"]],
  "nice": ["3D printer"]
}
```

- **`needs`** is every tool it takes. Each entry lists the ones that do the job, so one of them is enough. Show the starter when the person has one from every entry.
- **`nice`** makes it better and can be missing. It never hides a starter.
- **The picture for somebody without a `nice` tool** is the same address with `?without=3D%20printer`. Name each tool they don't have, with one `without` for each.
- **`area`** is the smallest machine its pieces fit on, both ways in mm, for a laser, a Cricut and a CNC machine: `{"CNC machine": [317, 215]}`. Leave the starter out when theirs is smaller. A machine without a known size may be big enough.
- The names are the ones in `owned.COMMON`, or "3D printer", which is a saved printer or a ticked one.
- `theme=dark` works on every picture, as today: `/starters/step_stool.png?without=3D%20printer&theme=dark`.

## Opening one

`POST /api/projects/{id}/starters` with `{"name": "step_stool"}`, as today. For somebody who doesn't have a `nice` tool, add it: `{"name": "step_stool", "without": ["3D printer"]}`.

## Opening one from a web page

`nurb://starter/<name>` asks first, then opens the person's own copy, set up for their tools as its card under New part is. The dialog is the one `nurb://open/<id>` uses. It opens for somebody without the tools too, because they asked for that one, and says what it's made with.

- **The link is only the name**, one of the keys of `starters.TITLES`, such as `nurb://starter/tool_tote`. With anything more in it (a query, a second path step, capitals) it counts as a name nurb doesn't have.
- **A name nurb doesn't have** says so and offers New part. A name on a web page stays there for years, so never rename a starter.
- **A page can't ask whether nurb is installed.** Do what the share page does (`functions/s/[id]/index.js`): a plain link the person clicks, and if the page still has the focus 1.6 seconds later, a line that says "Nothing happened? Get nurb, then try again." with a link to `/#start`. Keep a download link in sight as well, because a browser that asks "Open nurb?" takes the focus too.
- **After the download they click again.** The link doesn't survive an install. Clicked while nurb is still setting up, it waits until setup is done.
- **Only on a computer.** On an iPhone the link opens the phone app, which does nothing with it, and Android has no app for it.
- **An older nurb** (1.44.1 and before) says "This link did not open", so put the links on nurb.app once the release that has them is out, and say near them that an older nurb needs its update first.

## The step stool, with and without a printer

It is one starter and one card.

| | Has a printer | Doesn't |
|---|---|---|
| Picture | `/starters/step_stool.png`, with the red feet | `/starters/step_stool.png?without=3D%20printer`, no feet |
| The file | `step_stool.png` | `step_stool.without.png` |
| Send | `{"name": "step_stool"}` | `{"name": "step_stool", "without": ["3D printer"]}` |
| Opens as | A project with Step stool and Step stool foot | A part of its own, Step stool |
| `printed_feet` | On | Off. The sides reach the floor, and it is as high as with feet |
| Make | The sheet and a plate with four feet | The sheet alone, and no word about printing |

Somebody without a printer who turns the feet on later reads "Ask in the chat to add the printed feet."

## Adding one

1. The part goes in `starter_parts/<name>.py`. A piece that is printed needs a file of its own, in `starter_parts/parts/`, and its name and title in `parts`.
2. A row in `MAKERS`, with its `area` when a machine cuts it, and the sizes to try in `OTHERS` in `test_starters.py`.
3. The pictures: `uv run python -c "from nurb import starters; starters.render_pictures()"`.
