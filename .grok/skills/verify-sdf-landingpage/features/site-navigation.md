# Site navigation

Site navigation lets a visitor reach every page from the header nav bar on wide screens or the Menu disclosure on narrow ones, from the footer, and from breadcrumbs. Keyboard users can skip to the main content, and an unknown path shows a 404 page with a way back.

## Sub-features

- `nav-bar` opens Pricing, Blog, One-pager, and Sample report from the header bar, and the brand link returns home.
- `nav-external` points Docs at `https://docs.softwaredecisionfabric.tech/` and GitHub at `https://github.com/paulpham157/sdf`.
- `nav-menu-open` opens the Menu at 1040 px or narrower and lists the same seven links as the bar.
- `nav-menu-close` closes the Menu with Escape and returns focus to `Menu`.
- `nav-footer` opens Overview, Pricing, Blog, One-pager, Sample Evidence Report, and Design partners from the footer.
- `nav-breadcrumb` shows `Overview` and the current page on every page except home and 404.
- `nav-skip` moves focus to the main content from `Skip to content`.
- `nav-404` shows `This page is not on the site.` with `Back to the overview` and `Become a design partner`.

## How to get to it (user POV)

- Use the header nav bar (`navigation "Primary"`) at 1041 px or wider.
- Choose `Menu` in the header at 1040 px or narrower.
- Use the footer nav (`navigation "Footer"`).
- Use the breadcrumb (`navigation "Breadcrumb"`).
- Press Tab once on any page to reach `Skip to content`.
- Type any path that is not a route, such as `/nope`.

## Driving it with BrowserOS neo run

Preconditions:

- `control.sh doctor` exits 0.
- No drive script exists yet. Write `drive/site-navigation.js` from these bullets and compose it with `control.sh script site-navigation`.

- **Header bar.** From `/`, choose each internal link in turn. Script: `await clickIn(page, 'navigation "Primary"', "link", "Pricing")` and `page.waitForText("Install the local collector. Hosted pricing is planned.")`. Repeat with `Blog` (`Notes from the referee`), `One-pager` (`Print or save as PDF`), and `Sample report` (`Format specimen`). Each lands on `BASE/<route>`.
- **Brand link.** From `/pricing`, choose the brand. Script: `await clickIn(page, "banner", "link", "Software Decision Fabric Local collector and decision ledger")`. The URL is `BASE/` and the H1 is `Know which agent work actually shipped.`.
- **External links.** Do not click. Script: `subtree(snapshot.text, 'navigation "Primary"')`. The `link "Docs"` line carries `[url="https://docs.softwaredecisionfabric.tech/"]` and the `link "GitHub"` line carries `[url="https://github.com/paulpham157/sdf"]`.
- **Open Menu.** Switch to the narrow layout and open it. Script: `await narrow(page, true)`, `await page.goto(BASE + "/")`, `await clickIn(page, "banner", "DisclosureTriangle", "Menu")`. The snapshot shows `DisclosureTriangle "Menu" [expanded]`, a `button "Close menu"`, and `navigation "Menu"` with How it works, Pricing, Blog, One-pager, Sample report, Docs, GitHub.
- **Close Menu.** Press Escape. Script: `await page.press("Escape")`. The snapshot shows `DisclosureTriangle "Menu" [collapsed]`, and `await outerHtml(page, ":focus")` is `<summary class="nav-summary">Menu</summary>`.
- **Menu link.** Reopen Menu and choose `Pricing`. Script: `await clickIn(page, 'navigation "Menu"', "link", "Pricing")`. The pricing H1 appears at `BASE/pricing`. Reset with `await narrow(page, false)`.
- **Footer.** From `/`, choose each footer link. Script: `await clickIn(page, 'navigation "Footer"', "link", "Design partners")` and `page.waitForText("Open an email draft")`. Repeat for the other five labels. Each lands on its route, with `Overview` landing on `BASE/`.
- **Breadcrumb.** On `/pricing`, choose `Overview`. Script: `await clickIn(page, 'navigation "Breadcrumb"', "link", "Overview")`. The URL is `BASE/`. On each page, `await outerHtml(page, '.crumbs [aria-current="page"]')` names that page.
- **Skip link.** On `/pricing`, press Tab then Enter. Script: `await page.press("Tab")`, check `await outerHtml(page, ":focus")` is `<a class="skip" href="#main">Skip to content</a>`, then `await page.press("Enter")`. The URL ends `/pricing#main` and focus is `<main id="main" tabindex="-1">`.
- **404.** Request an unknown path. Script: `await page.goto(BASE + "/nope")`. `goto` returns `{ status: 404 }`, the content has `This page is not on the site.`, and `namesIn(snapshot.text, "main", "link")` is `Back to the overview`, `Become a design partner`. Choose `Back to the overview` and the home H1 appears.
- **Proof.** Call `shot(page, step, shots)` with the Menu open, on the 404 page, and after the skip link, then collect the run.

## Gotchas

- The header shows either the bar or the Menu, never both. At the default BrowserOS width, `navigation "Menu"` is absent until `narrow(page, true)`.
- At 1040 px or narrower the brand link's accessible name is `Software Decision Fabric`. Wider, it is `Software Decision Fabric Local collector and decision ledger`.
- Choosing a Menu link closes the Menu and loads a new page. Re-open it before each Menu link.
- `How it works` never carries `aria-current`. The home page has no breadcrumb; its current marker is on the brand link.
- The skip link only gets focus from the first Tab after a fresh load. A click earlier in the run moves the focus start point.
- Unknown paths and draft posts share one 404 page. Assert the status and the copy, not a blog-specific message.
