# Rubens — «The Portal» logo system and icon set verification

**Verdict: PASS — approved for the QA evidence commit.** No open blockers. The client's request
(strong main logo + print-ready SVG icon set) is fully implemented, integrated and verified on
production; the previous minor target-size observation is closed in this deployment.

**Date:** 2026-12-08 (initial verification 01:08–01:20; mobile follow-up 01:25–02:10), extended
2026-12-10 (second client review: circular CTAs + footer back-to-top)
**Release under test:** Vercel production, commit **`c86e6d0`** — the logo release `074343f`
(brand asset pack → Portal components/assets → shell+UI integration → home formats → docs, plus the
two polish fixes and the footer language-target fix), the first client-review mobile fixes
`df51184`, `32403f1`, `eb165cc` (§10), and the second client-review fixes `039398e`, `c86e6d0`
(§11), deployment **READY**, production alias **https://rubens-eight.vercel.app**
**Design contract:** [docs/design/logo.md](../design/logo.md), [docs/design/icons.md](../design/icons.md),
ADR [0009](../decisions/0009-portal-logo-system.md).
**Predecessor:** [2026-12-07-classical-redesign.md](2026-12-07-classical-redesign.md) (v2 classical
gallery; superseded evidence set — see §7).
**Verifier:** QA (independent). Read-only on product code; no build, commit or deploy by QA.

## 1. Pass / fail summary

| Area                                                                                        | Result   | Evidence                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Brand SVG pack (20 logo + 17 UI + 6 collection + favicon + mark = 45)                       | **PASS** | `tests/audit/assets-audit.py`: XML well-formed, self-contained (no ids, no external hrefs, no raster embeds, no fonts/`<text>` except the documented usage sheet), sensible viewBoxes, frozen arch+sun geometry, correct icon stroke system |
| Raster assets: `icon.png` 512, `apple-icon.png` 180, `favicon.svg`, `mark.svg`, OG 1200×630 | **PASS** | decode, non-blank, gallery-red sun + ink geometry; favicon is the simplified no-ray mark and legible at 16/32 px; OG cards carry the Portal emblem                                                                                          |
| Deployed assets match the commit                                                            | **PASS** | **51/51** brand/OG files on production are byte-identical (SHA-256) to the local build                                                                                                                                                      |
| Header lockups (wide 1440/1280, compact ≤520)                                               | **PASS** | 82 px one-row header; emblem + Prata wordmark + catalogue microline on wide, microline dropped on compact; brand link accessible name «Рубенс»; mobile phone/menu 40 px visual circles with 44 px hit areas and centred glyphs (§10)        |
| Footer colophon (black room, inverse lockup)                                                | **PASS** | background `rgb(20,18,16)`, ivory emblem + wordmark, 19/19 links named; contact/hours/social icons; **RU/BE/EN targets now 24×30 px** (the WCAG 2.5.8 observation is closed)                                                                |
| Mobile menu (panel header, icon trigger, keyboard)                                          | **PASS** | at true 390 px: Enter opens, focus moves into the dialog, Escape closes and returns focus to the trigger; menu/close icon centred; the panel repeats no lockup and the active-language dot is a static right-aligned marker (§10)           |
| Icons on contact channels/actions/socials, FAQ, arrows; 404 plaque; home formats marks      | **PASS** | icon-only controls named; icons beside text `aria-hidden`; 404 plaque carries the emblem with one h1; 6 unique aria-hidden collection marks on formats cards                                                                                |
| Favicon/manifest/OG metadata                                                                | **PASS** | layout/manifest references resolve 200 with correct types; manifest paints ivory; localized OG 1200×630                                                                                                                                     |
| No old engraved-R seal artefacts                                                            | **PASS** | `Seal.tsx`/`Seal.module.css`/barrel export gone; no `rubens-*` old seal assets referenced; regression tests enforce it                                                                                                                      |
| Route/metadata/crawl/structured-data regression                                             | **PASS** | 42/42 routes 200, 46/46 internal links, 34/34 artwork assets, sitemap 42 URLs + alternates, robots, manifest, JSON-LD unchanged                                                                                                             |
| Responsive regression                                                                       | **PASS** | CDP: 42 routes × 360/390/768/1024/1440 = **210 measurements, 0 horizontal overflow**                                                                                                                                                        |
| Accessibility regression                                                                    | **PASS** | 15 page/locale CDP audits, 0 failures; fonts still exactly Prata / Cormorant Garamond / Golos; 0 legacy font elements; reduced motion, landmarks, h1, skip link, focus unchanged                                                            |
| Local gates                                                                                 | **PASS** | `pnpm check`: typecheck ✓, lint 0 problems ✓, i18n 532 ✓, vitest **183/183** (54 new brand-asset contracts)                                                                                                                                 |
| Evidence set                                                                                | **PASS** | 92 optimized JPEGs (45 desktop + 45 true-mobile + hero pairs); all mobile frames and the home/404 desktop frames refreshed from `eb165cc`, the remaining desktop frames unchanged since the follow-up is mobile-only                        |
| Client mobile review (hero CTAs, header glyphs, open-menu duplicate, language dot)          | **PASS** | `tests/audit/mobile-fixes-audit.mjs`: 0 failures / 0 warnings on production `eb165cc` — see §10                                                                                                                                             |

## 2. Asset inventory and validity

| Group                                         | Count | Notes                                                                                                                                                                  |
| --------------------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Primary/stacked lockups (ru/en, ink/inverse)  | 8     | horizontal + stacked, outlined-Prata wordmark, hairline rule + `VOLKOVYSK · SINCE 2012` microline                                                                      |
| Emblems (full, inverse, 2 mono, 2 simplified) | 6     | frozen 64-grid arch + half-sun + five rays; mono variants for print; simplified 16–32 px variant drops the rays                                                        |
| Wordmarks                                     | 2     | ru/en outlined type, no font dependency                                                                                                                                |
| App/social                                    | 3     | `rubens-app-icon.svg`, `rubens-app-icon-maskable.svg`, `rubens-avatar.svg`                                                                                             |
| Usage sheet                                   | 1     | `rubens-logo-sheet.svg` — **the only SVG with text labels**, documented in [logo.md](../design/logo.md); exported for print review                                     |
| Favicon / mark                                | 2     | `favicon.svg` (ink tile, no rays, red sun, 16 px legible), `mark.svg`                                                                                                  |
| UI icons                                      | 17    | arrow-ne, arrow-e, chevron-down, menu, close, phone, mail, pin, clock, globe, instagram, vk, external, copy, check, send, map — 24-unit grid, 1.5 stroke, rounded caps |
| Collection marks                              | 6     | sunrise, coach, landmark, bag, leaf, compass — 24-unit grid, 1.25 stroke, 32 px print files                                                                            |
| React path data                               | 1     | `src/components/brand/icon-paths.ts`, consumed by `<Icon>` (verified: every generated icon name has matching 24-grid path data)                                        |
| Rasters                                       | 5     | `icon.png` 512², `apple-icon.png` 180², `og/{ru,be,en}.png` 1200×630                                                                                                   |
| Print/usage review sheet                      | 1     | `.cache/logo-assets/sheet.jpg` — all 45 SVGs, inverse lockups on ink, favicon/icon rasters at 16/32/64/128 px                                                          |

Tooling: `python3 tests/audit/assets-audit.py` (SVG/PNG/legibility checks + review sheet).

## 3. Site integration (production, CDP)

| Check               | Result                                                                                                                                                                            |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header at 1440/1280 | wide lockup visible, compact hidden, 82 px header, nav on one row, microline present, emblem + Prata wordmark ink, brand link named «Рубенс»                                      |
| Header at 520/390   | wide hidden, compact visible, microline dropped, 44×44 menu trigger + circular phone control                                                                                      |
| Footer              | ink room `rgb(20,18,16)` with inverse ivory lockup (emblem fill and wordmark `rgb(242,237,227)`), phone/mail/pin/clock/social icons, RU/BE/EN hit areas **24×30** (fix confirmed) |
| Mobile menu         | Enter opens at 390, panel header lockup + emblem, focus inside the dialog, Escape closes + focus returns, icon trigger                                                            |
| 404 plaque          | Portal emblem in the plaque, one h1, painting plate + catalogue caption/credit retained (client-rendered body accepted)                                                           |
| Home formats        | 6 unique collection marks, aligned to the numeral/tag row, tags on their own full-width line (re-polish fix verified)                                                             |
| Icon semantics      | icon-only controls have accessible names; icons beside text are `aria-hidden`/`role=presentation`; no decorative-only meaning                                                     |
| No old seal         | no engraved-R seal component, CSS class, barrel export or old `rubens-*` seal asset references anywhere                                                                           |

## 4. Accessibility and touch targets

- **Menu/keyboard:** logo link named; mobile menu keyboard flow unchanged (focus into dialog,
  Escape returns focus); FAQ accordion unchanged; skip link is the first tab stop.
- **Icons:** 17 icon-only controls on contact/shell pages all named; 26–44 decorative svg elements
  per page are hidden from assistive technology (informational).
- **Touch targets:** menu trigger 44×44, mobile menu nav/language rows 42–44 px, footer RU/BE/EN
  now **24×30 px** (WCAG 2.5.8 AA minimum met — previous minor observation closed); inline text
  links keep the standard web pattern with the inline/spacing exception.
- **Contrast:** unchanged from the v2 release (ink on ivory 16.0:1, muted captions ≥4.5:1 on the
  paper surfaces); the mark uses ink/ivory/gallery-red only.

## 5. Regression sweep (production)

| Check            | Result                                                                                        |
| ---------------- | --------------------------------------------------------------------------------------------- |
| Routes           | 42/42 HTTP 200 (14 paths × ru/be/en), localized titles/descriptions                           |
| Metadata         | canonical, hreflang ru/be/en, OG/Twitter, localized OG images 42/42                           |
| Crawl surface    | sitemap 42 URLs + alternates, robots, manifest, all brand/artwork assets 200                  |
| Artwork          | 34/34 `/art/` plated assets 200; captions/credits rendered where required (unchanged)         |
| JSON-LD          | valid on home+contact ×3, `TravelAgency`, verified fields, no aggregateRating                 |
| Security/privacy | HSTS/nosniff/DENY/Referrer-Policy/Permissions-Policy, no cookies, 0 external runtime requests |
| Responsive       | 42 routes × 5 widths → 0 overflow                                                             |
| Typography       | Prata / Cormorant Garamond / Golos only, 0 Unbounded/Caveat elements                          |
| A11y             | 15 page/locale audits → 0 failures                                                            |
| Evidence         | 92/92 frames captured from the deployed commit                                                |

## 6. Findings

| Id  | Severity                    | Finding                                                                                                                                                                                                  | Status                                                   |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| L1  | Minor (was open pre-deploy) | Footer RU/BE/EN language links were ~18×19 px targets, below the WCAG 2.5.8 AA 24 px minimum                                                                                                             | **Fixed and verified** — production targets are 24×30 px |
| A1  | Accepted pattern            | Painting plates use `alt=""` inside `<figure>` + `<figcaption>`; the caption/credit carries the text alternative (Lead-approved)                                                                         | Accepted                                                 |
| A2  | Accepted exception          | `rubens-logo-sheet.svg` contains `<text>` labels and a sans-serif stack; it is the documented print usage sheet, not a logo mark, and is excluded from the strict no-text rule                           | Accepted (documented in logo.md)                         |
| A3  | Accepted limitation         | 404 body is client-rendered (status/title/noindex correct); documented in [docs/specs/i18n-and-seo.md](../specs/i18n-and-seo.md)                                                                         | Accepted                                                 |
| O1  | Operational (closed)        | The Lead's local `:3213` server served a stale in-memory build after a rebuild (deleted CSS chunk → 500). QA verified against a fresh `pnpm start`; the Lead killed the stale server. No product impact. | Closed                                                   |

No open blockers.

## 7. Evidence set (refreshed from `eb165cc`)

`docs/qa/screenshots/` — **92 optimized progressive JPEGs, 16 MB**, captured from
https://rubens-eight.vercel.app with the CDP pipeline (Pillow q78, progressive, optimized):

- **45 desktop frames** 1440×2400 — 14 routes × 3 locales = 42 plus 3 localized-404 frames;
- **45 true-mobile frames** 390×2600 — CDP `Emulation.setDeviceMetricsOverride`
  (`mobile: true`, DPR 2, downscaled), same 42 routes + 3 404 frames;
- `desktop-hero.jpg` / `mobile-hero.jpg` — the full-bleed hero with the Portal header (ru home),
  referenced by `README.md`.

The logo release (`074343f`) refreshed the entire set because the mark appears in every header and
footer. The mobile follow-up (`eb165cc`) refreshed **51 frames** — all 45 mobile frames, the three
home desktops and the three 404 desktops — plus the two hero derivatives; the other 39 desktop
frames are unchanged because the follow-up only touches ≤1199 px rules (the audit re-verified the
desktop header is unchanged). Files keep their names/paths, so all references stay valid, and no
mobile frame shows the pre-fix header, menu, language list or CTAs. The set was reviewed via
per-locale desktop/mobile contact sheets plus full-resolution review of home, tours, destinations,
about, faq, contact, a destination detail, the 404 and the header/footer/mobile-menu states in
ru/be/en; asset review artefacts: `.cache/logo-assets/sheet.jpg`,
`public/og/{ru,be,en}.png`, `.cache/mobile-fixes/`.

## 8. Commands

```bash
pnpm check                                       # typecheck + lint + i18n parity + vitest (183) → green
python3 tests/audit/assets-audit.py              # 45 SVGs + 5 rasters + legibility sheet → PASS
node tests/audit/logo-audit.mjs \
  --base https://rubens-eight.vercel.app --shots .cache/logo-final   # header/footer/menu/icons/404 → PASS
node tests/audit/http-audit.mjs --base https://rubens-eight.vercel.app \
  --site https://rubens-eight.vercel.app --require-art --accept-404-client-render   # → PASS
node tests/audit/cdp-capture.mjs --mode measure --base https://rubens-eight.vercel.app  # 0 overflow
node tests/audit/a11y-audit.mjs --base https://rubens-eight.vercel.app            # → PASS
node tests/audit/cdp-capture.mjs --base https://rubens-eight.vercel.app --out .cache/final-logo
                                                   # 90 frames → optimised into docs/qa/screenshots
```

Node.js 24, pnpm 11, Chrome headless + DevTools Protocol, Python 3 + Pillow. No new dependencies;
no product code, styles, catalogues or configuration modified by QA; no build/commit/deploy by QA.
Evidence matches production commit **`eb165cc`** (logo release `074343f` + mobile follow-up `df51184`/`32403f1`/`eb165cc`).

## 9. Sign-off

**PASS — the «The Portal» logo system and icon set are verified on production and approved for the
QA evidence commit.** The new mark is a coherent classical archway + rising sun that reads at
16 px, the outlined-Prata lockups work in ink and inverse rooms, the icon set is consistent at 24
units and integrated where controls/meaning need it, the print pack is self-contained and
text-free apart from its documented usage sheet, and the release introduces no regressions in
routes, metadata, crawl surface, accessibility or responsive layout. The only previously open
minor (footer language target size) is fixed and re-verified; the accepted patterns above are
documented and unchanged.

QA: `qa` · 2026-12-08 · report path `docs/qa/2026-12-08-logo-system.md`

## 10. Mobile follow-up — client review fixes (commits `df51184`, `32403f1`, `eb165cc`)

The client reviewed the live site on a phone and reported: the two hero actions looked broken
(the circular «Подобрать путешествие / Find my journey» label spilled outside its ring), the phone
and close glyphs in the header were oversized/off-centre, the open menu repeated the «РУБЕНС»
wordmark, and the active-language dot floated at the top-left instead of marking its row.

**Root causes and fixes**

| Finding                                    | Cause                                                                                                                                                   | Fix                                                                                                                                                                                                                                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Circle CTA label overflow on phones        | shared `.btn { white-space: nowrap }` against a 96 px ring; later the intended 128 px ring/padding lost the cascade to `.btn.btn--circle` (two classes) | ≤30 rem: primary becomes the gallery's full-width filled button (48 px, one-line label, arrow), secondary a centred 44 px catalogue link; ≥768 px the CANTO circle returns at 128 px with wrapped label and internal padding (`.actions .circle` wins the cascade) |
| Phone glyph oversized, close icon "broken" | `.phoneIcon` was the svg itself and got circle + padding styles that shrank the painted glyph to ~9 px; `.toggle` used `display: grid` without centring | phone circle drawn on the link with a plain 28 px svg glyph (~17 px painted); toggle `place-items: center`, 18 px glyph; both 40 px visual circles with explicit centred 44 × 44 hit-area pseudo-elements                                                          |
| Duplicate wordmark in open menu            | `MobileMenu` rendered its own `panelHead` lockup under the still-visible page header                                                                    | removed the in-panel brand header/rule; exactly one wordmark remains; first focusable element stays the first nav link                                                                                                                                             |
| Active-language dot misplaced              | `.panel .link[data-active]::after` inherited the base absolute hit-area pseudo (`position:absolute; inset:-0.4rem`)                                     | panel resets the pseudo to static and renders the dot inline at the row end (`margin-inline-start:auto`, gallery red) for the active locale in ru/be/en                                                                                                            |

**Verification on production `eb165cc`** — `node tests/audit/mobile-fixes-audit.mjs --base
https://rubens-eight.vercel.app` → **PASS, 0 failures / 0 warnings** across ru/be/en at true
mobile 360/390 and desktop 768/1024/1440:

- header: exactly one visible wordmark; phone and menu/close actions 40 × 40 visual circles with
  44 × 44 hit areas; glyphs 28/18 units, painted extents centred on the button centre;
  desktop header unchanged (82 px row, nav visible);
- mobile menu: no lockup/`<header>` inside the dialog, first focusable = first nav link, Enter
  opens, body scroll locks, Tab stays contained, Escape closes and returns focus;
- language list: active row carries the static dot at its right end (correct locale row);
- hero CTAs: at ≤480 px the primary is a 342 × 48 full-width filled button whose single-line label
  matches the locale and links to `/contact`, the secondary 44 px catalogue link links to
  `/destinations`; both `scrollWidth === clientWidth`; from 768 px up the 128 px circle returns
  with the wrapped label and arrow inside the ring; no overflow in any locale/width combination.

The mobile evidence (and the home/404 desktop frames) was recaptured from `eb165cc`, so no mobile
frame shows the pre-fix header, menu, language list or CTAs. Result: **PASS — client-reported
mobile regressions closed.**

## 11. Client mobile follow-up — circular CTAs and footer back-to-top (2026-12-10, commits `039398e`, `c86e6d0`)

A second phone review of the live site reported two issues: the black-room circular CTAs
(CtaBand «Связаться с нами», home Local «Смотреть экскурсии») rendered their labels outside the
ring, and the footer «Наверх» control did nothing.

**Root causes and fixes**

| Finding                               | Cause                                                                                                                                                                                                                                     | Fix                                                                                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CTA labels outside the ring on phones | Only the hero had a local mobile swap. The shared `.btn--circle` primitive kept the base `.btn` `white-space: nowrap` and a ring smaller than the long RU/BE labels, so CtaBand and Local overflowed at 360/390 (and somewhat at 481–768) | Shared primitive: phones (≤30 rem) use the gallery rectangular button (48 px, full label, 44 px+ target, `.on-ink` gilt hover); from 30 rem up the circle is preserved but wraps its label inside the ring with internal padding and slightly larger clamps (112–136 px); nested label spans are released from narrow max-widths. The hero's local filled mobile swap is unchanged (`c86e6d0`) |
| Footer «Go to top» did nothing        | `href="#top"` pointed at the **sticky header**: a sticky element is always in view, so the browser set the hash but never scrolled                                                                                                        | Moved `id="top"` to `<body>` (a real in-flow document top on every route), removed the stale header id; skip link `#main` and the contact `#enquiry` target untouched (`c86e6d0`)                                                                                                                                                                                                              |

**Verification on production `c86e6d0` (CDP, true viewports)**

- **CTA containment:** 3 locales × 360/390/768/1440 × CtaBand/Local/Hero = **36 measurements, 0
  failures**: phone controls `border-radius 0`, 48 px tall (≥44), full label inside,
  `document.scrollWidth === clientWidth`; from 481 px the circles return at radius 50 % with the
  wrapped label and arrow inside the ring. Black-room hover is gilt `#a9854f` on both ring and
  text, and keyboard focus paints the gilt ring on ink.
- **Back-to-top:** real mouse click on faq, destinations and privacy at 390 and 1440 (6/6 runs) →
  **scrollY 0 and `#top` in the URL**; exactly one `[id="top"]` (tag `BODY`), the header no longer
  carries it, skip link `#main` and `/contact#enquiry` still resolve, no console errors or layout
  shift.
- **Gates:** `pnpm check` green (typecheck, lint 0 problems, i18n 532, vitest 183/183); production
  build and routes unchanged otherwise.
- **Evidence:** 78 affected frames were recaptured in place from the deployed commit — home, tours,
  the destinations hub + six destination pages, excursions, about, faq and privacy, each in ru/be/en
  at desktop 1440×2400 and true mobile 390×2600 (the hero pairs are derived from the ru home); 52
  files changed content on disk, the rest were byte-identical because the CTA sits below the
  captured fold there. The remaining frames are unchanged (contact and 404 carry no circular CTA,
  and the header/footer visuals are identical). The responsive QA tool `tests/audit/mobile-fixes-audit.mjs` was updated to
  stop assuming `header#top` (now `header`) after the anchor moved, and its unused-helper lint
  warning was removed.

Result: **PASS — both 2026-12-10 client findings are closed on production `c86e6d0`.**
