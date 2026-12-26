---
name: verify-sdf-landingpage
description: "Drive the sdf-landingpage marketing site (softwaredecisionfabric.tech, Astro 7 static build) the way a visitor does: build into a scratch run dir, serve it with astro preview on 127.0.0.1, click through it in BrowserOS neo via its MCP `run` tool, and keep screenshots, snapshots, and logs as proof outside the repo. Use to prove a page, link, navigation path, or the design-partner form works in a real browser after changing src/, public/, or astro.config.mjs."
---

# Verify sdf-landingpage

The surface is a static web UI: 9 built pages (`/`, `/pricing`, `/blog`, two posts, `/one-pager`, `/sample-evidence-report`, `/design-partners`, `404`). There is no backend, database, auth, or env var. Content comes from `src/data/site.ts` and `src/content/blog/`. The rest of the repo is checked elsewhere, not by this skill: `npm run check:copy` and `npm run check:jsonld` read `dist/` (copy rules, JSON-LD, `llms.txt`, sitemap, `_headers`), and `npm run test:deploy` / `npm run test:env-file` cover the deploy scripts.

Rules that override everything below:

- Drive pages only through the BrowserOS neo MCP server `browseros-neo`. Never install or run Playwright, Puppeteer, Selenium, headless Chrome, or any other browser package.
- Never deploy. No `npm run deploy`, no `wrangler`, no Cloudflare API. This skill never needs `.env`; do not read it.
- Kill only the preview PID that `control.sh` recorded. Never `pkill node` or kill by name.
- Leave `dist/` alone. The skill builds into its own run dir.

Run every command from the repo root. `control.sh` means `.grok/skills/verify-sdf-landingpage/scripts/control.sh`.

## Launch

```bash
.grok/skills/verify-sdf-landingpage/scripts/control.sh up            # first free port in 4321-4421
.grok/skills/verify-sdf-landingpage/scripts/control.sh up --port 4400  # exact port; refused if busy
```

`up` checks Node 22+ and `node_modules/.bin/astro` (run `npm ci` once if it is missing). It runs `astro build --outDir <RUN>/site` (about 3 s), then starts `astro preview --ignore-lock --host 127.0.0.1 --port <port> --outDir <RUN>/site` in its own session, so the server outlives the shell that ran `up`. It returns only when `logs/preview.log` says `ready in`, `GET /` returns the page titled `SDF: Know which agent work actually shipped`, and the recorded PID owns `127.0.0.1:<port>`. Output:

```text
ready: http://127.0.0.1:4321 (preview pid 12345)
RUN=/Users/<you>/.cache/verify-sdf-landingpage/runs/20261209-150240-82096
evidence: /Users/<you>/.cache/verify-sdf-landingpage/runs/20261209-150240-82096/evidence
```

Export `VERIFY_RUN=<RUN>` for the rest of the task. Without it, every command acts on the newest live run.

Why not the package scripts: `npm run dev` serves unbuilt modules plus the Astro dev toolbar, and `npm run preview` passes a bare `--host` (listens on every interface, LAN-visible) and serves the shared `dist/`. Astro 7 also auto-backgrounds `astro preview` into a detached process the caller does not own when it detects an agent, unless `--ignore-lock` is passed.

The build regenerates gitignored caches in the repo (`.astro/*.d.ts`, `.astro/collections/`, `node_modules/.astro/`). That is expected. Teardown is `control.sh down` (see Cleanup).

## Doctor

```bash
.grok/skills/verify-sdf-landingpage/scripts/control.sh doctor
```

Read-only. Exit 0 means the instance is worth driving; exit 1 means stop and fix it. Each line is `ok:` or `FAIL:`. It checks that the run was built from this checkout, that the recorded PID is `astro preview` of this run's site dir and owns `127.0.0.1:<port>`, that `GET /` is the SDF home page and its `/_astro/*.css` is served, that `/blog` is 200 and an unknown path is 404, and that no file under `src/`, `public/`, `astro.config.mjs`, `package.json`, `package-lock.json`, or `tsconfig.json` is newer than the build. A stale build prints `FAIL: sources changed since build: ...`; run `down`, then `up`.

Run it before the first drive and again whenever a drive result looks wrong. Then check BrowserOS: the first BrowserOS call of a connection is `tabs` with `action: "list"`.

## Drive

The harness is the BrowserOS neo MCP server `browseros-neo`, tool `run`: async JavaScript against its `browser` SDK, one call per feature journey. In Grok's agent host, load the schema once with `GetDynamicTools` `{"namespace": "browseros-neo", "toolName": "run"}`, then call `CallDynamicTool` with `namespace: "browseros-neo"`, `toolName: "run"`. A client that exposes MCP tools directly calls `run` on server `browseros-neo` with the same arguments. The granular tools (`tabs`, `navigate`, `snapshot`, `screenshot`, `act`) are fallbacks for debugging one step.

1. Call `tabs` with `action: "list"`. Leave everything under "User's tabs" alone.
2. Optional: `name_session` with `{"name": "verify sdf landing", "category": "testing-and-qa"}`.
3. Compose the script: `control.sh script blog`. It writes `<RUN>/evidence/blog/run.js` (`const BASE = "<url>";` + `drive/lib.js` + `drive/blog.js`) and prints that path.
4. Call `run` with `{"code": "$file:<printed path>", "maxChars": 60000}`. Grok's `CallDynamicTool` replaces a string argument whose whole value is `$file:/absolute/path` with that file's contents. In other clients, read the file and pass its text as `code`.
5. Read the return value: `verdict` (`PASS` or `FAIL`), `failed` (check ids), and `checks[]` with `id`, `ok`, `detail`. The tool output ends with `[Saved output: <outputId>]`.
6. Collect it: `control.sh collect <outputId> blog`.

Drive scripts that exist today: `drive/blog.js`, `drive/get-started.js`, and `drive/pricing.js`. Every other feature in `features/` has a recipe only. To prove one, write `drive/<feature>.js` from its recipe using the `drive/lib.js` helpers, then run it the same way.

Current BrowserOS neo `run` exposes Playwright `page` methods and `neo`. `drive/lib.js` reads the tree with `page.ariaSnapshot()`, clicks a fresh `[ref=eN]` through `page.getByRef`, reads copy with `neo.readMarkdown`, and opens a task tab with `neo.createTask`.

Writing a drive script:

- Click by role and accessible name inside a named landmark from `page.ariaSnapshot()`: `await clickIn(page, 'navigation "Primary"', "link", "Blog")`. Refs like `e12` or `f3e12` change after every navigation; never hard-code them. Landmarks: `banner`, `navigation "Primary"` (viewport 1041 px or wider), `DisclosureTriangle "Menu"` and `navigation "Menu"` (1040 px or narrower), `navigation "Breadcrumb"` (every page except home and 404), `main`, `contentinfo` holding `navigation "Footer"`.
- For the narrow layout, call `await narrow(page, true)` (CDP device-metrics override, 390×844; pass a third argument for another width), then `await narrow(page, false)` in a `finally`.
- After a click that navigates, wait for the destination's own text with `page.waitForText(...)` and check `.matched`. Never add a fixed sleep after navigation.
- Interactive snapshots omit paragraph text, `aria-current`, and checked/focus/validity state. Read text with `page.read()` or `page.grep(regex, { over: "content" })`. Read attributes and live state with `outerHtml(page, selector)`, a CDP DOM query that runs no script in the page, e.g. `'[aria-current="page"]'`, `'input[name="plan"]:checked'`, `':focus'`, `'#partner-form :invalid'`. Do not use `evaluateInPage`; it runs inside the page.
- Open the tab with `browser.open(...)` and close it in `finally`. Tab ownership does not carry across separate MCP calls: a later `tabs list` can label a tab your own `run` opened as the user's. Find leftovers by URL prefix `BASE`, not by label.
- One `run` call has a 60 s budget; about 8 local navigations fit.
- Never follow external links (Docs, GitHub, price sources). Assert their `[url=...]` in the snapshot instead.

## Evidence

Everything lives outside the repo under `~/.cache/verify-sdf-landingpage/runs/<run-id>/`. Set `VERIFY_SDF_LANDINGPAGE_HOME` to move the root.

| Path | Holds |
| --- | --- |
| `evidence/<feature>/run.js` | The exact script sent to `run` (the action) |
| `evidence/<feature>/<outputId>/result.json` | The return value under `structuredContent.value`: verdict, checks, URLs, DOM excerpts (the resulting state) |
| `evidence/<feature>/<outputId>/screenshot*.png` | One PNG per `page.screenshot` call in that run |
| `logs/build.log`, `logs/preview.log` | Build output and server log |
| `instance.env` | Written by `down`: PID, port, URL, git rev, dirty-file count, start and stop times |

`collect` copies BrowserOS's own store, `~/.browseros/tool-output/<session>/<outputId>/`, which expires after 24 hours. It needs BrowserOS on the same machine. Otherwise, fetch parts with `read_output` (`outputId`, `part`, `encoding: "base64"`, 64 KB chunks) and decode them into `evidence/<feature>/`.

Proof standards:

- Exercise the visitor path. Click the link or button by its accessible name on the page where a visitor sees it. `page.goto` only sets a starting page or proves a direct-URL entry point; it never stands in for a click.
- Capture the action and the resulting state: `run.js`, `result.json`, and per-step screenshots. A screenshot of the final screen alone is not proof.
- Check the side effect the feature claims. With no backend, the observable effects are the URL and hash, focus, `aria-current`, form validity, the `mailto:` handoff to the OS mail app, and clipboard writes.
- Cover every entry point the feature file lists. Report a skipped entry point as skipped, never as verified through another path.
- `astro preview` stands in for Cloudflare Pages and skips things production does: it does not apply `public/_headers` (CSP, `X-Frame-Options`), Cloudflare email obfuscation (what the `<!--email_off-->` markers guard against), or Pages' trailing-slash and redirect handling (`/blog/` is 404 here). A PASS here says nothing about those.

## Cleanup

1. Check the drive closed its tab: `tabs` with `action: "list"`. Close only tabs whose URL starts with `BASE`: `tabs` with `action: "close"`, `page: <id>`.
2. `control.sh down`. It sends TERM (KILL after 5 s) to the recorded PID only while that PID is still `astro preview` of this run's site, refuses to delete anything outside the runs root, removes `<RUN>/site` and `build.stamp`, renames `state.env` to `instance.env`, and lists the kept evidence and log files.
3. Confirm: `ls <RUN>/evidence/<feature>/*/` still shows `result.json` and the screenshots, and `lsof -nP -iTCP:<port> -sTCP:LISTEN` prints nothing.

After any failed attempt, run `down` before the next `up`, so broken runs do not strand a server.

## Helpers

`scripts/control.sh` (executable):

| Command | Does |
| --- | --- |
| `control.sh up [--port N]` | Build into a new run dir, start preview, wait until usable, print `RUN=` |
| `control.sh doctor` | Read-only health check; exit 0 or 1 |
| `control.sh url` | Print the base URL |
| `control.sh script <feature>` | Write `<RUN>/evidence/<feature>/run.js` from `drive/<feature>.js`; print its path |
| `control.sh collect <outputId> <label>` | Copy a BrowserOS saved output into `<RUN>/evidence/<label>/<outputId>/` |
| `control.sh down` | Stop our preview, remove the build, keep evidence and logs |
| `control.sh runs` | List runs as `live` or `down` |

`drive/lib.js` runs inside `run`: `clickIn(page, scope, role, name)`, `refIn(text, scope, role, name)`, `namesIn(text, scope, role)`, `subtree(text, scope)`, `urlOf(page)`, `outerHtml(page, selector)`, `narrow(page, on, width = 390)`, `shot(page, step, shots)`, `check(id, ok, detail)`, `verdict(extra)`.

## Isolation

Instances can run side by side. Each `up` gets its own run dir and the next free port (4321, 4322, and so on); pass `VERIFY_RUN` to pick one. Do not start two `up` builds at the same moment, because both rewrite the repo's `.astro/` type files. Never drive a server this skill did not start, such as the user's `npm run dev` on 4321. `up` skips busy ports and `doctor` proves PID ownership.

## Feature map

`features/README.md` indexes one file per visitor-facing feature. It is the maintained verification source; keep it honest with `/maintain-verification-skill`.
