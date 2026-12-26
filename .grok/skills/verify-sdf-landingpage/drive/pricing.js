// Feature: pricing install block (features/pricing.md). One run call.
const shots = [];
const opened = await openDrive("pricing", `${BASE}/`);
const page = opened.page;
let pricingInstall = "";
let beforeShot = null;
let afterShot = null;

try {
  beforeShot = await shot(page, "home-before", shots);

  await clickIn(page, 'navigation "Primary"', "link", "Pricing");
  await waitForText(page, "Install the local collector. Hosted pricing is planned.");
  const url = await urlOf(page);
  check("pricing-open", url === `${BASE}/pricing`, `Primary Pricing -> ${url}`);

  pricingInstall = await readMarkdown(page, ".page-hero");
  const block = [
    "go install github.com/paulpham157/sdf/cmd/sdf@main",
    "sdf start",
    "sdf summary",
    "sdf stop",
    "On Windows, run sdf serve.",
  ];
  let at = -1;
  let ordered = true;
  for (const line of block) {
    const i = pricingInstall.indexOf(line, at + 1);
    if (i < 0 || i < at) ordered = false;
    at = i;
  }
  check("pricing-install-order", ordered, pricingInstall.replace(/\s+/g, " ").slice(0, 500));
  check(
    "pricing-install-command",
    pricingInstall.includes("go install github.com/paulpham157/sdf/cmd/sdf@main") &&
      !pricingInstall.includes("go install github.com/paulpham157/sdf/cmd/sdf@latest") &&
      !pricingInstall.includes("go install github.com/paulpham157/sdf/cmd/sdf@v0.1.0"),
    "pricing install command is @main",
  );
  check(
    "pricing-install-start-stop",
    pricingInstall.includes("sdf start") &&
      pricingInstall.includes("sdf stop") &&
      pricingInstall.includes(
        "On macOS and Linux, sdf start runs the receiver and sdf stop stops it.",
      ),
    "macOS and Linux start and stop",
  );
  check(
    "pricing-install-windows",
    pricingInstall.includes("On Windows, run sdf serve."),
    "Windows visitor is told to run sdf serve",
  );
  check(
    "pricing-install-no-readonly",
    !/read-only page/i.test(pricingInstall),
    "pricing install block does not say sdf serve serves a read-only page",
  );
  check(
    "pricing-install-archive",
    pricingInstall.includes("v0.1.0 prebuilt archives"),
    "archive link label",
  );
  afterShot = await shot(page, "pricing-install", shots);
} catch (error) {
  check("pricing-run", false, String(error && error.message ? error.message : error));
} finally {
  await opened.task.close();
}

return verdict({
  feature: "pricing",
  base: BASE,
  pricingInstall,
  shots,
  beforeShot,
  afterShot,
});
