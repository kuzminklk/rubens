## About

### Description

«Рубенс» is the website of a travel agency in Volkovysk (Grodno Region, Belarus) that has been
helping people travel since 2012 — selecting tours, arranging excursions, shopping trips and
package holidays, and helping with visas and travel documents. The site is a fast, statically
pre-rendered multi-page experience in Russian, Belarusian and English, built around the idea of
**«the art of travel»**: a small agency as a careful curator of big journeys.

The visual language is a warm **Art of Travel** editorial world: parchment (`#f2e9da`) and warm
ink (`#17130e`) surfaces, Rubens crimson (`#a63d2a`) and ochre (`#d9a33b`) used like spices,
deep pine and olive for illustration bodies, a high-contrast **Prata** display serif set in large
all-caps, the chunky **Unbounded** wordmark and labels, **Golos Text** for body copy and **Caveat**
handwritten annotations. Original flat travel illustrations, passport stamps, postmarks, ticket
stubs and dashed route lines carry the playful, adventurous half of the identity; hairline rules,
numbered sections and generous negative space keep it precise and trustworthy.

![Rubens landing page](docs/qa/screenshots/desktop-hero.jpg)

### Technologies

Development: Visual Studio Code, Artificial intelligence assistance  
Framework: Next.js 16 (App Router), React 19, TypeScript (strict)  
Internationalisation: next-intl 4 — Russian (`ru`), Belarusian (`be`), English (`en`)  
Styling: hand-written CSS Modules, CSS custom properties, design tokens  
Typography: Prata, Unbounded, Golos Text, Caveat (`next/font/google`, self-hosted at build time)  
Graphics: original inline SVG illustrations, generated brand/favicon/Open Graph assets, paper grain  
Formatting and checks: Prettier, ESLint, TypeScript, Vitest, custom i18n parity script  
Deployment: Vercel (fully static pre-rendering, no runtime backend, no cookies, no analytics)  
Version control: Git, GitHub

### Documentation

- [AGENTS.md](AGENTS.md) — project guide for artificial-intelligence agents
- [docs/specs](docs/specs) — feature specifications and acceptance criteria
- [docs/decisions](docs/decisions) — architecture decision records
- [docs/design](docs/design) — visual language, typography, illustrations, ornaments, image credits
- [docs/content](docs/content) — verified business data, translation policy, content inventory
- [docs/qa](docs/qa) — verification reports and production screenshots
- [docs/ops](docs/ops) — GitHub and Vercel deployment runbook

## State

### Path

Built with DeepSeek Harness and an Agent Team (lead, designer, content, two frontend engineers).

1. Researched the real business from open sources: ЕГР record (ООО «Рубенс», UNP 591407841,
   registered 6 May 2012), Volkovysk District tourism list (address Zholudeva 5, ТЦ «Пассаж»,
   phones, hours), relaxby.su profile, Yandex Maps card and public Instagram/VK activity
   (`@rubens_tour_by`, `vk.ru/rubens_tour`). All facts and conflicts are recorded in
   [docs/content/business-data.md](docs/content/business-data.md).
2. Defined the «Rubens — the art of travel» identity mixing CANTO art-gallery editorial
   typography with Crave café warmth and illustration.
3. Built the trilingual Next.js 16 + next-intl 4 architecture (`ru`, `be`, `en`) with static
   pre-rendering and per-locale metadata, sitemap and Open Graph cards.
4. Implemented the editorial home page, tours and destinations hubs, six destination pages,
   excursions, about, FAQ, contact and privacy pages, plus the enquiry flow.
5. Documented specifications, decisions, design system, content policy and deployment runbook.
6. Published the repository on GitHub and deployed production to Vercel.

### Pages

| Route                                   | Contents                                                                                                   |
| --------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `/{locale}`                             | Home: hero, destination ticker, manifesto, six travel formats, destination cards, why us, process, local teaser, FAQ, CTA |
| `/{locale}/tours`                       | Tours hub: six formats, what the agency takes on, support and selection                                     |
| `/{locale}/destinations`                | Destinations hub with six curated directions                                                               |
| `/{locale}/destinations/{slug}`         | Turkey, Egypt, Poland, Georgia, Europe by bus, Belarus — seasons, formats, highlights and selection CTA      |
| `/{locale}/excursions`                  | Excursions around Volkovysk and Belarus plus guided programmes abroad                                      |
| `/{locale}/about`                       | Agency story since 2012, values, team, legal details                                                       |
| `/{locale}/faq`                         | Ten questions about selection, booking, visas, documents and travel support                                |
| `/{locale}/contact`                     | Address, phones, e-mail, hours, illustrated map, enquiry form, social links                                |
| `/{locale}/privacy`                     | Data policy: no cookies, no analytics, no server-side storage of enquiries                                 |
| Unknown routes                          | Localized 404                                                                                              |

### To-dos

- Confirm the open questions in [docs/content/business-data.md](docs/content/business-data.md) with
  the agency's owners: exact office entrance (Zholudeva 5 / Sofyi Pankovoy), Saturday hours,
  official social accounts, the definitive direction list for 2027, team roles and photos.
- Replace the advisory destination copy and illustrations with the agency's own photography and
  confirmed seasonal offers once provided.
- Wire the enquiry form to a real inbox endpoint (or Telegram bot) after the owners choose a
  preferred channel; keep the current browser-side mailto/copy flow as a no-backend fallback.
- Add automated visual regression and Lighthouse checks to the delivery routine.
- Consider connecting a custom domain (`rubens-tour.by` is currently suspended).

## Usage

### Requirements

Node.js 24+, pnpm 11+.

### Install

```bash
pnpm install
```

### Run

```bash
pnpm dev          # http://localhost:3000 → redirects to /ru
```

### Build

```bash
pnpm build        # production build, all three locales statically pre-rendered
pnpm start        # serve the production build
```

### Check

```bash
pnpm check        # typecheck + lint + locale parity + unit tests
pnpm format       # write Prettier formatting
```

### Regenerate brand assets

```bash
python3 scripts/generate-brand-assets.py   # favicon, app icons, brand exports
python3 scripts/generate-og.py             # per-locale Open Graph cards
```

Both scripts are reproducible with Python 3.10+ and Pillow, cache fonts under `.cache/og-fonts/`
and make no runtime or CDN requests.

### Visit

Production: [https://rubens-eight.vercel.app](https://rubens-eight.vercel.app)

The site is deployed on Vercel (project `rubens`, team `kuzminklk-projects`, production domain
`https://rubens-eight.vercel.app`; the clean `rubens.vercel.app` domain was already taken). See
[docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md) for the runbook.
