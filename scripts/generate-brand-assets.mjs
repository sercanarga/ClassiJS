import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import sharp from "sharp";

const check = process.argv.includes("--check");
const runningURL = process.env.BRAND_BASE_URL || "http://127.0.0.1:5173";
let baseURL = (await isBrandPreview(runningURL)) ? runningURL : undefined;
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
  await waitForServer(`${baseURL}/social-card/`);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });
  await page.goto(`${baseURL}/social-card/`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const socialCard = await page.locator(".social-card").screenshot({
    animations: "disabled",
    caret: "hide",
    scale: "css",
  });
  const touchIcon = await sharp("public/favicon.svg")
    .resize(180, 180)
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();

  if (check) {
    await compare("social card", socialCard, "public/social-card.png");
    await compare("touch icon", touchIcon, "public/apple-touch-icon.png");
    console.log("Brand assets match their component and SVG sources.");
  } else {
    await writeFile("public/social-card.png", socialCard);
    await writeFile("public/apple-touch-icon.png", touchIcon);
    console.log("Generated social card and touch icon.");
  }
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
  throw new Error("Brand preview server did not start");
}

async function isBrandPreview(url) {
  return fetch(`${url}/social-card/`)
    .then(
      async (response) =>
        response.ok && (await response.text()).includes("ClassiJS Social Card"),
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
    const rasterNoise = [0, 1, 2, 3].every(
      (channel) =>
        Math.abs(
          expected.data[offset + channel] - actual.data[offset + channel],
        ) <= 6,
    );
    if (rasterNoise) ignoreMask[offset / 4] = 1;
  }
  const different = pixelmatch(
    actual.data,
    expected.data,
    null,
    actual.width,
    actual.height,
    { threshold: 0, includeAA: false, ignoreMask },
  );
  if (different) throw new Error(`${label} has ${different} differing pixels`);
}
