# Site structure and content contract

## Purpose

Define the public routes, their content and the data contracts shared by ru/be/en. This is the
acceptance reference for page implementation and QA.

## Routes

| Route | Page type | Required content | Acceptance criteria |
| --- | --- | --- | --- |
| `/{locale}` | Home (static) | hero, ticker, manifesto, 6 formats, 6 destination cards, 6 trust items, 4 process steps, local teaser, 3 FAQ items, CTA band | one `h1` in hero; every section reads from `messages`; destination cards link to detail pages; all three locales render |
| `/{locale}/tours` | Hub (static) | page hero, formats (6), what the agency takes on (4), request CTA, destinations link | one `h1`; each format explains how it is arranged; no prices |
| `/{locale}/destinations` | Hub (static) | hero, 6 destination cards with season/tagline, note that selection is individual | one `h1`; cards link to `/{locale}/destinations/{slug}` |
| `/{locale}/destinations/{slug}` | Detail ×6 (SSG) | title, tagline, intro, season, duration, best-for, 4 highlights, two body paragraphs, note | valid slugs from `DESTINATION_SLUGS`; unknown slug → localized 404; localized metadata; back link; request-selection CTA |
| `/{locale}/excursions` | Hub (static) | hero, 6 excursion items (title/text/tag/meta), how-it-works 4 steps, own-programme CTA | one `h1`; items ordered like `EXCURSIONS`; no fixed dates/prices |
| `/{locale}/about` | Page (static) | hero, story (3 paragraphs), 4 values, team (2 people), legal details, CTA | legal facts exactly as in `docs/content/business-data.md`; no invented claims |
| `/{locale}/faq` | Page (static) | hero, 10 Q&A accordion items, CTA | one `h1`; accordion keyboard operable; all 10 items present in every locale |
| `/{locale}/contact` | Page (static) | hero, address, hours, 4 channels, illustrated map card, enquiry form, social links | contact facts exact; form builds a browser-side request (no server submission); JSON-LD `TravelAgency` valid; map links to Yandex Maps without iframe |
| `/{locale}/privacy` | Page (static) | 6 policy sections, updated note | truthful about no cookies/analytics/server storage; company + contact for data requests |
| any unknown route | 404 | localized title/description, CTA home + tours | correct `lang`, one `h1`, noindex not required |

## Data contracts

- **Routes/slugs** — `src/content/pages.ts`: `DESTINATION_SLUGS`, `EXCURSION_IDS`, `FORMAT_IDS`,
  `DESTINATIONS`, `EXCURSIONS`, `HUB_PATHS`. Language-independent.
- **Copy** — `messages/{ru,be,en}.json`; `ru` is the reference. Key namespaces: `meta`, `common`,
  `nav`, `a11y`, `hero`, `marquee`, `manifesto`, `formats`, `destinations`, `destinationPages`,
  `why`, `process`, `local`, `faqTeaser`, `ctaBand`, `faq`, `toursPage`, `destinationsPage`,
  `excursionsPage`, `aboutPage`, `contactPage`, `privacyPage`, `footer`, `notFound`, `pages`.
  Arrays are read with `t.raw()` and typed locally.
- **Business facts** — `src/lib/site.ts` (name, legal name, UNP, phones, e-mail, address,
  Instagram/VK, map URL, coordinates, contacts, credits) and `docs/content/business-data.md`
  (sources + conflicts). Never duplicate facts in components.
- **SEO** — `src/lib/seo.ts` (`absoluteUrl`, `languageAlternates`, `pageMetadata`), `src/app/sitemap.ts`,
  `robots.ts`, `manifest.ts`.

## Content rules

- The site sells *selection and support*, not a fixed catalogue: prices and availability are
  confirmed by the manager. No invented prices, discounts, ratings, reviews, licences or dates.
- Directions and excursions are advisory; copy must not claim guaranteed availability.
- Contact facts are exact: Zholudeva 5, ТЦ «Пассаж», 231900 Volkovysk; +375 33 654-44-40,
  +375 1512 4-44-40, +375 33 617-44-40; rubens.2012@mail.ru; mon–fri 10:00–18:00, sat 11:00–15:00,
  lunch 14:00–15:00; Instagram @rubens_tour_by; VK rubens_tour.
- One `h1` per page, numbered sections, localized internal links only.

## Out of scope (current release)

Booking engine, prices, payments, CMS, blog, customer accounts, reviews wall, map embed,
analytics. The enquiry form is a browser-side composition only.
