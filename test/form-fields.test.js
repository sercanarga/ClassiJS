import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import {
  createFileField,
  createNumberField,
  createTemporalField,
} from "../src/index.js";

test("number field steps, emits native events and cleans up", () => {
  const dom = new JSDOM(`
    <div class="cj-number-field">
      <input type="number" value="1" step="0.5">
      <button data-number-step="up"></button>
      <button data-number-step="down"></button>
    </div>
  `);
  const root = dom.window.document.querySelector(".cj-number-field");
  const input = root.querySelector("input");
  let changes = 0;
  input.addEventListener("change", () => changes++);
  const controller = createNumberField(root);
  root.querySelector('[data-number-step="up"]').click();
  assert.equal(input.value, "1.5");
  assert.equal(changes, 1);
  controller.destroy();
  root.querySelector('[data-number-step="down"]').click();
  assert.equal(input.value, "1.5");
});

test("number field spinner cannot change a readonly value", () => {
  const dom = new JSDOM(`
    <div class="cj-number-field">
      <input type="number" value="4" readonly>
      <button data-number-step="up"></button>
      <button data-number-step="down"></button>
    </div>
  `);
  const root = dom.window.document.querySelector(".cj-number-field");
  const input = root.querySelector("input");
  const controller = createNumberField(root);
  root.querySelector('[data-number-step="up"]').click();
  assert.equal(input.value, "4");
  controller.destroy();
});

test("file field mirrors the selected file name", () => {
  const dom = new JSDOM(`
    <div class="cj-file-field">
      <span data-file-name>Choose a file</span>
      <input type="file">
    </div>
  `);
  const root = dom.window.document.querySelector(".cj-file-field");
  const input = root.querySelector("input");
  Object.defineProperty(input, "files", {
    configurable: true,
    value: [{ name: "invoice.pdf" }],
  });
  const controller = createFileField(root);
  input.dispatchEvent(new dom.window.Event("change"));
  assert.equal(
    root.querySelector("[data-file-name]").textContent,
    "invoice.pdf",
  );
  controller.destroy();
});

test("temporal field tracks whether it has a value", () => {
  const dom = new JSDOM(`
    <div class="cj-temporal-field" data-temporal-field data-temporal-kind="date">
      <span class="cj-trigger-field">
        <input type="text" data-temporal-input>
        <button data-temporal-trigger aria-expanded="false"></button>
      </span>
      <div data-temporal-popup hidden></div>
    </div>
  `);
  const root = dom.window.document.querySelector(".cj-temporal-field");
  const input = root.querySelector("input");
  const popup = root.querySelector("[data-temporal-popup]");
  root.querySelector(".cj-trigger-field").getBoundingClientRect = () => ({
    left: 10,
    right: 160,
    top: 10,
    bottom: 32,
    width: 150,
    height: 22,
  });
  const controller = createTemporalField(root);
  assert.equal(root.classList.contains("cj-temporal-field--valued"), false);
  input.click();
  assert.equal(popup.hidden, false);
  input.value = "2026-12-02";
  input.dispatchEvent(new dom.window.Event("input"));
  assert.equal(root.classList.contains("cj-temporal-field--valued"), true);
  controller.destroy();
});

test("readonly temporal fields keep their picker closed", () => {
  const dom = new JSDOM(`
    <div class="cj-temporal-field" data-temporal-field data-temporal-kind="date">
      <span class="cj-trigger-field">
        <input type="text" readonly data-temporal-input>
        <button data-temporal-trigger aria-expanded="false"></button>
      </span>
      <div data-temporal-popup hidden></div>
    </div>
  `);
  const root = dom.window.document.querySelector(".cj-temporal-field");
  const trigger = root.querySelector("[data-temporal-trigger]");
  const popup = root.querySelector("[data-temporal-popup]");
  const controller = createTemporalField(root);
  assert.equal(trigger.disabled, true);
  trigger.click();
  assert.equal(popup.hidden, true);
  controller.destroy();
});
