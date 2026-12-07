# Rubens — typography (v2, The Classical Gallery)

Status: v2 · 2026-12-07 · owner: designer · approver: Lead.
Implementation contract for type in the classical museum-catalogue identity. Tokens live in
`src/styles/tokens.css`; shared classes in `src/styles/components.css`; fonts are loaded by
`next/font/google` in `src/app/[locale]/layout.tsx` and self-hosted in the build.
Related: [visual-language.md](visual-language.md), [gallery-plates.md](gallery-plates.md),
[ADR 0006](../decisions/0006-next-font-google-typography.md),
punctuation policy in [translation notes](../content/translation-notes.md#8-typography-and-punctuation).

## 1. Three voices, three jobs

| Family                 | Job                                                                        | Loaded                  | Token            | Fallback                               |
| ---------------------- | -------------------------------------------------------------------------- | ----------------------- | ---------------- | -------------------------------------- |
| **Prata**              | Display serif: headlines, wordmark, plate titles, catalogue numbers        | 400                     | `--font-display` | `'Prata', 'Times New Roman', serif`    |
| **Cormorant Garamond** | Classical accent serif: one-word accents, quotes, captions, large numerals | 400/500 normal + italic | `--font-accent`  | `'Cormorant Garamond', Georgia, serif` |
| **Golos Text**         | Body, interface, small-caps labels                                         | 400/500/600             | `--font-body`    | `'Golos Text', 'Arial', sans-serif`    |

All three are loaded with `subsets: ['cyrillic', 'latin']` and `display: 'swap'`; the generated
variables (`--font-prata`, `--font-cormorant`, `--font-golos`) are placed on `<html>` by the
locale layout and wrapped by the tokens above. Components use the tokens, never family names.

**Removed with v2:** Unbounded and Caveat are no longer loaded. There are no handwritten
annotations, no chunky display sans. `--font-brand` and `--font-script` are temporary transition
aliases (display/accent stacks) and are deleted once no page references them.

Rules:

- **Prata is the only display voice.** All headlines are Prata 400, uppercase, tight leading.
- **Cormorant italic is an accent, not a body font.** One-word accents, quotes, plate captions,
  catalogue numerals, italic lines in black rooms. Never paragraphs, buttons or labels.
- **No italic Prata / no synthetic italic.** Cormorant italic is a real loaded face.
- **No fifth family, no icon font.** UI glyphs are inline SVG.

## 2. Type scale (only these sizes)

| Token            | Size (mobile → desktop) | Line height              | Use                                    |
| ---------------- | ----------------------- | ------------------------ | -------------------------------------- |
| `--text-hero`    | `2.75rem → 8.5rem`      | `--leading-display` .92  | One `h1` per page; hero plate headline |
| `--text-display` | `2.25rem → 4.75rem`     | `--leading-display` .92  | Section/black-room titles, `.display`  |
| `--text-h2`      | `1.9rem → 3.25rem`      | `--leading-heading` 1.04 | `.section-heading__title`, h2          |
| `--text-h3`      | `1.4rem → 1.875rem`     | `--leading-heading` 1.04 | Plate/card titles, h3                  |
| `--text-h4`      | `1.125rem → 1.375rem`   | `--leading-heading` 1.04 | Small headings, meta groups            |
| `--text-lead`    | `1.125rem → 1.3125rem`  | `--leading-body` 1.7     | Intro paragraphs                       |
| `--text-body`    | `1rem → 1.0625rem`      | `--leading-body` 1.7     | Default body (`body`)                  |
| `--text-caption` | `1.0625rem → 1.25rem`   | `--leading-caption` 1.45 | Cormorant plate captions / credits     |
| `--text-small`   | `0.875rem`              | 1.5                      | Notes, legal, form hints               |
| `--text-micro`   | `0.75rem`               | 1.3                      | Small-caps labels, buttons, tags       |
| `--text-nano`    | `0.6875rem`             | 1.4                      | Catalogue meta, plate numbers, codes   |

Tracking: `--tracking-label` `0.18em` for small-caps labels/buttons,
`--tracking-wide` `0.24em` for micro-lines/read-outs, `--tracking-display` `-0.01em` for large
Prata headings. Never track lowercase body copy.

## 3. Prata — display

- Uppercase headlines; sentence case only for the short footer tagline and quotes.
- `--leading-display: .92` for hero/display, `--leading-heading: 1.04` for multi-line h2/h3.
- `text-wrap: balance` on `h1–h4` and `.display` / `.section-heading__title`.
- **Hero safety:** the Russian word «ПУТЕШЕСТВОВАТЬ» is 10.694 em wide in Prata. A full-width
  hero headline at 360 px will overflow if set at the 2.75 rem minimum — use the classical
  two-line device (line 2 at `0.8em`) or cap with `min(var(--text-hero), 7.6vw)`; verify the
  longest word in ru/be/en at 360/768/1440 before shipping.
- Punctuation: typographic quotes «…» / “…” and spaced em dash — see
  [translation notes §8](../content/translation-notes.md#8-typography-and-punctuation).

## 4. Cormorant Garamond — accent and caption

- **Accents:** `.accent-italic` — one or two words in italic, gallery red on ivory, **gilt in
  black rooms** (red is 2.2:1 on ink and must never carry text there). Typical use: the second
  half of a black-room headline, a one-word emphasis inside a Prata title.
- **Quotes:** `.quote` / `blockquote` — italic Cormorant, light weight, generous measure.
- **Captions:** `.plate__caption-title` / `.caption` — italic Cormorant at `--text-caption`,
  normal case, colour `--fg` (caption) / `--fg-muted` (secondary). The text is the museum label
  `Artist, Title, year` from `art.caption`.
- **Numerals:** `.numeral` — italic Cormorant for section numbers and catalogue plates;
  `--sm` for inline numbers, `--muted` for quiet contexts. Old-style figures are enabled where
  the layout supports them.
- Cormorant runs small: its 17–20 px captions read like 15–17 px Golos; do not go below
  `--text-caption`.

## 5. Golos Text — body and labels

- Default `body` at `--text-body`, `400`, `--leading-body: 1.7`; secondary `--fg-soft`.
- **Measure:** 45–50 characters (`max-width: 46–50ch`, `.container--narrow` for long pages);
  `p { text-wrap: pretty; }`.
- **Small-caps labels:** `.label` — Golos 500, `--text-micro`, `--tracking-label`, uppercase,
  `--fg-muted`. Variants `--accent` (gallery red) and `--gilt` (gilt-deep). `--rule` adds a
  1.75 rem hairline before the label.
- Buttons: `.btn` base uses Golos 500, `--text-micro`, `--tracking-label`, uppercase. No bold
  display sans.
- Numerals in meta rows (dates, phones, codes) use tabular figures where aligned columns occur.
- Phone numbers and e-mail addresses stay in Golos body for legibility/copying.

## 6. Cyrillic, Belarusian and locale rules

- All three families ship Cyrillic (`U+0400–045F`), including Belarusian **ў**, **і**, **ё**, and
  Latin. No extra subsets are loaded.
- Belarusian typographic apostrophe `’` (U+2019): `сям’і`, `з’ездзіць`; never `'`.
- Russian/Belarusian: «ёлочки», spaced em dash, lowercase months, 24-hour clock, `пн–пт`.
  English: “curly double quotes”, en-dash ranges. Full table in
  [translation notes §8](../content/translation-notes.md#8-typography-and-punctuation).
- CSS `text-transform: uppercase` only on labels, buttons, tags and display headings — never on
  translations themselves. Test every headline in all three locales at 360 px.
- No letter-spacing on lowercase Cyrillic prose.

## 7. Assets and regeneration

| Asset           | Source                           | Notes                                                                                                                           |
| --------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Webfonts        | `next/font/google` at build time | Prata, Cormorant Garamond, Golos Text — self-hosted, no runtime CDN                                                             |
| OG type         | `scripts/generate-og.py`         | Prata wordmark/tagline, Cormorant italic caption, Golos labels; fonts cached in `.cache/og-fonts` (gitignored) or `OG_FONT_DIR` |
| Wordmark/emblem | `<RubensMark>` / `<Emblem>`      | Wordmark is HTML text in the live Prata webfont; the Portal emblem is inline vector geometry, font-independent                  |

```bash
python3 scripts/generate-og.py             # regenerate OG cards (downloads OFL fonts once)
python3 scripts/generate-logo-svgs.py      # logo/icon SVGs + favicon/mark + icon path data
python3 scripts/generate-brand-assets.py   # icon.png / apple-icon.png / grain
```

Do not commit `.cache/og-fonts`, `.next` or screenshots. Licence notices:
[image-credits.md §3](image-credits.md#3-fonts-self-hosted-via-nextfontgoogle-sil-ofl-11).

## 8. Do / don't

**Do**

- One Prata display voice, one Cormorant accent voice, one Golos body/label voice.
- Use the size tokens; test mobile and desktop from the same token.
- Keep labels upper-case and tracked; keep body sentence-case and untracked.
- Put plate captions in Cormorant italic with the museum-label data from `art.ts`.

**Don't**

- Don't use Unbounded, Caveat, handwritten fonts or a fake italic.
- Don't set Cormorant paragraphs, buttons or labels; don't use Prata for body text.
- Don't put gallery-red text on ink; don't use gilt for reading text.
- Don't hand-write headlines in components (except the brand name/decorative Latin labels).
- Don't use straight quotes, hyphens as dashes or ASCII ellipses.
