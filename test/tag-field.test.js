import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { createTagField } from "../src/tag-field.js";

const fixture = ({
  values = ["ca"],
  createOnEnter = false,
  createOnBlur = false,
  required = false,
} = {}) => {
  const dom = new JSDOM(
    `<form><label for="states">States</label><div data-cj-tag-field data-cj-values='${JSON.stringify(values)}' data-cj-placeholder="Choose states" data-cj-editable="true" data-cj-read-only="false" data-cj-create-on-enter="${createOnEnter}" data-cj-create-on-blur="${createOnBlur}" data-cj-filter-selected="true" data-cj-min-chars="0" data-cj-query-mode="local" data-cj-query-delay="0" data-cj-match="startsWith" data-cj-max-tags="" data-cj-stacked="false" data-cj-removable="true" data-cj-loading-text="Loading..." data-cj-no-results-text="No matches"><select id="states" name="states" multiple ${required ? "required" : ""}><option value="ca">California</option><option value="co">Colorado</option><option value="ct">Connecticut</option><option value="ny">New York</option><option value="locked" disabled>Locked</option></select></div></form>`,
    { pretendToBeVisual: true },
  );
  const root = dom.window.document.querySelector("[data-cj-tag-field]");
  const controller = createTagField(root);
  const input = root.querySelector('[role="combobox"]');
  root.querySelector(".cj-tag-field__control").getBoundingClientRect = () => ({
    left: 10,
    right: 365,
    top: 10,
    bottom: 33,
    width: 355,
    height: 23,
  });
  return { dom, root, controller, input };
};

test("tag field selects multiple local values and submits repeated fields", () => {
  const { dom, root, controller, input } = fixture();
  const { document } = dom.window;
  assert.deepEqual(controller.values(), ["ca"]);
  assert.equal(
    root.querySelector(".cj-tag-field__tag-label").textContent,
    "California",
  );
  controller.query("Co");
  const list = document.querySelector(
    '[role="listbox"]:not(.cj-tag-field__tokens)',
  );
  assert.deepEqual(
    [...list.querySelectorAll('[role="option"]')].map((item) =>
      item.textContent.trim(),
    ),
    ["Colorado", "Connecticut"],
  );
  input.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
    }),
  );
  assert.deepEqual(controller.values(), ["ca", "co"]);
  assert.deepEqual(
    new dom.window.FormData(document.querySelector("form")).getAll("states"),
    ["ca", "co"],
  );
  assert.equal(list.textContent.includes("California"), false);
  assert.equal(list.textContent.includes("Colorado"), false);
  assert.equal(controller.remove("ca"), true);
  assert.deepEqual(controller.values(), ["co"]);
  controller.destroy();
  assert.equal(root.querySelector('[role="combobox"]'), null);
  assert.equal(root.querySelector("select").name, "states");
  assert.equal(document.querySelector(".cj-tag-field__list"), null);
});

test("tag field creates values on Enter and blur and removes tags by keyboard", async () => {
  const { dom, root, controller, input } = fixture({
    values: [],
    createOnEnter: true,
    createOnBlur: true,
  });
  input.value = "Custom";
  input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  input.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
    }),
  );
  assert.deepEqual(controller.values(), ["Custom"]);
  input.value = "Blurred";
  input.dispatchEvent(
    new dom.window.FocusEvent("blur", { bubbles: true, relatedTarget: null }),
  );
  await new Promise((resolve) => dom.window.setTimeout(resolve, 0));
  assert.deepEqual(controller.values(), ["Custom", "Blurred"]);
  input.focus();
  input.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "Backspace",
      bubbles: true,
    }),
  );
  assert.ok(
    root.querySelectorAll("[data-tag-index]")[1].hasAttribute("data-active"),
  );
  input.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "Backspace",
      bubbles: true,
    }),
  );
  assert.deepEqual(controller.values(), ["Custom"]);
  assert.equal(dom.window.document.activeElement, input);
  controller.destroy();
});

test("tag remove control preserves input focus", () => {
  const { dom, root, controller, input } = fixture({ values: ["ca", "co"] });
  const remove = root.querySelector('[data-remove-value="ca"]');
  input.focus();
  const pointerDefault = remove.dispatchEvent(
    new dom.window.MouseEvent("pointerdown", {
      bubbles: true,
      cancelable: true,
    }),
  );
  assert.equal(pointerDefault, false);
  assert.equal(dom.window.document.activeElement, input);
  remove.click();
  assert.deepEqual(controller.values(), ["co"]);
  assert.equal(dom.window.document.activeElement, input);
  controller.destroy();
});

test("tag changes reposition an open list", () => {
  const { dom, root, controller } = fixture({ values: ["ca", "co"] });
  const control = root.querySelector(".cj-tag-field__control");
  let bottom = 52;
  control.getBoundingClientRect = () => ({
    left: 10,
    right: 365,
    top: 10,
    bottom,
    width: 355,
    height: bottom - 10,
  });
  controller.open();
  const list = dom.window.document.querySelector(".cj-tag-field__list");
  assert.equal(list.style.top, "52px");
  root.addEventListener("cj-tag-field-change", () => {
    bottom = 33;
  });
  controller.remove("ca");
  assert.equal(list.style.top, "33px");
  controller.destroy();
});

test("tag field applies live limits, required state and disabled state", () => {
  const { dom, root, controller, input } = fixture({ required: true });
  controller.clear();
  assert.equal(controller.validate(), false);
  assert.equal(input.getAttribute("aria-invalid"), "true");
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-tag-field-options", {
      detail: {
        values: ["co"],
        maxTags: 1,
        stacked: true,
        removable: false,
        editable: false,
      },
    }),
  );
  assert.deepEqual(controller.values(), ["co"]);
  assert.equal(controller.add("ny"), false);
  assert.equal(root.classList.contains("cj-tag-field--stacked"), true);
  assert.equal(root.querySelector(".cj-tag-field__remove"), null);
  assert.equal(input.readOnly, true);
  controller.setDisabled(true);
  assert.equal(input.disabled, true);
  assert.equal(
    new dom.window.FormData(dom.window.document.querySelector("form")).getAll(
      "states",
    ).length,
    0,
  );
  controller.destroy();
});

test("tag field resolves remote query events and preserves selected values", async () => {
  const { dom, root, controller } = fixture();
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-tag-field-options", {
      detail: { queryMode: "remote", queryDelay: 0 },
    }),
  );
  root.addEventListener("cj-tag-field-query", (event) => {
    event.preventDefault();
    event.detail.resolve([
      { value: "ca", label: "California" },
      { value: "co", label: "Colorado" },
    ]);
  });
  controller.query("co");
  await new Promise((resolve) => dom.window.setTimeout(resolve, 5));
  assert.deepEqual(controller.values(), ["ca"]);
  assert.deepEqual(
    [...dom.window.document.querySelectorAll(".cj-tag-field__option")].map(
      (item) => item.textContent.trim(),
    ),
    ["Colorado"],
  );
  controller.destroy();
});
