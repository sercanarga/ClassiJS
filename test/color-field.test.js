import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import {
  createColorField,
  createColorPicker,
  createColorSelector,
} from "../src/index.js";

test("color field opens its palette, submits the selection and applies options", () => {
  const window = new JSDOM(
    `<form>
      <div data-color-field data-label="Accent color">
        <label class="cj-color-field__label">Accent color</label>
        <input type="text" name="accent" value="#416DA3" data-color-field-input>
        <button type="button" aria-expanded="false" data-color-field-trigger>
          <span data-color-field-swatch></span>
        </button>
        <div data-color-field-popup hidden>
          <div data-color-field-palette-view>
            <div data-color-picker data-color-field-picker data-value="416DA3" data-columns="8">
              <input type="hidden" data-color-input>
              <button type="button" data-color="416DA3"></button>
              <button type="button" data-color="3366FF"></button>
            </div>
          </div>
          <div data-color-field-details-view hidden>
            <div data-color-selector data-color-field-selector data-value="#416DA3">
              <div data-color-map tabindex="0"><span data-color-marker></span></div>
              <span data-color-preview></span>
              <input data-color-range="h"><input data-color-range="s"><input data-color-range="v"><input data-color-range="a">
              <input data-color-channel="hex" value="#416DA3">
              <input data-color-channel="r"><input data-color-channel="g"><input data-color-channel="b">
              <input data-color-channel="h"><input data-color-channel="s"><input data-color-channel="v"><input data-color-channel="a">
            </div>
          </div>
          <button type="button" data-color-field-details aria-expanded="false"><span class="cj-button__content">Details »</span></button>
          <span data-color-field-actions hidden>
            <button type="button" data-color-field-cancel>Cancel</button>
            <button type="button" data-color-field-apply>Apply</button>
          </span>
        </div>
      </div>
    </form>`,
    { pretendToBeVisual: true },
  ).window;
  const document = window.document;
  const root = document.querySelector("[data-color-field]");
  const input = root.querySelector("[data-color-field-input]");
  const trigger = root.querySelector("[data-color-field-trigger]");
  const popup = root.querySelector("[data-color-field-popup]");
  const pickerRoot = popup.querySelector("[data-color-field-picker]");
  const selectorRoot = popup.querySelector("[data-color-field-selector]");
  trigger.getBoundingClientRect = () => ({
    left: 10,
    right: 42,
    top: 10,
    bottom: 32,
    width: 32,
    height: 22,
  });
  Object.defineProperties(popup, {
    offsetWidth: { value: 144 },
    offsetHeight: { value: 90 },
  });
  const picker = createColorPicker(pickerRoot);
  const selector = createColorSelector(selectorRoot);
  const controller = createColorField(root);
  let changes = 0;
  input.addEventListener("change", () => changes++);

  root.querySelector(".cj-color-field__label").click();
  assert.equal(popup.hidden, false);
  assert.equal(trigger.getAttribute("aria-expanded"), "true");
  popup.querySelector('[data-color="3366FF"]').click();
  assert.equal(input.value, "#3366FF");
  assert.equal(root.dataset.value, "#3366FF");
  assert.equal(popup.hidden, true);
  assert.equal(changes, 1);
  assert.equal(
    new window.FormData(document.querySelector("form")).get("accent"),
    "#3366FF",
  );

  trigger.click();
  popup.querySelector("[data-color-field-details]").click();
  const hex = selectorRoot.querySelector('[data-color-channel="hex"]');
  hex.value = "#FF0000";
  hex.dispatchEvent(new window.Event("input", { bubbles: true }));
  popup.querySelector("[data-color-field-cancel]").click();
  assert.equal(input.value, "#3366FF");
  trigger.click();
  popup.querySelector("[data-color-field-details]").click();
  hex.value = "#FF0000";
  hex.dispatchEvent(new window.Event("input", { bubbles: true }));
  const alpha = selectorRoot.querySelector('[data-color-channel="a"]');
  alpha.value = "50";
  alpha.dispatchEvent(new window.Event("input", { bubbles: true }));
  popup.querySelector("[data-color-field-apply]").click();
  assert.equal(input.value, "#FF000080");
  assert.equal(changes, 2);

  trigger.click();
  popup
    .querySelector('[data-color="3366FF"]')
    .dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
  assert.equal(popup.hidden, true);
  trigger.click();
  document.body.dispatchEvent(
    new window.Event("pointerdown", { bubbles: true }),
  );
  assert.equal(popup.hidden, true);

  root.dispatchEvent(
    new window.CustomEvent("cj-color-field-options", {
      detail: {
        value: "#993300",
        name: "brand",
        label: "Brand color",
        disabled: true,
      },
    }),
  );
  assert.equal(input.value, "#993300");
  assert.equal(input.name, "brand");
  assert.equal(
    root.querySelector(".cj-color-field__label").textContent,
    "Brand color",
  );
  assert.equal(trigger.disabled, true);
  trigger.click();
  assert.equal(popup.hidden, true);

  controller.destroy();
  picker.destroy();
  selector.destroy();
  assert.equal(popup.parentNode, root);
});
