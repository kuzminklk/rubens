# QA reports

Independent verification of «Рубенс» — the trilingual website of the travel agency in
Volkovysk. Reports are dated, list every issue with severity and are backed by the
automated gates and by headless-Chrome screenshots of every route in all three locales.

| Report | Scope |
| --- | --- |
| [2026-12-07-classical-redesign.md](2026-12-07-classical-redesign.md) | **Current (v2)** — final verification of the classical-gallery redesign on production commit `f35b16c`: 42 routes × 3 locales, single-source CANTO typography/palette, local public-domain painting plates with credits, metadata/crawl/JSON-LD, security/privacy, keyboard accessibility (CDP), responsive layout (42 routes × 360–1440 px, 0 overflow), content-fact audit, 92-frame v2 evidence set |
| [2026-12-07-launch.md](2026-12-07-launch.md) | Superseded (v1) — launch verification of the Art-of-Travel design before the classical redesign |

## Automated gates

```bash
pnpm check                  # typecheck + lint + i18n parity + unit tests
pnpm test                   # invariant suite from tests/ only
pnpm check:i18n             # message-catalogue integrity
bash scripts/screenshots.sh # every route × locale, desktop 1440 + true mobile 390 (CDP)

# Browser-level audits against a running server or the deployment
node tests/audit/http-audit.mjs --base https://rubens-eight.vercel.app \
  --site https://rubens-eight.vercel.app --require-art --accept-404-client-render
node tests/audit/cdp-capture.mjs --mode measure --base https://rubens-eight.vercel.app
node tests/audit/a11y-audit.mjs --base https://rubens-eight.vercel.app
node tests/audit/cdp-capture.mjs --base https://rubens-eight.vercel.app --out .cache/shots
```

`pnpm check` is the gate every commit must pass. The current report is
[2026-12-07-classical-redesign.md](2026-12-07-classical-redesign.md); the v1
[2026-12-07-launch.md](2026-12-07-launch.md) is kept for history. The Vitest suite is dependency-free and
asserts the contracts in [AGENTS.md](../../AGENTS.md) and
[docs/content/business-data.md](../content/business-data.md): frozen catalogue schema,
route/slug/sitemap consistency, SEO helpers, verified contact facts and delivery hygiene
(no external runtime requests, no cookies, no third-party scripts).

## Screenshots

`bash scripts/screenshots.sh` captures every public route in `ru`, `be` and `en` at
1440×2400 desktop and true 390×2600 mobile, then optimises the PNGs to quality-78
progressive JPEGs. The current evidence set is the **v2 classical-gallery** capture (92 frames,
16.3 MB, production commit `f35b16c`); it fully replaced the v1 Art-of-Travel frames. Mobile captures **must** use the Chrome DevTools Protocol
(`tests/audit/cdp-capture.mjs`): plain `--window-size=390` does not emulate a 390 px
layout viewport (headless Chrome clamps it to ~500 px) and produces misleading frames.

```text
docs/qa/screenshots/<locale>/<route>-<desktop|mobile>.jpg
docs/qa/screenshots/<locale>/404-<desktop|mobile>.jpg   # with --include-404
docs/qa/screenshots/desktop-hero.jpg   # ru home, desktop — used by README.md
docs/qa/screenshots/mobile-hero.jpg    # ru home, mobile
```

Useful flags: `--base-url <url>` (capture the deployment; otherwise a dev server on
:3110 is started), `--locales ru,en`, `--only home,tours` (route slugs), `--include-404`,
`--measure` (responsive overflow audit only), `--quality 85`, `--keep-png`. Screenshots
are review artefacts; temporary PNGs and the server log live in the git-ignored
`.cache/`.

## Severity scale

- **Blocker** — release must not ship: broken build/route, false legal/contact fact,
  inaccessible page, missing critical metadata, external runtime dependency.
- **Major** — visibly broken layout or interaction, untranslated/mixed-language copy,
  missing screenshot/SEO asset, WCAG AA failure.
- **Minor** — polish, spacing, wording nuance, non-blocking inconsistency.

Each finding in a report states: id, severity, locale/route, file:line (or screenshot),
observed vs expected, reproduction, and owner. The QA engineer never edits product code;
the Lead routes fixes. A report closes only when every blocker is fixed or explicitly
accepted by the Lead.

## Environment

Node.js 24+, pnpm 11+, Google Chrome (headless), Python 3 with Pillow, Linux. All checks
run against a local production-shaped surface; the Lead owns `pnpm build` and
deployment. No dependencies are added for QA tooling.
