# QA reports

Independent verification of «Рубенс» — the trilingual website of the travel agency in
Volkovysk. Reports are dated, list every issue with severity and are backed by the
automated gates and by headless-Chrome screenshots of every route in all three locales.

| Report | Scope |
| --- | --- |
| _(next report)_ | See [test-plan.md](test-plan.md) for the milestone rounds and report format |

## Automated gates

```bash
pnpm check                  # typecheck + lint + i18n parity + unit tests
pnpm test                   # invariant suite from tests/ only
pnpm check:i18n             # message-catalogue integrity
bash scripts/screenshots.sh # every route × locale at desktop and mobile widths
```

`pnpm check` is the gate every commit must pass. The Vitest suite is dependency-free and
asserts the contracts in [AGENTS.md](../../AGENTS.md) and
[docs/content/business-data.md](../content/business-data.md): frozen catalogue schema,
route/slug/sitemap consistency, SEO helpers, verified contact facts and delivery hygiene
(no external runtime requests, no cookies, no third-party scripts).

## Screenshots

`bash scripts/screenshots.sh` starts a development server on port 3110 (unless one is
already running), captures every public route in `ru`, `be` and `en` at 1440×2400 and
390×2600 with headless Google Chrome, then optimises the PNGs to quality-78 progressive
JPEGs:

```text
docs/qa/screenshots/<locale>/<route>-<desktop|mobile>.jpg
docs/qa/screenshots/desktop-hero.jpg   # ru home, desktop — used by README.md
docs/qa/screenshots/mobile-hero.jpg    # ru home, mobile
```

Useful flags: `--no-server` (reuse a running server), `--only home,tours`
(comma-separated route slugs), `--locale ru,en`, `--motion` (capture animations instead
of the reduced-motion still), `--quality 85`, `--keep-png`. Screenshots are review
artefacts; temporary PNGs and the server log live in the git-ignored `.cache/`.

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
