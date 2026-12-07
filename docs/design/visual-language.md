# Rubens — visual language

Status: v1 · 2026-12-07 · owner: designer · approver: Lead.
Implementation contract for the «Rubens — the art of travel» identity.
Related: [brief.md](brief.md) (the agreed direction), [typography.md](typography.md),
[illustration.md](illustration.md), [ornament.md](ornament.md), [image-credits.md](image-credits.md),
[references.md](references.md), [ADR 0003](../decisions/0003-art-of-travel-design-system.md).

## 1. The idea in one paragraph

A travel agency in Volkovysk is presented as a **curator of journeys**: the framing of a
museum catalogue (CANTO) carrying the warmth of a printed travel journal (Crave). Three
verbs govern every screen:

1. **Frame** — hairline rules, gallery plates, circular frames, generous margins. Content
   is exhibited, not dumped.
2. **Annotate** — Caveat notes, `01 —` numbering, micro-labels, postmarks, tickets.
   A human hand has been here, and it is precise.
3. **Stamp** — crimson and ochre appear in small doses, like a rubber stamp on paper.

The painter's name is a creative frame for art, curation and craft. It is never used as an
art-history claim or as a false heritage argument.

## 2. Colour

The palette is closed. Do not add colours outside `src/styles/tokens.css`.

| Token                                   | Value                    | Role                                      |
| --------------------------------------- | ------------------------ | ----------------------------------------- |
| `--bg` (`--raw-parchment`)              | `#f2e9da`                | Main canvas, default surface              |
| `--bg-alt` (`--raw-paper-warm`)         | `#ede1cd`                | Alternating sections, panels, cards       |
| `--bg-deep` (`--raw-paper-deep`)        | `#e3d3b8`                | Recessed paper, table heads, quiet blocks |
| `--bg-ink` / `--fg` (`--raw-ink`)       | `#17130e`                | Ink plates, text                          |
| `--fg-soft` (`--raw-ink-soft`)          | `#3a3128`                | Secondary text                            |
| `--fg-muted` (`--raw-ink-muted`)        | `#5f5343`                | Micro-labels, captions, hints             |
| `--fg-inverse`                          | `#f2e9da`                | Text and icons on ink                     |
| `--line`                                | `rgb(23 19 14 / 14%)`    | Hairline rules and frame borders          |
| `--line-strong`                         | `rgb(23 19 14 / 34%)`    | Form borders, active outlines             |
| `--line-inverse`                        | `rgb(242 233 218 / 18%)` | Hairlines on ink plates                   |
| `--accent` (`--raw-crimson`)            | `#a63d2a`                | Primary accent: links, stamps, CTAs       |
| `--accent-hover` (`--raw-crimson-deep`) | `#7e2c1e`                | Hover/active crimson                      |
| `--accent-2` (`--raw-ochre`)            | `#d9a33b`                | Secondary accent: sun, seals, marks       |
| `--accent-2-text` (`--raw-ochre-deep`)  | `#7a4f05`                | Ochre **text only** (AA on all papers)    |
| `--accent-contrast`                     | `#f2e9da`                | Text on crimson                           |
| `--accent-2-contrast`                   | `#17130e`                | Text on ochre                             |
| `--illustration-ink`                    | `#17130e`                | Outline of every drawing                  |
| `--illustration-paper`                  | `#f2e9da`                | Paper/light fills inside drawings         |
| `--illustration-pine` / `-pine-soft`    | `#1f3b33` / `#345a4d`    | Bodies, trees, vehicles                   |
| `--illustration-olive`                  | `#5e6247`                | Secondary bodies, wings, rocks            |
| `--illustration-sand`                   | `#d8c3a0`                | Fur, walls, sand, sail                    |
| `--illustration-sky`                    | `#bfd3d9`                | The only cool note: camera glass, water   |
| `--illustration-crimson` / `-ochre`     | `#a63d2a` / `#d9a33b`    | Accent bodies and stamps inside drawings  |

### Colour rules

- **Two accents maximum per section.** A section uses at most one crimson and one ochre
  accent (plus illustration colours inside plates). Never three accent families at once.
- **Parchment and ink carry the layout.** Accents are spices, not backgrounds. Full-bleed
  crimson or ochre surfaces are forbidden; use ink plates (`.on-ink`) for contrast instead.
- **Text colours are token-bound.** Body text is `--fg`; secondary `--fg-soft`; micro-labels
  and captions `--fg-muted`. On ink, use `.on-ink`, which flips `--fg` to `--fg-inverse` and
  forces accent text to ochre.
- **Ochre never carries small text on paper.** `#d9a33b` on parchment is 1.9:1. Use
  `--accent-2-text` (`#7a4f05`) for ochre-toned text; `--accent-2` is for fills, borders,
  dots, seals and large marks only.
- **Crimson never carries text on ink.** `#a63d2a` on `#17130e` is 2.9:1. `.on-ink` replaces
  link/hover accents with `--accent-2` and the focus ring with `--focus-ring-ink`.
- **No gradients** except the paper vignette (`--paper-vignette`) and grain. No neon, no
  glassmorphism, no SaaS drop shadows. The only shadow is `--shadow-stamp` for floating
  stamps and `--shadow-plate` for gallery plates.

### Contrast (verified, WCAG 2.2 AA)

| Pair                                | Ratio         | Use                    |
| ----------------------------------- | ------------- | ---------------------- |
| `--fg` on `--bg`                    | 15.4:1        | Body, headlines        |
| `--fg-soft` on `--bg`               | 10.6:1        | Secondary body         |
| `--fg-muted` on `--bg` / `--bg-alt` | 6.2:1 / 5.8:1 | Captions, labels       |
| `--fg-muted` on `--bg-deep`         | 5.1:1         | Labels on deeper paper |
| `--accent` on `--bg` / `--bg-alt`   | 5.3:1 / 4.9:1 | Links, crimson labels  |
| `--accent-2-text` on `--bg`         | 5.9:1         | Ochre text on paper    |
| `--fg-inverse` on `--bg-ink`        | 15.4:1        | Ink plates             |
| `--accent-2` on `--bg-ink`          | 8.2:1         | Ochre labels on ink    |
| `--accent-contrast` on `--accent`   | 5.3:1         | Primary buttons        |

Focus rings: `--focus-ring` on paper, `--focus-ring-ink` inside `.on-ink`; both ≥3:1 against
their surface. Re-check with a contrast tool whenever a token value changes.

## 3. Surfaces and layers

| Layer               | Token / class                      | Notes                                                                                      |
| ------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------ |
| Canvas              | `--bg` on `body`                   | Parchment, always the base                                                                 |
| Alternating section | `--bg-alt`                         | Paper-warm bands, panels                                                                   |
| Ink plate           | `.on-ink`                          | Flips the semantic vars; used by CTA bands, ticker, "local" section, footer-adjacent bands |
| Deep paper          | `--bg-deep`                        | Recessed blocks, quiet tables                                                              |
| Paper grain         | `<Grain />` + `--grain-opacity`    | Fixed overlay, `z-index: var(--z-grain)`, pointer-events none, static                      |
| Vignette            | `--paper-vignette`                 | Hero/cover sections only, as a `background-image`                                          |
| Plate/frame         | `.frame`, `.panel`, `<ArtPlate />` | Keep drawings on paper, never directly on ink                                              |

`<Grain />` is mounted once in the locale layout. It is a 160×160 deterministic noise tile
(`public/brand/grain.png`, generated by `scripts/generate-brand-assets.py`) multiplied at
`--grain-opacity: 0.05`. Never animate it and never set it above `--z-overlay`.

## 4. Layout system

| Token                | Value                         | Meaning                                         |
| -------------------- | ----------------------------- | ----------------------------------------------- |
| `--container`        | `78rem` (1248 px)             | Default editorial column                        |
| `--container-narrow` | `52rem` (832 px)              | Long-form text, privacy, FAQ                    |
| `--gutter`           | `clamp(1.25rem, 4vw, 3.5rem)` | Page margins (20→56 px)                         |
| `--section-space`    | `clamp(3.5rem, 7vw, 7rem)`    | Vertical rhythm between sections                |
| `--header-h`         | `4.5rem`                      | Sticky header height                            |
| `--space-1…16`       | 4 px base scale               | All gaps/paddings                               |
| `--radius`           | `2px`                         | The only radius for rectangles; circles use 50% |

- Pages use `.container` (or `.container--narrow`) inside `.section` (`.section--tight` for
  compact bands). Do not invent new max widths; compose asymmetric grids with
  `grid-template-columns` inside the container.
- **Editorial asymmetry**: the standard split is `7fr / 5fr` (copy / collage) with a
  `1px` top rule; alternate mirrored splits between sections. Headline offsets use
  `margin-inline-start: clamp(0rem, 6.5vw, 8.5rem)` (see `Hero.module.css`).
- **Breakpoints** (mobile-first; components may use these or local clamps):
    - base: 360–479 px — single column, compact margins, collage ≤ 30rem;
    - `48rem` (768) — two-column cards, header navigation visible;
    - `60rem` (960) — main desktop split, hero collage at full size;
    - `75rem` (1200) and up — the 78rem container with generous gutters; test at 1440.
- **Density**: at 360 px nothing may overflow horizontally (except intentional marquee);
  stamps and floating collage pieces shrink or hide (e.g. postcard and sparkle hide below
  `26rem`). Everything sized with `clamp()` between mobile and desktop values.
- One `h1` per page, numbered sections (`01 — …`), max content measure 45–50 ch.

## 5. Shared primitives

All live in `src/styles/components.css` (+ layout helpers in `base.css`). Page CSS Modules
compose these; they must not be re-implemented locally.

| Class(es)                                                    | Purpose / variants                                   |
| ------------------------------------------------------------ | ---------------------------------------------------- |
| `.container`, `.container--narrow`                           | Centered editorial column                            |
| `.section`, `.section--tight`                                | Vertical rhythm                                      |
| `.on-ink`                                                    | Ink plate; flips semantic tokens                     |
| `.eyebrow`, `.eyebrow--plain`                                | Micro-label with a short rule before it              |
| `.display`, `.hero-title`                                    | Prata all-caps display presets                       |
| `.script`, `.annotation`                                     | Caveat note (plain / slightly rotated)               |
| `.mono-label`                                                | Tabular Unbounded micro read-out                     |
| `.rule`, `.rule--strong`, `.rule--accent`                    | 1 px rules; never shadows                            |
| `.btn` + `--primary` `--outline` `--ink` `--ghost` `--small` | Actions; `:disabled` and `[aria-disabled]` supported |
| `.tag` + `--accent` `--solid`                                | Category chips and meta labels                       |
| `.stamp` + `--solid` `--ochre` `--sm` `--lg`                 | Circular stamp text; rotates −8° by default          |
| `.panel`, `.frame`                                           | Paper panel / gallery plate with inner hairline      |
| `.field` + `.field-hint` `.field-error`                      | Form row, label, inputs, error/`aria-invalid` state  |
| `.link-arrow`                                                | Text link with arrow micro-interaction               |
| `.marquee` / `.marquee__track`                               | Ticker; pauses and stops under reduced motion        |
| `.sr-only`, `.skip-link`                                     | Accessibility helpers (never remove skip link)       |

Illustration/brand components are documented in [illustration.md](illustration.md); ornament
motifs in [ornament.md](ornament.md).

## 6. Section recipes

### Numbered editorial header

```tsx
<header className={styles.head}>
	<p className="eyebrow">01 — Форматы</p>
	<h2 className="display">{heading}</h2>
	<p className={styles.intro}>{intro}</p>
</header>
```

A `1px` rule separates the header from the body; numbers are real text (not CSS counters) so
they remain translatable. Odd sections may sit on `--bg-alt`.

### Hero

Cover composition: `.eyebrow` topline with `--fg-muted` meta read-outs, Prata `h1` in two
lines with the second offset, then a `7fr/5fr` split below a hairline: left = script note,
description (`--text-lead`), two buttons; right = the illustration collage. The collage is
`aria-hidden`; all its meaning is in the text. See `Hero.module.css` for exact relative
positions and the mobile order (collage below the lead).

### Destination / format card

Gallery plate pattern: `.panel` or `<ArtPlate>` (paper plate + hairline ring) holding one
illustration at 30–45% width, then a `.tag` row, Prata `h3`, Golos body, `.link-arrow`.
Cards are square-cornered; no shadows; one illustration per card.

### Ink CTA band

`.on-ink` + Prata caps title with the ochre accent span, muted body, ochre primary button
(`--accent-2` background with `--accent-2-contrast` text) and a hairline secondary link.
Use at the end of inner pages only; never two ink plates back to back.

### Footer

Paper-warm surface (`--bg-alt`), large `RubensMark size="lg"`, tagline in Prata, then link/
contact columns with `--fg-muted` column titles, a crimson status dot, hairline separators.
Legal data comes from `src/lib/site.ts` — never typed in the component.

## 7. Motion

| Token           | Value                          | Use                               |
| --------------- | ------------------------------ | --------------------------------- |
| `--dur-fast`    | `140ms`                        | Hover colour changes, link arrows |
| `--dur`         | `220ms`                        | Default transitions, buttons      |
| `--dur-slow`    | `560ms`                        | Reveals, collage entry            |
| `--ease`        | `cubic-bezier(.22,.61,.36,1)`  | Default ease                      |
| `--ease-out`    | `cubic-bezier(.16,1,.3,1)`     | Entrances, reveals                |
| `--ease-spring` | `cubic-bezier(.34,1.56,.64,1)` | Playful stamp/illustration tilt   |

- Allowed: opacity/transform reveals, a slow marquee (42 s), link-arrow nudges, a gentle
  stamp hover tilt, slow dashed-route marquee and sparkle twinkle on hero pieces.
- Forbidden: parallax, scroll-jacking, infinite attention-seeking loops near text, animated
  grain, motion that moves layout.
- Every animation must have a `prefers-reduced-motion: reduce` path. `base.css` globally
  clamps durations to `0.01ms`; component modules must also set `animation: none` where the
  loop would otherwise repeat, and tokens set `--dur*` to near-zero.
- Reveal patterns: elements start `opacity: 0; transform: translateY(12px)` and are revealed
  with `--dur-slow`/`--ease-out`; never hide content from assistive tech (`aria-hidden`
  must not be used to implement reveals).

## 8. Accessibility invariants

- Decorative illustration SVGs are `aria-hidden="true"` and `focusable="false"`; a drawing
  may only be exposed with a `title` prop when it carries information absent from the text.
- Every interactive element has a visible focus state; `.on-ink` uses `--focus-ring-ink`.
- Text contrast ≥4.5:1, large display ≥3:1, UI borders/focus ≥3:1 — see the contrast table.
- Colour never carries meaning alone: tags also have labels, status dots have text.
- 200% zoom and 320 px width must not cause horizontal scrolling of content.
- One `h1` per page; landmarks and the skip link are mandatory.

## 9. Do / don't

**Do**

- Start from parchment and ink; add crimson, then ochre, then stop.
- Use hairline rules and frames to group content; let white space do the work.
- Keep one illustration family per block and rotate stamps −14°…−4° at most.
- Use `RubensMark` for every brand appearance; never re-type the wordmark manually.
- Write copy in `messages/*`, keep `aria-hidden` on every decorative drawing.

**Don't**

- Don't fill buttons, tags or text with `--accent-2` on paper; use `--accent-2-text`.
- Don't use crimson text or a crimson focus ring on ink plates.
- Don't put ink-outlined illustrations directly on `--bg-ink`; place them on a paper plate.
- Don't add a third accent, a gradient, a rounded SaaS card or a generic shadow.
- Don't animate grain, marquee under reduced motion, or anything that shifts layout.

## 10. File map

```
src/styles/tokens.css          palette, type scale, spacing, motion, effects, z-index
src/styles/base.css            reset, typography base, layout helpers, .on-ink inversion
src/styles/components.css      shared primitives (.btn .tag .stamp .panel .frame .field …)
src/components/brand/**        RubensMark, Grain, 14 illustrations, 5 decoration components
public/brand/**                favicon.svg, icon.png, apple-icon.png, mark.svg, grain.png
public/og/{ru,be,en}.png       1200×630 social cards, generated by scripts/generate-og.py
scripts/generate-*.py          reproducible Pillow generators
docs/design/**                 this contract
```

Fonts are loaded by `next/font/google` in `src/app/[locale]/layout.tsx` and self-hosted in
the build — the tokens reference the generated `--font-prata`, `--font-unbounded`,
`--font-golos`, `--font-caveat` variables. See [typography.md](typography.md).
