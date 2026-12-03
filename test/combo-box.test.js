import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { createComboBox } from "../src/combo-box.js";

const localFixture = ({ forceSelection = false, required = false } = {}) => {
  const dom = new JSDOM(
    `<form><label for="priority">Priority</label><div data-cj-combo-box data-cj-value="normal" data-cj-editable="true" data-cj-force-selection="${forceSelection}" data-cj-min-chars="0" data-cj-type-ahead="false" data-cj-query-mode="local" data-cj-query-delay="0" data-cj-match="startsWith" data-cj-option-layout="text" data-cj-loading-text="Loading..." data-cj-no-results-text="No matches"><select id="priority" name="priority" ${required ? "required" : ""}><option value="normal">Normal</option><option value="high">High</option><option value="low">Low</option><option value="locked" disabled>Locked</option></select></div></form>`,
    { pretendToBeVisual: true },
  );
  const root = dom.window.document.querySelector("[data-cj-combo-box]");
  const controller = createComboBox(root);
  const input = root.querySelector('[role="combobox"]');
  root.querySelector(".cj-combo-box__control").getBoundingClientRect = () => ({
    left: 10,
    right: 160,
    top: 10,
    bottom: 32,
    width: 150,
    height: 22,
  });
  return { dom, root, controller, input };
};

test("combo box filters local options and submits the selected value", () => {
  const { dom, root, controller, input } = localFixture();
  const { document } = dom.window;
  const select = root.querySelector("select");
  let changes = 0;
  root.addEventListener("cj-combo-box-change", () => changes++);
  input.value = "H";
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  const list = document.querySelector('[role="listbox"]');
  assert.equal(input.getAttribute("aria-expanded"), "true");
  assert.deepEqual(
    [...list.querySelectorAll('[role="option"]')].map((item) =>
      item.textContent.trim(),
    ),
    ["High"],
  );
  input.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
    }),
  );
  assert.equal(controller.value(), "high");
  assert.equal(input.value, "High");
  assert.equal(select.value, "high");
  assert.equal(
    new dom.window.FormData(document.querySelector("form")).get("priority"),
    "high",
  );
  assert.equal(changes, 1);
  controller.destroy();
  assert.equal(root.querySelector('[role="combobox"]'), null);
  assert.equal(select.name, "priority");
  assert.equal(document.querySelector('[role="listbox"]'), null);
});

test("combo box supports custom text and preserves force selection", async () => {
  const custom = localFixture();
  custom.input.value = "Urgent";
  custom.input.dispatchEvent(
    new custom.dom.window.Event("input", { bubbles: true }),
  );
  custom.input.dispatchEvent(
    new custom.dom.window.FocusEvent("blur", { bubbles: true }),
  );
  await new Promise((resolve) => custom.dom.window.setTimeout(resolve, 0));
  assert.equal(custom.controller.value(), "Urgent");
  custom.controller.destroy();

  const forced = localFixture({ forceSelection: true, required: true });
  forced.input.value = "Unknown";
  forced.input.dispatchEvent(
    new forced.dom.window.Event("input", { bubbles: true }),
  );
  forced.input.dispatchEvent(
    new forced.dom.window.FocusEvent("blur", { bubbles: true }),
  );
  await new Promise((resolve) => forced.dom.window.setTimeout(resolve, 0));
  assert.equal(forced.input.value, "Normal");
  assert.equal(forced.controller.value(), "normal");
  forced.root.dispatchEvent(
    new forced.dom.window.CustomEvent("cj-combo-box-options", {
      detail: { value: "low", disabled: true, editable: false },
    }),
  );
  assert.equal(forced.controller.value(), "low");
  assert.equal(forced.input.disabled, true);
  assert.equal(forced.input.readOnly, true);
  forced.controller.destroy();
});

test("combo box trigger stays open when focus moves inside the control", async () => {
  const { dom, root, controller, input } = localFixture();
  const trigger = root.querySelector(".cj-combo-box__trigger");
  input.dispatchEvent(
    new dom.window.FocusEvent("blur", {
      bubbles: true,
      relatedTarget: trigger,
    }),
  );
  trigger.click();
  await new Promise((resolve) => dom.window.setTimeout(resolve, 0));
  assert.equal(input.getAttribute("aria-expanded"), "true");
  controller.destroy();
});

test("combo box pointer movement follows enabled options", () => {
  const { dom, root, controller, input } = localFixture();
  root.querySelector(".cj-combo-box__trigger").click();
  const options = [
    ...dom.window.document.querySelectorAll('[role="listbox"] [role="option"]'),
  ];
  options[1].dispatchEvent(
    new dom.window.Event("pointermove", { bubbles: true }),
  );
  assert.equal(options[1].hasAttribute("data-active"), true);
  assert.equal(input.getAttribute("aria-activedescendant"), options[1].id);
  options[3].dispatchEvent(
    new dom.window.Event("pointermove", { bubbles: true }),
  );
  assert.equal(options[1].hasAttribute("data-active"), true);
  assert.equal(options[3].hasAttribute("data-active"), false);
  controller.destroy();
});

test("combo box resolves remote query events without a transport dependency", async () => {
  const { dom, root, controller } = localFixture();
  root.dataset.cjQueryMode = "remote";
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-combo-box-options", {
      detail: { queryMode: "remote", queryDelay: 0 },
    }),
  );
  root.addEventListener("cj-combo-box-query", (event) => {
    event.preventDefault();
    event.detail.resolve([
      { value: "ca", label: "California", meta: "CA" },
      { value: "co", label: "Colorado", meta: "CO" },
    ]);
  });
  controller.query("ca");
  await new Promise((resolve) => dom.window.setTimeout(resolve, 5));
  assert.deepEqual(
    [...dom.window.document.querySelectorAll('[role="option"]')].map((item) =>
      item.textContent.trim(),
    ),
    ["California"],
  );
  controller.destroy();
});
