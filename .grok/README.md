# `.grok/` — shared Grok Build pack (sdf-landingpage)

Committed on purpose so **teammates and E2B sandboxes** that clone this repo get the
same agent flow (Matt → pstack / ship) plus landing-stack skills — without copying
a personal `~/.grok` home directory.

## What lives here

| Path | Role |
| --- | --- |
| `overlay.manifest` | Allowlist of skills / agents / workflows synced from host `~/.grok` |
| `scripts/sync-grok-overlay.sh` | Re-copy allowlisted entries from `~/.grok` into this folder |
| `skills/` | Feature pipeline + Astro/Cloudflare/CI skills |
| `agents/` | Subagent defs used by poteto (e.g. `poteto-agent`) |
| `workflows/` | e.g. `implement-spec.js` |
| `config.toml` | Repo permission guardrails (deny Pages deploy / project create) |
| `lsp.json` | TypeScript LSP for this repo |

## Sync (maintainers)

On a machine that already has the canonical skills under `~/.grok`:

```bash
./.grok/scripts/sync-grok-overlay.sh
```

Edit `overlay.manifest` to add/remove names, then re-run. Sync does **not** overwrite
`config.toml`, `lsp.json`, or this README.

## First run (clone / E2B)

1. Trust the folder (`grok --trust` or accept the prompt) so project `.grok/` loads.
2. Install Linux/macOS `grok` as usual; for E2B LLM via Mac 9router see
   `orca-e2b-grok/docs/nine-router-e2b.md`.
3. Secrets stay in `.env` (gitignored), never in `.grok/`.
4. Check: `grok inspect` → Permissions should list this `config.toml`; skills under
   this overlay should appear for `/ship`, `/poteto-mode`, etc.

## Curate, don’t dump

Include only what helps **this** repo: feature pipeline for every SDF product repo,
plus domain skills for Astro 7 + Cloudflare Pages + GitHub Actions + SEO/QA.

Exclude: ansible/k8s/fastapi/… stack skills, `auth.json`, `bin/`, MCP configs with
tokens, machine-local hooks, BrowserOS/Orca GUI-only skills, and anything that
needs absolute paths on one laptop.

## Personal `~/.grok` still exists

User-only MCP servers, models, permission mode, and extra skills stay in the
developer’s home `~/.grok`. The project pack is the **shared** baseline; home is
optional extras. E2B guests should not need `upload-bgb` just to run ship/poteto
on this repo.
