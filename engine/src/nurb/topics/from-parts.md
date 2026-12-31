functions:
covers: making a system out of parts that exist: finding what they share, writing it down once, taking each part over without changing it, and when to offer that

## A system out of parts

Several parts hang on, stand in or stack with something the same way, and each has that shape in its own file. As a system the shape is written once, every part added later fits, and a change reaches all of them. Nothing the person has is lost by it: `make_system` keeps every part, its history and its page, and there is one Undo.

**When to offer it.** Once in a project, and only when a second part is meant to hold on the same way as the first and more could follow. A second box like the first one for something else, a second hook for the same panel, another holder for the same rail. Not a box and its lid, a case and its stand, two halves, a spare, the same thing for the same use in another size, or two things that happen to be 60 mm wide. Finish what they asked for first. After a no it's over, also when a third part comes.

**After the yes:**

1. `make_system` with only the project says what the parts have in common, with the numbers that differ.
2. Tell sizes apart. A width or a depth is each part's own. How far apart its hooks are, how thick the hook is and how deep the foot goes are the fit. When one part has 25.2 and four have 25.4, the fit is 25.4, and the odd one shows up as different.
3. Write the shared file: SYSTEM with its fits, and two functions for the two shapes, as `read_guide(topic="systems")` says. Take the shape from the parts to the hundredth, don't improve it. `around` is the thing they hang on or stand in. When a shared file is there already, add SYSTEM and the missing function with `edits` and leave the rest alone.
4. Edit each part: the shape it drew itself comes from the shared file now, and the finished shape says where with `fit_at`. Everything else stays, sizes, comments and all. When all parts go through one function of the shared file, put the `fit_at` there, and no part has to change: then send each with its name alone.
5. Send all of it in one `make_system`, the odd parts too. nurb builds each as it was and as it would be, and saves nothing while one differs. `not_the_same` says by how much and where. When you made a mistake, correct it. When the part's own numbers are off, send the same again with `leave_different`, and the person sees which one doesn't fit and can have it changed.

`room` is what the parts have now: a gap of 0.2 in every part is `"start": 0.2`, or they would change. The room stands in one of the two functions, with `room("name")`.

**Parts that share a place and don't hold each other yet,** like two boxes with the same foot, need a new shape for the yes to mean something: a rim the foot stands in, a step in the foot. `new_shape` names them, only after the person said yes to that. Keep the rest of the part as it is. `read_guide(topic="ways-to-hold")` has shapes that work. They get a test print.

**One that doesn't fit** and that the person wants changed: `make_system` again with that part, its edits, and its name in `new_shape`.
