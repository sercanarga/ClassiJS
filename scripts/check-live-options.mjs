import assert from "node:assert/strict";
import { chromium } from "@playwright/test";
import { spawn } from "node:child_process";
import { allPages } from "../docs/src/data/navigation.js";

const baseURL = process.env.VISUAL_BASE_URL || "http://127.0.0.1:5173";
let server;
const running = await fetch(baseURL)
  .then((response) => response.ok)
  .catch(() => false);
if (!running && !process.env.VISUAL_BASE_URL)
  server = spawn(
    process.execPath,
    [
      "node_modules/astro/bin/astro.mjs",
      "dev",
      "--host",
      "127.0.0.1",
      "--port",
      "5173",
    ],
    { stdio: "ignore" },
  );
let browser;
try {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(baseURL)).ok) break;
    } catch {}
    if (i === 99) throw new Error(`Gallery unavailable: ${baseURL}`);
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  browser = await chromium.launch({
    headless: true,
    executablePath: process.env.VISUAL_CHROMIUM || undefined,
    args: ["--disable-gpu"],
  });
  const page = await browser.newPage({
    viewport: { width: 1280, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const open = async (route) => {
    await page.goto(`${baseURL}/docs/${route}/`, { waitUntil: "networkidle" });
    await page.locator("summary.cj-disclosure__button").first().click();
  };
  const option = (component, name) =>
    page.locator(`[data-component="${component}"][data-option="${name}"]`);
  const optionsTabs = page.getByRole("tablist", { name: "Component options" });
  const optionTab = (name) =>
    optionsTabs.getByRole("tab", { name, exact: true });
  const commit = async (field, value) => {
    await field.fill(value);
    await field.blur();
  };
  await page.goto(`${baseURL}/docs/overview/`, { waitUntil: "networkidle" });
  assert.equal(
    await page
      .locator(".gallery-header")
      .evaluate((element) => getComputedStyle(element).borderBottomWidth),
    "0px",
    "gallery header does not duplicate the panel border",
  );
  const tree = page.locator(".cj-tree");
  const gettingStartedGroup = tree.locator(
    '[data-cj-tree-id="getting-started"]',
  );
  const componentsGroup = tree.locator('[data-cj-tree-id="components"]');
  assert.equal(await gettingStartedGroup.getAttribute("data-cj-open"), "");
  assert.equal(await componentsGroup.getAttribute("data-cj-open"), "");
  assert.equal(
    await componentsGroup
      .locator(":scope > [data-cj-tree-group]")
      .evaluateAll((groups) =>
        groups.every((group) => !group.hasAttribute("data-cj-open")),
      ),
    true,
  );
  assert.equal(
    await tree.evaluate((element) => getComputedStyle(element).userSelect),
    "none",
    "tree content is not text-selectable",
  );
  assert.equal(
    await tree
      .locator(".cj-tree__group-label")
      .filter({ hasText: "Getting Started" })
      .evaluate((element) => getComputedStyle(element).userSelect),
    "none",
    "tree group labels inherit the non-selectable behavior",
  );
  assert.equal(
    await page
      .getByRole("searchbox", { name: "Search documentation" })
      .evaluate((element) => getComputedStyle(element).userSelect),
    "auto",
    "the tree search field remains selectable",
  );
  assert.equal(
    await tree
      .locator("a")
      .evaluateAll((links) =>
        links.every((link) => link.getAttribute("draggable") === "false"),
      ),
    true,
    "tree links are not draggable",
  );
  const preservedTreeScroll = await tree.evaluate((element) => {
    element.scrollTop = Math.min(
      320,
      element.scrollHeight - element.clientHeight,
    );
    element.closest("#navigation").dataset.persistenceProbe = "preserved";
    return element.scrollTop;
  });
  await tree
    .locator('a[href="/docs/basic-buttons/"]')
    .evaluate((link) => link.click());
  await page.waitForURL("**/docs/basic-buttons/");
  await page.locator("#basic-buttons-preview").waitFor();
  assert.equal(
    await page.locator("#navigation").getAttribute("data-persistence-probe"),
    "preserved",
    "the navigation tree DOM persists between documentation pages",
  );
  assert.equal(
    await tree.evaluate((element) => element.scrollTop),
    preservedTreeScroll,
    "the navigation tree keeps its scroll position",
  );
  assert.equal(
    await tree
      .locator('a[href="/docs/basic-buttons/"]')
      .getAttribute("aria-current"),
    "page",
    "the persistent tree synchronizes its current item",
  );
  await page.locator("summary.cj-disclosure__button").first().click();
  await option("Button", "disabled").check({ force: true });
  assert.equal(
    await page.locator("#basic-buttons-preview .cj-button:disabled").count(),
    18,
    "page controls initialize after client navigation",
  );
  await option("Button", "disabled").uncheck({ force: true });
  const preservedGroupScroll = await tree.evaluate((element) => {
    element.scrollTop = Math.min(
      240,
      element.scrollHeight - element.clientHeight,
    );
    return element.scrollTop;
  });
  await tree
    .locator('.cj-tree__group-link[href="/docs/buttons/"]')
    .dispatchEvent("click", { detail: 1 });
  await page.waitForURL("**/docs/buttons/");
  await page.locator(".gallery-category-view").waitFor();
  assert.equal(
    await tree.evaluate((element) => element.scrollTop),
    preservedGroupScroll,
    "delayed tree-row navigation keeps the tree scroll position",
  );
  assert.equal(
    await tree
      .locator('.cj-tree__group-link[href="/docs/buttons/"]')
      .getAttribute("aria-current"),
    "page",
    "group-row navigation updates the current item without a reload",
  );
  for (const item of allPages.filter((item) => item.kind !== "guide")) {
    await page.goto(`${baseURL}/docs/${item.id}/`, {
      waitUntil: "networkidle",
    });
    const missing = await page
      .locator("[data-live-options] tbody tr")
      .evaluateAll((rows) =>
        rows
          .filter((row) => !row.querySelector("[data-option]"))
          .map((row) => row.querySelector("th")?.textContent),
      );
    assert.deepEqual(missing, [], `${item.id}: options without editors`);
    const invalidNumberControls = await page
      .locator("[data-live-options] tbody tr")
      .evaluateAll((rows) =>
        rows
          .filter(
            (row) =>
              row.querySelector(".cj-options__type code")?.textContent ===
                "number" && !row.querySelector(".cj-number-field"),
          )
          .map((row) => row.querySelector("th")?.textContent),
      );
    assert.deepEqual(
      invalidNumberControls,
      [],
      `${item.id}: numeric options without NumberField`,
    );
  }
  await page.goto(`${baseURL}/docs/basic-trees/`, {
    waitUntil: "networkidle",
  });
  const treeViews = page.locator("#basic-trees-preview [data-cj-tree-view]");
  assert.equal(await treeViews.count(), 3);
  assert.deepEqual(
    await treeViews.evaluateAll((trees) =>
      trees.map((tree) =>
        ["lines", "no-lines", "arrows"].find((variant) =>
          tree.classList.contains(`cj-tree-view--${variant}`),
        ),
      ),
    ),
    ["lines", "no-lines", "arrows"],
  );
  const firstTree = treeViews.first();
  const fieldsRow = firstTree
    .locator(".cj-tree-view__row")
    .filter({ hasText: "fields" })
    .first();
  await fieldsRow.locator("[data-cj-tree-node-expander]").click();
  assert.equal(await fieldsRow.getAttribute("aria-expanded"), "true");
  await fieldsRow.dblclick();
  assert.equal(await fieldsRow.getAttribute("aria-expanded"), "false");
  await page.locator("summary.cj-disclosure__button").first().click();
  await option("Tree", "variant").selectOption("arrows");
  assert.equal(
    await firstTree.evaluate((tree) =>
      tree.classList.contains("cj-tree-view--arrows"),
    ),
    true,
  );
  await optionTab("TreeNode").click();
  await commit(option("TreeNode", "label"), "source");
  assert.equal(
    await firstTree.locator(".cj-tree-view__label").first().innerText(),
    "source",
  );
  await option("TreeNode", "checked").selectOption("true");
  assert.equal(
    await firstTree.locator("[data-cj-tree-check]").first().isChecked(),
    true,
  );
  await option("TreeNode", "leaf").check();
  assert.equal(
    await firstTree
      .locator("[data-cj-tree-item]")
      .first()
      .getAttribute("aria-expanded"),
    null,
  );
  for (const [route, component, count] of [
    ["basic-buttons", "Button", 18],
    ["toggle-buttons", "Button", 18],
    ["button-states", "Button", 3],
    ["menu-buttons", "MenuButton", 18],
    ["menu-bottom-buttons", "MenuButton", 18],
    ["split-buttons", "SplitButton", 36],
    ["split-bottom-buttons", "SplitButton", 36],
    ["left-text-buttons", "Button", 18],
    ["right-text-buttons", "Button", 18],
  ]) {
    await open(route);
    const preview = page.locator(`#${route}-preview`);
    const buttons = preview.locator("button.cj-button");
    const disabled = preview.locator("button.cj-button:disabled");
    assert.equal(await preview.getByRole("checkbox").count(), 0, route);
    assert.equal(await buttons.count(), count, route);
    assert.equal(await disabled.count(), 0, route);
    await option(component, "disabled").check({ force: true });
    assert.equal(await disabled.count(), count, route);
    await option(component, "disabled").uncheck({ force: true });
    assert.equal(await disabled.count(), 0, route);
  }
  await page.goto(`${baseURL}/docs/toggle-buttons/`, {
    waitUntil: "networkidle",
  });
  const toggleButton = page
    .locator("#toggle-buttons-preview .cj-button")
    .first();
  assert.equal(await toggleButton.getAttribute("aria-pressed"), "false");
  await toggleButton.click();
  assert.equal(await toggleButton.getAttribute("aria-pressed"), "true");

  await page.goto(`${baseURL}/docs/segmented-buttons/`, {
    waitUntil: "networkidle",
  });
  const exclusive = page
    .locator("#segmented-buttons-preview [data-cj-segmented]")
    .first()
    .locator(":scope > .cj-button");
  await exclusive.nth(2).click();
  assert.deepEqual(
    await exclusive.evaluateAll((buttons) =>
      buttons.map((button) => button.getAttribute("aria-pressed")),
    ),
    ["false", "false", "true"],
  );
  const segmentedMenu = page
    .locator("#segmented-buttons-preview [data-menu-trigger]")
    .first();
  await segmentedMenu.click();
  const segmentedPopup = page.locator(
    "#segmented-buttons-preview [data-menu-content]:not([hidden])",
  );
  assert.equal(await segmentedPopup.isVisible(), true);
  const segmentedGroup = page
    .locator("#segmented-buttons-preview [data-cj-segmented]")
    .nth(3);
  assert.equal(
    await segmentedGroup.evaluate(
      (element) => getComputedStyle(element).overflowX,
    ),
    "visible",
  );
  await open("radio");
  const radio = page.locator("#radio-preview input[type=radio]");
  assert.equal(await radio.nth(1).isChecked(), true);
  await option("Radio", "checked").check();
  assert.equal(await radio.first().isChecked(), true);
  assert.equal(await radio.nth(1).isChecked(), false);
  await option("Radio", "disabled").check();
  assert.equal(await radio.first().isDisabled(), true);
  await option("Radio", "disabled").uncheck();
  await page.locator("summary.cj-disclosure__button").first().click();
  await radio.first().focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await radio.nth(1).isChecked(), true);
  await page.locator("summary.cj-disclosure__button").first().click();
  assert.equal(await option("Radio", "checked").isChecked(), false);

  await open("checkbox");
  await page.locator("summary.cj-disclosure__button").first().click();
  const checkbox = page.locator("#checkbox-preview input");
  await checkbox.first().focus();
  await page.keyboard.press("Space");
  assert.equal(await checkbox.first().isChecked(), true);
  assert.equal(await checkbox.nth(1).isChecked(), true);
  assert.equal(await checkbox.nth(2).isDisabled(), true);
  assert.equal(await checkbox.nth(3).isChecked(), true);
  await page.emulateMedia({ forcedColors: "active" });
  assert.equal(
    await checkbox
      .first()
      .evaluate((input) => getComputedStyle(input).appearance),
    "auto",
  );
  await page.emulateMedia({ forcedColors: "none" });
  await open("forms-fieldsets");
  assert.deepEqual(await optionsTabs.getByRole("tab").allTextContents(), [
    "Form",
    "Fieldset",
  ]);
  await page.locator("summary.cj-disclosure__button").first().click();
  const formTarget = page.locator(
    "#forms-fieldsets-preview .fieldset-reference-form",
  );
  const fieldsetTarget = formTarget.locator(".fieldset-options-target");
  const fieldsets = page.locator("#forms-fieldsets-preview .cj-fieldset");
  const checkboxFieldset = fieldsets.nth(2);
  const checkboxFieldsetBody = checkboxFieldset.locator(
    ":scope > .cj-fieldset__body",
  );
  assert.equal(await fieldsets.count(), 4);
  assert.deepEqual(
    await fieldsets.locator(":scope > .cj-fieldset__legend").allTextContents(),
    ["Contact", "Address", "Additional details", "Unavailable"],
  );
  await checkboxFieldset.locator(".cj-fieldset__legend-text").click();
  assert.equal(await checkboxFieldsetBody.isVisible(), true);
  await checkboxFieldset.locator(".cj-fieldset__legend-text").click();
  assert.equal(await checkboxFieldsetBody.isHidden(), true);
  await page.locator("summary.cj-disclosure__button").first().click();
  await commit(option("Form", "labelWidth"), "90");
  assert.equal(
    await formTarget.evaluate((element) =>
      element.style.getPropertyValue("--cj-form-label-width"),
    ),
    "90px",
  );
  await optionTab("Fieldset").click();
  await commit(option("Fieldset", "legend"), "Customer");
  assert.equal(
    await fieldsetTarget.locator(".cj-fieldset__legend-text").innerText(),
    "Customer",
  );
  await option("Fieldset", "collapsed").check();
  assert.equal(
    await fieldsetTarget.locator(":scope > .cj-fieldset__body").isHidden(),
    true,
  );
  assert.equal(
    await fieldsetTarget.evaluate(
      (element) => element.getBoundingClientRect().height,
    ),
    17,
  );
  assert.equal(
    await fieldsetTarget.evaluate(
      (element) => getComputedStyle(element).borderBottomWidth,
    ),
    "0px",
  );
  await option("Fieldset", "collapsed").uncheck();
  await option("Fieldset", "checkboxToggle").check();
  assert.equal(
    await fieldsetTarget.locator("[data-cj-fieldset-checkbox]").count(),
    1,
  );
  await option("Fieldset", "checkboxToggle").uncheck();
  assert.equal(
    await fieldsetTarget.locator("[data-cj-fieldset-toggle]").count(),
    1,
  );
  await option("Fieldset", "disabled").check();
  assert.equal(
    await fieldsetTarget.evaluate((element) => element.disabled),
    true,
  );

  await open("number-field");
  const numberTarget = page.locator(
    "#number-field-preview .number-options-target",
  );
  const numberInput = numberTarget.locator('input[type="number"]');
  assert.equal(
    await option("NumberField", "step").evaluate(
      (input) =>
        input
          .closest(".cj-number-field")
          ?.querySelector(".cj-number-field__spinner") != null,
    ),
    true,
  );
  const numberPanelHeight = (
    await page
      .locator("#number-field-preview .number-fields-panel")
      .boundingBox()
  ).height;
  await option("NumberField", "step").fill("0.5");
  assert.equal(await numberInput.getAttribute("step"), "0.5");
  await option("NumberField", "hideSpinner").check();
  assert.equal(
    await numberTarget.locator(".cj-number-field__spinner").isHidden(),
    true,
  );
  await option("NumberField", "hideSpinner").uncheck();
  await option("NumberField", "disabled").check();
  assert.equal(await numberInput.isDisabled(), true);
  await option("NumberField", "disabled").uncheck();
  assert.equal(
    (
      await page
        .locator("#number-field-preview .number-fields-panel")
        .boundingBox()
    ).height,
    numberPanelHeight,
  );
  await page.locator("summary.cj-disclosure__button").first().click();
  await numberTarget.locator('[data-number-step="up"]').click();
  assert.equal(await numberInput.inputValue(), "1.5");

  await open("field-types");
  assert.deepEqual(await optionsTabs.getByRole("tab").allTextContents(), [
    "TextField",
    "FileField",
    "DisplayField",
    "NumberField",
    "DateField",
    "TimeField",
  ]);
  await optionTab("FileField").click();
  await option("FileField", "buttonLabel").fill("Select...");
  assert.equal(
    await page
      .locator("#field-types-preview .cj-file-field__button")
      .innerText(),
    "Select...",
  );
  await optionTab("DateField").click();
  await commit(option("DateField", "value"), "2026-12-02");
  assert.equal(
    await page
      .locator("#field-types-preview .cj-date-field__input")
      .inputValue(),
    "2026-12-02",
  );
  await optionTab("TimeField").click();
  await commit(option("TimeField", "value"), "09:30");
  assert.equal(
    await page
      .locator("#field-types-preview .cj-time-field__input")
      .inputValue(),
    "09:30",
  );
  await page.locator("summary.cj-disclosure__button").first().click();
  const dateFieldInput = page.locator(
    "#field-types-preview .field-types-date-target [data-temporal-input]",
  );
  assert.equal(await dateFieldInput.getAttribute("type"), "text");
  await dateFieldInput.click();
  const dateFieldPopup = page.locator(
    "[data-date-picker].cj-date-field__popup",
  );
  assert.deepEqual(
    await dateFieldPopup.evaluate((picker) => [
      picker.offsetWidth,
      picker.offsetHeight,
    ]),
    [177, 199],
  );
  await dateFieldPopup.locator('[data-date="2026-12-03"]').click();
  assert.equal(
    await page
      .locator("#field-types-preview .cj-date-field__input")
      .inputValue(),
    "2026-12-03",
  );
  assert.equal(await dateFieldPopup.isHidden(), true);
  const timeFieldTrigger = page.locator(
    "#field-types-preview .field-types-time-target [data-temporal-trigger]",
  );
  await timeFieldTrigger.click();
  const timeFieldPopup = page.locator(
    "#field-types-preview .field-types-time-target [data-time-picker]",
  );
  assert.deepEqual(
    await timeFieldPopup.evaluate((picker) => [
      picker.offsetWidth,
      picker.offsetHeight,
    ]),
    [275, 300],
  );
  assert.equal(
    await timeFieldPopup.locator("[data-time]").first().innerText(),
    "1:30 AM",
  );
  await timeFieldPopup.locator('[data-time="10:00"]').click();
  assert.equal(
    await page
      .locator("#field-types-preview .cj-time-field__input")
      .inputValue(),
    "10:00",
  );
  assert.equal(await timeFieldPopup.isHidden(), true);
  await page.setViewportSize({ width: 390, height: 480 });
  const timeFieldRoot = page.locator(
    "#field-types-preview .field-types-time-target",
  );
  await timeFieldRoot.evaluate((field) => {
    Object.assign(field.style, {
      position: "fixed",
      left: "4px",
      bottom: "4px",
      width: "360px",
      zIndex: "1001",
    });
  });
  await timeFieldTrigger.click();
  const narrowTimeBounds = await timeFieldPopup.boundingBox();
  const narrowTimeTriggerBounds = await timeFieldTrigger.boundingBox();
  assert.ok(
    narrowTimeBounds.x >= 0 &&
      narrowTimeBounds.x + narrowTimeBounds.width <= 390,
  );
  assert.ok(
    narrowTimeBounds.y + narrowTimeBounds.height <=
      narrowTimeTriggerBounds.y + 1,
  );
  await timeFieldTrigger.click();
  await timeFieldRoot.evaluate((field) => field.removeAttribute("style"));
  await page.setViewportSize({ width: 1280, height: 900 });

  await open("date-month-picker");
  assert.deepEqual(await optionsTabs.getByRole("tab").allTextContents(), [
    "DatePicker",
    "MonthPicker",
  ]);
  const datePicker = page.locator(
    "#date-month-picker-preview .date-picker-target [data-date-picker]",
  );
  assert.deepEqual(
    await page.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      return [
        "--cj-z-component-mask",
        "--cj-z-popup",
        "--cj-z-disclosure",
        "--cj-z-portal",
      ].map((name) => Number(style.getPropertyValue(name)));
    }),
    [10, 1000, 20000, 30000],
    "component masks, local popups, disclosure panels and portaled popups use separate layers",
  );
  await option("DatePicker", "disabled").check();
  const pickerOptionsContent = page.locator(
    ".cj-disclosure__content:has([data-live-options])",
  );
  const [pickerOptionsBounds, disabledPickerBounds] = await Promise.all([
    pickerOptionsContent.boundingBox(),
    datePicker.boundingBox(),
  ]);
  assert.equal(
    await page.evaluate(
      ({ x, y }) =>
        Boolean(
          document.elementFromPoint(x, y)?.closest(".cj-disclosure__content"),
        ),
      {
        x: Math.max(pickerOptionsBounds.x, disabledPickerBounds.x) + 5,
        y: Math.max(pickerOptionsBounds.y, disabledPickerBounds.y) + 5,
      },
    ),
    true,
    "Options stays above the disabled picker mask",
  );
  await page.getByText("Styles", { exact: true }).click();
  const pickerStylesContent = page.locator(
    ".cj-disclosure__content:has([data-style-editor])",
  );
  const pickerStylesBounds = await pickerStylesContent.boundingBox();
  assert.equal(
    await page.evaluate(
      ({ x, y }) =>
        Boolean(
          document.elementFromPoint(x, y)?.closest(".cj-disclosure__content"),
        ),
      {
        x: Math.max(pickerStylesBounds.x, disabledPickerBounds.x) + 5,
        y: Math.max(pickerStylesBounds.y, disabledPickerBounds.y) + 5,
      },
    ),
    true,
    "Styles stays above the disabled picker mask",
  );
  await page.locator("summary.cj-disclosure__button").first().click();
  await option("DatePicker", "disabled").uncheck();
  await commit(option("DatePicker", "value"), "2027-01-14");
  assert.equal(
    await datePicker.locator(":scope > [data-picker-input]").inputValue(),
    "2027-01-14",
  );
  assert.equal(
    await datePicker
      .locator('[data-date="2027-01-14"]')
      .getAttribute("tabindex"),
    "0",
  );
  await option("DatePicker", "showToday").uncheck();
  assert.equal(
    await datePicker.locator(":scope > .cj-date-picker__footer").isHidden(),
    true,
  );
  await option("DatePicker", "showToday").check();
  await optionTab("MonthPicker").click();
  const monthPicker = page.locator(
    "#date-month-picker-preview .month-picker-target [data-month-picker]",
  );
  await commit(option("MonthPicker", "value"), "2030-09");
  assert.equal(
    await monthPicker.locator(":scope > [data-picker-input]").inputValue(),
    "2030-09",
  );
  assert.equal(
    await monthPicker.locator('[data-month="8"]').getAttribute("aria-selected"),
    "true",
  );
  await option("MonthPicker", "disabled").check();
  assert.equal(await monthPicker.getAttribute("aria-disabled"), "true");
  assert.equal(
    await monthPicker.locator('button:not([tabindex="-1"])').count(),
    0,
  );
  await option("MonthPicker", "disabled").uncheck();

  await open("thumbnail-view");
  assert.deepEqual(await optionsTabs.getByRole("tab").allTextContents(), [
    "ThumbnailView",
    "ThumbnailItem",
  ]);
  const thumbnailView = page.locator(
    "#thumbnail-view-preview .cj-thumbnail-view",
  );
  const thumbnailItem = thumbnailView.locator(".cj-thumbnail-item").first();
  await commit(option("ThumbnailView", "label"), "Field destinations");
  assert.equal(
    await thumbnailView.getAttribute("aria-label"),
    "Field destinations",
  );
  await optionTab("ThumbnailItem").click();
  await commit(option("ThumbnailItem", "label"), "Text Input");
  assert.equal(
    await thumbnailItem.locator(".cj-thumbnail-item__label").innerText(),
    "Text Input",
  );
  await commit(option("ThumbnailItem", "href"), "#text-input");
  assert.equal(await thumbnailItem.getAttribute("href"), "#text-input");
  await option("ThumbnailItem", "current").check();
  assert.equal(await thumbnailItem.getAttribute("aria-current"), "page");
  await page.getByRole("combobox", { name: "ThumbnailItem icon" }).click();
  await page.getByRole("option", { name: "Calendar", exact: true }).click();
  assert.match(
    (await thumbnailItem.locator("svg path").getAttribute("d")) ?? "",
    /^M/,
  );
  await page.locator("summary.cj-disclosure__button").first().click();

  await page.goto(`${baseURL}/docs/form-fields/`, { waitUntil: "networkidle" });
  const formFieldsRow = page
    .locator("[data-cj-tree-row]")
    .filter({ hasText: "Form Fields" })
    .first();
  assert.equal(await formFieldsRow.getAttribute("data-cj-selected"), "");
  const formFieldsGroup = formFieldsRow.locator("..");
  const formFieldsExpander = formFieldsRow.locator("[data-cj-tree-expander]");
  assert.equal(await formFieldsGroup.getAttribute("data-cj-open"), null);
  await formFieldsExpander.click();
  assert.equal(await formFieldsGroup.getAttribute("data-cj-open"), "");
  await formFieldsExpander.click();
  assert.equal(await formFieldsGroup.getAttribute("data-cj-open"), null);
  await formFieldsExpander.click();
  assert.equal(await formFieldsGroup.getAttribute("data-cj-open"), "");
  await formFieldsRow.dblclick();
  assert.equal(await formFieldsGroup.getAttribute("data-cj-open"), null);
  await formFieldsExpander.click();
  await page
    .locator("[data-cj-tree-row]")
    .filter({ hasText: "Buttons" })
    .first()
    .locator(".cj-tree__group-link")
    .click();
  await page.waitForURL(`${baseURL}/docs/buttons/`);
  assert.equal(
    await page.locator(".gallery-main .cj-panel__title").innerText(),
    "Buttons",
  );

  await open("color-field");
  assert.deepEqual(await optionsTabs.getByRole("tab").allTextContents(), [
    "ColorField",
    "ColorPicker",
    "ColorSelector",
  ]);
  const colorField = page.locator("#color-field-preview [data-color-field]");
  const colorInput = colorField.locator("[data-color-field-input]");
  const colorTrigger = colorField.locator("[data-color-field-trigger]");
  const colorPicker = page.locator('[aria-label="Accent color palette"]');
  await commit(option("ColorField", "value"), "#993300");
  assert.equal(await colorInput.inputValue(), "#993300");
  await page.locator("summary.cj-disclosure__button").first().click();
  await colorTrigger.click();
  assert.equal(await colorPicker.isVisible(), true);
  assert.equal(await colorTrigger.getAttribute("aria-expanded"), "true");
  assert.deepEqual(
    await colorPicker.evaluate((picker) => {
      const bounds = picker.getBoundingClientRect();
      return [bounds.width, bounds.height];
    }),
    [144, 90],
  );
  await colorPicker.locator('[data-color="3366FF"]').click();
  assert.equal(await colorInput.inputValue(), "#3366FF");
  assert.equal(await colorPicker.isHidden(), true);
  await page.locator("summary.cj-disclosure__button").first().click();
  assert.equal(await option("ColorField", "value").inputValue(), "#3366FF");
  await optionTab("ColorPicker").click();
  assert.equal(await colorPicker.locator("[data-color]").count(), 40);
  await commit(option("ColorPicker", "value"), "#993300");
  assert.equal(await colorInput.inputValue(), "#993300");
  assert.equal(
    await colorPicker
      .locator('[data-color="993300"]')
      .getAttribute("aria-selected"),
    "true",
  );
  assert.equal(
    await colorPicker.locator("[data-color-input]").inputValue(),
    "#993300",
  );
  await commit(option("ColorPicker", "columns"), "5");
  await page.locator("summary.cj-disclosure__button").first().click();
  await colorTrigger.click();
  assert.deepEqual(
    await colorPicker.evaluate((picker) => {
      const bounds = picker.getBoundingClientRect();
      return [bounds.width, bounds.height];
    }),
    [90, 144],
  );
  await colorTrigger.click();
  await page.locator("summary.cj-disclosure__button").first().click();
  await optionTab("ColorPicker").click();
  await option("ColorPicker", "disabled").check();
  assert.equal(await colorPicker.getAttribute("aria-disabled"), "true");
  assert.equal(
    await colorPicker.locator('button:not([tabindex="-1"])').count(),
    0,
  );
  await option("ColorPicker", "disabled").uncheck();
  await page.locator("summary.cj-disclosure__button").first().click();
  await colorTrigger.click();
  await colorPicker.locator('[data-color="3366FF"]').click();
  await page.locator("summary.cj-disclosure__button").first().click();
  assert.equal(await option("ColorField", "value").inputValue(), "#3366FF");
  await optionTab("ColorPicker").click();
  assert.equal(await option("ColorPicker", "value").inputValue(), "#3366FF");
  await page.locator("summary.cj-disclosure__button").first().click();
  await colorTrigger.click();
  const colorPopup = page.locator('[aria-label="Accent color color picker"]');
  await colorPopup.locator("[data-color-field-details]").click();
  const detailedHex = colorPopup.locator('[data-color-channel="hex"]');
  await detailedHex.fill("#FF0000");
  assert.equal(await colorInput.inputValue(), "#3366FF");
  await colorPopup.locator("[data-color-field-cancel]").click();
  assert.equal(await colorInput.inputValue(), "#3366FF");
  await colorTrigger.click();
  await colorPopup.locator("[data-color-field-details]").click();
  await detailedHex.fill("#FF0000");
  await colorPopup.locator('[data-color-channel="a"]').fill("50");
  await colorPopup.locator("[data-color-field-apply]").click();
  assert.equal(await colorInput.inputValue(), "#FF000080");
  await page.locator("summary.cj-disclosure__button").first().click();
  assert.equal(await option("ColorField", "value").inputValue(), "#FF000080");
  await optionTab("ColorSelector").click();
  assert.equal(
    await option("ColorSelector", "value").inputValue(),
    "#FF000080",
  );

  await open("basic-buttons");
  const buttonOptions = page.locator("[data-live-options]");
  assert.ok(
    await buttonOptions.evaluate((editor) => {
      const table = editor.querySelector("table");
      return (
        getComputedStyle(editor).scrollbarGutter === "auto" &&
        Math.abs(
          editor.getBoundingClientRect().right -
            table.getBoundingClientRect().right,
        ) <= 1
      );
    }),
    "the single-section Options table fills the panel when scrolling is unnecessary",
  );
  await commit(option("Button", "href"), "/example");
  assert.equal(
    await page.locator("#basic-buttons-preview a.cj-button").count(),
    18,
  );
  await option("Button", "class").fill("custom-button");
  assert.equal(
    await page.locator("#basic-buttons-preview a.custom-button").count(),
    18,
  );
  await page.getByRole("combobox", { name: "Button type" }).click();
  await page.getByRole("option", { name: "Reset", exact: true }).click();
  await commit(option("Button", "href"), "");
  assert.equal(
    await page.locator("#basic-buttons-preview button.custom-button").count(),
    18,
  );
  assert.equal(
    await page
      .locator("#basic-buttons-preview button.custom-button")
      .first()
      .getAttribute("type"),
    "reset",
  );
  await open("button-count");
  assert.deepEqual(await optionsTabs.getByRole("tab").allTextContents(), [
    "Button",
    "ButtonBadge",
    "Icon",
  ]);
  await optionTab("Button").press("ArrowRight");
  assert.equal(
    await optionTab("ButtonBadge").getAttribute("aria-selected"),
    "true",
  );
  await option("ButtonBadge", "hidden").check();
  assert.equal(
    await page.locator("#button-count-preview .cj-button__badge").isHidden(),
    true,
  );
  await optionTab("Icon").click();
  await option("Icon", "size").fill("31");
  assert.equal(
    await page
      .locator("#button-count-preview .cj-icon")
      .evaluate((svg) => getComputedStyle(svg).inlineSize),
    "31px",
  );
  await option("Icon", "label").fill("Example icon");
  assert.equal(
    await page
      .locator("#button-count-preview .cj-icon")
      .getAttribute("aria-label"),
    "Example icon",
  );
  await commit(
    option("Icon", "icon"),
    JSON.stringify({ icon: [20, 20, [], "e000", "M0 0h20v20H0z"] }),
  );
  assert.equal(
    await page
      .locator("#button-count-preview .cj-icon")
      .getAttribute("viewBox"),
    "0 0 20 20",
  );
  await optionTab("ButtonBadge").click();
  assert.equal(await option("ButtonBadge", "hidden").isChecked(), true);
  await open("menu-buttons");
  await page.locator("summary.cj-disclosure__button").first().click();
  const firstMenu = page.locator("#menu-buttons-preview cj-menu-popup").first();
  await firstMenu.locator("[data-menu-trigger]").click();
  const firstMenuBounds = await firstMenu
    .locator("[data-menu-content]")
    .boundingBox();
  const mainBounds = await page.locator(".gallery-content").boundingBox();
  assert.ok(
    firstMenuBounds.x >= mainBounds.x,
    "menu stays inside the content area",
  );
  assert.ok(
    firstMenuBounds.x + firstMenuBounds.width <=
      mainBounds.x + mainBounds.width,
    "menu stays inside the content area on the right",
  );
  const menuTrigger = firstMenu.locator("[data-menu-trigger]");
  await menuTrigger.click();
  await menuTrigger.focus();
  await page.keyboard.press("ArrowDown");
  assert.equal(await page.locator(":focus").textContent(), "Menu Item 1");
  await page.keyboard.press("End");
  assert.equal(await page.locator(":focus").textContent(), "Menu Item 3");
  await page.keyboard.press("ArrowDown");
  assert.equal(await page.locator(":focus").textContent(), "Menu Item 1");
  await page.keyboard.press("Escape");
  assert.equal(await menuTrigger.getAttribute("aria-expanded"), "false");
  assert.equal(
    await menuTrigger.evaluate((element) => element === document.activeElement),
    true,
  );
  await page.locator("summary.cj-disclosure__button").first().click();
  await optionTab("MenuItem").click();
  await commit(option("MenuItem", "href"), "/open");
  assert.equal(
    await page
      .locator("#menu-buttons-preview a[data-menu-item]")
      .first()
      .getAttribute("href"),
    "/open",
  );
  await option("MenuItem", "disabled").check();
  assert.equal(
    await page
      .locator("#menu-buttons-preview a[data-menu-item]")
      .first()
      .getAttribute("aria-disabled"),
    "true",
  );
  await open("split-buttons");
  await page.locator("summary.cj-disclosure__button").first().click();
  const split = page.locator("#split-buttons-preview .cj-split-button").first();
  const splitTrigger = split.locator("[data-menu-trigger]");
  const splitMenu = split.locator("[data-menu-content]");
  await split.evaluate((element) => {
    element.style.position = "fixed";
    element.style.left = "550px";
    element.style.top = "100px";
    element.style.zIndex = "1001";
  });
  await splitTrigger.click();
  let triggerBounds = await splitTrigger.boundingBox();
  let menuBounds = await splitMenu.boundingBox();
  assert.ok(
    Math.abs(
      menuBounds.x + menuBounds.width - (triggerBounds.x + triggerBounds.width),
    ) <= 2,
    "without an aligned left neighbor, the menu keeps its right edge aligned",
  );
  await splitTrigger.click();
  await split.evaluate((element) => element.removeAttribute("style"));
  const secondSplit = page
    .locator("#split-buttons-preview .cj-split-button")
    .nth(1);
  const secondTrigger = secondSplit.locator("[data-menu-trigger]");
  const secondMenu = secondSplit.locator("[data-menu-content]");
  await secondTrigger.click();
  triggerBounds = await secondTrigger.boundingBox();
  menuBounds = await secondMenu.boundingBox();
  assert.ok(
    Math.abs(menuBounds.x - triggerBounds.x) <= 2,
    "a left neighbor makes the menu open toward the right",
  );
  await secondTrigger.click();
  await split.evaluate((element) => {
    element.style.position = "fixed";
    element.style.right = "4px";
    element.style.top = "100px";
    element.style.zIndex = "1001";
  });
  await splitTrigger.click();
  menuBounds = await splitMenu.boundingBox();
  assert.ok(
    menuBounds.x >= 8 && menuBounds.x + menuBounds.width <= 1272,
    "menu stays within the viewport near the right edge",
  );
  await splitTrigger.click();
  await split.evaluate((element) => element.removeAttribute("style"));
  await page.locator("summary.cj-disclosure__button").first().click();
  await option("SplitButton", "menuLabel").fill("Extra actions");
  assert.equal(
    await page
      .locator("#split-buttons-preview [data-menu-trigger]")
      .first()
      .getAttribute("aria-label"),
    "Extra actions",
  );
  await page.goto(`${baseURL}/docs/split-bottom-buttons/`, {
    waitUntil: "networkidle",
  });
  const bottomMatrix = page.locator(
    "#split-bottom-buttons-preview .button-matrix-scroll",
  );
  const bottomSplit = page
    .locator("#split-bottom-buttons-preview .cj-split-button")
    .nth(15);
  const bottomTrigger = bottomSplit.locator("[data-menu-trigger]");
  const bottomMenu = bottomSplit.locator("[data-menu-content]");
  const matrixScrollBefore = await bottomMatrix.evaluate((element) => [
    element.scrollWidth,
    element.scrollHeight,
  ]);
  await bottomTrigger.hover();
  assert.match(
    await bottomSplit.evaluate(
      (element) => getComputedStyle(element, "::before").backgroundImage,
    ),
    /rgb\(228, 243, 255\)/,
    "the bottom split trigger uses the blue hover surface",
  );
  await bottomTrigger.click();
  assert.equal(await bottomMenu.isVisible(), true);
  assert.equal(
    await bottomMenu.evaluate((element) => getComputedStyle(element).position),
    "fixed",
  );
  assert.deepEqual(
    await bottomMatrix.evaluate((element) => [
      element.scrollWidth,
      element.scrollHeight,
    ]),
    matrixScrollBefore,
    "the open bottom-row menu does not enlarge the matrix scroll area",
  );
  const bottomMenuBounds = await bottomMenu.boundingBox();
  assert.ok(
    bottomMenuBounds.y >= 0 &&
      bottomMenuBounds.y + bottomMenuBounds.height <= 900,
    "the bottom-row menu stays visible inside the viewport",
  );
  await open("basic-tabs");
  const optionsContent = page.locator(".cj-disclosure__content").first();
  assert.equal(await optionsContent.locator("p, h3").count(), 0);
  assert.equal(
    await optionsContent
      .getByRole("table", { name: "Tabs options" })
      .isVisible(),
    true,
  );
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(resolve)),
  );
  const optionsLayout = () =>
    Promise.all([optionsContent.boundingBox(), optionsTabs.boundingBox()]);
  const optionsPane = optionsContent.getByRole("tabpanel");
  const optionsTabList = optionsContent.getByRole("tablist", {
    name: "Component options",
  });
  assert.equal(
    await optionsTabList.evaluate((list) => getComputedStyle(list).paddingLeft),
    await page
      .locator("#basic-tabs-preview .cj-tabs__list")
      .first()
      .evaluate((list) => getComputedStyle(list).paddingLeft),
    "Options uses the shared Tabs component spacing",
  );
  assert.ok(
    await optionsPane.evaluate((panel) => {
      const table = panel.querySelector("table");
      return (
        panel.scrollHeight === panel.clientHeight &&
        Math.abs(
          panel.getBoundingClientRect().right -
            table.getBoundingClientRect().right,
        ) < 1
      );
    }),
    "a tab without vertical overflow fills the Options panel",
  );
  const optionsBefore = await optionsLayout();
  assert.ok(
    optionsBefore[0].height >= 600 && optionsBefore[0].height <= 640,
    "options panel uses the expanded desktop height",
  );
  assert.equal(
    await optionsContent.evaluate(
      (content) => getComputedStyle(content).borderTopWidth,
    ),
    "0px",
    "options panel has no outer border",
  );
  assert.deepEqual(
    await optionsContent.evaluate((content) => {
      const style = getComputedStyle(content);
      return [style.backgroundColor, style.boxShadow];
    }),
    ["rgba(0, 0, 0, 0)", "none"],
    "options panel has no outer surface",
  );
  assert.deepEqual(
    await optionsContent
      .locator(":scope .cj-tabs__panels")
      .evaluate((content) => {
        const style = getComputedStyle(content);
        return [
          style.backgroundColor,
          style.borderRightWidth,
          style.borderTopWidth,
          style.boxShadow,
        ];
      }),
    ["rgb(255, 255, 255)", "1px", "0px", "rgba(0, 0, 0, 0.16) 0px 2px 5px 0px"],
    "options content keeps a readable surface",
  );
  const positionField = page.getByRole("combobox", { name: "Tabs position" });
  await positionField.click();
  assert.deepEqual(
    await optionsLayout(),
    optionsBefore,
    "opening a select keeps the panel and tab bar in place",
  );
  await page.getByRole("option", { name: "Bottom", exact: true }).click();
  assert.deepEqual(await optionsLayout(), optionsBefore);
  await positionField.click();
  await positionField.press("Home");
  await positionField.press("Enter");
  assert.deepEqual(await optionsLayout(), optionsBefore);
  await positionField.click();
  await positionField.press("Escape");
  assert.equal(await optionsContent.isVisible(), true);
  assert.equal(await page.getByRole("listbox").count(), 0);
  await positionField.press("Escape");
  assert.equal(await optionsContent.isHidden(), true);
  const optionsTrigger = page.locator("summary.cj-disclosure__button").first();
  assert.equal(
    await optionsTrigger.evaluate(
      (element) => element === document.activeElement,
    ),
    true,
  );
  await optionsTrigger.click();
  await page.evaluate(() => {
    document.dispatchEvent(new Event("astro:page-load"));
    document.dispatchEvent(new Event("astro:before-swap"));
    document.querySelector("#demo-tab-1").click();
  });
  assert.equal(
    await page.locator("#demo-tab-0").getAttribute("aria-selected"),
    "true",
  );
  await page.evaluate(() => {
    document.dispatchEvent(new Event("astro:page-load"));
    document.querySelector("#demo-tab-1").click();
  });
  assert.equal(
    await page.locator("#demo-tab-1").getAttribute("aria-selected"),
    "true",
  );
  await page.evaluate(() => document.querySelector("#demo-tab-0").click());
  await option("Tabs", "addable").check();
  assert.equal(
    await page.locator("#basic-tabs-preview .cj-tabs__footer").isVisible(),
    true,
  );
  await option("Tabs", "addable").uncheck();
  assert.equal(
    await page.locator("#basic-tabs-preview .cj-tabs__footer").isHidden(),
    true,
  );
  await commit(option("Tabs", "id"), "sample-tabs");
  assert.equal(await page.locator("#sample-tabs").count(), 1);
  await optionTab("Tab").click();
  await optionsTrigger.click();
  await optionsTrigger.click();
  await page.evaluate(
    () => new Promise((resolve) => requestAnimationFrame(resolve)),
  );
  assert.deepEqual(await optionsLayout(), optionsBefore);
  await commit(option("Tab", "id"), "sample-tab");
  assert.equal(
    await page.locator("#sample-tab-panel").getAttribute("aria-labelledby"),
    "sample-tab",
  );
  await optionTab("TabPanel").click();
  assert.deepEqual(await optionsLayout(), optionsBefore);
  await commit(option("TabPanel", "for"), "demo-tab-1");
  assert.equal(
    await page.locator("#sample-tab-panel").getAttribute("aria-labelledby"),
    "demo-tab-1",
  );
  assert.equal(
    await page.locator("#demo-tab-1").getAttribute("aria-controls"),
    "sample-tab-panel",
  );
  await commit(option("TabPanel", "for"), "sample-tab");
  await commit(option("TabPanel", "for"), "linked-tab");
  assert.equal(
    await page.locator("#linked-tab-panel").getAttribute("aria-labelledby"),
    "linked-tab",
  );
  await optionTab("Tab").click();
  await commit(option("Tab", "id"), "sample-tab");
  await optionTab("Tabs").click();
  await option("Tabs", "reorderable").check();
  assert.equal(
    await page.locator("#sample-tabs [data-cj-reorderable]").count(),
    1,
  );
  await optionTab("Tab").click();
  await option("Tab", "icon").fill("★");
  assert.equal(
    await page.locator("#sample-tab .cj-tabs__icon").innerText(),
    "★",
  );
  await option("Tab", "reorderable").uncheck();
  assert.equal(
    await page
      .locator("#sample-tab")
      .locator("..")
      .getAttribute("data-cj-fixed"),
    "",
  );
  await option("Tab", "closable").check();
  assert.equal(
    await page.locator('#sample-tab + [data-cj-close="sample-tab"]').count(),
    1,
  );
  await option("Tab", "disabled").check();
  assert.equal(await page.locator("#sample-tab").isDisabled(), true);
  await option("Tab", "disabled").uncheck();
  await option("Tab", "label").fill("Accessible label");
  assert.equal(
    await page.locator("#sample-tab").getAttribute("aria-label"),
    "Accessible label",
  );
  await commit(option("Tab", "id"), "demo-tab-1");
  assert.equal(await option("Tab", "id").getAttribute("aria-invalid"), "true");
  assert.equal(await page.locator("#sample-tab").count(), 1);
  await open("basic-tabs");
  await optionTab("TabPanel").click();
  await option("TabPanel", "lazy").check();
  assert.equal(
    await page.locator("#demo-tab-0-panel template[data-cj-lazy]").count(),
    1,
  );
  await page.locator("summary.cj-disclosure__button").first().click();
  await page.locator("#demo-tab-0").click();
  assert.match(
    await page.locator("#demo-tab-0-panel").innerText(),
    /Content for Tab 1/,
  );
  await page.locator("summary.cj-disclosure__button").first().click();
  await page.route("**/live-options-test.txt", (route) =>
    route.fulfill({ body: "Loaded content" }),
  );
  await option("TabPanel", "minLoadingTime").fill("10");
  assert.equal(
    await page
      .locator("#demo-tab-0-panel")
      .getAttribute("data-cj-min-loading-time"),
    "10",
  );
  await commit(option("TabPanel", "src"), "/live-options-test.txt");
  await page.locator("#demo-tab-0-panel").getByText("Loaded content").waitFor();
  await page.unroute("**/live-options-test.txt");
  await open("position-tabs");
  assert.equal(
    await page
      .locator("#position-tabs-preview cj-tab-position-controls")
      .count(),
    0,
  );
  await page.getByRole("combobox", { name: "Tabs position" }).click();
  await page.getByRole("option", { name: "Left", exact: true }).click();
  assert.ok(
    (await page.locator("#demo-tabs").getAttribute("class")).includes(
      "cj-tabs--left",
    ),
  );
  const optionsDisclosure = page.locator("details.cj-disclosure").first();
  assert.equal(
    await optionsDisclosure.evaluate((details) => details.open),
    true,
  );
  await page.locator(".gallery-header__tagline").click();
  assert.equal(
    await optionsDisclosure.evaluate((details) => details.open),
    false,
  );
  const stylesDisclosure = page.locator("details.cj-disclosure").nth(1);
  await stylesDisclosure.locator("summary").click();
  const firstStyleColor = stylesDisclosure
    .locator(".style-editor__color")
    .first();
  const firstStyleTrigger = firstStyleColor.locator(
    "[data-color-field-trigger]",
  );
  const [colorRowBounds, colorTriggerBounds] = await Promise.all([
    firstStyleColor.boundingBox(),
    firstStyleTrigger.boundingBox(),
  ]);
  assert.ok(
    Math.abs(
      colorRowBounds.y +
        colorRowBounds.height / 2 -
        (colorTriggerBounds.y + colorTriggerBounds.height / 2),
    ) <= 1,
    "style color controls stay vertically centered",
  );
  await firstStyleTrigger.click();
  const styleColorPopup = page.locator(
    "[data-color-field-popup]:not([hidden])",
  );
  const stylePopupBounds = await styleColorPopup.boundingBox();
  assert.ok(
    stylePopupBounds.y >=
      colorTriggerBounds.y + colorTriggerBounds.height - 1 ||
      stylePopupBounds.y + stylePopupBounds.height <= colorTriggerBounds.y + 1,
    "style color popup stays anchored to its trigger",
  );
  await styleColorPopup.locator("[data-color-field-details]").click();
  assert.equal(
    await stylesDisclosure.evaluate((details) => details.open),
    true,
    "opening color details keeps Styles open",
  );
  assert.equal(await styleColorPopup.isVisible(), true);
  assert.equal(
    await styleColorPopup
      .locator("[data-color-field-details-view]")
      .isVisible(),
    true,
  );
  await styleColorPopup.locator("[data-color-field-cancel]").click();
  const stylesBounds = () =>
    stylesDisclosure.locator(".cj-disclosure__content").boundingBox();
  const stylesBefore = await stylesBounds();
  const colorsLayout = () =>
    Promise.all([
      stylesDisclosure.locator(".style-editor__colors").boundingBox(),
      stylesDisclosure.locator(".style-editor__color").first().boundingBox(),
    ]);
  const colorsBefore = await colorsLayout();
  const styleTab = (name) =>
    stylesDisclosure.getByRole("tab", { name, exact: true });
  const colorValue = stylesDisclosure.locator(
    '[data-style-value="--cj-tab-color"]',
  );
  const defaultHex = (await colorValue.textContent()).trim();
  await styleTab("CSS Overrides").click();
  const cssBlock = stylesDisclosure.locator(
    "[data-style-example] .cj-code-block",
  );
  const originalHeight = (await cssBlock.boundingBox()).height;
  await styleTab("Colors").click();
  await page.locator('[data-style-property="--cj-tab-color"]').fill("#aabbcc");
  assert.equal((await colorValue.textContent()).trim(), "#AABBCC");
  await styleTab("SCSS Source").click();
  await stylesDisclosure.getByText("_tabs.scss", { exact: true }).waitFor();
  assert.deepEqual(await stylesBounds(), stylesBefore);
  await styleTab("CSS Overrides").click();
  const cssOutput = stylesDisclosure.locator("[data-style-example] code");
  await cssOutput.locator("span[style]").first().waitFor();
  assert.match(await cssOutput.innerText(), /--cj-tab-color: #aabbcc;/);
  assert.equal((await cssBlock.boundingBox()).height, originalHeight);
  await styleTab("Colors").click();
  assert.equal(
    await page.locator('[data-style-property="--cj-tab-color"]').inputValue(),
    "#aabbcc",
  );
  await stylesDisclosure.locator("[data-style-reset]").click();
  assert.equal((await colorValue.textContent()).trim(), defaultHex);
  assert.deepEqual(
    await colorsLayout(),
    colorsBefore,
    "resetting colors keeps the palette aligned",
  );
  await styleTab("CSS Overrides").click();
  assert.deepEqual(await stylesBounds(), stylesBefore);
  assert.equal((await cssBlock.boundingBox()).height, originalHeight);
  assert.match(await cssOutput.innerText(), /Choose a color/);
  assert.ok(await cssOutput.locator("span[style]").count());
  assert.equal(
    await stylesDisclosure.evaluate((details) => details.open),
    true,
  );
  await page.locator(".gallery-header__tagline").click();
  assert.equal(
    await stylesDisclosure.evaluate((details) => details.open),
    false,
  );
  await open("panel-header-position");
  assert.equal(
    await page
      .locator("#panel-header-position-preview [data-panel-position]")
      .count(),
    0,
  );
  assert.equal(
    await page.locator("#panel-header-position-preview .cj-toolbar").count(),
    0,
  );
  const positionedPanel = page.locator(
    "#panel-header-position-preview .panel-options-target",
  );
  await option("Panel", "headerPosition").selectOption("right");
  assert.equal(
    await positionedPanel.evaluate((element) =>
      element.classList.contains("cj-panel--header-right"),
    ),
    true,
  );

  await open("basic-panels");
  const panel = page.locator("#basic-panels-preview .panel-options-target");
  let panelToggle = panel.locator("header");
  await option("Panel", "title").fill("Other details");
  assert.equal(await panelToggle.innerText(), "Other details");
  await option("Panel", "padded").uncheck();
  assert.equal(await panel.locator(".cj-panel__body--padded").count(), 0);
  await option("Panel", "collapsible").check();
  panelToggle = panel.locator("summary");
  await option("Panel", "collapsed").check();
  assert.equal(await panel.evaluate((element) => element.open), false);
  const panelOptions = page.getByText("Options", { exact: true });
  await panelOptions.click();
  await panelToggle.press("Enter");
  assert.equal(await panel.evaluate((element) => element.open), true);
  await panelOptions.click();
  assert.equal(await option("Panel", "collapsed").isChecked(), false);
  await option("Panel", "framed").check();
  assert.equal(
    await panel.evaluate((element) =>
      element.classList.contains("cj-panel--framed"),
    ),
    true,
  );
  await option("Panel", "headerPosition").selectOption("left");
  assert.equal(
    await panel.evaluate((element) =>
      element.classList.contains("cj-panel--header-left"),
    ),
    true,
  );
  await panelOptions.click();
  await page.getByText("Styles", { exact: true }).click();
  const panelColor = page.locator(
    '[data-style-property="--cj-panel-title-color"]',
  );
  await panelColor.fill("#234567");
  assert.equal(
    await panelToggle.evaluate((element) => getComputedStyle(element).color),
    "rgb(35, 69, 103)",
  );
  await page.getByRole("button", { name: "Reset colors" }).click();
  assert.equal(
    await panelToggle.evaluate((element) => getComputedStyle(element).color),
    "rgb(4, 64, 140)",
  );
  await open("code-block");
  await option("CodeBlock", "code").fill("const answer = 42;");
  await page.locator("#code-block-preview pre code").getByText("42").waitFor();
  await option("CodeBlock", "title").fill("example.js");
  await page
    .locator("#code-block-preview .cj-code-block__header")
    .getByText("example.js")
    .waitFor();
  await option("CodeBlock", "editable").check();
  await page.locator("#code-block-preview textarea").waitFor();
  await option("CodeBlock", "label").fill("Editor label");
  await page
    .locator('#code-block-preview textarea[aria-label="Editor label"]')
    .waitFor();
  await option("CodeBlock", "editable").uncheck();
  await option("CodeBlock", "lineNumbers").check();
  await page.locator("#code-block-preview .cj-code-block--numbered").waitFor();
  await option("CodeBlock", "wrap").check();
  await page.locator("#code-block-preview .cj-code-block--wrap").waitFor();
  await option("CodeBlock", "copy").uncheck();
  await page
    .locator("#code-block-preview [data-code-copy]")
    .waitFor({ state: "detached" });
  await open("text-area-field");
  await option("TextAreaField", "value").fill("A note");
  assert.equal(
    await page.locator("#text-area-field-preview textarea").inputValue(),
    "A note",
  );
  await page.setViewportSize({ width: 390, height: 480 });
  await open("basic-tabs");
  const narrowLayout = await optionsLayout();
  await optionTab("Tab").click();
  const tabScroll = await optionsPane.evaluate((panel) => {
    panel.scrollTop = panel.scrollHeight;
    return panel.scrollTop;
  });
  assert.ok(tabScroll > 0);
  assert.deepEqual(await optionsLayout(), narrowLayout);
  await optionTab("TabPanel").click();
  assert.equal(await optionsPane.evaluate((panel) => panel.scrollTop), 0);
  assert.equal(await option("TabPanel", "for").isVisible(), true);
  await optionTab("Tab").click();
  assert.equal(
    await optionsPane.evaluate((panel) => panel.scrollTop),
    tabScroll,
  );
  assert.deepEqual(await optionsLayout(), narrowLayout);
  const [narrowOptions] = narrowLayout;
  assert.ok(
    narrowOptions.x >= 8 && narrowOptions.x + narrowOptions.width <= 382,
  );
  await optionTab("Tabs").click();
  await positionField.click();
  const optionsList = page.getByRole("listbox");
  await optionsList.waitFor();
  await optionsPane.evaluate((panel) => {
    panel.scrollLeft = panel.scrollWidth;
  });
  await optionsList.waitFor({ state: "hidden" });
  assert.deepEqual(await optionsLayout(), narrowLayout);
  await page.setViewportSize({ width: 320, height: 220 });
  await page.goto(`${baseURL}/docs/select-field/`, {
    waitUntil: "networkidle",
  });
  const select = page.getByRole("combobox", { name: "Priority" });
  await select.evaluate((element) => {
    Object.assign(element.style, {
      position: "fixed",
      right: "-12px",
      bottom: "4px",
      zIndex: "1001",
    });
  });
  await select.click();
  const selectPopup = page.getByRole("listbox");
  const popupBounds = await selectPopup.boundingBox();
  assert.ok(popupBounds.x >= 0 && popupBounds.x + popupBounds.width <= 320);
  assert.ok(
    popupBounds.y >= 0 && popupBounds.y < (await select.boundingBox()).y,
  );
  await page.evaluate(() => {
    document.dispatchEvent(new Event("astro:page-load"));
    document.dispatchEvent(new Event("astro:before-swap"));
  });
  assert.equal(await page.locator(".cj-select__list").count(), 0);
  await page.evaluate(() =>
    document.dispatchEvent(new Event("astro:page-load")),
  );
  assert.equal(await select.count(), 1);
  await page.setViewportSize({ width: 1280, height: 900 });

  await page.goto(`${baseURL}/docs/overflow-tabs/`, {
    waitUntil: "networkidle",
  });
  const overflowList = page.locator('#overflow-tabs-preview [role="tablist"]');
  await page.getByRole("button", { name: "Scroll tabs right" }).waitFor();
  await page.getByRole("button", { name: "Scroll tabs right" }).click();
  assert.ok((await overflowList.evaluate((element) => element.scrollLeft)) > 0);

  const overflowOptions = page.locator("summary.cj-disclosure__button").first();
  await overflowOptions.click();
  await page.getByRole("combobox", { name: "Tabs position" }).click();
  await page.getByRole("option", { name: "Left", exact: true }).click();
  await overflowOptions.click();
  const verticalScroll = page.getByRole("button", { name: "Scroll tabs down" });
  await verticalScroll.click();
  assert.ok((await overflowList.evaluate((element) => element.scrollTop)) > 0);
  const overflowPreview = page.locator("#overflow-tabs-preview");
  assert.equal(
    (await overflowPreview.locator(".cj-tabs__bar").boundingBox()).height,
    (await overflowPreview.locator('[role="tabpanel"]:visible').boundingBox())
      .height,
  );
  await overflowList.getByRole("tab", { name: "Tab 1", exact: true }).focus();
  await page.keyboard.press("End");
  assert.equal(
    await overflowList
      .getByRole("tab", { name: "Tab 12" })
      .getAttribute("aria-selected"),
    "true",
  );

  await page.goto(`${baseURL}/docs/reorderable-tabs/`, {
    waitUntil: "networkidle",
  });
  const demo = page.locator("#reorderable-tabs-preview");
  const list = demo.locator('[role="tablist"]');
  assert.deepEqual(await list.getByRole("tab").allTextContents(), [
    "Tab 1",
    "Tab 2",
    "Tab 3",
    "Non Reorderable",
    "Tab 4",
  ]);
  assert.equal(await list.locator("[data-cj-fixed]").count(), 1);
  assert.equal(await list.locator("[data-cj-close]").count(), 5);
  await list.getByRole("tab", { name: "Tab 2", exact: true }).click();
  assert.equal(
    await demo
      .locator('[role="tabpanel"]:not([hidden])')
      .evaluate((panel) => panel.scrollHeight > panel.clientHeight),
    true,
  );
  await list.getByRole("tab", { name: "Tab 3" }).click();
  await list
    .getByRole("tab", { name: "Tab 1" })
    .dragTo(list.getByRole("tab", { name: "Tab 3" }));
  assert.notDeepEqual(
    (await list.getByRole("tab").allTextContents()).slice(0, 3),
    ["Tab 1", "Tab 2", "Tab 3"],
  );
  assert.equal(
    await list
      .getByRole("tab", { name: "Tab 1" })
      .getAttribute("aria-selected"),
    "true",
  );
  const orderBeforeFixedDrag = await list.getByRole("tab").allTextContents();
  await list
    .getByRole("tab", { name: "Non Reorderable" })
    .dragTo(list.getByRole("tab", { name: "Tab 2" }));
  assert.deepEqual(
    await list.getByRole("tab").allTextContents(),
    orderBeforeFixedDrag,
  );
  for (let i = 0; i < 7; i++)
    await demo.getByRole("button", { name: "Add a Tab" }).click();
  await demo.getByRole("button", { name: "Scroll tabs left" }).waitFor();
  assert.equal(
    await list
      .getByRole("tab", { name: "Tab 11" })
      .getAttribute("aria-selected"),
    "true",
  );
  const selectedVisible = await list.evaluate((element) => {
    const selected = element
      .querySelector('[aria-selected="true"]')
      .getBoundingClientRect();
    const viewport = element.getBoundingClientRect();
    return (
      selected.left >= viewport.left - 1 && selected.right <= viewport.right + 1
    );
  });
  assert.equal(
    selectedVisible,
    true,
    "The newly selected tab should remain visible",
  );
  const previousOffset = await list.evaluate((element) => element.scrollLeft);
  await demo.getByRole("button", { name: "Scroll tabs left" }).click();
  assert.ok(
    (await list.evaluate((element) => element.scrollLeft)) < previousOffset,
  );
  await page.setViewportSize({ width: 390, height: 900 });
  await demo.getByRole("button", { name: "Scroll tabs right" }).waitFor();
  await list.getByRole("tab", { name: "Tab 1", exact: true }).focus();
  await page.keyboard.press("End");
  assert.equal(
    await list
      .getByRole("tab", { name: "Tab 11" })
      .getAttribute("aria-selected"),
    "true",
  );
  assert.equal(
    await list.evaluate((element) => {
      const selected = element
        .querySelector('[aria-selected="true"]')
        .getBoundingClientRect();
      const bounds = element.getBoundingClientRect();
      return (
        selected.left >= bounds.left - 1 && selected.right <= bounds.right + 1
      );
    }),
    true,
    "Keyboard selection should scroll the active tab into view",
  );
  await page.setViewportSize({ width: 1280, height: 900 });
  for (let number = 11; number >= 5; number--)
    await demo
      .getByRole("button", { name: `Close Tab ${number}`, exact: true })
      .click();
  await demo
    .locator('[data-cj-tab-scroll="next"]')
    .waitFor({ state: "hidden" });
  await page.setViewportSize({ width: 390, height: 900 });
  await demo.getByRole("button", { name: "Scroll tabs right" }).waitFor();
  await page.setViewportSize({ width: 1280, height: 900 });
  await demo
    .locator('[data-cj-tab-scroll="next"]')
    .waitFor({ state: "hidden" });
  await open("anchored-tooltips");
  const tooltip = page
    .locator("#anchored-tooltips-preview [data-cj-tooltip]")
    .first();
  await option("Tooltip", "position").selectOption("bottom");
  assert.equal(
    await tooltip
      .locator("[data-tooltip-surface]")
      .getAttribute("data-placement"),
    "bottom",
  );
  await option("Tooltip", "closable").check();
  assert.equal(await tooltip.locator("[data-tooltip-close]").count(), 1);
  await page.locator("summary.cj-disclosure__button").first().click();
  await tooltip.locator("[data-tooltip-close]").click();
  await tooltip.locator("[data-tooltip-surface]").waitFor({ state: "hidden" });

  await page.goto(`${baseURL}/docs/popovers/`, { waitUntil: "networkidle" });
  const popover = page.locator("#popovers-preview [data-cj-popover]").first();
  await popover.locator("[data-popover-trigger]").click();
  assert.equal(
    await popover.evaluate((element) => element.hasAttribute("data-open")),
    true,
  );
  await page.locator("#popovers-preview").click({ position: { x: 2, y: 2 } });
  assert.equal(
    await popover.evaluate((element) => element.hasAttribute("data-open")),
    false,
  );

  await open("loading-mask");
  const loadingMask = page.locator("#loading-mask-preview [data-loading-mask]");
  await option("LoadingMask", "visible").uncheck();
  assert.equal(await loadingMask.isHidden(), true);
  await option("LoadingMask", "visible").check();
  assert.equal(await loadingMask.isVisible(), true);

  await open("progress-bar");
  const progress = page.locator("#progress-bar-preview .cj-progress").first();
  await option("ProgressBar", "value").fill("75");
  assert.equal(await progress.getAttribute("aria-valuenow"), "75");
  assert.equal(await progress.locator(".cj-progress__text").innerText(), "75%");

  await open("windows");
  const demoWindow = page.locator("#windows-preview [data-cj-window]").first();
  await option("Window", "open").check();
  assert.equal(await demoWindow.getAttribute("open"), "");
  await option("Window", "resizable").uncheck();
  assert.equal(
    await demoWindow.evaluate((element) =>
      element.classList.contains("cj-window--resizable"),
    ),
    false,
  );
  await option("Window", "open").uncheck();
  assert.equal(await demoWindow.getAttribute("open"), null);

  await open("message-boxes");
  const message = page
    .locator("#message-boxes-preview .cj-message-box")
    .first();
  await option("MessageBox", "buttons").selectOption("ok-cancel");
  assert.deepEqual(
    await message.locator(".cj-window__footer .cj-button").allTextContents(),
    ["OK", "Cancel"],
  );

  await open("field-groups");
  const fieldContainer = page.locator(
    "#field-groups-preview .field-container-options-target",
  );
  await commit(option("FieldContainer", "label"), "Dimensions:");
  assert.equal(
    await fieldContainer.locator(".cj-field-container__label").innerText(),
    "Dimensions:",
  );
  await option("FieldContainer", "direction").selectOption("vertical");
  assert.equal(
    await fieldContainer.evaluate((element) =>
      element.classList.contains("cj-field-container--vertical"),
    ),
    true,
  );
  await option("FieldContainer", "disabled").check();
  assert.equal(await fieldContainer.locator("input:disabled").count(), 2);
  await option("FieldContainer", "disabled").uncheck();
  await optionTab("CheckboxGroup").click();
  const checkboxGroup = page.locator(
    "#field-groups-preview .checkbox-group-options-target",
  );
  await option("CheckboxGroup", "columns").fill("3");
  assert.equal(
    await checkboxGroup.evaluate((element) =>
      getComputedStyle(element).getPropertyValue("--cj-choice-group-columns"),
    ),
    "3",
  );
  await option("CheckboxGroup", "disabled").check();
  assert.equal(await checkboxGroup.locator("input:disabled").count(), 3);
  await option("CheckboxGroup", "disabled").uncheck();
  assert.equal(
    await checkboxGroup.locator('input[value="unavailable"]').isDisabled(),
    true,
    "a choice disabled in markup stays disabled",
  );
  await optionTab("RadioGroup").click();
  const radioGroup = page.locator(
    "#field-groups-preview .radio-group-options-target",
  );
  await option("RadioGroup", "required").uncheck();
  assert.equal(await radioGroup.getAttribute("aria-required"), "false");
  await commit(option("RadioGroup", "errorMessage"), "Select one.");
  assert.equal(
    await radioGroup.locator(".cj-choice-group__error").innerText(),
    "Select one.",
  );

  await open("combo-box");
  const combo = page.locator(
    "#combo-box-preview .combo-box-options-target [data-cj-combo-box]",
  );
  const comboInput = combo.getByRole("combobox");
  await commit(option("ComboBox", "label"), "State:");
  assert.equal(
    await page
      .locator("#combo-box-preview .combo-box-options-target .cj-field__label")
      .innerText(),
    "State:",
  );
  await commit(option("ComboBox", "value"), "co");
  assert.equal(await comboInput.inputValue(), "Colorado");
  await option("ComboBox", "editable").uncheck();
  assert.equal(await comboInput.getAttribute("readonly"), "");
  await option("ComboBox", "disabled").check();
  assert.equal(await comboInput.isDisabled(), true);
  await option("ComboBox", "disabled").uncheck();
  await optionTab("ComboBoxOption").click();
  await commit(option("ComboBoxOption", "meta"), "ALA");
  assert.equal(
    await combo
      .locator("select option")
      .first()
      .getAttribute("data-cj-combo-meta"),
    "ALA",
  );
  await option("ComboBoxOption", "disabled").check();
  assert.equal(await combo.locator("select option").first().isDisabled(), true);

  await open("tag-field");
  const tagField = page.locator(
    "#tag-field-preview .tag-field-options-target [data-cj-tag-field]",
  );
  const tagInput = tagField.getByRole("combobox");
  await commit(option("TagField", "label"), "States:");
  assert.equal(
    await page
      .locator("#tag-field-preview .tag-field-options-target .cj-field__label")
      .innerText(),
    "States:",
  );
  await commit(option("TagField", "values"), "ca,co");
  assert.deepEqual(
    await tagField.locator(".cj-tag-field__tag").allTextContents(),
    ["California", "Colorado"],
  );
  await option("TagField", "stacked").check();
  assert.equal(
    await tagField.evaluate((element) =>
      element.classList.contains("cj-tag-field--stacked"),
    ),
    true,
  );
  await option("TagField", "removable").uncheck();
  assert.equal(await tagField.locator(".cj-tag-field__remove").count(), 0);
  await option("TagField", "readOnly").check();
  assert.equal(await tagInput.getAttribute("readonly"), "");
  assert.equal(
    await tagField.locator(".cj-tag-field__trigger").isDisabled(),
    true,
  );
  await option("TagField", "readOnly").uncheck();
  await optionTab("TagFieldOption").click();
  await commit(option("TagFieldOption", "description"), "Updated state");
  assert.equal(
    await tagField
      .locator("select option")
      .first()
      .getAttribute("data-cj-tag-description"),
    "Updated state",
  );
  await option("TagFieldOption", "disabled").check();
  assert.equal(
    await tagField.locator("select option").first().isDisabled(),
    true,
  );

  await open("absolute-layout");
  await option("AbsoluteLayout", "minHeight").fill("420");
  assert.equal(
    await page
      .locator("#absolute-layout-preview .layout-options-target")
      .evaluate((element) => getComputedStyle(element).minHeight),
    "420px",
  );
  await optionTab("AbsoluteItem").click();
  await option("AbsoluteItem", "x").fill("64");
  assert.equal(
    await page
      .locator("#absolute-layout-preview .absolute-item-options-target")
      .evaluate((element) => getComputedStyle(element).insetInlineStart),
    "64px",
  );

  await open("accordion-layout");
  const accordion = page.locator(
    "#accordion-layout-preview [data-cj-accordion]",
  );
  const accordionItems = accordion.locator("[data-cj-accordion-item]");
  await commit(option("Accordion", "label"), "Profile sections");
  assert.equal(await accordion.getAttribute("aria-label"), "Profile sections");
  await option("Accordion", "multiple").check();
  await page.locator("summary.cj-disclosure__button").first().click();
  await accordionItems.nth(1).locator("[data-cj-accordion-header]").click();
  assert.equal(
    await accordionItems
      .locator("[data-cj-accordion-header][aria-expanded='true']")
      .count(),
    2,
  );
  await page.locator("summary.cj-disclosure__button").first().click();
  await optionTab("AccordionItem").click();
  await commit(option("AccordionItem", "id"), "accordion-summary");
  assert.equal(
    await accordionItems.first().getAttribute("id"),
    "accordion-summary",
  );
  assert.equal(
    await accordionItems
      .first()
      .locator("[data-cj-accordion-header]")
      .getAttribute("aria-controls"),
    "accordion-summary-panel",
  );
  await commit(option("AccordionItem", "title"), "Summary");
  assert.equal(
    await accordionItems.first().locator(".cj-accordion__title").innerText(),
    "Summary",
  );
  await option("AccordionItem", "disabled").check();
  assert.equal(
    await accordionItems
      .first()
      .locator("[data-cj-accordion-header]")
      .isDisabled(),
    true,
  );
  await option("AccordionItem", "bodyPadding").fill("12");
  assert.equal(
    await accordionItems
      .first()
      .evaluate(
        (item) =>
          getComputedStyle(item.querySelector("[data-cj-accordion-body]"))
            .padding,
      ),
    "12px",
  );

  await open("card-layout");
  const cardLayout = page.locator("#card-layout-preview [data-cj-card-layout]");
  await option("CardLayout", "activeId").selectOption("card-profile");
  assert.equal(
    await cardLayout.locator("[data-cj-card]:not([hidden])").getAttribute("id"),
    "card-profile",
  );
  await option("CardLayout", "bodyPadding").fill("20");
  assert.equal(
    await cardLayout
      .locator(".cj-card-layout__body")
      .evaluate((element) => getComputedStyle(element).padding),
    "20px",
  );
  await optionTab("Card").click();
  await option("Card", "active").uncheck();
  await option("Card", "active").check();
  await commit(option("Card", "id"), "card-welcome-updated");
  assert.equal(
    await cardLayout.getAttribute("data-cj-active-card"),
    "card-welcome-updated",
  );
  await option("Card", "active").uncheck();
  assert.notEqual(
    await cardLayout.locator("[data-cj-card]:not([hidden])").getAttribute("id"),
    "card-welcome-updated",
  );
  await optionTab("Stack").click();
  await option("Stack", "align").selectOption("center");
  assert.equal(
    await page
      .locator("#card-layout-preview .stack-options-target")
      .evaluate((element) =>
        element.classList.contains("cj-stack--align-center"),
      ),
    true,
  );

  await open("card-tabs-layout");
  await option("Tabs", "position").selectOption("bottom");
  assert.equal(
    await page
      .locator("#card-tabs-layout-preview .cj-tabs")
      .evaluate((element) => element.classList.contains("cj-tabs--bottom")),
    true,
  );

  await open("center-layout");
  await option("CenterLayout", "inline").selectOption("end");
  assert.equal(
    await page
      .locator("#center-layout-preview .center-options-target")
      .evaluate((element) => getComputedStyle(element).justifyItems),
    "end",
  );

  await open("fit-layout");
  await option("FitLayout", "padding").fill("14");
  assert.equal(
    await page
      .locator("#fit-layout-preview .fit-options-target")
      .evaluate((element) => getComputedStyle(element).padding),
    "14px",
  );

  await open("hbox-layout");
  await option("HBox", "pack").selectOption("between");
  assert.equal(
    await page
      .locator("#hbox-layout-preview .hbox-options-target")
      .evaluate((element) => getComputedStyle(element).justifyContent),
    "space-between",
  );

  await open("vbox-layout");
  await option("VBox", "gap").fill("8");
  assert.equal(
    await page
      .locator("#vbox-layout-preview .vbox-options-target")
      .evaluate((element) => getComputedStyle(element).gap),
    "8px",
  );

  await open("column-layout");
  await option("ColumnLayout", "columns").fill("2");
  assert.equal(
    await page
      .locator("#column-layout-preview .layout-options-target")
      .evaluate(
        (element) =>
          getComputedStyle(element).gridTemplateColumns.split(" ").length,
      ),
    2,
  );
  await optionTab("Column").click();
  await option("Column", "span").fill("2");
  assert.equal(
    await page
      .locator("#column-layout-preview .column-options-target")
      .evaluate((element) => getComputedStyle(element).gridColumnStart),
    "span 2",
  );

  await open("border-layout");
  const westRegion = page.locator(
    '#border-layout-preview [data-cj-border-region="west"]',
  );
  const eastRegion = page.locator(
    '#border-layout-preview [data-cj-border-region="east"]',
  );
  const borderOptions = page.locator("details.cj-disclosure").first();
  await borderOptions.locator(":scope > summary").click();
  await westRegion.locator("[data-cj-border-collapse]").click();
  assert.equal(await westRegion.getAttribute("open"), null);
  await westRegion.locator(":scope > summary").click();
  await eastRegion.locator("[data-cj-border-collapse]").click();
  assert.equal(await eastRegion.getAttribute("open"), null);
  await eastRegion.locator(":scope > summary").click();
  await borderOptions.locator(":scope > summary").click();
  await option("BorderLayout", "westSize").fill("170");
  assert.match(
    await page
      .locator("#border-layout-preview .layout-options-target")
      .evaluate((element) => getComputedStyle(element).gridTemplateColumns),
    /^170px /,
  );
  await optionTab("BorderRegion").click();
  await option("BorderRegion", "collapsed").check();
  assert.equal(
    await page
      .locator("#border-layout-preview .border-region-options-target")
      .getAttribute("open"),
    null,
  );

  await open("table-layout");
  await option("TableLayout", "columns").fill("4");
  assert.equal(
    await page
      .locator("#table-layout-preview .layout-options-target")
      .evaluate(
        (element) =>
          getComputedStyle(element).gridTemplateColumns.split(" ").length,
      ),
    4,
  );
  await optionTab("TableCell").click();
  await option("TableCell", "columnSpan").fill("3");
  assert.equal(
    await page
      .locator("#table-layout-preview .table-cell-options-target")
      .evaluate((element) => getComputedStyle(element).gridColumnStart),
    "span 3",
  );

  await open("resizable-layout");
  await option("ResizableLayout", "direction").selectOption("vertical");
  assert.equal(
    await page
      .locator("#resizable-layout-preview .layout-options-target")
      .evaluate((element) => getComputedStyle(element).flexDirection),
    "column",
  );
  await optionTab("ResizeSplitter").click();
  await option("ResizeSplitter", "orientation").selectOption("horizontal");
  assert.equal(
    await page
      .locator("#resizable-layout-preview .resize-splitter-options-target")
      .getAttribute("aria-orientation"),
    "horizontal",
  );

  await open("toasts");
  await optionTab("Toast").click();
  const toast = page.locator("#toasts-preview .cj-toast").first();
  await option("Toast", "status").selectOption("warning");
  assert.equal(
    await toast.evaluate((element) =>
      element.classList.contains("cj-toast--warning"),
    ),
    true,
  );
  await commit(option("Toast", "title"), "Updated");
  assert.equal(
    await toast.locator(".cj-toast__header strong").innerText(),
    "Updated",
  );

  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(`${baseURL}/docs/field-groups/`, {
    waitUntil: "networkidle",
  });
  assert.equal(
    await page
      .locator("#field-groups-preview")
      .evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
    true,
    "field groups should not overflow at 390px",
  );
  await page.goto(`${baseURL}/docs/combo-box/`, { waitUntil: "networkidle" });
  assert.equal(
    await page
      .locator("#combo-box-preview")
      .evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
    true,
    "combo boxes should not overflow at 390px",
  );
  await page.goto(`${baseURL}/docs/tag-field/`, { waitUntil: "networkidle" });
  assert.equal(
    await page
      .locator("#tag-field-preview")
      .evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
    true,
    "tag fields should not overflow at 390px",
  );
  await page.goto(`${baseURL}/docs/accordion-layout/`, {
    waitUntil: "networkidle",
  });
  assert.equal(
    await page
      .locator("#accordion-layout-preview")
      .evaluate((element) => element.scrollWidth <= element.clientWidth + 1),
    true,
    "accordions should not overflow at 390px",
  );
  for (const layoutPage of allPages.filter(
    ({ kind, id }) => kind === "layout" && id !== "accordion-layout",
  )) {
    await page.goto(`${baseURL}${layoutPage.href}`, {
      waitUntil: "networkidle",
    });
    const preview = page.locator(`#${layoutPage.id}-preview`);
    assert.equal(
      await preview.evaluate(
        (element) => element.scrollWidth <= element.clientWidth + 1,
      ),
      true,
      `${layoutPage.label} should not overflow at 390px`,
    );
  }
  for (const buttonPage of allPages.filter(({ kind }) => kind === "button")) {
    await page.goto(`${baseURL}${buttonPage.href}`, {
      waitUntil: "networkidle",
    });
    const preview = page.locator(`#${buttonPage.id}-preview`);
    assert.equal(
      await preview.evaluate(
        (element) => element.scrollWidth <= element.clientWidth + 1,
      ),
      true,
      `${buttonPage.label} should not overflow at 390px`,
    );
  }
  for (const overlayPage of allPages.filter(({ kind }) => kind === "overlay")) {
    await page.goto(`${baseURL}${overlayPage.href}`, {
      waitUntil: "networkidle",
    });
    const preview = page.locator(`#${overlayPage.id}-preview`);
    assert.equal(
      await preview.evaluate(
        (element) => element.scrollWidth <= element.clientWidth + 1,
      ),
      true,
      `${overlayPage.label} should not overflow at 390px`,
    );
  }
  assert.deepEqual(errors, [], `browser errors: ${errors.join(", ")}`);
  console.log(
    "Live options, panel controls, and tab reordering and overflow verified.",
  );
} finally {
  await browser?.close();
  server?.kill();
}
