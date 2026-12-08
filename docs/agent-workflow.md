# Agent workflow — sdf-landingpage

How features ship in this repo, and how optional E2B fits. Feature lock/build stays
**Matt → pstack** (`/ship`). E2B is only a Linux runner + LLM via Mac 9router.

## Shared pack (project `.grok/`)

Clone / E2B guests get the same agent flow from **committed** project overlay:

| Piece | Role |
| --- | --- |
| `.grok/overlay.manifest` | Allowlist (pipeline + Astro/CF/CI skills) |
| `.grok/scripts/sync-grok-overlay.sh` | Copy from host `~/.grok` → project (maintainers) |
| `.grok/skills/`, `agents/`, `workflows/` | Real copies — no home symlinks |
| `.grok/config.toml` | Deny Pages deploy / `project create` |

Trust the repo folder (`grok --trust` or accept prompt). `grok inspect` should list
skills as **`project`** (e.g. `poteto-mode`, `ship`). Personal MCP/models stay in
user `~/.grok`. Do not put secrets in `.grok/`.

Refresh after host skill updates:

```bash
./.grok/scripts/sync-grok-overlay.sh
```

## Feature pipeline (every product SDF repo)

1. **Lock:** `/grill-me` or `/grill-with-docs` → `/to-spec` → one `SPEC.md`
2. **Build:** fresh chat → `/poteto-mode` or `/implement-spec` (runtime checks)
3. **Clean:** `/blast-radius` → `/no-comments` + `/unslop` (± `/interrogate`)
4. **Hand off:** `/pr` (optional `/retro`)

Bugs: `/debugging` first. Deploy to Cloudflare Pages remains **human**
(`npm run deploy` / Actions) — agents must not create Pages projects or deploy.

Without a SPEC, do not spin E2B “to start coding.”

## Local (Mac) path

```bash
cd sdf-landingpage
grok --trust .          # once
# /ship or grill → to-spec → poteto in this repo
npm run build && npm run check:copy && npm run check:jsonld
```

## Optional E2B path (proven)

Use when you want a clean Linux guest for longer agent loops. LLM auth goes through
Mac **9router** + on-demand tunnel (see `orca-e2b-grok/docs/nine-router-e2b.md`).

```bash
# Host: orca-e2b-grok
./scripts/nine-tunnel.sh start

SANDBOX_ID=$(e2b sandbox create --detach | rg -o '[a-z0-9]{20,}' | tail -1)
e2b sandbox exec "$SANDBOX_ID" -- bash -lc \
  'command -v grok || curl -fsSL https://x.ai/cli/install.sh | bash'

# Put this repo in the guest (clone after pack is on origin, or upload a slim tarball
# that includes .grok/). Trust the project dir. Do NOT rely on upload-bgb for ship/poteto.

./scripts/push-nine-config-to-sandbox.sh "$SANDBOX_ID"
e2b sandbox exec -e CUSTOM_API_KEY="$(cat artifacts/nine-tunnel/api-key)" "$SANDBOX_ID" -- \
  bash -lc 'cd ~/sdf-landingpage && grok -m nine -p "…" --always-approve --output-format text'

./scripts/nine-tunnel.sh stop
e2b sandbox kill "$SANDBOX_ID"
```

| Layer | Owns |
| --- | --- |
| Host / chat | Grill, SPEC, review, PR, Pages deploy tokens |
| Project `.grok/` | Skills / agents / workflows / deny rules |
| E2B guest | Linux grok, `npm` build/check, agent edits |
| 9router + nine-tunnel | Remote `/v1` with dashboard `sk-…` (not `cli-secret`) |

**Do not** put `CLOUDFLARE_*` in the guest. Always `nine-tunnel.sh stop` when done.

## Evidence

- Host: project skills load as `project` (`OVERLAY_OK` smoke).
- E2B: upload/clone with `.grok` pack → `grok inspect` shows 30 project skills +
  `poteto-agent`; `grok -m nine` → `E2B_OVERLAY_OK` (2026-12-09).
