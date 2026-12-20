"""Vendor pinned Fontsource Latin WOFF2 files for Vite and static case pages.

Run after npm ci with Python 3.12 and fonttools[woff]==4.63.0.
Download the Archivo source and license listed in public/fonts/README.md.
Pass the source WOFF2 to --archivo; keep the upstream OFL beside the result.
"""
from argparse import ArgumentParser
from pathlib import Path
from shutil import copyfile

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/fonts'


LATIN = set(range(0x20, 0x100)) | set(range(0x2000, 0x2070))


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
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--archivo', type=Path, required=True, help='upstream Latin Archivo WOFF2')
    args = parser.parse_args()
    with TTFont(args.archivo) as font:
        latin = subset.Subsetter(options=subset.Options(hinting=False))
        latin.populate(unicodes=font.getBestCmap())
        latin.subset(font)
        instantiateVariableFont(font, {'wdth': 72, 'wght': (700, 750, 780)}, inplace=True)
        font.recalcTimestamp = False
        font.save(OUT / 'archivo-latin-v1.woff2')
    vendor('atkinson-hyperlegible-next', '400', 'body-v1.woff2')
    vendor('atkinson-hyperlegible-next', '700', 'body-bold-v1.woff2')
    vendor('martian-mono', 'wdth', 'code-v1.woff2', {'wght': 400, 'wdth': 75}, variable=True)
