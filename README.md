# NEXO Addons

Public directory of community addons for NEXO: a static Astro site with ES-first i18n, deployed as a Cloudflare Worker (assets only) named `nexo-addons`.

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
| `bun run test`                                                | Site + i18n tests                                          |
| `bun run --cwd packages/manifest-validator test`              | Manifest validator tests                                   |
| `bun run --cwd packages/manifest-validator validate -- <url>` | Validate a manifest URL                                    |

## Machine surfaces

`scripts/emit-surfaces.mjs` generates `public/{catalog.json,llms.txt,sitemap.xml,robots.txt}` from `src/data/addons.json` and `astro.config.mjs`. These are committed; CI fails if `bun run build` leaves them dirty.

## Deployment

Pushing a `web-v*` tag runs `.github/workflows/release.yml`: builds the site, attaches `<tag>.dist.tar.gz` to the GitHub release (creating the release if missing), then deploys to Cloudflare Workers via `wrangler.jsonc`. The deploy is skipped with a notice when `CLOUDFLARE_API_TOKEN` is empty.

## Addon submissions

Users open an issue using the `addon-submission` template (`.github/ISSUE_TEMPLATE/addon-submission.yml`). `.github/workflows/addon-submission.yml` runs when the `addon-submission` label is applied, validates the manifest with the local `packages/manifest-validator`, appends an entry to `src/data/addons.json`, and opens a PR.

## Required repository secrets

| Secret                    | Used by                   | Purpose                                                                                       |
| ------------------------- | ------------------------- | --------------------------------------------------------------------------------------------- |
| `ADDONS_SUBMISSION_TOKEN` | addon-submission workflow | PAT / GitHub App token (`contents:write`, `pull-requests:write`) so submission PRs trigger CI |
| `CLOUDFLARE_API_TOKEN`    | release workflow          | Cloudflare Workers deploy (skipped with a notice if empty)                                    |
| `CLOUDFLARE_ACCOUNT_ID`   | release workflow          | Cloudflare account for the Workers deploy                                                     |
