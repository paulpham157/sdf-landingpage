// Feature: get-started install lines (features/get-started.md). One run call.
const shots = [];
const opened = await openDrive("get-started", `${BASE}/`);
const page = opened.page;
let homeInstall = "";
let beforeShot = null;
let afterShot = null;

try {
  beforeShot = await shot(page, "home-before", shots);

  await clickIn(page, "banner", "link", "Get started");
  await page.getByRole("heading", { name: "Install it." }).waitFor();
  const headerUrl = await urlOf(page);
  check("start-header", headerUrl === `${BASE}/#today`, `banner Get started -> ${headerUrl}`);

  homeInstall = await readMarkdown(page, "#today");
  const lines = [
    "go install github.com/paulpham157/sdf/cmd/sdf@main",
    "sdf start",
    "sdf init claude-code --write",
    "sdf summary",
    "sdf stop",
  ];
  let at = -1;
  let ordered = true;
  for (const line of lines) {
    const i = homeInstall.indexOf(line, at + 1);
    if (i < 0 || i < at) ordered = false;
    at = i;
  }
  check("start-install-order", ordered, homeInstall.replace(/\s+/g, " ").slice(0, 400));
  check(
    "start-install-command",
    homeInstall.includes("go install github.com/paulpham157/sdf/cmd/sdf@main") &&
      !homeInstall.includes("go install github.com/paulpham157/sdf/cmd/sdf@latest"),
    "homepage install command is @main",
  );
  check(
    "start-install-start-stop",
    homeInstall.includes("sdf start") &&
      homeInstall.includes("sdf stop") &&
      homeInstall.includes(
        "On macOS and Linux, sdf start runs the receiver and sdf stop stops it.",
      ),
    "macOS and Linux start and stop",
  );
  check(
    "start-install-windows",
    homeInstall.includes("On Windows, run sdf serve."),
    "Windows visitor is told to run sdf serve",
  );
  check(
    "start-install-no-readonly",
    !/read-only page/i.test(homeInstall),
    "install section does not say sdf serve serves a read-only page",
  );
  check(
    "start-install-links",
    homeInstall.includes("https://github.com/paulpham157/sdf/releases/tag/v0.1.0") &&
      homeInstall.includes("https://docs.softwaredecisionfabric.tech/"),
    "archive and docs links",
  );
  afterShot = await shot(page, "install-after", shots);

  await page.goto(`${BASE}/`);
  await page.getByRole("heading", { name: "Know which agent work actually shipped." }).waitFor();
  await clickIn(page, "main", "link", "Get started");
  await page.getByRole("heading", { name: "Install it." }).waitFor();
  const heroUrl = await urlOf(page);
  check("start-hero", heroUrl === `${BASE}/#today`, `hero Get started -> ${heroUrl}`);

  await page.goto(`${BASE}/pricing`);
  await clickIn(page, "banner", "link", "Get started");
  await waitForText(page, "Install it.");
  const crossUrl = await urlOf(page);
  check("start-cross-page", crossUrl === `${BASE}/#today`, `pricing Get started -> ${crossUrl}`);
} catch (error) {
  check("get-started-run", false, String(error && error.message ? error.message : error));
} finally {
  await opened.task.close();
}

return verdict({
  feature: "get-started",
  base: BASE,
  homeInstall,
  shots,
  beforeShot,
  afterShot,
});
