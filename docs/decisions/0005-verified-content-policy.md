# ADR 0005 — Verified-facts-only content policy

## Context

There is little structured public information about the agency: an ЕГР record, a district tourism
listing, directory cards, a suspended old website and public social media. The project team does not
have the owners' data yet, and the site will be handed over for the owners to correct. Invented
prices, reviews or specialisms would damage a 14-year-old local business.

## Decision

Publish only verified facts, every one traceable to a public source in
[`../content/business-data.md`](../content/business-data.md). Directions and excursions are framed
as advisory ("we select and arrange; availability and price on request"). The following are never
invented: prices, discounts, star ratings, review quotes, licences, certificates, team members,
tour dates, partner names, statistics. Aggregate Yandex rating may be mentioned only after
re-verification on launch day. Placeholders are labelled in documentation, never dressed as facts.

## Consequences

- The site is defensible and can go live before the owners provide data.
- Some marketing surfaces (testimonials, offers, prices) stay empty until verified — a deliberate
  choice, not an omission.
- Updating content means updating `business-data.md` first, then the catalogues.
- Open questions are collected in the business-data file for the owner interview.
