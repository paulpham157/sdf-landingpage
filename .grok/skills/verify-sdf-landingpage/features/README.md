# sdf-landingpage verification map

This directory is the maintained source for verifying what a visitor can do on the SDF marketing site. Read this index before driving the site, then use the matching feature file as the recipe.

## Baseline preconditions

- `control.sh up` printed `ready: http://127.0.0.1:<port>`, and `VERIFY_RUN` names that run.
- `control.sh doctor` exits 0.
- BrowserOS neo answers `tabs` with `action: "list"`.
- Content is the checked-out repo. Published posts are `cite-the-source` (October 28, 2026) and `task-complete-is-a-claim` (October 20, 2026). `draft-not-published` is a draft. The contact address is `design-partners@softwaredecisionfabric.tech`.
- The default BrowserOS viewport (1235×1329 observed) is wider than 1040 px and shows the header nav bar. `narrow(page, true)` switches to the 390 px Menu layout.
- Never drive an instance that this verification run did not start.

## Driving conventions

- Drive through the BrowserOS neo MCP tool `run`, one call per journey, with the script from `control.sh script <feature>`.
- Click by role and accessible name inside a named landmark with `clickIn`. Never use refs from an earlier snapshot, coordinates, or tab order.
- Build every URL from `BASE`. Never hard-code the port.
- Open a fresh tab with `browser.open`, then close it and reset the viewport in `finally`.
- Do not navigate to external sites. Assert their link URLs instead.
- Treat names and copy in quotes as literal. They come from `src/data/site.ts` and the page sources.

## Proof and skip reporting

- A proof is the collected `run.js`, `result.json` with `verdict: "PASS"`, and one screenshot per step.
- Each check records its sub-feature ID and the entry point used in `detail`.
- Read text with `page.read` or `page.grep`, and state with `outerHtml`. Interactive snapshots omit both.
- Report an unreachable path with the attempted step and the unmet precondition.
- Do not report a skipped entry point as verified through a different path.

## Feature entry contract

Each feature file starts with an H1 title and one paragraph describing the visitor-visible behavior. It then uses exactly four H2 sections in this order.

1. `Sub-features` lists short IDs with one line for each behavior.
2. `How to get to it (user POV)` lists every visitor entry point.
3. `Driving it with BrowserOS neo run` starts with `Preconditions:` and uses labeled bullets that pair each visitor action with an exact `run` script line and the observable result.
4. `Gotchas` lists traps that can waste or invalidate a verification run.

Keep implementation details out of the map. Name only visitor paths, stable handles, required state, script lines, and observable proof.

## Features

- [Blog](./blog.md) covers the post index, opening a post, every way back to the index, and drafts staying unpublished. Drive script `drive/blog.js`, proven.
- [Site navigation](./site-navigation.md) covers the header bar, the narrow Menu, footer, breadcrumbs, skip link, and the 404 page. Recipe only.
- [Get started](./get-started.md) covers the `Get started` and `How it works` links that jump to homepage sections. Drive script `drive/get-started.js` covers the install lines and the header, hero, and cross-page jumps.
- [Pricing](./pricing.md) covers planned tiers, unpublished amounts, the labeled list prices, and the tier calls to action. Drive script `drive/pricing.js` covers the install block reached from the header.
- [Design-partner email draft](./design-partner-draft.md) covers the form, plan preselection, validation, the mailto handoff, and Copy address. Recipe only.

Not mapped yet: the one-pager `Print or save as PDF` button (opens the browser print dialog), the Sample Evidence Report page, and `llms.txt`.
