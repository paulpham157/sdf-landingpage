fix head e39e42fe70205a788e869dc47b6124f5c0cad105

The homepage, pricing, and blog drives ran on this fix head. The blog drive at that commit still called `browser.open`, and `outerHtml` called `page.cdp`, which this BrowserOS run does not provide. The verify skill was updated so the same `lib.js` could drive blog, then the blog journey was run again. Production copy and `tests/install-copy.test.js` stayed unchanged.

| Criterion | Result | File | Line or screenshot |
| --- | --- | --- | --- |
| The homepage and pricing install lines show `sdf start` and `sdf stop` for macOS and Linux. | shown | `verify/get-started/02-install-after.png` | homepage block lists `sdf start` and `sdf stop`; `verify/get-started/result.json` line 20; `verify/pricing/02-pricing-install.png`; `verify/pricing/result.json` line 20. Base still showed `sdf serve`: `verify/get-started/before-02-install.png`, `verify/pricing/before-01-pricing-install.png` |
| Those lines do not say `sdf serve` serves a read-only page. | shown | `verify/get-started/result.json` | line 31 `start-install-no-readonly` ok; `verify/pricing/result.json` line 31 `pricing-install-no-readonly` ok; neither `02-install-after.png` nor `02-pricing-install.png` contains that sentence |
| The verify skill checks match the new lines. | shown | `verify/skill-get-started.md` | line 34 expects `@main`, `sdf start`, and `sdf stop`; `verify/skill-pricing.md` line 28 expects the same pricing block; both drives returned `verdict: PASS` |
| The install command matches the SDF docs. | shown | `verify/docs/sdf-readme-install.txt` | line 2 `go install github.com/paulpham157/sdf/cmd/sdf@main`; homepage and pricing screenshots show that same command. Base screenshots show `@latest` |
| A Windows visitor is still told to run `sdf serve`. | shown | `verify/get-started/02-install-after.png` | note reads `On Windows, run sdf serve.`; `verify/pricing/02-pricing-install.png` lists `On Windows, run sdf serve.`; `verify/get-started/result.json` line 26; `verify/pricing/result.json` line 26 |
| Review blocker: the blog drive can compose and run against the same `lib.js`, and `outerHtml` runs. | shown | `verify/blog/result.json` | line 10 `blog-current` returned `<a href="/blog" aria-current="page">Blog</a>` twice and `<span aria-current="page">Blog</span>`; line 35 `blog-post-breadcrumb` returned `<span aria-current="page">Task complete is still a claim</span>`; `verdict` PASS; the drive did not fail with `outerHtml is not defined`. `verify/lib.js` line 66 defines `outerHtml`. Screenshots: `verify/blog/01-index.png`, `verify/blog/02-post.png` |

green.txt: `$ node --test tests/install-copy.test.js` at head e39e42fe70205a788e869dc47b6124f5c0cad105, exit=0, line 7 `ℹ pass 2`.
checks.txt: `$ npm run build && npm run check:copy && npm run check:jsonld && npm run test:deploy && npm run test:env-file` at the same head, exit=0.
