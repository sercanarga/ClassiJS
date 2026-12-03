import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import {
  createPopover,
  createToast,
  createTooltip,
  createWindow,
  showToast,
} from "../src/overlay.js";

function environment(markup) {
  const dom = new JSDOM(markup, { pretendToBeVisual: true });
  globalThis.CustomEvent = dom.window.CustomEvent;
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  return { dom, document: dom.window.document };
}

const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

test("opens, repositions, and dismisses a tooltip", async () => {
  const { dom, document } = environment(`
    <div data-cj-tooltip data-position="top" data-show-delay="0" data-hide-delay="0">
      <span data-tooltip-target><button id="help">Help</button></span>
      <aside id="tip" data-tooltip-surface hidden><button data-tooltip-close>Close</button></aside>
    </div>
  `);
  const root = document.querySelector("[data-cj-tooltip]");
  const target = root.querySelector("[data-tooltip-target]");
  const surface = root.querySelector("[data-tooltip-surface]");
  target.getBoundingClientRect = () => ({
    top: 2,
    right: 70,
    bottom: 22,
    left: 20,
    width: 50,
    height: 20,
  });
  surface.getBoundingClientRect = () => ({ width: 100, height: 40 });
  const controller = createTooltip(root);
  controller.show();
  await tick();
  assert.equal(surface.hidden, false);
  assert.equal(surface.dataset.placement, "bottom");
  assert.equal(
    document.getElementById("help").getAttribute("aria-describedby"),
    "tip",
  );
  root.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  await tick();
  assert.equal(surface.hidden, true);
  controller.destroy();
  dom.window.close();
});

test("opens a popover and closes it from outside or Escape", () => {
  const { dom, document } = environment(`
    <div data-cj-popover data-position="bottom">
      <span data-popover-trigger><button id="trigger">Open</button></span>
      <section id="popover" data-popover-surface hidden><button>Action</button></section>
    </div>
    <button id="outside">Outside</button>
  `);
  const root = document.querySelector("[data-cj-popover]");
  const controller = createPopover(root);
  document.getElementById("trigger").click();
  assert.equal(root.hasAttribute("data-open"), true);
  assert.equal(
    document.getElementById("trigger").getAttribute("aria-expanded"),
    "true",
  );
  document
    .getElementById("outside")
    .dispatchEvent(new dom.window.MouseEvent("pointerdown", { bubbles: true }));
  assert.equal(root.hasAttribute("data-open"), false);
  controller.open();
  document.dispatchEvent(
    new dom.window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
  );
  assert.equal(root.hasAttribute("data-open"), false);
  assert.equal(document.activeElement.id, "trigger");
  controller.destroy();
  dom.window.close();
});

test("opens and closes modal windows declaratively", () => {
  const { dom, document } = environment(`
    <dialog id="window" data-cj-window data-modal>
      <header data-window-header>Window</header>
      <button value="ok" data-cj-window-close>OK</button>
    </dialog>
  `);
  const dialog = document.getElementById("window");
  dialog.showModal = function () {
    this.setAttribute("open", "");
  };
  dialog.close = function (value) {
    this.returnValue = value;
    this.removeAttribute("open");
  };
  const controller = createWindow(dialog);
  controller.open();
  assert.equal(dialog.open, true);
  dialog.querySelector("[data-cj-window-close]").click();
  assert.equal(dialog.open, false);
  assert.equal(dialog.returnValue, "ok");
  controller.destroy();
  dom.window.close();
});

test("resizes windows from the invisible corner handle", () => {
  const { dom, document } = environment(`
    <dialog id="window" data-cj-window open>
      <header data-window-header>Window</header>
      <span data-window-resize-handle></span>
    </dialog>
  `);
  const dialog = document.getElementById("window");
  dialog.getBoundingClientRect = () => ({
    top: 40,
    right: 340,
    bottom: 180,
    left: 80,
    width: 260,
    height: 140,
  });
  const handle = dialog.querySelector("[data-window-resize-handle]");
  const controller = createWindow(dialog);
  handle.dispatchEvent(
    new dom.window.MouseEvent("pointerdown", {
      bubbles: true,
      clientX: 340,
      clientY: 180,
    }),
  );
  handle.dispatchEvent(
    new dom.window.MouseEvent("pointermove", {
      bubbles: true,
      clientX: 380,
      clientY: 210,
    }),
  );
  assert.equal(dialog.style.width, "300px");
  assert.equal(dialog.style.height, "170px");
  controller.destroy();
  dom.window.close();
});

test("creates toast notifications and binds each toast once", () => {
  const { dom, document } = environment(`
    <div data-cj-toast-region></div>
    <section data-cj-toast data-duration="0">
      <button data-toast-close>Close</button>
    </section>
  `);
  const existing = document.querySelector("[data-cj-toast]");
  assert.equal(createToast(existing), createToast(existing));
  const toast = showToast({
    title: "Saved",
    message: "All changes were saved.",
    status: "success",
    duration: 0,
  });
  assert.equal(toast.parentElement.hasAttribute("data-cj-toast-region"), true);
  assert.equal(toast.querySelector("strong").textContent, "Saved");
  assert.equal(toast.getAttribute("role"), "status");
  createToast(existing).destroy();
  dom.window.close();
});
