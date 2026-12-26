# Get started

Get started takes a visitor from a call to action to the homepage install section, `Install it.`, which lists the commands to run SDF. `How it works` jumps to the first proof section the same way. On the homepage the jump scrolls smoothly and moves keyboard focus to the section.

## Sub-features

- `start-header` jumps from the header `Get started` button to `#today` and focuses the section.
- `start-hero` does the same from the hero `Get started` link.
- `start-menu` does the same from `Get started` inside the Menu at 359 px or narrower.
- `start-cross-page` loads `/#today` from another page's header button.
- `start-install` shows the install lines in order: `@main`, `sdf start`, `sdf init`, `sdf summary`, `sdf stop`.
- `start-how` jumps from `How it works` to `#how-it-works` and focuses the section.

## How to get to it (user POV)

- Choose `Get started` in the header on any page.
- Choose `Get started` in the homepage hero.
- Open `Menu` at 359 px or narrower and choose `Get started`. From 360 px up, the header button stays in the bar instead.
- Choose `How it works` in the header nav bar or the Menu.
- Type `/#today` or `/#how-it-works` directly.

## Driving it with BrowserOS neo run

Preconditions:

- `control.sh doctor` exits 0.
- `control.sh script get-started` printed `<RUN>/evidence/get-started/run.js`.

- **Run the journey.** Call `run` with the composed script. The return has `verdict: "PASS"` for the install checks. Then run `control.sh collect <outputId> get-started`.
- **Header button.** On `/`, choose the header `Get started`. Script: `await clickIn(page, "banner", "link", "Get started")`. The URL becomes `BASE/#today`.
- **Hero link.** Reload `/` and choose the hero link. Script: `await page.goto(BASE + "/")` then `await clickIn(page, "main", "link", "Get started")`. Same URL as the header button.
- **Menu entry.** Switch to a 340 px layout and choose the Menu's `Get started`. Script: `await narrow(page, true, 340)`, `await page.goto(BASE + "/")`, `await clickIn(page, "banner", "DisclosureTriangle", "Menu")`, `await clickIn(page, 'navigation "Menu"', "link", "Get started")`. Same URL; the Menu closes. Reset with `await narrow(page, false)`. This entry is recipe-only until a drive covers it.
- **Cross-page.** From `/pricing`, choose the header `Get started`. Script: `await page.goto(BASE + "/pricing")`, `await clickIn(page, "banner", "link", "Get started")`, `await waitForText(page, "Install it.")`. The URL is `BASE/#today`.
- **Install lines.** Read the section. Script: `await readMarkdown(page, "#today")`. In order, it has `go install github.com/paulpham157/sdf/cmd/sdf@main`, `sdf start`, `sdf init claude-code --write`, `sdf summary`, `sdf stop`, then `On macOS and Linux, sdf start runs the receiver and sdf stop stops it. On Windows, run sdf serve.` and links `prebuilt archive` (`https://github.com/paulpham157/sdf/releases/tag/v0.1.0`) and `the docs` (`https://docs.softwaredecisionfabric.tech/`). It does not say `sdf serve` serves a read-only page, and it does not use `@latest`.
- **How it works.** On `/`, choose `How it works`. Script: `await clickIn(page, 'navigation "Primary"', "link", "How it works")`. The URL is `BASE/#how-it-works`. This entry is recipe-only until a drive covers it.
- **Proof.** Call `shot` on the homepage before the jump and again when `Install it.` is in view, then collect the run.

## Gotchas

- Same-page jumps animate for about 260 ms before focus moves. Query `:focus` once after the scroll settles. Do not loop on a fixed sleep.
- The cross-page jump is a normal page load to the fragment. The browser scrolls, but focus stays on the document (`:focus` is empty). That is current behavior, not a failure of `start-cross-page`.
- The header button and the hero link share the name `Get started`. Scope the click to `banner` or `main`, or the first match wins.
- At 390 px the Menu has no `Get started` link; the header button is still in the bar. Only at 359 px or narrower does it move into the Menu. That width has not been driven yet; prove it before relying on it.
- `prefers-reduced-motion: reduce` makes the jump instant. The end state is the same.
