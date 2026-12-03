import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { createChoiceGroup, createFieldContainer } from "../src/index.js";

test("field container applies layout options and preserves disabled controls", () => {
  const dom = new JSDOM(`
    <div data-cj-field-container data-cj-disabled="false">
      <span class="cj-field-container__label">Size:</span>
      <span class="cj-field-container__body">
        <input value="4">
        <input value="8" disabled>
      </span>
    </div>
  `);
  const root = dom.window.document.querySelector("div");
  const controller = createFieldContainer(root);
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-field-container-options", {
      detail: {
        label: "Dimensions:",
        direction: "vertical",
        wrap: true,
        gap: 6,
        disabled: true,
      },
    }),
  );
  assert.equal(
    root.querySelector(".cj-field-container__label").textContent,
    "Dimensions:",
  );
  assert.equal(root.classList.contains("cj-field-container--vertical"), true);
  assert.equal(root.classList.contains("cj-field-container--wrap"), true);
  assert.equal(root.style.getPropertyValue("--cj-field-group-gap"), "6px");
  assert.equal(
    [...root.querySelectorAll("input")].every((input) => input.disabled),
    true,
  );
  controller.setDisabled(false);
  assert.equal(root.querySelectorAll("input")[0].disabled, false);
  assert.equal(root.querySelectorAll("input")[1].disabled, true);
  controller.destroy();
});

test("checkbox group validates, emits values and applies live options", () => {
  const dom = new JSDOM(`
    <form>
      <div data-cj-choice-group="checkbox" data-cj-columns="2" data-cj-required="true" data-cj-disabled="false" aria-invalid="false">
        <span class="cj-field-container__label">Delivery:</span>
        <span class="cj-field-container__body">
          <label class="cj-checkbox"><input type="checkbox" value="standard"><span>Standard</span></label>
          <label class="cj-checkbox"><input type="checkbox" value="express"><span>Express</span></label>
        </span>
        <span class="cj-choice-group__error" hidden>Choose a delivery method.</span>
      </div>
    </form>
  `);
  const root = dom.window.document.querySelector("[data-cj-choice-group]");
  const controller = createChoiceGroup(root);
  const changes = [];
  root.addEventListener("cj-choice-group-change", (event) =>
    changes.push(event.detail.values),
  );
  assert.equal(controller.validate(), false);
  assert.equal(root.getAttribute("aria-invalid"), "true");
  controller.setValue(["express"]);
  assert.deepEqual(controller.value(), ["express"]);
  assert.deepEqual(changes, [["express"]]);
  assert.equal(controller.validate(), true);
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-choice-group-options", {
      detail: { columns: 3, disabled: true, errorMessage: "Required" },
    }),
  );
  assert.equal(root.style.getPropertyValue("--cj-choice-group-columns"), "3");
  assert.equal(
    [...root.querySelectorAll("input")].every((input) => input.disabled),
    true,
  );
  controller.destroy();
});

test("radio group returns one value and follows native changes", () => {
  const dom = new JSDOM(`
    <div data-cj-choice-group="radio" data-cj-columns="2" data-cj-required="false" data-cj-disabled="false">
      <span class="cj-field-container__label">Delivery:</span>
      <span class="cj-field-container__body">
        <label class="cj-radio"><input type="radio" name="delivery" value="standard"><span>Standard</span></label>
        <label class="cj-radio"><input type="radio" name="delivery" value="express"><span>Express</span></label>
      </span>
      <span class="cj-choice-group__error" hidden>Choose an option.</span>
    </div>
  `);
  const root = dom.window.document.querySelector("[data-cj-choice-group]");
  const controller = createChoiceGroup(root);
  controller.setValue("express", { notify: false });
  assert.equal(controller.value(), "express");
  const standard = root.querySelector('[value="standard"]');
  standard.checked = true;
  standard.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  assert.equal(controller.value(), "standard");
  controller.destroy();
});
