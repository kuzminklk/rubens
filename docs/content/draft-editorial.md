# Editorial draft and review notes — Rubens

Status: working document (editorial support, not a copy source). Canonical strings live in
[`messages/ru.json`](../../messages/ru.json) (Lead-authored, frozen) and its be/en mirrors.
This file keeps the editorial reasoning, alternative variants and review notes that did not
belong in the catalogue: useful when the designer wants a shorter hero line, when the Lead
decides to reword a section, or when a native editor reviews the Belarusian.

Related: [translation notes](translation-notes.md) · [content inventory](content-inventory.md)
· [business data](business-data.md) · [design brief](../design/brief.md).

## 1. Concept calibration

- **Line:** «Рубенс — искусство путешествовать» / «Рубенс — мастацтва вандраваць» /
  "Rubens — the art of travel".
- **Source of the line:** the agency's own public signature «@rubens_tour_by — искусство
  отдыха». Our line extends it from "rest" to "travel", which is a natural, honest stretch:
  selection, documents, support — the craft behind a journey.
- **What the concept is:** a small Volkovysk agency as a curator of journeys. Art-gallery
  calm + travel-journal warmth. The painter's name is a creative frame only — no art-history
  claims, no museum language about the agency itself.
- **What the concept is not:** luxury travel club, art gallery, booking portal, "premium"
  agency. Do not use «премиум», «эксклюзив», «VIP», "luxury", "bespoke" in copy.

## 2. Hero line variants (for design/typography testing only)

The frozen catalogue uses:

- RU: «Искусство» / «путешествовать» + lead «Подбираем туры по всему миру…»;
- BE: «Мастацтва» / «вандраваць»;
- EN: "The art" / "of travel".

If the designer needs a shorter or longer split for the display lockup, these variants keep
the same meaning and the same number of characters ballpark:

| Variant | RU | BE | EN |
| ------- | -- | -- | -- |
| A (current) | Искусство / путешествовать | Мастацтва / вандраваць | The art / of travel |
| B (agency first) | Маленькое агентство / большое путешествие | Невялікае агенцтва / вялікае падарожжа | A small agency / a big journey |
| C (places) | Путешествие / начинается здесь | Падарожжа / пачынаецца тут | The journey / starts here |
| D (curatorial) | Куратор / ваших путешествий | Куратар / вашых падарожжаў | A curator / of your journeys |

Recommendation: keep A. B repeats the manifesto ("Маленькое агентство. Большой мир."), and
"куратор" is only good if the visuals carry the gallery frame — otherwise it sounds
pretentious for a local agency. Whatever is chosen, only the Lead edits `ru.json`; be/en
follow.

## 3. Manifesto — alternative passages

The frozen manifesto is two short paragraphs: recognition ("know you by name, remember what
you love") and process ("listen first, then choose, stay until home"). Keep that structure.
If it needs to be shorter for the layout, these sentences can be dropped without losing facts:

- from `body1`: "тихий пляж или шумный город, палатку под звёздами или отель с завтраком на
  террасе" — illustrative list, not factual;
- from `body2`: "и остаёмся рядом до самого возвращения домой" — repeated by `why.items[05]`
  and `process.steps[03]`.

Do not cut both — the "we stay in touch" promise is a genuine differentiator for a small
agency.

## 4. Why-us and process — evidence mapping

Each claim in `why.items` must be traceable:

| Item | Claim | Evidence / caveat |
| ---- | ----- | ----------------- |
| 01 | Since 2012 | ЕГР registration 2012 — verified |
| 02 | One manager end-to-end | Small agency model; owners should confirm it is how they work |
| 03 | Documents, visas, insurance | Public agency posts and profile description; visa process is separate |
| 04 | Office in the centre, ТЦ «Пассаж» | Verified address (Zholudeva 5) |
| 05 | Different options, decision stays with the client | Service positioning, matches "helps choose" in public profile |
| 06 | In touch during the trip | Standard practice; no 24/7 promise — do not imply it |

`process.steps[].duration` values (`10–20 минут`, `1–2 дня`, `по маршруту`, `вся поездка`) are
typical rhythms, not SLA promises. If the owners object, they can become "обычно 10–20 минут"
/ "usually 1–2 days" without changing the layout.

## 5. FAQ — safe answers checklist

- No price ranges, no "from" amounts, no discounts, no "cheapest".
- No guarantee of visa approval; say "help to prepare", "timelines depend on the embassy".
- No promise that a refund is always possible; say "depends on the operator and airline".
- Emergency answer points to insurance and emergency services; the agency helps with contacts.
- Children answer offers family hotels and excursions; no list of specific hotels.

These are already in the frozen catalogue — keep them when editing.

## 6. Excursion copy — rationale

Local excursions are the agency's home ground and a differentiator for a Volkovysk site:

1. **Волковыск с историей** — walking tour; Swedish Hill, old quarters, church, museum. No
   dates, no ticket price.
2. **Красносельские меловые карьеры** — the district's most photogenic place; "quite close".
3. **Гродно: замки и набережная** — Old/New castles, Kolozha church, coffee on the embankment.
4. **Мир и Несвиж** — two castles in one trip; 1–2 days as a group.
5. **Беловежская пуща** — bison, ancient forest, nature museum; 1–2 days as a group.
6. **Августовский канал** — locks, water, summer walk; seasonal, 1 day.

Tags/meta are deliberately short: «Пешком», «Природа», «Один день», «Классика», «Лето»;
«1 день · из Волковыска», «1–2 дня · группой», «1 день · сезонно». In BE: «Пешкі», «Прырода»,
«Адзін дзень», «Класіка», «Лета»; «1 дзень · з Ваўкавыска», «1–2 дні · групай», «1 дзень ·
сезонна». In EN: "On foot", "Nature", "A day out", "Classic", "Summer"; "1 day · from
Volkovysk", "1–2 days · as a group", "1 day · seasonal".

These are advisory: the exact programme, dates and price are confirmed by the manager.

## 7. Local Volkovysk block — tone notes

- The block is a local, human invitation, not a tourist-board list. Keep three named places
  (Krasnoselsk quarries, Swedish Hill, Grodno and Mir) — enough to signal local knowledge.
- "Мы живём здесь и любим этот край" is the agency's own voice; it is positioning, not a
  verified claim, and it is acceptable for a family agency that has worked in the town since
  2012.
- Do not add distances/times that the owners have not confirmed; the current "в паре часов от
  Волковыска" (Grodno/Mir) is a safe approximation, but if the owners give exact hours, they
  can replace it.

## 8. Destination intros — review notes

- Season/duration/best-for lines are advisory market knowledge, not dated offers. Keep the
  `note` disclaimers in all six pages.
- Turkey flights — resolved: ru now says "перелёт из Минска" (Grodno airport has no scheduled
  passenger flights); be/en mirror it.
- Egypt "visa on arrival for tourists" — keep "точные правила подтверждаем на дату поездки".
- Poland "help with visa and documents" — confirmed service (public posts and profile).
- Georgia "no visa for Belarusian citizens on short trips" — true; keep the date-of-travel
  caveat.
- Europe by coach and Belarus: no operator names, no departure dates, no prices.
- Keep "Беларусь" pages without the word «экскурсия» in the H1 (the H1 is the country name);
  excursions live in their own hub.

## 9. CTA and microcopy

- Primary CTA everywhere: «Подобрать путешествие» / «Падабраць падарожжа» / "Find my journey".
  It is an intention, not a purchase — no "book now", "buy", "reserve your spot".
- Secondary: «Смотреть направления» / «Глядзець кірункі» / "Browse destinations".
- Contact CTA: «Связаться с нами» / «Звязацца з намі» / "Get in touch".
- Phone CTA: «Позвонить» / «Пазваніць» / "Call us".
- Form: «Подготовить письмо» / «Падрыхтаваць ліст» / "Prepare the e-mail" — describes what
  happens (the browser composes an e-mail), never "send".
- Avoid "Отправить" / "Send" in the form; data is not sent to the server.
- 404: playful but not flippant; it keeps the travel frame and offers a way back.

## 10. Do-not-write list

- Prices, "от … BYN", discounts, "горящие туры" as a promise (only as a meta keyword if ever
  needed), "дешёвые туры", "скидки", "акция".
- "Широкий выбор", "незабываемые впечатления", "море позитива", "лучшие цены",
  "индивидуальный подход" (as a standalone cliché).
- "Надёжный туроператор", "лицензия", "сертификат", "страховой партнёр" unless the owners
  provide proof.
- Invented reviews, names, photos of clients, "более N клиентов", star ratings.
- Dated departures like "01–08.01.2027" — these may exist on social media but never as a site
  promise.
- English: "best-kept secret", "unforgettable", "once-in-a-lifetime", "unleash", "seamless",
  "curated experiences" (curation is the visual frame, not an English sales phrase).
- Belarusian: «шоп-туры» stays hyphenated; no «падарожнічаць» overuse — `вандраваць` is the
  signature verb; no «агенцыя», «готель», «магазин», «отзыв».

## 11. RU improvements — closed

All five copy improvements were approved by the Lead, applied to `ru.json` on 2026-12-07 and
mirrored into be/en: Turkey flight claim (Minsk only), Viber instead of Viber/WhatsApp, third
mobile in FAQ 10 and `pages.contact.intro`, trimmed tours/Georgia meta descriptions, and
`durationLabel` «Длительность» (be «Працягласць», en "Duration"). See
[translation notes §12](translation-notes.md#12-source-copy-issues-reported-to-the-lead) for
the closed tracker.

## 12. Editorial follow-ups

- After the designer freezes display typography, verify the longest headings and `titleAccent`
  concatenations fit: «Маленькое агентство.» + «Большой мир.», «Надёжно, по-человечески,» +
  «по делу», «Расскажите, куда» + «хочется», «Надзейна, па-чалавечы,» + «па сутнасці»,
  "Reliable, human," + "and practical", "Tell us where" + "you dream of".
- Native Belarusian proofread before launch; pay special attention to ў/ў prepositions and the
  apostrophe words (`з’явіўся`, `кар’еры`, `сям’і`).
- If real client reviews or photography are provided later, update `business-data.md` and the
  privacy/photo-credit policy first, then copy — never add review quotes without permission.
