# Rubens — design references

Status: v1 · 2026-12-07 · owner: designer · approver: Lead.
Reading list and provenance for the «Rubens — the art of travel» direction: what was studied,
what was borrowed as a principle, and what was deliberately not used. Related:
[brief.md](brief.md) (the Lead-approved contract), [visual-language.md](visual-language.md),
[image-credits.md](image-credits.md), [ADR 0003](../decisions/0003-art-of-travel-design-system.md),
[ADR 0007](../decisions/0007-original-svg-illustrations.md).

## 1. Direction references (research only, not committed)

| #   | Source                                                                                                                                                   | What we studied                                                                                                                                                          | What we took                                                                                                                                                                |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | **CANTO — Art Portfolio & E-commerce Website**, BYSHIVA STUDIO, 2026. <https://www.behance.net/gallery/258242081/CANTO-Art-Portfolio-E-commerce-Website> | Giant high-contrast serif wordmark over classical art; black gallery surfaces; hairline circles; tiny uppercase micro-labels; huge negative space; museum-catalogue calm | Prata all-caps display scale and tight leading; hairline rules and `CircleFrame`; `.on-ink` gallery plates; Unbounded micro-labels; section numbering                       |
| R2  | **Crave — All Day Cafe Branding**, 2026. <https://www.behance.net/gallery/247528537/Crave-All-Day-Cafe-Branding>                                         | Chunky display lettering, arched text, handwritten script, warm duotone photography, playful flat outdoor/wildlife illustration, badges and stickers                     | Unbounded wordmark energy; Caveat annotations; crimson/ochre sticker language; the travel-wildlife illustration set (bear, deer, bird); friendly tone of stamps and tickets |

Research copies used locally during direction work (outside the repository, never committed):

- `/tmp/refs/ref-00.png` … `ref-09.png` — Behance screenshots for CANTO.
- `/tmp/crave_module.png`, `/tmp/canto.png` — additional crops.

No artwork, photograph, layout or trademark from either reference is used. The site is an
original interpretation of principles; see [image-credits.md](image-credits.md#5-reference-imagery--research-only-never-committed).

## 2. What was borrowed, precisely

| Reference quality                           | Rubens implementation                                                                                                                                |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Editorial serif set very large in caps      | Prata, `--text-hero` / `--text-display`, `--leading-display: 0.94`, negative tracking, `.display` / `.hero-title`                                    |
| Museum-catalogue calm, black/cream surfaces | Parchment `#f2e9da` + ink `#17130e`; `.on-ink` for dark plates; hairline `--line` rules                                                              |
| Circular hairline frames                    | `<CircleFrame>`, `.stamp`, CTA band `::after` circle, hero ring dot                                                                                  |
| Tiny uppercase micro-labels                 | `.eyebrow`, `.mono-label`, `.tag`, `--text-micro` / `--text-nano`, `--tracking-label` / `--tracking-micro`                                           |
| Chunky friendly display lettering           | Unbounded for wordmark, buttons, labels, big numbers; `RubensMark` lockup                                                                            |
| Handwritten script accents                  | Caveat via `.script` / `.annotation`, max two per page                                                                                               |
| Warm duotone photography                    | Replaced by original SVG illustration + paper grain; photography policy in [image-credits.md](image-credits.md#4-photography-currently-none-shipped) |
| Badges, stickers, stamps, tickets           | `<PassportStamp>`, `<Postmark>`, `<Ticket>`, `.stamp`, suitcase stickers, luggage tag                                                                |
| Playful flat illustration                   | 14 original drawings in `src/components/brand/illustrations/` with ink outlines and 2–3 flat colours                                                 |
| Arched text                                 | **Not implemented** — documented in [ornament.md §11](ornament.md#11-motifs-that-are-deliberately-not-used)                                          |

## 3. Project documents that bind the design

| Document                                                                             | Role                                                                  |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------- |
| [brief.md](brief.md)                                                                 | Lead-approved visual contract: palette, fonts, motifs, layout, motion |
| [visual-language.md](visual-language.md)                                             | Palette, surfaces, layout, primitives, motion, do/don't               |
| [typography.md](typography.md)                                                       | Fonts, scale, usage rules, punctuation, Cyrillic/Belarusian notes     |
| [illustration.md](illustration.md)                                                   | The illustration set, style spec, hero collage, adding new art        |
| [ornament.md](ornament.md)                                                           | Rules, frames, stamps, tickets, routes, grain, ticker                 |
| [image-credits.md](image-credits.md)                                                 | Licences, provenance, photography policy, generated-asset table       |
| [ADR 0003](../decisions/0003-art-of-travel-design-system.md)                         | Why this design system, token contract, CSS Modules                   |
| [ADR 0006](../decisions/0006-next-font-google-typography.md)                         | Why next/font/google and self-hosting                                 |
| [ADR 0007](../decisions/0007-original-svg-illustrations.md)                          | Why original inline SVG instead of stock/illustration libraries       |
| [business-data.md](../content/business-data.md)                                      | Verified facts; design may not invent claims                          |
| [translation notes §8](../content/translation-notes.md#8-typography-and-punctuation) | Punctuation, quotes, apostrophes, ranges                              |

## 4. Sibling projects (conventions, not assets)

These are separate repositories checked for engineering and documentation conventions:

- `../digital-belarus` — README/AGENTS structure, `docs/design/{visual-language,typography,ornament,image-credits}.md`
  format, `scripts/generate-brand-assets.py` + `generate-og.py` approach, CSS token naming, brand
  component + CSS Module pattern. No files copied.
- `../tourist-volkovysk` — styles/tokens structure, image scripts, QA documentation style. No
  files copied.

The two projects share the same harness/studio practices (English docs, reproducible Pillow
scripts, no runtime third-party requests, AA contrast, reduced-motion discipline), which is why
the Rubens documentation follows the same shape.

## 5. Tools and sources

| Tool / source                       | Use                                           | Notes                                                        |
| ----------------------------------- | --------------------------------------------- | ------------------------------------------------------------ |
| `next/font/google`                  | webfonts at build time, self-hosted           | Prata, Unbounded, Golos Text, Caveat — all OFL               |
| `google/fonts` GitHub repository    | raw TTF sources for the OG generator          | Downloaded into `.cache/og-fonts`; not committed             |
| Pillow 10.2                         | favicon/icon/grain/OG generation              | `scripts/generate-brand-assets.py`, `scripts/generate-og.py` |
| Headless Google Chrome              | visual QA of the illustration set and layouts | local-only, not a project dependency                         |
| CSS custom properties + CSS Modules | the entire visual system                      | no Tailwind, no UI kit, no CSS-in-JS                         |

## 6. How to re-check the direction

1. Read [brief.md](brief.md) and this document.
2. Open the built site at 360 / 768 / 1440 px in all three locales; compare against the
   reference principles in §2 — not against their pixels.
3. Check the illustration sheet (all 14 drawings side by side) for line-weight and palette
   consistency before shipping a new drawing.
4. Re-run the contrast table in [visual-language.md §2](visual-language.md#contrast-verified-wcag-22-aa)
   after any token change.
5. Re-generate OG cards if the brand copy or fonts change; verify `/og/{ru,be,en}.png` visually.

## 7. Change log

| Date       | Change                                                                                                                                          | Owner    |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 2026-12-07 | v1: direction locked after the Lead's brief; tokens, primitives, 14 illustrations, 5 decoration components, favicon/icons/OG, documentation set | designer |
