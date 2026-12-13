# Field Instrument fonts

These versioned WOFF2 files are shared by the Vite homepage and the static case pages. Use Node 22 and `npm ci` to restore the pinned Fontsource source packages:

- [Bricolage Grotesque](https://fontsource.org/fonts/bricolage-grotesque): weight 600 with variable optical sizing. The common Latin glyphs and punctuation are preloaded; the rest of Latin loads only if used.
- [Atkinson Hyperlegible Next](https://fontsource.org/fonts/atkinson-hyperlegible-next): Latin regular, used for body and UI.
- [Martian Mono](https://fontsource.org/fonts/martian-mono): Latin, weight 400, width 75, reserved for literal readouts and code.

All three are SIL OFL 1.1; see their adjacent license files. To regenerate the files, install `fonttools[woff]==4.63.0` in a separate Python 3.12 environment and run `python scripts/vendor-fonts.py` from the repository root. Do not commit the environment. For new font bytes, bump the version in the filenames, stylesheet, and preloads together because the files are cached as immutable.
