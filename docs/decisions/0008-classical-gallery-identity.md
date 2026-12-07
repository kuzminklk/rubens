# ADR 0008 — Classical gallery identity (CANTO-only redesign)

## Context

The first release mixed two references: CANTO's museum-catalogue editorial typography and
Crave's playful café branding (chunky display sans, handwritten annotations, cartoon travel
illustrations, stamps, stickers, marquee). The mix was distinctive but visually high-level:
two competing voices — severe gallery type next to playful doodles — and the playful layer
carried no information. The client asked to commit to **one** source and rebuild the site
around the classical CANTO direction.

## Decision

Rebuild the visual system as a single **classical museum catalogue**:

- Ivory/ink gallery palette with one restrained gallery red and rare gilt; no warm
  parchment-brown wash, no ochre colour blocks.
- Typography: **Prata** display serif (headlines, wordmark), **Cormorant Garamond** italic
  as the second serif (accents, captions), **Golos Text** for body and interface. Remove
  Unbounded and Caveat from the product.
- Imagery: **public-domain classical art only** — Rubens landscapes and self-portrait,
  Aivazovsky, Bellotto, David Roberts, Napoleon Orda, Shishkin — sourced from Wikimedia
  Commons, stored locally as responsive JPEG renditions with recorded licence and credit.
  The cartoon illustration set, stamps, tickets, postmarks and doodles are removed.
- Composition: full-bleed painting plates and hairline-framed plates with catalogue
  captions; black rooms alternating with ivory walls; circular outline buttons; roman
  numerals; very generous negative space. No marquee, no playful tilt, no script notes.
- Copy, routes, metadata, contact facts and the no-backend privacy model are unchanged.

## Consequences

- One coherent voice; the site reads as a small gallery of journeys rather than a
  booking portal, matching the agency's name and its personal, curated positioning.
- The playful layer disappears: no cartoon assets, smaller CSS/asset surface, no
  hand-written annotations to keep consistent across three languages.
- New dependency on public-domain art provenance: every image must keep its author,
  title, year, source URL and licence in `docs/design/image-credits.md`, generated with
  `scripts/fetch-art.py`. No hotlinking, no Behance/copyrighted mirror assets.
- OG cards, favicon and brand seal are regenerated in the classical identity; the v1
  illustrations are archived from the public surface.
- Motion budget shrinks further: slow fades and hairline draws only.
