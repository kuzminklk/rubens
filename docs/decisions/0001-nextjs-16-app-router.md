# ADR 0001 — Next.js 16 App Router with static pre-rendering

## Context

The agency needs a fast, multilingual marketing site that can be authored entirely from the
repository by agents, deployed without a backend and updated by editing content files. The sibling
projects in the Digital Belarus portfolio use Next.js 16 App Router with next-intl and static
output, and the same team maintains them.

## Decision

Use **Next.js 16 App Router**, React 19 and strict TypeScript. Every public page is statically
pre-rendered at build time (`generateStaticParams` + `setRequestLocale`); the only dynamic feature
is the browser-side enquiry form. Deploy the static build to Vercel.

## Consequences

- Excellent Core Web Vitals and zero runtime server cost; content changes require a commit/build.
- Locale routing, metadata and static params are first-class.
- No CMS or booking engine until a backend is deliberately introduced.
- The repository remains the single source of truth for content and design.
