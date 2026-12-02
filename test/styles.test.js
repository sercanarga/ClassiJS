import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { initStyleEditor } from "../docs/src/scripts/styles.js";

test("style edits update the preview and generated CSS, and reset restores defaults", () => {
  const window = new JSDOM(
    `<div data-style-editor data-page="buttons"><input type="color" value="#e7e7e7" data-style-property="--cj-button-background"><button data-style-reset>Reset</button><div data-style-example><pre><code><span class="line"><span style="color: rgb(136, 0, 0)">/* Choose a color to generate CSS overrides. */</span></span></code></pre></div></div><div id="buttons-preview"><button class="cj-button">Save</button></div>`,
  ).window;
  globalThis.document = window.document;
  initStyleEditor();
  const input = window.document.querySelector("input");
  const preview = window.document.querySelector("#buttons-preview");
  input.value = "#ff0000";
  input.dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.equal(
    preview.style.getPropertyValue("--cj-button-background"),
    "#ff0000",
  );
  assert.match(
    window.document.querySelector("code").textContent,
    /--cj-button-background: #ff0000;/,
  );
  window.document.querySelector("[data-style-reset]").click();
  assert.equal(preview.style.getPropertyValue("--cj-button-background"), "");
  assert.equal(input.value, "#e7e7e7");
  assert.match(
    window.document.querySelector("code").textContent,
    /Choose a color/,
  );
  assert.ok(
    window.document.querySelector("[data-style-example] code span[style]"),
  );
});
