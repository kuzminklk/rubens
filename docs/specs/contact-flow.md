# Enquiry flow (contact form)

## Goal

Let a visitor describe a trip and reach the agency **without a backend**, while remaining honest
about privacy and keeping the experience fast and accessible.

## Behaviour

1. The contact page renders a form (client component) with: name, phone/e-mail, interest format
   (select from `contactPage.formFormatOptions`), dates/season, comment.
2. The visitor can:
   - **Prepare e-mail** — builds a `mailto:rubens.2012@mail.ru` URL with a localized subject
     (`contactPage.subject`) and a plain-text body containing the field labels and values; the
     mail client opens. If it cannot be opened, an inline error explains how to copy the request;
   - **Copy request** — copies the same text to the clipboard and announces success via
     `aria-live="polite"`.
3. No data is sent to the site server, stored, or logged. No cookies, no analytics.
4. Direct channels are always visible next to the form: phones (`tel:`), e-mail, Instagram/VK,
   office address + hours.
5. The form is honest: the button says "prepare e-mail", not "send"; the privacy note says nothing
   is submitted to the server.

## Validation

- Name and contact are required; other fields optional.
- Submit is prevented without the required fields; errors are programmatically associated
  (`aria-describedby`, inline messages, focus moved to the first invalid field).
- Localized labels, placeholders, errors and status messages come from `messages` only.
- The generated message includes the page locale and date, e.g. `[ru] Заявка на подбор тура`.

## Accessibility

Keyboard-operable, visible focus, labels associated with inputs, `aria-live` for copy/error
feedback, no timeout, works with screen readers and at 200% zoom.

## Privacy

The privacy page states that the form does not submit data to the site, that the text stays in the
browser, and that data sent by e-mail/phone is used only to arrange the trip. Data controller:
ООО «Рубенс», UNP 591407841, Zholudeva 5, Volkovysk; contact rubens.2012@mail.ru.

## Acceptance criteria

- The form works in ru/be/en, keyboard-only, with and without a mail client configured.
- Copy feedback is announced; the mailto URL is correctly encoded (subject/body, CRLF, no raw `&`
  or `?` bugs).
- No network request is made by the form.
- The contact page shows all four channels, address and hours exactly as in `site.ts`.
