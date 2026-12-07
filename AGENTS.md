# AGENTS.md

## Goal

Maintain and extend «Рубенс» (Rubens) — the trilingual (`ru`, `be`, `en`) website of a travel
agency in Volkovysk, Belarus. The agency has operated since 2012 (ООО «Рубенс», UNP 591407841):
it selects tours, organises excursions, shopping trips and package holidays, and helps with visas
and travel documents. The site is a statically rendered multi-page site — home, tours hub,
destinations hub + six destination pages, excursions, about, FAQ, contact and privacy. No backend,
no customer data storage, no cookies, no analytics.

The product concept is **«Rubens — the art of travel»**: a small local agency presented as a
careful curator of journeys, mixing art-gallery editorial typography with playful travel-journal
illustration.

## Stack

- Next.js 16 App Router, React 19, TypeScript strict, Turbopack.
- next-intl 4 for locale routing, metadata and message catalogues (`localePrefix: 'always'`,
  default locale `ru`).
- Hand-written CSS Modules and CSS custom properties. No Tailwind, no UI kit.
- Typography via `next/font/google` in `src/app/[locale]/layout.tsx`: **Prata** (display serif),
  **Unbounded** (brand/UI), **Golos Text** (body), **Caveat** (script annotations). All fonts cover
  Cyrillic and Latin. Fonts are downloaded at build time and self-hosted by Next — no runtime CDN.
- Original inline SVG illustrations and decorations in `src/components/brand/`.
- Generated brand assets (favicon, icons, per-locale OG) produced by Python + Pillow scripts.
- Vitest for pure logic. No end-to-end framework is installed.
- Deployment: Vercel, fully static output.

## Commands

```bash
pnpm dev             # local development, redirects / → a detected locale
pnpm build           # production build for all locales
pnpm start           # serve the production build
pnpm typecheck       # tsc --noEmit
pnpm lint            # eslint .
pnpm check:i18n      # message parity across ru/be/en
pnpm test            # vitest run
pnpm check           # all of the above
pnpm format          # prettier --write .
python3 scripts/generate-brand-assets.py   # regenerate favicon/app icons/brand exports
python3 scripts/generate-og.py             # regenerate per-locale Open Graph images
```

## Conventions

**Language policy.** User-facing copy is Russian, Belarusian and English. Code, comments, commits,
README, AGENTS and all documentation are English. Russian (`messages/ru.json`) is the source
catalogue; `be.json` and `en.json` mirror its structure exactly. Belarusian must be literary
Belarusian (ў/і/ё, no russisms), English idiomatic, Russian warm and concise.

**Content belongs in `messages/`.** Do not hardcode user-facing copy in components. Arrays and
objects that describe content are read with `t.raw()` and typed locally. Brand names, phone
numbers, addresses and decorative Latin labels are the only exceptions — contact facts come from
`src/lib/site.ts` and [docs/content/business-data.md](docs/content/business-data.md).

**Verified facts only.** No invented prices, discounts, reviews, ratings, licences, tour dates or
team members. Tours are sold as an individual selection ("availability and price on request").
Directions are advisory, not commitments. Update `docs/content/business-data.md` when the owners
confirm new facts.

**Structure and styling.** One section per file in `src/components/sections/`, one CSS Module next
to it. Compose shared primitives from `src/styles/components.css` (`.btn`, `.panel`, `.tag`,
`.field`, `.frame`, `.stamp`, `.eyebrow`, `.rule`, `.mono-label`, `.marquee`, `.container`,
`.section`, `.on-ink`). Reference design tokens from `src/styles/tokens.css`; never hardcode
colours, type sizes, spacing or motion durations in components.

**Pages.** Hubs live at `src/app/[locale]/{tours,destinations,excursions,about,faq,contact}/page.tsx`.
Detail routes are `destinations/[slug]`, statically generated from `DESTINATION_SLUGS` in
`src/content/pages.ts`; add the slug there before adding content. Every page exports localized
metadata through `pageMetadata()` (`src/lib/seo.ts`) and appears in `src/app/sitemap.ts`. Unknown
slugs return the localized 404.

**Design rules — Art of Travel.**

- Palette: parchment `#f2e9da`, warm ink `#17130e`, Rubens crimson `#a63d2a`, ochre `#d9a33b`,
  deep pine `#1f3b33`, olive `#5e6247`, sky `#bfd3d9`. No gradients other than a subtle paper
  grain/vignette; no neon, glassmorphism or generic SaaS shadows.
- Display headlines use Prata in large all-caps with tight leading; brand wordmark and labels use
  Unbounded; body uses Golos Text; handwritten annotations use Caveat sparingly.
- Hairline rules (1 px), 0–4 px corners, circular hairline frames, passport stamps, postmarks,
  ticket stubs and dashed route lines are the recurring motifs.
- Illustrations are original flat SVG with ink outlines and pine/olive bodies plus crimson/ochre
  accents; decorative SVGs are `aria-hidden`.
- Photography, when used, is warm duotone/olive-cream, framed like a postcard/gallery plate, with
  credits in `docs/design/image-credits.md`. Never hotlink social-media CDN images.
- Motion is restrained: reveals, a slow marquee, gentle hover lift/tilt. Respect
  `prefers-reduced-motion` for every non-essential animation.
- One `h1` per page, numbered sections (`01 — …`), generous margins on desktop, compact on mobile.

**Accessibility.** Semantic landmarks, visible focus states, keyboard-operable menus, accordions
and forms, `aria-live` for async form feedback, WCAG AA contrast, descriptive link text,
`prefers-reduced-motion` respected. Do not remove the skip link. Illustrations must never be the
only carrier of meaning.

**Performance.** No new runtime libraries for effects; use CSS and small client components. No
external requests at runtime: no CDN fonts, no analytics, no third-party scripts, no map iframes
(the map is an illustrated card linking out). Preload only what the hero needs. All assets are
static and cacheable.

**i18n.** Add a key to all three catalogues at once and run `pnpm check:i18n`. Preserve ICU
placeholders and array lengths across locales. Metadata must be locale-specific and include
canonical + hreflang alternates. Route slugs live in `src/content/pages.ts` (language-independent);
page copy lives under `pages.*`, `destinationPages.*`, `aboutPage.*`, `contactPage.*`,
`privacyPage.*` in the catalogues.

**SEO.** Per-locale `title`/`description`/Open Graph/Twitter metadata, `hreflang` alternates,
`sitemap.xml` with localized alternates, `robots.txt`, `manifest.webmanifest`, JSON-LD
`TravelAgency` with verified contact data on home/contact. No fake aggregate ratings in structured
data.

**Security and privacy.** No cookies, analytics or server storage. The chosen language lives in
the URL. The enquiry form composes an e-mail in the browser (`mailto:` / copy), so nothing is
submitted to a server. Never commit secrets; deployment credentials live outside the repository
(`~/.config/rubens/vercel-token`, never printed).

**Git.** Work is committed in **atomic, revertible commit blocks** in English: split
multi-feature tasks into independent logical commits (design system, content catalogues, home
sections, inner pages, documentation, deployment) so any change can be discarded via
`git revert <sha>`. Every commit must leave the codebase building and passing `pnpm check` on its
own. Do not commit `.next`, `node_modules`, `.env*`, `.cache`, local screenshots or generated test
output. The repository is standalone locally at `web/rubens`.

**Commit trailers.** Every commit authored by an AI agent must end with two Git trailers, after a
blank line:

```
Agent: <harness name>
Model: <model id>
```

For this project the harness is `DeepSeek Harness` and the model id is `deepseek-flash` (the model
reported by the Agent Team runtime). Use the actual values for future sessions
(e.g. `Agent: Claude Code` / `Model: claude-sonnet-4-5`). Do not duplicate trailers when amending.
Trailers are the final block of the message; never put a signature after them.

**Deployment (Vercel).** Follow [docs/ops/vercel-deployment.md](docs/ops/vercel-deployment.md):
deploy from the repository with the Vercel CLI/token stored outside the repo, or push to
`origin main` once Git integration is connected. Never print, log or commit tokens. After
deploying, verify HTTP 200 for `/ru`, `/be`, `/en` and every new route, check the localized
metadata and the OG images.

## Documentation map

- `docs/specs` — behaviour and acceptance criteria for each feature.
- `docs/decisions` — architecture decision records (context, decision, consequences).
- `docs/design` — visual language, typography, illustrations, ornaments, image credits.
- `docs/content` — verified business data, translation policy, glossary, content inventory.
- `docs/qa` — verification reports and production screenshots.
- `docs/ops` — GitHub/Vercel deployment runbook.

Update the relevant spec and add an ADR when changing behaviour, content policy, visual language or
infrastructure.
