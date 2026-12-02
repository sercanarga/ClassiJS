import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { createColorPicker } from "../src/index.js";

const colors = [
  "000000",
  "993300",
  "333300",
  "003300",
  "003366",
  "000080",
  "333399",
  "333333",
  "800000",
].map(
  (color) =>
    `<button type="button" data-color="${color}"><span></span></button>`,
);

test("color picker selects values, supports the keyboard and applies options", () => {
  const dom = new JSDOM(`
    <div data-color-picker data-value="3366FF" data-columns="8" role="grid">
      <input data-color-input name="accent" value="#3366FF">
      ${colors.join("")}
      <button type="button" data-color="3366FF"><span></span></button>
    </div>
  `);
  const root = dom.window.document.querySelector("[data-color-picker]");
  const input = root.querySelector("[data-color-input]");
  let changes = 0;
  root.addEventListener("cj-color-change", () => changes++);
  const controller = createColorPicker(root);
  assert.equal(
    root.querySelector('[data-color="3366FF"]').getAttribute("aria-selected"),
    "true",
  );
  root.querySelector('[data-color="993300"]').click();
  assert.equal(input.value, "#993300");
  assert.equal(changes, 1);
  root.querySelector('[data-color="993300"]').click();
  assert.equal(changes, 1);
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-color-options", {
      detail: { allowReselect: true },
    }),
  );
  root.querySelector('[data-color="993300"]').click();
  assert.equal(changes, 2);
  const first = root.querySelector('[data-color="000000"]');
  first.focus();
  first.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: true,
    }),
  );
  assert.equal(dom.window.document.activeElement.dataset.color, "800000");
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-color-options", {
      detail: {
        value: "#3366FF",
        name: "brand",
        label: "Brand color",
        columns: 5,
        disabled: true,
      },
    }),
  );
  assert.equal(input.value, "#3366FF");
  assert.equal(input.name, "brand");
  assert.equal(root.getAttribute("aria-label"), "Brand color");
  assert.equal(root.getAttribute("aria-colcount"), "5");
  assert.equal(root.getAttribute("aria-disabled"), "true");
  assert.equal(root.querySelectorAll('button:not([tabindex="-1"])').length, 0);
  controller.destroy();
});
