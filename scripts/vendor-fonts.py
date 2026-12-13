"""Vendor pinned Fontsource Latin WOFF2 files for Vite and static case pages.

Run after npm ci with Python 3.12 and fonttools[woff]==4.63.0.
Fontsource sources: https://fontsource.org/fonts/{bricolage-grotesque,
atkinson-hyperlegible-next,martian-mono}. Each package ships its OFL 1.1
license; copy it with the generated fonts. See public/fonts/README.md.
"""
from pathlib import Path
from shutil import copyfile

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/fonts'


LATIN = set(range(0x20, 0x100)) | set(range(0x2000, 0x2070))
DISPLAY_CORE = set(range(0x20, 0x7F)) | set(range(0x2010, 0x2030))


def vendor(family, source, target, axes=None, variable=False, glyphs=LATIN):
    scope = '@fontsource-variable' if variable else '@fontsource'
    package = ROOT / 'node_modules' / scope / family
    origin = package / 'files' / f'{family}-latin-{source}-normal.woff2'
    copyfile(package / 'LICENSE', OUT / f'LICENSE-{family}.txt')
    if axes:
        with TTFont(origin, lazy=False) as font:
            options = subset.Options(hinting=False)
            sub = subset.Subsetter(options=options)
            sub.populate(unicodes=glyphs)
            sub.subset(font)
            instantiateVariableFont(font, axes, inplace=True)
            font.recalcTimestamp = False
            font.save(OUT / target)
    else:
        copyfile(origin, OUT / target)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    display_axes = {'wght': 600, 'opsz': (32, 32, 80)}
    vendor('bricolage-grotesque', 'opsz', 'display-v1.woff2', display_axes, variable=True, glyphs=DISPLAY_CORE)
    vendor('bricolage-grotesque', 'opsz', 'display-latin-extra-v1.woff2', display_axes, variable=True, glyphs=LATIN - DISPLAY_CORE)
    vendor('atkinson-hyperlegible-next', '400', 'body-v1.woff2')
    vendor('martian-mono', 'wdth', 'code-v1.woff2', {'wght': 400, 'wdth': 75}, variable=True)
