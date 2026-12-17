# NEXO Addons

Public directory of community addons for NEXO: a static Astro site with ES-first i18n, deployed as a Cloudflare Worker named `nexo-addons`. The Worker serves the site and a small API (`worker/`) backed by a D1 database, so authors can list their own addons.

## Local development

```sh
bun install
bun run dev
```

## Scripts

| Script                                                        | What it does                                               |
| ------------------------------------------------------------- | ---------------------------------------------------------- |
| `bun run dev`                                                 | Astro dev server                                           |
| `bun run build`                                               | Emits machine surfaces (`prebuild`) then builds to `dist/` |
| `bun run preview`                                             | Preview the production build                               |
| `bun run check`                                               | `astro check` type/diagnostic pass                         |
| `bun run format:check`                                        | Prettier check (use `bun run format` to fix)               |
| `bun run check:i18n`                                          | Fails on hardcoded strings and ES/EN dictionary drift      |
| `bun run check:worker`                                        | Type check of the Worker                                   |
| `bun run test`                                                | Site, i18n and Worker tests                                |
| `bun run moderate <command>`                                  | Maintainer moderation (see below)                          |
| `bun run --cwd packages/manifest-validator test`              | Manifest validator tests                                   |
| `bun run --cwd packages/manifest-validator validate -- <url>` | Validate a manifest URL                                    |

## Machine surfaces

`scripts/emit-surfaces.mjs` generates `public/{catalog.json,llms.txt,sitemap.xml,robots.txt}` from `src/data/addons.json` and `astro.config.mjs`. These are committed; CI fails if `bun run build` leaves them dirty.

## Community addons

An author pastes the URL of their manifest on the site. The Worker downloads it, checks it, asks the catalog for one page of books, and lists the addon at once if everything passes. No one approves it. The author gets a one-time `manageKey` to edit or delete the listing.

- Checks: https only, public hosts only, valid manifest, not adult, id and name not used by a verified addon, URL not already listed, and a working catalog.
- Abuse limits: Turnstile on publish and report, 5 publishes per visitor per day (100 in total), and per-IP rate limits. Visitors are stored only as a keyed hash.
- Reports: 3 different visitors hide an addon until a maintainer restores it.
- Every hour the Worker re-reads the manifests of the 10 least recently checked addons. An addon that fails for 7 days is unlisted until it answers again.
- Without the Turnstile keys or the database, submissions stay off (`/api/config` says so) and the site shows only the verified list.

### Local development

```sh
cp .dev.vars.example .dev.vars   # Cloudflare's test keys: the captcha always passes
bun run build
bunx wrangler@4 d1 migrations apply nexo-addons-community --local
bunx wrangler@4 dev --local
```

`.dev.vars` is git-ignored. Set `EXTRA_ALLOWED_ORIGINS` there if a dev server on another origin calls the API.

### One-time setup (owner)

1. `bunx wrangler@4 d1 create nexo-addons-community`, then paste the `database_id` into `wrangler.jsonc`.
2. In the Cloudflare dashboard, create a Turnstile widget for the site's hostname and put its site key in `vars.TURNSTILE_SITE_KEY` (`wrangler.jsonc`).
3. After the first release that includes the Worker, run `bunx wrangler@4 secret put TURNSTILE_SECRET_KEY` with the widget's secret. Until then submissions stay off.
4. The `CLOUDFLARE_API_TOKEN` used by the release workflow needs the D1 Edit permission. The release applies migrations before it deploys, and stops with an error while `database_id` is still the placeholder.

### Moderation

There is no admin endpoint. Maintainers use the script, which runs SQL through `wrangler d1 execute` against the production database (add `--local` for the local one):

```sh
bun run moderate list              # hidden addons and report counts first
bun run moderate show <id>         # details and report reasons
bun run moderate hide <id>
bun run moderate restore <id>      # visible again; old reports stop counting
bun run moderate remove <id>       # blocks the id and URL for good
```

## Deployment

Pushing a `web-v*` tag runs `.github/workflows/release.yml`: builds the site, attaches `<tag>.dist.tar.gz` to the GitHub release (creating the release if missing), applies D1 migrations and deploys to Cloudflare Workers via `wrangler.jsonc`. The deploy is skipped with a notice when `CLOUDFLARE_API_TOKEN` is empty.

The `addon-submission` issue template stays as a manual alternative.

## Required repository secrets

| Secret                  | Used by          | Purpose                                                           |
| ----------------------- | ---------------- | ----------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | release workflow | Workers deploy and D1 migrations (skipped with a notice if empty) |
| `CLOUDFLARE_ACCOUNT_ID` | release workflow | Cloudflare account for the Workers deploy                         |
