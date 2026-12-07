# Rubens — QA test plan

Version 1.0 · 2026-12-07 · owner: QA (independent), approver: Lead.

## 1. Objective

Prove that the trilingual «Рубенс» site is correct, accessible, factual and statically
deployable before release. QA is read-only on product code: findings are reported with
file:line, severity and reproduction, and the Lead routes fixes.

## 2. Scope

| Surface | What is verified |
| --- | --- |
| Home `/{locale}` | Hero, ticker, manifesto, formats, destinations preview, why, process, local teaser, FAQ teaser, CTA band, JSON-LD |
| Hubs `/{locale}/{tours,destinations,excursions,about,faq,contact}` | Content, links, layout, forms |
| Destinations `/{locale}/destinations/{slug}` | Six slugs from `src/content/pages.ts`, static params, unknown slug → localized 404 |
| `/privacy` | Data policy matches the no-cookie/no-analytics implementation |
| 404 | Localized 404 for unknown routes and unknown destination slugs |
| All locales | `ru`, `be`, `en` — every page, metadata and navigation |
| Crawl surface | `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, canonical + hreflang |
| Delivery | Static output, self-hosted fonts/assets, no external runtime requests, no cookies |
| Content | Verified-facts audit against `docs/content/business-data.md`; Belarusian and English language quality |

Out of scope: backend load/performance testing (there is no backend), third-party
integration testing (there are no third-party integrations), and production DNS/Vercel
operations (owned by the Lead via `docs/ops/vercel-deployment.md`).

## 3. Test levels

### 3.1 Automated invariants — `pnpm test` (Vitest, no new dependencies)

`tests/` asserts, on every run:

- **Catalogue contract** — frozen top-level namespaces; documented array lengths
  (formats 6, FAQ 10, channels 4, excursions 6, …); no empty strings, placeholder copy or
  duplicate whitespace; ICU placeholder and shape parity across `ru`/`be`/`en`.
- **Route contract** — `DESTINATION_SLUGS`, `EXCURSION_IDS`, `FORMAT_IDS`, `HUB_PATHS`,
  navigation and `pages.*` catalogue keys agree; destination copy exists for every slug
  in every locale; unknown-slug guards behave.
- **Crawl contract** — `src/app/sitemap.ts` emits exactly 14 public paths × 3 locales
  (42 URLs) with correct canonical URLs, localized alternates, priorities and change
  frequency; `robots()` and `manifest()` advertise the same surface.
- **SEO contract** — `absoluteUrl`, `languageAlternates`, `pageMetadata` canonical,
  hreflang, Open Graph (1200×630, per-locale image `/og/<locale>.png`), Twitter card,
  `noIndex` behaviour.
- **Business facts** — UNP `591407841`, all three phones (display and `tel:`), e-mail,
  founding year 2012, address Zholudeva 5 / «Passage» (ru/be/en spellings), working
  hours incl. lunch break, Volkovysk coordinates; legacy contacts (`8-01512`,
  `rubens-tour.by`, `instagram.com/rubens_tour`) banned; no invented prices, discounts,
  ratings, review quotes, licences, awards, percentages or dated offers.
- **Delivery hygiene** — external-host allowlist in `src/`, `public/` and catalogues;
  no cookies/`localStorage`/`sessionStorage`/`fetch`/XHR/WebSocket/analytics/iframes/
  font CDNs/`remotePatterns`; raw HTML only for JSON-LD; dependency set locked to
  `next`, `next-intl`, `react`, `react-dom`; security headers configured.

### 3.2 Static gates — `pnpm check`

`pnpm typecheck` (TS strict), `pnpm lint` (ESLint), `pnpm check:i18n` (catalogue parity),
`pnpm test`. The Lead runs `pnpm build` in its own build window; QA verifies the build
result through the served output and deployment, not by running builds.

### 3.3 Browser checks — dev server on port 3110

For every route × locale:

- HTTP status `200` (unknown route/slug → `404` with localized copy).
- Exactly one `<h1>`, landmark structure (`header`/`nav`/`main`/`footer`), skip link.
- `<html lang>` matches the locale; no mixed-language navigation.
- `<title>`, meta description, canonical and `hreflang` (ru/be/en) per page.
- Open Graph/Twitter tags; per-locale `/og/<locale>.png` returns 200 with `image/png`.
- JSON-LD blocks: each parses with `JSON.parse`; `TravelAgency` on home/contact carries
  only verified contact data; no fake `aggregateRating`.
- Sitemap URL set and per-locale alternates; robots; manifest; favicon/app icons 200.
- No cookies (`Set-Cookie` absent, `document.cookie` empty), no external runtime
  requests (browser network log only same-origin first-party requests).

### 3.4 Accessibility review

Automated checks plus a manual pass per page at 1440 and 390 px: landmarks, heading
order, one `h1`, visible `:focus-visible` styling, keyboard operation of the menu,
accordions, language switcher and the enquiry form, `aria-live` form status, decorative
illustrations `aria-hidden`, alt text on meaningful images, reduced-motion behaviour
(menu, marquee, reveals), colour contrast (WCAG AA) on parchment, ink and accent
surfaces, and status messages for the mailto/copy form flow.

### 3.5 Visual review

Every page is captured at 1440×2400 desktop and true 390×2600 mobile in all three locales
with `scripts/screenshots.sh` (mobile frames use the Chrome DevTools Protocol — plain
`--window-size=390` does not emulate a 390 px layout viewport), then reviewed image by
image for broken layout, overlapping or clipped text, orphaned headings, invisible
illustrations, inconsistent spacing, mixed languages, untranslated strings, wrong
date/time formats and mobile overflow. Overflow is probed programmatically at
360/390/768/1024/1440 px via `tests/audit/cdp-capture.mjs --mode measure`
(`document.scrollWidth <= clientWidth`).

### 3.6 Content-fact audit

Manual read of all three catalogues against `docs/content/business-data.md`: legal name,
UNP, registration year, address, phones, e-mail, hours, social profiles and team names
must match the verified table; unconfirmed items (second mobile, Instagram privacy,
Saturday hours) must be presented as confirmed by the Lead or not at all; no invented
prices, availability, licences, reviews or ratings. Language quality: literary Belarusian
(ў/і/ё, no russisms, correct `-ага`/`-цца` forms), idiomatic English, warm concise Russian;
ICU placeholders consistent.

## 4. Environments and data

| Item | Value |
| --- | --- |
| Runtime | Node.js 24, pnpm 11 |
| Dev server | `pnpm dev --port 3110` (QA-managed, stopped after each round) |
| Browser | Google Chrome headless + DevTools Protocol (`Emulation.setDeviceMetricsOverride`) |
| Viewports | 1440×2400 desktop, true 390×2600 mobile; overflow probes at 360/390/768/1024/1440 |
| Screenshots | `docs/qa/screenshots/` (JPEG q78, progressive; captured by `tests/audit/cdp-capture.mjs`) |
| Build | Not run by QA; the Lead owns build windows |
| Deploy | Vercel static output; QA verifies the deployed URLs |

## 5. Milestone rounds

| Round | Trigger | Deliverable |
| --- | --- | --- |
| R0 Foundation | Immediately | `tests/` green, this plan, `docs/qa/README.md`, `scripts/screenshots.sh` |
| R1 Home | Lead announces home milestone | `docs/qa/<date>-home.md` — home page all locales, desktop + mobile, metadata, JSON-LD, a11y |
| R2 Inner pages | Hubs + destination pages landed | `docs/qa/<date>-inner-pages.md` — all routes × locales, crawl surface, forms, a11y, screenshots |
| R3 Production | Lead's final build/deploy | `docs/qa/<date>-launch.md` — production URLs, final `pnpm check`, content audit, full visual review, sign-off |

## 6. Entry and exit criteria

**Entry** — gates are green for the build under test; the dev server renders the routes
without console errors; screenshots can be captured.

**Exit (release)** — any blocker found in R3 is fixed or explicitly accepted by the Lead;
`pnpm check` green; the production build serves every route in all three locales with
correct status, metadata, canonical/hreflang, sitemap, robots, manifest, JSON-LD and
favicon/OG assets; WCAG AA review documented; content-fact audit passed; visual review of
every page/locale at desktop and mobile passed; task-5 of the team board marked complete
only after the Lead confirms the release.

## 7. Reporting format

Each dated report contains:

1. Executive summary and release verdict (green / green with accepted issues / blocked).
2. Environment and commit/build reference (commit SHA provided by the Lead).
3. Pass/fail table per route × locale.
4. Findings: id, severity (blocker/major/minor), route/locale, evidence (screenshot,
   HTTP header, file:line), reproduction, suggested owner.
5. Automated gate results with the exact command output tails.
6. Screenshot index and what was visually reviewed.
7. Known/accepted limitations, e.g. unconfirmed owner facts.

## 8. Risks

- **Late content changes** — copy may change after the visual round; R3 re-runs the full
  audit on the final catalogues.
- **Fonts in headless Chrome** — `next/font` serves self-hosted fonts; screenshots wait
  for load and virtual time, and any fallback-font render is reported, not hidden.
- **Unconfirmed business facts** — second mobile `+375 33 617-44-40`, Instagram privacy
  and Saturday hours are "to confirm" in `business-data.md`; the site may publish them
  only on the Lead's decision, and the report records the residual owners' risk.
- **Visual regressions** — no visual-regression tooling is installed; every milestone
  re-captures and re-reviews all screenshots.
