import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { createTree, createTreeSearch, createSplitter } from "../src/index.js";

function fixture() {
  const dom = new JSDOM(
    `<div id="panel"><div data-cj-tree><input data-cj-tree-search><button data-cj-tree-clear hidden>Clear</button><button data-cj-tree-submit>Search</button><div data-cj-tree-content><div data-cj-tree-group data-cj-open><div data-cj-tree-row><button data-cj-tree-expander aria-expanded="true">Toggle</button><a href="#components">Components</a></div><div data-cj-tree-group><div data-cj-tree-row><button data-cj-tree-expander aria-expanded="false">Toggle</button><a href="#buttons">Buttons</a></div><nav><a href="#basic">Basic</a><a href="#icons">Icons</a></nav></div></div><div data-cj-tree-group data-cj-open><div data-cj-tree-row><button data-cj-tree-expander aria-expanded="true">Toggle</button><a href="#guide">Guide</a></div><nav><a href="#install">Install</a></nav></div></div><p data-cj-tree-empty hidden>No results</p></div></div><button aria-expanded="true"></button>`,
  );
  const document = dom.window.document;
  return { dom, document, root: document.querySelector("[data-cj-tree]") };
}

test("tree search matches categories and descendants and restores open state", () => {
  const { dom, root } = fixture();
  const search = root.querySelector("input");
  const groups = root.querySelectorAll("[data-cj-tree-group]");
  const controller = createTreeSearch(root);
  search.value = "components";
  search.dispatchEvent(new dom.window.Event("input"));
  assert.equal(groups[0].hidden, false);
  assert.equal(groups[1].hasAttribute("data-cj-open"), true);
  assert.equal(groups[2].hidden, true);
  assert.equal(root.querySelector('[href="#icons"]').hidden, false);
  search.value = "icons";
  search.dispatchEvent(new dom.window.Event("input"));
  assert.equal(root.querySelector('[href="#basic"]').hidden, true);
  assert.equal(root.querySelector('[href="#icons"]').hidden, false);
  root.querySelector("[data-cj-tree-submit]").click();
  assert.equal(
    dom.window.document.activeElement,
    root.querySelector('[href="#icons"]'),
  );
  search.focus();
  search.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
  );
  assert.equal(
    dom.window.document.activeElement,
    root.querySelector('[href="#icons"]'),
  );
  search.value = "no match";
  search.dispatchEvent(new dom.window.Event("input"));
  assert.equal(root.querySelector("[data-cj-tree-empty]").hidden, false);
  root.querySelector("[data-cj-tree-clear]").click();
  assert.equal(groups[1].hasAttribute("data-cj-open"), false);
  assert.equal(groups[2].hidden, false);
  assert.equal(search.value, "");
  controller.destroy();
});

test("tree rows select on click, expand from the arrow, and toggle on double click", () => {
  const { dom, root } = fixture();
  const controller = createTreeSearch(root);
  const group = root.querySelector("[data-cj-tree-group] [data-cj-tree-group]");
  const row = group.querySelector(":scope > [data-cj-tree-row]");
  const expander = row.querySelector("[data-cj-tree-expander]");
  expander.click();
  assert.equal(group.hasAttribute("data-cj-open"), true);
  assert.equal(expander.getAttribute("aria-expanded"), "true");
  assert.equal(row.hasAttribute("data-cj-selected"), true);
  row.dispatchEvent(
    new dom.window.MouseEvent("dblclick", {
      bubbles: true,
      cancelable: true,
      detail: 2,
    }),
  );
  assert.equal(group.hasAttribute("data-cj-open"), false);
  assert.equal(expander.getAttribute("aria-expanded"), "false");
  row.querySelector("a").dispatchEvent(
    new dom.window.MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      detail: 1,
    }),
  );
  assert.equal(group.hasAttribute("data-cj-open"), false);
  assert.equal(row.hasAttribute("data-cj-selected"), true);
  controller.destroy();
});

test("tree navigation synchronizes the current link without rebuilding the tree", () => {
  const { root } = fixture();
  const controller = createTreeSearch(root);
  const active = controller.syncCurrent("#icons");
  assert.equal(active, root.querySelector('[href="#icons"]'));
  assert.equal(active.getAttribute("aria-current"), "page");
  assert.equal(
    root.querySelector('[href="#basic"]').hasAttribute("aria-current"),
    false,
  );
  controller.syncCurrent("#buttons");
  assert.equal(
    root
      .querySelector('[href="#buttons"]')
      .closest("[data-cj-tree-row]")
      .hasAttribute("data-cj-selected"),
    true,
  );
  assert.equal(active.hasAttribute("aria-current"), false);
  controller.destroy();
});

test("tree view expands, selects, navigates and propagates checked state", () => {
  const dom = new JSDOM(
    `
    <div data-cj-tree-view data-cj-check-propagation="both">
      <div data-cj-tree-node data-cj-tree-id="src" data-cj-expanded>
        <div role="treeitem" tabindex="0" aria-selected="false" aria-expanded="true" data-cj-tree-item>
          <button data-cj-tree-node-expander></button><span class="cj-tree-view__label">src</span>
          <input type="checkbox" data-cj-tree-check>
        </div>
        <div class="cj-tree-view__children" role="group">
          <div data-cj-tree-node data-cj-tree-id="button" data-cj-leaf>
            <div role="treeitem" tabindex="-1" aria-selected="false" data-cj-tree-item>
              <span class="cj-tree-view__label">Button.astro</span>
              <input type="checkbox" data-cj-tree-check>
            </div>
          </div>
        </div>
      </div>
    </div>`,
    { pretendToBeVisual: true },
  );
  const root = dom.window.document.querySelector("[data-cj-tree-view]");
  const controller = createTree(root);
  const rows = root.querySelectorAll("[data-cj-tree-item]");
  rows[0].dispatchEvent(
    new dom.window.KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: true,
      cancelable: true,
    }),
  );
  assert.equal(rows[1].getAttribute("aria-selected"), "true");
  root.querySelector("[data-cj-tree-check]").click();
  assert.equal(root.querySelectorAll("[data-cj-tree-check]")[1].checked, true);
  root.querySelector("[data-cj-tree-node-expander]").click();
  assert.equal(
    root
      .querySelector('[data-cj-tree-id="src"]')
      .hasAttribute("data-cj-expanded"),
    false,
  );
  assert.equal(rows[0].getAttribute("aria-selected"), "false");
  assert.equal(rows[1].getAttribute("aria-selected"), "true");
  assert.equal(dom.window.document.activeElement, rows[0]);
  root.querySelector('[data-cj-tree-id="button"]').dispatchEvent(
    new dom.window.CustomEvent("cj-tree-node-options", {
      bubbles: true,
      detail: { checked: "none" },
    }),
  );
  assert.ok(rows[0].querySelector("[data-cj-tree-check]"));
  assert.equal(rows[1].querySelector("[data-cj-tree-check]"), null);
  controller.expandAll();
  assert.equal(
    root
      .querySelector('[data-cj-tree-id="src"]')
      .hasAttribute("data-cj-expanded"),
    true,
  );
  controller.destroy();
});

test("splitter is idempotent, updates state, and can be destroyed", () => {
  const { document } = fixture();
  const panel = document.querySelector("#panel");
  const button = document.querySelector("body > button");
  const controller = createSplitter(button, panel);
  assert.equal(createSplitter(button, panel), controller);
  button.click();
  assert.equal(button.getAttribute("aria-expanded"), "false");
  assert.equal(panel.classList.contains("cj-panel--collapsed"), true);
  assert.equal(panel.hasAttribute("inert"), true);
  assert.equal(panel.getAttribute("aria-hidden"), "true");
  button.click();
  assert.equal(panel.classList.contains("cj-panel--collapsed"), false);
  assert.equal(panel.hasAttribute("inert"), false);
  assert.equal(panel.hasAttribute("aria-hidden"), false);
  controller.destroy();
  button.click();
  assert.equal(panel.classList.contains("cj-panel--collapsed"), false);
});
