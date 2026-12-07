"""A part turning on the spot, as a looping GIF a person can post next to their print.

GIF rather than animated WebP because GIF is the moving picture that forums, chat apps
and model sites most widely accept and play inline, where WebP uploads are still often
refused or shown still. Its 256-color limit costs nothing here, because the rasterizer
draws a part in a handful of flat tones.
"""

import io

FRAMES = 36
SIZE = (480, 360)
# A full turn in about three seconds: slow enough to read the part, quick enough to loop.
FRAME_MS = 80
COLORS = 64


def gif(glb):
    """GIF bytes of the build turning once, looping forever."""
    from PIL import Image

    from . import raster

    frames = [Image.fromarray(f) for f in raster.turntable(glb, frames=FRAMES, width=SIZE[0], height=SIZE[1])]
    # One palette for the whole loop, taken from frames spread round the turn, so a tone
    # cannot shift between frames and shimmer.
    sample = Image.new("RGB", (SIZE[0], SIZE[1] * 4))
    for i in range(4):
        sample.paste(frames[i * FRAMES // 4], (0, SIZE[1] * i))
    palette = sample.quantize(COLORS, method=Image.Quantize.MEDIANCUT)
    # No dithering: noise on flat faces shimmers in motion and compresses badly.
    frames = [f.quantize(palette=palette, dither=Image.Dither.NONE) for f in frames]
    out = io.BytesIO()
    frames[0].save(out, "GIF", save_all=True, append_images=frames[1:], duration=FRAME_MS, loop=0, optimize=False, disposal=1)
    return out.getvalue()
