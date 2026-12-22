functions:
covers: comparing different constructions in chat before saving one

## When a choice matters

`compare_designs` is for a choice the person will make: it puts two pictures in their chat and asks them to pick. Never use it to test, time or check your own ideas. For that, write the part and read the build. If you would save one of the designs yourself without asking, write it with `write_part_source` and skip the comparison, unless the person already named what decides it.

For an ordinary part, a size change or a method the person already chose, build normally. For an open tradeoff like a removable clip versus a permanent mount, generate both constructions together in this turn. No extra agent calls. Use the same part name, dimensions, printer and material. Pin the common measurable requirements first. Respect the original words and all corrections. Set no_drilling for a rental or any request to avoid holes. Mark every design needing new holes, even if the screws are hidden. Never offer a design that violates the request.

Use compare_designs once with both sources. Choose tradeoff unless the person gave a deciding priority. A model check cannot prove physical fit. Mention only comparable slicer estimates returned by the tool. Without seconds never say which prints faster. Never infer filament from solid volume.

## When saving plastic or time decides the construction

For a light spacer with a free interior, try a plain body the slicer will infill and a body with one large opening or a simple web. Each extra hole adds perimeters. Use `priority="grams"` for less plastic or `priority="seconds"` for a faster print only when both meet the brief. Keep the outside, mating faces and required holes identical. On a vent keep the airflow openings, pattern and grip in both versions. On a loaded bracket preserve load paths and use `tradeoff` while strength is unverified. A lighter slice cannot settle a load requirement. If estimates are missing or incomparable, leave the saving unverified. For a thickness change alone read `less-filament` and use `reduce_filament`.

## Presenting the choice

With two options use the returned order and names. Give each one short sentence in chat explaining the practical difference. For example, “The clip slips off for cleaning but needs a free edge. The screw plate sits flat against the wall but leaves two holes. Which works better here?” Wait for their answer. Ask for a name or number if the choice is unclear. For a conversation outside nurb only, pass their exact reply as external_choice with the design_id. For a single winner on a build request, continue normally. For advice alone, save nothing.

Call write_part_source with the same part_name and only the chosen design_id instead of source. Never show IDs, write the other design, or save either as a size preset. If the brief changes or the choice expires, compare again before saving. Check the final build and report any unresolved requirements.
