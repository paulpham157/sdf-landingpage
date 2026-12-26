const BASE = "http://127.0.0.1:4321";
// Shared helpers for BrowserOS neo `run` scripts. control.sh prepends `const BASE = "<url>";`.
// The run runtime exposes Playwright `page`, plus `neo`. No fetch, no Node.

const checks = [];

function check(id, ok, detail) {
  checks.push({ id, ok: Boolean(ok), detail });
  return Boolean(ok);
}

function verdict(extra) {
  const failed = checks.filter((c) => !c.ok).map((c) => c.id);
  return { verdict: failed.length ? "FAIL" : "PASS", failed, checks, ...extra };
}

function sameNode(line, head) {
  return line === head || line.startsWith(`${head} `);
}

// Lines nested under the first snapshot line `- <scope>`, e.g. scope 'navigation "Primary"'.
// No scope means the whole snapshot.
function subtree(text, scope) {
  const lines = text.split("\n");
  if (!scope) return lines.map((l) => l.trimStart());
  const start = lines.findIndex((l) => sameNode(l.trimStart(), `- ${scope}`));
  if (start < 0) return null;
  const depth = lines[start].search(/\S/);
  const out = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].search(/\S/) <= depth) break;
    out.push(lines[i].trimStart());
  }
  return out;
}

function refIn(text, scope, role, name) {
  const lines = subtree(text, scope) || [];
  const line = lines.find((l) => sameNode(l, `- ${role} "${name}"`));
  const m = line && line.match(/\[ref=([^\]]+)\]/);
  return m ? m[1] : null;
}

function namesIn(text, scope, role) {
  const re = new RegExp(`^- ${role} "([^"]*)"`);
  return (subtree(text, scope) || []).map((l) => l.match(re)).filter(Boolean).map((m) => m[1]);
}

async function snapshotText(page) {
  return String(await page.ariaSnapshot());
}

async function clickIn(page, scope, role, name) {
  const text = await snapshotText(page);
  const ref = refIn(text, scope, role, name);
  if (!ref) throw new Error(`no ${role} "${name}" under ${scope || "page"} at ${page.url()}`);
  await page.getByRef(ref).click();
  return ref;
}

async function urlOf(page) {
  return page.url();
}

// Reads DOM state over CDP without running script in the page.
async function outerHtml(page, selector) {
  const doc = await page.cdp("DOM.getDocument", JSON.stringify({ depth: 0 }));
  const found = await page.cdp(
    "DOM.querySelectorAll",
    JSON.stringify({ nodeId: doc.root.nodeId, selector }),
  );
  const out = [];
  for (const nodeId of found.nodeIds) {
    const { outerHTML } = await page.cdp("DOM.getOuterHTML", JSON.stringify({ nodeId }));
    out.push(outerHTML);
  }
  return out;
}

async function readMarkdown(page, selector) {
  const opts = selector ? { page, selector } : { page };
  const md = await neo.readMarkdown(opts);
  return (md && md.markdown) || "";
}

async function waitForText(page, text) {
  await page.getByText(text, { exact: false }).first().waitFor();
  return { matched: true };
}

async function openDrive(name, url) {
  const task = await neo.createTask(name);
  await neo.describeTask({
    category: "testing-and-qa",
    summary: `Drive ${name} on the local SDF marketing preview`,
  });
  const page = await task.newPage();
  await page.goto(url);
  return { task, page };
}

// At 1040 px or narrower the header swaps the nav bar for the Menu disclosure.
// At 359 px or narrower the header Get started button moves inside the Menu.
async function narrow(page, on, width = 390) {
  if (on) await page.setViewportSize({ width, height: 844 });
  else await page.setViewportSize({ width: 1235, height: 1329 });
}

async function shot(page, step, shots) {
  const buf = await page.screenshot();
  shots.push({ step, url: page.url(), bytes: buf.length || buf.byteLength || 0 });
  return buf;
}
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
