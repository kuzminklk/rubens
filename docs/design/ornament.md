# Rubens — ornament and motifs (v2, The Classical Gallery)

Status: v2 · 2026-12-07 · owner: designer · approver: Lead.
The classical vocabulary that makes a page feel like a museum catalogue: hairlines, plates,
circular buttons, Roman numerals, fleurons, black rooms. All v1 playful motifs are retired.
Related: [visual-language.md](visual-language.md), [gallery-plates.md](gallery-plates.md),
[typography.md](typography.md).

## 1. Motif inventory

| #   | Motif                     | Implementation                                            | Tokens / classes                              |
| --- | ------------------------- | --------------------------------------------------------- | --------------------------------------------- |
| 1   | Hairline rules            | `.rule` (+ `--strong`, `--gilt`, `--short`), 1 px borders | `--line`, `--line-strong`, `--line-inverse`   |
| 2   | Double hairline frame     | `.frame` (outer 1 px + inset 1 px)                        | `--line`, `--line-strong`                     |
| 3   | Painting plate            | `<Plate>` + `.plate*` classes                             | `--plate-*` tokens                            |
| 4   | Circular outline button   | `.btn--circle` (+ `--circle-sm/--circle-lg`)              | `--line-strong`, `--accent` on hover          |
| 5   | Catalogue label           | `.label` (+ `--rule`, `--accent`, `--gilt`)               | `--text-micro`, `--tracking-label`            |
| 6   | Roman / catalogue numeral | `.numeral` (+ `--sm`, `--muted`) — Cormorant italic       | `--font-accent`                               |
| 7   | Engraved fleuron          | `<Fleuron tone="ink\|inverse\|gilt\|muted">`              | `--gilt`, `--line`                            |
| 8   | Black room                | `.on-ink` full-bleed section                              | `--bg-ink`, `--line-inverse`, `--gilt`        |
| 9   | Paper grain               | `<Grain>` fixed overlay                                   | `--grain-opacity` .035, `--grain-size` 180 px |
| 10  | Paper vignette            | `background-image: var(--paper-vignette)`                 | extremely subtle, hero/cover only             |
| 11  | Numbered section head     | `.section-heading` + `__meta/__title/__intro`             | `--text-h2`, `--rule`                         |

Removed from the product: stamps, postmarks, tickets, luggage tags, stickers, cartoon
illustrations, handwritten annotations, dashed route lines, marquees, playful tilts. Do not
resurrect them under another name.

## 2. Hairlines

- Every rule is **1 px**. Use `.rule` between zones, `border-top: 1px solid var(--line)` for
  header splits, `--line-strong` only for interactive/attention borders (plates, form underlines).
- On black rooms `.on-ink` flips `--line`/`--line-strong` to ivory values; never hardcode an
  `rgb()` hairline in a module.
- One rule between zones, not frames around every block. Whitespace is the preferred separator.

## 3. Frames

- `.frame` = double hairline frame (1 px outer, 1 px inset at `--space-2`). Use sparingly — for a
  hero plate or a quote panel. The painting plates have their own mat + single hairline; do not
  combine a `.frame` with a `<Plate>`.
- `.panel` = flat ivory-warm block with a 1 px border and `--space-6` padding. Not a card deck.
- Corners: `--radius: 0`. Rectangles are square; only buttons/medallions are circular.

## 4. Circular outline buttons (CANTO)

`.btn--circle` is the signature CTA: a 1 px hairline circle with tiny uppercase label centred,
`clamp(4.5rem, 7vw, 6.5rem)` diameter. Variants `--circle-sm` (inline link) and `--circle-lg`
(hero). One circular CTA per view alongside a `.link-arrow`; hover changes border/text to gallery
red (ivory/gilt in black rooms via `.on-ink`; the black-room hover is gilt only — gallery red on
ink is 2.2:1). The language switcher in the header is the same circle idea, smaller. Do not fill
the circle. **On phones (≤30 rem / 480 px) the primitive becomes the gallery's rectangular
button**: `display:inline-flex`, full label wrapping inside, `min-height:3rem`, square corners,
`--text-micro` label, 44 px+ tap target. The circle returns from 30 rem up; the home hero keeps
its own filled mobile swap (higher-specificity module rule).

## 5. Labels and numerals

- `.label` is the small-caps catalogue voice: Golos 500, `--text-micro`, `--tracking-label`,
  `--fg-muted`; `--rule` adds a short 1.75 rem hairline before the text. `--accent` red for
  active/eyebrow uses; `--gilt` (gilt-deep) for rare metallic labels.
- Numerals: section indexes use roman numerals in real copy (`I — Манифест`) with `.numeral`
  where a large decorative number is wanted; plate numbers (`01`) sit in `.plate__number` or
  `.tag` meta. Numbers are content strings from `messages/*.json`, not CSS counters.
- One label per zone; labels never replace headings.

## 6. Fleuron

`<Fleuron>` is the only ornament: two hairlines meeting a small engraved lozenge with a dot,
`max-width: 16rem`. Use it to close a black-room section, under a cover headline, or above the
footer colophon. Tones: `ink` on ivory, `inverse` on ink, `gilt` for a rare metallic accent,
`muted` as the default quiet divider. Never more than one fleuron per view.

## 7. Black rooms

`.on-ink` is the classical dramatic move: a full-bleed ink section with one large plate, ivory
type, ivory hairlines and gilt accents. Rules:

- At most one black room per page (CTA band or feature); never two adjacent.
- Gallery red never carries text on ink (2.2:1) — accents become `--gilt` (5.5:1) or ivory.
- A `.btn--solid` inside `.on-ink` inverts automatically to ivory-on-ink; keep it as the single
  primary action.
- Plate frames and captions inside a black room use the `.plate--room` variant; captions stay
  ivory, credits muted ivory.

## 8. Grain and vignette

`<Grain>` is a fixed, static, pointer-events-none overlay (160 px deterministic tile at
`--grain-opacity` .035, multiply). It is mounted once by the layout, not per section, and adds a
printed-paper feel without texture noise. `--paper-vignette` is an extremely subtle radial
gradient used once on hero/cover sections only. No other gradients exist in the system.

## 9. Editorial rhythm

- Sections alternate `--bg` and `--bg-alt`; black rooms punctuate every few sections.
- Section headers follow one pattern: `.section-heading` with a label + catalogue number in the
  meta row, Prata title, optional intro, 1 px rule underneath.
- Generous margins, few elements, one plate as the focal point per section.
- The header keeps a single hairline rule; the footer is a catalogue colophon (contacts, hours,
  legal, language, credit) separated by hairlines.

## 10. Motion

Only slow fades and hairline draws: `--dur-slow` 800 ms fades for plates/sections, `--dur` 280 ms
for hover colour/rule changes, `--ease` / `--ease-out`. No marquee, no tilts, no parallax, no
animated grain. Every animation must have a `prefers-reduced-motion: reduce` path.

## 11. Do / don't

**Do**

- Use white space, one hairline and one plate to carry a section.
- Keep the circular CTA as the only "loud" round element; everything else is rectangular.
- Use one fleuron maximum, one red accent family, one gilt accent.
- Make black rooms a single dramatic statement per page.

**Don't**

- Don't use stamps, tickets, stickers, postmarks, doodles, marquees, playful tilts or gradients.
- Don't fill circular CTA or blocks with red/gilt.
- Don't stack frames (`.frame` + plate frame) or decorate every panel.
- Don't animate grain or add more than one vignette section.
