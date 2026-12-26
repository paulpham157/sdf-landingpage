import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { homeInstall, shipsToday } from "../src/data/site.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const installCommand = "go install github.com/paulpham157/sdf/cmd/sdf@main";
const staleInstall = "go install github.com/paulpham157/sdf/cmd/sdf@latest";

function read(relative) {
  return readFileSync(join(root, relative), "utf8");
}

function flattenStrings(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) value.forEach((item) => flattenStrings(item, out));
  else if (value && typeof value === "object") {
    Object.values(value).forEach((item) => flattenStrings(item, out));
  }
  return out;
}

/** Strings from `name.field` references on a page, which is what that page prints. */
function renderedStrings(pageSource, name, value) {
  const keys = new Set();
  for (const match of pageSource.matchAll(new RegExp(`${name}\\.([A-Za-z0-9_]+)`, "g"))) {
    keys.add(match[1]);
  }
  const parts = [];
  for (const key of keys) {
    if (Object.hasOwn(value, key)) parts.push(...flattenStrings(value[key]));
  }
  return parts;
}

function homepageInstallCopy() {
  const page = read("src/pages/index.astro");
  assert.match(page, /homeInstall\.lines/, "Homepage must render homeInstall.lines");
  assert.match(
    page,
    /homeInstall\.beforeArchive/,
    "Homepage must render the homeInstall install note",
  );
  assert.match(
    read("src/components/Footer.astro"),
    /shipsToday\.install/,
    "Homepage footer must render shipsToday.install",
  );
  return [
    ...renderedStrings(page, "homeInstall", homeInstall),
    shipsToday.install,
  ].join("\n");
}

function pricingInstallCopy() {
  const page = read("src/pages/pricing.astro");
  assert.match(page, /shipsToday\.install/, "Pricing must render shipsToday.install");
  assert.match(page, /shipsToday\.run/, "Pricing must render shipsToday.run");
  assert.match(
    read("src/components/Footer.astro"),
    /shipsToday\.install/,
    "Pricing footer must render shipsToday.install",
  );
  return renderedStrings(page, "shipsToday", shipsToday).join("\n");
}

function clauses(copy) {
  return copy
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function assertMacLinuxStartStop(copy, label) {
  assert.match(
    copy,
    /\bsdf start\b/,
    `${label} install copy must show sdf start for macOS and Linux`,
  );
  assert.match(
    copy,
    /\bsdf stop\b/,
    `${label} install copy must say to stop with sdf stop`,
  );
}

function assertInstallCommand(copy, label) {
  assert.match(
    copy,
    new RegExp(installCommand.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    `${label} install command must be ${installCommand}`,
  );
  assert.doesNotMatch(
    copy,
    new RegExp(staleInstall.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
    `${label} install copy must not use ${staleInstall}`,
  );
}

function assertServeDoesNotClaimReadOnlyPage(copy, label) {
  assert.doesNotMatch(
    copy,
    /sdf serve\b[\s\S]{0,160}read-only page/i,
    `${label} must not say sdf serve serves a read-only page`,
  );
  assert.doesNotMatch(
    copy,
    /read-only page[\s\S]{0,80}sdf serve\b/i,
    `${label} must not say sdf serve serves a read-only page`,
  );
}

function assertWindowsServe(copy, label) {
  const windowsClauses = clauses(copy).filter((clause) => /windows/i.test(clause));
  assert.ok(
    windowsClauses.length > 0,
    `${label} must keep a Windows line that names sdf serve`,
  );
  assert.ok(
    windowsClauses.some((clause) => /\bsdf serve\b/.test(clause)),
    `${label} Windows line must tell the visitor to run sdf serve`,
  );
  for (const clause of windowsClauses) {
    if (/macos|linux/i.test(clause)) continue;
    assert.doesNotMatch(
      clause,
      /\bsdf start\b/,
      `${label} must not tell a Windows visitor to run sdf start: ${clause}`,
    );
  }
  for (const clause of clauses(copy)) {
    if (/\bsdf serve\b/.test(clause) && !/windows/i.test(clause)) {
      assert.fail(
        `${label} tells a visitor to run sdf serve outside the Windows line: ${clause}`,
      );
    }
  }
}

test("homepage install copy leads with sdf start and sdf stop on macOS and Linux", () => {
  const copy = homepageInstallCopy();
  assertInstallCommand(copy, "Homepage");
  assertMacLinuxStartStop(copy, "Homepage");
  assertServeDoesNotClaimReadOnlyPage(copy, "Homepage");
  assertServeDoesNotClaimReadOnlyPage(
    shipsToday.body,
    "shipsToday, which pricing prints",
  );
  assertWindowsServe(copy, "Homepage");
});

test("pricing install copy leads with sdf start and sdf stop on macOS and Linux", () => {
  const copy = pricingInstallCopy();
  assertInstallCommand(copy, "Pricing");
  assertMacLinuxStartStop(copy, "Pricing");
  assertServeDoesNotClaimReadOnlyPage(copy, "Pricing");
  assertServeDoesNotClaimReadOnlyPage(shipsToday.body, "Pricing shipsToday block");
  assertWindowsServe(copy, "Pricing");
});
