# Rubens — ornament and motifs

Status: v1 · 2026-12-07 · owner: designer · approver: Lead.
The recurring decorative language that makes a page feel like a printed travel journal in a
museum shop. Every motif below has an implementation path; nothing in this document is a
placeholder. Related: [visual-language.md](visual-language.md),
[illustration.md](illustration.md), [brief.md](brief.md).

## 1. Motif inventory

| #   | Motif                       | Implementation                                                            | Tokens / classes                                          |
| --- | --------------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | Hairline rules              | `.rule`, `.rule--strong`, `.rule--accent`; 1 px borders everywhere        | `--line`, `--line-strong`, `--line-inverse`               |
| 2   | Gallery plate / frame       | `.frame` (inner offset hairline), `.panel`, `<ArtPlate>`                  | `--bg`, `--line`, `--line-strong`                         |
| 3   | Circular hairline frame     | `<CircleFrame size="sm\|md\|lg" ticked?>` (HTML/CSS, two rings + ticks)   | `--circle-size`, `--line`, `--line-strong`                |
| 4   | Circular stamp              | `.stamp` + `--solid` `--ochre` `--sm` `--lg`, `<PassportStamp>`           | `--accent`, `--accent-2-text`, rotate −8°                 |
| 5   | Postmark / cancellation     | `<Postmark>`                                                              | `--illustration-crimson`                                  |
| 6   | Ticket stub                 | `<Ticket code="001">`                                                     | `--illustration-*`                                        |
| 7   | Dashed route lines          | `<RouteLine animated>`, `<PlaneLoop animated>`; SVG `stroke-dasharray`    | dash patterns `6 8`, `0.1 9`, `2 6`                       |
| 8   | Paper grain                 | `<Grain>` fixed overlay (`public/brand/grain.png`)                        | `--grain-opacity` .05, `--grain-size` 160 px, `--z-grain` |
| 9   | Paper vignette              | `background-image: var(--paper-vignette)` on cover/hero sections          | `--paper-vignette`                                        |
| 10  | Numbered sections           | eyebrow with a real number string `01 — …` in `messages`; no CSS counters | `.eyebrow`, `--fg-muted`                                  |
| 11  | Marquee ticker              | `.marquee` + `.marquee__track` (42 s), duplicate track `aria-hidden`      | `--dur-*`, `--line`                                       |
| 12  | Hand-drawn annotation arrow | `<ArrowDoodle>` next to `.annotation`                                     | `--illustration-ink`, `--illustration-crimson`            |
| 13  | Star sprinkle               | `<Sparkle tone="crimson\|ochre\|ink">`                                    | `--illustration-*`                                        |

## 2. Hairlines and rules

- All rules are **1 px**. Use `.rule` for section separators, `border-top: 1px solid
var(--line)` for the split inside a header, and `--line-strong` only for interactive or
  attention borders (form fields, active outlines).
- Rules span the container edge-to-edge by default; short rules (1.75 rem) are part of
  `.eyebrow::before` and must not be re-implemented.
- On ink plates, `.on-ink` swaps `--line`/`--line-strong` to their inverse values — never set a
  raw `rgb()` hairline in a module.
- Do not use rules as decoration around every block; the editorial rhythm comes from **one**
  rule between zones, not from boxed cards.

## 3. Frames and plates

- `.frame` = gallery plate: a 1 px `--line-strong` border with an inset 1 px `--line` hairline
  (`::after` inset `--space-2`). Use for postcard-like photography/illustration plates.
- `.panel` = flat paper block (`--bg-alt`, 1 px `--line`, `--space-6` padding). Use for quiet
  content blocks, not for every card.
- `<ArtPlate>` = the destination-card convention: square-ish plate with a circular hairline
  ring (`border-radius: 50%`, `1px --line`) behind a brand illustration. One illustration per
  plate; plate background `--bg` on paper sections, `--bg-alt` on deep paper.
- Corners: `--radius: 2px` maximum. Stamps and circular frames are the only circles.

## 4. Circular hairline frames (CANTO)

`<CircleFrame>` renders two concentric circles (solid outer, dashed inner at 0.35 rem inset)
with optional compass tick marks. Use it for:

- round "смотреть" links on the destinations hub;
- big section numbers (`01`) as gallery plaques;
- a quote mark or a small label in a section corner.

Sizes: `sm` for inline links, `md` for card CTAs, `lg` for one hero-adjacent element per page.
Never nest a circle frame inside a diamond or rotate the whole frame; content inside is centred
and set in Unbounded micro caps (`--text-nano`, `--tracking-label`). The old hero asterisk-like
ring after a title line is done with a CSS `::after` dot — do not add more of those.

## 5. Stamps and postmarks

- `.stamp` is circular text: 5.5 rem default, rotated −8°, 1 px accent border.
  Variants: `--solid` (crimson fill, parchment text), `--ochre` (ochre border, ochre-deep
  text), `--sm` 4 rem, `--lg` 7.5 rem.
- `<PassportStamp>` is the illustrated rectangular stamp (double frame, dashed ring, jet,
  `VOLKOVYSK`); rotate between −14° and −4° with the consumer class.
- `<Postmark>` is the cancellation mark; it already carries a −5° rotation and should sit near
  a stamp or a postcard corner.
- Budget: **maximum two stamps/postmarks per viewport**, never next to a button or over text.
- Do not fabricate dates, arrival/departure stamps or passport numbers — the text inside stamps
  is a decorative brand label only (`VOLKOVYSK`, `РУБЕНС`, `ART OF TRAVEL`).

## 6. Ticket stubs

`<Ticket>` is the "this is a journey, not a transaction" motif: a torn-stub silhouette with a
perforation line, dotted route, micro stamp, barcode and the `code` prop (decorative, e.g.
`001`). Use it in the hero facts row, on the "how it works" band, or as a quiet accent on the
contact page. It is always decorative — never put real prices, dates or order numbers in it.

## 7. Dashed route lines

Three dash patterns are allowed, and they are part of the identity:

| Motif                     | Pattern                             | Component                      |
| ------------------------- | ----------------------------------- | ------------------------------ |
| Dotted travel trail       | `stroke-dasharray="0.1 9"`          | `RouteLine`                    |
| Long dashed flight path   | `stroke-dasharray="6 8"`            | `PlaneLoop`                    |
| Dashed stamp ring / frame | `stroke-dasharray="2 6"`, `1.6 2.4` | `PassportStamp`, `CircleFrame` |

Routes connect facts, not decoration: put `RouteLine` under a hero fact row or between two
numbered zones, keep it horizontal, and never let it cross text. `PlaneLoop` is the only wide
arc and belongs to the hero. Both are `animated` only in the hero/cover; elsewhere keep them
static.

## 8. Paper grain and vignette

- `<Grain>` is mounted **once** in the locale layout, after the page content. It is a fixed,
  full-viewport, `pointer-events: none` overlay with `opacity: var(--grain-opacity)` (0.05) and
  `mix-blend-mode: multiply`, above content (`--z-grain: 200`) but below overlays
  (`--z-overlay: 300`). No animation, no JS, no filter.
- The tile is deterministic (`public/brand/grain.png`, 160×160, generated by
  `scripts/generate-brand-assets.py`) — never a live `feTurbulence` filter.
- `--paper-vignette` is a single radial gradient used as a `background-image` on the hero and
  other cover sections only. No other gradient exists in the system.
- Print: `.grain` hides under `@media print`.

## 9. Numbered sections and editorial punctuation

- Section headers follow one pattern: `.eyebrow` micro-label with a real number and a short
  rule, Prata display heading, optional one-sentence intro, then a 1 px rule before the body.
  Example: `01 — Форматы` / `01 — Фарматы` / `01 — Formats`.
- Numbers are translated copy (`*.index` strings in `messages`), not CSS counters, so they can
  be renamed per locale and read correctly by screen readers.
- Index labels use `--font-brand`, `--text-micro`, `--tracking-label`, `--fg-muted`; the
  em dash is spaced (`01 — Форматы`).

## 10. Ticker and editorial motion

- `.marquee` is the only full-bleed moving element: a 42 s linear ticker of destination words,
  separated by a rotated ochre dot. It pauses on hover/focus (`animation-play-state: paused`),
  the duplicate track is `aria-hidden`, and reduced motion stops it (the duplicate is hidden).
- No other loop may repeat for more than a few seconds, and none may sit next to body copy.

## 11. Motifs that are deliberately not used

- **Arched text (Crave).** The reference uses arched and curved typography. We did not ship it:
  an SVG `textPath` needs an `id`, which violates the no-ids rule and breaks RTL/duplication
  safety, and CSS `offset-path` on text is poorly supported. The circular `CircleFrame` and the
  stamp/postmark set carry that "badge" energy instead. If a future section truly needs arched
  text, implement it as a component with `useId()` and document it here first.
- **Torn/cut paper edges.** Allowed by the brief as decorative masks; not shipped — grain and
  plates already give the paper feel, and torn edges cheapen small screens.
- **Drop shadows on cards.** Forbidden. The only shadows are `--shadow-stamp` (floating stamps)
  and `--shadow-plate` (one gallery plate, optional).

## 12. Do / don't

**Do**

- Use one motif family per section: rules + plate, or stamps + route, not all at once.
- Rotate stamps −14…−4°, keep text horizontal, and leave breathing room around them.
- Keep decorative elements `aria-hidden` and out of the tab order.
- Put small accents (sparkle, dot, ticket) near the edge of a block, never over the text.

**Don't**

- Don't use a stamp as a UI button, badge for a status, or the only label of anything.
- Don't create new dash patterns, angles or border widths outside the table above.
- Don't animate grain, add glow, use more than one vignette, or stack two ink plates.
- Don't invent passport/date/price text for stamps and tickets.
