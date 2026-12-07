# ADR 0004 — Static site, no backend, browser-side enquiry

## Context

The agency has no booking system and the owners will keep arranging tours personally. A backend
would introduce hosting costs, security responsibilities and data-protection obligations for a site
that mostly needs to present the agency and start a conversation. The sibling projects deliberately
avoid servers, cookies and analytics.

## Decision

Keep the site **fully static**. The enquiry form does not POST anywhere: it composes a localized
message in the browser and opens the visitor's mail client (`mailto:`) or copies the text for
another channel. Direct phone/e-mail links sit beside the form. No cookies, analytics, third-party
scripts, map iframes or server storage.

## Consequences

- Zero backend attack surface, GDPR-friendly by design, no consent banner needed.
- The agency receives enquiries only through its existing channels; no lead database.
- If tracking or a submission inbox becomes required, that is a new ADR (serverless endpoint or
  Telegram bot) with privacy and deliverability work.
- The privacy policy can honestly state that the form does not transmit data to the site.
