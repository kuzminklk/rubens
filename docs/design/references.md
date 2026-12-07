# Rubens — design references (v2, The Classical Gallery)

Status: v2 · 2026-12-07 · owner: designer · approver: Lead.
Reading list and provenance for the CANTO-only classical direction: what was studied, what was
taken as a principle, and what was deliberately removed. Related:
[brief.md](brief.md) (v2 contract), [visual-language.md](visual-language.md),
[gallery-plates.md](gallery-plates.md), [ornament.md](ornament.md),
[image-credits.md](image-credits.md), [ADR 0008](../decisions/0008-classical-gallery-identity.md).

## 1. The single reference

**CANTO — Art Portfolio & E-commerce Website**, BYSHIVA STUDIO.
<https://www.behance.net/gallery/258242081/CANTO-Art-Portfolio-E-commerce-Website>

| What we studied                                                               | What we took                                                                     |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Giant high-contrast serif wordmark and headline typography over classical art | Prata display caps, tight leading, wordmark + hairline rule, huge negative space |
| Black gallery surfaces and cream/ivory walls                                  | Ivory `#f2ede3` walls + full-bleed black rooms (`.on-ink`)                       |
| Hairline circles and 1 px rules                                               | `.btn--circle` circular outline CTA, hairline frames, `.rule`, double `.frame`   |
| Tiny uppercase micro-labels, museum catalogue numbering                       | `.label` small-caps labels, `.numeral` Cormorant numerals, `.section-heading`    |
| Classical paintings displayed as plates with labels                           | `<Plate>` framed/full/room variants with Latin museum-label captions             |
| Calm, sparse, editorial pacing                                                | One plate per section, generous `--section-space`, few elements                  |

The reference is used **only as a principle source**. No artwork, photograph, layout file,
typeface file or trademark from the Behance project is part of this repository or of the built
site. The Behance page is public but its images are not redistributable; research screenshots
kept outside the repository are not committed (see [image-credits.md](image-credits.md#7-reference-imagery--research-only-never-committed)).

## 2. Removed with the pivot (v1)

The v1 direction mixed CANTO with **Crave — All Day Cafe Branding**
(<https://www.behance.net/gallery/247528537/Crave-All-Day-Cafe-Branding>): Unbounded chunky
display, Caveat handwritten annotations, cartoon travel-wildlife illustrations, stamps, tickets,
stickers, postmarks, marquees and warm parchment/ochre blocks. All of it is **retired**; the
actual reference artwork was never committed and no assets from it remain. Do not reintroduce
those motifs — see [ornament.md §1](ornament.md#1-motif-inventory).

## 3. Artwork provenance

The paintings and lithographs are public-domain works sourced from Wikimedia Commons and stored
locally in `public/art/` by `scripts/fetch-art.py` (deterministic; raw cache in `.cache/art`,
gitignored). Every artwork with author, title, year, licence, Commons source and original size is
recorded in [image-credits.md §2](image-credits.md#2-artwork-plates-publicart) and in the
generated [art-sources.md](art-sources.md). Artists: Peter Paul Rubens (hero landscape and
self-portrait), Ivan Aivazovsky (Constantinople, Caucasus), Bernardo Bellotto (Warsaw, Venice),
David Roberts (Giza), Napoleon Orda (Mir, Hniezno, Grodno, Nesvizh), Ivan Shishkin (Białowieża
forest). No image is hotlinked; the site performs no external requests at runtime.

## 4. Project documents that bind the design

| Document                                                                             | Role                                                                        |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
| [brief.md](brief.md)                                                                 | v2 Lead-approved visual contract (palette, fonts, layout, acceptance)       |
| [visual-language.md](visual-language.md)                                             | Palette, surfaces, layout, primitives, page recipes, motion, accessibility  |
| [typography.md](typography.md)                                                       | Prata / Cormorant Garamond / Golos scale and rules                          |
| [gallery-plates.md](gallery-plates.md)                                               | `Plate` API, art data contract, crop/caption/credit rules                   |
| [ornament.md](ornament.md)                                                           | Hairlines, frames, circular CTAs, fleuron, black rooms, grain               |
| [image-credits.md](image-credits.md)                                                 | Licences, artwork table, fonts, generated assets, closed palette/type notes |
| [art-sources.md](art-sources.md)                                                     | Generated artwork credits table (mirrors image-credits §2)                  |
| [ADR 0003](../decisions/0003-art-of-travel-design-system.md)                         | Design-system foundation, token contract, CSS Modules                       |
| [ADR 0006](../decisions/0006-next-font-google-typography.md)                         | Self-hosted fonts via next/font                                             |
| [ADR 0007](../decisions/0007-original-svg-illustrations.md)                          | Superseded by ADR 0008 (illustration set retired)                           |
| [ADR 0008](../decisions/0008-classical-gallery-identity.md)                          | The CANTO-only pivot, removed layer, consequences                           |
| [business-data.md](../content/business-data.md)                                      | Verified facts; the design may not invent claims                            |
| [translation notes §8](../content/translation-notes.md#8-typography-and-punctuation) | Punctuation, quotes, apostrophes, ranges                                    |

## 5. Sibling projects (conventions, not assets)

- `../digital-belarus` — docs structure, reproducible Pillow asset scripts, CSS token naming,
  brand component + CSS Module pattern. No files copied.
- `../tourist-volkovysk` — tokens/styles organisation, image pipelines, QA documentation style.
  No files copied.

Both share the studio practices this project follows: English documentation, reproducible
generation scripts (no hand-edited binaries when a script is possible), no runtime third-party
requests, AA contrast, reduced-motion discipline, static deployment.

## 6. Tools

| Tool                    | Use                                                                                     | Notes                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `next/font/google`      | Prata, Cormorant Garamond (400/500 normal+italic), Golos Text — self-hosted at build    | No runtime CDN                                                              |
| `google/fonts` raw TTFs | OG generator font cache (`.cache/og-fonts`, gitignored, `OG_FONT_DIR` offline override) | Download at generation time only                                            |
| Pillow 10.x             | `fetch-art.py` renditions, `generate-brand-assets.py`, `generate-og.py`                 | Deterministic where possible (Pillow version may change antialiasing bytes) |
| Headless Chrome         | Visual QA of plates, widths and locales                                                 | Local only, not a dependency                                                |

## 7. How to re-check the direction

1. Read [brief.md](brief.md), [visual-language.md](visual-language.md) and this document.
2. Open the built site at 360 / 768 / 1440 px in ru/be/en and compare against the CANTO
   principles in §1 — not against their pixels.
3. Check each page has: ivory wall, one primary plate, museum-label caption, hairline geometry,
   one black room at most, Prata headline, Cormorant accents, Golos body/labels.
4. Re-run the contrast table in [visual-language.md §2](visual-language.md#contrast-verified-wcag-22-aa)
   after any token change; re-check captions and black-room accents specifically.
5. Re-generate OG cards after a brand/art change and verify `public/og/{ru,be,en}.png` visually.

## 8. Change log

| Date       | Change                                                                                                                                                                                                    | Owner    |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 2026-12-07 | v1: CANTO × Crave mix; illustration set, stamps/tickets, parchment palette                                                                                                                                | designer |
| 2026-12-07 | **v2: CANTO-only classical gallery**; ivory/ink/red/gilt palette, Prata + Cormorant + Golos, public-domain painting plates, cartoon layer removed, docs rewritten, OG/favicon/seal regenerated            | designer |
| 2026-12-08 | **v2.1: Portal logo system** — classical arch + rising-sun emblem, Prata-outline RU/EN lockups, print-ready SVG pack, 17+6 icon set, Portal app icons/OG; engraved-R seal retired at the client's request | designer |
