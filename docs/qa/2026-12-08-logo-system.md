# Rubens — «The Portal» logo system and icon set verification

**Verdict: PASS — approved for the QA evidence commit.** No open blockers. The client's request
(strong main logo + print-ready SVG icon set) is fully implemented, integrated and verified on
production; the previous minor target-size observation is closed in this deployment.

**Date:** 2026-12-08 (verification window 01:08–01:20 Europe/Minsk)
**Release under test:** Vercel production, commit **`074343f`** (brand asset pack → Portal
components/assets → shell+UI integration → home formats → docs, plus the two polish fixes and the
footer language-target fix), deployment **READY**, production alias
**https://rubens-eight.vercel.app**
**Design contract:** [docs/design/logo.md](../design/logo.md), [docs/design/icons.md](../design/icons.md),
ADR [0009](../decisions/0009-portal-logo-system.md).
**Predecessor:** [2026-12-07-classical-redesign.md](2026-12-07-classical-redesign.md) (v2 classical
gallery; superseded evidence set — see §7).
**Verifier:** QA (independent). Read-only on product code; no build, commit or deploy by QA.

## 1. Pass / fail summary

| Area | Result | Evidence |
| --- | --- | --- |
| Brand SVG pack (20 logo + 17 UI + 6 collection + favicon + mark = 45) | **PASS** | `tests/audit/assets-audit.py`: XML well-formed, self-contained (no ids, no external hrefs, no raster embeds, no fonts/`<text>` except the documented usage sheet), sensible viewBoxes, frozen arch+sun geometry, correct icon stroke system |
| Raster assets: `icon.png` 512, `apple-icon.png` 180, `favicon.svg`, `mark.svg`, OG 1200×630 | **PASS** | decode, non-blank, gallery-red sun + ink geometry; favicon is the simplified no-ray mark and legible at 16/32 px; OG cards carry the Portal emblem |
| Deployed assets match the commit | **PASS** | **51/51** brand/OG files on production are byte-identical (SHA-256) to the local build |
| Header lockups (wide 1440/1280, compact ≤520) | **PASS** | 82 px one-row header; emblem + Prata wordmark + catalogue microline on wide, microline dropped on compact; brand link accessible name «Рубенс»; desktop toggle hidden, mobile 44×44 |
| Footer colophon (black room, inverse lockup) | **PASS** | background `rgb(20,18,16)`, ivory emblem + wordmark, 19/19 links named; contact/hours/social icons; **RU/BE/EN targets now 24×30 px** (the WCAG 2.5.8 observation is closed) |
| Mobile menu (panel header, icon trigger, keyboard) | **PASS** | at true 390 px: Enter opens, panel header lockup + emblem, focus moves into the dialog, Escape closes and returns focus to the trigger, menu/close icon present |
| Icons on contact channels/actions/socials, FAQ, arrows; 404 plaque; home formats marks | **PASS** | icon-only controls named; icons beside text `aria-hidden`; 404 plaque carries the emblem with one h1; 6 unique aria-hidden collection marks on formats cards |
| Favicon/manifest/OG metadata | **PASS** | layout/manifest references resolve 200 with correct types; manifest paints ivory; localized OG 1200×630 |
| No old engraved-R seal artefacts | **PASS** | `Seal.tsx`/`Seal.module.css`/barrel export gone; no `rubens-*` old seal assets referenced; regression tests enforce it |
| Route/metadata/crawl/structured-data regression | **PASS** | 42/42 routes 200, 46/46 internal links, 34/34 artwork assets, sitemap 42 URLs + alternates, robots, manifest, JSON-LD unchanged |
| Responsive regression | **PASS** | CDP: 42 routes × 360/390/768/1024/1440 = **210 measurements, 0 horizontal overflow** |
| Accessibility regression | **PASS** | 15 page/locale CDP audits, 0 failures; fonts still exactly Prata / Cormorant Garamond / Golos; 0 legacy font elements; reduced motion, landmarks, h1, skip link, focus unchanged |
| Local gates | **PASS** | `pnpm check`: typecheck ✓, lint 0 problems ✓, i18n 532 ✓, vitest **183/183** (54 new brand-asset contracts) |
| Evidence set | **PASS** | 92 optimized JPEGs recaptured in place from `074343f` (42 desktop + 42 true-mobile + 6 404 + hero pairs) |

## 2. Asset inventory and validity

| Group | Count | Notes |
| --- | --- | --- |
| Primary/stacked lockups (ru/en, ink/inverse) | 8 | horizontal + stacked, outlined-Prata wordmark, hairline rule + `VOLKOVYSK · SINCE 2012` microline |
| Emblems (full, inverse, 2 mono, 2 simplified) | 6 | frozen 64-grid arch + half-sun + five rays; mono variants for print; simplified 16–32 px variant drops the rays |
| Wordmarks | 2 | ru/en outlined type, no font dependency |
| App/social | 3 | `rubens-app-icon.svg`, `rubens-app-icon-maskable.svg`, `rubens-avatar.svg` |
| Usage sheet | 1 | `rubens-logo-sheet.svg` — **the only SVG with text labels**, documented in [logo.md](../design/logo.md); exported for print review |
| Favicon / mark | 2 | `favicon.svg` (ink tile, no rays, red sun, 16 px legible), `mark.svg` |
| UI icons | 17 | arrow-ne, arrow-e, chevron-down, menu, close, phone, mail, pin, clock, globe, instagram, vk, external, copy, check, send, map — 24-unit grid, 1.5 stroke, rounded caps |
| Collection marks | 6 | sunrise, coach, landmark, bag, leaf, compass — 24-unit grid, 1.25 stroke, 32 px print files |
| React path data | 1 | `src/components/brand/icon-paths.ts`, consumed by `<Icon>` (verified: every generated icon name has matching 24-grid path data) |
| Rasters | 5 | `icon.png` 512², `apple-icon.png` 180², `og/{ru,be,en}.png` 1200×630 |
| Print/usage review sheet | 1 | `.cache/logo-assets/sheet.jpg` — all 45 SVGs, inverse lockups on ink, favicon/icon rasters at 16/32/64/128 px |

Tooling: `python3 tests/audit/assets-audit.py` (SVG/PNG/legibility checks + review sheet).

## 3. Site integration (production, CDP)

| Check | Result |
| --- | --- |
| Header at 1440/1280 | wide lockup visible, compact hidden, 82 px header, nav on one row, microline present, emblem + Prata wordmark ink, brand link named «Рубенс» |
| Header at 520/390 | wide hidden, compact visible, microline dropped, 44×44 menu trigger + circular phone control |
| Footer | ink room `rgb(20,18,16)` with inverse ivory lockup (emblem fill and wordmark `rgb(242,237,227)`), phone/mail/pin/clock/social icons, RU/BE/EN hit areas **24×30** (fix confirmed) |
| Mobile menu | Enter opens at 390, panel header lockup + emblem, focus inside the dialog, Escape closes + focus returns, icon trigger |
| 404 plaque | Portal emblem in the plaque, one h1, painting plate + catalogue caption/credit retained (client-rendered body accepted) |
| Home formats | 6 unique collection marks, aligned to the numeral/tag row, tags on their own full-width line (re-polish fix verified) |
| Icon semantics | icon-only controls have accessible names; icons beside text are `aria-hidden`/`role=presentation`; no decorative-only meaning |
| No old seal | no engraved-R seal component, CSS class, barrel export or old `rubens-*` seal asset references anywhere |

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

| Check | Result |
| --- | --- |
| Routes | 42/42 HTTP 200 (14 paths × ru/be/en), localized titles/descriptions |
| Metadata | canonical, hreflang ru/be/en, OG/Twitter, localized OG images 42/42 |
| Crawl surface | sitemap 42 URLs + alternates, robots, manifest, all brand/artwork assets 200 |
| Artwork | 34/34 `/art/` plated assets 200; captions/credits rendered where required (unchanged) |
| JSON-LD | valid on home+contact ×3, `TravelAgency`, verified fields, no aggregateRating |
| Security/privacy | HSTS/nosniff/DENY/Referrer-Policy/Permissions-Policy, no cookies, 0 external runtime requests |
| Responsive | 42 routes × 5 widths → 0 overflow |
| Typography | Prata / Cormorant Garamond / Golos only, 0 Unbounded/Caveat elements |
| A11y | 15 page/locale audits → 0 failures |
| Evidence | 92/92 frames captured from the deployed commit |

## 6. Findings

| Id | Severity | Finding | Status |
| --- | --- | --- | --- |
| L1 | Minor (was open pre-deploy) | Footer RU/BE/EN language links were ~18×19 px targets, below the WCAG 2.5.8 AA 24 px minimum | **Fixed and verified** — production targets are 24×30 px |
| A1 | Accepted pattern | Painting plates use `alt=""` inside `<figure>` + `<figcaption>`; the caption/credit carries the text alternative (Lead-approved) | Accepted |
| A2 | Accepted exception | `rubens-logo-sheet.svg` contains `<text>` labels and a sans-serif stack; it is the documented print usage sheet, not a logo mark, and is excluded from the strict no-text rule | Accepted (documented in logo.md) |
| A3 | Accepted limitation | 404 body is client-rendered (status/title/noindex correct); documented in [docs/specs/i18n-and-seo.md](../specs/i18n-and-seo.md) | Accepted |
| O1 | Operational (closed) | The Lead's local `:3213` server served a stale in-memory build after a rebuild (deleted CSS chunk → 500). QA verified against a fresh `pnpm start`; the Lead killed the stale server. No product impact. | Closed |

No open blockers.

## 7. Evidence set (recaptured in place from `074343f`)

`docs/qa/screenshots/` — **92 optimized progressive JPEGs, 16.5 MB**, all captured from the
deployed commit `074343f` on https://rubens-eight.vercel.app with the CDP pipeline (Pillow q78,
progressive, optimized):

- **46 desktop frames** 1440×2400 — 14 routes × 3 locales = 42 plus 6 localized-404 frames;
- **46 true-mobile frames** 390×2600 — CDP `Emulation.setDeviceMetricsOverride`
  (`mobile: true`, DPR 2, downscaled), same 42 routes + 6 404 frames;
- `desktop-hero.jpg` / `mobile-hero.jpg` — the new full-bleed hero with the Portal header
  (ru home), referenced by `README.md`.

Because the new mark appears in the header and footer of every page, the **entire set was
recaptured** (no partial mix of releases). Files keep their existing names/paths, so all previous
references stay valid. Review artefacts in the report: `.cache/logo-assets/sheet.jpg` (asset
sheet incl. inverse lockups and 16/32 px renditions), `public/og/{ru,be,en}.png` (new OG cards),
`.cache/logo-final/` (header/footer/menu/contact/404 captures). The full 92-frame set was reviewed
via per-locale desktop/mobile contact sheets plus full-resolution review of home, tours,
destinations, about, faq, contact, a destination detail, the 404 and the header/footer/mobile-menu
states in ru/be/en.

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
Evidence matches production commit **`074343f`**.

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
