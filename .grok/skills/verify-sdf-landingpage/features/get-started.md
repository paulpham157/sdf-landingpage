# Get started

Get started takes a visitor from a call to action to the homepage install section, `Install it.`, which lists the four commands to run SDF. `How it works` jumps to the first proof section the same way. On the homepage the jump scrolls smoothly and moves keyboard focus to the section.

## Sub-features

- `start-header` jumps from the header `Get started` button to `#today` and focuses the section.
- `start-hero` does the same from the hero `Get started` link.
- `start-menu` does the same from `Get started` inside the Menu at 359 px or narrower.
- `start-cross-page` loads `/#today` from another page's header button.
- `start-install` shows the four install lines in order.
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
- No drive script exists yet. Write `drive/get-started.js` from these bullets and compose it with `control.sh script get-started`.

- **Header button.** On `/`, choose the header `Get started`. Script: `await clickIn(page, "banner", "link", "Get started")`. The URL becomes `BASE/#today`, and `await outerHtml(page, ":focus")` starts with `<section class="section band" id="today"`.
- **Hero link.** Reload `/` and choose the hero link. Script: `await page.goto(BASE + "/")` then `await clickIn(page, "main", "link", "Get started")`. Same URL and focus as the header button.
- **Menu entry.** Switch to a 340 px layout and choose the Menu's `Get started`. Script: `await narrow(page, true, 340)`, `await page.goto(BASE + "/")`, `await clickIn(page, "banner", "DisclosureTriangle", "Menu")`, `await clickIn(page, 'navigation "Menu"', "link", "Get started")`. Same URL and focus; the Menu closes. Reset with `await narrow(page, false)`.
- **Cross-page.** From `/pricing`, choose the header `Get started`. Script: `await page.goto(BASE + "/pricing")`, `await clickIn(page, "banner", "link", "Get started")`, `await page.waitForText("Install it.")`. The URL is `BASE/#today`.
- **Install lines.** Read the section. Script: `await page.read()`. In order, it has `go install github.com/paulpham157/sdf/cmd/sdf@latest`, `sdf serve`, `sdf init claude-code --write`, `sdf summary`, then links `prebuilt archive` (`https://github.com/paulpham157/sdf/releases/tag/v0.1.0`) and `the docs` (`https://docs.softwaredecisionfabric.tech/`).
- **How it works.** On `/`, choose `How it works`. Script: `await clickIn(page, 'navigation "Primary"', "link", "How it works")`. The URL is `BASE/#how-it-works` and focus starts with `<section class="section band" id="how-it-works"`.
- **Proof.** Call `shot` after each jump so the screenshot shows `Install it.` or `A checked commit.` at the top, then collect the run.

## Gotchas

- Same-page jumps animate for about 260 ms before focus moves. Query `:focus` once after the scroll settles. Do not loop on a fixed sleep.
- The cross-page jump is a normal page load to the fragment. The browser scrolls, but focus stays on the document (`:focus` is empty). That is current behavior, not a failure of `start-cross-page`.
- The header button and the hero link share the name `Get started`. Scope the click to `banner` or `main`, or the first match wins.
- At 390 px the Menu has no `Get started` link; the header button is still in the bar. Only at 359 px or narrower does it move into the Menu. That width has not been driven yet; prove it before relying on it.
- `prefers-reduced-motion: reduce` makes the jump instant. The end state is the same.
