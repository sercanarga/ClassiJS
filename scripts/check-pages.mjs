import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";

const configuredBase = process.env.PUBLIC_BASE_PATH?.trim();
const normalizedBase = configuredBase?.replace(/^\/+|\/+$/g, "") ?? "";
const base = normalizedBase ? `/${normalizedBase}` : "";
const configuredSite = process.env.PUBLIC_SITE_URL?.trim();

assert.ok(configuredSite, "PUBLIC_SITE_URL is required for the Pages check");

const site = new URL(
  configuredSite.endsWith("/") ? configuredSite : `${configuredSite}/`,
);
const html = await readFile("dist/docs/overview/index.html", "utf8");
const document = new JSDOM(html).window.document;

assert.equal(
  document.querySelector(".gallery-brand")?.getAttribute("href"),
  `${base}/docs/overview/`,
);
assert.equal(
  document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
  new URL("docs/overview/", site).href,
);
assert.equal(
  document.querySelector('link[rel="icon"]')?.getAttribute("href"),
  new URL("favicon.svg", site).href,
);
assert.equal(
  document.querySelector('link[rel="manifest"]')?.getAttribute("href"),
  new URL("site.webmanifest", site).href,
);

const internalLinks = [
  ...document.querySelectorAll('.cj-tree a[href*="/docs/"]'),
];
assert.ok(internalLinks.length, "No documentation navigation links found");
for (const link of internalLinks) {
  const href = link.getAttribute("href");
  assert.ok(href.startsWith(`${base}/docs/`), `Unscoped link: ${href}`);
}

const builtAssets = [
  ...document.querySelectorAll(
    'link[href*="/_astro/"], script[src*="/_astro/"]',
  ),
];
assert.ok(builtAssets.length, "No built Astro assets found");
for (const asset of builtAssets) {
  const path = asset.getAttribute("href") ?? asset.getAttribute("src");
  assert.ok(path.startsWith(`${base}/_astro/`), `Unscoped asset: ${path}`);
}

for (const asset of [
  "favicon.svg",
  "apple-touch-icon.png",
  "social-card.png",
  "site.webmanifest",
  "robots.txt",
]) {
  await access(`dist/${asset}`);
}

console.log(`GitHub Pages output verified at ${site.href}`);
