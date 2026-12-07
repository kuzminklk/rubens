# Accessibility

Target: WCAG 2.2 AA for every public page in every locale.

## Requirements

- **Structure.** Header/nav/main/footer landmarks; skip link to `#main` (first focusable); one `h1`
  per page, logical heading order; lists for nav and card sets; buttons for actions, links for
  navigation.
- **Keyboard.** Everything operable without a mouse: header menu (open/close with Enter/Space/Esc,
  focus returns to the trigger, body scroll lock), language switcher, accordions (`button` +
  `aria-expanded`/`aria-controls`), enquiry form, all links with visible focus. No positive
  `tabindex`.
- **Focus.** Visible `:focus-visible` ring with ≥3:1 contrast against the surrounding surface,
  never removed. `prefers-reduced-motion` disables non-essential animation.
- **Images and illustrations.** Decorative SVGs `aria-hidden="true"` and unfocusable; any
  meaningful image has localized alt text; illustrations never carry unique information.
- **Contrast.** Text ≥4.5:1, large display text ≥3:1, UI boundaries and focus rings ≥3:1, on
  parchment (`#f2e9da`), paper (`#ede1cd`) and ink (`#17130e`) surfaces. Muted text must still pass.
- **Forms.** Programmatic labels, required state, inline errors with `aria-describedby`,
  `aria-live` status for copy/prepare actions, no placeholder-only labels.
- **Motion.** No autoplaying video; marquee pauses/does not animate under reduced motion; reveals
  are opacity/transform only and never hide content from assistive technology; no flash >3 Hz.
- **Zoom.** Usable at 200% zoom and 320 px width without horizontal scrolling of content.
- **Language.** `<html lang>` correct; language switcher names each language in its own language;
  abbreviations (UNP, ТЦ) explained where meaningful.
- **No traps.** Mobile menu and accordions never trap focus unexpectedly; dialog-like overlays are
  dismissible with Esc.

## Verification

Manual keyboard pass + landmark/heading audit + contrast spot checks + reduced-motion emulation +
screenshots at 360/390/768/1024/1440 recorded in `docs/qa/`. Automated checks are welcome but the
manual checklist above is the acceptance bar.
