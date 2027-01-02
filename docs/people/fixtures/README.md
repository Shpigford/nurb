# Test projects

The app's tests (`engine/tests/test_published.py`) and the site's tests read the same files. Everything here is made up or built from nurb's own examples. The ids in `from` belong to nobody. No program is run by reading them.

## Projects that have to be taken

One folder each, with `list.json` as it is sent, byte for byte, and the files under their paths.

| | What it is |
| :-- | :-- |
| `bench` | wood, cut with a saw. Two cut lists, a shopping list, a photo, NC |
| `hook` | one print, with an emoji in its title |
| `fixed` | the same hook, shape only |
| `riser` | a design with several pieces and a helper file, steps, and two sources |
| `box` | cut on a laser |
| `plate` | ordered as a DXF, with a page at true size |
| `sheath` | sewn from leather, so its design has format 5. The pattern on Letter and A4, a DXF for each piece, a laser file and the steps |
| `cup` | a part of a system, which says where it goes on, so its design has format 6 |
| `tiles` | a system: its base and its test print, with a picture of each and no plan, and something to buy |
| `yard` | a project with many designs that don't fit one another: its words and its picture. None of its designs is in it, so its design has format 7 |
| `gadget` | a wired one with its programs, and the files of a circuit board, which is another design's |
| `large` | the hook with its meshes beside the design, one of them under two names |

`bench` has the two videos of its steps, made by nurb's own page, because Python can't: `scripts/people_fixtures.py` keeps them as they are.

`bench`, `hook`, `sheath` and `gadget` have a plan with its pictures, and `gadget` has dark ones, chapters and a note in a step. The others have none, which is fine too.

`uv run python ../scripts/people_fixtures.py [name]` in `engine/` writes them anew. The bytes change each time, so do it only when the format does.

## refused.json

One case a line. `code` is the reason, or `null` when it has to be taken, with what is `ignored`. Start from the project in `of` and do, in this order:

| | |
| :-- | :-- |
| `raw` | this text is the whole list, and there are no files |
| `set` | sets fields of the list. `files[4].bytes` is the fifth file's `bytes` |
| `drop` | takes fields out of the list |
| `without` | takes this file and its entry out |
| `repeat` | adds copies of the fifth entry under new paths, until there are this many |
| `put` | other bytes for a file: `text`, `base64`, or a zip whose one entry `3D/3dmodel.model` has this many spaces (`unpacks_to`). For a path that ends in `.gz` it is that many spaces packed as a mesh. Its `bytes` and `sha256` in the list follow |
| `bytes` | writes these bytes (hex) over a file's own, from this place on: `{"film.mp4": [44, "00000001"]}`. A place below 0 counts from the start of the pictures, `-1` is the first byte there. Its `sha256` in the list follows |
| `design` | sets fields inside `design.json`, whose `bytes` and `sha256` follow too |
| `plan` | the same inside `plan.json` |

`"by": "app"` marks a case that only the app can answer, because it takes Python to see it.

A list that is refused by itself never gets to its files, so a site can check the list alone first.

## races.json

What happens in which order when two things happen at once, and who wins. `who_wins` says it in words. Everybody starts with nothing published. `laptop` and `studio` are two computers of `ann`, `friend` belongs to `tom`, `stranger` isn't signed in, and `older nurb` is one from before projects. There is one old link, `oldLink234`, with the token `secret`.

- `ask` is a request by `by`, `answer` its status, and `has` what the answer has at least (a list in it is as long as the one in the answer, and `"https://"` stands for any address). `send` is its body. `list` sends that project's list with the fields in `change`. `yes_to` sends the mark of such a list. `keep` remembers the `id` in the answer, and `{P}` stands for it afterwards. `without` is a path that may not be in the answer's list.
- `key` is the `Idempotency-Key`. `as` changes entries of the list by their path. `file` asks for a file of the project `from` at the address it had while it was public.
- `photo` sends the photo of that project for an "I made this".
- `my_picture` sends a picture of the project `of` to `PUT /me/picture`, with `answer` and `has` as in `ask`. `keep_picture` in `ask` remembers the `picture` in the answer, and `{F}` stands for it afterwards.
- `upload` sends every file of that project.
- `site` is something that happens there: a `look` that came to `fine`, `hold` or `refuse` (with the number of the `look` when an old one answers again), a `look at build` for one `edit` of an "I made this", a `look at picture` for the picture that `person` sent as number `sent`, what the `desk` does, `hide picture`, `stop` a person or let them `back`, `pause`, `a day passes`.
- `same` compares two ids.

`engine/tests/people_site.py` is a small site in memory that passes all of them. It is a help for the app's tests and no example of how to build the real one.
