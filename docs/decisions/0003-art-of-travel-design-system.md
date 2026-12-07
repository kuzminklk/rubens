# ADR 0003 — Art of Travel design system with CSS Modules

## Context

The agency is small and local, but the website must feel like a curated travel atelier rather than
a standard tour-booking portal. The client references two Behance projects: the **CANTO** art
portfolio site (high-contrast editorial display serif, hairline geometry, gallery calm) and the
**Crave** all-day café branding (chunky display lettering, playful wildlife illustrations, handled
warmth). The team wants full control, no dependency churn and a look that is not reproducible with
a UI kit.

## Decision

Build a bespoke design system with **hand-written CSS Modules and CSS custom properties**:

- palette: parchment/ink base, crimson + ochre accents, pine/olive illustration colours;
- type: Prata (display), Unbounded (brand/UI), Golos Text (body), Caveat (script);
- motifs: passport stamps, postmarks, ticket stubs, dashed route lines, circular frames;
- original inline SVG illustrations, no stock icon set.

No Tailwind, no component library, no CSS-in-JS runtime. Tokens live in `src/styles/tokens.css`;
shared primitives in `src/styles/components.css`; section styles in co-located modules.

## Consequences

- The identity is unique, lightweight and fully ownable.
- The team must maintain discipline: tokens instead of magic values, one CSS Module per component.
- Changes to the visual language require design docs and an ADR update.
- Onboarding a new developer is cheap because the CSS is plain and colocated.
