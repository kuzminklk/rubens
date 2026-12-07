# Vercel deployment runbook

## Project facts

| Field | Value |
| --- | --- |
| Vercel project | `rubens` |
| Vercel team | `kuzminklk-projects` (team id `team_eKHdlzyIpIXyna81thEhuUi0`) |
| Production URL | `https://rubens.vercel.app` (or the domain printed by Vercel on first deploy) |
| GitHub repository | `https://github.com/kuzminklk/rubens` |
| Framework preset | Next.js (auto-detected) |
| Node version | 24.x (project setting) |
| Install command | `pnpm install --frozen-lockfile` |
| Build command | `pnpm build` |
| Output | `.next` (static pre-rendering) |

Credentials live **outside the repository** at `~/.config/rubens/vercel-token` and
`~/.config/rubens/vercel-deploy-hook` (optional). Never print, log or commit them.

## First-time setup (already performed for this project)

```bash
# 1. Deploy from the repository with the stored token (no interactive login)
cd /home/kuzminklk/computer-science/artificial-intelligence/web/rubens
T=$(cat ~/.config/rubens/vercel-token)
npx --yes vercel@latest link --yes --project rubens --scope kuzminklk-projects --token "$T"
npx --yes vercel@latest deploy --prod --yes --scope kuzminklk-projects --token "$T"

# 2. (optional) connect GitHub for automatic production deployments
#    Vercel dashboard → Project → Settings → Git → connect kuzminklk/rubens (main)
#    or POST /v9/projects/{projectId}/link with {"type":"github","repo":"kuzminklk/rubens"}
```

`VERCEL_PROJECT_PRODUCTION_URL` is provided by Vercel at build time, so `site.url` automatically
resolves to the production domain without committed secrets.

## Regular deployment

Preferred: push verified commits to `origin main` (Git integration builds production automatically).

Fallback (no Git integration): run the two CLI commands above from a clean, verified `main`:

```bash
git status                     # must be clean
pnpm check                     # typecheck + lint + i18n + tests
pnpm build                     # local production build
T=$(cat ~/.config/rubens/vercel-token)
npx --yes vercel@latest deploy --prod --yes --scope kuzminklk-projects --token "$T"
```

## Post-deploy verification

Wait for the deployment to reach `READY`, then verify:

```bash
BASE=https://rubens.vercel.app
for p in /ru /be /en /ru/tours /ru/destinations /ru/destinations/turkey \
         /ru/excursions /ru/about /ru/faq /ru/contact /ru/privacy \
         /en/destinations/egypt /be/destinations/belarus; do
  curl -s -o /dev/null -w "%{http_code} $BASE$p\n" "$BASE$p"
done
curl -s $BASE/ru | grep -o '<title>[^<]*</title>'
curl -s $BASE/sitemap.xml | head -5
curl -s -o /dev/null -w "og: %{http_code}\n" $BASE/og/ru.png
```

Acceptance: every route returns 200 (unknown destination slug returns the localized 404 page with
status 404), titles/descriptions/canonical/hreflang are locale-correct, OG images load, the
sitemap lists all routes ×3 locales, and the site makes no third-party runtime requests.

## Rollback

Vercel keeps every deployment. Roll back in the dashboard (Deployments → Promote an older build)
or via CLI:

```bash
npx --yes vercel@latest rollback <deployment-url> --scope kuzminklk-projects --token "$T"
```

A `git revert <sha>` followed by a push also restores a prior state; every commit is designed to be
independently revertible.

## Troubleshooting

- **Build fails on fonts** — the build needs network access to Google Fonts on a cold cache;
  retry the build (Vercel has network access).
- **Wrong production URL in metadata** — confirm `VERCEL_PROJECT_PRODUCTION_URL` is present for the
  project; otherwise set `NEXT_PUBLIC_SITE_URL` in Vercel project environment variables.
- **404 for a route that exists** — check the deployment was promoted to Production and the route
  file is under `src/app/[locale]/`.
- **Token rejected** — the token may have been revoked; re-issue from the Vercel dashboard and
  update `~/.config/rubens/vercel-token` without committing it.
