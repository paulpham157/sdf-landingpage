# AGENTS.md

Marketing site for [softwaredecisionfabric.tech](https://softwaredecisionfabric.tech/).
Astro 7 static site. Product copy and contact live in `src/data/site.ts`. The
product repo is `paulpham157/sdf`.

Node.js 22 or newer.

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # writes dist/
npm run preview
npm run check:copy   # marketing constraints on dist HTML
npm run check:jsonld
npm run test:deploy
npm run test:env-file
```

Copy rules the site must keep: no customer logos, testimonials, case studies,
result metrics, or SDF dollar prices. Hosted referee / Evidence Report loops
appear only as labeled mocks where they appear. Prefer editing `src/data/site.ts`
and page sources under `src/pages/` over restating product facts in README.

Deploy uploads `dist/` to the existing Cloudflare Pages project `sdf-landing`
via `npm run deploy` (needs `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`).
A clean `main` checkout is production; any other branch is a preview. Do not
run `wrangler pages project create` from an agent session — create the project
once in a human terminal first. Do not commit `.env`; copy from `.env.example`
locally when needed.

Blog posts: `src/content/blog/` (frontmatter `title`, `date`, `summary`;
`draft: true` excludes from build). PR CI: `.github/workflows/build.yml`.
Publish: `.github/workflows/deploy.yml`.

## Grok overlay

Shared pack in `.grok/` (see `.grok/README.md`). Sync: `./.grok/scripts/sync-grok-overlay.sh`.
Feature work is `/ship` in this repo. Deploy stays human.

## Agent skills

### Issue tracker

GitHub issues via `gh` (repo is public). See `docs/agents/issue-tracker.md`. A pull request is `PR#123`. An issue is `ticket 123` (`/ship ticket 123`).

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
