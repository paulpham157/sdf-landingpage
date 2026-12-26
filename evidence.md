head 7802e49052a350f0595feab6fb86960fa6359374

| Criterion | Result | File | Line or screenshot |
| --- | --- | --- | --- |
| The homepage and pricing install lines show `sdf start` and `sdf stop` for macOS and Linux. | shown | `verify/get-started/02-install-after.png` | homepage block lists `sdf start` and `sdf stop`; `verify/get-started/result.json` line 8; `verify/pricing/02-pricing-install.png`; `verify/pricing/result.json` line 8. Base still showed `sdf serve`: `verify/get-started/before-02-install.png`, `verify/pricing/before-01-pricing-install.png` |
| Those lines do not say `sdf serve` serves a read-only page. | shown | `verify/get-started/result.json` | line 15 `start-install-no-readonly` ok; `verify/pricing/result.json` line 15 `pricing-install-no-readonly` ok; neither `02-install-after.png` nor `02-pricing-install.png` contains that sentence |
| The verify skill checks match the new lines. | shown | `verify/skill-get-started.md` | line 34 expects `@main`, `sdf start`, and `sdf stop`; `verify/skill-pricing.md` line 28 expects the same pricing block; both drives returned `verdict: PASS` |
| The install command matches the SDF docs. | shown | `verify/docs/sdf-readme-install.txt` | line 2 `go install github.com/paulpham157/sdf/cmd/sdf@main`; homepage and pricing screenshots show that same command. Base screenshots show `@latest` |
| A Windows visitor is still told to run `sdf serve`. | shown | `verify/get-started/02-install-after.png` | note reads `On Windows, run sdf serve.`; `verify/pricing/02-pricing-install.png` lists `On Windows, run sdf serve.`; `verify/get-started/result.json` line 14; `verify/pricing/result.json` line 14 |

red.txt: `$ node --test tests/install-copy.test.js` at head 955346e1298eb8114872a09b36d92cbd80441338, exit=1, line 8 `ℹ fail 2`.
green.txt: `$ node --test tests/install-copy.test.js` at head 7802e49052a350f0595feab6fb86960fa6359374, exit=0, line 7 `ℹ pass 2`.
