import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { createMultiSelect } from "../src/multi-select.js";
import { createRating } from "../src/rating.js";
import { createRepeatableField } from "../src/repeatable-field.js";
import { createSlider } from "../src/slider.js";
import { createUploadField } from "../src/upload-field.js";
import { createValidationSummary } from "../src/validation-summary.js";

const domFor = (html) => new JSDOM(html, { pretendToBeVisual: true });

test("multi select updates native values and validates limits", () => {
  const dom = domFor(
    `<form><div data-cj-multi-select data-cj-values='["2"]' data-cj-min-selections="1" data-cj-max-selections="2" data-cj-reorderable="true"><select name="numbers" multiple><option value="1">One</option><option value="2">Two</option><option value="3">Three</option></select></div></form>`,
  );
  const root = dom.window.document.querySelector("[data-cj-multi-select]");
  const controller = createMultiSelect(root);
  assert.deepEqual(controller.values(), ["2"]);
  root.querySelector('[data-index="2"]').click();
  assert.deepEqual(controller.values(), ["2", "3"]);
  assert.deepEqual(
    new dom.window.FormData(root.closest("form")).getAll("numbers"),
    ["2", "3"],
  );
  controller.clear();
  assert.equal(controller.validate(), false);
  controller.destroy();
});

test("slider synchronizes its value and public event", () => {
  const dom = domFor(
    `<span data-cj-slider><input type="range" min="0" max="100" value="25"><output></output></span>`,
  );
  const root = dom.window.document.querySelector("[data-cj-slider]");
  const controller = createSlider(root);
  let detail;
  root.addEventListener("cj-slider-change", (event) => (detail = event.detail));
  controller.setValue(75);
  assert.equal(controller.value(), 75);
  assert.equal(root.querySelector("output").value, "75");
  assert.equal(detail.percent, 75);
  controller.destroy();
});

test("rating supports click, keyboard and clear", () => {
  const dom = domFor(
    `<span data-cj-rating data-cj-value="2" data-cj-max="5" data-cj-allow-clear="true"><input data-rating-value><span class="cj-rating__items">${[1, 2, 3, 4, 5].map((value) => `<button data-rating="${value}"></button>`).join("")}</span></span>`,
  );
  const root = dom.window.document.querySelector("[data-cj-rating]");
  const controller = createRating(root);
  root.querySelector('[data-rating="4"]').click();
  assert.equal(controller.value(), 4);
  root.querySelector('[data-rating="4"]').click();
  assert.equal(controller.value(), 0);
  controller.destroy();
});

test("repeatable field adds, edits and removes values", () => {
  const dom = domFor(
    `<div data-cj-repeatable data-cj-name="to" data-cj-values='["a@example.com"]' data-cj-min="1" data-cj-max="3"></div>`,
  );
  const root = dom.window.document.querySelector("[data-cj-repeatable]");
  const controller = createRepeatableField(root);
  assert.equal(controller.add("b@example.com"), true);
  assert.deepEqual(controller.values(), ["a@example.com", "b@example.com"]);
  assert.equal(controller.remove(0), true);
  assert.deepEqual(controller.values(), ["b@example.com"]);
  controller.destroy();
});

test("upload field exposes controlled progress", () => {
  const dom = domFor(
    `<div data-cj-upload data-cj-progress="10" data-cj-empty-text="Select a file"><input type="file"><span data-upload-name>Select a file</span><span role="progressbar"><span class="cj-upload-field__bar"></span><span class="cj-upload-field__text"></span></span></div>`,
  );
  const root = dom.window.document.querySelector("[data-cj-upload]");
  const controller = createUploadField(root);
  const input = root.querySelector('input[type="file"]');
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-upload-options", {
      detail: {
        accept: "image/*",
        multiple: true,
        required: true,
        emptyText: "Choose images",
      },
    }),
  );
  assert.equal(input.accept, "image/*");
  assert.equal(input.multiple, true);
  assert.equal(input.required, true);
  assert.equal(
    root.querySelector("[data-upload-name]").textContent,
    "Choose images",
  );
  controller.setProgress(64);
  assert.equal(controller.progress(), 64);
  assert.equal(
    root.querySelector('[role="progressbar"]').getAttribute("aria-valuenow"),
    "64",
  );
  controller.reset();
  assert.equal(
    root.querySelector("[data-upload-name]").textContent,
    "Choose images",
  );
  controller.destroy();
});

test("validation summary links invalid native fields", () => {
  const dom = domFor(
    `<form id="account"><label for="email">Email</label><input id="email" name="email" type="email" required></form><form id="profile"><label for="name">Name</label><input id="name" name="name" required></form><section data-cj-validation-summary data-cj-form="account" hidden><strong>Check fields</strong><ul data-validation-errors></ul></section>`,
  );
  const root = dom.window.document.querySelector(
    "[data-cj-validation-summary]",
  );
  const controller = createValidationSummary(root);
  assert.equal(controller.validate(), false);
  assert.equal(root.hidden, false);
  assert.match(root.textContent, /Email/);
  dom.window.document.querySelector("#email").value = "user@example.com";
  assert.equal(controller.validate(), true);
  assert.equal(root.hidden, true);
  assert.equal(controller.setForm("profile"), true);
  assert.equal(controller.validate(), false);
  assert.match(root.textContent, /Name/);
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-validation-summary-options", {
      detail: { title: "Review profile" },
    }),
  );
  assert.match(root.textContent, /Review profile/);
  controller.destroy();
});

test("validation status updates its status bar and error details", () => {
  const dom = domFor(
    `<form id="account"><label for="email">Email</label><input id="email" name="email" type="email" required><footer class="cj-status-bar cj-status-bar--error"><section data-cj-validation-summary data-cj-validation-variant="status" data-cj-form="account" data-cj-invalid-text="Form has errors" data-cj-valid-text="Form is valid"><strong data-validation-status>Form has errors</strong><aside data-validation-details><strong data-validation-details-title>Error Details:</strong><ul data-validation-errors></ul></aside></section></footer></form>`,
  );
  const root = dom.window.document.querySelector(
    "[data-cj-validation-summary]",
  );
  const controller = createValidationSummary(root);
  const statusBar = root.closest(".cj-status-bar");
  const details = root.querySelector("[data-validation-details]");
  assert.equal(controller.validate(), false);
  assert.equal(root.hidden, false);
  assert.equal(details.hidden, false);
  assert.equal(statusBar.classList.contains("cj-status-bar--error"), true);

  dom.window.document.querySelector("#email").value = "user@example.com";
  assert.equal(controller.validate(), true);
  assert.equal(root.hidden, false);
  assert.equal(details.hidden, true);
  assert.equal(statusBar.classList.contains("cj-status-bar--success"), true);
  assert.equal(
    root.querySelector("[data-validation-status]").textContent,
    "Form is valid",
  );

  root.dispatchEvent(
    new dom.window.CustomEvent("cj-validation-summary-options", {
      detail: { validText: "Ready", detailsTitle: "Review:" },
    }),
  );
  assert.equal(
    root.querySelector("[data-validation-status]").textContent,
    "Ready",
  );
  assert.equal(
    root.querySelector("[data-validation-details-title]").textContent,
    "Review:",
  );
  controller.destroy();
});
