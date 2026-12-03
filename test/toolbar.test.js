import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { createToolbar } from "../src/toolbar.js";

function environment(markup) {
  const dom = new JSDOM(markup, { pretendToBeVisual: true });
  globalThis.CustomEvent = dom.window.CustomEvent;
  return { dom, document: dom.window.document };
}

test("reorders direct toolbar items with the keyboard", async () => {
  const { dom, document } = environment(`
    <div data-cj-toolbar data-toolbar-reorderable aria-orientation="horizontal">
      <div data-toolbar-items>
        <button id="one">One</button>
        <span class="cj-toolbar__separator"></span>
        <button id="two">Two</button>
      </div>
    </div>
  `);
  const root = document.querySelector("[data-cj-toolbar]");
  const controller = createToolbar(root);
  await Promise.resolve();
  const first = document.getElementById("one");
  first.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "ArrowRight",
      altKey: true,
      shiftKey: true,
      bubbles: true,
    }),
  );
  assert.deepEqual(
    [...root.querySelectorAll("button")].map((button) => button.id),
    ["two", "one"],
  );
  controller.destroy();
  dom.window.close();
});

test("moves trailing actions into the overflow menu", async () => {
  const { dom, document } = environment(`
    <div data-cj-toolbar data-toolbar-overflow-enabled="true">
      <div data-toolbar-items>
        <button id="one">One</button>
        <button id="two">Two</button>
        <button id="three">Three</button>
      </div>
      <div data-toolbar-overflow hidden>
        <div data-toolbar-overflow-target></div>
      </div>
    </div>
  `);
  const root = document.querySelector("[data-cj-toolbar]");
  const items = root.querySelector("[data-toolbar-items]");
  Object.defineProperty(items, "clientWidth", { get: () => 100 });
  Object.defineProperty(items, "scrollWidth", {
    get: () => items.children.length * 60,
  });
  const controller = createToolbar(root);
  await Promise.resolve();
  const overflow = root.querySelector("[data-toolbar-overflow]");
  assert.equal(overflow.hidden, false);
  assert.deepEqual(
    [...root.querySelectorAll("[data-toolbar-overflow-target] > button")].map(
      (button) => button.id,
    ),
    ["two", "three"],
  );
  controller.destroy();
  assert.equal(items.children.length, 3);
  dom.window.close();
});

test("scrolls overflowing toolbar items with directional controls", async () => {
  const { dom, document } = environment(`
    <div data-cj-toolbar data-toolbar-overflow-enabled="true" data-toolbar-overflow-mode="scroller" aria-orientation="horizontal">
      <button data-toolbar-scroll="backward" hidden></button>
      <div data-toolbar-items><button>One</button><button>Two</button></div>
      <button data-toolbar-scroll="forward" hidden></button>
    </div>
  `);
  const root = document.querySelector("[data-cj-toolbar]");
  const items = root.querySelector("[data-toolbar-items]");
  Object.defineProperty(items, "clientWidth", { get: () => 100 });
  Object.defineProperty(items, "scrollWidth", { get: () => 240 });
  items.scrollBy = ({ left = 0 }) => {
    items.scrollLeft += left;
  };
  const controller = createToolbar(root);
  await Promise.resolve();
  const backward = root.querySelector('[data-toolbar-scroll="backward"]');
  const forward = root.querySelector('[data-toolbar-scroll="forward"]');
  assert.equal(backward.hidden, false);
  assert.equal(backward.disabled, true);
  assert.equal(forward.hidden, false);
  assert.equal(forward.disabled, false);
  forward.click();
  assert.equal(items.scrollLeft, 75);
  assert.equal(backward.disabled, false);
  controller.destroy();
  dom.window.close();
});
