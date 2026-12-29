"""Builds benny-hand.woff2, the voice of Benny: Freckle Face with a single-storey a.

The new a is the d of Freckle Face, a little narrower, with a short stem. All
other letters are unchanged. The licence (OFL.txt) reserves the name "Freckle
Face", so the modified font has a name of its own.

The app only uses the result. To build it again:
  pip install fonttools brotli
  npm pack @fontsource/freckle-face   (and unpack it)
  python build-benny-hand.py <package>/files/freckle-face-latin-400-normal.woff2
"""

import sys
from pathlib import Path

from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont

WIDTH = 0.93  # of the d
ADVANCE = 1080
FOOT_TOP = 213  # below this height the foot of the stem is shortened
FOOT_SCALE = 0.69

# The top of the stem, in place of the ascender of the d.
STEM_FROM, STEM_TO = (793, 973), (1020, 954)
STEM = [
    ("qCurveTo", ((791, 1000), (783, 1046), (786, 1078))),
    ("qCurveTo", ((790, 1112), (838, 1136), (886, 1139))),
    ("qCurveTo", ((936, 1141), (985, 1120), (1001, 1086))),
    ("qCurveTo", ((1009, 1062), (1010, 1000), STEM_TO)),
]


def shape(x, y):
    if x >= 788 and y < FOOT_TOP:
        y = FOOT_TOP - (FOOT_TOP - y) * FOOT_SCALE
    return round(x * WIDTH), round(y)


font = TTFont(sys.argv[1])
cmap = font.getBestCmap()
a, d = cmap[ord("a")], cmap[ord("d")]

recording = RecordingPen()
font.getGlyphSet()[d].draw(recording)
ends = [points[-1] if points else None for _, points in recording.value]
outline = (
    recording.value[: ends.index(STEM_FROM) + 1]
    + STEM
    + recording.value[ends.index(STEM_TO) + 1 :]
)

pen = TTGlyphPen(None)
for operation, points in outline:
    getattr(pen, operation)(*(shape(*point) for point in points))
glyph = pen.glyph()
font["glyf"][a] = glyph
glyph.recalcBounds(font["glyf"])
font["hmtx"][a] = (ADVANCE, glyph.xMin)

names = font["name"]
for record in names.names:
    if record.nameID != 0:  # the copyright notice stays as it is
        text = record.toUnicode()
        record.string = text.replace("Freckle Face", "Benny Hand").replace("FreckleFace", "BennyHand")
names.setName("Modified version of a font by Astigmatic: the lowercase a is single-storey.", 10, 3, 1, 0x409)
# The app ships only the woff2, so the licence has to be named inside it.
names.setName("This Font Software is licensed under the SIL Open Font License, Version 1.1.", 13, 3, 1, 0x409)
names.setName("https://openfontlicense.org", 14, 3, 1, 0x409)

font.flavor = "woff2"
font.save(Path(__file__).with_name("benny-hand.woff2"))
