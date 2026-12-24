from nurb import *

@part
def jar_labels(width=76.2, height=38.1, word_1="FLOUR", word_2="SUGAR", word_3="COFFEE", word_4="TEA"):
    """Teal pantry labels with scooped corners.
    width: Width of each label.
    height: Height of each label.
    word_1: First jar name.
    word_2: Second jar name.
    word_3: Third jar name.
    word_4: Fourth jar name.
    """
    if width < 36:
        reject("Make each label at least 1-7/16 in wide for the border.", param="width")
    if height < 24:
        reject("Make each label at least 1 in tall for the letters.", param="height")
    words = [" ".join(w.upper().split()) for w in (word_1, word_2, word_3, word_4)]
    if not all(words):
        reject("Enter a name for each jar.")
    def plaque(d):
        face = Rectangle(width-2*d, height-2*d)
        for x in (-width/2, width/2):
            for y in (-height/2, height/2):
                face -= Pos(x,y) * Circle(min(width,height)*0.14+d)
        return face

    line = plaque(2.1) - plaque(3.9)
    line -= Rectangle(2.6, height)
    line -= Rectangle(width, 2.6)
    blank = plaque(0) - line
    lines = [w.split() if len(w)>8 else [w] for w in words]
    font = {c: letters(c, 15, "Lilita One") for c in set("".join(words)) if c != " "}
    cap = letters("H",15,"Lilita One").bounding_box().size.Y
    def span(row):
        return sum(font[c].bounding_box().size.X if c in font else 3 for c in row)
    rows = [row for group in lines for row in group]
    gap = 1.2
    count = max(map(len,lines))
    factor = min(height*0.46/cap, (height-13-1.8*(count-1))/(count*cap),
                 min((width-13-gap*(len(row)-1))/span(row) for row in rows))
    if factor*cap < 8:
        reject("Increase the label size or shorten the longest name for easier peeling.", param="width")
    sized = {c: letters(c, 15*factor, "Lilita One") for c in font}
    labels = []
    for i, group in enumerate(lines):
        face = blank
        for j,row in enumerate(group):
            x = -(span(row)*factor+gap*(len(row)-1))/2
            y = ((len(group)-1)/2-j)*(cap*factor+1.8)
            for c in row:
                if c == " ":
                    x += 3*factor+gap
                    continue
                glyph = font[c]
                b = glyph.bounding_box()
                cut = Pos(-b.center().X*factor,-b.center().Y*factor)*sized[c]
                x += b.size.X*factor/2
                face = face - Pos(x,y)*cut
                x += b.size.X*factor/2+gap
        place = Pos((i%2-0.5)*(width+5), (0.5-i//2)*(height+5))
        labels.append(place * extrude(face, 0.2))
    return made(Compound(children=labels), "cutter", "Jar labels", material="teal permanent vinyl")
