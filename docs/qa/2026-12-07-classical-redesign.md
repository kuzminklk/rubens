# Rubens — classical-gallery redesign verification (v2)

**Verdict: PASS — ready for the QA evidence commit.** No blockers. One **minor** contrast
finding is reported below for a follow-up (contact-page labels on the warm ivory panel,
4.47:1 vs 4.5:1); it does not block the redesign release and the Lead may accept it
explicitly or route the one-line style change.

**Date:** 2026-12-08 (verification window 00:10–00:45 Europe/Minsk)
**Release under test:** Vercel production, commit **`f35b16c`** (art sourcing → classical
redesign → docs/ADR), deployment **READY**, production alias **https://rubens-eight.vercel.app**
**Design source:** one direction only — **CANTO**, classical art portfolio / museum catalogue.
**Predecessor:** [2026-12-07-launch.md](2026-12-07-launch.md) (v1 Art-of-Travel PASS, superseded
by this report). The screenshot evidence in `docs/qa/screenshots/` is the **v2 classical set**
and fully replaces the v1 frames.
**Verifier:** QA (independent). Read-only on product code; no build, commit or deploy by QA.

## 1. Pass / fail summary

| Area | Result | Evidence |
| --- | --- | --- |
| Routes: 42 (14 paths × ru/be/en), status + localized metadata | **PASS** | `tests/audit/http-audit.mjs --require-art` → 42/42 routes, 0 failures |
| h1 / `<html lang>` / canonical / hreflang / OG image | **PASS** | one h1 42/42; lang 42/42; canonical 42/42; hreflang ru+be+en 42/42; `og:image=/og/<locale>.png` 42/42 |
| Crawl surface: sitemap / robots / manifest / icons / OG assets | **PASS** | sitemap 42 URLs + xhtml alternates; robots Host+Sitemap; manifest ivory theme; all icons/OG 200 (1200×630) |
| JSON-LD | **PASS** | valid on home+contact ×3 locales (6/6), `TravelAgency`, shared `@id`, verified fields, **no** `aggregateRating` |
| Security, privacy, external requests | **PASS** | HSTS, nosniff, DENY, Referrer-Policy, Permissions-Policy; no `Set-Cookie`; **0 external runtime requests**; fonts self-hosted (8 local preloads) |
| Painting plates: local assets, credits, dimensions, delivery | **PASS** | 34 artwork assets all `200 image/*`; 34/34 files listed in `art.ts` + `art-sources.md`; all plates carry width/height, `loading`, `srcset`+`sizes`; no small card pulls the 2400 px rendition |
| Typography | **PASS** | rendered families exactly **Prata, Cormorant Garamond, Golos Text**; no Unbounded/Caveat elements, imports, variables or strings anywhere |
| Responsive layout | **PASS** | CDP: 42 routes × 360/390/768/1024/1440 = **210 measurements, 0 horizontal overflow** |
| Accessibility & keyboard | **PASS** | 15 page/locale audits: landmarks, one h1, heading order, skip link, named controls, labelled form, keyboard menu + accordion, focus ring, reduced motion — 0 failures (details §8) |
| Content-fact audit | **PASS** | all verified facts exact on production; no invented prices/ratings/licences/dates; ru/be/en language quality unchanged |
| Local gates | **PASS** | `pnpm check` green: typecheck ✓, lint 0 problems ✓, i18n 532 strings ✓, vitest **129/129** ✓ |
| Visual review | **PASS** | 92-frame v2 evidence set reviewed (all 14 pages ×3 locales + 404, desktop 1440 + true-mobile 390) |
| Contrast | **MINOR** | contact page warm-ivory panel: `--fg-muted` on `--bg-alt` = 4.47:1 (AA normal text needs 4.5) — see §9 |

## 2. Route matrix — production (all `200 OK`, localized title + h1)

| Route | ru | be | en |
| --- | --- | --- | --- |
| `/{locale}` | Рубенс — турагентство в Волковыске. Искусство путешествовать · «Искусство путешествовать» | Рубенс — турагенцтва ў Ваўкавыску. Мастацтва вандраваць · «Мастацтва вандраваць» | Rubens — travel agency in Volkovysk. The art of travel · «The art of travel» |
| `/tours` | Туры — Рубенс · «Туры под вас» | Туры — Рубенс · «Туры пад вас» | Tours — Rubens · «Tours built around you» |
| `/destinations` | Направления — Рубенс · «Куда поедем» | Кірункі — Рубенс · «Куды паедзем» | Destinations — Rubens · «Where to next» |
| `/destinations/turkey` | Турция — Рубенс | Турцыя — Рубенс | Turkey — Rubens |
| `/destinations/egypt` | Египет — Рубенс | Егіпет — Рубенс | Egypt — Rubens |
| `/destinations/poland` | Польша — Рубенс | Польшча — Рубенс | Poland — Rubens |
| `/destinations/georgia` | Грузия — Рубенс | Грузія — Рубенс | Georgia — Rubens |
| `/destinations/europe-by-bus` | Европа на автобусе — Рубенс | Еўропа на аўтобусе — Рубенс | Europe by coach — Rubens |
| `/destinations/belarus` | Беларусь — Рубенс | Беларусь — Рубенс | Belarus — Rubens |
| `/excursions` | Экскурсии — Рубенс · «Один день или больше» | Экскурсіі — Рубенс · «Адзін дзень або больш» | Excursions — Rubens · «A day out or more» |
| `/about` | О нас — Рубенс · «Люди, которые путешествуют с вами» | Пра нас — Рубенс · «Людзі, якія вандруюць з вамі» | About — Rubens · «People who travel with you» |
| `/faq` | Вопросы и ответы — Рубенс · «Всё, что важно знать» | Пытанні і адказы — Рубенс · «Усё, што важна ведаць» | Questions and answers — Rubens · «Everything worth knowing» |
| `/contact` | Контакты — Рубенс · «Будем на связи» | Кантакты — Рубенс · «Будзем на сувязі» | Contact — Rubens · «Let’s stay in touch» |
| `/privacy` | Политика обработки данных — Рубенс | Палітыка апрацоўкі даных — Рубенс | Data processing policy — Rubens |

**404 (accepted client-rendered body):** `/ru|be|en/no-such-page` and
`/ru|be|en/destinations/atlantis` → HTTP **404**, locale-correct `<title>`, `noindex`, and the
branded classical 404 (with a Rubens plate, catalogue caption and credit) in the browser; raw
HTML is the accepted Next.js empty error shell (documented in
[docs/specs/i18n-and-seo.md](../specs/i18n-and-seo.md)). Six 404 frames are in the evidence set.
**Redirects:** `http→https` 308, `/`→`/ru` 307, trailing slash → canonical 308.

## 3. What the redesign changed (verified contract)

| Area | v1 (superseded) | v2 verified on production |
| --- | --- | --- |
| Type | Prata + Unbounded + Golos + Caveat | **Prata** display, **Cormorant Garamond** italic accents/captions, **Golos Text** body — exactly 3 families, 8 local font preloads |
| Palette | parchment/ochre/crimson/pine/olive/sky | closed **ivory #f2ede3 / ink #141210 / gallery red #8a2e22 / gilt #a9854f**; no legacy tokens or colours in `tokens.css`; manifest paints ivory |
| Imagery | inline cartoon SVGs | **12 public-domain classical artworks** (Rubens, Aivazovsky, Bellotto, David Roberts, Orda, Shishkin) as 34 local renditions in `public/art/` (5.8 MB); no cartoon illustration components remain |
| Plates | sticks/receipts stamp motifs | museum labels: framed plates + `figcaption` with Latin caption + "Public domain · Wikimedia Commons", roman-numeral sections, hairline geometry, black rooms, full-bleed hero |
| Motion | marquee, playful reveals | restrained fades/hairline draws; reduced motion collapses durations (`.01ms`) and there are **no infinite animations** |
| Routes/content/facts | — | unchanged: same 14 paths, catalogue schema, verified business data |

**Artwork credits (release blocker from the Lead's brief):** `docs/design/art-sources.md` has
all **12/12** artwork rows (artist, title/year, licence, Commons URL, original size) and
`docs/design/image-credits.md` now carries the full artwork table; `tests/redesign.test.ts`
enforces one row per `ART` id. Every destination detail, `/about`, home and the 404 render the
caption + credit line.

## 4. Typography and imagery measurements (CDP, production)

- **Fonts used on rendered pages:** `['Cormorant Garamond', 'Golos Text', 'Prata']` — exactly the
  three permitted families. `legacyFontElements` (Unbounded/Caveat) = **0** across all samples.
  Home h1 font: 44 px @360/390, 61.44 px @768, 81.92 px @1024, 115.2 px @1440.
- **Plate delivery:** every `<img>` uses a responsive `srcset` + `sizes` and declares
  `width`/`height` (no CLS); all images carry a `loading` strategy; eager images are loaded at
  measure time (135 eager / 270 lazy samples). No plate with rendered width < 700 px requests the
  2400 px rendition — **only the full-bleed hero** uses `hero-2400.jpg` (`sizes=100vw`,
  `loading=eager`, `fetchPriority=high`).
- **Plates per page (desktop, per locale):** home **9**, tours 1, destinations hub **6**,
  excursions 4, about 1, each destination detail 1; captions and credits render on home, `/about`
  and all six destination details. Full-bleed hero variant confirmed on **home and tours**.
- **Image alternative text:** plates are `<figure>` + `<figcaption>` with the catalogue caption;
  the `<img>` carries `alt=""` where the caption is the text alternative (accepted pattern,
  Lead-approved) — no meaning is carried by art alone.
- **Caption year range:** the mobile capture shows the fix in place — «c. 1632–35» stays whole
  (`.plate__caption-year { white-space: nowrap }`), wrapping as a unit instead of splitting after
  the en dash. No action needed.

## 5. Metadata, crawl surface and structured data

| Check | Result |
| --- | --- |
| Titles | localized, unique per route/locale, template `«Page» — Рубенс/Rubens`; 42/42 present |
| Descriptions | localized meta descriptions present on all 42 routes (http-audit PASS) |
| Canonical | `https://rubens-eight.vercel.app/<locale><path>` exact on 42/42 |
| hreflang | `ru`, `be`, `en` alternates on 42/42 (plus `x-default` in the HTTP `Link` header) |
| Open Graph / Twitter | `og:type=website`, localized `og:locale`, `og:url`, `og:image=/og/<locale>.png` (1200×630), `summary_large_image` — 42/42 |
| `/sitemap.xml` | 42 URLs (14 × 3) with `xhtml:link` alternates, priorities 1 / 0.8 / 0.6, no dead URLs |
| `/robots.txt` | `User-Agent: *`, `Allow: /`, `Host`, `Sitemap` |
| `/manifest.webmanifest` | `Rubens — the art of travel`, `start_url=/ru`, standalone, ivory `#f2ede3` theme/background, 3 icons 200 |
| JSON-LD | home + contact ×3 locales: `TravelAgency`, shared `@id`, `legalName`/`taxID 591407841`, 3 telephones, e-mail, founding date 2012, address, `sameAs`; valid JSON; **no** rating/review markup |
| Assets | `/art/hero-1600.jpg` 200 `image/jpeg`; `/og/ru.png` 200 `image/png`; `/brand/*` 200; 34 artwork assets 200 `image/*` |

## 6. Security, privacy and performance sanity

- HSTS `max-age=63072000; includeSubDomains; preload`; `x-content-type-options: nosniff`;
  `x-frame-options: DENY`; strict Referrer-Policy; restrictive Permissions-Policy.
- No `Set-Cookie` on any route; no cookies/localStorage/analytics code; form remains browser-only
  `mailto:`/copy (privacy page text unchanged and accurate).
- **No external runtime requests**: CSS/JS/fonts/images all same-origin; paintings local under
  `/art/`; no CDN fonts, no third-party scripts, no iframes.
- Static prerendered output served from the Vercel cache (`x-vercel-cache: HIT`); hashed CSS/JS;
  8 self-hosted font preloads; local artwork files are immutable, cacheable responsive renditions.

## 7. Responsive layout (CDP, authoritative)

Plain `--window-size=390` never yields a 390 px layout viewport (headless Chrome clamps ~500 px);
all numbers use DevTools `Emulation.setDeviceMetricsOverride` (`mobile: true`, DPR 2).

**42 routes × widths 360/390/768/1024/1440 = 210 measurements → `scrollWidth === clientWidth`
everywhere, 0 horizontal overflow.** Home hero metrics:

| Width | ru / be / en hero h1 | h1 right edge | page width = viewport |
| --- | --- | --- | --- |
| 360 | 44 px | 336 / 360 | 360 = 360 |
| 390 | 44 px | 366 / 390 | 390 = 390 |
| 768 | 61.44 px | 730 / 768 | 768 = 768 |
| 1024 | 81.92 px | 973 / 1024 | 1024 = 1024 |
| 1440 | 115.2 px | 1360 / 1440 | 1440 = 1440 |

## 8. Accessibility and keyboard checklist (15 page/locale audits, 0 failures)

| Item | Result |
| --- | --- |
| Landmarks | `header`, `nav`, one `main#main`, `footer` on every audited page |
| Headings | exactly one `h1` per page (42/42 via HTTP scan); no skipped heading levels; h1 accessible names complete |
| Skip link | first focusable element, targets `#main`; visible focus ring on first Tab stop |
| Controls & form | 0 controls without an accessible name; 0 unlabelled inputs; native form + `aria-live`/`role=status` feedback |
| Keyboard menu | at a true 390 px mobile viewport Enter opens the menu, the panel becomes visible and **focus lands inside the dialog** (`inside dialog=true` — the earlier v1 focus issue is fixed); Escape closes it and returns focus to the trigger |
| Keyboard accordion | FAQ opens and closes with Enter, focus stays on the accordion header |
| Images | all loaded images have `alt`; decorative plates use `alt=""` inside `<figure>`+`<figcaption>` (accepted pattern) |
| Decorative graphics | 32–66 `aria-hidden` elements per page; no meaning carried only by art |
| Reduced motion | `prefers-reduced-motion` → motion tokens collapse to `.01ms`, **0 infinite animations**, marquee removed |
| Contrast | verified rendered pairs: ink 16.02:1, ink-soft 9.34:1, muted 4.97:1 on ivory, plate caption 16.02:1 on black rooms, credit 4.97:1 — AA. **One minor exception:** `--fg-muted` on `--bg-alt` (warm ivory) = **4.47:1** at 11–17 px on the contact page address/map block — see §9. |

## 9. Findings

| Id | Severity | Finding | Status |
| --- | --- | --- | --- |
| C1 | **Minor** | Contact page warm-ivory address/map panel: `--fg-muted` `#6e6456` on `--bg-alt` `#e9e1d2` = **4.47:1** (AA normal text requires 4.5) at 11–17 px — `src/app/[locale]/contact/contact.module.css:121-127,138-142` (`.hoursLabel`, `.hoursNote`) and `src/components/ui/MapCard.module.css:116-120` (`.note`). Suggested fix (design decision): use `--fg-soft` for those captions on the warm panel (9.34:1), or darken `--raw-ink-muted` to ~`#665c4e` (warm 5.04:1). Not a blocker; Lead may accept explicitly. | Reported — follow-up |
| C2 | Accepted | 404 body is client-rendered (status/title/noindex correct; documented in `docs/specs/i18n-and-seo.md`). | Accepted (Lead) |
| C3 | Accepted | Plate `<img alt="">` inside `<figure>`+`<figcaption>` (caption/credit are the text alternative). | Accepted (Lead/QA) |
| F1 | Fixed | Mobile caption year range split after the en dash — now whole (`white-space: nowrap` on `.plate__caption-year`); verified in the 390 px evidence. | Fixed, verified |
| F2 | Fixed | Home + tours heroes are genuine full-bleed painting plates (no ivory mat) — verified visually. | Fixed, verified |
| F3 | Fixed | v1 MobileMenu focus-into-dialog + keyboard Escape — verified fixed via CDP keyboard audit. | Fixed, verified |
| F4 | Fixed | Generated `art.ts` parse error (hyphenated unquoted keys) — quoted keys landed; local gates green. | Fixed, verified |

## 10. Evidence set (v2, committed-ready)

`docs/qa/screenshots/` — **92 optimized progressive JPEGs, 16.3 MB**, captured from production
commit `f35b16c` with CDP and optimised with Pillow (q78, progressive, optimized):

- `docs/qa/screenshots/{ru,be,en}/<route>-desktop.jpg` — **46 files**, 1440×2400: 14 routes
  (home, tours, destinations hub, six destination details, excursions, about, faq, contact,
  privacy) × 3 locales = 42, plus 6 localized-404 desktop frames.
- `docs/qa/screenshots/{ru,be,en}/<route>-mobile.jpg` — **46 files**, **true 390×2600 mobile
  viewport** via `Emulation.setDeviceMetricsOverride` (`mobile: true`, DPR 2, downscaled): same
  42 routes + 6 404 frames.
- `docs/qa/screenshots/desktop-hero.jpg` / `mobile-hero.jpg` — the new full-bleed Rubens hero
  (ru home), referenced by `README.md`.
- **The v1 Art-of-Travel screenshots are fully replaced in place** — no v1 frames remain; the
  report states explicitly that this evidence is the **v2 classical redesign**.
- Visual review: contact sheets of all 90 route/404 frames plus full-resolution review of home
  (desktop + mobile), tours, destinations hub, a destination detail, about, faq, contact, privacy
  and the 404 in all three locales; checked palette consistency (no parchment/ochre leftovers),
  typography (Prata/Cormorant/Golos only), plate captions/credits, full-bleed variants, no broken
  images, no overlapping/clipped text, no mixed languages or untranslated strings.

## 11. Environment and commands

```bash
pnpm check                                          # typecheck + lint + i18n parity + vitest (129) → green
node tests/audit/http-audit.mjs \
  --base https://rubens-eight.vercel.app --site https://rubens-eight.vercel.app \
  --require-art --accept-404-client-render           # 42/42 routes, 34 artwork assets, crawl surface → PASS
node tests/audit/cdp-capture.mjs --mode measure \
  --base https://rubens-eight.vercel.app             # 210 overflow/font/image measurements → PASS
node tests/audit/a11y-audit.mjs \
  --base https://rubens-eight.vercel.app             # 15 page/locale keyboard+a11y audits → PASS
bash scripts/screenshots.sh --base-url https://rubens-eight.vercel.app --include-404
                                                     # 90 frames, optimised into docs/qa/screenshots
```

Node.js 24, pnpm 11, Google Chrome headless + DevTools Protocol, Python 3 + Pillow. No new
dependencies; no product code, styles, catalogues or configuration modified by QA; no build,
commit or deploy performed by QA. Evidence matches production commit **`f35b16c`**.

## 12. Sign-off

**PASS — the classical-gallery redesign (v2) is approved for the QA evidence commit.** The site
is a coherent single-source CANTO museum catalogue: ivory walls, black rooms, Prata display,
Cormorant Garamond italic accents, Golos body, local public-domain painting plates with catalogue
captions and credits, full-bleed heroes, hairline geometry, static type-driven motion. All routes,
metadata, crawl surface, structured data, security/privacy, keyboard accessibility and responsive
layout pass. The only open item is the **minor** 4.47:1 contrast on the contact-page warm panel
(§9 C1), which QA reports for a one-line follow-up or explicit acceptance — it does not affect the
redesign verdict or the evidence set.

QA: `qa` · 2026-12-08 · report path `docs/qa/2026-12-07-classical-redesign.md`

## Addendum — C1 contrast fix (post-QA, pre-release)

The single minor finding C1 (warm-ivory panel captions at 4.47:1 vs the 4.5:1 AA threshold) was
fixed by the Lead before the release commit rather than accepted: `contact.module.css`
`.hoursLabel` / `.hoursNote` / `.addressNote` and `MapCard.module.css` `.note` now use `--fg-soft`
(`#3b352c`) on the warm ivory panel, measured at **9.34:1**. No visual language change, no copy or
layout change; the rest of the palette and the verified release evidence remain valid. This
resolves C1 — the release has no accepted contrast exceptions.

### C1 follow-up — muted ink token darkened

The same AA edge existed for `--fg-muted` on the warm mobile-menu plate and any other warm
surface. Rather than patch individual rules, `--raw-ink-muted` was darkened from `#6e6456` to
`#665c4e`, lifting muted text to **5.04:1** on warm ivory (`--bg-alt`) and keeping the tertiary
hierarchy distinct from `--fg-soft`. The earlier per-component `--fg-soft` fixes on the contact
page and MapCard stay (they read as captions, not tertiary labels). Re-verified after deployment
with computed-style contrast measurements: every rendered caption on the contact page and mobile
menu now measures ≥5.04:1 on warm ivory; no accepted contrast exceptions remain.

### Evidence note

The committed screenshot set was captured from production build `f35b16c`, before the final
contrast token darkening (`94839ac`/`92ac362` are CSS/a11y-only). The visual delta is a single
step in tertiary-text shade (`#6e6456` → `#665c4e`) with no layout, type, image or copy change, so
the evidence remains representative; the final deployment was re-verified with the automated
route matrix, artwork checks and computed-contrast/a11y audits after the fix.
