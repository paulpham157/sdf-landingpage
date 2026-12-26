# Pricing

Pricing tells a visitor that the local collector is free to install today, that Hosted Team and Enterprise are planned with amounts not published, and that the coding-agent list prices on the page are context, not SDF prices. Each tier's call to action opens the design-partner form with that plan chosen.

## Sub-features

- `pricing-install` leads with the install commands and the v0.1.0 archive link.
- `pricing-tiers` shows Hosted Team and Enterprise as Planned with `Amount not published` or `Not published`.
- `pricing-anchors` labels the OpenHands, Factory, and Ona figures `Not SDF pricing` and links each source.
- `pricing-faq` answers the seven questions under `Questions`.
- `pricing-cta-hosted` opens `/design-partners?plan=hosted` with Hosted Team selected.
- `pricing-cta-enterprise` opens `/design-partners?plan=enterprise` with Enterprise selected.

## How to get to it (user POV)

- Choose `Pricing` in the header nav bar, the Menu, or the footer.
- Type `/pricing` directly.

## Driving it with BrowserOS neo run

Preconditions:

- `control.sh doctor` exits 0.
- `control.sh script pricing` printed `<RUN>/evidence/pricing/run.js`.

- **Run the journey.** Call `run` with the composed script. The return has `verdict: "PASS"` for the install checks. Then run `control.sh collect <outputId> pricing`.
- **Open pricing.** From `/`, choose `Pricing`. Script: `await clickIn(page, 'navigation "Primary"', "link", "Pricing")` and `waitForText(page, "Install the local collector. Hosted pricing is planned.")`. The URL is `BASE/pricing`.
- **Install block.** Read the hero. Script: `await readMarkdown(page, ".page-hero")`. In order, it has `go install github.com/paulpham157/sdf/cmd/sdf@main`, `sdf start`, `sdf summary`, `sdf stop`, and `On Windows, run sdf serve.`, plus a `v0.1.0 prebuilt archives` link. The note says `On macOS and Linux, sdf start runs the receiver and sdf stop stops it.` It does not use `@latest` or `@v0.1.0` as the install command, and it does not say `sdf serve` serves a read-only page.
- **Tiers.** Script: `await page.read()`. It has `Hosted Team`, `Enterprise`, `Planned`, and `Not published`, and no `$` amount next to either tier.
- **List prices.** Script: `namesIn(snapshot.text, 'region "Coding-agent list prices, for context only"', "link")` and `await page.grep("Not SDF pricing|not SDF prices", { over: "content" })`. Links include `openhands.dev/pricing`, `factory.com/pricing`, `AWS Marketplace`, and both labels are found.
- **FAQ.** Script: `await page.grep("Why not per seat\\?|Can I self-host\\?", { over: "content" })`. Both questions are found.
- **Hosted CTA.** Choose `Join the design-partner program`. Script: `await clickIn(page, "main", "link", "Join the design-partner program")` and `page.waitForText("Open an email draft")`. The URL is `BASE/design-partners?plan=hosted`, and `await outerHtml(page, 'input[name="plan"]:checked')` is the input with `value="hosted"`.
- **Enterprise CTA.** Go back to `/pricing` and choose `Talk to us`. Script: `await page.goto(BASE + "/pricing")` then `await clickIn(page, "main", "link", "Talk to us")`. The URL ends `?plan=enterprise` and the checked input has `value="enterprise"`.
- **Proof.** Call `shot` on the pricing page and on the design-partner form with the plan selected, then collect the run.

## Gotchas

- The tier cards and the comparison table each carry a `Join the design-partner program` and a `Talk to us`. Below 860 px only the cards show; from 860 px only the table's `Next step` row shows. Either way the interactive snapshot has one pair. Scope to `main` and do not count links.
- The source links go to external sites. Assert their `[url=...]`; never click them.
- The page legitimately contains dollar figures, all inside the list-price section. A check for "no `$`" must target the tiers, not the whole page.
- The radio's checked state is a live property set by page script after load. Read it with `outerHtml(page, 'input[name="plan"]:checked')`. The `checked` attribute never appears in the HTML.
