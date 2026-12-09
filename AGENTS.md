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

## Agent workflow

Full runbook: [`docs/agent-workflow.md`](docs/agent-workflow.md).

- Feature ship: `/ship` (grill → SPEC → poteto → clean → PR). Deploy stays human.
- Shared pack: `.grok/` (skills/agents/workflows + deploy denies). Trust this folder.
- Maintainers: `./.grok/scripts/sync-grok-overlay.sh` (allowlist `.grok/overlay.manifest`).
- Optional E2B: Linux grok + Mac 9router via `orca-e2b-grok` nine-tunnel; project `.grok`
  is enough for ship/poteto (no host `upload-bgb` skills). Never put Cloudflare tokens in guest.
- No secrets or MCP tokens in `.grok/`.

## Agent skills

### Issue tracker

GitHub issues via `gh` (repo is public). See `docs/agents/issue-tracker.md`.

### Domain docs

Single-context: `GLOSSARY.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
