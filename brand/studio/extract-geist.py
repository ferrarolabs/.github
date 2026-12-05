"""Extracts the outlines of the letters the logo needs from Geist Mono.

Geist Mono (c) The Geist Project Authors, SIL Open Font License 1.1:
https://github.com/vercel/geist-font. The logo uses its letter shapes as paths; no font file ships with it.

Usage: python -I brand/studio/extract-geist.py <folder with GeistMono-*.ttf>
Writes brand/studio/geist-glyphs.json.
"""
import json
import sys
from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTFont

CHARS = "ferrarolabs_"
WEIGHTS = ["Medium", "SemiBold", "Bold"]

src = Path(sys.argv[1])
out = {}
for w in WEIGHTS:
    font = TTFont(src / f"GeistMono-{w}.ttf")
    gs = font.getGlyphSet()
    cmap = font.getBestCmap()
    os2 = font["OS/2"]
    glyphs = {}
    for ch in sorted(set(CHARS)):
        name = cmap[ord(ch)]
        pen = SVGPathPen(gs)
        gs[name].draw(pen)
        bp = BoundsPen(gs)
        gs[name].draw(bp)
        glyphs[ch] = {"d": pen.getCommands(), "adv": gs[name].width, "bbox": bp.bounds}
    out[w] = {
        "upm": font["head"].unitsPerEm,
        "xHeight": os2.sxHeight,
        "capHeight": os2.sCapHeight,
        "ascender": font["hhea"].ascent,
        "glyphs": glyphs,
    }

dest = Path(__file__).with_name("geist-glyphs.json")
dest.write_text(json.dumps(out, indent=1), encoding="utf-8")
print("ok", dest, {w: (out[w]["upm"], out[w]["glyphs"]["f"]["adv"], out[w]["xHeight"]) for w in out})
print("underscore bbox", out["Bold"]["glyphs"]["_"]["bbox"], "l bbox", out["Bold"]["glyphs"]["l"]["bbox"], "f bbox", out["Bold"]["glyphs"]["f"]["bbox"])
