# Icons — Rubens interface set

Status: v2.1 · 2026-12-08 · owner: Lead (design) · implementation: designer.
Source geometry: [`scripts/generate-logo-svgs.py`](../../scripts/generate-logo-svgs.py).
Files: [`public/brand/icons/`](../../public/brand/icons/), React paths:
`src/components/brand/icon-paths.ts`.

## System

One coherent line-icon language beside the classical identity:

- **Grid:** 24-unit viewBox; UI icons 1.5 px stroke, collection marks 1.25 px stroke and rendered
  at 32 px by default (print files carry `width/height = 32`).
- **Geometry:** rounded caps and joins, no fills, no gradients, no shadows.
- **Colour:** `currentColor` in the React `<Icon>`; the standalone SVGs ship in
  ink `#141210` with an ivory/paper assumption.
- **Optical size:** 16 px for inline UI, 20–24 px in buttons and contact rows,
  28–32 px for the collection marks on format cards.

Icons are quiet servants of the type and the paintings: they never carry an
accent colour and never appear larger than the adjacent label.

## Interface icons (`icons/ui/`)

| Name                               | Use                                          |
| ---------------------------------- | -------------------------------------------- |
| `arrow-ne` / `arrow-e`             | links, CTAs, “open” affordances              |
| `chevron-down`                     | selects, accordions                          |
| `menu` / `close`                   | the mobile menu trigger and its X state      |
| `phone` / `mail` / `pin` / `clock` | contact channels, address, hours             |
| `globe`                            | language / geography hints                   |
| `instagram` / `vk`                 | social links                                 |
| `external`                         | outbound links (paired with a visible label) |
| `copy` / `check`                   | the enquiry form copy feedback               |
| `send`                             | form submit / “prepare e-mail”               |
| `map`                              | map affordances                              |

## React API

```tsx
import {Icon} from '@/components/brand';

<Icon name="phone" size={20} />                       // decorative, text carries meaning
<Icon name="arrow-e" title={label} />                 // sole carrier: role="img" + <title>
<Icon name="sunrise" size={28} decorative />          // collection mark on a format card
```

`Icon` props (frozen): `{name: IconName, size?: number (default 24), className?, title?, decorative?}`.
The component picks the correct path data and stroke from `icon-paths.ts` (UI 1.5 / collection
1.25), uses `currentColor`, and is `aria-hidden` unless a `title` is provided **and**
`decorative` is not set. Keep the icon grid, caps and joins as generated — do not redraw icons in
page modules; add new ones to `UI_ICONS`/`COLLECTION_ICONS` in the generator instead.

## Collection marks (`icons/collection/`)

Engraved travel marks used on the six format cards on the home page:

| Name       | Format                |
| ---------- | --------------------- |
| `sunrise`  | beach holidays        |
| `coach`    | bus tours             |
| `landmark` | excursions            |
| `bag`      | shopping trips        |
| `leaf`     | sanatorium & wellness |
| `compass`  | individual journeys   |

Standalone files are for print, engraving or further layout work; the site uses
the React `<Icon>` component (same path data) so colour and size stay tokenised.

## Accessibility

- Adjacent to text: pass no accessible name — the component is `aria-hidden`
  and the text carries the meaning.
- Icon-only control: give the surrounding link/button a localized `aria-label`;
  never rely on the glyph.
- Do not use the collection marks as the only label of a format card; the title
  already exists in the catalogue.
- Minimum interactive target: 44 × 44 px touch area around 24 px icons.

## Reproducing

```bash
python3 scripts/generate-logo-svgs.py
```

The script writes the 23 standalone SVGs (17 UI + 6 collection) and regenerates
`src/components/brand/icon-paths.ts`, the single source consumed by the React
`<Icon>` component. Do not hand-edit generated icon files: change the geometry in
the script instead. UI icons may be added to the `UI_ICONS` map; collection marks
to `COLLECTION_ICONS` (keep the two name unions in sync — the component derives the
stroke width from the collection set).
