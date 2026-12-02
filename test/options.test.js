import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { initOptions } from "../docs/src/scripts/options.js";

function setup(markup) {
  const dom = new JSDOM(markup);
  globalThis.document = dom.window.document;
  initOptions();
  return dom.window;
}
function change(window, selector, value) {
  const input = window.document.querySelector(selector);
  if (input.type === "checkbox") input.checked = value;
  else input.value = value;
  input.dispatchEvent(new window.Event("change", { bubbles: true }));
}

test("button options update and restore sizes and original disabled states", () => {
  const window = setup(
    `<div data-live-options data-kind="button" data-page="demo"><select data-option="size"><option value=""></option><option value="large">Large</option></select><input type="checkbox" data-option="disabled"></div><div id="demo-preview"><button class="cj-button cj-button--small"></button><button class="cj-button cj-button--medium" disabled></button></div>`,
  );
  const buttons = window.document.querySelectorAll("#demo-preview button");
  change(window, '[data-option="size"]', "large");
  assert.ok(
    [...buttons].every((button) =>
      button.classList.contains("cj-button--large"),
    ),
  );
  change(window, '[data-option="size"]', "");
  assert.ok(buttons[0].classList.contains("cj-button--small"));
  assert.ok(buttons[1].classList.contains("cj-button--medium"));
  change(window, '[data-option="disabled"]', true);
  change(window, '[data-option="disabled"]', false);
  assert.equal(buttons[0].disabled, false);
  assert.equal(buttons[1].disabled, true);
});

test("tab options update position and accessible orientation", () => {
  const window = setup(
    `<div data-live-options data-kind="tabs" data-page="demo"><select data-option="position"><option value="top">Top</option><option value="left">Left</option></select></div><div id="demo-preview"><div class="cj-tabs cj-tabs--top"><div role="tablist" aria-orientation="horizontal"></div></div></div>`,
  );
  change(window, '[data-option="position"]', "left");
  assert.ok(
    window.document
      .querySelector(".cj-tabs")
      .classList.contains("cj-tabs--left"),
  );
  assert.equal(
    window.document
      .querySelector('[role="tablist"]')
      .getAttribute("aria-orientation"),
    "vertical",
  );
});

test("field options change the example input", () => {
  const window = setup(
    `<div data-live-options data-kind="checkbox" data-page="text-field"><input data-option="placeholder"><input type="checkbox" data-option="disabled"></div><div id="text-field-preview"><input class="cj-field__input"></div>`,
  );
  change(window, '[data-option="placeholder"]', "Your name");
  change(window, '[data-option="disabled"]', true);
  const input = window.document.querySelector("#text-field-preview input");
  assert.equal(input.placeholder, "Your name");
  assert.equal(input.disabled, true);
});

test("tab row controls update the first tab and its selected panel", async () => {
  const { createTabs } = await import("../src/tabs.js");
  const dom = new JSDOM(
    `<div data-live-options data-kind="tabs" data-page="demo"><input type="checkbox" data-component="Tab" data-option="disabled"><input type="checkbox" data-component="Tab" data-option="closable"></div><div id="demo-preview"><div class="cj-tabs"><div role="tablist" data-cj-tabs><div class="cj-tabs__item"><button role="tab" id="a" aria-selected="true" aria-controls="pa">A</button></div><div class="cj-tabs__item"><button role="tab" id="b" aria-selected="false" aria-controls="pb">B</button></div></div><div role="tabpanel" id="pa"></div><div role="tabpanel" id="pb" hidden></div></div></div>`,
  );
  globalThis.document = dom.window.document;
  initOptions(createTabs);
  change(dom.window, '[data-option="closable"]', true);
  const close = dom.window.document.querySelector("[data-cj-close]");
  assert.equal(close.dataset.cjClose, "a");
  assert.equal(close.textContent, "");
  change(dom.window, '[data-option="disabled"]', true);
  assert.equal(dom.window.document.querySelector("#a").disabled, true);
  assert.equal(
    dom.window.document.querySelector("#b").getAttribute("aria-selected"),
    "true",
  );
  assert.equal(dom.window.document.querySelector("#pb").hidden, false);
});

test("field value remains in sync with edits to the preview", () => {
  const window = setup(
    `<div data-live-options data-kind="checkbox" data-page="text-field"><input data-option="value"></div><div id="text-field-preview"><input class="cj-field__input"></div>`,
  );
  const previewInput = window.document.querySelector(
    "#text-field-preview input",
  );
  const optionInput = window.document.querySelector('[data-option="value"]');
  change(window, '[data-option="value"]', "First");
  assert.equal(previewInput.value, "First");
  previewInput.value = "Second";
  previewInput.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.equal(optionInput.value, "Second");
});
