import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";

const html = await readFile("/tmp/classijs-astro-build/index.html", "utf8");
const document = new JSDOM(html).window.document;
assert.ok(document.querySelector(".cj-button"));
const decorativeIcon = document.getElementById("fixture-decorative-icon");
assert.equal(decorativeIcon.getAttribute("viewBox"), "0 0 16 16");
assert.equal(decorativeIcon.getAttribute("width"), "20");
assert.equal(decorativeIcon.getAttribute("height"), "20");
assert.equal(decorativeIcon.getAttribute("aria-hidden"), "true");
assert.equal(decorativeIcon.getAttribute("focusable"), "false");
assert.equal(decorativeIcon.classList.contains("fixture-icon"), true);
assert.equal(decorativeIcon.hasAttribute("data-fixture-icon"), true);
assert.match(decorativeIcon.getAttribute("style"), /--cj-icon-size: 20px/);
assert.match(decorativeIcon.getAttribute("style"), /color: rgb\(1, 2, 3\)/);
const labelledIcon = document.getElementById("fixture-labelled-icon");
assert.equal(labelledIcon.getAttribute("role"), "img");
assert.equal(labelledIcon.getAttribute("aria-label"), "Fixture icon");
assert.equal(labelledIcon.hasAttribute("aria-hidden"), false);
assert.equal(
  document.querySelector(
    '.cj-thumbnail-view[aria-label="Fixture destinations"]',
  )?.tagName,
  "NAV",
);
assert.equal(
  document.querySelector(".cj-thumbnail-item")?.getAttribute("href"),
  "#fixture-form",
);
assert.equal(
  document.querySelector(
    '.cj-tree-view[aria-label="JSON fixture tree"] [data-cj-tree-id="fixture-json-tree"] .cj-tree-view__label',
  )?.textContent,
  "Tree.astro",
);
const disabledLink = document.getElementById("fixture-disabled-link");
assert.equal(disabledLink.getAttribute("role"), "link");
assert.equal(disabledLink.getAttribute("aria-disabled"), "true");
assert.equal(disabledLink.getAttribute("href"), null);
assert.equal(disabledLink.tabIndex, -1);
assert.equal(
  document.querySelector('input[type="radio"][name="delivery"]:checked')?.value,
  "express",
);
assert.equal(
  document.querySelector('input[type="checkbox"][name="terms"]:checked')?.value,
  "on",
);
const formData = new document.defaultView.FormData(
  document.querySelector("#fixture-form"),
);
assert.equal(formData.get("delivery"), "express");
assert.equal(formData.get("terms"), "on");
assert.equal(formData.get("quantity"), "2");
assert.equal(formData.get("accent"), "#3366FF");
assert.equal(
  document.querySelectorAll(".cj-color-picker [data-color]").length,
  40,
);
assert.equal(
  document.querySelector('.cj-color-selector [data-color-channel="hex"]')
    ?.value,
  "#3366FF",
);
assert.ok(document.querySelector('.cj-number-field [data-number-step="up"]'));
assert.ok(document.querySelector('.cj-file-field input[type="file"]'));
assert.ok(
  document.querySelector(
    '.cj-date-field input[type="text"][data-temporal-input]',
  ),
);
assert.ok(document.querySelector('.cj-time-field input[type="time"]'));
assert.equal(
  document.querySelector('.cj-date-picker [name="picked-date"]')?.value,
  "2026-12-02",
);
assert.equal(
  document.querySelector('.cj-month-picker [name="picked-month"]')?.value,
  "2026-12",
);
assert.equal(
  document.querySelectorAll("#fixture-date-picker [data-date]").length,
  42,
);
assert.equal(
  document.querySelectorAll("#fixture-month-picker [data-month]").length,
  12,
);
assert.equal(
  document.querySelector(".cj-display-field__value")?.textContent.trim(),
  "Ready",
);
assert.ok(document.querySelector("#fixture [data-cj-add-tab]"));
assert.ok(
  document.querySelector('#fixture [data-cj-tab-scroll="next"][hidden]'),
);
assert.equal(
  document.querySelectorAll(".cj-code-block--numbered .line").length,
  2,
);
assert.ok(document.querySelector(".cj-code-block--wrap .astro-code"));
assert.equal(
  document.querySelector(".cj-code-block__editor")?.value,
  "const answer = 42;",
);
assert.ok(document.querySelector("[data-code-highlight] .astro-code"));
const panel = document.querySelector("details#fixture-panel");
assert.equal(panel.open, false);
assert.equal(panel.querySelector("summary").textContent.trim(), "Summary");
assert.equal(
  panel.querySelector(".cj-panel__body--padded").textContent.trim(),
  "Details",
);
assert.equal(
  document
    .querySelector(".cj-code-block__header")
    ?.textContent.replace(/\s+/g, ""),
  "example.jsjsCopy",
);
assert.equal(
  document.querySelectorAll("#fixture-tools-panel .cj-panel-tool").length,
  2,
);
assert.equal(
  document
    .querySelector("#fixture-tools-panel .cj-panel-tool--save")
    ?.getAttribute("aria-label"),
  "Save panel",
);
assert.equal(
  document
    .querySelector('[role="tab"][aria-selected="true"]')
    ?.textContent.trim(),
  "First",
);
assert.equal(
  document.querySelector('[role="tabpanel"] strong')?.textContent,
  "First panel",
);
console.log(
  "Astro package fixture: server-rendered controls, tabs, panels, fields, and named slots verified.",
);
