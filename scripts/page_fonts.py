"""Cuts the two small fonts nurb's printed pages use out of the Instrument Sans in engine/src/nurb/brand.

    cd engine && uv run python ../scripts/page_fonts.py

PDFium takes only the first weight of a variable font, so each weight is a file of its own, with the letters of the
Latin alphabets and nothing that a page has no use for. Run it again only when that font changes.
"""

import pathlib

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

BRAND = pathlib.Path(__file__).parent.parent / "engine" / "src" / "nurb" / "brand"
WANT = {*range(32, 127), *range(160, 0x250), *range(0x1E80, 0x1EF4), *range(0x2010, 0x2045), 0x20AC, 0x2122, 0x2212}


def cut(name, weight):
    font = instancer.instantiateVariableFont(TTFont(BRAND / "InstrumentSans-Variable.ttf", recalcTimestamp=False), {"wght": weight, "wdth": 100})
    # Figures all one width, so a column of sizes lines up.
    substitutions = font["GSUB"].table
    lookups = {n for row in substitutions.FeatureList.FeatureRecord if row.FeatureTag == "tnum" for n in row.Feature.LookupListIndex}
    even = {k: v for n in lookups for part in substitutions.LookupList.Lookup[n].SubTable for k, v in getattr(part, "ExtSubTable", part).mapping.items()}
    for table in font["cmap"].tables:
        for ch in map(ord, "0123456789"):
            if ch in table.cmap:
                table.cmap[ch] = even.get(table.cmap[ch], table.cmap[ch])
    # "A · Bottom" and "11 × 9" run together at reading size, so the dot and the times sign get a little air.
    for ch, air in (("·", 90), ("×", 45)):
        glyph = font.getBestCmap()[ord(ch)]
        wide, left = font["hmtx"][glyph]
        shape = font["glyf"][glyph]
        shape.expand(font["glyf"])
        if shape.isComposite():
            for piece in shape.components:
                piece.x += air
        else:
            shape.coordinates.translate((air, 0))
        shape.recalcBounds(font["glyf"])
        font["hmtx"][glyph] = wide + 2 * air, left + air
    options = subset.Options()
    options.layout_features, options.name_IDs = [], ["*"]
    small = subset.Subsetter(options)
    small.populate(unicodes=WANT)
    small.subset(font)
    # PDFium keeps one font for each name, so the two weights need names of their own.
    for row in font["name"].names:
        if row.nameID in (1, 4, 6, 16):
            row.string = f"nurbPage{'-' if row.nameID == 6 else ' '}{name}"
        elif row.nameID in (2, 17):
            row.string = name
    font.save(BRAND / f"page-{name}.ttf")


if __name__ == "__main__":
    cut("Regular", 400)
    cut("SemiBold", 600)
