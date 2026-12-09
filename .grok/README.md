# `.grok/` — shared Grok Build pack (sdf-landingpage)

Committed allowlisted skills/agents/workflows so clones share the same
Matt → pstack loop. Content is synced from host `~/.grok` via
`overlay.manifest` + `scripts/sync-grok-overlay.sh`.

| Path | Role |
| --- | --- |
| `overlay.manifest` | Allowlist (`[skills]`, optional `[skills.local]`, agents, workflows) |
| `scripts/sync-grok-overlay.sh` | Re-copy from `~/.grok` (does not overwrite config/lsp/README) |
| `skills/` | Pipeline + Astro, Cloudflare, and CI skills |
| `agents/` | `poteto-agent`, `comment-sicko` |
| `workflows/` | e.g. `implement-spec.js` |
| `config.toml` / `lsp.json` | Repo permissions + LSP |

## Sync

```bash
./.grok/scripts/sync-grok-overlay.sh
```

`[skills.local]` entries stay in-repo (symlinks/stubs) and are never overwritten
from home. Do not put secrets, auth, bin, or token-bearing MCP here.

Trust this folder so project skills load (`grok inspect` → `project`).
