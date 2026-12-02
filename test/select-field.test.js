import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { createSelectField } from "../src/select-field.js";

test("enhanced select supports keyboard, form submission, disabled state and cleanup", async () => {
  const window = new JSDOM(
    `<form><label for="priority">Priority</label><div class="cj-select"><select id="priority" name="priority"><option value="normal">Normal</option><option value="high">High</option><option disabled value="locked">Locked</option></select></div></form>`,
    { pretendToBeVisual: true },
  ).window;
  const document = window.document;
  const root = document.querySelector(".cj-select");
  const select = root.querySelector("select");
  const controller = createSelectField(root);
  const trigger = root.querySelector('[role="combobox"]');
  trigger.getBoundingClientRect = () => ({
    left: 10,
    top: 10,
    bottom: 32,
    width: 150,
    height: 22,
  });
  let changes = 0;
  select.addEventListener("change", () => changes++);
  trigger.click();
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  trigger.dispatchEvent(
    new window.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }),
  );
  trigger.dispatchEvent(
    new window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  assert.equal(select.value, "high");
  assert.equal(trigger.textContent, "High");
  assert.equal(
    new window.FormData(document.querySelector("form")).get("priority"),
    "high",
  );
  assert.equal(changes, 1);
  select.disabled = true;
  await new Promise((resolve) => window.setTimeout(resolve, 0));
  assert.equal(trigger.disabled, true);
  controller.destroy();
  assert.equal(root.querySelector('[role="combobox"]'), null);
  assert.equal(select.hasAttribute("aria-hidden"), false);
  assert.equal(document.querySelector("label").htmlFor, "priority");
  assert.equal(document.querySelector('[role="listbox"]'), null);
});

test("required selects expose validation and reset restores the original state", async () => {
  const window = new JSDOM(
    `<form><label for="choice">Choice</label><div class="cj-select"><select id="choice" name="choice" required><option value="">Choose</option><option value="yes">Yes</option></select></div></form>`,
    { pretendToBeVisual: true },
  ).window;
  const document = window.document;
  const root = document.querySelector(".cj-select");
  const select = root.querySelector("select");
  const controller = createSelectField(root);
  const trigger = root.querySelector('[role="combobox"]');
  assert.equal(document.querySelector("form").checkValidity(), false);
  assert.equal(trigger.getAttribute("aria-invalid"), "true");
  assert.ok(root.querySelector('[role="alert"]').textContent);
  select.value = "yes";
  select.dispatchEvent(new window.Event("change", { bubbles: true }));
  assert.equal(trigger.hasAttribute("aria-invalid"), false);
  document.querySelector("form").reset();
  await new Promise((resolve) => window.setTimeout(resolve, 0));
  assert.equal(trigger.textContent, "Choose");
  controller.destroy();
});

test("multiple selects retain native behavior", () => {
  const { document } = new JSDOM(
    '<div class="cj-select"><select multiple><option>One</option></select></div>',
  ).window;
  const root = document.querySelector(".cj-select");
  assert.equal(createSelectField(root), undefined);
  assert.equal(root.querySelector('[role="combobox"]'), null);
});
