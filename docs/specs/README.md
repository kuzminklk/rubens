# Specifications

Behaviour and acceptance criteria for each feature of the Rubens website. Specs describe the
*contract*: what the feature must do, what content it needs and how it is verified. Implemented
reality is recorded in the QA reports under [`../qa`](../qa).

| Spec | Scope |
| --- | --- |
| [site-structure.md](site-structure.md) | Routes, page sections, data contracts, content rules |
| [i18n-and-seo.md](i18n-and-seo.md) | Locales, catalogues, metadata, hreflang, sitemap, JSON-LD |
| [contact-flow.md](contact-flow.md) | Browser-side enquiry flow, validation, privacy |
| [accessibility.md](accessibility.md) | WCAG 2.2 AA requirements and verification |

Visual language is specified in [`../design/`](../design); content policy and verified business
data in [`../content/`](../content); infrastructure in [`../ops/`](../ops).

## Spec template

```markdown
# Feature name

## Goal
What user problem this solves and why it exists.

## Behaviour
Numbered, testable description of what happens.

## Content
Message keys and data sources used.

## Acceptance criteria
Checklist that QA can verify.

## Out of scope
Explicit non-goals for this iteration.
```
