# Rubens — visual language (v2, The Classical Gallery)

Status: v2 · 2026-12-07 · owner: designer · approver: Lead.
Implementation contract for the CANTO-only classical museum-catalogue identity.
Supersedes v1 (CANTO × Crave); the playful layer is retired. Related:
[brief.md](brief.md) (v2 brief), [typography.md](typography.md),
[gallery-plates.md](gallery-plates.md), [ornament.md](ornament.md),
[image-credits.md](image-credits.md), [references.md](references.md),
[ADR 0003](../decisions/0003-art-of-travel-design-system.md).

## 1. The idea

The agency is a **small classical gallery of journeys**: a few great paintings, dramatic
Prata typography, precise 1 px hairlines, wide margins and lots of silence. Every page is a
catalogue plate. The painter's name (Rubens) is the frame for art, curation and craft — never a
false heritage claim.

Three classical verbs govern every screen:

1. **Exhibit** — painting plates, ivory walls, catalogue numbers, Latin museum labels.
2. **Inscribe** — Prata display caps, letterspaced small-caps labels, thin rules, roman numerals.
3. **Frame** — 1 px hairlines, double frames, circular outline buttons, captions under plates.

## 2. Palette (closed)

Do not introduce colours outside `src/styles/tokens.css`.

| Token                            | Value           | Role                                                            |
| -------------------------------- | --------------- | --------------------------------------------------------------- |
| `--bg` (`--raw-ivory`)           | `#f2ede3`       | Gallery wall / main paper                                       |
| `--bg-alt` (`--raw-ivory-warm`)  | `#e9e1d2`       | Alternating sections, plate mats                                |
| `--bg-deep` (`--raw-ivory-deep`) | `#ded3bf`       | Recessed panels, quiet blocks                                   |
| `--bg-ink` / `--fg`              | `#141210`       | Black rooms, text                                               |
| `--fg-soft`                      | `#3b352c`       | Secondary text                                                  |
| `--fg-muted`                     | `#6e6456`       | Captions, labels, meta                                          |
| `--fg-inverse`                   | `#f2ede3`       | Text in black rooms                                             |
| `--line` / `--line-strong`       | ink hairlines   | Rules, frames, form underlines                                  |
| `--line-inverse`                 | ivory hairlines | Rules and frames in black rooms                                 |
| `--accent` (`--raw-gallery-red`) | `#8a2e22`       | The single colour accent: links, active marks, the logo sun     |
| `--accent-hover`                 | `#6c231a`       | Hover/active red                                                |
| `--accent-contrast`              | `#f2ede3`       | Text on red                                                     |
| `--gilt`                         | `#a9854f`       | Rare metallic detail: hairlines, ornament only (2.9:1 on ivory) |
| `--gilt-deep`                    | `#7d5f34`       | Gilt **text** on ivory (5.06:1, AA)                             |
| `--gilt-line`                    | gilt hairline   | Fleurons, hover rules                                           |

### Colour rules

- **Ivory and ink carry everything.** Gallery red is the only colour accent, and only in small
  doses (links, active marks, the emblem sun). Gilt is the rarest — hairlines, ornament, hover
  rules; it never fills a block.
- **No warm parchment-brown, no ochre blocks, no multiple illustration colours.** That palette
  belonged to v1 and is removed.
- **Gilt is not text.** `#a9854f` on ivory is 2.9:1; use `--gilt-deep` for gilt-toned words.
- **Gallery red is not text on ink.** `#8a2e22` on `#141210` is 2.2:1; inside `.on-ink`, accent
  text and marks switch to ivory/gilt (`.on-ink .accent-italic`, `.label--accent` are wired to
  `--gilt`).
- **No gradients** except the extremely subtle `--paper-vignette` and the grain overlay. No
  shadows, no glassmorphism, no SaaS cards.
- Two accents per view maximum; most views have one (red) or none.

### Contrast (verified, WCAG 2.2 AA)

| Pair                              | Ratio  | Use                                                         |
| --------------------------------- | ------ | ----------------------------------------------------------- |
| `--fg` on `--bg`                  | 16.0:1 | Body, headlines                                             |
| `--fg-soft` on `--bg`             | 10.4:1 | Secondary text                                              |
| `--fg-muted` on `--bg`            | 4.97:1 | Captions/labels on ivory (AA)                               |
| `--fg-muted` on `--bg-alt`        | 4.47:1 | Only for non-essential meta or ≥18.66 px bold / ≥24 px text |
| `--accent` on `--bg`              | 7.2:1  | Links, red labels                                           |
| `--fg-inverse` on `--bg-ink`      | 16.0:1 | Black rooms                                                 |
| `--gilt` on `--bg-ink`            | 5.5:1  | Gilt accent text on ink                                     |
| `--gilt-deep` on `--bg`           | 5.1:1  | Gilt text on ivory                                          |
| `--accent-contrast` on `--accent` | 7.2:1  | Red marks                                                   |

Focus rings: `--focus-ring` on ivory, `--focus-ring-ink` in black rooms; both ≥3:1. Re-check
with a contrast tool whenever a token changes.

## 3. Surfaces and layers

| Layer        | Token / class         | Notes                                                                                    |
| ------------ | --------------------- | ---------------------------------------------------------------------------------------- |
| Gallery wall | `--bg`                | Default; generous silence                                                                |
| Warm wall    | `--bg-alt`            | Alternating sections, plate mats                                                         |
| Deep ivory   | `--bg-deep`           | Recessed blocks                                                                          |
| Black room   | `.on-ink`             | Full-bleed dark sections, CTA bands, footer black rooms; flips semantic vars             |
| Plate        | `<Plate>` / `.plate*` | Framed painting with catalogue caption                                                   |
| Grain        | `<Grain>`             | Fixed 5 %-subtle paper tile, `opacity: var(--grain-opacity)` (.035), pointer-events none |
| Vignette     | `--paper-vignette`    | Extremely subtle, hero/cover only                                                        |

`<Grain>` is mounted once in the locale layout (Lead owns). It is static, non-interactive and
sits above content (`--z-grain` 200) below overlays (300). It is **not** a decorative device to
add per section.

## 4. Layout

| Token                | Value                      | Meaning                                       |
| -------------------- | -------------------------- | --------------------------------------------- |
| `--container`        | `80rem` (1280 px)          | Default catalogue column                      |
| `--container-narrow` | `46rem` (736 px)           | Long-form text (privacy, FAQ answers)         |
| `--gutter`           | `clamp(1.5rem, 5vw, 5rem)` | Page margins (24→80 px)                       |
| `--section-space`    | `clamp(4rem, 9vw, 9rem)`   | Vertical rhythm                               |
| `--header-h`         | `5rem`                     | Sticky header                                 |
| `--space-1…16`       | 4 px scale                 | Gaps/padding                                  |
| `--radius`           | `0`                        | Rectangles are square; only circles are round |

- Pages use `.container` (or `.container--narrow`) inside `.section`; full-bleed bands use
  `.bleed` (escape hatch) or a full-width `<section>` with an inner container.
- **Museum asymmetry:** editorial splits such as `7fr / 5fr` (text / plate) with a 1 px rule;
  alternate sides between sections. Headlines may be offset by `clamp()` margins but must never
  overflow the container (see the hero recipe in §7).
- **Breakpoints:** base 360–479 px (single column, plate ≤ 30rem), `48rem` (768) two columns,
  `60rem` (960) full desktop split, `80rem` (1280) the 80 rem container; test at 1440.
- Sections are numbered with real copy strings (`I — Манифест`, roman numerals allowed) and a
  `.section-heading` block; no CSS counters for meaning.
- Generous margins on desktop, compact but never cramped on mobile. One `h1` per page.

## 5. Shared primitives

All in `src/styles/components.css` (+ layout helpers in `base.css`).

| Class(es)                                                                                                                                    | Purpose                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.container`, `.container--narrow`, `.section`, `.section--tight`, `.bleed`                                                                  | Layout                                                                                                                                                                                       |
| `.on-ink`                                                                                                                                    | Black room: inverts semantic vars; links hover gilt                                                                                                                                          |
| `.label` (+ `--accent`, `--gilt`, `--rule`)                                                                                                  | Small-caps catalogue label; `.label--rule` adds a short hairline                                                                                                                             |
| `.numeral` (+ `--sm`, `--muted`)                                                                                                             | Cormorant italic catalogue/Roman numerals                                                                                                                                                    |
| `.display`, `.hero-title`                                                                                                                    | Prata all-caps display presets                                                                                                                                                               |
| `.accent-italic`, `.quote`                                                                                                                   | Cormorant Garamond italic accents/quotes                                                                                                                                                     |
| `.section-heading` + `__meta/__title/__intro`                                                                                                | Numbered catalogue section header                                                                                                                                                            |
| `.rule` (+ `--strong`, `--gilt`, `--short`)                                                                                                  | 1 px rules                                                                                                                                                                                   |
| `.btn` base + `.btn--solid` (black fill, one primary per view), `.btn--outline`, `.btn--circle` (+ `--circle-sm/--circle-lg`), `.btn--small` | Actions; `:disabled` supported. The circular CTA is a true circle from 30 rem (480 px) up; on phones (≤30 rem) it becomes the rectangular gallery button with the full label inside — see §7 |
| `.link-arrow`                                                                                                                                | Default text CTA with arrow                                                                                                                                                                  |
| `.tag` (+ `--accent`, `--solid`)                                                                                                             | Square catalogue meta chip                                                                                                                                                                   |
| `.plate*` classes                                                                                                                            | Glass plate: frame, media, image, caption, credit, number, modifiers                                                                                                                         |
| `.caption`, `.credit`                                                                                                                        | Standalone museum label / licence line                                                                                                                                                       |
| `.panel`, `.frame`                                                                                                                           | Ivory block / double hairline frame                                                                                                                                                          |
| `.field` (+ `.field-hint`, `.field-error`)                                                                                                   | Underlined form row, Cormorant small-caps label                                                                                                                                              |
| `.sr-only`, `.skip-link`                                                                                                                     | Accessibility helpers                                                                                                                                                                        |

Compatibility aliases kept during the refactor: `.eyebrow` and `.mono-label` render as `.label`;
`.btn--primary`/`.btn--ink` render as `.btn--solid`; `.btn--ghost` remains. Removed classes:
`.stamp`, `.script`, `.annotation`, `.marquee`.

## 6. Brand, logo and icons

The identity ships as **«The Portal»**: a solid classical archway holding a half-sun rising on
the horizon (five fine rays), with a Prata-outlined wordmark lockup. The retired engraved-R seal
must not be reintroduced. Rules, geometry, clear space, colourways and the print SVG pack live in
[logo.md](logo.md); the line-icon system in [icons.md](icons.md).

Use the components — never copy the SVG paths into pages or retype the wordmark:

```tsx
import {RubensMark, Emblem, Icon} from '@/components/brand';

<RubensMark layout="horizontal" size="md" wordmark={t('common.brand')} microline={false} decorative />
<RubensMark layout="stacked" tone="inverse" />   {/* black rooms / footer colophon */}
<Emblem tone="ink" size={40} />                   {/* mark-only accents (404, PageHero) */}
<Icon name="phone" size={20} />                   {/* decorative next to text */}
<Icon name="arrow-e" title={t('a11y.open')} />    {/* only when the icon carries meaning */}
```

| Component    | API (frozen)                                                                                                                                                                                                                                  | Notes                                                                                                                                                                                 |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RubensMark` | `layout?: 'horizontal'\|'stacked'\|'wordmark'\|'emblem'` (+ legacy `lockup`→stacked, `seal`→emblem), `tone?: 'ink'\|'inverse'\|'accent'`, `size?: 'sm'\|'md'\|'lg'`, `wordmark?`, `microline?`, `microlineText?`, `decorative?`, `className?` | Emblem inline SVG + real HTML wordmark in the Prata webfont + hairline rule + microline. Tracking auto-switches .085 em (Cyrillic) / .095 em (Latin). `tone="inverse"` for `.on-ink`. |
| `Emblem`     | `tone?: 'ink'\|'inverse'\|'mono'\|'mono-inverse'\|'accent'`, `size?: number\|string`, `className?`                                                                                                                                            | Standalone mark, 64-unit grid, `aria-hidden`, walls/horizon/rays `currentColor`, gallery-red sun (mono variants single-colour).                                                       |
| `Icon`       | `name: IconName`, `size?: number` (24 default), `className?`, `title?`, `decorative?`                                                                                                                                                         | 24-unit line grid, `currentColor`, UI 1.5 / collection 1.25 stroke handled internally. `aria-hidden` unless `title` is given (then `role="img"` + `<title>`).                         |

Rules:

- **Logo colours are closed:** ink `#141210`, ivory `#f2ede3`, gallery red `#8a2e22` only. Gilt is
  never a logo colour; do not recolour the sun or add a fifth colour.
- **Clear space** ≥ half the emblem height on every side; keep the mark on a solid ivory or ink
  plate, never on busy paint. Minimum sizes: horizontal lockup 180 px / 28 mm, stacked 140 px /
  20 mm, emblem 24 px / 8 mm, simplified emblem 16 px.
- **RU or EN lockup**, never mixed; omit the microline below 180 px / 28 mm.
- Icons are quiet servants: no accent colour, never larger than the adjacent label, never the only
  carrier of meaning. Icon-only controls keep a localized `aria-label` (44 px touch target).
- Raster icons and OG cards are regenerated from the same geometry:
  `python3 scripts/generate-logo-svgs.py` (logo/icon SVGs + favicon/mark + path data),
  `python3 scripts/generate-brand-assets.py` (icon.png / apple-icon.png / grain),
  `python3 scripts/generate-og.py` (per-locale OG). Never hand-edit generated files.

## 7. Page recipes

### Header

Serif wordmark `<RubensMark layout="wordmark">` (Prata «РУБЕНС» + hairline rule + catalogue line),
small-caps nav, a circular language switcher, phone as a small catalogue line. One 1 px rule
under the header; no boxes, no shadows.

### Hero

A full-bleed or large framed painting plate (`<Plate variant="full" priority caption={false}>`)
with the huge Prata headline over an ivory band or over the painting's quiet area; one short
lead; one `.btn--circle` + one `.link-arrow`. The plate carries `priority` and the headline
overlay must remain AA (put text on ivory/ink band with a hairline, not on busy paint).

### Section

`.section-heading` (label + number, Prata title, intro) → 1 px rule → content. Alternate
`--bg` / `--bg-alt`; every few sections a full-bleed black room with one large plate and a
short caption.

### Cards (destinations, formats, excursions)

Gallery plates: `<Plate variant="framed" ratio="4 / 3" number="01" credit>` + Prata title +
small-caps meta + `.link-arrow`; hairline frame, no shadow, hover only changes the rule/arrow.

### CTA band

`.on-ink` black room: Prata title with a gilt Cormorant italic accent, short body, one
ivory-on-ink `.btn--solid` (it inverts automatically inside `.on-ink`) and a `.link-arrow`.
Gallery red never carries text here. A `.btn--circle` may replace the solid button for the single
circular action: it is a hairline circle on tablet/desktop and an outlined rectangular button on
phones (≤30 rem) so long RU/BE labels always wrap inside the control; in black rooms its
border/text are ivory and hover turns gilt, never gallery red.

### Footer

Catalogue colophon on ivory warm or ink: wordmark/emblem, contacts, opening hours, legal data,
language, credit; small-caps column titles, hairline separators.

## 8. Motion

| Token        | Value                        | Use                    |
| ------------ | ---------------------------- | ---------------------- |
| `--dur-fast` | 160 ms                       | Hover colour changes   |
| `--dur`      | 280 ms                       | Default transitions    |
| `--dur-slow` | 800 ms                       | Slow fades, rule draws |
| `--ease`     | `cubic-bezier(.25,.1,.25,1)` | Default                |
| `--ease-out` | `cubic-bezier(.16,1,.3,1)`   | Entrances              |

Allowed: slow opacity/transform fades, hairline draws, link-arrow nudges, gentle plate image
scale (≤1.02). Forbidden: marquees, playful tilts, parallax, scroll-jacking, animated grain,
anything that moves layout. Every animation needs a `prefers-reduced-motion: reduce` path;
`base.css` clamps durations globally and component modules must set `animation: none` for loops.

## 9. Accessibility invariants

- Decorative brand SVGs (`Emblem`, `Fleuron`, `Icon`) are `aria-hidden`/`focusable="false"`. Plates use a
  real `<img>` with `alt` (the museum label) — paintings are content, not decoration.
- One `h1` per page; landmarks and skip link mandatory; focus visible on ivory and in black
  rooms (`--focus-ring` / `--focus-ring-ink`).
- Text ≥4.5:1, large display ≥3:1, UI borders/focus ≥3:1 — see §2.
- Colour never carries meaning alone; tags/labels carry words.
- 200 % zoom and 320 px width must not cause horizontal scrolling of content.
- Images: local renditions only, no external requests, width/height set to avoid CLS.

## 10. Do / don't

**Do**

- Start from ivory, ink, one red mark; add gilt only as a hairline or ornament.
- Frame paintings with hairlines and give them museum labels; let whitespace work.
- Use Prata for display, Cormorant italic for accents/quotes/captions, Golos for body/labels.
- Render the brand through `RubensMark`/`Emblem`/`Icon`; keep logo colours ink/ivory/red only.
- Keep one primary action per view (black filled button); everything else is text/circle.
- Let the circle CTA become a rectangle on phones (≤30 rem) — the label must never leave the control.
- Put artwork on ivory mats or in black rooms; keep captions and credits visible.

**Don't**

- Don't use Unbounded, Caveat, cartoon illustrations, stamps, tickets, stickers or marquees.
- Don't recreate the retired R seal, retypeset the wordmark, recolour the sun or trace logo SVGs into pages.
- Don't fill blocks with red/gilt; don't use ochre or warm-brown surfaces; don't add gradients.
- Don't put gallery-red text on ink; don't use gilt for body text.
- Don't crop paintings into unreadable slivers; focal points are declared in `art.ts`.
- Don't invent catalogue numbers/dates; captions come from `src/content/art.ts`.

## 11. File map

```
src/styles/tokens.css             palette, type scale, spacing, plate tokens, motion, z-index
src/styles/base.css               reset, museum typography, layout helpers, black rooms
src/styles/components.css         labels, numerals, plates, buttons, forms, rules
src/components/brand/**           RubensMark, Emblem, Icon, Plate, MuseumCaption, Fleuron, Grain
public/brand/logo/**              print-ready Portal lockups/emblem/wordmarks/app icon (20 SVGs)
public/brand/icons/**             17 UI + 6 collection icon SVGs
src/content/art.ts                typed ART record (generated by scripts/fetch-art.py)
public/art/                       responsive public-domain paintings (400/800/1600/2400)
public/brand/**                   favicon.svg, mark.svg, icon.png, apple-icon.png, grain.png
public/og/{ru,be,en}.png          1200×630 classical social cards
scripts/fetch-art.py              reproducible artwork fetcher + art.ts + credits
scripts/generate-logo-svgs.py     logo/icon SVGs + favicon/mark + icon path data
scripts/generate-brand-assets.py  icon.png / apple-icon.png / grain
scripts/generate-og.py            per-locale OG cards (local OFL fonts)
docs/design/**                    this contract
```

Cormorant Garamond italic is loaded by the locale layout as `--font-cormorant`; tokens expose it
as `--font-accent`. `--font-brand` / `--font-script` are temporary transition aliases only.
