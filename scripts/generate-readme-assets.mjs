import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";

const check = process.argv.includes("--check");
const runningURL = process.env.README_ASSET_BASE_URL || "http://127.0.0.1:5173";
let baseURL = (await isDocumentation(runningURL)) ? runningURL : undefined;
let server;

if (!baseURL) {
  const port = await availablePort();
  baseURL = `http://127.0.0.1:${port}`;
  server = spawn(
    process.execPath,
    [
      "node_modules/astro/bin/astro.mjs",
      "dev",
      "--host",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    { stdio: "ignore" },
  );
}

let browser;
try {
  await waitForServer(`${baseURL}/docs/basic-buttons/`);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1000, height: 700 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    reducedMotion: "reduce",
    locale: "en-US",
  });
  await page.route("https://api.github.com/repos/**", (route) =>
    route.fulfill({
      status: 200,
      headers: { "access-control-allow-origin": "*" },
      contentType: "application/json",
      body: JSON.stringify({ stargazers_count: 1234 }),
    }),
  );
  await mkdir("public/readme", { recursive: true });

  for (const { name, route } of [
    { name: "components", route: "basic-buttons" },
    { name: "trees", route: "basic-trees" },
  ]) {
    await page.goto(`${baseURL}/docs/${route}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const image = await page.screenshot({
      animations: "disabled",
      caret: "hide",
      scale: "css",
    });
    const path = `public/readme/${name}.png`;
    if (check) await compare(name, image, path);
    else await writeFile(path, image);
  }

  console.log(
    check
      ? "README images match the documentation interface."
      : "Generated README images from the documentation interface.",
  );
} finally {
  await browser?.close();
  server?.kill("SIGTERM");
}

async function availablePort() {
  const probe = createServer();
  await new Promise((resolve, reject) => {
    probe.once("error", reject);
    probe.listen(0, "127.0.0.1", resolve);
  });
  const address = probe.address();
  const selected = typeof address === "object" && address ? address.port : 0;
  await new Promise((resolve) => probe.close(resolve));
  if (!selected) throw new Error("Could not allocate a local port");
  return selected;
}

async function waitForServer(url) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (
      await fetch(url)
        .then((response) => response.ok)
        .catch(() => false)
    )
      return;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error("Documentation preview did not start");
}

async function isDocumentation(url) {
  return fetch(`${url}/docs/basic-buttons/`)
    .then(
      async (response) =>
        response.ok && (await response.text()).includes("Basic Buttons"),
    )
    .catch(() => false);
}

async function compare(label, actualBuffer, expectedPath) {
  const expected = PNG.sync.read(await readFile(expectedPath));
  const actual = PNG.sync.read(actualBuffer);
  if (actual.width !== expected.width || actual.height !== expected.height)
    throw new Error(`${label} dimensions changed`);

  const ignoreMask = Buffer.alloc(actual.width * actual.height);
  for (let offset = 0; offset < actual.data.length; offset += 4) {
    if (
      [0, 1, 2, 3].every(
        (channel) =>
          Math.abs(
            expected.data[offset + channel] - actual.data[offset + channel],
          ) <= 6,
      )
    )
      ignoreMask[offset / 4] = 1;
  }

  const different = pixelmatch(
    actual.data,
    expected.data,
    null,
    actual.width,
    actual.height,
    { threshold: 0, includeAA: false, ignoreMask },
  );
  if (different)
    throw new Error(`${label} changed by ${different} relevant pixels`);
}
