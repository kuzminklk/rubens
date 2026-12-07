# Content inventory — Rubens website

Status: complete for the 2026-12-07 catalogue. Owner: content. Last updated 2026-12-07.
Related: [translation notes](translation-notes.md) · [verified business data](business-data.md)
· [`messages/ru.json`](../../messages/ru.json) (source) · design direction in
[`docs/design/brief.md`](../design/brief.md).

This is the page-by-page map of every user-facing string: where it lives, what it is, and how
reliable it is. It is the checklist for the frontend workstream ("is every block wired to a
message key?") and for the owners' review ("is every fact confirmed?").

## Status legend

| Mark | Meaning |
| ---- | ------- |
| ✅ verified | Backed by a public source in [business-data.md](business-data.md); may go live as is. |
| 🟡 advisory | Direction/format copy — "we can arrange this", not a dated commitment. Owners should confirm the list before launch. |
| ⏳ to confirm | Public source exists but the owners must confirm before launch (Saturday hours, second mobile, Instagram handle, team roles). |
| ⚪ placeholder | Copy exists, but a visual asset, link or integration is still missing (images, OG, map card, JSON-LD). |

Language-independent data lives in code, not in the catalogues:

- `src/lib/site.ts` — brand names, phones (`+375336544440`, `+375151244440`), city phone,
  e-mail, address variants (ru/be/en), UNP, legal names, URL, Instagram/VK links, map URL,
  coordinates, credit links. Contact facts must match [business-data.md](business-data.md).
- `src/content/pages.ts` — route constants and slugs: 6 destination slugs, 6 excursion ids,
  6 format ids, hub paths; illustrations are mapped here too.
- `src/lib/seo.ts` — canonical/hreflang/OG metadata builder (Lead-owned).
- All prose, labels, titles, descriptions, FAQ, form options and error messages — only in
  `messages/{ru,be,en}.json`.

## Routes and copy sources

| Route | Page | Message sections |
| ----- | ---- | ---------------- |
| `/{locale}` | Home | `meta`, `hero`, `marquee`, `manifesto`, `formats`, `destinations`, `why`, `process`, `local`, `faqTeaser`, `ctaBand` |
| `/{locale}/tours` | Tours hub | `pages.tours`, `toursPage` (+ shared `formats`, `destinations`, `common`) |
| `/{locale}/destinations` | Destinations hub | `pages.destinations`, `destinationsPage`, `destinationPages.*` |
| `/{locale}/destinations/{slug}` | Six destination pages | `destinationPages.{turkey,egypt,poland,georgia,europe-by-bus,belarus}`, `destinations.*` labels |
| `/{locale}/excursions` | Excursions hub | `pages.excursions`, `excursionsPage` |
| `/{locale}/about` | About | `pages.about`, `aboutPage` |
| `/{locale}/faq` | FAQ | `pages.faq`, `faq` (10 items) |
| `/{locale}/contact` | Contact | `pages.contact`, `contactPage` |
| `/{locale}/privacy` | Privacy policy | `pages.privacy`, `privacyPage` (6 sections) |
| unknown route | 404 | `notFound` |
| every page | Header / nav / language switcher | `common`, `nav`, `a11y` |
| every page | Footer | `footer`, `pages.*` labels |

Metadata pattern: `meta.title`/`meta.description` for the home page; `pages.{route}.title` +
`pages.{route}.intro` for hubs; `destinationPages.{slug}.title` + a meta description built from
`.intro`/`.tagline`. Titles ≤60 chars, descriptions ≤160 chars (two RU intros exceed it — see
[translation notes §12](translation-notes.md#12-source-copy-issues-reported-to-the-lead)).

## Global chrome

| Block | Keys | Content | Status |
| ----- | ---- | ------- | ------ |
| Brand / base facts | `common.brand`, `.brandLatin`, `.tagline`, `.since`, `.city` | «Рубенс» / "Rubens"; «Искусство путешествовать»; «с 2012 года»; «Волковыск, Беларусь» | ✅ verified |
| CTA labels | `common.cta*`, `.copy`, `.copied`, `.close`, `.menu`, `.loading`, `.external`, `.learnMore` | Buttons and UI labels used across pages | ✅ |
| Navigation | `nav.*` | Home, Tours, Destinations, Excursions, About, FAQ, Contact, language/phone labels | ✅ |
| Accessibility | `a11y.*` | Skip link, landmarks, mobile menu, breadcrumbs, form status, map link, back-to-top | ✅ |
| Footer | `footer.*` | Description, navigation/contacts/legal/social labels, hours, address short, legal name + UNP, privacy link, rights (`{year}`), credit to Digital Belarus | ✅ verified facts; 🟡 description |
| Not found | `notFound.*` | 404 title, playful travel line, two CTAs | ✅ |

## Home page

| Block | Keys | Content | Status |
| ----- | ---- | ------- | ------ |
| Hero | `hero.eyebrow`, `.titleLine1`, `.titleLine2`, `.description`, `.primaryCta`, `.secondaryCta`, `.note`, `.stampText`, `.scroll` | «Искусство / путешествовать»; small agency in the centre of Volkovysk; selection + documents + support; since 2012; scroll hint | ✅ (since 2012 verified; "centre of Volkovysk" matches the «Passage» office) |
| Marquee | `marquee.items` (10) | Turkey, Egypt, Poland, Georgia, Europe, Belarus, beach holidays, excursions, shopping trips, visas and documents | 🟡 direction list, advisory; owners must confirm the final list |
| Manifesto | `manifesto.index/label/titleLine1/titleLine2/body1/body2/signature/signatureRole/aside` | "A small agency. A big world." — listening before selecting, staying in touch | 🟡 brand narrative, no factual claims |
| Formats | `formats.index/label/title/titleAccent/intro/note/items[6]` | Beach, coach, excursion, shopping, health/resort, tailor-made; each with title, text, tag | ✅ format names are generic; 🟡 offer list advisory |
| Destinations preview | `destinations.index/label/title/titleAccent/intro/note/viewAll/seasonLabel/formatLabel/requestCta/backToAll` | "Not a catalogue but a map of our possibilities"; labels for the six cards | 🟡 advisory; card copy from `destinationPages` |
| Why us | `why.index/label/title/titleAccent/intro/items[6]` | Since 2012, one manager, documents without panic, office in the centre, guidance not pressure, with you on the road | ✅ verified facts (2012, office, one-manager service model) |
| Process | `process.index/label/title/titleAccent/intro/steps[4]` | Tell us → we find options → documents → you travel; with durations (`10–20 минут`, `1–2 дня`, `по маршруту`, `вся поездка`) | 🟡 service description; durations are the agency's typical rhythm, owners should confirm |
| Local / Volkovysk | `local.index/label/title/titleAccent/intro/body/places[3]/cta/note` | Volkovysk area: Krasnoselsk chalk quarries, Swedish Hill, Grodno and Mir; CTA to excursions | ✅ landmarks verified as real places; 🟡 "we live here" is the agency's own positioning (Latushko family is local) |
| FAQ teaser | `faqTeaser.index/label/title/titleAccent/intro/more/items[3]` | Cost of selection, office without appointment, visa help — links to full FAQ | ✅ |
| CTA band | `ctaBand.kicker/title/titleAccent/text/primary/secondary/note` | "Tell us where you dream of" — call/write/office, no obligation | ✅ (hours context in note) |

## Tours hub (`/{locale}/tours`)

| Block | Keys | Content | Status |
| ----- | ---- | ------- | ------ |
| Page head | `pages.tours.title/intro`, `toursPage.title/intro/heroEyebrow/heroTitle/heroTitleAccent/heroLead/heroAside` | "Tours built around you", individual selection, trusted operators | ✅/🟡 |
| Formats | `toursPage.formatsTitle/formatsIntro` + `formats.items` | Shared format grid | 🟡 advisory |
| What we take care of | `toursPage.includedTitle/included[4]` | Destination and hotel choice, documents and visas, booking and payment, support before/after | ✅ service description |
| Request band | `toursPage.requestTitle/requestText/requestNote/destinationsLink` | "Selection is free and comes with no obligation" | ✅ |

## Destinations hub (`/{locale}/destinations`)

| Block | Keys | Content | Status |
| ----- | ---- | ------- | ------ |
| Page head | `pages.destinations.*`, `destinationsPage.title/intro/heroEyebrow/heroTitle/heroTitleAccent/heroLead/heroAside/note` | Six directions, "a map of possibilities", availability on request | 🟡 advisory, no dates/prices |
| Cards | six `destinationPages.*` (title, tagline, intro, season, duration, bestFor, highlights ×4) | Destination cards + hub links | 🟡 advisory |
| Labels | `destinations.seasonLabel`, `.formatLabel`, `.durationLabel`, `.bestForLabel`, `.requestCta`, `.viewAll`, `.backToAll` | Small labels above card values | ✅ |

## Destination pages ×6

Each page has 13 strings: `title`, `tagline`, `intro`, `season`, `duration`, `bestFor`,
`highlights[4]`, `body1`, `body2`, `note`.

| Slug | RU title | Content focus | Facts used | Status |
| ---- | -------- | ------------- | ---------- | ------ |
| `turkey` | Турция | Beach classic; May–October; Antalya/Kemer/Bodrum; 3–5★, all-inclusive; no visa | Season, resorts, hotel categories are general market facts; flights are from Minsk (Grodno claim fixed in ru and all locales) | 🟡 advisory |
| `egypt` | Египет | Red Sea year-round; Hurghada/Sharm; Cairo/pyramids/Khan el-Khalili; St Catherine's + Mt Moses; visa on arrival for tourists | Agency has a documented Egypt bus-excursion history | 🟡 advisory |
| `poland` | Польша | Białystok, Warsaw, Gdańsk; shopping trips; 1–4 days; visa needed; document help | Shop tours to Białystok confirmed by agency's own posts | ✅ offer format confirmed; 🟡 schedule advisory |
| `georgia` | Грузия | Tbilisi, Kakheti, Batumi, Kazbegi; April–September; visa-free for Belarusians on short trips | General rules of entry reported by the source; "exact rules confirmed on the travel date" | 🟡 advisory |
| `europe-by-bus` | Европа на автобусе | Prague/Vienna/Budapest/Kraków; coach format; visa required; route depends on group | Generic coach-tour description | 🟡 advisory |
| `belarus` | Беларусь | Mir, Nesvizh, Grodno, Białowieża Forest, Volkovysk area; 1–3 days; no visa/passport | Local landmarks are real; group trips around Belarus confirmed by January 2026 social posts | ✅ local facts; 🟡 programme advisory |

All destination pages end with a `note` that repeats: directions are a guide, availability,
dates and price are confirmed after consultation. Do not add fixed prices, star ratings of
specific hotels, or dated departures.

## Excursions hub (`/{locale}/excursions`)

| Block | Keys | Content | Status |
| ----- | ---- | ------- | ------ |
| Page head | `pages.excursions.*`, `excursionsPage.title/intro/heroEyebrow/heroTitle/heroTitleAccent/heroLead/heroAside/itemsTitle/itemsIntro/note` | A day out or more; short trips near and far; schedule changes with the season | 🟡 advisory |
| How it works | `excursionsPage.howTitle/howSteps[4]` | Choose → clarify programme → form the group → set off | ✅ |
| Excursion cards | `excursionsPage.items[6]` — `{title, text, tag, meta}` in `EXCURSIONS` order | Volkovysk walking tour, Krasnoselsk chalk quarries, Grodno castles + embankment, Mir and Nesvizh, Białowieża Forest, Augustów Canal | 🟡 advisory; real places ✅; tags «Пешком/Природа/Один день/Классика/Лето» and meta «1 день · из Волковыска» etc. must match availability |
| CTA | `excursionsPage.ctaTitle/ctaText` | Custom programme for a group/family/guests | ✅ |

## About (`/{locale}/about`)

| Block | Keys | Content | Status |
| ----- | ---- | ------- | ------ |
| Page head | `pages.about.*`, `aboutPage.title/intro/heroEyebrow/heroTitle/heroTitleAccent/heroLead/heroAside` | People who travel with you; small team; ООО «Рубенс», UNP, registered 2012 | ✅ verified legal data |
| Story | `aboutPage.storyTitle/story[3]` | Agency since 2012, seaside/excursions/shopping/Belarus, trusted operators, local knowledge | ✅ 2012 + services; 🟡 narrative |
| Values | `aboutPage.valuesTitle/values[4]` | Care over speed, honesty about price and terms, details matter, we are here | 🟡 positioning, no invented claims |
| Team | `aboutPage.teamTitle/teamIntro/team[2]` | Mariya Latushko (tourism, service, design) and Yevgeni Latushko (tours and support, 14+ years) | ⏳ names/roles from public Instagram bios; owners should confirm the published roles and 14-year figure |
| How we work | `aboutPage.introTitle/introParagraphs[2]` | Office/call/write → questions → options with prices and terms → documents/visa/insurance support | ✅ |
| Legal | `aboutPage.legalTitle/legalNote` | Legal details available by phone/in the office | ✅ (data in `site.ts`/business-data) |

## FAQ (`/{locale}/faq`, 10 items)

`faq.index/label/title/titleAccent/intro/more/moreLink/items[10]`. Every answer is
policy-checked: no prices, no fixed timelines, no promises beyond selection, documents help
and support.

| # | Question | Facts / policy used | Status |
| - | -------- | ------------------- | ------ |
| 1 | How to choose a tour? | Process description | ✅ |
| 2 | What do a tour and the agency's service cost? | Price depends on destination/season/hotel/dates/operator; selection is part of the work | ✅ no prices |
| 3 | How to book and pay? | Operators' booking flow; terms fixed before confirmation | ✅ |
| 4 | Do I need a visa? | Turkey/Egypt/Georgia/Belarus: no visa or on arrival; Poland/EU: Schengen; exact rules checked on the date | ✅ general rules |
| 5 | Which documents are needed? | Passport, insurance, destination-specific docs, application form/photo for visa countries | ✅ |
| 6 | What if plans change? | Transfer/refund depends on operator and airline terms | ✅ |
| 7 | Can I travel with children? | Family hotels, flights, excursions; ages considered | 🟡 service promise; owners should confirm child-friendly selection as a routine offer |
| 8 | Do you work only with travellers from Volkovysk? | Based in Volkovysk, helps other towns by phone/e-mail/messages | ✅ |
| 9 | What if something happens during the trip? | Phone support; operator/hotel/flight contacts; insurance and emergency services | ✅ |
| 10 | How to book a consultation? | Three phones (+375 33 654-44-40, +375 1512 4-44-40, +375 33 617-44-40), e-mail, office, site form | ✅ |

## Contact (`/{locale}/contact`)

| Block | Keys | Content | Status |
| ----- | ---- | ------- | ------ |
| Page head | `pages.contact.*`, `contactPage.title/intro/heroEyebrow/heroTitle/heroTitleAccent/heroLead/heroAside` | Address, phones, three phone numbers, form; opening hours | Address ✅ per ЕГР; hours ⏳ confirm Saturday |
| Address | `contactPage.addressTitle/addressValue/addressNote` | г. Волковыск, ул. Жолудева, 5, ТЦ «Пассаж»; 231900, Гродненская область, Беларусь | ✅ verified (address conflict documented) |
| Hours | `contactPage.hoursTitle/hoursValue/hoursValue2/hoursNote` | пн–пт 10:00–18:00; сб 11:00–15:00; вс выходной; перерыв 14:00–15:00 | ⏳ district list + relaxby; owners confirm Saturday |
| Phones | `contactPage.phoneTitle/phoneNote`, `channels[4]` | +375 33 654-44-40; +375 1512 4-44-40; +375 33 617-44-40; rubens.2012@mail.ru; Viber | ✅ shipped; second mobile ⏳ owners should confirm; no WhatsApp claim |
| E-mail / social | `emailTitle/emailNote/socialTitle/socialNote` | rubens.2012@mail.ru; Instagram, VK | ⏳ IG handle status (business-data) |
| Map | `mapTitle/mapNote/mapCta` | Office in the centre near the town park; link to Yandex Maps (illustrated card, no iframe) | ✅ link; ⚪ illustration |
| Enquiry form | `formTitle/formIntro/formName/formNamePlaceholder/formContact/formContactPlaceholder/formFormat/formFormatPlaceholder/formFormatOptions[7]/formDates/formDatesPlaceholder/formMessage/formMessagePlaceholder/formSubmit/formCopy/formCopied/formError/formPrivacy/formAlternative/subject` | Client-side e-mail composition; no server; success/fallback messages | ✅ product-accurate; needs frontend wiring |

## Privacy (`/{locale}/privacy`)

`privacyPage.title/intro/updated/sections[6]` — who we are, what data we receive, how it is
used, cookies and analytics, your rights, changes. All statements are product-accurate for a
static site: no cookies, no analytics, no server storage, language in the URL; the form
composes an e-mail in the browser. Status ✅ (legal review by owners recommended).

## 404

`notFound.code/title/description/cta/secondary` — «Страница уехала» travel pun, link back home
and to tours. Status ✅.

## Verified facts used on the site

| Fact | Where it appears | Source / status |
| ---- | ---------------- | --------------- |
| Legal name, UNP, registered 2012 | `aboutPage`, `footer`, `privacyPage` | ЕГР ✅ |
| Address: Zholudeva 5, ТЦ «Пассаж», 231900 | contact, footer, privacy, FAQ | ЕГР + district list ✅ |
| Phones: +375 33 654-44-40, +375 1512 4-44-40 | contact, footer, FAQ | checko.ru, district list ✅ |
| Second mobile +375 33 617-44-40 | contact channels, contact intro, FAQ 10 | district list ✅ shipped; owners should confirm current |
| E-mail rubens.2012@mail.ru | contact, footer, privacy, FAQ | checko + district list ✅ |
| Hours (Mon–Fri 10–18, Sat 11–15, lunch 14–15) | contact, footer, FAQ | district list ⏳ to confirm Saturday |
| Agency since 2012 | hero, manifesto, why, about, footer | ЕГР ✅ |
| Team: Mariya and Yevgeni Latushko | about | public Instagram bios ⏳ confirm roles |
| Directions/formats offered | tours, destinations, excursions | public social posts + owner brief 🟡 advisory |
| Yandex Maps rating 4.4 / 19 ratings | **not used in copy** | recorded in business-data; needs re-check on launch day before any use |

Not used and must not be invented: prices, discounts, star ratings of the agency, review
quotes, licences, certificates, exact tour dates, "hundreds of clients", "best in Belarus",
insurance/operator partnership names.

## Placeholder and missing-asset register (outside content scope)

| Item | Owner | Notes |
| ---- | ----- | ----- |
| Per-locale OG images `public/og/{ru,be,en}.png` | designer | referenced by `src/lib/seo.ts`; must exist before deploy |
| Brand illustrations (bus, suitcase, compass, sun, pyramids, mountains, deer, postcard, castle, bird) | designer | decorative, `aria-hidden`; excursion/destination art mapping in `src/content/pages.ts` |
| Favicon/app icons, manifest | designer | brand assets |
| Map card illustration + outbound Yandex Maps link | frontend | static illustrated card; no iframe |
| JSON-LD `TravelAgency` schema | Lead/frontend | verified data only; no aggregate rating |
| `sitemap.xml` / `robots.txt` / `manifest.webmanifest` | Lead/frontend | routes and locale alternates |
| Sitemap/hreflang metadata wiring | Lead | `pageMetadata()` uses the strings listed above |
| `alt` text for any non-decorative photography | designer/content | if photos are added, captions/credits go to `docs/design/image-credits.md`; no social CDN hotlinks |
| Native proofread of `be.json` | content/owners | recommended before launch |

## Content QA status (2026-12-07, final)

- `pnpm check:i18n` / `node scripts/check-i18n.mjs` → in sync, 532 strings per locale,
  25 sections; `be.json` / `en.json` prettier-clean; JSON valid.
- All routes above have copy; no TODO/lorem strings; no empty strings; all metadata
  titles ≤60 and descriptions ≤160.
- Source fixes approved by the Lead and applied to `ru.json`, then mirrored into be/en:
  Turkey flight claim (Minsk only), Viber-only phone note, third mobile in FAQ 10 and
  `pages.contact.intro`, trimmed tours/Georgia meta descriptions, `durationLabel`
  «Длительность» → be «Працягласць», en "Duration".
- Open factual confirmations: Saturday hours, second mobile (shipped, confirm current),
  Instagram handle, team roles, definitive 2027 directions list. Native-speaker proofread
  of `be.json` remains a pre-launch recommendation.
- No copy issues remain open against `ru.json`; see
  [translation notes §12](translation-notes.md#12-source-copy-issues-reported-to-the-lead)
  for the closed tracker.
