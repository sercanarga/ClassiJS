import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import {
  createButton,
  createSegmentedButton,
  initButtons,
} from "../src/button.js";

test("toggle button changes pressed state and emits its public event", () => {
  const dom = new JSDOM(
    '<button class="cj-button" data-cj-toggle aria-pressed="false">Bold</button>',
  );
  const button = dom.window.document.querySelector("button");
  const states = [];
  button.addEventListener("cj-button-toggle", (event) =>
    states.push(event.detail.pressed),
  );
  const controller = createButton(button);
  button.click();
  button.click();
  assert.equal(button.getAttribute("aria-pressed"), "false");
  assert.deepEqual(states, [true, false]);
  controller.destroy();
});

test("exclusive segmented buttons keep exactly one direct button pressed", () => {
  const dom = new JSDOM(
    '<div data-cj-segmented><button class="cj-button">One</button><button class="cj-button" aria-pressed="true">Two</button><button class="cj-button">Three</button></div>',
  );
  const group = dom.window.document.querySelector("div");
  const buttons = [...group.children];
  const controller = createSegmentedButton(group);
  buttons[2].click();
  assert.deepEqual(
    buttons.map((button) => button.getAttribute("aria-pressed")),
    ["false", "false", "true"],
  );
  buttons[2].click();
  assert.equal(buttons[2].getAttribute("aria-pressed"), "true");
  controller.destroy();
});

test("multiple segmented buttons can be depressed independently", () => {
  const dom = new JSDOM(
    '<div data-cj-segmented data-cj-allow-multiple data-cj-allow-depress><button class="cj-button" aria-pressed="true">One</button><button class="cj-button">Two</button></div>',
  );
  const group = dom.window.document.querySelector("div");
  const buttons = [...group.children];
  const cleanup = initButtons(dom.window.document);
  buttons[1].click();
  buttons[0].click();
  assert.deepEqual(
    buttons.map((button) => button.getAttribute("aria-pressed")),
    ["false", "true"],
  );
  cleanup();
});

test("segmented options update behavior and disabled descendants", () => {
  const dom = new JSDOM(
    '<div data-cj-segmented><button class="cj-button">One</button><button class="cj-button">Two</button></div>',
  );
  const group = dom.window.document.querySelector("div");
  const buttons = [...group.children];
  const controller = createSegmentedButton(group);
  group.dispatchEvent(
    new dom.window.CustomEvent("cj-segmented-options", {
      detail: { allowMultiple: true, allowDepress: true, disabled: true },
    }),
  );
  assert.ok(buttons.every((button) => button.disabled));
  group.dispatchEvent(
    new dom.window.CustomEvent("cj-segmented-options", {
      detail: { disabled: false },
    }),
  );
  buttons[0].click();
  buttons[1].click();
  assert.ok(
    buttons.every((button) => button.getAttribute("aria-pressed") === "true"),
  );
  controller.destroy();
});
