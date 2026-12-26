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

// Reads matching elements' outer HTML. Uses CDP when the page exposes it.
// This BrowserOS run has no page.cdp, so the locator reads the live nodes.
async function outerHtml(page, selector) {
  if (typeof page.cdp === "function") {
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
  return page.locator(selector).evaluateAll((nodes) => nodes.map((node) => node.outerHTML));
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
