const BASE = "http://127.0.0.1:4321";
const checks = [];
function check(id, ok, detail) {
  checks.push({ id, ok: Boolean(ok), detail });
}
const task = await neo.createTask("before install");
await neo.describeTask({
  category: "testing-and-qa",
  summary: "Read base install copy on homepage and pricing",
});
const page = await task.newPage();
let homeBefore = null;
let homeInstallShot = null;
let pricingBefore = null;
let pricingInstallShot = null;
let homeInstall = "";
let pricingInstall = "";
try {
  await page.goto(`${BASE}/`);
  homeBefore = await page.screenshot();
  const snap = String(await page.ariaSnapshot());
  const banner = snap.split("- main")[0];
  const started = banner.match(/link "Get started" \[ref=([^\]]+)\]/);
  if (!started) throw new Error("no banner Get started");
  await page.getByRef(started[1]).click();
  await page.getByRole("heading", { name: "Install it." }).waitFor();
  const md = await neo.readMarkdown({ page, selector: "#today" });
  homeInstall = md.markdown || "";
  check("before-home-latest", homeInstall.includes("go install github.com/paulpham157/sdf/cmd/sdf@latest"), "base homepage uses @latest");
  check("before-home-serve", homeInstall.includes("sdf serve"), "base homepage shows sdf serve");
  homeInstallShot = await page.screenshot();

  await page.goto(`${BASE}/`);
  const snap2 = String(await page.ariaSnapshot());
  const pricing = snap2.match(/link "Pricing" \[ref=([^\]]+)\]/);
  if (!pricing) throw new Error("no Pricing link");
  await page.getByRef(pricing[1]).click();
  await page.getByText("Install the local collector. Hosted pricing is planned.").first().waitFor();
  pricingBefore = await page.screenshot();
  const pmd = await neo.readMarkdown({ page, selector: ".page-hero" });
  pricingInstall = pmd.markdown || "";
  check("before-pricing-latest", pricingInstall.includes("go install github.com/paulpham157/sdf/cmd/sdf@latest"), "base pricing uses @latest");
  check("before-pricing-serve", pricingInstall.includes("sdf serve"), "base pricing shows sdf serve");
  pricingInstallShot = await page.screenshot();
} catch (error) {
  check("before-run", false, String(error && error.message ? error.message : error));
} finally {
  await task.close();
}
const failed = checks.filter((c) => !c.ok).map((c) => c.id);
return {
  verdict: failed.length ? "FAIL" : "PASS",
  failed,
  checks,
  base: BASE,
  homeInstall,
  pricingInstall,
  homeBefore,
  homeInstallShot,
  pricingBefore,
  pricingInstallShot,
};
