# Rubens — visual brief v2: «The Classical Gallery»

Status: v2 · 2026-12-07 · supersedes v1 (CANTO × Crave mix). One reference only:
[CANTO — Art Portfolio & E-commerce Website](https://www.behance.net/gallery/258242081/CANTO-Art-Portfolio-E-commerce-Website).
The Crave/café playfulness, cartoon illustrations, stickers, stamps and handwritten
annotations are removed from the product.

## The idea

The travel agency is presented as a **small classical gallery of journeys**. Every page is
a museum catalogue plate: a few great images, dramatic typography, precise hairlines and
lots of silence. The painter's name (Rubens) is the creative frame — the site borrows the
gravity and warmth of Baroque landscape painting, never a false heritage claim.

Three verbs, all classical:

1. **Exhibit** — full-bleed painting plates, ivory paper, wide margins, catalogue numbers.
2. **Inscribe** — Prata display caps, small letterspaced labels, thin rules, roman numerals.
3. **Frame** — 1 px hairline frames, circular outline buttons, plate captions under images.

## Palette (closed)

| Token       | Value                 | Role                                                  |
| ----------- | --------------------- | ----------------------------------------------------- |
| Ivory       | `#F2EDE3`             | main paper (gallery wall)                             |
| Ivory warm  | `#E9E1D2`             | alternating surfaces, plates                          |
| Ivory deep  | `#DED3BF`             | recessed panels                                       |
| Ink         | `#141210`             | text and full-bleed black rooms                       |
| Ink soft    | `#3B352C`             | secondary text                                        |
| Ink muted   | `#6E6456`             | captions, labels (AA on ivory)                        |
| Gallery red | `#8A2E22`             | single accent: links, active marks, the seal          |
| Gilt        | `#A9854F`             | rare metallic detail (hairline, ornament, hover only) |
| Line        | `rgb(20 18 16 / 14%)` | hairlines                                             |
| Line strong | `rgb(20 18 16 / 36%)` | frames, form borders                                  |

No gradients except an extremely subtle paper vignette. No parchment-brown wash, no
ochre blocks, no multi-colour illustration palette. Accent red and gilt appear in small
doses; black and ivory carry everything. Black rooms (`.on-ink` / full-bleed sections) use
Ivory text and hairline frames.

## Typography

- **Prata** (400) — display serif, unchanged: huge all-caps headlines, plate titles,
  wordmark. Tight leading, letter-spacing `-0.01em` at large sizes.
- **Cormorant Garamond** (italic 400/500) — new second serif for one-word accents,
  quotes, caption italics and large numerals; classical contrast without handwriting.
- **Golos Text** (400/500/600) — body and interface; small caps/uppercase for labels with
  wide tracking. No chunky display sans anywhere.
- **Unbounded and Caveat are removed from the product.** No handwritten annotations.

Type scale stays fluid (`clamp`), display sizes may be larger and emptier than v1 —
the gallery breathes.

## Imagery

Public-domain classical art only, sourced from Wikimedia Commons, stored locally:

- Rubens' Baroque landscapes for the hero and about sections (his own medium).
- Napoleon Orda's 19th-century lithographs for Belarus and the Volkovysk region.
- Canaletto / Bellotto for Poland and European cities.
- David Roberts for Egypt, Aivazovsky for Turkey and the Caucasus / Georgia.
- Every image must have a recorded author, title, year, source URL and licence in
  `docs/design/image-credits.md`; no hotlinking, no copyrighted Behance assets.
- Treatment: image as «plate» — full-bleed in black rooms, or framed on ivory with
  hairlines and a catalogue caption below (`Artist, Title, year` in Latin museum-label
  style). Slight duotone is allowed but keep the painting readable; no heavy filters.
- Replacement of the v1 illustration set is complete: no cartoon bear/suitcase/etc.

## Layout & components

- Header: serif wordmark «РУБЕНС» with a thin rule, small uppercase nav, circular
  language switcher, phone as a small catalogue line. No chunky wordmark box.
- Hero: full-bleed painting plate (or large framed plate) with the huge Prata headline
  over ivory or over a dark band; one short lead; one circular outline CTA + one text CTA.
- Sections: numbered (`I — Манифест`, roman numerals allowed), hairline-separated;
  alternating ivory/ivory-warm; occasional full-bleed black room with a painting.
- Destination/format/excursion cards: gallery plates — image, catalogue number (01),
  Prata title, small caps meta, hairline frame; hover only changes the rule/arrow.
- Buttons: circular outline (CANTO-style) or text link with arrow; filled black button
  only for the one primary action. No pills, no chunky offsets.
- Forms: underlined fields on ivory, serif labels in small caps, black submit button.
- Footer: catalogue colophon — contacts, opening hours, legal data, language, credit.
- Motion: slow fades and rule draws only; no marquee, no playful tilt. Reduced motion
  respected.

## Accessibility & constraints

Keep everything from v1's contract: one h1/page, WCAG AA, keyboard support, focus
visible, reduced motion, no external runtime requests, static assets only, copy from the
trilingual catalogues. Phones/addresses unchanged. The 404 stays a gallery plate.

## Acceptance

- No Unbounded, no Caveat, no cartoon illustrations, no stamps/tickets/doodles anywhere.
- No warm parchment/brown or ochre-filled blocks; palette above only.
- At 360/768/1440 × ru/be/en: no horizontal overflow, one h1, AA contrast, images loaded
  locally, captions and credits present.
- Design docs rewritten (`visual-language.md`, `typography.md`, `illustrations.md` →
  `gallery-plates.md`, `references.md`, `image-credits.md`), ADR added for the pivot.
