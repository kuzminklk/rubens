# Rubens — illustration set

Status: v1 · 2026-12-07 · owner: designer · approver: Lead.
Implementation contract for the original SVG illustration system. Source lives in
`src/components/brand/` and is exported from `src/components/brand/index.ts`. Colours come from
the `--illustration-*` tokens; outlines are always ink. Related:
[visual-language.md](visual-language.md), [ornament.md](ornament.md),
[ADR 0007](../decisions/0007-original-svg-illustrations.md).

```tsx
import {CompassSun, Suitcase, RouteLine} from '@/components/brand';

<CompassSun className={styles.sun} />
<RouteLine animated className={styles.route} />
```

## 1. Principles

1. **Original, vector, offline.** Every drawing is hand-built inline SVG geometry with no
   external request, no bitmap, no font dependency and no third-party licence. All artwork in
   this set was made for the Rubens project.
2. **Gallery first, play second.** The drawings are flat, confident and slightly wobbly
   (Crave), but they always sit on a calm paper plate inside a hairline frame (CANTO). They
   never replace layout or carry information that is not in the text.
3. **Three colours per drawing.** Ink outline + two flat fills, plus at most one accent detail.
   The palette is closed: pine/olive/sand/sky bodies, crimson/ochre accents, parchment/ink
   paper and outlines.
4. **Decorative by default.** Every component renders `aria-hidden="true"` and
   `focusable="false"`. Pass `title` only when the drawing itself communicates something not
   already in text; it then becomes `role="img"` with that accessible name.
5. **No ids, no gradients, no filters.** No `<defs>`/`id` attributes anywhere: zero collision
   risk when several drawings render on one page, and safe duplication in RSC output.

## 2. Style specification

| Property          | Rule                                                                                                                                                                         |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Canvas            | `96×96` for objects, `120×84` postcard, `240×96` plane loop, `320×28` route line, `160×64` ticket, `96×72` passport stamp, `96×56` postmark, `120×60` arrow, `24×24` sparkle |
| Outline           | `stroke="var(--illustration-ink)"`, `strokeWidth` 2–2.6 on the 96 grid, `strokeLinejoin="round"`, `strokeLinecap="round"`                                                    |
| Fills             | `fill="var(--illustration-*)"` presentation attributes; never hardcode hex in components                                                                                     |
| Bodies            | Pine `#1f3b33` or olive `#5e6247`; secondary surfaces sand `#d8c3a0`; sky `#bfd3d9` only for cool glass/water; paper `#f2e9da` for light areas and stamps                    |
| Accents           | Crimson `#a63d2a` and ochre `#d9a33b` for straps, seals, beaks, flags, dots — never a whole large body                                                                       |
| Line personality  | Gently uneven curves, slightly asymmetric hands/ears, 2–3 px overshoots; never perfect vector grids                                                                          |
| SVG root          | `viewBox` + no fixed `width`/`height` attributes; `.svg { display:block; width:100%; height:auto; overflow:visible }` in its CSS Module                                      |
| Class/style hooks | Module classes for animation and layout only; colours stay in presentation attributes so tokens can re-skin                                                                  |
| Fonts inside SVG  | Only the brand micro-label in `PassportStamp` and `Ticket` (Unbounded via module class). No other text inside drawings                                                       |

**Scale safety:** every drawing must read at its smallest use (64 px) and stay crisp at its
largest (≈260 px hero / 960 px wide connectors). Test with the browser at 1× and 2× DPR.

## 3. Catalogue — illustrations (14)

Files: `src/components/brand/illustrations/<Name>.tsx` + `<Name>.module.css`.

| Component       | Motif                                                                    | Canvas | Recommended rendered size                                | Props / variants                 | Current / planned use                                         |
| --------------- | ------------------------------------------------------------------------ | ------ | -------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------- |
| `CompassSun`    | Ochre sun disc with a two-tone compass rose, dashed orbit and tick marks | 96×96  | Hero focal 180–260 px; cards 96–140 px                   | `animated` (slow orbit, twinkle) | Hero focal (right), destination fallback, format "individual" |
| `Suitcase`      | Crimson suitcase, ochre straps, four travel stickers, luggage tag        | 96×96  | Collage 45% of plate; cards 96–160 px                    | `animated` (hover tilt)          | Hero bottom-left; Poland/shopping cards                       |
| `PlaneLoop`     | Long dashed arc with a crimson jet and outline clouds                    | 240×96 | Width 320–960 px, height auto                            | `animated` (dash march)          | Hero upper arc; section connectors                            |
| `Postcard`      | Blank postcard with ochre stamp, crimson postmark, address lines         | 120×84 | 96–260 px                                                | —                                | Hero collage; Poland tour / postcard cards                    |
| `PassportStamp` | Double frame, dashed ring, jet and `VOLKOVYSK` label                     | 96×72  | 80–160 px                                                | `label` (decorative Latin label) | Hero floating near headline; contact/CTA accents              |
| `Bear`          | Pine bear with crimson scarf and folded ochre map                        | 96×96  | 64–200 px; can be cropped to peek from behind a postcard | `animated` (soft bob)            | Hero peeking behind postcard; playful empty states            |
| `Deer`          | Olive deer with ink antlers, paper tail                                  | 96×96  | 96–160 px                                                | —                                | Belovezha Forest card, nature excursions                      |
| `Bird`          | Pine swallow with olive wing, ochre beak, motion dashes                  | 96×96  | 96–160 px                                                | —                                | Augustów Canal card, "light trip" blocks                      |
| `Mountains`     | Olive/pine peaks, paper snow caps, ochre sun, summit pennant             | 96×96  | 96–160 px                                                | —                                | Georgia, health resort/sanatorium, nature                     |
| `Sea`           | Paper-sailed boat on pine waves, ochre sun                               | 96×96  | 96–160 px                                                | —                                | Turkey, beach, sea destinations                               |
| `Bus`           | Pine coach with paper windows, ochre luggage, crimson case               | 96×96  | 96–160 px                                                | —                                | Europe by bus, group tours                                    |
| `Camera`        | Pine camera, crimson strap, two freshly printed photos                   | 96×96  | 96–160 px                                                | —                                | Excursions, "memories" blocks                                 |
| `Castle`        | Sand Mirror/Nesvizh-style castle with crimson roofs and ochre flag       | 96×96  | 96–160 px                                                | —                                | Mir/Nesvizh excursion, Belarus by car                         |
| `Pyramid`       | Two pyramids, ochre sunlit face and palm                                 | 96×96  | 96–160 px                                                | —                                | Egypt / Cairo excursion                                       |

Destination card convention (`ArtPlate`, `src/components/ui/ArtPlate.tsx`): paper plate +
hairline ring + drawing at 30–45% of the card. Mapping used by the home page:
Turkey → `Sea`, Egypt → `Pyramid`, Poland → `Suitcase`, Georgia → `Mountains`, Europe by bus →
`Bus`, Belarus → `Castle`; formats: beach → `Sea`, bus → `Bus`, excursion → `Camera`,
shopping → `Suitcase`, sanatorium → `Mountains`, individual → `CompassSun`. These are defaults,
not a commitment — any drawing may stand in for a destination as long as the family stays
coherent.

## 4. Catalogue — decoration (5 components + grain)

Files: `src/components/brand/decor/<Name>.tsx` + `<Name>.module.css`.

| Component     | Motif                                                                                              | Canvas | Sizes                                                               | Props / notes                                                                       |
| ------------- | -------------------------------------------------------------------------------------------------- | ------ | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `Postmark`    | Three cancellation waves + double-ring stamp                                                       | 96×56  | 80–160 px                                                           | Rotates −5° by default; single crimson ink                                          |
| `Ticket`      | Ticket stub with perforated tear line, dotted route, brand text, barcode, mini stamp               | 160×64 | 160–320 px                                                          | `code` decorative stub number; brand name is the only copy                          |
| `CircleFrame` | CANTO circular hairline frame with dashed inner ring and optional compass ticks (HTML/CSS, no SVG) | —      | `sm` clamp(4.5,10vw,5.5 rem), `md` (7,14vw,9.5), `lg` (9.5,20vw,14) | `size`, `ticked`, children. Use for round links, numbers, "смотреть" actions        |
| `ArrowDoodle` | Wobbly hand-drawn arrow with crimson start dot and ochre sparkle                                   | 120×60 | 80–160 px                                                           | Place next to an `.annotation`; rotate with consumer class                          |
| `Sparkle`     | Four-point star + companion dot                                                                    | 24×24  | 12–40 px                                                            | `tone: 'crimson' \| 'ochre' \| 'ink'`, `animated` twinkle; max 2–3 per screen       |
| `Grain`       | Full-viewport paper-grain veil (not an SVG component)                                              | —      | fixed overlay                                                       | Mount once in the layout; static, `pointer-events: none`, `z-index: var(--z-grain)` |

Plus `<RubensMark />` — the seal monogram + Unbounded wordmark lockup (see
[typography.md](typography.md#4-unbounded--the-chunky-brand-voice)), and the generated raster
assets in `public/brand/`.

## 5. Hero collage composition

Implemented in `src/components/sections/home/Hero.module.css`; the collage is
`aspect-ratio: 1 / 0.92` and every child is absolutely positioned. Keep these proportions when
re-composing:

| Piece           | Position             | Size                   | Tilt                |
| --------------- | -------------------- | ---------------------- | ------------------- |
| `CompassSun`    | top −4%, right 0     | 58% of plate           | —                   |
| `PlaneLoop`     | top 22%, left 0      | 94% of plate           | —                   |
| `Suitcase`      | bottom 5%, left 1%   | 45% of plate           | −2°                 |
| `Postcard`      | bottom 17%, right 3% | 33% of plate           | 6°                  |
| `PassportStamp` | bottom 0, left 37%   | 17% of plate           | −14°                |
| `Bear`          | bottom 1%, right 15% | 20% of plate           | —                   |
| `Sparkle`       | top 20%, right 4%    | 7% of plate            | —                   |
| `.stamp` text   | top 40%, left 2%     | clamp(4.5,8vw,5.5 rem) | −8° (from `.stamp`) |

Mobile: the collage moves below the copy, `width: min(100%, 30rem)`, and hides `Postcard` and
`Sparkle` below `26rem` (360 px). The composition must stay legible as a whole at 360 px: the
sun, suitcase and bear are the must-keep elements.

## 6. Animation

Only four drawings have motion, and only through `animated`:

- `CompassSun` — dashed orbit rotates 360° over 140 s, sparkles twinkle over 7 s.
- `PlaneLoop` — dashed route marches 24 s linear loop.
- `Suitcase` — hover tilt −2°/translateY(−2 px) with `--ease-spring`.
- `Bear` — 5.5 s breathing bob.
- `RouteLine` — dotted trail marches over 32 s.
- `Sparkle` — 6 s twinkle/scale.

Every module sets `@media (prefers-reduced-motion: reduce) { animation: none; }` and removes
hover transforms. Do not animate more than two pieces in one viewport. No SVG SMIL, no
JavaScript animation, no parallax.

## 7. Placement and surfaces

- Drawings are designed for **paper surfaces**: `--bg`, `--bg-alt`, `--bg-deep`, `.panel`,
  `.frame`, `ArtPlate`. On ink plates (`.on-ink`) they would lose their ink outline — place them
  on a parchment plate first.
- Keep a clear margin around the outline (min 6% of the drawing width) so the ink line never
  touches a hairline frame.
- One drawing per card; two at most in a collage cluster. Do not repeat the same drawing twice
  in one viewport.
- Never place a drawing behind text without a paper plate and sufficient contrast.

## 8. Accessibility

- Decorative by default: `aria-hidden="true"`, `focusable="false"`, no `role`.
- `title` turns a drawing into an accessible image; use it only if the surrounding text does not
  already convey the meaning (rare — captions usually do).
- Illustrations must never be the only carrier of a fact, state or link target.
- Text inside `PassportStamp`/`Ticket` is a decorative brand label, duplicated by real content
  where it matters (never the only label of a control).
- Motion follows `prefers-reduced-motion`; no flashing.

## 9. Adding a new illustration

1. Create `src/components/brand/illustrations/<Name>.tsx` + `<Name>.module.css` following
   `Bear.tsx` (shared `IllustrationProps` from `../types`, `mergeClassNames`, default +
   named export, `aria-hidden` default).
2. Use only `--illustration-*` tokens, no ids/defs/gradients, `overflow: visible`.
3. Preview it in a browser at 64/96/160/260 px on parchment and on `--bg-alt`; check it next
   to a sibling drawing for line weight and palette consistency.
4. Export it from `src/components/brand/index.ts` and add it to this table.
5. If it is used inside a section, size it with a module class (`width` + `height:auto`), never
   with fixed pixel attributes on the SVG.
6. Keep the set at 14–16 drawings; a new one must earn its place by a distinct destination or
   format meaning.

## 10. Do / don't

**Do**

- Draw with ink outlines and two flat fills; add one accent detail.
- Keep the wobble subtle and consistent (same line-caps, similar curvature).
- Let the paper and the frame do the gallery work around the drawing.
- Test the whole family as a sheet before shipping a new member.

**Don't**

- Don't add gradients, textures inside drawings, shadows, 3D, or more than three colours.
- Don't put photographs, faces or copyrighted reference imagery into the SVG set.
- Don't use a drawing as a button without a real accessible label and visible focus state.
- Don't scale drawings non-uniformly (`preserveAspectRatio="none"`); every drawing keeps its
  aspect ratio and is sized by width with `height: auto`.
- Don't commit the Behance research images — they are reference only
  ([references.md](references.md)).
