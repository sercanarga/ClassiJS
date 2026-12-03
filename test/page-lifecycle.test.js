import assert from "node:assert/strict";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { mountPageController } from "../src/astro/page-lifecycle.js";

test("page controllers remount once after client navigation", () => {
  const dom = new JSDOM();
  const previousDocument = globalThis.document;
  globalThis.document = dom.window.document;
  let mounts = 0;
  let unmounts = 0;
  const initialize = () => {
    mounts += 1;
    return () => {
      unmounts += 1;
    };
  };

  try {
    mountPageController(initialize);
    mountPageController(initialize);
    assert.equal(mounts, 1);
    document.dispatchEvent(new dom.window.Event("astro:before-swap"));
    assert.equal(unmounts, 1);
    document.dispatchEvent(new dom.window.Event("astro:page-load"));
    assert.equal(mounts, 2);
    document.dispatchEvent(new dom.window.Event("astro:page-load"));
    assert.equal(mounts, 2);
  } finally {
    globalThis.document = previousDocument;
  }
});
