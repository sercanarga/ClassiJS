import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { createAccordion } from "../src/accordion.js";

const fixture = () =>
  new JSDOM(`
    <div data-cj-accordion data-cj-accordion-multiple="false" data-cj-accordion-allow-collapse="false">
      <section id="overview" class="cj-accordion__item cj-accordion__item--expanded" data-cj-accordion-item>
        <button data-cj-accordion-header aria-expanded="true"><span class="cj-accordion__title">Overview</span></button>
        <div data-cj-accordion-body>Details</div>
      </section>
      <section id="history" class="cj-accordion__item" data-cj-accordion-item>
        <button data-cj-accordion-header aria-expanded="false"><span class="cj-accordion__title">History</span></button>
        <div data-cj-accordion-body hidden>History</div>
      </section>
    </div>
  `);

test("accordion keeps one panel open and emits its selected item", () => {
  const dom = fixture();
  const root = dom.window.document.querySelector("[data-cj-accordion]");
  const changes = [];
  root.addEventListener("cj-accordion-change", (event) =>
    changes.push(event.detail),
  );
  const controller = createAccordion(root);
  root.querySelector("#history button").click();
  assert.equal(
    root.querySelector("#overview [data-cj-accordion-body]").hidden,
    true,
  );
  assert.equal(
    root.querySelector("#history [data-cj-accordion-body]").hidden,
    false,
  );
  assert.deepEqual(changes, [{ id: "history", expanded: true }]);
  assert.equal(controller.setExpanded("history", false), false);
  controller.destroy();
});

test("accordion supports keyboard navigation and live options", () => {
  const dom = fixture();
  const root = dom.window.document.querySelector("[data-cj-accordion]");
  const first = root.querySelector("#overview button");
  const second = root.querySelector("#history button");
  const controller = createAccordion(root);
  first.focus();
  first.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: true,
      cancelable: true,
    }),
  );
  assert.equal(dom.window.document.activeElement, second);
  root.dispatchEvent(
    new dom.window.CustomEvent("cj-accordion-options", {
      detail: { multiple: true, allowCollapse: true },
    }),
  );
  assert.equal(controller.setExpanded("history"), true);
  assert.equal(controller.setExpanded("overview"), false);
  assert.equal(controller.setExpanded("history", false), true);
  controller.destroy();
});

test("accordion item options keep its accessible ids connected", () => {
  const dom = fixture();
  const root = dom.window.document.querySelector("[data-cj-accordion]");
  const item = root.querySelector("#overview");
  const header = item.querySelector("[data-cj-accordion-header]");
  const body = item.querySelector("[data-cj-accordion-body]");
  const controller = createAccordion(root);
  item.dispatchEvent(
    new dom.window.CustomEvent("cj-accordion-item-options", {
      bubbles: true,
      detail: { id: "summary", title: "Summary" },
    }),
  );
  assert.equal(item.id, "summary");
  assert.equal(header.id, "summary-header");
  assert.equal(header.getAttribute("aria-controls"), "summary-panel");
  assert.equal(body.id, "summary-panel");
  assert.equal(body.getAttribute("aria-labelledby"), "summary-header");
  assert.equal(
    item.querySelector(".cj-accordion__title").textContent,
    "Summary",
  );
  item.dispatchEvent(
    new dom.window.CustomEvent("cj-accordion-item-options", {
      bubbles: true,
      detail: { disabled: true },
    }),
  );
  assert.equal(header.disabled, true);
  assert.equal(body.hidden, true);
  assert.equal(
    root.querySelector("#history [data-cj-accordion-body]").hidden,
    false,
  );
  item.dispatchEvent(
    new dom.window.CustomEvent("cj-accordion-item-options", {
      bubbles: true,
      detail: { bodyPadding: 10 },
    }),
  );
  assert.equal(
    item.style.getPropertyValue("--cj-accordion-body-padding"),
    "10px",
  );
  controller.destroy();
});
