# Published projects: the format, and how nurb and the site talk

Version 1. The app and the site both follow this page. Nothing described here is reachable for people yet.

Three things settle an argument, in this order: the test projects in [fixtures](fixtures/README.md), this page, and `engine/src/nurb/published.py`, which writes, reads and refuses the way it says here. A change to one is a change to all three.

Words used here: the **list** is the JSON that describes one version of a project. The **mark** is the SHA-256 of the list's bytes exactly as the app sent them. **Refused** means that nothing was kept.

## A published project

A project is one design, a part or an assembly, with everything it needs. It has an **id**, ten letters and digits like a link today, that never changes. It has **versions**, numbered by the site. A number is never used twice, so there can be gaps. What a person published as a version never changes after it is public, and its files stay as long as the project is up.

```json
{
  "nurb": 1,
  "title": "Hall bench",
  "about": "Two people can sit on it and pull their shoes on.",
  "license": "CC-BY-4.0",
  "from": [{ "id": "k3F9xQ2mPa", "version": 2 }],
  "kind": "whole",
  "built": true,
  "size_mm": [700, 280, 420],
  "tools": ["Circular saw", "Drill"],
  "pieces": [{ "name": "Leg", "how": "sheet", "count": 2, "material": "3/4 in plywood", "size": [402, 280], "thick": 18 }],
  "buy": [{ "name": "#8 × 2 in flat head wood screw", "count": 8, "note": "" }],
  "files": [
    { "path": "design.json", "kind": "design", "bytes": 2445, "sha256": "…" },
    { "path": "files/cut-list-letter.pdf", "kind": "cut-list", "label": "Cut list, US Letter", "note": "For a 4 × 8 ft sheet and a 1/8 in blade", "for": ["Seat", "Leg"], "paper": "letter", "bytes": 38361, "sha256": "…" }
  ],
  "app": "1.49.0"
}
```

| Field | Rule |
| :-- | :-- |
| `nurb` | the version of this format, 1 |
| `title` | 1 to 80 characters, not only spaces |
| `about` | up to 2,000 characters. Plain text with line breaks. Links in it are not clickable |
| `news` | what's new in this version, in a sentence of up to 200 characters. May be left out |
| `license` | `CC-BY-4.0` or `CC-BY-NC-4.0`, see Licenses and credit |
| `from` | the projects this was made from, each with the version it was opened from. Up to 20, no pair of id and version twice. Empty for one's own. A design can hold parts from several projects, or from two versions of one, and each of them is owed its credit |
| `kind` | `whole` opens and changes in nurb. `fixed` is the shape only |
| `built` | the person says they have built it |
| `size_mm` | three numbers, or left out |
| `tools` | what it takes, up to 30, 60 characters each. A project is found by them. Never what the person owns. With a plan, each is the `name` of something in its `need`. The site may sort only by names it knows |
| `pieces` | up to 1,000. `name` (100 characters) and `count` are needed. `how` is `print`, `sheet`, `cnc`, `laser`, `cutter`, `leather` or `ordered`. `material`, `size` (two or three numbers) and `thick` in mm when they are known |
| `buy` | up to 1,000: `name` (200 characters), `count`, where 0 is "some", like glue, and `note` (200 characters) |
| `files` | up to 1,000, and besides those the plan with its pictures and the meshes of a large design, see Files |
| `for` | what it is a part of, see Systems |
| `system` | it is a system, see Systems |
| `needs` | other parts that this one can't be used without, see Systems |
| `app` | the nurb that made it, as three numbers |

A field that may be left out may also be `null`.

**How to count and compare,** because two languages do it differently:

- The list is JSON in UTF-8, at most 1 MB, without a byte order mark. A TypeScript reader needs `new TextDecoder("utf-8", { fatal: true, ignoreBOM: true })`. When a key stands there twice, the last one counts.
- Numbers are doubles. `NaN`, `Infinity` and a number that is too big for a double, anywhere in the list, make it unreadable (`json`).
- Whatever is wrong with a list or a file, the answer is one of the reasons below and never a crash.
- Characters are Unicode code points, so an emoji of two UTF-16 units is one. Nobody trims or normalizes: what is sent is what counts.
- Refused in any text: control characters, half a surrogate pair, U+061C, U+200B, U+200E, U+200F, U+2028 to U+202E, U+2060 to U+2069, U+FEFF and U+FFF9 to U+FFFB. `about` may have U+000A, and no other text may.
- A whole number is one by its value: `2.0` is 2. `true` is not a number. Counts go from 1 to 10,000 (in `buy` and in the plan from 0) and sizes from 0 to 1,000,000.
- 1 MB is 1,048,576 bytes. `sha256` is 64 small hex digits.

## Files

| Kind | Path | |
| :-- | :-- | :-- |
| `design` | `design.json` | needed |
| `mesh` | `design/<n>.<ending>.gz` with `stl`, `step`, `stp`, `obj` or `ply`, and `design/<n>.<ending>` with `3mf` or `glb` | up to 60. The meshes of a large design, see Large designs. `<n>` is 1 to 999 |
| `view` | `view.glb` | needed. What the 3D view shows and nothing else: the thing, and what is shown with it in a color of its own |
| `picture` | `picture.png` | needed. What an older nurb shows before opening |
| `social` | `social.png` | needed. For a link in a message |
| `photo` | `photos/1.jpg` to `photos/8.jpg` | up to 8 |
| `film` | `film.mp4` and `film-dark.mp4` | the video of the thing going together, for a light and for a dark page, see The video. The dark one only beside the light one, and both only together with a `plan` that has `steps` |
| `stl`, `3mf`, `dxf`, `svg` | `files/<name>` with that ending | |
| `cut-list`, `steps`, `true-size` | `files/<name>.pdf` | |
| `shopping` | `files/<name>.pdf` or `.txt` | |
| `wiring` | `files/<name>.pdf` or `.png` | |
| `board` | `files/<name>.zip` | at most one. What a manufacturer makes the design's circuit board from. Its `note` starts with the size, the layers and the thickness: `60 × 46 mm, 2 layers, 1.6 mm thick.` |
| `code` | `code/<program>.py` | |
| `licenses` | `code/LICENSES.txt` | at most one, and only together with `code`. The whole license texts of code somebody else wrote |
| `plan` | `plan.json` | at most one. How to make it, for the project's page, see The plan |
| `step` | `steps/<name>.png` | the plan's pictures, up to 500, dark ones too. Only together with a `plan`, or in a `system` for what somebody needs first |

`<name>` is 1 to 80 small letters, digits, `-` and `_`, and starts with a letter or digit. `<program>` starts with a letter and has no `-`, because programs import each other by it.

Each entry has `path`, `kind`, `bytes` and `sha256`. It can say what it is for: `label` (100 characters), `note` (400 characters, what the file assumes), `for` (up to 1,000 names from `pieces`), `number` and `of` together (sheet 2 of 3), `unit` (`mm` or `in`), `paper` (`letter` or `a4`), `copies`.

**A file that was sent for an earlier version** isn't sent again, and still is looked at again under its new path and kind. When the yes comes, the site looks at the whole version together, with every file in it.

**The way it is used:** from nurb 1.57 on, `view.glb` and `picture.png` show the thing the way it is used, and so does `size_mm`: a wall mount hangs, and the print files still lie. What the design only shows is in `view.glb` as meshes called `context@@<n>`. Each says in its `extras` what it is: `beside` is `thing` or `place`, which is a flat bit of wall or desk with one side, and `look` has its `color`, and with `clear` a `share`, how much of it is seen. One with a color of its own has no `beside` and belongs to the thing. `asset.extras.in_use` says how it is looked at, so the page doesn't work it out again: `from`, the side, `window`, the picture's left, low, right and high edge in mm across and up as seen from there, measured from the origin, and `cut`, those of the four edges, as 0 to 3, at which something is cut off and fades out. The made thing is always whole in it. A scan or a mesh from a file is never drawn in it. The picture of a whole system has them too, each tool in its holder, and there its `size_mm` is that of what gets made. A thing with nothing beside it has `in_use` too when its usual side would only show its back. Without `in_use` it is a project from before, or one whose usual side is the right one, and the page shows it as always.

**Limits:** 40 MB for a file, 20 MB for `design.json`, 1 MB for a `board` and 8 MB for it unpacked, 90 MB for a packed `mesh`, 200 MB for one unpacked and 300 MB for all of a version unpacked, 5 MB for a photo, 15 MB for each video, 1 MB for `plan.json`, 300 KB for a picture of the plan and 60 MB for all of those, 250 MB for the sum of all `bytes` in a version. The site also has limits for a person and a day.

No two entries share a path. Two entries may have the same bytes, and then they have the same kind.

**What is looked at in every file, by both sides:**

| | Rule |
| :-- | :-- |
| `design.json` | what `share.checked` takes, in a format this nurb knows. `fixed` in it agrees with `kind` in the list. See the next section for what is inside |
| `mesh` | with `.gz`: it begins with the bytes `1f 8b 08 00 00 00 00 00`, so no name, comment or time is in it, holds one thing and has nothing after it. What is in it follows the rule for that ending inside a design |
| GLB | version 2 in one piece, a JSON chunk and at most one binary chunk. No `uri` in buffers or images, no `extensionsRequired` |
| PNG | whole chunks from `IHDR` to `IEND` and nothing after, at most 8,000 pixels a side. No `tEXt`, `zTXt`, `iTXt`, `eXIf` or `tIME` |
| PNG of the plan | the same, and only the chunks `IHDR`, `PLTE`, `tRNS`, `IDAT` and `IEND` |
| `plan.json` | what The plan says |
| JPEG photo | at most 8,000 pixels a side. Before the picture only JFIF and a color profile: no EXIF, XMP, IPTC or comment. The app takes them off |
| MP4 | exactly what nurb writes, see The video. Otherwise `film` |
| STL | binary, and exactly as long as its number of triangles says |
| 3MF | stored or deflated, nothing encrypted, no name twice in any spelling of its capitals, at most 1,000 files and 200 MB unpacked. The files stand one right after the other and then the directory, with the same names in both places, no comment and nothing in between. All but the empty file below are clean XML in UTF-8, without a zero byte, DOCTYPE or ENTITY, and all but the models are at most 1 MB. A `.rels` has no `TargetMode` and no `Target` with a colon, so nothing leads out of the file. Only `[Content_Types].xml`, `_rels/.rels`, models and their relations under `3D/`, and `Metadata/model_settings.config`, whose elements are `config`, `object`, `part` and `metadata`, with the keys `name`, `extruder`, `wall_loops` and `sparse_infill_density`. No slicer project, because that holds the person's printer and its start commands. For a pause, PrusaSlicer's `Metadata/Prusa_Slicer_custom_gcode_per_print_z.xml` together with an empty `Metadata/Slic3r_PE.config`, never one without the other: at least one `code` element, each with `type` 1 and `gcode` M601. XML is compared by what it means and not by how it is spelled |
| ZIP of a `board` | packed as strictly as a 3MF, and exactly these eight files: `board.GTL`, `board.GBL`, `board.GTS`, `board.GBS`, `board.GTO`, `board.GBO`, `board.GKO` and `board.drl`. Each is ASCII with `\n` after every line, and each line is one of those that nurb writes: `GERBER` and `DRILL` in `published.py` are the whole list. The last line is `M02*`, in `board.drl` `M30`. So there is no comment and no name of anybody in it. Otherwise `type` |
| SVG | only `svg`, `g`, `path`, `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `text`, `tspan`, `title` and `desc`. No `style`, no attribute that starts with `on`, no address other than `#…`, no DOCTYPE, CDATA or processing instruction, `xmlns` once, at most 100,000 elements |
| DXF | text in pairs from `SECTION` to `EOF`. What is drawn is `LINE`, `ARC`, `CIRCLE` and `LWPOLYLINE`. Blocks are empty. A comment (999) is skipped before anything is judged |
| PDF | one table of objects that points only at objects found by reading the file from front to back. Every stream has its length as a number. No packed objects, no encryption, no attached files (`/EF`, `/FS`, `/AF`, `/Filespec`, `/EmbeddedFile`, `/FileAttachment`), no forms, no `#` in a name. `/S` is followed by `/URI` or `/Transparency` and nothing else, so the only action there is goes to an address, and the only address is `https://nurb.app` |
| TXT, code | UTF-8 without a zero byte. Code at most 200,000 characters |

Each program under `code/` is, letter for letter, the program of that name in the design. There are two exceptions, both written by nurb. What a board starts with, `code/code.py` or `code/code_<board>.py`, is exactly `# Starts <program>.py, which is the program.` and `import <program>`, a line each, and that program is in the design. And what comes from the wires, `code/wiring.py` or `code/wiring_<board>.py`: its first line, `import board`, and names for pins (`SOIL_DATA = board.GP4`), nothing else. Whether they are the right pins only a build can say. So nurb never puts this file on a board: it writes its own from the design.

### The video

nurb can draw a thing going together, piece by piece, and makes a video of it on the person's computer. On the project's page it plays over the model, once and without a loop, when somebody asks for it. A page without one has no button for it, so it may always be missing: older projects, a design of one piece, or a computer that can't make one.

**What it is:** H.264, 720 × 720 pixels, 30 pictures a second, 90 to 2,700 pictures (3 to 90 seconds), at most 15 MB (15,728,640 bytes), no sound. nurb aims at 1 Mbit a second, which is 4 MB for half a minute and 11 MB for one and a half, because with less the flat ground shows blocks and gets a tint that the page around it doesn't have. Both videos of a project have the same number of pictures.

**How long it is** follows from the steps: each takes as long as somebody needs to see what comes, where it goes and what it is called. Until nurb 1.55 it was 30 seconds and 5 MB at most, and those versions refuse a whole project with a larger video in its list. No version opens a project by its video. So the list that the site hands to apps leaves both videos out when one has more than 5 MB (5,242,880 bytes), and the page plays them all the same.

**What it shows:** the finished thing for about a second, then each step, then the finished thing for about two seconds. A design with colors of its own has them from the first picture to the last, so every moment has the colors of `picture.png`. In one without, what moves is orange and the rest is gray until the end. What the thing is for, like the hammer on its hook, goes on in the last step from nurb 1.57 on: always gray, cut off where it is larger than the picture, and without a word, because it is no piece. The words in it are the project's title and the names of pieces. One from nurb 1.55.0 holds the finished thing for four seconds and ends with "Made with nurb", which stays allowed. The ground is `#E5F0FB` in `film.mp4` and `#141A22` in `film-dark.mp4`, which are the colors that the left side of the page has, and the topmost 32 rows of every picture are nothing but that ground.

**No file has room for anything else.** An ordinary MP4 says when and with what it was made, and an encoder can leave notes between the pictures. So nurb writes the file itself, and whoever checks puts its head together again from five things and compares every byte: the encoder's two sets of parameters (SPS and PPS), the size of each picture, which of them are whole pictures, and where the pictures begin. `film_head` in `published.py` and `head` in `packages/ui/src/viewer/video/mp4.ts` write the same bytes.

- The file is `ftyp`, `moov` and `mdat`, in this order and nothing after. `ftyp` is `isom`, version 0x200, with `isom`, `iso2`, `avc1` and `mp41`.
- `moov` has `mvhd` and one `trak`, for pictures. The times of making and changing are 0, the language is `und`, the handler has no name, `compressorname` is empty, and every clock runs at 30 a second. There is no `udta`, `meta`, `uuid`, `free`, `edts` or `ctts`.
- All pictures lie in one chunk, one right after the other and in the order they are shown. The first is a whole one.
- `avc1` has one `avcC` with one SPS and one PPS, each at most 64 bytes, and `colr` with `nclx`, the colors and the usual range. The profile is Baseline, Main or High, with 4:2:0 and 8 bits. The SPS itself says 720 × 720, whole frames and no scaling lists.
- **The colors** are 1, 13, 1 or 1, 13, 6: the primaries of sRGB, its curve, and the matrix that the encoder used, BT.709 or BT.601, which is what Windows uses. They stand in `colr` and in the SPS, and both say the same, because Safari goes by one and Chrome by the other. With the curve of a usual video, 1, a browser makes the ground a little lighter than the page around it. No encoder writes this by itself, so the app puts it in.
- A picture is made of NAL units with their length in four bytes. All of them are slices of kind 1, or all of kind 5 in a whole picture. So no SEI (6), which is where an encoder writes its name and settings, no parameters in between (7, 8), no marks (9) and no filling (12). The app takes them off.

**What the site looks at besides,** because a file can keep to all of this and still show something else:

1. **The ground.** It takes at least 12 moments out of each video: the first picture, the last, and the others at moments it picks anew each time, spread over the whole length. In each, the topmost 32 rows are the ground's color, within 16 of 255 for red, green and blue. An ordinary video fails here, without a look that costs money. It is refused with `film`.
2. **The look that every picture gets.** The same moments go to it on one sheet, beside `picture.png`, with the same questions as for a photo, and with one more: is this the thing in `picture.png` being put together out of its pieces, and are the words in it the title and names of pieces from the list? A clear "no" holds the version for a person, as with any other clear answer.
3. **Both videos.** What was looked at in the light one says nothing about the dark one.

What lies between two moments isn't seen, so somebody could hide a flash there. That is why the moments are never the same, and why a video can be reported and hidden like a picture. A hidden video is missing in the list the site hands out, and the page shows the picture. When the site hides `picture`, it hides the videos too, because they show the same thing.

The site hands a video out as it came, or makes it anew, as it does with photos. It isn't one of the files to download, and not in the ZIP of those. It may stand in `og:video`: Messages on a Mac or an iPhone plays an MP4 there by itself when everything in the preview is under 10 MB together.

**Nobody has to have it.** When a video can't be made or stays too large, the app publishes without one and says so. When the site refuses it with `film`, the app offers to send the version without it. The project's name is in the video, so the app never sends one that was made with another name.

### Inside `design.json`

It is today's `part.json`, formats 1 to 3 (`share.bundle` writes it, `share.land` opens it), format 4 for a large design, format 5 for one with leather, format 6 for one that says how it goes together with others, format 7 for the page of many designs and format 8 for one with words from nurb 1.62, without the notes and with only the fields listed below. A nurb that knows the format opens it without knowing anything about projects. It holds more than one file, so whoever looks at a project has to look in here too:

- `source`, `modules[].source`, `parts[].source`: Python that builds the shape. It runs on the computer of whoever opens it. A design that is plain can open without a question, see Plain designs.
- `programs[].source`: code for boards.
- `files[]`: base64 in `content`. From format 4 on an entry can have `file` and `bytes` instead, see Large designs. The endings allowed are `.stl`, `.3mf`, `.step`, `.stp`, `.obj`, `.ply`, `.glb`, `.svg`, `.png`, `.jpg`, `.jpeg`, `.py`, `.json`, `.csv`, `.txt` and `.toml`, and each file is what its ending says. 3MF, GLB and PNG follow the table above. An STL may also be text. A JPEG follows the rule for photos. An SVG somebody drew may have more elements than nurb's own, as long as nothing in it runs, moves, fetches or links: no script, no `image`, `a`, `set`, `animate…` or `foreignObject`, nothing of a web page (a namespace with `xhtml` in it, `srcset`), and in styles no `@`, `animation`, `transition`, backslash, `image-set()`, `src()` or `url()` other than `url(#…)`. Spaces and quotes are taken out of a style before it is judged. At most 100,000 elements.
- Text people wrote: `title`, `card_md`, `parts[].title`, `parts[].card_md`, `measurements[].how`, `hardware`, `print_settings`.

A `fixed` design is its shape and what loads it: the source of `share.fixed_source`, one file, `meshes/snapshot.stl`, a binary STL, and no `modules`, `parts`, `programs` or `measurements`.

**Somebody's own scan:** a design can be built from a scan (`objects/<name>.stl` without an `objects/<name>.step` beside it, which would make it a model from its maker). From nurb 1.57 on, the person is asked whether it goes along. Left out, the project is `fixed`. Left in, it is `whole` and the scan is one of its `files`. A design with wood, bought parts or electronics can't be `fixed`, so it goes only once they said yes. An update may turn a `fixed` project into a `whole` one and back. The view, the pictures, the steps and the videos never show a scan.

**Large designs.** Base64 makes a mesh a third larger, and all of `design.json` has to fit in memory at once. So when a design would have more than 20 MB, its meshes lie beside it as files of the kind `mesh`, and `design.json` has format 4. An entry in `files[]` then names its mesh with `"file": "design/1.stl.gz"` and says with `bytes` how large that is unpacked. It has no `content`. The ending of `path`, in small letters, is the one of `file`. Two entries can name the same file, which is how a mesh with two names is sent once. Every `mesh` in the list is named by the design, and every `file` in the design is in the list, otherwise the design is refused with `design`. Pictures, drawings, code and tables always stay inside, where whoever looks at a project sees them. A design that fits is never sent this way, because a nurb from before format 4 can only say "Update nurb, then open it again."

**Leather.** A design that makes a piece of leather has format 5, because a nurb from before can't build it and has to say "Update nurb, then open it again". When it is also a large one, its meshes lie beside it as in format 4, and it stays format 5. In the list its pieces have `leather` as their `how`. `plan.json` has no cuts for them: the page shows them from the list, and the pattern is a file of the kind `true-size`.

**Parts of a system.** A design whose code takes the words of `nurb.systems` says where it goes on, and has format 6, because a nurb from before doesn't have them and has to say "Update nurb, then open it again". Format 6 goes before the others: with leather in it, or with its meshes beside it as in format 4, it stays format 6. It has no other fields than those below. What fits what stands in its code, in the constant `SYSTEM` of a shared file, and the site doesn't have to read it.

**Many designs.** The design of a project whose `whole` is `set`, see Many designs, has format 7. It has a `name`, a `title` and an empty `source`, and no `modules`, `parts`, `programs`, `files` or `measurements`: its designs are projects of their own. A nurb from before would open only this one file, so it has to say "Update nurb, then open it again". Any other design in format 7 is refused with `design`, and so is a `set` in another format.

**Words from 1.62.** A design that says a word to one of nurb's functions which an older one doesn't take (`opens` for a clip, `often` for a cover that snaps in), or that carries a job (`nurb.jobs`), has format 8, because a nurb from before fails on it in every build and has to say "Update nurb, then open it again". Format 8 goes before formats 1 to 6, also with meshes beside it as in format 4. It has no other fields than those below.

**The fields it can have,** and no other one, because nobody would see what is in it:

| In | Fields |
| :-- | :-- |
| the design | `format`, `name`, `title`, `fixed`, `making`, `params`, `size_mm`, `hardware`, `print_settings`, `checks`, `source`, `card_md`, `modules`, `parts`, `programs`, `files`, `measurements` |
| `making` | `printed`, `rows`, `along` |
| `making.rows[]` | `how`, `name`, `count`, `material`, `letter`, `grain`, `size`, `thick` |
| `params[]` | `name`, `kind`, `value` |
| `hardware[]` | `name`, `count`, `note` |
| `checks` | `fail`, `warn` |
| `modules[]` | `name`, `kind`, `source` |
| `parts[]` | `name`, `title`, `source`, `card_md` |
| `programs[]` | `name`, `source` |
| `files[]` | `path`, `content`, `executable`, and from format 4 on `file` and `bytes` in place of `content` |
| `measurements[]` | `name`, `value`, `unit`, `how`, `provisional` |

- **Packing leaves another field out,** so a person never hears of it. Whoever checks refuses it: `design`, with `where` as a JSON Pointer, `/parts/0/memo`. That never happens to a design nurb packed.
- **Opening reads past a field it doesn't know,** as every nurb does today. So an older nurb opens a design with a field that came later, just without it.
- **A field that comes later** gets into this table and onto the site first, and into the app after that. If a design is wrong without it, `format` goes up instead, and an older nurb says "Update nurb".

It has at most 300,000 values, counted as the commas and opening brackets outside of texts.

### Plain designs

A project whose design is plain opens with one click. Nearly every design needs only a few things: it is **plain** when its code uses nothing else. `engine/src/nurb/plain.py` is the rule, a list of what is allowed, and it reads the code without running it.

| | A plain design |
| :-- | :-- |
| Modules | `nurb`, `nurb.electronics`, `build123d`, `math` and the like, what computes in `numpy`, a few words of `typing`, `dataclasses`, `functools`, `collections` and `enum`, and the design's own files |
| From nurb and build123d | their words for shapes. Not nurb's inner modules and nothing that writes a file. What reads one (`load_mesh`, `import_stl`, `import_step`) names a file of the design, right there in the code |
| Never | `open`, `eval`, `exec`, `getattr` and other ways of Python out of the design, names with two underscores in front, texts that are filled in by following dots, what one file of the design only imported and hands on, types that would have to be run to be read, more code beside its parts. A name that could lead out of the design asks wherever it isn't certainly the design's own |
| A program for a board | what the board is made of: pins, screens, sound, time. Not a keyboard, a drive or a radio, and nothing that changes how the board starts. nurb's own tried programs may do what they do |

- The app checks it **when it packs** and tells the person what is in the way, and **again when it opens a project**, because the site can't read Python and a project can come from an app that somebody changed.
- A project that isn't plain can be published, and opens like a link does: the app asks "Trust and build" first. The person who publishes it is told so.
- Which rule counts is the one in the app that opens it. It may get wider with a new nurb, and a newer design asks in an older nurb, which costs a question and nothing else.
- **On which systems** a plain one opens with one click goes by whether walls stand around a design's build there (`sandbox.walled("part")`): on a Mac, and on a Linux whose kernel has them. Everywhere else every project asks "Trust and build" first, as a link does. One that was opened with a click asks once as well if the walls are ever gone. The site needs to know nothing of it.
- It closes the easy ways and is no wall. Putting a program on a board has a yes of its own, in any case.

### Notes stay at home

What a person or their agent wrote down for themselves is not published. `published.without_notes` takes it out, and what the design builds stays the same:

| | What goes along |
| :-- | :-- |
| Comments in the code of the design and of its boards | nothing, with one exception: lines at the left edge, one right after the other, that name a copyright and a license. Somebody else's code comes with them, and they have to stay with it. When code goes along that asks for its whole license text, the text is in `code/LICENSES.txt`, once, under the names of the files it is for |
| Explanations in the code (docstrings, texts that stand alone) | of a `@part` or `@assembly` only the lines that explain one of its sizes, `width: from end to end`, because nurb shows them beside that size. Of everything else nothing |
| The card (`card_md`) | only settings nurb knows by name, see below |
| Saved sizes | nothing. They have names somebody gave them, and the project is one size |
| How something was measured (`measurements[].how`) | the words `from a published project`, instead |
| Texts in a PNG inside the design | nothing |

A card that goes along is one block and nothing around it: ` ```toml `, then lines, then ` ``` ` and a line break. A line is `[printer]`, `[part]` or `[accepted]`, each at most once and in this order, or `name = value`. A name is small letters and `_`. A value is a JSON number, and outside `[accepted]` also `true`, `false` or a list of numbers. `material` alone is a text, and one of `"pla"`, `"petg"`, `"tpu"`, `"abs"`, `"asa"`, `"pc"` and `"pp"`. No comments and no other table.

If the notes can't be taken out without changing what the code does, for example because it reads its own explanations, the project isn't published. The site checks the card and `how`, which needs no Python, so it skips the cases in `refused.json` that say `"by": "app"`. The app checks the code too, and that the names in a card are ones nurb knows.

What nurb can't tell from a note is a text the code keeps or uses: `reason = "for Anna"` stays. So the app shows the code before the yes, too.

What does go along, and what the app therefore shows before the yes: names of parts, sizes, measurements and files, the lines that explain a size, words that are part of the design such as an engraving, and data files the design reads.

## The plan

A project's page shows how to make the thing, without a download. What it shows comes from `plan.json` and the pictures beside it, which nurb makes from the same build as the files (`project_files.as_page`). It is words, numbers and names of pictures. **The page never works out a size, rounds one or draws a cut,** and it shows every text as text.

A plan is optional. A page without one shows `pieces`, `buy`, `tools` and the files.

| Field | What it holds |
| :-- | :-- |
| `nurb` | 1, the version of the plan. The only one that is needed, with `pictures` when there are any |
| `need` | up to 60 tools: `name`, `why`, and `kind` for those a page can have a drawing of: `saw`, `drill`, `printer`, `laser`, `cnc`, `cutter`, `computer` |
| `home` | up to 60 names of what people have already |
| `cuts` | up to 4, one for each `tool` (`saw`, `cnc`, `laser`, `cutter`): `unit` (`in`, `mm`), `say`, up to 300 `sheets` and up to 1,000 `rows` |
| `cuts[].sheets[]` | `picture`, `material`, `size`, `left`, `mirrored`, up to 20 `notes` |
| `cuts[].rows[]` | `letter` (4 characters), `name`, `count`, `size`, and `drawing` when the PDF has one to drill from |
| `order` | up to 1,000 pieces a service makes: `name`, `count`, `say`, `picture` |
| `prints` | `bed`, up to three numbers in mm, and up to 1,000 `rows`: `name`, `count`, `say`, `picture` |
| `steps` | up to 500: `title`, `say`, `picture`, up to 200 `takes` (`name`, `count`), `use`, `careful` when it says what to try before anybody relies on it, and up to 10 `notes`, each a `title` ("What may get wet?") and a `text` |
| `chapters` | for a long plan, up to 100: `title` (60 characters) and `from`, the step it starts at. Steps count from 1, the first chapter starts at 1, each starts after the one before, and none after the last step. Without it the steps are one run |
| `wiring` | `picture`, `closer`, a second picture, and up to 1,000 `rows`: `text`, `where`, `color` (`#` and six hex digits) |
| `pictures` | `{"step-1": {"size": [360, 252], "dark": true}}` for every picture named above and no other |

- Needed in each: `name` in `need`, `name` and `count` in every row with a count, `picture` in a sheet, `tool` and `rows` in a cut, `rows` in `prints` and `wiring`, `title` in a step, `text` in a wire, `title` and `text` in a note of a step, `title` and `from` in a chapter, `size` in a picture. Anything else may be left out or `null`.
- `say`, the `notes` of a sheet and the `text` of a note have up to 2,000 characters, the `title` of a chapter 60, every other text up to 200, none of them a line break, with the rules for text above. A `count` of 0 is "some". Sizes are texts, the same as in the PDFs.
- **What to buy stands in the list alone,** in `buy`, so it can't say two things. The page puts it into the plan.
- **A picture's name** is 1 to 60 small letters, digits and `-`, starts with a letter or digit, and doesn't end in `-dark`. Its file is `steps/<name>.png`. With `dark` there is `steps/<name>-dark.png` too, for a dark page, because black wires vanish there. Without it, the one picture is for both. The pictures are clear where nothing is drawn.
- `size` is in points, 1 to 1,000 a side, for the page to keep the room. The file has three pixels a point, give or take one pixel, and so has the dark one.
- The files under `steps/` are exactly the ones the plan names, and in a system also those that `system.first` names. These need no plan.
- A `fixed` project has no `wiring` in its plan.
- **Nobody can hold the words against the design** without building it. So the page never says that they were checked. Only the files say that of themselves.

**Newer and older:** it goes as with `design.json`. A field that comes later gets onto this page and the site first and into the app after that. Packing never writes another one, whoever checks refuses it (`plan`), and whoever shows a plan reads past it. `nurb` goes up when a plan would be wrong without the new thing: a site that doesn't know that number refuses with `newer`, and an app shows the project without its plan.

**A hidden picture** is missing in the list the site hands out, and `plan.json` still names it. So the page goes by the list: a step whose picture isn't there is shown with its words.

**More than fits:** the app leaves out what is worth least and says so before the yes. Of the pictures the dark ones go first, then those of the single prints, those of ordered pieces, and those of the steps last. No step ever goes. Of the files the single pieces go first, because the print files have all of them.

## Systems

A system is a set of parts that fit one another, like tiles for a desk and what stands on them. **Everything is an ordinary project.** The system is one, with `system` in its list. Its picture and its 3D view show the whole, and its files are what somebody needs first: the base and the test print. Each part is a project of its own whose list says what it is `for`. So versions, credits, licenses, limits, the look, reports and taking down are the same as everywhere, and a nurb that knows nothing of systems sees projects.

The app offers it only when `GET /hello` has `"systems": true` and its own switch is open.

**`for`, in the list of a part:** `{"system": "k3F9xQ2mPa", "fits": {"foot": 1}, "say": "2 × 2 holes"}`

| Field | Rule |
| :-- | :-- |
| `system` | needed: the system's id. The site takes a part whose system isn't there or is gone, and then it is a project like any other |
| `fits` | which fits it uses, up to 40, each with the version nurb checked it with, a whole number from 1. A name is `foot`, or `cobble.foot` for one of the system that this one stands on: small letters, digits and `_`, a letter first, up to 40 on each side of the dot |
| `say` | what it takes there, up to 60 characters |

**`needs`, in the list of a part that can't be used without others:** `[{"parts": [{"name": "Pin", "count": 2}, {"name": "Locking key", "count": 2}], "files": ["files/needed-2-pins-and-2-locking-keys.3mf"]}]`

| Field | Rule |
| :-- | :-- |
| `needs` | up to 20, one for each number that its sizes take, the usual size first. Without it the part is used by itself |
| `needs[].parts` | needed, 1 to 20: `name` (100), as it is called on the system's page, and `count`, a whole number from 1 to 1000 |
| `needs[].files` | up to 20 paths of a `3mf` in this list, which print exactly those parts. Empty when they don't fit on a bed |
| `needs[].sizes` | the paths of the part's own `3mf` that this is for. Left out when it's for all of them |

- **The page says it before the download,** with the picture of each where the system has one, and the system's page says it under the part. `READ ME.txt` names the numbers and the file.
- **Those files are in the part's own ZIP** and never one of its sizes. "Download all" of a system leaves them out, because the parts are in there themselves.
- **The design has those parts too,** so whoever opens only this one has them. An app that doesn't know `needs` reads past it, and a list without it is as good as ever.

**`system`, in the list of the system:**

| Field | Rule |
| :-- | :-- |
| `whole` | needed: `wall`, `drawer`, `desk` or `stack`, or `set`, see Many designs |
| `first` | up to 20, in the order somebody needs them: `name` (100 characters, needed), `say` (200), `count`, `file`, `sizes`, `picture`, `link` and `test` |
| `first[].file` | the path of a `3mf` or an `stl` in this list. Without one it is something to buy |
| `first[].sizes` | not needed. The same thing in 1 to 20 sizes to choose from, each with `name` (40, like "4 × 4") and `file`, a `3mf` or an `stl` in this list. `file` of the entry itself is one of them, best the usual size. It stays one part in every count |
| `first[].picture` | `steps/<picture>.png` is in this list. Clear where nothing is drawn, because pages are light and dark |
| `first[].link` | where to get it: `https`, up to 300 characters, a host with a name, no port and no password |
| `first[].test` | `true` for the test print, which is no part |
| `facts` | up to 8 lines about it, `name` (20) and `say` (200) |
| `invented` | not needed. For a system built on somebody else's open idea: `by` (100, needed) is only the name of who had it, `link` and `label` (40) go together and lead there, with the same rules as `first[].link`, and `license` (200) is the line about the idea's own license. The page names them first, then its owner as who started the page. `social.png` says it too. `license` of the list still is the one of the files |
| `wishes` | not needed. Up to 3 things its owner would like somebody to make, `name` (60, needed) and `say` (100). They stand on the page while nobody else has made a part, each with "Make this one" |
| `fits` | the version of each fit right now, as in `for` |

- **The order:** the system first, because its id goes into every part. Then each part with a `POST /projects` in the order the parts should stand on the page. A part may go up while the system still waits for its look.
- **The system's `design`** in `POST /projects` is the SHA-256 of `nurb-system-1:` and the project's id in the library, as hex. A system is not one of its parts.
- **Its design** has the parts that are needed first, and every shared file and measurement that any of its parts uses. Whoever opens all of it gets those from here, and from each part only the part.
- **A part that is public already** gets `for` with its next version, and keeps its id and its address.
- **Several sizes of a part** are several `3mf` in its own list, each with a `label` like "Base plate, 5 × 5" and the size in its file's name, because people see that in their ZIP. nurb sends up to 10 of a part's saved sizes, each built and checked like the part itself.
- **Nobody's own fit goes along.** Every shape and every file is made at the room where `SYSTEM` starts.

| Request | Who | Does |
| :-- | :-- | :-- |
| `GET /systems/{id}?next=` | all | `id`, `address`, `title`, `version` and `parts`, those of its owner, each with `id`, `address`, `title`, `version`, `say`, `fits`, `picture` and `at`, the moment that version became public, like `2027-01-02T13:45:10.123Z`. `others` has the parts by everybody else, each with `by` too, newest first and a hundred at a time. `next` leads on, and is `null` at the end. 404 `unknown`, 404 `hidden` and 410 `gone` as for a project |
| `GET /systems?page=` | all | `all`, how many there are, and `systems`, where most is happening first and a hundred at a time: `id`, `address`, `title`, `about`, `by`, `license`, `whole`, `facts`, `fits`, `parts`, `people`, `new` (parts in seven days), `picture` and `on` |
| `PUT`, `DELETE /systems/{id}/hidden/{project}` | owner of the system | takes a part by somebody else off the page, and shows it again. `{"hidden": true}`. The part's own page stays, and whoever made it reads on their account who hid it. 404 `unknown` when nobody else has such a part there. Can be asked again |
| `DELETE /systems/{id}` | owner | takes the system down with every part its owner put on it, also one that waits. Can be asked again |

`DELETE /projects/{id}` takes down only that one. `nurb://open/<system>` opens a system with all its parts, and `nurb://make/<system>` starts a part of one's own for it. `nurb://make/<system>?for=A%20headphone%20stand` does the same for a wish: the app puts the words into the chat's field, cut at 60 characters and as plain text, and never sends them itself, because a stranger wrote them.

**Parts by others** stand on the system's page as soon as they are public, under their maker's name. They are in `others` and never in `parts`, so that opening a system takes along only what its owner made.

**What a chat is about stays on the computer.** The app gets the public systems and their parts, and compares there what somebody asks for.

**An earlier fit.** A part whose `for.fits` has a lower number than the one of the same name in the system's `system.fits` stands on the page as made for an earlier version. It is back with the version that was checked again. A fit the system doesn't name counts as fine. Nobody's part is changed or sent without its maker.

**A system on another system** has both `system` and `for`, and is never shown as a part. The names of the fits from below have the other system's short name in front, `cobble.foot`. `from` names the other system, so its credit and its terms go along.

### Many designs

A project can also have many designs that don't fit one another, like small bricks, bags and pallets for a model yard. It goes up as a system does, with `"whole": "set"`: the project first, then each design with a `POST /projects` and `for`, one yes to all the lists, and it goes on after a restart. People never read "set". They read "project" and "designs".

- **Its list** has `facts` when there is something to say. `first`, `invented`, `wishes` and `fits` belong to systems, and a `set` with one of them is refused with `field`. `pieces` and `buy` are empty, `tools` are those of all its designs, and it has no `size_mm`.
- **None of its designs is in its own files,** see Many designs under Inside `design.json`. `picture`, `social` and `view` show the first six.
- **A design** says only `{"system": "k3F9xQ2mPa", "say": "18 × 8.6 × 5.6 mm"}` in `for`. An assembly is one design, and its pieces stay inside. It has a page and an address of its own, and that page names the project. It can have another license than the project, for example because it was made from an NC one.
- **Only the owner adds designs.** Somebody else's `for` with this id counts for nothing, and their design is a project like any other.
- **A design that is public already** gets `for` with its next version. It keeps its id and its address, and no longer stands in a list by itself.
- **While none of its designs can be seen,** the project stands in no list, and its page says that it can't be shown. So nobody sees it empty while its designs are being checked.
- **Taking down one design** with `DELETE /projects/{id}` also hides `picture`, `social` and `view` of the project, because they can show it. Its next version brings new ones. With the last design that is up or waits, the project goes down too. `DELETE /systems/{id}` takes down all of it.
- **In lists** it is one project, in the place of its designs, and has `set` instead of `system`, see Lists of projects. `GET /systems/{id}` has its designs in `parts`, `GET /systems` doesn't have it, and `same_as` is never about one of its designs.
- **Opening** `nurb://open/<id>` takes every design from `GET /systems/{id}` into one project. Nothing of the project's own file is needed for it. They can have gone up at different times, so of a file that several of them bring, the one of the newest `at` counts.
- **When its designs fit together one day,** its next version has another `whole` and is a system, at the same address.

### One press as the yes

Whoever adds a part to somebody else's system can say yes with one press, without the whole page before it. It is the one exception to "a yes covers the list on the screen".

**Beside the finished part the app shows, all at once,** where it goes, what others may do with it, the name that will stand under it, the button, and "Look at it first", which opens the whole page with its list.

**It shows the whole page by itself in place of the button**

- the first time: `one_press` in `GET /me` is false or missing
- when nurb finds something private or something that stands out: a name, an address, a photo, a file from somebody's own computer, a scan
- when the terms aren't the system's, or it was made from somebody else's design with other terms

**The yes** is `{"mark": "…", "yes": "one-press"}` in `publish`. After the whole page it is `"yes": "page"`, or nothing, as from an app that doesn't know this.

**The site takes one press** only when this person has said yes to a part for somebody else's system before, the system is public and somebody else's, the license is the system's, and there is no photo in the list. Otherwise it answers 409 `show_page`, and the version is still a draft: the app shows the whole page and sends the same mark again with `"page"`. What is private only nurb knows, so that rule is the app's alone. The look before anything is public is the same for both.

**One yes for many.** The person says yes to the marks of all the lists on their screen. The app keeps those lists and their files until each has been published, so what goes up later is what they said yes to, also after nurb was closed. Each step can be asked again and does nothing twice.

**In a list from the site** a hidden picture is missing in `files`. `first` still names it, and whoever reads it shows that line without one. A `whole` that a nurb doesn't know makes it a project like any other for that nurb.

## Reasons to refuse

The site answers 422 with `{"error": "a sentence for the person", "code": "…", "where": "…"}`. `where` is the field or the path. The app refuses for the same reasons before it sends anything. When they disagree, the site is right, and the app shows its sentence.

| Code | When |
| :-- | :-- |
| `json` | the list can't be read as JSON |
| `newer` | the list or the design is in a format from a newer nurb |
| `field` | a field is missing or isn't what the table says |
| `title` | no title, or more than 80 characters |
| `about` | more than 2,000 characters |
| `text` | characters nobody can see |
| `license` | not one of the two |
| `source` | an entry in `from` isn't a project's id and a version that was public, or stands there twice |
| `source_license` | made from an NC version, and not NC itself |
| `license_kept` | stricter than the version that is public |
| `credit_kept` | a project that the public version names in `from` is missing |
| `kind` | a kind of file nobody knows |
| `path` | a path that isn't the one for its kind |
| `twice` | two entries with one path |
| `missing` | a needed file isn't in the list |
| `many` | too many entries |
| `big` | a list, file, picture or version over its limit |
| `piece` | `for` names a piece that isn't there |
| `differs` | the bytes aren't the ones in the list |
| `type` | a file isn't what its ending says |
| `design` | the design can't be opened, or isn't of the `kind` in the list |
| `inside` | a file inside the design that isn't allowed |
| `3mf` | a print file with more than the table allows |
| `svg` | a drawing with more than the table allows |
| `pdf` | a page with more than the table allows |
| `photo` | a photo that still has EXIF or the like |
| `film` | a video that isn't one nurb made, stands beside a plan without steps, or whose dark one has another length |
| `code` | a program that isn't the one in the design |
| `notes` | the design still has notes in it, see Notes stay at home |
| `plan` | the plan has a field nobody knows, a value that isn't allowed, or pictures that don't fit it. `where` is a JSON Pointer into it, or the path of the picture |

## Newer and older

| | What happens |
| :-- | :-- |
| A field the reader doesn't know | It is left out. The site never hands out a field it doesn't know, because nobody looked at it, and tells the app in `ignored`, as JSON Pointers like `/files/4/color`. So the app can say what won't show before the person says yes. What was left out when the version was made stays left out, also when the site learns the field before the yes |
| A kind of file the site doesn't know | Refused with `kind`: nobody could look at it. When the list has a `board` or a `film`, the app then sends it once more without the kinds the site doesn't know, and says so in its question before the yes. The yes is to the second list |
| A kind of file or a `how` the app doesn't know, in a list from the site | The file is left out, the piece is shown without its `how`. The rest opens |
| `nurb` higher than the reader knows | "Update nurb, then open it again." This number goes up only when leaving something out would be wrong |
| `design.json` in a format the nurb doesn't know | The same sentence. The page and its files work without nurb |
| A nurb from before 1.62, given a project with many designs | It knows neither this `whole` nor format 7. It shows the project with its picture, and when somebody opens it, it says the same sentence |
| A nurb from before projects, given a project's link | It asks `/s/<id>/part.json` and `/s/<id>/part.png`, as for any link. The site answers with `design.json` and `picture.png` of the public version, so it opens like a shared part, without a credit. If the picture is hidden, `part.png` is a plain one |
| The same nurb, when the project can't be shown | 404 with `{"error": "no shared part at that link"}`, whatever the reason. That is the one answer it has a sentence for |
| More than the app knows, like a list with more files than it takes (`many`, `big`), from the site | The same sentence, "Update nurb, then open it again": whoever takes more is newer. A nurb up to 1.51.0 has 60 files as its limit and says that the project didn't arrive in one piece |
| An app older than `min_app` | It opens projects and takes them down. It doesn't offer Publish |

## Talking to the site

The base is `https://nurb.app/api/v1`, or `NURB_PEOPLE_HOST`. Only `https`, except for this computer itself. An id belongs to the host it came from, so the app keeps both.

JSON in and out. The app sends `Authorization: Bearer <session>` to the base and to nothing else. Addresses of files lead to another host: the app fetches them without the session, and doesn't take the session along when it is forwarded. A web page uses a cookie, and a changing request that comes from another site is refused.

| Request | Who | Does |
| :-- | :-- | :-- |
| `GET /hello` | all | `{"open": true, "publish": true, "min_app": "1.49.0", "say": null}`. The app shows Publish only when `open` is true. No answer counts as not open. `say` is a sentence for a pause |
| `POST /sign-in/code` | all | `{email}`. A code by email. The answer is the same whether there is an account or not, only `not_sent` may come when no email can go out. While the site isn't open, the answer is the same for everybody in that case too |
| `POST /sign-in` | all | `{email, code}`, answers `{session, name}`. `name` is `null` for somebody new |
| `POST /sign-out` | signed in | `{everywhere}`, true or false |
| `POST /me/email/codes` | signed in | `{email}`. A code to the new address and one to the old |
| `POST /me/email` | signed in | `{email, new_code, old_code?}`. With both codes the address changes now, answered with `{"changed": true}`. Without the old one it changes after a wait: `{"changed": false, "id": "…", "on": "2027-01-04"}`, and the old address is told |
| `DELETE /me/email?change=<id>` | signed in | keeps the old address: calls off that change and no other |
| `GET /names/{name}?shown=` | signed in | `{"state": "free"}`, `"taken"` or `"held"`. When it's taken, also `free`, up to three names that aren't. When it's held, `write_to`, an address for somebody it belongs to. `shown` is the name as the person typed it, for better ideas, and may be left out |
| `GET`, `PATCH`, `DELETE /me` | signed in | own profile. The first `PATCH` with a `name` also needs `"agree": true`: creating a profile is the yes to the terms, and the app says so at the button, with a link to `/terms`. The site keeps when that was and which terms they were. Nobody is asked for their age, because the terms say 16 or older. `is_16` from before is ignored. `DELETE` ends the account |
| `PUT`, `DELETE /me/picture` | signed in | the picture beside one's name, see Your picture |
| `GET /me/everything` | signed in | all that is one's own, with the addresses of the files. What one made is under `made`, each with `id`, `project` (its id) and `title`. What it says of other people's projects and of who designed them follows the rule of `GET /me/made`. The credits in one's own projects stay as they are |
| `GET /me/everything.zip` | signed in | the same as one ZIP with every file in it, also what others can't see. A file that stayed the same is in it once, in the first version that had it. `everything.json` in it says which file belongs where. The two requests share one limit a day |
| `GET /me/projects` | signed in | own projects with their states, see Lists of projects |
| `GET /me/builds?next=` | signed in | what others made from all of one's own projects, see "I made this" |
| `GET /me/made?next=` | signed in | what one made, from anybody's projects, see "I made this" |
| `POST /projects` | signed in | `{"design": "…", "old_link": {"id", "token"}}`. 201 with a new `id`, or 200 with the one there is, and `old_link`, the link that belongs to it |
| `POST /projects` with `designs` | signed in | `{"designs": ["…", "…"]}`, 1 to 100 different ones. Answers `{"ids": […]}` in the same order: those that are there, and a new one for each other. New ones are made in that order, in which they stand on a system's page |
| `POST /projects/{id}/versions?after=N` | owner | the body is the list itself. Needs an `Idempotency-Key`. 201 with `version`, `state`, `mark`, `news`, `missing` and `ignored` |
| `PUT /projects/{id}/files/{sha256}` | owner | one file from `missing`, as its plain bytes |
| `POST /projects/{id}/versions/{n}/publish` | owner | `{"mark": "…"}`. Starts the look. `yes` says how somebody said it, `"page"` or `"one-press"`, see Systems. Anything else is refused with `field`. The answer has `same_as` when the page of the system it is `for` already shows a part with the very same print files, by anybody: `{"id": "k3F9xQ2mPa", "address": "https://…", "title": "Pen cup", "by": {"name": "ben", "shown": "Ben Carter"}}`. This one then isn't shown on that page. That's no refusal, it has a page of its own. `GET /projects/{id}` says the same to its owner, and otherwise the field is missing |
| `DELETE /projects/{id}/versions/{n}` | owner | calls off a version that waits |
| `GET /projects/{id}`, `GET /projects/{id}/versions/{n}` | all | the project, see below |
| `GET /projects/{id}/versions/{n}/picture` | owner | `{"picture": "data:image/png;base64,…"}`, the drawing of a version that nobody else can see yet. `null` for one that was called off, for a hidden picture and for one over 700 KB |
| `DELETE /projects/{id}` | owner | takes it down |
| `GET /projects?tool=&next=` | all | what others can see, newest first, see Lists of projects. `next` comes from the answer before, and is `null` at the end |
| `GET /projects/{id}/builds?next=` | all | what people made from it, see "I made this" |
| `POST /projects/{id}/builds` | signed in | "I made this", see below. Needs an `Idempotency-Key` |
| `PUT /builds/{id}?after=N`, `PUT /builds/{id}/files/{sha256}`, `DELETE /builds/{id}` | who made it | changes it, sends its photo, takes it down |
| `PUT`, `DELETE /people/{name}/follow` | signed in | follows somebody, or no longer. `GET /me` and the answer of `PATCH /me` have **`follows`**, a list with the names of everybody one follows, `["maya", "theo"]`, empty for nobody. Only oneself gets it. Somebody whose account was stopped isn't in it. **`one_press`** in `GET /me` says whether one press is enough for a part on somebody else's system, see Systems |
| `POST /reports` | all | see Reports. Needs an `Idempotency-Key` |

**`design`** in `POST /projects` is the SHA-256 of `nurb-design-1:` and the part's id in the library, as hex. The library is the same on a person's computers, so both say the same, and the site gives them one project. It is never shown to anybody. A copy of a part has an id of its own and becomes a project of its own.

**A project as the site tells it:**

| | |
| :-- | :-- |
| `id`, `address`, `by` | `by` is `{"name", "shown", "picture"}`: the name, the shown name, which can be empty, and the address of the picture others see, or `null`. It is the same wherever somebody is named, and an app shows their letter where `picture` is `null` or missing |
| `state` and `shown` | `shown` is true only when others can see it right now. The app says "Public" by `shown` and never by `state`: a stopped person's project is `public` and not shown |
| `version` and `latest` | the version this answer is about, and the newest public one. `origins` and `from` take `version` |
| `list` | that version's list, with only what the site knows |
| `versions` | every public version with its `news` and the day it became public |
| `credits` | `id`, `version`, `title`, `name`, `address` and `license` of each source, as the site kept them. `name` and `address` are `null` once that person's account has ended. The app then shows the title alone |
| `addresses` | one for each `sha256` in the list |
| `yours` | for the owner, who also gets `waiting` (`version`, `state`, `mark`, `news`, `missing`, `ignored`, `reason`), `refused` for a last version that was refused, with its `reason`, and `reason` for a project that was hidden or removed |

**Lists of projects:** `GET /projects` answers `{"projects": […], "next": …}`. Each one has:

| Field | |
| :-- | :-- |
| `id`, `address`, `title`, `tools` | as above, from the newest public version |
| `by` | `{"name", "shown"}` |
| `made_with` | the tools in a few words, "Saw and drill" |
| `picture` and `is_photo` | the address of its first photo, and `true`. Without a photo, the address of its `picture`, and `false`. `null` when the site has hidden those |
| `on` | the day the project first became public. An update doesn't move it |
| `set` | only for a project with many designs: `{"designs": 8, "names": ["Brick", …], "pictures": ["https://…", …]}`, with the names of all of them and the pictures of the first six. Its `tools` are those its designs take now |
| `system` | only for a system: `{"parts": 9}`, by everybody, and `invented` as it was sent. Its parts aren't in this list by themselves |

"Only what I can make with my tools" and words to look for are the app's own work: it goes through the newest projects itself, so the site never hears what somebody owns or looks for in the app. On `/projects` the visitor's browser does the search. Only a link with words in its address, a reload or a visit without JavaScript sends them. The tools somebody ticks there are sent.

`GET /me/projects` answers `{"projects": […]}`, all in one, the one that changed last first. Each has `id`, `address` (`null` before it was ever public), `state`, `shown`, `latest`, `waiting` (`version`, `state` and `reason`, or `null`) and `reason` for one that was hidden or removed. It also has `title`, `picture`, `is_photo` and `on` as in the list above, while others can see the project. While `shown` is false, `is_photo` is `false` and the other three are `null`: the app has the design, and its own words and picture for it. For somebody at another computer, `waiting` also has the `title` of that version, and `for`, the id of the system or project whose page it goes on. A project with many designs has `"set": {"designs": 8}`, and `shown` is false while none of them can be seen. Each of its designs that others can see has `of`, the id of that project, so that a list of one's own shows one card for all of them. A system has `"system": {"parts": 220, "new": 5}`. `new` counts the parts by others since its owner last looked at the page. No email says so.

**`numbers`** in it says how one's own project does, `{"built": 2, "downloads": 9, "opens": 4, "views": 61, "since": "2026-12-30"}`, and is `null` while `shown` is false. `built` is how many other people said "I made this" and can be seen on its page. `downloads` and `views` leave out the owner's own while they're signed in on the website. `opens` is how often somebody opened it in nurb, the owner too, because the app doesn't say who. For the next app version, not built yet: the app asks for its owner's own projects with `?mine`, `GET /projects/{id}/versions/{n}?mine`, and the site doesn't count those. The app knows its own from `GET /me/projects`, so it still asks without a session and the site doesn't hear who it is. `since` is the day the last three start: the day it first became public, or the day the site began to count. Nobody but the owner gets `numbers`, here or anywhere else, and the app doesn't mention what's zero.

**An address of a file asks each time** whether the file belongs to a public version of a project that is shown, also when it was handed out before. So it stops working with the project, and nobody can keep one. The same is true of `/s/<id>/…` and of small pictures made from a file.

The site makes `address` from the first title. It never changes with a title, but it does with the person's name. So the app never puts one together or keeps it as the truth.

**What the site may change** between what was sent and what it hands out, and nothing else: photos, `picture`, `social` and a picture of the wiring (`wiring` as `.png`) are made anew, so their `bytes` and `sha256` are different. A JPEG stays a JPEG and a PNG a PNG, and one with a side over 2,400 pixels is made smaller to fit. The pictures of the plan are handed out as they came, and so is a video unless it is made anew. Fields it doesn't know are gone. A picture it has hidden is gone. The app checks what it downloads against the list the site hands out. It holds the person's yes against the mark.

**Why something was refused or waits** comes in a form that the app has its own words for:

```json
"reason": { "code": "child", "where": "photos/1.jpg", "say": "The photo shows a child’s face." }
```

`where` is a path from the list, or `title`, `about`, `news`, `note`, `code`, `design` or `picture` (the one beside a name), and is left out when it is about the whole. `say` is always there. The app uses its own words for a code it knows, with `where` ("The photo shows a child's face", "Try without the photo"), and `say` for every other code. While a version is `held`, nobody has decided yet, so the app says "may".

| Code | It shows, says or is |
| :-- | :-- |
| `child` | a child who can be recognized |
| `person` | somebody who may not want to be seen |
| `nudity`, `violence`, `hateful` | |
| `weapon` | a weapon or a part of one |
| `mains` | something that is wired to a wall outlet |
| `private` | an address, a phone number or the like |
| `spam` | advertising, or something that isn't a project |
| `copied` | somebody else's work |
| `file` | a file that didn't pass, with `where` |
| `unsure` | nothing in particular: a person has to look |
| `other` | only `say` says it |

**Other answers:**

| Status and code | Means |
| :-- | :-- |
| 401 `signed_out` | no session, or one that ended |
| 403 `not_yours` | it belongs to somebody else, for example because this computer is signed in as another person |
| 403 `not_your_link` | the token isn't the link's, or the link is gone |
| 403 `wrong_code` | the code by email is wrong, used or too old. `tries` says how many are left. At 0 the app offers a new code |
| 403 `not_listed` | only on a site for trying things out: it sends codes to a few addresses, and this isn't one of them. The app shows the sentence and lets the person type another address |
| 403 `no_name` | publishing, "I made this" and a picture need a name first |
| 422 `agree`, `name` | a yes is missing, or the name can't be used |
| 409 `name_taken` | somebody was faster |
| 409 `email_changed` | too late to keep the old address, or the change that waits is another one by now. `GET /me` says which |
| 403 `stopped` | this person can't publish. Taking down still works |
| 404 `unknown` | never was there, or never was public |
| 404 `hidden` | can't be shown right now. It may come back |
| 410 `gone` | down or removed for good. For a version: called off, too old or refused |
| 409 `waiting` | another version waits. `version` says which |
| 409 `changed` | another version became public since `after`, and `version` says which. For "I made this": it was changed since |
| 409 `key_used` | the `Idempotency-Key` came with something else before |
| 409 `hidden` | the project is hidden, so it takes no update |
| 409 `files_missing` | publish came before the files. `missing` says which |
| 409 `other_list` | the mark isn't this version's |
| 409 `show_page` | one press isn't enough for this version, see Systems. It is still a draft |
| 409 `no_draft` | no version waits for this file |
| 409 `already_public` | too late to call off |
| 409 `link_taken` | the old link belongs to another project, or the project has another link |
| 409 `moved` | the old link shows a project now |
| 429 `too_many` | a limit, with `Retry-After` |
| 503 `not_sent` | the email with the code couldn't be sent, so there is no code to type. The app stays where the address is typed, and the person can ask again |
| 503 `paused` | nothing new right now. Showing, downloading, calling off and taking down still work |

The app goes by the code. A code it doesn't know is shown as its sentence, and nothing is tried again by itself.

## States

A **project** is `new` (nothing public yet), `public`, `hidden`, `down` (by its owner) or `removed` (by the site, with a reason). Only `public` is shown to others.

A **version** is `draft` (files missing or no yes yet), `checking`, `held` (waits for a person to look), `public`, `refused` (with a reason) or `gone`. Older versions stay `public` beside the newest one. A refused update doesn't touch the project: what was public stays public.

```
draft ─ publish ─> checking ─ fine ─> public
  │                  │  └─ not sure ─> held ─ fine ─> public
  └─ a day, called off ─> gone         └─ no ─> refused
```

## Who wins

1. **The site decides, and the app asks.** What the app remembers about a project is never the truth about whether it is public. After an answer that got lost, the app sends the same request again or asks `GET /projects/{id}`. It never guesses. It says "taken down" only after the site has said so.
2. **The first to reach the site wins.** The order is the one in which the site takes requests, never a clock on somebody's computer. The site does each step that changes a state as one: it checks the state and changes it together.
3. **One version waits at a time.** A second one is refused with `waiting`, until the first is public, refused or called off, or a day old as a draft. The day counts from when the draft was made. A version that is called off keeps its place in the limits of the day.
4. **An update names what it was made from.** `after` is the version that was public when the person began, 0 for the first. If it isn't any more, the update is refused with `changed`, and the app says: "Changed on another computer."
5. **A yes is to one list.** It carries the mark. After that, the list and its files are frozen, and "fine" counts for that version alone.
6. **Each look has a number and counts once.** It is for one version, and an answer that comes a second time, or for a look that is over, changes nothing. When a version is `held`, the look that got it there is over, so it needs another. **"Fine" makes a version public only if** it still waits, the project is `new` or `public`, and the person isn't stopped. In a hidden project, or for a stopped person, it becomes `held`. In one that is down or removed, nothing happens.
7. **Down beats everything that still runs.** Taking down, removing and ending an account make every waiting version `gone`. `removed` beats `down`, and neither comes back. Publishing the design again makes a new project with a new id.
8. **Calling off never takes anything down.** If the version is public already, the answer is `already_public`, and the app offers to take the project down.
9. **A hidden picture stays hidden,** in every version of that project, also when it is sent again. The site remembers it by the bytes that came and by the bytes it made of them.
10. **An uploaded file belongs to the project.** It counts for later versions too and isn't asked for twice. A file that arrives after its draft is gone is thrown away with `no_draft`. Unused files go after a day.

**Asking twice changes nothing.** `POST /projects` with the same `design` gives the same project while it isn't down or removed. A file, a yes and a takedown can be repeated as they are. `POST …/versions`, `POST …/builds` and `POST /reports` need an `Idempotency-Key`, a new UUID for each time a person presses the button. The app writes it down before it asks, and asks again with the same one. The site keeps the key as long as what it made, and answers with how that is now: a version that somebody called off meanwhile comes back as `gone` and is never made again by itself. The same key with another body, or another `after`, is refused with `key_used`.

**Instead of the one that waits:** the app calls it off and sends a new one with a new key, which gets a number, a yes and a look of its own. If calling off says `already_public`, the app stops and says so, and the change becomes an ordinary update. After a `refused` version nothing waits, so there is nothing to call off. Only one of two computers can be first, and the other gets `waiting`.

A file or page can stay in a browser for up to five minutes after it was taken down.

[races.json](fixtures/races.json) plays each of these through, event by event, with the answer each side gets.

## "I made this"

`POST /projects/{id}/builds` takes `version`, `how` (`worked`, `changed` or `didnt`), `note` (up to 500 characters, with the rules for text above, line breaks allowed) and `photo`, `{bytes, sha256}` or `null`. The photo follows the rules for a photo. The answer has `id`, `version`, `state`, `edit`, `waiting` and `missing`, the photo if it has to be sent. The look starts by itself once nothing is missing.

- It belongs to the version it names, for good. That version has to be public, and the page says which it was. A new version of the project changes nothing about it.
- **It can be changed.** `PUT /builds/{id}?after=N` takes `how`, `note` and `photo`, all of them each time, and `after`, the `edit` the person saw. If it was changed on another computer since, the answer is `changed`. The same words again under the same `after` are the same change.
- Each change gets a new `edit` and the same look as the first words. Until it passes, the old words stay up, and a refused change leaves them there. A newer change takes the place of one that still waits, without calling anything off.
- A look counts for the `edit` it looked at and for no other, and once, as for a version.
- The photo is part of what was said. The same words with another photo, or without one, are another change, and under the same `Idempotency-Key` they are `key_used`. Before the photo is there, nothing is looked at.
- Taking it down beats everything that still runs, and is final. It also stops showing with the project, or when either person is stopped or gone.

Whoever published the project can report it, and can't change or remove it.

**What others see,** in `GET /projects/{id}/builds`, is `{"builds": […], "next": …}`, newest first. Each one has:

| Field | |
| :-- | :-- |
| `id`, `version`, `how`, `note` | as above, in the words that passed last |
| `by` | whoever made it, `{"name", "shown"}` as in a project |
| `photo` | the address of the photo, or `null`. When the site has hidden the photo, the words stay |
| `on` | the day it was first said, like `2027-01-04`. A change doesn't move it |

`next` leads to the ones after these and is `null` at the end.

**What others made from all of one's projects** is in `GET /me/builds`, in the same form and order. Each one also has `project`, `{"id", "title", "address"}`, with the title of its newest public version.

- It has exactly what others can see in the lists of these projects, without what the person made from their own. So nothing that waits is in it, and nothing for a project that is hidden or down.
- Where there is nothing, `builds` is empty, also for somebody without a name yet and for a stopped person.

**What one made** is in `GET /me/made`, in the same form and order, from other people's projects and from one's own. Only the person who made them gets this list, so it also has what others can't see:

| Field | |
| :-- | :-- |
| `state` | `new` while nothing of it has been public, `public`, or `removed` by the site, with a `reason`. What the person took down isn't in the list |
| `how`, `note`, `photo` | what others see. While it is `new`, the words that wait, and `photo` is `null` |
| `waiting` | `{"edit", "state", "how", "note", "reason"}` for words that aren't public, or `null`. `state` is `draft` (its photo is missing), `checking`, `held` or `refused` |
| `edit` | the last one, for `after` when it is changed |
| `project` | `{"id", "title", "address", "by"}`, with its designer in `by`. While others can't see the project, `address` is `null`, and so is `photo`. Once the designer's account has ended, `name` in `by` is `null` and `shown` is empty. The same goes for a designer who was stopped, and `title` is `null` while the site has hidden the project or once it has removed it, because either may have been the reason. When the designer took the project down, the title stays, unless the site had it hidden at that moment |

What somebody made from their own project keeps its title and their name in this list, whatever happened to it: they are their own words.

## Your words

`shown` and `about` in `GET /me` are the person's own newest words. Others see new ones only once the look has passed them, and the old ones until then. **`words_waiting`** says so, `{"state", "reason"}` or `null`, and `PATCH /me` answers with it too:

- `checking`: the look is still running, and `reason` is `null`. `held`: a person looks at them.
- `refused`: they didn't pass. `shown` and `about` are the old words again, and `reason` says why. It stays until the person writes new words.
- `null`: others see exactly what stands in `shown` and `about`.
- `reason` has the form above. `where` is `shown`, `about` or `name`, and may be left out.
- One look is for both together. New words take the place of those that wait, and taking a text away needs no look.

## Your picture

A person can have a picture beside their name. Without one, a page shows a letter.

- **`PUT /me/picture`** takes a photo as its plain bytes: JPEG, PNG, WebP or HEIC, up to 15 MB. The site makes a square of 512 pixels out of it and keeps only that, so what a camera writes into a photo is gone. The app doesn't have to take it off first. It is refused with `type` or `big`, and `where` is `picture`.
- **`DELETE /me/picture`** takes it off. That always works, also for a stopped person and while the site is paused.
- Both answer with the two fields that `GET /me` has too: **`picture`**, the address of what others see, or `null`, and **`picture_waiting`**, `{"state", "reason"}` for a newer one that isn't public, or `null`. `state` is `checking`, `held` or `refused`, and `reason` has the form above or is `null`.
- **The old one stays public** until the new one has passed, and also when the new one is refused. A newer one takes the place of one that waits.
- Taking it off beats a look that still runs.
- It needs no `Idempotency-Key`. After an answer that got lost, the app asks `GET /me`, or sends the picture again. What reaches the site last counts.
- The site can hide it, for example after a report. Then `picture` is `null`.

## Reports

Anybody can report something, without an account:

```json
{ "about": { "project": "k3F9xQ2mPa", "file": "<sha256>" }, "why": "private", "words": "My address is in the photo.", "email": "me@example.com" }
```

- `about` is one of `{"project": "<id>"}`, `{"build": "<id>"}` for an "I made this", or `{"person": "<name>"}`. With a project or a build, `file` can name a picture by its `sha256` as the site handed it out.
- `why` is `intimate` (an intimate picture), `me_or_child` (a picture shows the person who writes, or a child), `dangerous`, `private`, `hateful`, `copied`, `spam` or `other`.
- `words` has up to 2,000 characters, with the rules for `about` in a list. `email` is for an answer. Both can be left out.
- The answer is 201 with `{"hidden": false}`, or `true` when the picture can't be seen any more. The same report under the same key answers 200.
- 422 is `field`, with `where`. 404 `unknown` is for something that isn't there. Something that is hidden or down already is taken like any other.

## Signing in

A code works once. If the answer to `POST /sign-in` gets lost, the app asks for a new code. 401 on `POST /sign-out` counts as signed out.

After a change of the address, and after keeping the old one, every session ends, also the one that asked. While a change waits, `GET /me` says so in `email_change`, with its `id`, the new address and the day. Whichever reaches the site first counts. A new `POST /me/email` takes the place of one that waits and has an `id` of its own, and the timer too changes the address only for the `id` it was set for.

## Licenses and credit

- A version made from an NC version has to be NC. What counts is the license of the version in `from`, not the source's newest one.
- The license of a project may get freer from one version to the next, never stricter. Nobody can take back what they gave, so an older version keeps its own.
- An update keeps every project in `from` that the public version names. It may name another version of it, and more projects.
- `from` can name a version that isn't up any more, as long as it was public once. The site keeps title, name, address and license of every such version, so the credit survives. When the account behind it ends, its name and address go, in every version that names it, and the title and license stay.
- `from` proves nothing. A person can leave a source out, and the site can't tell.
- A copy opened from a link without a license can't be published, unless the link is one's own. Then `from` stays empty. nurb's own starters are no source either.

## Who may publish

A person, in a window of nurb's own. It shows exactly the list that waits, with what the site left out, and the yes carries its mark. An AI has no tool for it, and the plain address on this computer can't do it either. The session lives in the system's keychain, never in the library, in a log or in anything that is synced.

The app keeps two things in the library, and both are synced. `origins`: where a copy came from, with host, id, version, title, name and license. `publications`: which design belongs to which project on which host.

## Opening

`nurb://open/<id>`, as today. The app asks `GET /projects/{id}`. If that says 404 `unknown`, it is a link from before, and the app asks `/s/<id>/part.json`. On any other answer it doesn't try the link. When a project answers there, because the link moved between the two requests, the answer has the header `Nurb-Project: <id>/<version>`. An app that sees it throws the answer away and starts again with that id, so the credit is never lost.

The app goes by the `id` in the answer, which is another one when an old link has moved. It loads `design.json`, compares it with the list, looks at it the way the site did (`published.look`), and opens it without a question when it is plain and this system has one click. Otherwise it asks "Trust and build" first, and that yes is to this one version. A link that somebody sent, from "Create link", always asks.

## Links from before

A link made with "Create link" has no account, no name and no license, and is listed nowhere. It keeps working as it is.

- **"Put it on your profile"** starts a project with `old_link`. The token proves that the link is theirs. The site only passes it on to compare it, and doesn't keep it.
- The link belongs to the project from the moment the project has it. Until the project is public, it still shows what it always did, and can be changed or removed. If it is removed meanwhile, it stays gone.
- In the moment the project becomes public, the link forwards to it, for a browser and for `part.json` and `part.png` alike. From then on the old upload answers `moved` to a change or a removal, with the sentence: "This link shows your project now. Change it there, or take the project down."
- A link belongs to one project, and a project has at most one link. If the design has a project already, `old_link` is added to it, and forwards at once when that is public. A link that belongs to another project, or a project that has another link, is `link_taken`. The answer always says in `old_link` what belongs together.
- When the project is taken down, so is the link, also when the project was never public. The app says so before it does it.
- The site gives no project an id that a link has, and no link one that a project has.
