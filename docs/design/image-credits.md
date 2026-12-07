# Rubens — image credits and asset licensing

Status: v2 · 2026-12-07 · owner: designer · approver: Lead.
Records the licence and provenance of **every** non-code asset shipped with the site, and the
closed rules for any asset added later. Related: [brief.md](brief.md) (v2 classical brief),
[visual-language.md](visual-language.md), [typography.md](typography.md),
[gallery-plates.md](gallery-plates.md), [references.md](references.md),
[content policy](../content/business-data.md#2-content-policy).

## 1. Policy in one paragraph

All delivered imagery is **public-domain classical art** (reproductions of paintings and
lithographs sourced from Wikimedia Commons and stored locally in `public/art/`) or **original
project work** (generated brand assets — the Portal emblem/wordmark and icon set — the paper-grain tile, the Open Graph
cards). Fonts are licensed under the SIL Open Font License 1.1 and self-hosted by
`next/font/google` at build time. No stock photography, no client social-media images, no
Behance/Dribbble artwork and no third-party icon set is committed or hotlinked. Nothing is
requested from an external host at runtime.

## 2. Artwork plates (`public/art/`)

All images are **public domain** (PD-Art / PD-old) reproductions, downloaded from Wikimedia
Commons by `scripts/fetch-art.py`, stored locally as progressive JPEG renditions at
**400 / 800 / 1600 px** wide (the hero also has **2400 px**). No image is hotlinked; original
file sizes below are the Wikimedia originals from which the local renditions were generated.

<!-- Generated from scripts/fetch-art.py; keep in sync with docs/design/art-sources.md. -->

| id              | Artist            | Title, year                                            | Licence       | Commons source                                                                                                                                                | Original size |
| --------------- | ----------------- | ------------------------------------------------------ | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `hero`          | Peter Paul Rubens | _Landscape with a Rainbow_, c. 1632–35                 | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Rubens_Peter_Paul_-_Landscape_with_a_Rainbow.jpg)                                                           | `4570×3000`   |
| `self-portrait` | Peter Paul Rubens | _Self-Portrait_, c. 1623                               | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Peter_Paul_Rubens_-_Self-Portrait_-_WGA20380.jpg)                                                           | `2588×3508`   |
| `turkey`        | Ivan Aivazovsky   | _View of Constantinople and the Bosphorus_, 1856       | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Aivazovsky_-_View_of_Constantinople_and_the_Bosphorus.jpg)                                                  | `4000×2509`   |
| `egypt`         | David Roberts     | _The Great Sphinx, Pyramids of Gizeh_, 1839            | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:The_Great_Sphinx,_Pyramids_of_Gizeh-1839)_by_David_Roberts,_RA.jpg)                                         | `2560×1626`   |
| `poland`        | Bernardo Bellotto | _View of Warsaw from the Royal Castle_, 1773           | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Bellotto_View_of_Warsaw_from_the_Royal_Castle.jpg)                                                          | `2434×1470`   |
| `georgia`       | Ivan Aivazovsky   | _Caucasus Mountains from the Sea_, 1899                | Public domain | [Commons](<https://commons.wikimedia.org/wiki/File:Aivazovsky_Ivan_Konstantinovich_-_Caucasus_mountains_from_the_sea_(1899).jpg>)                             | `1945×1200`   |
| `europe`        | Bernardo Bellotto | _The Grand Canal from the Punta della Dogana_, c. 1740 | Public domain | [Commons](<https://commons.wikimedia.org/wiki/File:(Venice)_Veduta_del_Canal_Grande_dalla_Punta_della_Dogana_-_Bernardo_Bellotto.jpg>)                        | `6851×4348`   |
| `belarus`       | Napoleon Orda     | _Mir Castle_, 1864–76                                  | Public domain | [Commons](<https://commons.wikimedia.org/wiki/File:Mirski_zamak._%D0%9C%D1%96%D1%80%D1%81%D0%BA%D1%96_%D0%B7%D0%B0%D0%BC%D0%B0%D0%BA_(N._Orda,_1864-76).jpg>) | `3681×2502`   |
| `local`         | Napoleon Orda     | _Hniezno_, 19th century                                | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Napoleon_Orda,_Hniezno.jpg)                                                                                 | `800×528`     |
| `grodno`        | Napoleon Orda     | _Grodno on the Niemen_, 19th century                   | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Napoleon_Orda_Grodno_nad_rzek%C4%85_Niemnem.jpg)                                                            | `800×548`     |
| `belovezha`     | Ivan Shishkin     | _Morning in a Pine Forest_, 1889                       | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Shishkin,_Ivan_-_Morning_in_a_Pine_Forest.jpg)                                                              | `5668×3840`   |
| `nesvizh`       | Napoleon Orda     | _Nesvizh Castle_, 19th century                         | Public domain | [Commons](https://commons.wikimedia.org/wiki/File:Nie%C5%9Bwie%C5%BC._Zamek_Radziwi%C5%82%C5%82%C3%B3w._Rysunek_Napoleona_Ordy.jpg)                           | `800×555`     |

The same table is generated into [art-sources.md](art-sources.md) by the fetch script; this file
is the human-readable credit record and must be re-checked whenever the artwork set changes.

### 2.1 Reproducibility — `scripts/fetch-art.py`

- **What it does:** reads a fixed list of Wikimedia Commons file URLs, downloads the originals
  into `.cache/art/` (gitignored), writes the local renditions into `public/art/<id>-<width>.jpg`
  (Pillow, progressive JPEG, quality tuned once), and regenerates `src/content/art.ts` (typed
  `ART` record with id union, `src`, `srcSet`, `width`, `height`, `caption`, `credit`, `focal`,
  `title`, `artist`, `year`, `license`, `source`) plus [art-sources.md](art-sources.md).
- **Deterministic:** same inputs → same renditions and metadata (Pillow version may change
  antialiasing bytes, not the design). Raw downloads are cached and reused.
- **Network only at fetch time:** no external host is contacted at build or runtime. The site
  serves the committed local files; `next build` does not fetch artwork.
- **Size:** ≈5.8 MB total for all renditions at the time of writing (12 works, 35 JPEGs).
- **Adding a work:** add its Commons URL, author, title, year and licence to the script's artist
  list, run the script, update §2 and [art-sources.md](art-sources.md), then use the new id via
  `ART` in `src/content/art.ts`. Never hotlink, never add a copyrighted image, never add
  non-public-domain art without a written licence record here.

### 2.2 How artwork is presented

Plates render the museum label from `art.caption` (`Artist, Title, year`) and, when enabled, the
`art.credit` line (`Public domain · Wikimedia Commons`). Rules and component API:
[gallery-plates.md](gallery-plates.md). Public-domain status means no on-site attribution is
legally required, but every plate in the design shows its catalogue caption, and this document is
the internal licence record.

## 3. Fonts (self-hosted via next/font/google, SIL OFL 1.1)

The three families are downloaded **at build time** by `next/font/google` and self-hosted by
Next.js in `.next`; they are not committed and there is no runtime CDN request. The Open Graph
generator (`scripts/generate-og.py`) downloads the same OFL files into `.cache/og-fonts`
(gitignored, reproducible) or copies them from `OG_FONT_DIR` for offline builds.

| Family                 | Token            | Weights loaded          | Copyright notice (from the font files)                                                                                                                                                | Designer / source                                                                                        | Licence     |
| ---------------------- | ---------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------- |
| **Prata**              | `--font-display` | 400                     | Copyright 2011 The Prata Project Authors (contact@cyreal.org)                                                                                                                         | Cyreal · Ivan Petrov · <https://github.com/google/fonts/tree/main/ofl/prata>                             | SIL OFL 1.1 |
| **Cormorant Garamond** | `--font-accent`  | 400/500 normal + italic | Copyright 2015 The Cormorant Project Authors (<https://github.com/CatharsisFonts/Cormorant>)                                                                                          | Christian Thalmann (Catharsis Fonts) · <https://github.com/google/fonts/tree/main/ofl/cormorantgaramond> | SIL OFL 1.1 |
| **Golos Text**         | `--font-body`    | 400/500/600             | Copyright 2019 The Golos Text Project Authors (<https://github.com/googlefonts/golos-text>). "Golos" is a registered trademark of Smena Ltd.; font software property of ParaType Ltd. | A. Korolkova, Vitaly Kuzmin · ParaType · <https://github.com/google/fonts/tree/main/ofl/golostext>       | SIL OFL 1.1 |

OFL 1.1 summary: the fonts may be used, studied, modified and redistributed (including bundled
with software) provided the copyright notice and licence accompany the font files and no fee is
charged for the fonts themselves; Reserved Font Names may not be used for modified versions. We do
not modify, rename or redistribute the fonts as standalone files.
Full text: <https://openfontlicense.org/>.

`--font-unbounded` and `--font-caveat` are **retired** with the v2 palette and are no longer
loaded. The v1 `--font-brand` / `--font-script` compatibility aliases have been removed; the
current tokens are `--font-display`, `--font-accent` and `--font-body` only.

## 4. Original project assets

| Asset                    | Files                                                                                                         | Author / rights                                                                          | Licence                                              | Notes                                                                                                                                                        |
| ------------------------ | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Portal emblem + wordmark | `src/components/brand/{RubensMark,Emblem}.tsx`, `public/brand/logo/**`, `public/brand/{favicon.svg,mark.svg}` | Original artwork made for ООО «Рубенс» (arch + rising sun); wordmark outlines from Prata | Project-owned; Prata outlines used under SIL OFL 1.1 | Frozen 64-unit arch/half-sun/five-ray geometry, gallery-red sun, no ids/text; print-ready lockups; wordmark outlines in `scripts/assets/wordmark-paths.json` |
| App icons                | `public/brand/{icon.png,apple-icon.png}`                                                                      | Same                                                                                     | Project-owned                                        | Rasterised from the Portal emblem by `scripts/generate-brand-assets.py` (512 / 180 px)                                                                       |
| Fleuron ornament         | `src/components/brand/Fleuron.tsx`                                                                            | Same                                                                                     | Project-owned                                        | Hairline — lozenge — hairline divider                                                                                                                        |
| Paper grain              | `public/brand/grain.png`                                                                                      | Same                                                                                     | Project-owned                                        | 160×160 deterministic noise tile, generated, multiplied at `--grain-opacity` .035                                                                            |
| Open Graph cards         | `public/og/{ru,be,en}.png`                                                                                    | Same                                                                                     | Project-owned                                        | 1200×630, generated by `scripts/generate-og.py` from the hero painting + Portal emblem + Prata/Cormorant/Golos                                               |
| Interface icon set       | `src/components/brand/{Icon.tsx,icon-paths.ts}`, `public/brand/icons/{ui,collection}/**`                      | Same                                                                                     | Project-owned                                        | 24-unit line icons (UI 1.5 stroke, collection 1.25); generated by `scripts/generate-logo-svgs.py`                                                            |

No third-party icon set, illustration library or UI kit is used. UI glyphs (arrows, chevrons,
social marks) are original inline SVG.

## 5. Closed palette and type contract (summary)

The palette is closed; do not introduce colours. Full usage rules:
[visual-language.md](visual-language.md).

| Token                               | Value                             | Role                                                                   |
| ----------------------------------- | --------------------------------- | ---------------------------------------------------------------------- |
| `--bg`                              | `#f2ede3` ivory                   | Main paper / gallery wall                                              |
| `--bg-alt`                          | `#e9e1d2` ivory warm              | Alternating surfaces                                                   |
| `--bg-deep`                         | `#ded3bf` ivory deep              | Recessed panels                                                        |
| `--bg-ink`                          | `#141210` ink                     | Black rooms, text                                                      |
| `--fg` / `--fg-soft` / `--fg-muted` | `#141210` / `#3b352c` / `#6e6456` | Text hierarchy (muted is AA on ivory, not on warm/deep for small text) |
| `--accent`                          | `#8a2e22` gallery red             | Links, active marks, the logo sun — the only colour accent             |
| `--gilt`                            | `#a9854f`                         | Rare metallic detail: hairlines/ornament only (2.9:1 on ivory)         |
| `--gilt-deep`                       | `#7d5f34`                         | Gilt **text** (5.06:1 on ivory)                                        |
| `--line` / `--line-strong`          | ink hairlines                     | Frames and form borders                                                |

Type roles are fixed: **Prata** (`--font-display`) display caps and the wordmark; **Cormorant
Garamond italic** (`--font-accent`) accents, quotes, captions and catalogue numerals; **Golos
Text** (`--font-body`) body and interface labels in letterspaced small caps. No handwritten or
chunky display faces. Details and scale: [typography.md](typography.md).

## 6. Photography (currently none shipped)

The site ships **no photography** — public-domain paintings carry the visual narrative. If
photography is introduced later, add a row for every file using this template and verify the
licence before committing:

| File         | Subject | Author | Source URL | Licence | Licence URL | Downloaded | Modifications |
| ------------ | ------- | ------ | ---------- | ------- | ----------- | ---------- | ------------- |
| _(none yet)_ | —       | —      | —          | —       | —           | —          | —             |

Rules: licensed sources (Unsplash/Pexels/Wikimedia with recorded author and licence URL) or
client-owned originals with written permission; never hotlink social-media CDN URLs; client
Instagram photos only after the owners hand over originals and confirm rights; keep the original
for provenance and apply any duotone treatment in CSS only.

## 7. Reference imagery — research only, never committed

The CANTO Behance gallery is used strictly as internal design research for principles
(typography scale, spacing, plates, hairline geometry, black rooms). No artwork, photograph,
layout or trademark from it is part of this project. Local research copies live outside the
repository and are listed in [references.md](references.md). No reference image is committed,
hotlinked or shipped.

## 8. Generated assets

| Asset                                                                 | Generator                          | Reproducible                            | Notes                                                   |
| --------------------------------------------------------------------- | ---------------------------------- | --------------------------------------- | ------------------------------------------------------- |
| `public/art/**` + `src/content/art.ts` + `docs/design/art-sources.md` | `scripts/fetch-art.py`             | yes (cached originals)                  | Public-domain renditions and metadata                   |
| `public/brand/{favicon.svg,mark.svg}`                                 | `scripts/generate-logo-svgs.py`    | yes — deterministic vector output       | Portal emblem geometry mirrors `Emblem.tsx`             |
| `src/components/brand/icon-paths.ts` + `public/brand/icons/**`        | `scripts/generate-logo-svgs.py`    | yes                                     | Path data consumed by `<Icon>`                          |
| `public/brand/{icon.png,apple-icon.png}`                              | `scripts/generate-brand-assets.py` | yes — Pillow, supersampled              | 512×512 and 180×180, Portal emblem on ink rounded field |
| `public/brand/grain.png`                                              | `scripts/generate-brand-assets.py` | yes — seeded RNG                        | 160×160 RGBA tile                                       |
| `public/og/{ru,be,en}.png`                                            | `scripts/generate-og.py`           | yes — fonts cached in `.cache/og-fonts` | 1200×630, locale copy                                   |

Do not commit `.cache/art`, `.cache/og-fonts`, `.next` or local screenshots.

## 9. Attribution on the site

- Every painting plate carries its catalogue caption (`Artist, Title, year`) and, where the
  layout enables it, a `Public domain · Wikimedia Commons` credit line — rendered from
  `src/content/art.ts`, not hardcoded in components.
- The footer credit to **Digital Belarus** (development studio) comes from `src/lib/site.ts`.
- Wikimedia Commons and the source institutions are credited in this document; public-domain
  status does not legally require on-site attribution.
