import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";

const html = await readFile("dist/docs/getting-started/index.html", "utf8");
const document = new JSDOM(html).window.document;
assert.equal(
  document.querySelector("h1")?.textContent.trim(),
  "Getting Started",
);
assert.match(
  document.querySelector("#getting-started-tabs-code pre code")?.textContent ??
    "",
  /import\s*\{[^}]*\bTabs\b[^}]*\}\s*from\s*['"]classijs['"]/,
);
assert.equal(
  document
    .querySelector("#getting-started-page-code [role=tab]")
    ?.textContent.trim(),
  "Astro",
);
assert.equal(
  document.querySelector(".cj-code-block__language")?.textContent.trim(),
  "",
);
assert.doesNotMatch(document.body.textContent, /createTabs|initTabs/);
const overview = new JSDOM(
  await readFile("dist/docs/overview/index.html", "utf8"),
).window.document;
assert.equal(overview.title, "ClassiJS");
assert.equal(
  overview.querySelector('meta[name="description"]')?.getAttribute("content"),
  "Explore ClassiJS components for modern application interfaces and the current Astro adapter.",
);
assert.equal(
  overview.querySelector('meta[property="og:title"]')?.getAttribute("content"),
  "ClassiJS",
);
assert.equal(
  overview.querySelector('meta[name="twitter:card"]')?.getAttribute("content"),
  "summary_large_image",
);
assert.equal(
  overview.querySelector('meta[property="og:image"]')?.getAttribute("content"),
  "https://raw.githubusercontent.com/sercanarga/ClassiJS/main/public/social-card.png",
);
assert.equal(overview.querySelector('link[rel="canonical"]'), null);
assert.equal(
  overview.querySelector('link[rel="icon"]')?.getAttribute("href"),
  "/favicon.svg",
);
assert.equal(
  overview.querySelector('link[rel="manifest"]')?.getAttribute("href"),
  "/site.webmanifest",
);
const structuredData = JSON.parse(
  overview.querySelector('script[type="application/ld+json"]')?.textContent ??
    "{}",
);
assert.equal(structuredData.name, "ClassiJS");
assert.equal(
  structuredData.codeRepository,
  "https://github.com/sercanarga/ClassiJS",
);
assert.equal(
  overview.querySelector(".gallery-header__tagline")?.textContent.trim(),
  "You already know it.",
);
assert.equal(
  overview.querySelector(".gallery-github")?.getAttribute("href"),
  "https://github.com/sercanarga/ClassiJS",
);
assert.match(overview.body.textContent, /The Astro adapter is available first/);
assert.equal(
  overview.querySelector("#overview-start-code [role=tab]")?.textContent.trim(),
  "Astro",
);
assert.equal(overview.querySelectorAll(".cj-code-block__language").length, 0);
const componentGroupOrder = [
  ...overview.querySelectorAll(
    '[data-cj-tree-id="components"] > [data-cj-tree-group]',
  ),
].map((group) => group.getAttribute("data-cj-tree-id"));
assert.equal(
  overview
    .querySelector('[data-cj-tree-id="getting-started"]')
    ?.hasAttribute("data-cj-open"),
  true,
);
assert.equal(
  overview
    .querySelector('[data-cj-tree-id="components"]')
    ?.hasAttribute("data-cj-open"),
  true,
);
assert.equal(
  [
    ...overview.querySelectorAll(
      '[data-cj-tree-id="components"] > [data-cj-tree-group]',
    ),
  ].every((group) => !group.hasAttribute("data-cj-open")),
  true,
);
const formFieldsIndex = componentGroupOrder.indexOf("form-fields");
assert.deepEqual(
  componentGroupOrder.slice(formFieldsIndex, formFieldsIndex + 3),
  ["form-fields", "advanced-forms", "trees"],
);
const installation = new JSDOM(
  await readFile("dist/docs/installation/index.html", "utf8"),
).window.document;
const workList = new JSDOM(
  await readFile("dist/docs/work-list/index.html", "utf8"),
).window.document;
const messageBoxes = new JSDOM(
  await readFile("dist/docs/message-boxes/index.html", "utf8"),
).window.document;
assert.deepEqual(
  [...messageBoxes.querySelectorAll(".cj-message-box__icon")].map((icon) =>
    [...icon.classList]
      .find((name) => name.startsWith("cj-message-box__icon--"))
      ?.replace("cj-message-box__icon--", ""),
  ),
  ["info", "question", "warning", "error"],
);
assert.equal(workList.querySelector("h1")?.textContent.trim(), "Work List");
assert.equal(workList.querySelectorAll("[data-cj-tree-view]").length, 1);
assert.equal(workList.querySelectorAll('[role="progressbar"]').length, 0);
assert.equal(
  workList.querySelectorAll(
    "[data-cj-tree-view] > [data-cj-tree-id][data-cj-expanded]",
  ).length,
  4,
);
assert.match(workList.body.textContent, /Next: Data views/);
assert.match(workList.body.textContent, /Basic data grid/);
assert.deepEqual(
  [...installation.querySelectorAll(".code-examples [role=tab]")].map((tab) =>
    tab.textContent.trim(),
  ),
  ["npm", "Astro", "Astro"],
);
assert.deepEqual(
  [...installation.querySelectorAll(".cj-code-block__language")].map((label) =>
    label.textContent.trim(),
  ),
  ["", ""],
);
assert.equal(document.querySelectorAll(".code-examples [role=tab]").length, 2);
assert.doesNotMatch(
  [overview, installation, document]
    .map((page) => page.body.textContent)
    .join(" "),
  /currently in development|after the first release|manual client setup|additional framework adapters/i,
);
for (const link of document.querySelectorAll('.cj-tree a[href^="/docs/"]')) {
  await access(`dist${link.getAttribute("href")}index.html`);
}
for (const asset of [
  "favicon.svg",
  "apple-touch-icon.png",
  "social-card.png",
  "site.webmanifest",
  "robots.txt",
  "readme/components.png",
  "readme/trees.png",
]) {
  await access(`dist/${asset}`);
}
const example = new JSDOM(
  await readFile("dist/docs/basic-tabs/index.html", "utf8"),
).window.document;
assert.ok(example.querySelector('#demo-tabs [role="tablist"]'));
assert.equal(
  example
    .querySelector(".example-code .code-examples [role=tab]")
    ?.textContent.trim(),
  "Astro",
);
for (const id of [
  "thumbnail-view",
  "absolute-layout",
  "accordion-layout",
  "card-layout",
  "card-tabs-layout",
  "center-layout",
  "fit-layout",
  "hbox-layout",
  "vbox-layout",
  "column-layout",
  "border-layout",
  "table-layout",
  "resizable-layout",
  "basic-buttons",
  "toggle-buttons",
  "button-states",
  "button-icons",
  "button-links",
  "button-count",
  "menu-buttons",
  "menu-bottom-buttons",
  "split-buttons",
  "split-bottom-buttons",
  "left-text-buttons",
  "right-text-buttons",
  "segmented-buttons",
  "vertical-segmented-buttons",
  "basic-trees",
  "json-tree",
  "field-groups",
  "combo-box",
  "tag-field",
  "number-field",
  "date-month-picker",
  "field-types",
  "checkbox",
  "radio",
  "text-field",
  "text-area-field",
  "color-field",
  "select-field",
  "basic-tabs",
  "plain-tabs",
  "framed-tabs",
  "icon-tabs",
  "advanced-tabs",
  "header-tabs",
  "ajax-tabs",
  "lazy-tabs",
  "reorderable-tabs",
  "overflow-tabs",
  "position-tabs",
  "basic-panels",
  "framed-panels",
  "panel-header-position",
  "code-block",
  "code-block-numbered",
  "code-block-wrapped",
  "code-block-editable",
]) {
  const page = new JSDOM(await readFile(`dist/docs/${id}/index.html`, "utf8"))
    .window.document;
  const source = page.getElementById(`${id}-code`);
  assert.equal(source?.querySelector("h2")?.textContent.trim(), "Code");
  const tab = source.querySelector('[role="tab"]');
  assert.equal(tab?.textContent.trim(), "Astro");
  assert.equal(tab?.getAttribute("aria-selected"), "true");
  const panel = source.querySelector('[role="tabpanel"]');
  assert.equal(panel?.getAttribute("aria-labelledby"), tab?.id);
  const block = panel?.querySelector(":scope > cj-code-block");
  assert.ok(block, `Missing shared code block on ${id}`);
  assert.ok(
    block.querySelector("[data-code-copy]"),
    `Missing source copy on ${id}`,
  );
  const code = block.querySelector("pre.astro-code");
  const component =
    id === "absolute-layout"
      ? "AbsoluteLayout"
      : id === "accordion-layout"
        ? "Accordion"
        : id === "card-layout"
          ? "CardLayout"
          : id === "card-tabs-layout"
            ? "Tabs"
            : id === "center-layout"
              ? "CenterLayout"
              : id === "fit-layout"
                ? "FitLayout"
                : id === "hbox-layout"
                  ? "HBox"
                  : id === "vbox-layout"
                    ? "VBox"
                    : id === "column-layout"
                      ? "ColumnLayout"
                      : id === "border-layout"
                        ? "BorderLayout"
                        : id === "table-layout"
                          ? "TableLayout"
                          : id === "resizable-layout"
                            ? "ResizableLayout"
                            : id === "menu-buttons" ||
                                id === "menu-bottom-buttons"
                              ? "MenuButton"
                              : id === "split-buttons" ||
                                  id === "split-bottom-buttons"
                                ? "SplitButton"
                                : id === "segmented-buttons" ||
                                    id === "vertical-segmented-buttons"
                                  ? "SegmentedButton"
                                  : id === "basic-trees" || id === "json-tree"
                                    ? "Tree"
                                    : id === "field-groups"
                                      ? "FieldContainer"
                                      : id === "combo-box"
                                        ? "ComboBox"
                                        : id === "tag-field"
                                          ? "TagField"
                                          : id === "number-field"
                                            ? "NumberField"
                                            : id === "date-month-picker"
                                              ? "DatePicker"
                                              : id === "field-types"
                                                ? "TextField"
                                                : id === "checkbox"
                                                  ? "Checkbox"
                                                  : id === "radio"
                                                    ? "Radio"
                                                    : id === "text-area-field"
                                                      ? "TextAreaField"
                                                      : id === "color-field"
                                                        ? "ColorField"
                                                        : id === "text-field"
                                                          ? "TextField"
                                                          : id ===
                                                              "select-field"
                                                            ? "SelectField"
                                                            : id ===
                                                                "thumbnail-view"
                                                              ? "ThumbnailView"
                                                              : id.startsWith(
                                                                    "code-block",
                                                                  )
                                                                ? "CodeBlock"
                                                                : id.includes(
                                                                      "panel",
                                                                    )
                                                                  ? "Panel"
                                                                  : id.endsWith(
                                                                        "-tabs",
                                                                      )
                                                                    ? "Tabs"
                                                                    : "Button";
  assert.ok(code, `Missing highlighted code on ${id}`);
  assert.ok(
    code.textContent.includes(component) &&
      code.textContent.includes("from 'classijs'"),
    `Missing Astro import on ${id}`,
  );
  assert.ok(
    code.querySelector("span[style]"),
    `Missing syntax highlighting on ${id}`,
  );
}
const linkButtons = new JSDOM(
  await readFile("dist/docs/button-links/index.html", "utf8"),
).window.document;
assert.ok(linkButtons.querySelector("#button-links-preview .button-matrix"));
assert.equal(
  linkButtons.querySelectorAll("#button-links-preview .cj-button__badge")
    .length,
  0,
);
const countButton = new JSDOM(
  await readFile("dist/docs/button-count/index.html", "utf8"),
).window.document;
assert.equal(
  countButton.querySelectorAll("#button-count-preview .cj-button").length,
  1,
);
assert.equal(
  countButton
    .querySelector("#button-count-preview .cj-button__badge")
    ?.textContent.trim(),
  "1",
);
const category = new JSDOM(
  await readFile("dist/docs/form-fields/index.html", "utf8"),
).window.document;
assert.equal(
  category.querySelectorAll("[data-category-view] .cj-thumbnail-item").length,
  13,
);
assert.equal(
  category
    .querySelector('.cj-tree__row [aria-current="page"]')
    ?.textContent.trim(),
  "Form Fields",
);
const forms = new JSDOM(
  await readFile("dist/docs/forms-fieldsets/index.html", "utf8"),
).window.document;
assert.equal(
  forms.querySelectorAll("#forms-fieldsets-preview .cj-form").length,
  4,
);
assert.equal(
  forms.querySelector(".fieldset-options-target")?.dataset.cjCollapsible,
  "true",
);
assert.equal(
  forms.querySelector(".fieldset-options-target .cj-fieldset__legend-text")
    ?.textContent,
  "Contact",
);
assert.ok(
  forms.querySelector(
    ".cj-fieldset__checkbox.cj-checkbox > input[data-cj-fieldset-checkbox]",
  ),
);
const slider = new JSDOM(
  await readFile("dist/docs/slider-field/index.html", "utf8"),
).window.document;
assert.ok(
  slider.querySelector(
    "#slider-field-preview .advanced-form-panel > .cj-panel__body.cj-panel__body--padded > .cj-form",
  ),
);
const repeatable = new JSDOM(
  await readFile("dist/docs/repeatable-fields/index.html", "utf8"),
).window.document;
assert.ok(
  repeatable.querySelector(
    "#repeatable-fields-preview .repeatable-form-panel > .cj-panel__body.cj-panel__body--padded > .cj-form",
  ),
);
const numberField = new JSDOM(
  await readFile("dist/docs/number-field/index.html", "utf8"),
).window.document;
const numberOption = numberField.querySelector(
  '[data-live-options] [data-component="NumberField"][data-option="step"]',
);
assert.ok(numberOption?.closest(".cj-number-field"));
assert.ok(
  numberOption
    ?.closest(".cj-number-field")
    ?.querySelector(".cj-number-field__spinner"),
);
const validation = new JSDOM(
  await readFile("dist/docs/form-validation/index.html", "utf8"),
).window.document;
assert.equal(
  validation.querySelector("#form-validation-preview .cj-panel__title")
    ?.textContent,
  "Account Registration",
);
assert.ok(
  validation.querySelector(
    '#form-validation-preview input[type="checkbox"][name="acceptTerms"]',
  ),
);
assert.ok(
  validation.querySelector(
    "#form-validation-preview .cj-status-bar [data-cj-validation-summary][data-cj-validation-variant=status]",
  ),
);
const formExamples = new JSDOM(
  await readFile("dist/docs/form-examples/index.html", "utf8"),
).window.document;
assert.ok(
  formExamples.querySelector(
    "#form-examples-preview .form-example-panel > .cj-panel__body.cj-panel__body--padded > .cj-form",
  ),
);
console.log(
  "Documentation routes, Astro guide and component examples verified.",
);
