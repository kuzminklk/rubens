# ADR 0007 — Original inline SVG illustration set

## Context

The Crave reference relies on playful flat illustrations; the CANTO reference relies on classical
painting and precise geometry. The project needs travel imagery but has no rights to the client's
social-media photos and should avoid generic stock icons. The site must stay fast and request-free
at runtime.

## Decision

Commission (in-house, Agent Team) an **original inline SVG illustration system** in
`src/components/brand/`: a travelling bear, deer, bird, suitcase covered in stickers, plane loop,
compass sun, postcard, mountains, sea, bus, camera, passport stamp, postmark, ticket, circle frame,
route line, arrow doodle and sparkles. Style: flat fills in pine/olive with ink outlines and
crimson/ochre accents, slightly wobbly, hand-drawn warmth. Components are server components,
`aria-hidden` by default, colour via CSS variables, no SVG ids (no collisions), scalable via CSS.

## Consequences

- Fully ownable imagery, tiny payload, crisp at every density, no network requests.
- Illustrations are decorative: every message they support is also present in text.
- The set can be extended by adding one component + one export; a future client-photo pass can
  replace decorative plates on destination cards without changing the layout system.
- No copyrighted Behance reference images are committed; only cited as inspiration in
  `docs/design/references.md`.
