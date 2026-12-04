import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { createBorderLayout } from "../src/border-layout.js";
import { createCardLayout } from "../src/card-layout.js";
import { createResizeSplitter } from "../src/resize-splitter.js";

test("border layout collapse buttons close their matching regions", () => {
  const dom = new JSDOM(`
    <div data-cj-border-layout>
      <details data-cj-border-region="west" open>
        <summary><span class="cj-panel__title">West</span></summary>
        <button data-cj-border-collapse aria-expanded="true"></button>
      </details>
      <section data-cj-border-region="center"></section>
      <details data-cj-border-region="east" open>
        <summary><span class="cj-panel__title">East</span></summary>
        <button data-cj-border-collapse aria-expanded="true"></button>
      </details>
    </div>
  `);
  const root = dom.window.document.querySelector("[data-cj-border-layout]");
  const changes = [];
  root.addEventListener("cj-border-region-toggle", (event) =>
    changes.push(event.detail),
  );
  const controller = createBorderLayout(root);
  const west = root.querySelector('[data-cj-border-region="west"]');
  const east = root.querySelector('[data-cj-border-region="east"]');
  west.querySelector("[data-cj-border-collapse]").click();
  assert.equal(west.open, false);
  assert.equal(controller.setCollapsed("east", true), true);
  assert.equal(east.open, false);
  assert.deepEqual(changes, [
    { position: "west", collapsed: true },
    { position: "east", collapsed: true },
  ]);
  controller.destroy();
});

test("card layout selects cards and keeps controls synchronized", () => {
  const dom = new JSDOM(`
    <section data-cj-card-layout data-cj-active-card="first">
      <div class="cj-card-layout__body">
        <section id="first" data-cj-card>First</section>
        <section id="second" data-cj-card hidden>Second</section>
      </div>
      <button data-cj-card-previous>Previous</button>
      <button data-cj-card-next>Next</button>
    </section>
  `);
  const root = dom.window.document.querySelector("[data-cj-card-layout]");
  const changes = [];
  root.addEventListener("cj-card-change", (event) =>
    changes.push(event.detail.card.id),
  );
  const controller = createCardLayout(root);
  const previous = root.querySelector("[data-cj-card-previous]");
  const next = root.querySelector("[data-cj-card-next]");
  assert.equal(previous.disabled, true);
  next.click();
  assert.equal(controller.activeCard.id, "second");
  assert.equal(next.disabled, true);
  assert.deepEqual(changes, ["second"]);
  assert.equal(controller.previous(), true);
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-card-layout-options", {
      detail: { activeId: "second", bodyPadding: 20, controls: false },
    }),
  );
  assert.equal(controller.activeCard.id, "second");
  assert.equal(root.style.getPropertyValue("--cj-card-layout-padding"), "20px");
  controller.destroy();
});

test("resize splitter resizes, constrains and collapses adjacent regions", () => {
  const dom = new JSDOM(`
    <div style="display:flex;flex-direction:row">
      <section data-cj-resizable-region data-cj-min-size="100" data-cj-max-size="220"></section>
      <div data-cj-resize-splitter data-cj-resize-step="10" role="separator" aria-orientation="vertical" aria-label="navigation" tabindex="0">
        <button data-cj-resize-collapse aria-expanded="true"></button>
      </div>
      <section data-cj-resizable-region data-cj-min-size="120"></section>
    </div>
  `);
  const splitter = dom.window.document.querySelector(
    "[data-cj-resize-splitter]",
  );
  const before = splitter.previousElementSibling;
  const after = splitter.nextElementSibling;
  before.getBoundingClientRect = () => ({ width: 180, height: 100 });
  after.getBoundingClientRect = () => ({ width: 220, height: 100 });
  const controller = createResizeSplitter(splitter);
  assert.equal(controller.resizeBy(20), true);
  assert.equal(before.style.flex, "0 0 200px");
  assert.equal(after.style.flex, "0 0 200px");
  assert.equal(controller.resizeBy(100), true);
  assert.equal(before.style.flex, "0 0 220px");
  assert.equal(controller.setCollapsed(true), true);
  assert.equal(
    before.classList.contains("cj-resizable-region--collapsed"),
    true,
  );
  assert.equal(before.hasAttribute("inert"), true);
  assert.equal(controller.setCollapsed(false), true);
  assert.equal(before.hasAttribute("inert"), false);
  controller.destroy();
});
