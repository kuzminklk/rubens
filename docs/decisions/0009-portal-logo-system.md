# ADR 0009 — Portal logo system (emblem + outlined wordmark + icon set)

Status: Accepted · 2026-12-08 · supersedes the v2.0 engraved-R seal (see [0008](0008-classical-gallery-identity.md))

## Context

The classical-gallery redesign (ADR 0008) launched with a small engraved **R** seal as the
temporary brand mark. At the client's request the site now needs a **strong main logo** that
reads as a mark in its own right — on the web, in print, as an app icon and as the Instagram
avatar — plus a coherent icon set and a print-ready SVG pack. The mark must stay inside the
CANTO-only classical language: ivory, ink, one gallery red, hairlines, Prata.

## Decision

Adopt **«The Portal»**: a solid classical archway holding a half-sun rising on the horizon, five
fine rays, gallery red sun — the doorway to the world in the agency's own medium, without drawing
a suitcase, a plane or a letter. The wordmark is **Prata converted to outlines** (committed in
`scripts/assets/wordmark-paths.json`), set in wide capitals with a hairline rule and the
`VOLKOVYSK · SINCE 2012` microline; lockups are generated in RU and EN, normal and inverse.

1. **Single generator.** `scripts/generate-logo-svgs.py` produces the 20 print/stage SVGs in
   `public/brand/logo/`, the 17 UI + 6 collection icon SVGs in `public/brand/icons/`,
   `favicon.svg`, `mark.svg` and the typed path data consumed by the React `<Icon>` component
   (`src/components/brand/icon-paths.ts`). Geometry is frozen; changes go through the script.
2. **React surface.** `RubensMark` (layouts `horizontal|stacked|wordmark|emblem`, legacy
   `lockup`/`seal` aliases), `Emblem` and `Icon` in `src/components/brand/`, exported from the
   brand barrel. The wordmark stays real HTML text (the site loads Prata via `next/font`); the
   emblem and icons are inline vector with no ids and no font dependency. The retired `Seal`
   component and its CSS are deleted.
3. **Rasters from the same geometry.** `scripts/generate-brand-assets.py` rasterises
   `icon.png` (512) and `apple-icon.png` (180) and rebuilds the paper-grain tile — it no longer
   writes favicon/mark. `scripts/generate-og.py` replaces the old seal with the Portal emblem in
   the per-locale 1200×630 cards, keeping the painting plate and Prata wordmark.
4. **Assets are self-contained and print-safe.** All logo/icon SVGs are XML, outlined type, no
   `<text>`, no ids, no external references, sRGB colours; the pack can be handed to a printer
   as-is. Documented in [logo.md](../design/logo.md) and [icons.md](../design/icons.md).

## Consequences

- **Positive:** one strong, ownable mark that scales from 16 px favicon (simplified emblem) to a
  building sign; a complete print pack without font licences or font rendering surprises; one
  geometry shared by web components, favicon, app icons, avatar and OG cards; a consistent line
  icon set replaces ad-hoc glyphs; the frozen API unblocks the frontend migration.
- **Negative / costs:** the wordmark is duplicated as outlines (`wordmark-paths.json`) and as HTML
  text on the site — they must stay visually identical (same Prata tracking rules); regenerating
  icons now requires running the logo script and committing generated TS/SVG files; the retired R
  seal must not be reintroduced (documented as a don't).
- **Neutral:** the emblem introduces the only permitted use of gallery red as a filled shape (the
  sun); gilt remains ornament-only. The old seal's double-ring geometry is gone from all surfaces
  (nav, footer, favicon, app icons, OG, avatar).

## Files

- `scripts/generate-logo-svgs.py`, `scripts/assets/wordmark-paths.json`
- `public/brand/logo/**` (20 SVGs), `public/brand/icons/**` (23 SVGs), `public/brand/favicon.svg`,
  `public/brand/mark.svg`
- `src/components/brand/{RubensMark,Emblem,Icon,icon-paths,index}.tsx` + CSS Modules
- `scripts/generate-brand-assets.py`, `scripts/generate-og.py`, `public/brand/*.png`,
  `public/og/{ru,be,en}.png`
- `docs/design/logo.md`, `docs/design/icons.md`, `docs/design/visual-language.md`
