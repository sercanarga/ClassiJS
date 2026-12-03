import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { createFieldset } from "../src/index.js";

const fixture = (attributes = 'data-cj-collapsible="true"') => {
  const dom = new JSDOM(`
    <fieldset data-cj-fieldset ${attributes} data-cj-checkbox-toggle="false" data-cj-collapsed="false">
      <legend>
        <button type="button" data-cj-fieldset-toggle aria-expanded="true">
          <span class="cj-fieldset__toggle-icon"></span>
          <span class="cj-fieldset__legend-text">Contact</span>
        </button>
      </legend>
      <div class="cj-fieldset__body"><input name="name"></div>
    </fieldset>
  `);
  return { dom, root: dom.window.document.querySelector("fieldset") };
};

test("fieldset toggles its body and emits its public event", () => {
  const { root } = fixture();
  const controller = createFieldset(root);
  const states = [];
  root.addEventListener("cj-fieldset-toggle", (event) =>
    states.push(event.detail.collapsed),
  );

  root.querySelector("[data-cj-fieldset-toggle]").click();
  assert.equal(root.dataset.cjCollapsed, "true");
  assert.equal(root.querySelector(".cj-fieldset__body").hidden, true);
  assert.equal(root.classList.contains("cj-fieldset--collapsed"), true);
  assert.equal(
    root
      .querySelector("[data-cj-fieldset-toggle]")
      .getAttribute("aria-expanded"),
    "false",
  );
  assert.deepEqual(states, [true]);

  controller.setCollapsed(false);
  assert.equal(root.querySelector(".cj-fieldset__body").hidden, false);
  assert.deepEqual(states, [true, false]);
  controller.destroy();
});

test("fieldset options switch to the ClassiJS checkbox controller", () => {
  const { dom, root } = fixture();
  createFieldset(root);
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-fieldset-options", {
      detail: {
        legend: "Details",
        collapsible: false,
        checkboxToggle: true,
        checkboxName: "details",
        checkboxValue: "yes",
      },
    }),
  );
  const checkbox = root.querySelector("[data-cj-fieldset-checkbox]");
  assert.equal(checkbox.name, "details");
  assert.equal(checkbox.value, "yes");
  assert.equal(
    root.querySelector(".cj-fieldset__legend-text").textContent,
    "Details",
  );

  checkbox.checked = false;
  checkbox.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
  assert.equal(root.dataset.cjCollapsed, "true");

  root.querySelector(".cj-fieldset__legend-text").click();
  assert.equal(checkbox.checked, true);
  assert.equal(root.dataset.cjCollapsed, "false");
  assert.equal(root.querySelector(".cj-fieldset__body").hidden, false);

  root.dispatchEvent(
    new dom.window.CustomEvent("cj-fieldset-options", {
      detail: { disabled: true },
    }),
  );
  assert.equal(root.disabled, true);
  assert.equal(checkbox.disabled, true);
});
