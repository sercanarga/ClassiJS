import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { createDatePicker, createMonthPicker } from "../src/index.js";

const dateCells = Array.from(
  { length: 42 },
  () => '<td role="gridcell"><button type="button" data-date></button></td>',
).join("");
const monthItems = Array.from(
  { length: 12 },
  (_, month) => `<button type="button" data-month="${month}"></button>`,
).join("");
const yearItems = Array.from(
  { length: 10 },
  (_, index) => `<button type="button" data-year="${2022 + index}"></button>`,
).join("");

test("date picker changes months, selects values and applies live options", () => {
  const dom = new JSDOM(`
    <div data-date-picker data-value="2026-12-02" data-view="2026-12-01"
      data-today="2026-12-02" data-min="" data-max="" data-locale="en-US">
      <input data-picker-input name="date" value="2026-12-02">
      <button data-date-page="previous"></button>
      <button data-month-toggle><span data-month-label></span></button>
      <button data-date-page="next"></button>
      <table class="cj-date-picker__calendar"><tbody><tr>${dateCells}</tr></tbody></table>
      <button data-date-today></button>
    </div>
  `);
  const root = dom.window.document.querySelector("[data-date-picker]");
  const input = root.querySelector("[data-picker-input]");
  let changes = 0;
  input.addEventListener("change", () => changes++);
  const controller = createDatePicker(root);
  assert.equal(
    root.querySelector("[data-month-label]").textContent,
    "December 2026",
  );
  root.querySelector('[data-date-page="next"]').click();
  assert.equal(
    root.querySelector("[data-month-label]").textContent,
    "January 2027",
  );
  root.querySelector('[data-date="2027-01-14"]').click();
  assert.equal(input.value, "2027-01-14");
  assert.equal(changes, 1);
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-picker-options", {
      detail: { value: "2026-11-08", min: "2026-11-05", max: "2026-11-20" },
    }),
  );
  assert.equal(input.value, "2026-11-08");
  assert.equal(root.querySelector('[data-date="2026-11-04"]').disabled, true);
  controller.destroy();
});

test("month picker commits and cancels staged choices", () => {
  const dom = new JSDOM(`
    <div data-month-picker data-value="" data-selected-month="11"
      data-selected-year="2026" data-first-year="2022" data-show-buttons="true">
      <input data-picker-input name="month">
      ${monthItems}
      <button data-year-page="previous"></button>
      <button data-year-page="next"></button>
      ${yearItems}
      <button data-month-confirm></button>
      <button data-month-cancel></button>
    </div>
  `);
  const root = dom.window.document.querySelector("[data-month-picker]");
  const input = root.querySelector("[data-picker-input]");
  const controller = createMonthPicker(root);
  assert.equal(root.querySelectorAll('[aria-selected="true"]').length, 0);
  root.querySelector('[data-month="0"]').click();
  root.querySelector('[data-year="2027"]').click();
  root.querySelector("[data-month-confirm]").click();
  assert.equal(input.value, "2027-01");
  root.querySelector('[data-month="5"]').click();
  root.querySelector("[data-month-cancel]").click();
  assert.equal(
    root.querySelector('[data-month="0"]').getAttribute("aria-selected"),
    "true",
  );
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-picker-options", {
      detail: { value: "2030-09", disabled: true },
    }),
  );
  assert.equal(input.value, "2030-09");
  assert.equal(root.getAttribute("aria-disabled"), "true");
  assert.equal(root.querySelectorAll('button:not([tabindex="-1"])').length, 0);
  controller.destroy();
});
