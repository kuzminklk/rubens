# Rubens — typography

Status: v1 · 2026-12-07 · owner: designer · approver: Lead.
Implementation contract for type in the «art of travel» identity. Tokens live in
`src/styles/tokens.css`; shared classes in `src/styles/components.css`; fonts are loaded by
`next/font/google` in `src/app/[locale]/layout.tsx` and self-hosted in the build.
Related: [visual-language.md](visual-language.md), [ADR 0006](../decisions/0006-next-font-google-typography.md),
punctuation policy in [translation notes](../content/translation-notes.md#8-typography-and-punctuation).

## 1. Four voices, four jobs

The identity uses exactly four typefaces. Each one has one job; do not mix jobs.

| Family         | Job                                 | Loaded             | Token            | Fallback                            |
| -------------- | ----------------------------------- | ------------------ | ---------------- | ----------------------------------- |
| **Prata**      | Display serif: headlines, quotes    | `400`              | `--font-display` | `'Prata', 'Times New Roman', serif` |
| **Unbounded**  | Brand/UI: wordmark, buttons, labels | variable `100–900` | `--font-brand`   | `'Unbounded', 'Arial', sans-serif`  |
| **Golos Text** | Body and interface copy, numbers    | `400 500 600 700`  | `--font-body`    | `'Golos Text', 'Arial', sans-serif` |
| **Caveat**     | Handwritten annotations only        | variable `400–700` | `--font-script`  | `'Caveat', cursive`                 |

All four are loaded with `subsets: ['cyrillic', 'latin']` and `display: 'swap'`; the generated
CSS variables (`--font-prata`, `--font-unbounded`, `--font-golos`, `--font-caveat`) are placed
on `<html>` by the locale layout. The tokens above already wrap them, so components use
`var(--font-display)` / `var(--font-brand)` / `var(--font-body)` / `var(--font-script)` and
never a family name.

Rules:

- **No italic anywhere.** No italic file is loaded; synthetic italic is forbidden. Emphasis is
  carried by Prata size, crimson colour, or a Caveat note — not by slanting Golos.
- **No fifth font, no icon font.** Icons are inline SVG (`src/components/ui/*Icon.tsx`) or brand
  illustrations.
- **No CDN.** `next/font/google` downloads at build time and self-hosts; there is no runtime
  request to Google. Regenerating the OG images downloads the same families (OFL) into
  `.cache/og-fonts` — see [§8](#8-assets-and-regeneration).

## 2. Type scale (only these sizes)

Sizes are fluid `clamp()` tokens. Page CSS modules may set `font-size` only from these tokens
(or `min()` of a token and a viewport value, e.g. `font-size: min(var(--text-hero), 9vw)`).

| Token            | Size (mobile → desktop) | Line height              | Use                                     |
| ---------------- | ----------------------- | ------------------------ | --------------------------------------- |
| `--text-hero`    | `2.9rem → 8.25rem`      | `--leading-display` .94  | One `h1` per page, Prata caps           |
| `--text-display` | `2.4rem → 5.5rem`       | `--leading-display` .94  | Section titles, CTA bands, `.display`   |
| `--text-h2`      | `2rem → 3.75rem`        | `--leading-heading` 1.06 | Sub-section `h2`                        |
| `--text-h3`      | `1.35rem → 1.9rem`      | `--leading-heading` 1.06 | Card titles, FAQ questions              |
| `--text-h4`      | `1.05rem → 1.25rem`     | `--leading-heading` 1.06 | Small headings, form groups             |
| `--text-lead`    | `1.125rem → 1.375rem`   | `--leading-body` 1.62    | Intro paragraphs under a headline       |
| `--text-body`    | `1rem → 1.125rem`       | `--leading-body` 1.62    | Default body copy (`body`)              |
| `--text-small`   | `0.9375rem` (15 px)     | 1.5–1.6                  | Captions, notes, legal text, form hints |
| `--text-micro`   | `0.75rem` (12 px)       | 1.2–1.4                  | Eyebrows, tags, labels, buttons         |
| `--text-nano`    | `0.6875rem` (11 px)     | 1.2–1.4                  | Mono read-outs, scroll cue, stamps      |

Tracking tokens: `--tracking-label: 0.14em` (section eyebrows, form labels),
`--tracking-micro: 0.18em` (ticker, mono read-outs, stamp micro-lines). Tracking applies to
**uppercase micro/small text only**; large display headlines use negative tracking
(`.display` −0.015em, `.hero-title` −0.02em) and Cyrillic lowercase body copy never gets
positive tracking.

## 3. Prata — the gallery voice

- **Case:** all caps for headlines. Sentence case is allowed only for short quotes and the
  footer tagline.
- **Size:** display headlines are large (`--text-hero` / `--text-display`); h2/h3 use the
  heading tokens. Never use Prata below 1.05 rem.
- **Leading:** `--leading-display: 0.94` for hero/display; `--leading-heading: 1.06` for
  multi-line h2/h3. Do not add line-height outside those tokens.
- **Tracking:** no positive letter-spacing; `-0.015em`…`-0.025em` on very large sizes only.
- **Balance:** `text-wrap: balance` is set on `h1–h4`; write line breaks manually only when the
  design requires two deliberate lines (hero, CTA band).
- **Punctuation:** typographic quotes «…» / “…” and a spaced em dash — never straight quotes or
  hyphens-as-dashes. See the punctuation table in
  [translation notes](../content/translation-notes.md#8-typography-and-punctuation).
- Headlines are content, not decoration: they live in `messages/*.json`; the only fixed
  display strings allowed in code are the brand name and decorative Latin labels.

Classes: `.hero-title` (hero `h1`), `.display` (section/CTA titles). Base `h1–h4` already set
Prata 400 + `--leading-heading`; add the size token in the section module.

## 4. Unbounded — the chunky brand voice

- **Case:** always uppercase, always tracked (`--tracking-label` for labels, `.18em` for
  read-outs). Never use it for paragraphs.
- **Wordmark / lockup:** `<RubensMark />` renders the wordmark and the seal. Sizes:
  `sm` seal 1.75 rem + word 0.95 rem (micro-line hidden), `md` 2.5 rem + 1.35 rem,
  `lg` 3.75 rem + 2.15 rem. The micro-line `VOLKOVYSK · SINCE 2012` is 36% of the wordmark
  size at `--tracking-micro`, opacity 0.62. Never re-type the wordmark in a section; always
  import `RubensMark`.
- **Buttons:** `.btn` — 0.8125 rem / 500 / 0.08em; `.btn--small` 0.6875 rem.
- **Labels:** `.eyebrow` (0.75 rem / 500 / 0.14em / `--fg-muted`), `.mono-label`
  (0.6875 rem / 0.18em / tabular numerals), `.tag` (0.625 rem / 0.12em).
- **Numerals:** big section numbers (`01`, `02`) use Unbounded; give the elements
  `font-variant-numeric: tabular-nums` when numbers appear in columns.
- **Weights:** 500 for labels, 600 for the wordmark and ticket/stamp text, 700 for buttons and
  the OG wordmark. Light weights (100–300) are not used in the system.

## 5. Golos Text — the warm, legible body

- Default `body` font at `--text-body`, `400`, `--leading-body: 1.62`.
- Secondary text (`--fg-soft`), captions (`--text-small`), form hints (`--field-hint`) stay in
  Golos; UI never switches to Prata or Unbounded for body copy.
- **Measure:** 45–50 characters, max ~46–50 ch (`max-width: 46ch` on intros, or
  `.container--narrow`). `p { text-wrap: pretty; }`.
- **Weights:** 500 for inline lead-ins and table headers, 600 for form labels, 700 only for
  short emphasis. Never use faux-bold beyond loaded weights.
- Phone numbers and e-mail addresses render in Golos body, not Unbounded (they must be easy to
  read and copy): e.g. footer `.secondaryNumber` resets to `--font-body`.

## 6. Caveat — the human hand

- **Job:** annotations, notes, arrows and loose captions. Maximum **two Caveat moments per
  page**; never body copy, never a button, never a heading.
- `.script` — plain note: `clamp(1.5rem, 3vw, 2.25rem)`, weight 500, `--leading-script` 1.05,
  colour `--accent`. `.annotation` — the same voice with a `-2deg` tilt.
- Keep notes short (3–8 words), often with a hand-drawn `ArrowDoodle` nearby. On parchment the
  crimson script is 5.3:1 (AA); on ink plates use `--accent-2` (8.2:1) instead.
- Rotation: `-2deg` for `.annotation`, up to `-4deg` for a standalone note in a module. Never
  rotate a note by more than 5°.

## 7. Cyrillic, Belarusian and language-specific rules

- All four families ship Cyrillic (`U+0400–045F`) — including Belarusian **ў**, **і**, **ё** —
  and Latin. Do not load extra subsets.
- Belarusian uses the typographic apostrophe `’` (U+2019): `сям’і`, `з’ездзіць`. Never a
  straight `'`.
- Russian/Belarusian: «ёлочки», spaced em dash, lowercase months, 24-hour clock, `пн–пт`
  (`Mon–Fri` in English). English: “curly double quotes”, en dash ranges (`7–14 nights`).
  Full table in [translation notes §8](../content/translation-notes.md#8-typography-and-punctuation).
- Do not uppercase-translate copy to fake the brand look; the source strings decide case. The
  only allowed transformation is CSS `text-transform: uppercase` on user-facing labels and
  headings where the design calls for it (labels, `.display`, `.hero-title`).
- Avoid `letter-spacing` on long Cyrillic lowercase runs; it degrades the word shapes.
- Long Russian/Belarusian words must fit: test every display headline in `be` and `en` at 360 px
  before signing off a section. German-style hyphenation is not used; break lines by hand only
  where the design allows.

## 8. Assets and regeneration

| Asset              | Source                                                     | Notes                                                         |
| ------------------ | ---------------------------------------------------------- | ------------------------------------------------------------- |
| Webfonts           | `next/font/google` at build time                           | Self-hosted, no runtime CDN                                   |
| OG type            | `scripts/generate-og.py` (Prata, Unbounded, Golos, Caveat) | Cached in `.cache/og-fonts`; `OG_FONT_DIR` for offline builds |
| Brand SVG wordmark | `<RubensMark>` uses the live webfonts                      | Favicon/OG use vector monogram, not type                      |
| Font licences      | SIL Open Font License 1.1                                  | See [image-credits.md](image-credits.md)                      |

Regenerate the social cards after a copy or type change:

```bash
python3 scripts/generate-og.py        # writes public/og/{ru,be,en}.png
python3 scripts/generate-brand-assets.py
```

Do not commit `.cache/og-fonts`, `.next` or local screenshots. The committed PNGs are the
deliverable; the scripts reproduce them byte-for-byte on the same Pillow version.

## 9. Do / don't

**Do**

- Use Prata for every editorial headline, Unbounded for every brand/UI label, Golos for
  everything a visitor reads in a sentence, Caveat for at most two annotations per page.
- Use the size tokens; take the mobile size and the desktop size from the same token.
- Test all three locales side by side: Belarusian lines are often longer than Russian.
- Keep the punctuation typographic — quotes, apostrophes, dashes, ranges.

**Don't**

- Don't use Prata in buttons, tags or body copy; don't use Unbounded for sentences.
- Don't introduce italics, faux bold, letter-spaced lowercase Cyrillic, or a fifth family.
- Don't write headlines by hand in a component (except the brand name/decorative Latin labels).
- Don't use straight quotes, hyphens instead of dashes or ASCII ellipsis.
- Don't set type with fixed `px` values outside the tokens.
