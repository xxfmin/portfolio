"""Rebuild src/app/fonts/gaegu-name.woff2. Needed if font-korean text ever changes.

python subset-font.py <output.woff2> <characters> <source font>...
Needs fonttools and brotli. Each source is a Gaegu Regular file holding some of the characters.
"""
import sys, tempfile, os
from fontTools import merge, subset
from fontTools.ttLib import TTFont

out, text, *sources = sys.argv[1:]
parts = []
with tempfile.TemporaryDirectory() as tmp:
    for ch in text:
        src = next(s for s in sources if ord(ch) in TTFont(s).getBestCmap())
        font, opts = TTFont(src), subset.Options(layout_features=["*"], hinting=True, notdef_outline=True, name_IDs=["*"])
        job = subset.Subsetter(opts)
        job.populate(text=ch)
        job.subset(font)
        font.flavor = None
        parts.append(os.path.join(tmp, f"{len(parts)}.ttf"))
        font.save(parts[-1])
    merged = merge.Merger().merge(parts)
    merged.flavor = "woff2"
    merged.save(out)
