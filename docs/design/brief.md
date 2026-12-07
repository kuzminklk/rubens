# Rubens — visual brief (Lead contract, v1)

The designer owns and evolves this direction; this file records the contract agreed at
kick-off so every workstream builds the same product.

## References

1. **CANTO — Art Portfolio & E-commerce Website** (Behance, 258242081).
   What we borrow: extreme editorial contrast — a high-contrast display serif set very
   large in all caps, generous negative space, hairline rules and circles, tiny
   uppercase micro-labels, black/cream gallery surfaces, classical art as hero imagery,
   the feeling of a museum catalogue rather than a booking portal.
2. **Crave All Day Cafe Branding** (Behance, 247528537).
   What we borrow: chunky, friendly display lettering, arched text, handwritten script
   accents, warm duotone photography, playful outdoor/wildlife illustrations, badges
   and stickers, an "adventurous but well-made" tone.
3. The two are mixed deliberately: **galleries are calm and precise, journeys are warm
   and human.** The site should feel like a beautifully printed travel journal in a
   museum shop — adventurous and solid at once.

## Concept

**«Рубенс — искусство путешествовать» / «Рубенс — мастацтва вандраваць» /
«Rubens — the art of travel».**
A small Volkovysk travel agency (since 2012) is presented as a curator of journeys: a
gallery of directions, carefully chosen formats and a personal manager who handles the
paperwork. The painter's name is used as a creative frame (art, curation, craft), never
as a false art-history claim.

## Palette

| Token          | Value     | Role                                    |
| -------------- | --------- | --------------------------------------- |
| Parchment      | `#F2E9DA` | main canvas                             |
| Paper warm     | `#EDE1CD` | alternating sections, cards             |
| Ink            | `#17130E` | text, inverse surfaces                  |
| Ink soft       | `#3A3128` | secondary text                          |
| Rubens crimson | `#A63D2A` | primary accent, links, stamps           |
| Ochre          | `#D9A33B` | highlight, sun, seals                   |
| Deep pine      | `#1F3B33` | secondary accent surface, illustrations |
| Olive          | `#5E6247` | duotone photography, muted elements     |
| Sky            | `#BFD3D9` | rare cool note, illustration sky        |

Rules: parchment and ink carry the layout; crimson and ochre are spices; pine/olive are
used for illustration bodies and duotone photos. No more than two accents per section.
No gradients other than a subtle paper grain/vignette. Hairlines 1 px. Corners 0–4 px;
circular hairline frames are allowed as a CANTO reference. Never use generic SaaS
rounded cards or drop shadows.

## Typography (all with Cyrillic + Latin coverage)

- **Display serif — Prata** (400). Large all-caps headlines, museum-catalogue energy.
  Tight leading, no letter-spacing on large sizes.
- **Brand / chunky — Unbounded** (variable). Wordmark lockup, badges, big numbers,
  buttons, labels. Used in caps at small sizes with tracking.
- **Body / UI — Golos Text** (400/500/600/700). Paragraphs and interface; solid, warm,
  highly legible for Russian and Belarusian.
- **Script — Caveat** (variable). Handwritten annotations, "since 2012" notes, arrows and
  captions. Sparse and human; never for body copy.

## Art direction

- Illustrations: playful, bold, flat, slightly wobbly line work in the Crave spirit —
  a travelling bear/deer/bird, suitcase covered in stickers, compass sun, postcards,
  plane loop, mountains, sea, bus, camera. Two or three flat colours per illustration
  (pine/olive bodies, crimson/ochre accents, ink outlines). Inline SVG components,
  `aria-hidden`, no external requests.
- Photography (if used): warm duotone/olive-cream treatment via CSS filters, framed like
  postcards or gallery plates, with credits in `docs/design/image-credits.md`.
- Paper: subtle grain overlay (SVG feTurbulence or repeating noise PNG) at very low
  opacity; torn/cut edges allowed as decorative SVG masks.
- Motifs: passport stamps, postmarks, luggage tags, ticket stubs, route lines with
  dashed strokes, compass roses, arched text, frames with captions.
- Motion: restrained reveals, marquee ticker, gentle hover lift/tilt of stamps; all
  non-essential motion respects `prefers-reduced-motion`.

## Layout

Editorial, asymmetric grid. Huge headline blocks, hairline rules, numbered sections
(`01 — Форматы`), margins generous on desktop, compact on mobile. Header: wordmark,
nav, language switcher, phone CTA. Footer: contacts, hours, legal data, social links,
credit to Digital Belarus. One `h1` per page; semantic landmarks; focus states; WCAG AA.
