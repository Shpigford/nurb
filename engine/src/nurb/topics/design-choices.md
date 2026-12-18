functions:
covers: comparing different constructions in chat before saving one

## When a choice matters

For an ordinary part, a size change or a method the person already chose, build normally. For an open tradeoff like a removable clip versus a permanent mount, generate both constructions together in this turn. No extra agent calls. Use the same part name, dimensions, printer and material. Pin the common measurable requirements first. Respect the original words and all corrections. Set no_drilling for a rental or any request to avoid holes. Mark every design needing new holes, even if the screws are hidden. Never offer a design that violates the request.

Use compare_designs once with both sources. Choose tradeoff unless the person gave a deciding priority. A model check cannot prove physical fit. Mention only comparable slicer estimates returned by the tool. Without seconds never say which prints faster. Never infer filament from solid volume.

With two options use the returned order and names. Give each one short sentence in chat explaining the practical difference. For example, “The clip slips off for cleaning but needs a free edge. The screw plate sits flat against the wall but leaves two holes. Which works better here?” Wait for their answer. Ask for a name or number if the choice is unclear. For a conversation outside nurb only, pass their exact reply as external_choice with the design_id. For a single winner on a build request, continue normally. For advice alone, save nothing.

Call write_part_source with the same part_name and only the chosen design_id instead of source. Never show IDs, write the other design, or save either as a size preset. If the brief changes or the choice expires, compare again before saving. Check the final build and report any unresolved requirements.
