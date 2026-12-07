# Logo — «The Portal»

Status: v2 · 2026-12-08 · owner: Lead (design) · implementation: designer.
Supersedes the v2.0 engraved-R seal. All artwork is vector, committed, and
reproducible with `python3 scripts/generate-logo-svgs.py`.

## The idea

**A classical archway holding a rising sun.** The arch is the gallery frame and
the doorway; the sun is the journey; the horizon is the moment a trip begins.
Together they say what the agency does without drawing a suitcase, a plane or a
letter: _Rubens opens a door to the world._ The gallery-red sun is the single
spot of colour the identity allows; the five fine rays disappear at small sizes
so the mark survives a 16 px favicon.

The wordmark is **Prata**, the site's display serif, converted to outlines. It is
set in wide capitals with a hairline rule and the catalogue microline
«VOLKOVYSK · SINCE 2012». The arch's geometry echoes the rounded bowls of the
serif, so mark and wordmark belong to one family.

## Construction

Emblem: 64 × 64 grid.

| Element         | Geometry                                                                                                       |
| --------------- | -------------------------------------------------------------------------------------------------------------- |
| Arch wall       | outer 48 × 52 (x 8–56, y 6–58), 8-unit wall, outer radius 24, inner opening 32 × 44 (x 16–48, inner radius 16) |
| Horizon         | 1.7-unit line at y 44, spanning the inner opening (x 16–48)                                                    |
| Sun             | half-disc, radius 7.2, resting on the horizon, gallery red                                                     |
| Rays            | five 1.1-unit round-cap strokes, 6–7 units long, inside the arch head                                          |
| Simplified icon | sun enlarged (radius 8.4), rays removed, for ≤ 32 px                                                           |

Wordmark: Prata uppercase, letter-spacing **0.085 em** for «РУБЕНС», **0.095 em**
for «RUBENS», cap height relative to the lockup emblem: 27/64 (horizontal) and
22/64 (stacked). Microline: Golos Text uppercase, +0.22 em tracking.

Lockups: horizontal (primary), stacked (narrow formats), emblem only, wordmark
only. The horizontal lockup keeps the emblem at 64 units, the wordmark baseline
optically centred, a 0.9-unit rule and the microline under it.

## Files

All print-ready SVGs live in [`public/brand/logo/`](../../public/brand/logo/). They are
self-contained (outlined type, no font dependency, no external references, no
ids) and use sRGB colours.

| File                                            | Use                                                                                                                                                    |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `rubens-lockup-horizontal-ru.svg` / `-en.svg`   | primary lockup, ink on light surfaces                                                                                                                  |
| `rubens-lockup-horizontal-*-inverse.svg`        | primary lockup for ink/photo-black surfaces                                                                                                            |
| `rubens-lockup-stacked-{ru,en}[-inverse].svg`   | narrow formats, labels, embossing                                                                                                                      |
| `rubens-emblem.svg`                             | mark on its own, ink + red                                                                                                                             |
| `rubens-emblem-inverse.svg`                     | mark on ink                                                                                                                                            |
| `rubens-emblem-mono.svg` / `-inverse-mono.svg`  | single-colour print (foil, stamp, engraving)                                                                                                           |
| `rubens-emblem-simplified.svg` / `-inverse.svg` | 16–32 px favicons, small embroidery                                                                                                                    |
| `rubens-wordmark-ru.svg` / `-en.svg`            | name only                                                                                                                                              |
| `rubens-app-icon.svg` / `-maskable.svg`         | app icon, 1024 artboard                                                                                                                                |
| `rubens-avatar.svg`                             | circular social avatar on ink                                                                                                                          |
| `rubens-logo-sheet.svg`                         | one-page usage sheet (variants, clear space, sizes, don'ts); the only SVG in the pack that contains text labels — it is documentation, not a logo mark |

The inventory is exactly **20 SVGs** in `public/brand/logo/` (listed above) plus the site
surfaces generated from the same frozen geometry: `public/brand/favicon.svg` and
`public/brand/mark.svg` (written by `scripts/generate-logo-svgs.py`), `public/brand/icon.png`
(512) and `public/brand/apple-icon.png` (180) (rasterised by
`scripts/generate-brand-assets.py`), and `public/og/{ru,be,en}.png` (1200×630, written by
`scripts/generate-og.py`). Do not hand-edit any generated file.

## React surface

The site never copies these paths into pages; it uses three components from the brand barrel
(`@/components/brand`). The wordmark is real HTML text in the Prata webfont; the emblem is inline
vector geometry with no ids and no font dependency.

| Component    | API                                                                                                                                                                                                                                        | Notes                                                                                                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RubensMark` | `{layout?: 'horizontal'\|'stacked'\|'wordmark'\|'emblem'\|'lockup'\|'seal', tone?: 'ink'\|'inverse'\|'accent', size?: 'sm'\|'md'\|'lg', wordmark?: string, microline?: boolean, microlineText?: string, decorative?: boolean, className?}` | `horizontal` is the primary lockup (default). Legacy aliases: `lockup` → `stacked`, `seal` → `emblem`. Tracking auto-switches .085 em (Cyrillic) / .095 em (Latin). `tone="inverse"` on `.on-ink`. |
| `Emblem`     | `{tone?: 'ink'\|'inverse'\|'mono'\|'mono-inverse'\|'accent', size?: number\|string, className?}`                                                                                                                                           | Mark only, decorative (`aria-hidden`), walls/horizon/rays `currentColor`, gallery-red sun.                                                                                                         |
| `Icon`       | `{name, size?: number, className?, title?, decorative?}`                                                                                                                                                                                   | See [icons.md](icons.md); 24-unit line icons from `icon-paths.ts`.                                                                                                                                 |

Rules: use `decorative` when the mark sits inside a link that already has an accessible name;
never retypeset the wordmark or trace the SVG paths by hand; keep the clear space and minimum
sizes below.

## Clear space and minimum sizes

- **Clear space:** at least **half the emblem height** on every side of any
  lockup or emblem (32 units on the 64-unit grid). Nothing may enter that area,
  including rules, text or photograph edges.
- **Minimum sizes (digital):** horizontal lockup 180 px wide, stacked 140 px,
  emblem 24 px, wordmark 120 px, favicon 16 px (simplified variant only).
- **Minimum sizes (print):** horizontal lockup 28 mm, stacked 20 mm, emblem 8 mm,
  wordmark 20 mm. Below 12 mm use the simplified emblem.

## Colour

The palette is closed. The emblem exists only in these colourways:

| Colourway    | Wall / horizon / wordmark | Sun       | Background                                           |
| ------------ | ------------------------- | --------- | ---------------------------------------------------- |
| Ink          | `#141210`                 | `#8A2E22` | ivory `#F2EDE3` or white paper                       |
| Inverse      | `#F2EDE3`                 | `#8A2E22` | ink `#141210` or dark photography (≥ 70 % ink plate) |
| Mono ink     | `#141210`                 | `#141210` | light paper                                          |
| Mono reverse | `#F2EDE3`                 | `#F2EDE3` | ink                                                  |

Gilt `#A9854F` is an ornament accent, never a logo colour. For print conversion
use the SVG as-is or convert with the printer's profile: ink ≈ C0 M0 Y0 K96,
ivory ≈ C3 M5 Y10 K0, gallery red ≈ C0 M67 Y75 K46. Do not use gradients,
shadows, outlines or any fifth colour.

## Usage rules

**Do**

- Use the horizontal lockup by default; stacked when the format is tall or narrow.
- Keep the microline when the lockup is at least 28 mm / 180 px wide; omit it below.
- Place the ink version on ivory/paper and the inverse version on ink rooms.
- Keep the mark level; the only permitted motion is an opacity fade.
- Use the RU lockup on Russian/Belarusian pages and print, the EN lockup on
  English pages and international materials. Never mix the two in one lockup.
- Use the simplified emblem for favicons, app icons and small stamps.

**Don't**

- Don't recreate the old engraved-R seal, add the R monogram inside a circle or
  draw a letter in place of the arch.
- Don't stretch, rotate, outline, emboss or add effects to any variant.
- Don't set the wordmark in another typeface or tighten the tracking.
- Don't place the ink emblem on a busy painting or photograph — use a solid ivory
  or ink plate for contrast.
- Don't recolour the sun, add a second accent, or place the mark on the ochre/gilt.

## Reproducing the assets

```bash
python3 scripts/generate-logo-svgs.py        # 20 logo SVGs + 23 icon SVGs + favicon/mark + icon-path TS module
python3 scripts/generate-brand-assets.py     # icon.png 512 / apple-icon.png 180 / grain.png (Portal emblem)
python3 scripts/generate-og.py               # per-locale Open Graph cards (Portal emblem + painting plate)
```

The logo SVGs are the print masters; the raster/OG scripts consume the same frozen geometry so
web, favicon, app icon, avatar and social cards cannot drift. Geometry changes go through the
generator — never through the committed SVG or PNG files.

The wordmark outlines are extracted once from the OFL fonts the site already
self-hosts and stored in `scripts/assets/wordmark-paths.json` (Prata and Golos
Text, SIL OFL 1.1). The logo artwork itself belongs to the agency; the fonts may
be redistributed under the OFL terms only as part of this repository.

## Change log

- **v2.1 (2026-12-08):** new identity — the Portal emblem, Prata-outline wordmark,
  lockups, app icon, avatar, usage sheet and icon system. The v2.0 engraved-R
  seal and its circular lockup are retired.
- **v2.1 implementation (2026-12-08):** React surface landed (`RubensMark`, `Emblem`, `Icon`);
  `Seal` component and CSS deleted; `icon.png`/`apple-icon.png` and `og/*.png` regenerated from
  the Portal geometry; ADR 0009 accepted.
