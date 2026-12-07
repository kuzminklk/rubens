# ADR 0006 — Self-hosted Google Fonts via next/font

## Context

The design needs a high-contrast display serif, a chunky brand face, a solid body grotesk and a
handwritten accent — all with Cyrillic coverage for Russian and Belarusian (ў/і/ё included). The
team has no design budget for commercial type licences, and the site must make no external requests
at runtime.

## Decision

Use open-licence Google Fonts loaded through **`next/font/google`** in the locale layout:
**Prata** (display, 400), **Unbounded** (brand/UI variable), **Golos Text** (body 400–700),
**Caveat** (script variable). Next downloads and self-hosts the font files at build time and emits
CSS variables (`--font-prata`, `--font-unbounded`, `--font-golos`, `--font-caveat`) consumed by the
design tokens.

## Consequences

- No runtime CDN, no FOUT from third-party hosts, fonts are cacheable same-origin assets.
- Build requires network access to Google Fonts the first time (CI/Vercel has it; `.next/cache`
  keeps it warm locally).
- Licences are OFL/ Apache-compatible; attribution lives in `docs/design/typography.md`.
- The set covers Latin + Cyrillic; adding a font must preserve both scripts and the variable
  contract.
