# Field Instrument (historical)

Signal room superseded these values. See the [redesign plan](../plans/site-redesign.md) and [shared stylesheet](../../public/journal.css) for current tokens.

Dark-only, with basalt and moss surfaces, bone text, and a verdigris signal. Use [the shared stylesheet](../../public/journal.css) as the source of truth. Keep full-bleed bands and hairlines flat; soften interactive edges and focus outlines instead.

## Tokens and contrast

The columns are the five base surfaces and the brightest record-lamp composite. Values are WCAG contrast ratios (:1), rounded to two decimals.

| Foreground token | Page `#12140F` | Raised `#1A1D16` | Record `#23271E` | Active `#2D3226` | Inset `#0F110D` | Record lamp `#26362E` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `text-1` `#ECE7DA` | 15.02 | 13.81 | 12.32 | 10.66 | 15.37 | 10.31 |
| `text-2` `#BDB8A8` | 9.35 | 8.60 | 7.67 | 6.63 | 9.57 | 6.42 |
| `text-3` `#A39E8C` | 6.91 | 6.36 | 5.67 | 4.90 | 7.07 | 4.74 |
| `accent` / `focus-ring` `#6FD3BE` | 10.36 | 9.53 | 8.50 | 7.35 | 10.61 | 7.12 |
| `accent-strong` `#91E4D1` | 12.56 | 11.55 | 10.30 | 8.91 | 12.86 | 8.62 |
| `status-pass` `#9CCB6B` | 9.86 | 9.07 | 8.09 | 7.00 | 10.10 | 6.77 |
| `status-fail` / `error-text` `#E3866A` | 6.96 | 6.40 | 5.71 | 4.94 | 7.13 | 4.78 |
| `status-unverified` `#D8B25C` | 9.22 | 8.48 | 7.56 | 6.54 | 9.44 | 6.33 |
| `control-edge` `#7D8670` | 4.87 | 4.48 | 4.00 | 3.46 | 4.99 | 3.34 |

- `on-accent` `#12140F`: **10.36:1** on signal, **12.56:1** on strong signal. `signal-soft`: `rgb(111 211 190 / .14)`. `separator`: `#3A4032`, decorative only.
- Status fills: pass `#293321` (**7.03:1**), fail `#3B2721` (**5.26:1**), unverified `#372F1E` (**6.58:1**), each measured with its matching label color. Signal is verdigris, not the moss pass color.
- Use a status color only for a result the evidence supports. Pair it with a visible label and a distinct shape; never rely on color alone. “Not verified” is not a failure or a pass.
- Target at least **4.5:1** for ordinary text and **3:1** for control edges. The [browser contrast test](../../tests/accessibility/contrast.spec.js) checks the base palette.

## Shape, motion, and type

| Role | Value |
| --- | --- |
| Inputs, controls, records, frames, pills | `10px`, `16px`, `24px`, `32px`, `999px` |
| Quick, base, slow motion | `160ms`, `240ms`, `420ms`; `cubic-bezier(.2,.8,.2,1)` |
| Reduced motion | Disable pointer-following motion and case cross-fades. Keep a static trace comparison; the instant CSS duration is `.01ms`. |
| Display | Former display face, weight 600 with variable optical sizing |
| Body and captions | Atkinson Hyperlegible Next, 18px/1.6 body and 14px/1.5 captions, [SIL OFL 1.1](../../public/fonts/LICENSE-atkinson-hyperlegible-next.txt) |
| Evidence readouts | Martian Mono, weight 400, width 75, [SIL OFL 1.1](../../public/fonts/LICENSE-martian-mono.txt) |

Use mono only for evidence readouts, such as literal values, timestamps, and status data. Keep prose, captions, and navigation in the body or display face. Fonts are [self-hosted Latin WOFF2](../../public/fonts/README.md) with `font-display: swap`; preload only display and body.
