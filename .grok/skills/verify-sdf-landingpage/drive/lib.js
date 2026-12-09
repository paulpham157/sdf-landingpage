// Shared helpers for BrowserOS neo `run` scripts. control.sh prepends `const BASE = "<url>";`.
// The run runtime has only `browser`, `console`, and timers: no fetch, no DOM, no Node.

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
  const m = line && line.match(/\[ref=(e\d+)\]/);
  return m ? m[1] : null;
}

function namesIn(text, scope, role) {
  const re = new RegExp(`^- ${role} "([^"]*)"`);
  return (subtree(text, scope) || []).map((l) => l.match(re)).filter(Boolean).map((m) => m[1]);
}

async function clickIn(page, scope, role, name) {
  const snap = await page.snapshot({ mode: "interactive" });
  const ref = refIn(snap.text, scope, role, name);
  if (!ref) throw new Error(`no ${role} "${name}" under ${scope || "page"} at ${snap.url}`);
  await page.click(ref);
  return ref;
}

async function urlOf(page) {
  return (await page.snapshot({ mode: "interactive", depth: 1 })).url;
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

// At 1040 px or narrower the header swaps the nav bar for the Menu disclosure.
// At 359 px or narrower the header Get started button moves inside the Menu.
async function narrow(page, on, width = 390) {
  if (on) {
    await page.cdp(
      "Emulation.setDeviceMetricsOverride",
      JSON.stringify({ width, height: 844, deviceScaleFactor: 1, mobile: true }),
    );
  } else {
    await page.cdp("Emulation.clearDeviceMetricsOverride", "{}");
  }
}

async function shot(page, step, shots) {
  const s = await page.screenshot({ format: "png" });
  shots.push({ step, url: await urlOf(page), bytes: s.bytes });
}
