# Translation notes — «Рубенс» / «Rubens»

Status: complete for the 2026-12-07 catalogue (532 strings × 3 locales).
Owner: content. Source of truth: [`messages/ru.json`](../../messages/ru.json) (authored and
frozen by the Lead). Translated catalogues: [`messages/be.json`](../../messages/be.json),
[`messages/en.json`](../../messages/en.json). Related:
[verified business data](business-data.md) · [content inventory](content-inventory.md).

This document is the translation policy, glossary and quality bar for the three message
catalogues of the Rubens website. It records how Russian source copy becomes literary
Belarusian and idiomatic British English without changing facts, structure or promises.

## 1. Locale policy

| Locale | File                             | Role                                     | Brand   |
| ------ | -------------------------------- | ---------------------------------------- | ------- |
| `ru`   | [`messages/ru.json`](../../messages/ru.json) | Source catalogue, authored by the Lead  | «Рубенс» |
| `be`   | [`messages/be.json`](../../messages/be.json) | Full literary Belarusian adaptation     | «Рубенс» |
| `en`   | [`messages/en.json`](../../messages/en.json) | Full English adaptation (British-leaning) | "Rubens" |

Rules:

1. **Russian is the source.** Every key is authored in `ru.json`. `be` and `en` mirror its key
   paths, key order, array lengths, order and literal values exactly. There is no runtime
   fallback and no untranslated copy.
2. **Every locale is first-class.** A visitor must be able to read the entire site — home,
   tours, destinations hub and six destination pages, excursions, about, FAQ, contact,
   privacy and 404 — without losing information or tone.
3. **Translations are adaptations, not calques.** Same facts, same promises, same density,
   natural syntax. Do not add claims that are not in `ru.json`; do not drop meaningful detail.
4. **User-facing copy never leaves the catalogues.** New blocks and content arrays are added
   to all three files in the same change. `src/lib/site.ts` keeps only language-independent
   data (phones, address, URL, UNP, coordinates).
5. **Facts stay exact.** Address, phones, e-mail, opening hours, legal name, UNP and the
   "since 2012" date are copied verbatim in meaning from `ru.json`, which follows
   [business-data.md](business-data.md). Never invent prices, ratings, reviews, licences,
   team members or tour dates.
6. **The site sells selection, not a fixed catalogue.** Availability and price are always
   "confirmed after consultation". Directions are advisory. Keep the disclaimers in
   `formats.note`, `destinations.note`, `destinationPages.*.note`, `destinationsPage.note`,
   `excursionsPage.note`.
7. **The enquiry form is client-side only.** The form composes an e-mail in the browser
   (`mailto:`/copy); the privacy text must keep saying that no data is sent to a server.
8. **Metadata is copy.** Every `pages.*.intro` and `destinationPages.*` becomes a meta
   description; `meta.*`/`pages.*.title` become titles. Keep titles ≤60 and descriptions
   ≤160 characters where possible.

### Workflow when the Russian source changes

1. The Lead updates `messages/ru.json` (and announces the change).
2. Content mirrors the change into `be.json` and `en.json` — same paths, same array lengths,
   translated values; language-independent literals copied verbatim.
3. Run `pnpm check:i18n` (equivalently `node scripts/check-i18n.mjs`).
4. Re-read the changed string in context (display heading, card height, button width) in all
   three languages; a one-word Russian edit can change the grammar of a Belarusian sentence.
5. Run `npx prettier --check messages/be.json messages/en.json` and the orthography scans in
   [§11](#11-quality-gates).

### Sync history

- **2026-12-07 (initial)** — full catalogue, 503 string leaves, translated into be/en; parity
  green; no untranslated leftovers; brand names and invariants documented.
- **2026-12-07 (v2)** — Lead added the third contact channel
  (`contactPage.channels[2]`: «Мобильный» / +375 33 617-44-40 / `tel:+375336174440`); be
  «Мабільны», en "Mobile". Channels are now 4 (the e-mail channel is the fourth).
- **2026-12-07 (v3)** — Lead added `excursionsPage.items` (6 entries in `EXCURSIONS` order,
  `{title, text, tag, meta}`); translated into be/en with literary Belarusian (Volkovysk,
  Krasnoselsk quarries, Grodno, Mir and Nesvizh, Białowieża Forest, Augustów Canal).
- **2026-12-07 (v4)** — Lead added `destinations.durationLabel` / `destinations.bestForLabel`
  («Сколько» / «Кому подойдёт»); be «Колькі» / «Каму падыдзе», en "Duration" / "Best for".
- **2026-12-07 (v5)** — Lead accepted all five source fixes proposed in §12 and applied them
  to `ru.json`: Turkey intro now says flights from Minsk only; the phone note mentions Viber
  only (no unconfirmed WhatsApp); FAQ 10 and `pages.contact.intro` list the third mobile
  +375 33 617-44-40; the tours and Georgia intros are trimmed under 160 characters;
  `destinations.durationLabel` is now «Длительность». All five were mirrored into be/en in
  the same pass (be «Працягласць», en "Duration"). Second mobile stays shipped per the Lead.
- Current size: **532 string leaves** in each catalogue, 25 top-level sections, parity green.

## 2. Structural contract

The three catalogues are structurally identical:

- identical key paths, nesting and key order; no extra or missing keys;
- identical array lengths and order:
  `marquee.items` 10 · `formats.items` 6 · `destinationPages` 6 slugs × `highlights` 4 ·
  `why.items` 6 · `process.steps` 4 · `local.places` 3 ·
  `faqTeaser.items` 3 · `faq.items` 10 · `toursPage.included` 4 · `excursionsPage.howSteps` 4 ·
  `excursionsPage.items` 6 · `aboutPage.story` 3 · `aboutPage.values` 4 · `aboutPage.team` 2 ·
  `aboutPage.introParagraphs` 2 · `contactPage.formFormatOptions` 7 ·
  `contactPage.channels` 4 · `privacyPage.sections` 6;
- language-independent leaves are copied verbatim in all locales:
  `formats.items[].id`, `excursionsPage.items[].*` has no ids (fixed order),
  numeric strings (`*.index`, `*.num`), `contactPage.channels[].href` and
  `.value`, `contactPage.subject` is translated, phone numbers/e-mail/hours values,
  `footer.creditAuthorLink`, `notFound.code`, `common.brandLatin`;
- the only ICU placeholder is `{year}` in `footer.rights`. Never hard-code the year and never
  add/remove placeholders in translations;
- empty strings are reserved by the parity script for future concept fields; currently no
  catalogue string is empty by design.

The per-locale strings that are allowed to be **byte-identical** to Russian (not missed
translations) are the invariants plus words that are spelled identically in Belarusian:
`Рубенс`, «Беларусь», «Туры», «Шоп-туры», «Меню», «Загрузка», «Статус формы», phone numbers,
e-mail, hrefs, index/num values. Everything else must be genuinely translated. The parity
script does not check prose, so this list is part of human review.

## 3. Brand names and proper nouns

| Context              | ru                              | be                              | en                                |
| -------------------- | ------------------------------- | ------------------------------- | --------------------------------- |
| Brand / site name    | «Рубенс»                        | «Рубенс»                        | Rubens                            |
| Latin brand          | Rubens                          | Rubens                          | Rubens                            |
| Tagline / concept    | Искусство путешествовать        | Мастацтва вандраваць            | The art of travel                 |
| Legal name (short)   | ООО «Рубенс»                    | ТАА «Рубенс»                    | Rubens LLC                        |
| UNP                  | УНП 591407841                   | УНП 591407841                   | UNP 591407841                     |
| Footer legal line    | ООО «Рубенс» · УНП 591407841    | ТАА «Рубенс» · УНП 591407841    | Rubens LLC · UNP 591407841        |
| Address line         | г. Волковыск, ул. Жолудева, 5, ТЦ «Пассаж» | г. Ваўкавыск, вул. Жолудзева, 5, ГЦ «Пасаж» | 5 Zholudeva Street, Passage shopping centre, Volkovysk |
| Postcode / region    | 231900, Гродненская область     | 231900, Гродзенская вобласць     | 231900, Grodno Region             |
| City (brand context) | Волковыск                       | Ваўкавыск                       | Volkovysk                         |

Rules:

- The Belarusian brand is **«Рубенс»** — the Cyrillic spelling does not change. Do not
  transliterate it to «Рубэнс».
- The English brand is **Rubens**, no guillemets in running English copy; legal "Rubens LLC".
- The concept line extends the agency's own public phrasing «@rubens_tour_by — искусство
  отдыха»; keep the art/curation frame, never present the agency as an art institution.
- The city is **Volkovysk** in English on this project (the established English form used in
  `src/lib/site.ts`, `README.md` and metadata). The official Belarusian romanisation
  "Vawkavysk" is used on the sister project *Tourist Volkovysk*; do not mix the two here.
- Do not translate: phone numbers, e-mail address, `@rubens_tour_by`, URLs, UNP, `BYN` if a
  currency ever appears, product names (Viber, WhatsApp, Instagram, VK, Yandex Maps,
  Telegram), `e-mail` (kept in be/en).

### Proper nouns in the catalogue

| Russian                  | Belarusian                   | English                        |
| ------------------------ | ---------------------------- | ------------------------------ |
| Волковыск                | Ваўкавыск                    | Volkovysk                      |
| Волковысский район       | Ваўкавыскі раён              | Volkovysk district             |
| Гродно                   | Гродна                       | Grodno                         |
| Мир                      | Мір                          | Mir                            |
| Несвиж                   | Нясвіж                       | Nesvizh                        |
| Белосток                 | Беласток                     | Białystok                      |
| Беловежская пуща         | Белавежская пушча            | Białowieża Forest              |
| Августовский канал       | Аўгустоўскі канал            | Augustów Canal                 |
| Красносельские мельницы  | Краснасельскія…              | Krasnoselsk…                   |
| Шведская гора            | Шведская гара                | Swedish Hill                   |
| Закопане / Бялка-Татшаньска (not on site) | Закопане / Бялка-Татшаньска | Zakopane / Białka Tatrzańska |
| Турция                   | Турцыя                       | Turkey                         |
| Египет                   | Егіпет                       | Egypt                          |
| Польша                   | Польшча                      | Poland                         |
| Грузия                   | Грузія                       | Georgia                        |
| Европа                   | Еўропа                       | Europe                         |
| Беларусь                 | Беларусь                     | Belarus                        |
| Анталья, Кемер, Бодрум   | Анталья, Кемер, Бодрум       | Antalya, Kemer, Bodrum         |
| Хургада, Шарм-эль-Шейх   | Хургада, Шарм-эль-Шэйх       | Hurghada, Sharm El-Sheikh      |
| Каир, Хан-эль-Халили     | Каір, Хан-эль-Халілі         | Cairo, Khan el-Khalili         |
| монастырь Святой Екатерины| манастыр Святой Кацярыны     | St Catherine's Monastery       |
| гора Моисея              | гара Майсея                  | Mount Moses                    |
| Тбилиси, Кахетия, Батуми, Казбеги | Тбілісі, Кахетыя, Батумі, Казбегі | Tbilisi, Kakheti, Batumi, Kazbegi |
| Прага, Вена, Будапешт, Краков, Варшава, Гданьск | Прага, Вена, Будапешт, Кракаў, Варшава, Гданьск | Prague, Vienna, Budapest, Kraków, Warsaw, Gdańsk |

### People and credit

| Context        | ru                | be               | en              |
| -------------- | ----------------- | ---------------- | --------------- |
| Team member    | Мария Латушко     | Марыя Латушка    | Mariya Latushko |
| Team member    | Евгений Латушко   | Яўгеній Латушка  | Yevgeni Latushko |
| Credit brand   | «Цифровая Беларусь» | «Цыфровая Беларусь» | Digital Belarus |
| Credit author  | Даниил Кузьмин    | Данііл Кузьмін   | Daniel Kuzmin   |
| Credit link    | kuzminklk.vercel.app (unchanged everywhere) | — | — |

The credit brand follows the sister project's own Belarusian spelling **«Цыфровая Беларусь»**
(fixed by its owner), even though the generic adjective is «лічбавы».

## 4. Voice and tone

Common rules for all locales:

- Warm, specific and calm. Short sentences; concrete details instead of adjectives.
- Second person singular collective: ru/be «вы», en "you". Never talk about "users" or
  "customers" in the abstract.
- No exclamation marks, emoji, fake urgency, "широкий выбор", "выгодные цены", "незабываемые
  впечатления" (RU), "unforgettable", "best-kept secret", "supercharge" (EN).
- No invented statistics, reviews, ratings, licences or dated offers.
- The agency is small and human: one manager, an office in the centre, a phone that is
  answered. That is the trust argument — not "hundreds of satisfied clients".
- Travel is curated: listen → select → handle documents → stay in touch. Keep that arc in
  hero, manifesto, process, why-us and CTA copy.

### Russian (source)

Authored by the Lead; understated, warm, slightly dry. Not a translation target, but the
benchmark for meaning. Typographic quotes «…», em dash, no exclamation. Use «вы».

### Belarusian (`be`)

- Literary Belarusian, not a word-for-word calque. Prefer verbs to stacked verbal nouns.
- Correct orthography everywhere: **ў**, **і**, **ё**; no Russian `и`, `щ`, `ъ`.
- Typographic apostrophe `’` (U+2019) after prefixes and before е/ё/ю/я/і:
  `з’явіўся`, `кар’еры`, `сям’і`, `з’ездзіць`, `з’ехаць`.
- Direct address «вы»; capital «Вы» only at the start of a sentence, matching the source.
- Keep sentence length close to the Russian so display headings, cards and buttons keep the
  same rhythm and height.
- Do not overuse participles; write «мы падбіраем» rather than «падбор ажыццяўляецца».
- Months lowercase; `пн–пт`, `сб`, `нядзеля`; 24-hour times.

### English (`en`)

- **British English throughout**: centre, neighbouring, travelling/travellers, programme,
  catalogue, enquiry (never "inquiry"), e-mail, holidays, organise.
- Idiomatic, not literal; keep the same information density as the Russian (do not compress
  a paragraph into a slogan, do not pad).
- Sentence case for headings and labels; capitalise only the first word and proper nouns.
- Contractions allowed sparingly ("Let’s", "we will" is fine too); no US sales vocabulary.
- Use typographic apostrophes `’` and curly double quotes `“…”` in prose; no guillemets in
  English strings.
- "tour selection" / "we select" for подбор тура; "price on request" logic is expressed
  through "we confirm the final price before booking", never with invented amounts.

## 5. Glossary (RU → BE → EN)

| Russian (source)            | Belarusian                  | English                    | Notes |
| --------------------------- | --------------------------- | -------------------------- | ----- |
| турагентство                | турагенцтва                 | travel agency              | «агенцтва», not «агенцыя» |
| агентство                   | агенцтва                    | agency                     | |
| тур                         | тур                         | tour                       | |
| путешествие                 | падарожжа                   | journey / trip             | "journey" for the concept, "trip" for a concrete booking |
| путешествовать              | вандраваць                  | travel                     | agent noun «вандроўнік» = traveller |
| путешественник              | вандроўнік                  | traveller                  | |
| искусство путешествовать    | мастацтва вандраваць        | the art of travel          | concept line |
| подбор (тура)               | падбор (тура)               | selection                  | |
| подберём / подбираем        | падбяром / падбіраем        | we will find / we select   | «падбяром», not «падабяром» |
| направление                 | кірунак                     | destination                | plural «кірункі» |
| формат                      | фармат                      | format                     | |
| экскурсия                   | экскурсія                   | excursion                  | |
| экскурсионный тур           | экскурсійны тур             | excursion tour             | |
| шоп-тур                     | шоп-тур                     | shopping trip              | |
| пляжный отдых               | пляжны адпачынак            | beach holiday(s)           | |
| автобусный тур              | аўтобусны тур               | coach tour                 | British "coach", not "bus tour" |
| санаторий                   | санаторый                   | sanatorium / health resort | EN uses "health resort" in UI |
| оздоровление                | аздараўленне                | wellness                   | |
| индивидуальное путешествие  | індывідуальнае падарожжа    | tailor-made travel         | |
| менеджер                    | менеджар                    | manager                    | |
| офис                        | офіс                        | office                     | |
| консультация                | кансультацыя                | consultation               | |
| бронирование                | браніраванне                | booking                    | avoid «брань» |
| бронировать                 | браніраваць                 | to book                    | |
| оплата                      | аплата                      | payment                    | |
| виза                        | віза                        | visa                       | |
| шенгенская виза             | шэнгенская віза             | Schengen visa              | |
| страховка                   | страхоўка                   | insurance                  | |
| загранпаспорт               | замежны пашпарт             | passport                   | be expands it, then «пашпарт» |
| документы                   | дакументы                   | documents                  | |
| туроператор                 | тураператар                 | tour operator              | |
| группа                      | група                       | group                      | |
| выезд                       | выезд                       | departure                  | |
| поездка                     | паездка                     | trip                       | |
| выходные                    | выхадныя                    | weekend                    | |
| сезон                       | сезон                       | season                     | |
| отель                       | гатэль                      | hotel                      | «гатэль», not «готель» |
| питание                     | харчаванне                  | board                      | |
| всё включено                | «усё ўключана»              | all-inclusive              | keep quotes in RU/BE |
| перелёт                     | пералёт                     | flight                     | |
| аэропорт                    | аэрапорт                    | airport                    | |
| набережная                  | набярэжная                  | embankment / promenade     | |
| замок                       | замак                       | castle                     | |
| усадьба                     | сядзіба                     | manor                      | |
| костёл                      | касцёл                      | church                     | Catholic church |
| церковь                     | царква                      | church                     | Orthodox church |
| музей                       | музей                       | museum                     | |
| природа                     | прырода                     | nature                     | |
| меловые карьеры             | крэйдавыя кар’еры           | chalk quarries             | |
| городище                    | гарадзішча                  | hillfort                   | |
| зубры                       | зубры                       | bison                      | |
| пуща                        | пушча                       | forest / reserve           | Białowieża Forest in EN |
| шлюзы                       | шлюзы                       | locks                      | |
| канал                       | канал                       | canal                      | |
| гид                         | гід                         | guide                      | |
| программа                   | праграма                    | programme                  | British |
| маршрут                     | маршрут                     | route / itinerary          | |
| даты                        | даты                        | dates                      | |
| цена / стоимость            | цана / кошт                 | price / cost               | |
| бесплатный                  | бясплатны                   | free                       | |
| без обязательств            | без абавязацельстваў        | with no obligation         | |
| заявка                      | заяўка                      | request / enquiry          | British "enquiry" |
| форма                       | форма                       | form                       | |
| почта                       | пошта                       | e-mail                     | |
| телефон                     | тэлефон                     | phone                      | |
| городской (номер)           | гарадскі (нумар)            | city number                | |
| мобильный (номер)           | мабільны (нумар)            | mobile                     | |
| соцсети                     | сацсеткі                    | social media               | |
| время работы / часы работы  | час працы                   | opening hours              | |
| перерыв                     | перапынак                   | lunch break                | |
| выходной                    | выхадны                   | closed / day off           | |
| политика обработки данных   | палітыка апрацоўкі даных    | data processing policy     | |
| cookies                     | кукі                        | cookies                    | be localises, en keeps English |
| аналитика                   | аналітыка                   | analytics                  | |
| браузер                     | браўзер                     | browser                    | |
| сервер                      | сервер                      | server                     | |
| мессенджер                  | месенджар                   | messenger                  | |
| сайт / страница             | сайт / старонка             | website / page             | |
| главная                     | галоўная                    | home                       | |
| вопросы                     | пытанні                     | FAQ / questions            | nav label |
| контакты                    | кантакты                    | contact                    | |
| о нас                       | пра нас                     | about                      | |
| направление (раздел)        | кірункі                     | destinations               | |
| экскурсии (раздел)          | экскурсіі                   | excursions                 | |
| язык сайта                  | мова сайта                  | site language              | |
| меню                        | меню                        | menu                       | |
| откроется в новой вкладке   | адкрыецца ў новай укладцы   | opens in a new tab         | |
| скопировать / скопировано   | скапіяваць / скапіявана     | copy / copied              | |
| подобрать путешествие       | падабраць падарожжа         | find my journey            | primary CTA |
| смотреть направления        | глядзець кірункі            | browse destinations        | |
| связаться с нами            | звязацца з намі             | get in touch               | |
| позвонить                   | пазваніць                   | call us                    | |
| написать                    | напісаць                    | write to us                | |
| узнать больше / подробнее   | даведацца больш / падрабязней | find out more / learn more | |
| наверх                      | уверх                       | back to top                | |
| страница 404                | старонка 404                | page 404                   | playful line in copy |

## 6. Belarusian specifics

### Orthography

- `ў` letter and the preposition **у/ў** rule: write «у» at the start of a sentence, after
  punctuation, and after a word ending in a consonant; write «ў» after a word ending in a
  vowel. Examples from the catalogue: «турагенцтва ў Ваўкавыску», «Мы ў Ваўкавыску»,
  «прыязджаеце ў Ваўкавыск», «у ГЦ «Пасаж»» (after a comma), «Уверх» (sentence start).
- Apostrophe: typographic `’` (U+2019) only, never a straight `'`. It appears after prefixes
  and before е/ё/ю/я/і: `з’явіўся`, `кар’еры`, `сям’і`, `з’ездзіць`, `з’ехаць`.
- No Russian `и`, `щ`, `ъ` anywhere in Belarusian copy (checked by script).
- `ё` everywhere it belongs: «ён», «палёт», «усё», «тэрмін дзеяння», «аэрапорт» (no ё), etc.
- Do not use Russian spellings: «готель» → «гатэль», «крама» (not «магазин»), «кошт» (not
  «стоимость»), «водгук» (not «отзыв»), «справаздача» if it ever appears, «менеджар»,
  «турагенцтва», «санаторый», «аздараўленне», «паездка», «вандраваць».
- Grammar traps found and fixed in this pass: **падбяром** (not «падабяром»), **вашу**
  (not «вашую»), **у пары гадзін** (not «ў пары» after punctuation), **ён/яна/яно**
  agreement for агенцтва/турагенцтва (neuter): «зарэгістравана», «яно працуе».
- Belarusian has «турыстычны», «турызм» — use them for general tourism topics, but the agency
  itself is a **турагенцтва**, and its clients are **вандроўнікі** in the copy.
- `ГЦ «Пасаж»` (гандлёвы цэнтр) in Belarusian; the legal address uses «вул. Жолудзева, 5».
- Month names lowercase: «снежань 2026», «май — кастрычнік», «красавік — верасень».

### Belarusian grammar notes per block

- Counts: `7–14 начэй`, `5–10 начэй`, `1–4 дні`, `1–3 дні`, `4–8 дзён`, `1–2 дні` — the
  numeral governs the genitive/plural form; keep RU's numeric range, change only the noun.
- Seasons: `Май — кастрычнік`, `Красавік — верасень`, `Круглы год`.
- Times and weekdays: `пн–пт: 10:00–18:00`, `сб: 11:00–15:00`, `нядзеля — выхадны`.
- Titles are fragments; no final full stops, like the Russian source.
- Keep the Рубенс team signatures short: «Каманда «Рубенса»», «Ваўкавыск · з 2012 года».

## 7. English specifics

- British spelling throughout: **centre, neighbouring, travelling, travellers, programme,
  catalogue, enquiry, e-mail, holidays, organise, colour**. A US-spelling scan is part of
  the quality gate.
- Headings sentence case: «Where to next», «The short version», «Everything worth knowing».
  Concatenation of `title` + `titleAccent` must read as one phrase in all locales.
- Use “curly quotes” and ’ apostrophes in prose; no guillemets in English.
- Ranges use an en dash: `7–14 nights`, `3–5★`, `1–4 days`, `10–20 minutes`, `1–2 days`.
- Times: `Mon–Fri 10:00–18:00`, `Sat 11:00–15:00`; no comma in dates/times.
- "coach" for автобусный тур; "shopping trip" for шоп-тур; "health resort" for санаторый;
  "tailor-made travel" for индивидуальное путешествие; "tour selection" for подбор.
- "enquiry" for заявка (the form), "request" where the UI label is «Заявка на подбор» — the
  form title uses "Request a selection"; the e-mail subject uses "Tour selection request".
- Keep "UNP 591407841", phone numbers and e-mail byte-identical.
- Białystok, Białowieża, Augustów, Kraków, Gdańsk keep their diacritics; Mir, Nesvizh,
  Grodno, Volkovysk use the established English spellings.
- The legal entity in English is "Rubens LLC" (catalogue usage); "ООО" is never spelled out
  in Latin as "LLC «Rubens»" with guillemets.

## 8. Typography and punctuation

| Rule            | ru / be                                        | en                                  |
| --------------- | ---------------------------------------------- | ----------------------------------- |
| Quotation marks | «ёлочки» / «ёлачкі»                            | “curly double”                      |
| Apostrophe      | `’` typographic (be words, e.g. `сям’і`)       | `’` in contractions/possessives     |
| Dash            | spaced em dash —                               | spaced em dash —                    |
| Ranges          | en dash: `1–4 дні`, `10–20 хвілін`             | en dash: `1–4 days`, `10–20 minutes`|
| Ellipsis        | single character `…`                           | `…`                                 |
| Percent         | none in current copy; `30%` style if it appears| same                                |
| Straight quotes | never                                          | never                               |
| Trailing stops  | none in labels/buttons/headings; full stops in sentences | same                   |
| Units           | a normal space before units in ranges, no NBSP used in the current catalogue | same |

Non-breaking spaces: the Russian source currently uses ordinary spaces inside numbers/dates
ranges (`7–14 ночей`); translations mirror that. If the Lead introduces NBSP in `ru.json`,
mirror it in `be.json`/`en.json` (visual parity matters more than the character itself).

## 9. Numbers, dates, currency

- The site publishes **no prices** — availability and final price are confirmed by the
  manager. If a price ever appears, use `BYN` after the amount in all locales (ru/be space
  thousands separator, en comma): `1 500 BYN` / "1,500 BYN". No `р.`, `руб.`, `₽`.
- Durations/season labels are string copy, not formatted dates: `7–14 начэй` / "7–14 nights";
  `Май — кастрычнік` / "May — October"; `Круглы год` / "All year round".
- Dates in prose: `Обновлено: декабрь 2026` / `Абноўлена: снежань 2026` / "Updated: December
  2026". Day-month-year order, no comma; en month capitalised, ru/be lowercase.
- Hours: 24-hour clock, en dash: `10:00–18:00`, weekdays `пн–пт` / `Mon–Fri`.
- Phone format is copied verbatim from the source: `+375 33 654-44-40`,
  `+375 1512 4-44-40`, `+375 33 617-44-40` (second mobile — owners' confirmation pending).
- `{year}` in `footer.rights` is the only ICU placeholder; it is formatted by next-intl.

## 10. Known decisions and edge cases

1. **Contact channels.** Four entries in `contactPage.channels`, in this order everywhere:
   Телефон / Гарадскі / Мабільны / Пошта; Phone / City number / Mobile / E-mail. Values and
   `href` are language-independent and identical. The second mobile +375 33 617-44-40 comes
   from the district tourism list and is **shipped** (Lead approved it); the owners should
   confirm it is current before launch. See [business-data.md](business-data.md).
2. **Excursions items.** `excursionsPage.items` follows `EXCURSIONS` order in
   `src/content/pages.ts` (volkovysk, krasnoselsk, grodno, mir-nesvizh, belovezha, augustow).
   `tag` and `meta` are short labels: ru «Пешком» / «1 день · из Волковыска»; be «Пешкі» /
   «1 дзень · з Ваўкавыска»; en "On foot" / "1 day · from Volkovysk". The middot is
   ` · ` with surrounding spaces. Tags must stay one or two words so the card layout holds.
3. **Destination labels.** `durationLabel` / `bestForLabel` («Длительность» / «Кому подойдёт»,
   «Працягласць» / «Каму падыдзе», "Duration" / "Best for") render as small labels above
   values; keep them short and stable.
4. **"Шоп-туры".** Same spelling in ru and be; hyphenated, not "шоптуры".
5. **"Туры", "Беларусь", "Меню", "Загрузка".** Identical in ru and be by language, not by
   omission — documented in §2 so a future parity check that compares prose can whitelist
   them.
6. **Privacy wording.** The form never posts to a server; keep the explanation exact:
   text stays in the browser, opens in the user's e-mail programme, copied on request.
7. **404 playfulness.** ru «Страница уехала» is a travel pun; be «Старонка паехала» keeps the
   same joke; en "This page has left the itinerary" keeps the travel frame without being
   literal.
8. **Form e-mail subject.** `contactPage.subject` is the first line of the composed message,
   not visible UI; keep the brand and the phrase "Заявка на подбор тура с сайта" /
   "Tour selection request from the website" / «Заяўка на падбор тура з сайта».
9. **No testimonials or ratings.** The Yandex Maps aggregate (4.4 / 19 ratings) is recorded
   in business-data.md but is not rendered by the current catalogue; do not add review
   quotes.
10. **Do not localise IDs.** `formats.items[].id` and the `destinationPages.*` keys are
    machine values; they stay identical in all locales.

## 11. Quality gates

Before reporting a catalogue as done:

1. `pnpm check:i18n` (`node scripts/check-i18n.mjs`) — identical shape, array lengths,
   numeric/boolean literals, ICU placeholder names, no empty strings, no TODO/lorem.
2. `node -e "JSON.parse(require('fs').readFileSync('messages/be.json','utf8'))"` (and en) —
   strict JSON validity.
3. `npx prettier --check messages/be.json messages/en.json` — tab indent, 100 columns,
   trailing commas.
4. Belarusian scan: no `и`, `щ`, `ъ`; no straight quotes; every `’` is typographic; spot-check
   у/ў prepositions; no known russisms from §6.
5. English scan: no US spellings, no guillemets, curly quotes only, British "coach/programme/
   centre/enquiry".
6. Read each changed string in all three languages side by side and in the rendered context
   (heading accent concatenation, card height, button width).
7. Metadata char check: titles ≤60, descriptions ≤160. All current titles/descriptions pass
   (longest: tours intro 155 ru / 149 en, Georgia intro 151 ru / 157 en); re-check after any
   source edit.

### Verification results — 2026-12-07 (final pass)

- Source: `messages/ru.json` sha256 `f6a1a3d0…58eb0e` (fixed after the Lead applied the
  approved source edits; be/en mirror its final values).
- `pnpm check:i18n` / `node scripts/check-i18n.mjs` →
  `✔ i18n catalogs are in sync (ru, be, en; 532 strings)`.
- `prettier --check` → both translated catalogues clean; JSON valid; keys, key order, array
  lengths, ids, `{year}` and channels match the source.
- Belarusian: 0 Russian `и`/`щ`/`ъ` characters, 0 straight quotes, 13 typographic apostrophes
  in be (21 in en), no guillemets in en, no у-after-vowel preposition breaks.
- English: British spelling scan clean (no US forms); all metadata within 60/160 limits.
- Invariant strings (identical to ru by design): 60 in be, 43 in en — all ids, nums, hrefs,
  phone/e-mail values and words spelled identically in Belarusian.
- UX copy assumptions checked: currency absent (prices on request), no dates/prices from
  social media, four contact channels, ten FAQ entries, six excursions, six destinations.

## 12. Source-copy issues reported to the Lead

Found while translating; `ru.json` is the Lead's file and was **not** edited by content. All
five copy items were fixed by the Lead in `ru.json` on 2026-12-07 and mirrored into be/en; the
sixth is a decision, not a copy defect.

| # | Key | Issue | Resolution | Status |
| - | --- | ----- | ---------- | ------ |
| 1 | `destinationPages.turkey.intro` | «перелёт из Минска или Гродно» — Grodno airport has no scheduled passenger flights; flights are from Minsk | Now «…и перелёт из Минска.»; be «…і пералёт з Мінска.», en "…and flights from Minsk." | Fixed |
| 2 | `contactPage.phoneNote` | «напишите в Viber/WhatsApp» — WhatsApp is not a confirmed channel; VK card and the district list confirm Viber only | Now «Звоните или напишите в Viber…»; be «…пішыце ў Viber…», en "…on Viber…" | Fixed |
| 3 | `faq.items[9].answer`, `pages.contact.intro` | Listed only two phones, while `contactPage.channels` has three phone numbers | Third mobile +375 33 617-44-40 added to both strings in all locales | Fixed |
| 4 | `pages.tours.intro` | 161 characters (meta description limit 160) | Lead applied the 155-char version; be/en mirror it | Fixed |
| 5 | `destinationPages.georgia.intro` | 163 characters (meta description limit 160) | Lead applied the 151-char version; be/en mirror it | Fixed |
| 6 | `metadata` second mobile | +375 33 617-44-40 appears only in the district tourism list | Lead decision: ship it; business-data.md keeps the owners'-confirmation note | Shipping approved |

## 13. Open items

- Native-speaker proofread of `be.json` before launch is recommended. The catalogue follows
  official orthography (ў/і/ё, apostrophe), avoids known Russianisms and was self-checked
  line by line, but a native editor should read it once end-to-end.
- The owners must confirm Saturday hours, the second mobile (+375 33 617-44-40, currently
  shipped) and the Instagram handle status; see [business-data.md](business-data.md).
- If prices, dated offers or a ratings block are ever added, this document needs a new section
  (currency formatting, aggregate-rating policy) before any string lands in the catalogues.
- If new routes or array items appear, update §2 and the content inventory in the same change.
