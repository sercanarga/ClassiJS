import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { createColorSelector } from "../src/index.js";

test("color selector synchronizes HEX, RGB and HSV controls", () => {
  const window = new JSDOM(
    `<div data-color-selector data-value="#3366FF">
      <div data-color-map tabindex="0"><span data-color-marker></span></div>
      <span data-color-preview></span>
      <input data-color-range="h"><input data-color-range="s"><input data-color-range="v"><input data-color-range="a">
      <input data-color-channel="hex" value="#3366FF">
      <input data-color-channel="r"><input data-color-channel="g"><input data-color-channel="b">
      <input data-color-channel="h"><input data-color-channel="s"><input data-color-channel="v"><input data-color-channel="a">
    </div>`,
    { pretendToBeVisual: true },
  ).window;
  const root = window.document.querySelector("[data-color-selector]");
  const controller = createColorSelector(root);
  const channel = (name) =>
    root.querySelector(`[data-color-channel="${name}"]`);
  let detail;
  root.addEventListener("cj-color-selector-change", (event) => {
    detail = event.detail;
  });

  assert.equal(channel("hex").value, "#3366FF");
  assert.equal(channel("r").value, "51");
  assert.equal(channel("g").value, "102");
  assert.equal(channel("b").value, "255");
  channel("hex").value = "#FF0000";
  channel("hex").dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.equal(detail.value, "#FF0000");
  const hue = root.querySelector('[data-color-range="h"]');
  hue.value = "120";
  hue.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.equal(channel("hex").value, "#00FF00");
  channel("a").value = "50";
  channel("a").dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.equal(channel("hex").value, "#00FF0080");
  root.querySelector("[data-color-map]").dispatchEvent(
    new window.KeyboardEvent("keydown", {
      key: "ArrowLeft",
      bubbles: true,
    }),
  );
  assert.equal(channel("s").value, "99");
  root.dispatchEvent(
    new window.CustomEvent("cj-color-selector-options", {
      detail: { value: "#0000FF", label: "Brand details", disabled: true },
    }),
  );
  assert.equal(channel("hex").value, "#0000FF");
  assert.equal(root.getAttribute("aria-label"), "Brand details");
  assert.equal(root.querySelector("[data-color-map]").tabIndex, -1);
  assert.equal(root.querySelector("input").disabled, true);
  controller.destroy();
});
