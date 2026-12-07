# ADR 0002 — Trilingual routing and catalogues with next-intl 4

## Context

The agency serves a Russian-speaking local audience, a Belarusian-speaking public and occasional
English-speaking visitors. The website must be fully translated, not machine-switched, and the
siblings already use next-intl with a Russian reference catalogue.

## Decision

Use **next-intl 4** with `localePrefix: 'always'`, default locale `ru`, and three catalogues:
`ru` (reference), `be` (literary Belarusian), `en` (idiomatic English). The language lives in the
URL only (`localeCookie: false`). All user-facing strings live in `messages/*.json`; arrays are
read with `t.raw()`. A custom `scripts/check-i18n.mjs` enforces structural parity, array lengths,
ICU placeholders and non-empty strings.

## Consequences

- Every locale is indexable with canonical + hreflang alternates and unique metadata.
- Translation work is explicit in the repository and reviewable in diffs.
- Adding a fourth language means one routing entry plus one catalogue and translation pass.
- Copy cannot drift between locales without failing `pnpm check:i18n`.
