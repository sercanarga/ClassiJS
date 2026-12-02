import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const routes = [
  "basic-buttons",
  "basic-tabs",
  "checkbox",
  "radio",
  "text-field",
  "code-block",
  "basic-panels",
  "date-month-picker",
  "thumbnail-view",
  "basic-trees",
  "color-field",
];
const baseURL = process.env.VISUAL_BASE_URL || "http://127.0.0.1:5173";
let server;
let browser;

try {
  const ready = () =>
    fetch(`${baseURL}/docs/overview/`, { signal: AbortSignal.timeout(2000) })
      .then((response) => response.ok)
      .catch(() => false);
  if (!(await ready()) && !process.env.VISUAL_BASE_URL)
    server = spawn(
      process.execPath,
      [
        "node_modules/astro/bin/astro.mjs",
        "dev",
        "--host",
        "127.0.0.1",
        "--port",
        "5173",
      ],
      { stdio: "ignore" },
    );
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await ready()) break;
    if (attempt === 99) throw new Error(`Gallery unavailable: ${baseURL}`);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.VISUAL_CHROMIUM || undefined,
    args: ["--disable-gpu"],
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
    deviceScaleFactor: 1,
    colorScheme: "light",
    reducedMotion: "reduce",
    locale: "en-US",
  });
  const covered = new Set();
  const browserErrors = [];
  page.on("pageerror", (error) => browserErrors.push(error.message));

  for (const route of routes) {
    await page.goto(`${baseURL}/docs/${route}/`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.getByText("Styles", { exact: true }).click();
    const editor = page.locator("[data-style-editor]");
    const controls = editor.locator("[data-style-property]");
    const count = await controls.count();
    assert.ok(count, `${route}: no style controls`);
    const preview = page.locator(`#${route}-preview`);
    const defaults = new Map();

    for (let index = 0; index < count; index++) {
      const control = controls.nth(index);
      const token = await control.getAttribute("data-style-property");
      const initial = await control.inputValue();
      defaults.set(token, initial);
      covered.add(token);
      await control.fill("#123456");
      assert.equal(
        await preview.evaluate(
          (element, name) => element.style.getPropertyValue(name),
          token,
        ),
        "#123456",
        `${route}: ${token} was not applied inline`,
      );
      assert.equal(
        (
          await preview.evaluate(
            (element, name) => getComputedStyle(element).getPropertyValue(name),
            token,
          )
        ).trim(),
        "#123456",
        `${route}: ${token} was not available to component styles`,
      );
    }

    await editor.locator("[data-style-reset]").click();
    for (let index = 0; index < count; index++) {
      const control = controls.nth(index);
      const token = await control.getAttribute("data-style-property");
      assert.equal(
        await preview.evaluate(
          (element, name) => element.style.getPropertyValue(name),
          token,
        ),
        "",
        `${route}: ${token} remained after reset`,
      );
      assert.equal(
        await control.inputValue(),
        defaults.get(token),
        `${route}: ${token} input did not reset`,
      );
    }
  }

  assert.deepEqual(
    browserErrors,
    [],
    `browser errors: ${browserErrors.join(", ")}`,
  );
  console.log(`${covered.size} public style tokens apply and reset correctly.`);
} finally {
  await browser?.close();
  server?.kill();
}
