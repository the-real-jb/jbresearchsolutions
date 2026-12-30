# Signal room fonts

- **Archivo** 2.001 ([Google Fonts Latin WOFF2, v25](https://fonts.gstatic.com/s/archivo/v25/k3kQo8UDI-1M0wlSfdnoLmvDIaI.woff2), [source license](https://raw.githubusercontent.com/google/fonts/main/ofl/archivo/OFL.txt)). The vendored Latin face keeps weights 700 to 780 and pins width at 72%. Keeping the width axis exceeded the preload budget. License: [SIL OFL 1.1](LICENSE-archivo.txt).
- **Anybody** 6.0.2 ([Fontsource](https://fontsource.org/fonts/anybody), `anybody-latin-wght-normal.woff2`, renamed). Latin, weight axis, for the `/work/` closing section. License: [SIL OFL 1.1](LICENSE-anybody.txt).
- **Atkinson Hyperlegible Next** 5.3.1 ([Fontsource](https://fontsource.org/fonts/atkinson-hyperlegible-next)). Latin 400 for body and UI; Latin 700 for bold text. License: [SIL OFL 1.1](LICENSE-atkinson-hyperlegible-next.txt).
- **Martian Mono** 5.3.1 ([Fontsource](https://fontsource.org/fonts/martian-mono)). Latin, weight 400, width 75, for literal readouts and code. License: [SIL OFL 1.1](LICENSE-martian-mono.txt).

Run `npm ci` with Node 22. Download the upstream Archivo WOFF2 and license above. Install `fonttools[woff]==4.63.0` in a separate Python 3.12 environment, and run `python scripts/vendor-fonts.py --archivo path/to/upstream-archivo.woff2`. Keep the upstream license in `LICENSE-archivo.txt`. The versioned WOFF2 files are cached as immutable, so bump filenames, stylesheet URLs, and preloads together when the bytes change.
