import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { createTabs, initTabs } from "../src/index.js";

function fixture() {
  const dom =
    new JSDOM(`<!doctype html><div class="cj-tabs"><div role="tablist" data-cj-tabs>
    <div class="cj-tabs__item"><button role="tab" id="first" aria-controls="one" aria-selected="true">First</button><button data-cj-close="first">Close</button></div>
    <button role="tab" id="disabled" aria-controls="two" disabled>Disabled</button>
    <button role="tab" id="last" aria-controls="three">Last</button>
  </div><div id="one"></div><div id="two" hidden></div><div id="three" hidden></div></div>`);
  const document = dom.window.document;
  return { dom, document, list: document.querySelector('[role="tablist"]') };
}

test("imports safely in a server environment", () => {
  assert.doesNotThrow(() => initTabs());
});

test("selection, disabled tabs and keyboard navigation", () => {
  const { dom, document, list } = fixture();
  const api = createTabs(list);
  const first = document.getElementById("first");
  const last = document.getElementById("last");
  assert.equal(api.select(document.getElementById("disabled")), false);
  first.focus();
  first.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "ArrowRight",
      bubbles: true,
    }),
  );
  assert.equal(document.activeElement, last);
  assert.equal(last.getAttribute("aria-selected"), "true");
  assert.equal(document.getElementById("one").hidden, true);
  assert.equal(document.getElementById("three").hidden, false);
  list.setAttribute("aria-orientation", "vertical");
  last.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: true,
    }),
  );
  assert.equal(document.activeElement, first);
  api.destroy();
});

test("close can be handled by a framework or remove the tab by default", () => {
  const { document, list } = fixture();
  createTabs(list);
  const close = list.querySelector("[data-cj-close]");
  const prevent = (event) => event.preventDefault();
  list.addEventListener("cj-tab-close", prevent);
  close.click();
  assert.ok(document.getElementById("first"));
  list.removeEventListener("cj-tab-close", prevent);
  close.click();
  assert.equal(document.getElementById("first"), null);
  assert.equal(document.getElementById("one"), null);
  assert.equal(
    document.getElementById("last").getAttribute("aria-selected"),
    "true",
  );
});

test("cleanup permits reinitialization and handles root tab lists", () => {
  const { document, list } = fixture();
  const cleanup = initTabs(list);
  cleanup();
  const cleanupAgain = initTabs(list);
  document.getElementById("last").click();
  assert.equal(document.getElementById("three").hidden, false);
  cleanupAgain();
});

test("refresh selects an available tab after content changes", () => {
  const { document, list } = fixture();
  const api = createTabs(list);
  document.getElementById("first").disabled = true;
  api.refresh();
  assert.equal(
    document.getElementById("last").getAttribute("aria-selected"),
    "true",
  );
});

test("lazy panels mount once on selection", () => {
  const { document, list } = fixture();
  document.getElementById("three").innerHTML =
    "<template data-cj-lazy><strong>Loaded</strong></template>";
  const controller = createTabs(list);
  assert.equal(document.querySelector("#three strong"), null);
  controller.select(document.getElementById("last"));
  assert.equal(document.querySelector("#three strong").textContent, "Loaded");
  controller.select(document.getElementById("first"));
  controller.select(document.getElementById("last"));
  assert.equal(document.querySelectorAll("#three strong").length, 1);
});

test("reorderable tabs move with the keyboard and fixed tabs stay put", () => {
  const dom = new JSDOM(`<div data-cj-tabs data-cj-reorderable>
    <div class="cj-tabs__item"><button role="tab" id="a" aria-selected="true">A</button></div>
    <div class="cj-tabs__item" data-cj-fixed><button role="tab" id="b">B</button></div>
    <div class="cj-tabs__item"><button role="tab" id="c">C</button></div>
  </div>`);
  const { document, KeyboardEvent } = dom.window;
  const list = document.querySelector("[data-cj-tabs]");
  createTabs(list);
  const a = document.getElementById("a");
  a.focus();
  a.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "ArrowRight",
      altKey: true,
      shiftKey: true,
      bubbles: true,
    }),
  );
  assert.deepEqual(
    [...list.querySelectorAll('[role="tab"]')].map((tab) => tab.id),
    ["b", "a", "c"],
  );
  const b = document.getElementById("b");
  b.focus();
  b.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "ArrowRight",
      altKey: true,
      shiftKey: true,
      bubbles: true,
    }),
  );
  assert.deepEqual(
    [...list.querySelectorAll('[role="tab"]')].map((tab) => tab.id),
    ["b", "a", "c"],
  );
});

test("remote panels show a loading mask until content arrives", async () => {
  const { dom, document, list } = fixture();
  let resolveRequest;
  dom.window.fetch = () =>
    new Promise((resolve) => {
      resolveRequest = resolve;
    });
  const panel = document.getElementById("three");
  panel.dataset.cjSrc = "/example.txt";
  const controller = createTabs(list);
  controller.select(document.getElementById("last"));
  assert.equal(panel.getAttribute("aria-busy"), "true");
  assert.ok(panel.querySelector('.cj-loading-mask[role="status"]'));
  resolveRequest({ ok: true, text: async () => "Loaded" });
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(panel.textContent, "Loaded");
  assert.equal(panel.hasAttribute("aria-busy"), false);
  controller.destroy();
});

test("overflow controls follow scroll position and tab additions", async () => {
  const dom = new JSDOM(
    `<div id="sample" class="cj-tabs"><div class="cj-tabs__bar"><button data-cj-tab-scroll="previous" hidden></button><div class="cj-tabs__list" role="tablist" data-cj-tabs><div class="cj-tabs__item"><button role="tab" id="a" aria-controls="pa" aria-selected="true">Tab 1</button></div></div><button data-cj-tab-scroll="next" hidden></button></div><div class="cj-tabs__panels"><div id="pa" role="tabpanel"></div></div><div class="cj-tabs__footer"><button data-cj-add-tab>Add</button></div></div>`,
  );
  const { document } = dom.window;
  const bar = document.querySelector(".cj-tabs__bar");
  const list = document.querySelector("[data-cj-tabs]");
  const previous = bar.querySelector('[data-cj-tab-scroll="previous"]');
  const next = bar.querySelector('[data-cj-tab-scroll="next"]');
  for (const button of [previous, next])
    Object.defineProperty(button, "offsetWidth", {
      get: () => (button.hidden ? 0 : 18),
    });
  Object.defineProperties(bar, {
    clientWidth: { value: 120, configurable: true },
  });
  Object.defineProperties(list, {
    clientWidth: { get: () => (next.hidden ? 120 : 84), configurable: true },
    scrollWidth: {
      get: () => (list.children.length > 1 ? 240 : 120),
      configurable: true,
    },
  });
  const controller = createTabs(list);
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(bar.querySelector('[data-cj-tab-scroll="next"]').hidden, true);
  document.querySelector("[data-cj-add-tab]").click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(next.hidden, false);
  assert.equal(previous.disabled, true);
  assert.equal(
    list.querySelector('[aria-selected="true"]').textContent,
    "Tab 5",
  );
  const close = list.querySelector('[data-cj-close="sample-added-5"]');
  assert.equal(close.textContent, "");
  assert.equal(close.getAttribute("aria-label"), "Close Tab 5");
  next.click();
  assert.ok(list.scrollLeft > 0);
  assert.equal(previous.disabled, false);
  close.click();
  await new Promise((resolve) => setTimeout(resolve, 0));
  assert.equal(next.hidden, true);
  document.querySelector("[data-cj-add-tab]").click();
  assert.equal(
    list.querySelector('[aria-selected="true"]').textContent,
    "Tab 6",
  );
  controller.destroy();
});
