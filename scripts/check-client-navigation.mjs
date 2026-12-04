import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const baseURL = process.env.VISUAL_BASE_URL || "http://127.0.0.1:4173";
let server;
const running = await fetch(baseURL)
  .then((response) => response.ok)
  .catch(() => false);
if (!running && !process.env.VISUAL_BASE_URL)
  server = spawn(
    process.execPath,
    [
      "node_modules/astro/bin/astro.mjs",
      "preview",
      "--host",
      "127.0.0.1",
      "--port",
      "4173",
    ],
    { stdio: "ignore" },
  );

let browser;
try {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      if ((await fetch(baseURL)).ok) break;
    } catch {}
    if (attempt === 99) throw new Error(`Gallery unavailable: ${baseURL}`);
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
  await page.goto(`${baseURL}/docs/anchored-tooltips/`, {
    waitUntil: "networkidle",
  });
  await page.evaluate(() => {
    window.__classijsPageLoads = 0;
    document.addEventListener("astro:page-load", () => {
      window.__classijsPageLoads += 1;
    });
  });

  const clientNavigate = async (route) => {
    const previous = await page.evaluate(() => window.__classijsPageLoads);
    await page
      .locator(`.cj-tree a[href="/docs/${route}/"]`)
      .evaluate((link) => link.click());
    await page.waitForURL(`**/docs/${route}/`);
    await page.waitForFunction(
      (count) => window.__classijsPageLoads > count,
      previous,
    );
    await page
      .locator(`#${route}-preview`)
      .last()
      .waitFor({ state: "attached" });
  };
  const waitForPlacement = async (selector) => {
    await page.waitForFunction(
      (target) => document.querySelector(target)?.dataset.placement,
      selector,
    );
  };
  const surfaceStyle = (surface) =>
    surface.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        position: style.position,
        padding: style.padding,
        font: style.font,
        background: style.backgroundColor,
        border: style.border,
      };
    });

  const anchoredSelector = "#anchored-tooltips-preview [data-tooltip-surface]";
  await waitForPlacement(anchoredSelector);
  const directTooltipStyle = await surfaceStyle(
    page.locator(anchoredSelector).first(),
  );

  await clientNavigate("pointer-tooltips");
  const pointerSelector = "#pointer-tooltips-preview [data-tooltip-surface]";
  await waitForPlacement(pointerSelector);
  const pointerSurface = page.locator(pointerSelector).first();
  assert.deepEqual(
    await surfaceStyle(pointerSurface),
    directTooltipStyle,
    "tooltip styles match a direct page load after client navigation",
  );
  assert.notEqual(
    await pointerSurface.evaluate((element) => element.style.left),
    "",
  );
  assert.notEqual(
    await pointerSurface.evaluate((element) => element.style.top),
    "",
  );

  await clientNavigate("rich-tooltips");
  await waitForPlacement("#rich-tooltips-preview [data-tooltip-surface]");
  await clientNavigate("closable-tooltips");
  const closableSurface = page.locator(
    "#closable-tooltips-preview [data-tooltip-surface]",
  );
  await waitForPlacement("#closable-tooltips-preview [data-tooltip-surface]");
  await page.locator("#closable-tooltips-preview [data-tooltip-close]").click();
  await closableSurface.waitFor({ state: "hidden" });

  await clientNavigate("popovers");
  const popover = page.locator("#popovers-preview [data-cj-popover]").first();
  await popover.locator("[data-popover-trigger]").click();
  assert.equal(await popover.getAttribute("data-open"), "");
  assert.equal(
    await popover
      .locator("[data-popover-surface]")
      .evaluate((element) => getComputedStyle(element).position),
    "fixed",
  );

  await clientNavigate("windows");
  await page
    .locator("#windows-preview [data-cj-window-open=basic-demo-window]")
    .click();
  assert.equal(
    await page.locator("#basic-demo-window").getAttribute("open"),
    "",
  );
  await clientNavigate("message-boxes");
  for (const type of ["info", "question", "warning", "error"]) {
    await page
      .locator(`#message-boxes-preview [data-cj-window-open=${type}-message]`)
      .click();
    const messageBox = page.locator(`#${type}-message`);
    const icon = messageBox.locator(`.cj-message-box__icon--${type}`);
    assert.equal(await messageBox.getAttribute("open"), "");
    assert.deepEqual(
      await icon.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          width: style.width,
          height: style.height,
          background: style.backgroundImage !== "none",
        };
      }),
      { width: "32px", height: "32px", background: true },
    );
    await messageBox.locator("[data-cj-window-close]").first().click();
    assert.equal(await messageBox.getAttribute("open"), null);
  }

  await clientNavigate("forms-fieldsets");
  const fieldset = page.locator(
    "#forms-fieldsets-preview .fieldset-options-target",
  );
  const fieldsetBody = fieldset.locator(":scope > .cj-fieldset__body");
  const fieldsetToggle = fieldset.locator("[data-cj-fieldset-toggle]");
  assert.deepEqual(
    await fieldset.evaluate((element) => {
      const icon = element.querySelector(".cj-fieldset__toggle-icon");
      const style = getComputedStyle(icon);
      const bounds = element.getBoundingClientRect();
      return {
        width: bounds.width,
        height: bounds.height,
        svg: style.backgroundImage.includes("data:image/svg+xml"),
      };
    }),
    { width: 260, height: 45, svg: true },
  );
  await fieldsetToggle.click();
  assert.equal(await fieldsetBody.isHidden(), true);
  assert.equal(
    await fieldset.evaluate(
      (element) => element.getBoundingClientRect().height,
    ),
    17,
  );
  assert.equal(
    await fieldset.evaluate(
      (element) => getComputedStyle(element).borderBottomWidth,
    ),
    "0px",
  );
  await fieldset.locator(".cj-fieldset__legend-text").click();
  assert.equal(await fieldsetBody.isVisible(), true);
  assert.deepEqual(
    await fieldset.evaluate((element) => {
      const body = element.querySelector(":scope > .cj-fieldset__body");
      const input = body.querySelector(".cj-field__input");
      const bodyBounds = body.getBoundingClientRect();
      const inputBounds = input.getBoundingClientRect();
      return {
        fieldsetOverflow: getComputedStyle(element).overflow,
        bodyOverflow: getComputedStyle(body).overflow,
        inputBorderRight: getComputedStyle(input).borderRightWidth,
        inputFits: inputBounds.right <= bodyBounds.right,
      };
    }),
    {
      fieldsetOverflow: "visible",
      bodyOverflow: "visible",
      inputBorderRight: "1px",
      inputFits: true,
    },
  );
  const fieldsets = page.locator("#forms-fieldsets-preview .cj-fieldset");
  assert.equal(await fieldsets.count(), 4);
  assert.deepEqual(
    await fieldsets.locator(":scope > .cj-fieldset__legend").allTextContents(),
    ["Contact", "Address", "Additional details", "Unavailable"],
  );
  assert.equal(
    await fieldsets.locator(".cj-fieldset__legend-text").evaluateAll((items) =>
      items.every((item) => {
        const bounds = item.getBoundingClientRect();
        const style = getComputedStyle(item);
        return (
          bounds.width > 0 &&
          bounds.height > 0 &&
          style.color === "rgb(36, 79, 145)" &&
          style.visibility === "visible" &&
          style.opacity === "1"
        );
      }),
    ),
    true,
  );
  const checkboxFieldset = fieldsets.nth(2);
  const checkboxFieldsetBody = checkboxFieldset.locator(
    ":scope > .cj-fieldset__body",
  );
  const checkboxFieldsetControl = checkboxFieldset.locator(
    "[data-cj-fieldset-checkbox]",
  );
  assert.equal(await checkboxFieldsetControl.isVisible(), true);
  assert.equal(
    await checkboxFieldsetControl.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return (
        bounds.width >= 11 &&
        bounds.height >= 11 &&
        getComputedStyle(element).backgroundImage !== "none"
      );
    }),
    true,
  );
  assert.equal(await checkboxFieldsetBody.isHidden(), true);
  await checkboxFieldset.locator(".cj-fieldset__legend-text").click();
  assert.equal(await checkboxFieldsetControl.isChecked(), true);
  assert.equal(await checkboxFieldsetBody.isVisible(), true);
  await checkboxFieldset.locator(".cj-fieldset__legend-text").click();
  assert.equal(await checkboxFieldsetControl.isChecked(), false);
  assert.equal(await checkboxFieldsetBody.isHidden(), true);

  const closeFirstToast = async () => {
    const toasts = page.locator("#toasts-preview [data-cj-toast]");
    assert.equal(await toasts.count(), 3);
    await toasts.first().locator("[data-toast-close]").click();
    await page.waitForFunction(
      () =>
        document.querySelectorAll("#toasts-preview [data-cj-toast]").length ===
        2,
    );
  };
  await clientNavigate("toasts");
  await closeFirstToast();
  await clientNavigate("progress-bar");
  await clientNavigate("toasts");
  await closeFirstToast();

  const waitForToolbarOverflow = async () => {
    await page.waitForFunction(
      () =>
        document.querySelector(
          "#toolbar-overflow-preview [data-toolbar-overflow-target]",
        )?.children.length > 0,
    );
  };
  await clientNavigate("toolbar-overflow");
  await waitForToolbarOverflow();
  await clientNavigate("basic-buttons");
  await clientNavigate("toolbar-overflow");
  await waitForToolbarOverflow();

  await clientNavigate("basic-tabs");
  await page
    .locator("#basic-tabs-preview")
    .getByRole("tab", { name: "Tab 2" })
    .click();
  assert.equal(
    await page
      .locator("#basic-tabs-preview")
      .getByRole("tab", { name: "Tab 2" })
      .getAttribute("aria-selected"),
    "true",
  );
  await clientNavigate("plain-tabs");
  await page
    .locator("#plain-tabs-preview")
    .getByRole("tab", { name: "Tab 2" })
    .click();
  assert.equal(
    await page
      .locator("#plain-tabs-preview")
      .getByRole("tab", { name: "Tab 2" })
      .getAttribute("aria-selected"),
    "true",
  );

  await clientNavigate("field-types");
  const dateTrigger = page.locator(
    "#field-types-preview .field-types-date-target [data-temporal-trigger]",
  );
  await dateTrigger.click();
  assert.equal(
    await page.locator("[data-date-picker].cj-date-field__popup").isVisible(),
    true,
  );
  await clientNavigate("text-field");
  await clientNavigate("field-types");
  await dateTrigger.click();
  assert.equal(
    await page.locator("[data-date-picker].cj-date-field__popup").isVisible(),
    true,
  );

  await clientNavigate("field-groups");
  const fieldGroupPreview = page.locator("#field-groups-preview");
  const fieldContainer = fieldGroupPreview.locator(
    ".field-container-options-target",
  );
  const checkboxGroup = fieldGroupPreview.locator(
    ".checkbox-group-options-target",
  );
  const radioGroup = fieldGroupPreview.locator(".radio-group-options-target");
  assert.deepEqual(
    await fieldGroupPreview.locator("[data-cj-field-container]").count(),
    1,
  );
  assert.deepEqual(
    await fieldGroupPreview.locator("[data-cj-choice-group]").count(),
    2,
  );
  assert.deepEqual(
    await fieldContainer.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      const controls = [...element.querySelectorAll("input")];
      return {
        width: bounds.width,
        height: bounds.height,
        values: controls.map((control) => control.value),
        controlsFit: controls.every(
          (control) => control.getBoundingClientRect().right <= bounds.right,
        ),
      };
    }),
    { width: 211, height: 22, values: ["4", "8"], controlsFit: true },
  );
  await checkboxGroup.getByRole("checkbox", { name: "Standard" }).click();
  assert.deepEqual(
    await checkboxGroup
      .locator("input:checked")
      .evaluateAll((controls) => controls.map((control) => control.value)),
    ["standard", "express"],
  );
  await radioGroup.getByRole("radio", { name: "Standard" }).click();
  assert.equal(
    await radioGroup.getByRole("radio", { name: "Standard" }).isChecked(),
    true,
  );
  assert.equal(
    await fieldGroupPreview.evaluate(
      (element) => element.scrollWidth <= element.clientWidth + 1,
    ),
    true,
  );

  await clientNavigate("combo-box");
  const comboPreview = page.locator("#combo-box-preview");
  const comboInputs = comboPreview.getByRole("combobox");
  assert.equal(await comboInputs.count(), 3);
  const localCombo = comboInputs.nth(0);
  await localCombo.fill("Co");
  const localList = page.locator(
    ".cj-combo-box__list:not([hidden]) [role=option]",
  );
  assert.deepEqual(await localList.allTextContents(), [
    "Colorado",
    "Connecticut",
  ]);
  await localList.filter({ hasText: "Colorado" }).click();
  assert.equal(await localCombo.inputValue(), "Colorado");
  assert.equal(
    await comboPreview
      .locator('input[type="hidden"][name="localState"]')
      .inputValue(),
    "co",
  );
  const remoteCombo = comboInputs.nth(1);
  await comboPreview.locator(".remote-combo-box-target button").click();
  await page.waitForFunction(
    () =>
      document.querySelectorAll(
        ".cj-combo-box__list:not([hidden]) [role=option]",
      ).length === 10,
  );
  await remoteCombo.fill("Tex");
  await page.waitForFunction(
    () =>
      document
        .querySelector(".cj-combo-box__list:not([hidden]) [role=option]")
        ?.textContent.trim() === "Texas",
  );
  await page.locator(".cj-combo-box__list:not([hidden]) [role=option]").click();
  assert.equal(await remoteCombo.inputValue(), "Texas");
  const detailedCombo = comboInputs.nth(2);
  await comboPreview.locator(".detailed-combo-box-target button").click();
  const detailedOption = page
    .locator(".cj-combo-box__list:not([hidden]) [role=option]")
    .first();
  assert.equal(await detailedOption.innerText(), "Alabama (AL)");
  assert.equal(
    await detailedOption.getAttribute("title"),
    "Alabama: The Heart of Dixie",
  );
  await detailedCombo.press("Escape");
  assert.equal(
    await comboPreview.evaluate(
      (element) => element.scrollWidth <= element.clientWidth + 1,
    ),
    true,
  );

  await clientNavigate("tag-field");
  const tagPreview = page.locator("#tag-field-preview");
  const tagInputs = tagPreview.getByRole("combobox");
  assert.equal(await tagInputs.count(), 2);
  const stateTags = tagPreview.locator(
    ".tag-field-options-target .cj-tag-field__tag",
  );
  assert.deepEqual(await stateTags.allTextContents(), ["California"]);
  await tagInputs.nth(0).click();
  const tagOptions = page.locator(
    ".cj-tag-field__list:not([hidden]) [role=option]",
  );
  assert.equal(
    (await tagOptions.allTextContents()).includes("California"),
    false,
  );
  await tagOptions.filter({ hasText: "Colorado" }).click();
  assert.deepEqual(await stateTags.allTextContents(), [
    "California",
    "Colorado",
  ]);
  assert.deepEqual(
    await tagPreview
      .locator('input[type="hidden"][name="states"]')
      .evaluateAll((fields) => fields.map((field) => field.value)),
    ["ca", "co"],
  );
  assert.equal(
    await tagPreview.locator(".selected-states-output output").innerText(),
    "California, Colorado",
  );
  await stateTags.nth(0).locator(".cj-tag-field__remove").click();
  assert.deepEqual(await stateTags.allTextContents(), ["Colorado"]);
  const customTagInput = tagInputs.nth(1);
  await customTagInput.fill("Berlin");
  await customTagInput.press("Enter");
  assert.deepEqual(
    await tagPreview
      .locator(".create-tag-field-target .cj-tag-field__tag")
      .allTextContents(),
    ["New York", "Berlin"],
  );
  assert.equal(
    await tagPreview.locator(".selected-locations-output output").innerText(),
    "New York, Berlin",
  );
  assert.equal(
    await tagPreview.locator(".selected-states-output output").innerText(),
    "Colorado",
  );
  await customTagInput.press("Backspace");
  assert.equal(
    await tagPreview
      .locator(".create-tag-field-target .cj-tag-field__tag")
      .nth(1)
      .getAttribute("data-active"),
    "",
  );
  await customTagInput.press("Backspace");
  assert.deepEqual(
    await tagPreview
      .locator(".create-tag-field-target .cj-tag-field__tag")
      .allTextContents(),
    ["New York"],
  );
  assert.equal(
    await tagPreview.locator(".selected-locations-output output").innerText(),
    "New York",
  );
  assert.equal(
    await tagPreview.evaluate(
      (element) => element.scrollWidth <= element.clientWidth + 1,
    ),
    true,
  );

  await clientNavigate("upload-progress");
  const uploadPreview = page.locator("#upload-progress-preview");
  const uploadWidths = await uploadPreview.evaluate((preview) => {
    const control = preview.querySelector(".cj-file-field__control");
    const progress = preview.querySelector(".cj-upload-field__progress");

    return {
      control: control?.getBoundingClientRect().width,
      progress: progress?.getBoundingClientRect().width,
    };
  });
  assert.equal(uploadWidths.control, uploadWidths.progress);

  await clientNavigate("form-examples");
  const formExampleLayout = await page
    .locator("#form-examples-preview .form-example-panel")
    .evaluate((panel) => {
      const panelBounds = panel.getBoundingClientRect();
      const body = panel.querySelector(":scope > .cj-panel__body");
      const fieldset = panel.querySelector(".cj-fieldset");
      const label = panel.querySelector(".cj-field__label");
      const fieldsetBounds = fieldset?.getBoundingClientRect();
      const bodyStyle = body ? getComputedStyle(body) : null;

      return {
        panelWidth: panelBounds.width,
        bodyPadding: bodyStyle?.padding,
        fieldsetLeftInset: fieldsetBounds?.left - panelBounds.left,
        fieldsetRightInset: panelBounds.right - (fieldsetBounds?.right ?? 0),
        labelAlignment: label ? getComputedStyle(label).textAlign : null,
      };
    });
  assert.deepEqual(formExampleLayout, {
    panelWidth: 355,
    bodyPadding: "14px",
    fieldsetLeftInset: 15,
    fieldsetRightInset: 15,
    labelAlignment: "right",
  });
  const requiredField = page
    .locator("#form-examples-preview .form-example-panel .cj-field")
    .first();
  const requiredInput = requiredField.locator(".cj-field__input");
  assert.deepEqual(
    await requiredField.evaluate((field) => {
      const input = field.querySelector(".cj-field__input");
      const label = field.querySelector(".cj-field__label");
      const inputStyle = getComputedStyle(input);
      const iconStyle = getComputedStyle(field, "::after");
      return {
        invalid: input.matches(":invalid"),
        invalidLine: inputStyle.backgroundImage.includes("width='4'"),
        icon: iconStyle.backgroundImage.includes("width='16'"),
        iconWidth: iconStyle.width,
        labelColor: getComputedStyle(label).color,
      };
    }),
    {
      invalid: true,
      invalidLine: true,
      icon: true,
      iconWidth: "16px",
      labelColor: "rgb(0, 0, 0)",
    },
  );
  await requiredInput.focus();
  assert.deepEqual(
    await requiredInput.evaluate((input) => {
      const style = getComputedStyle(input);
      return {
        borderColor: style.borderColor,
        invalidLine: style.backgroundImage.includes("width='4'"),
      };
    }),
    { borderColor: "rgb(126, 173, 217)", invalidLine: true },
  );
  await requiredInput.fill("sercan");
  assert.equal(
    await requiredInput.evaluate((input) =>
      getComputedStyle(input).backgroundImage.includes("width='4'"),
    ),
    false,
  );

  await clientNavigate("repeatable-fields");
  assert.deepEqual(
    await page
      .locator("#repeatable-fields-preview .repeatable-form-panel")
      .evaluate((panel) => {
        const panelBounds = panel.getBoundingClientRect();
        const body = panel.querySelector(":scope > .cj-panel__body");
        const form = body.querySelector(":scope > .cj-form");
        const repeatable = form.querySelector(".cj-repeatable-field");
        const repeatableLabel = repeatable.querySelector(".cj-field__label");
        const repeatableInput = repeatable.querySelector(
          ".cj-repeatable__input",
        );
        const formBounds = form.getBoundingClientRect();
        const labelBounds = repeatableLabel.getBoundingClientRect();
        const inputBounds = repeatableInput.getBoundingClientRect();
        return {
          panelWidth: panelBounds.width,
          panelMinHeight: getComputedStyle(panel).minHeight,
          panelMeetsMinimumHeight: panelBounds.height >= 200,
          bodyPadding: getComputedStyle(body).padding,
          repeatableLabelTopDelta: labelBounds.top - inputBounds.top,
          formLeftInset: formBounds.left - panelBounds.left,
          formRightInset: panelBounds.right - formBounds.right,
        };
      }),
    {
      panelWidth: 400,
      panelMinHeight: "200px",
      panelMeetsMinimumHeight: true,
      bodyPadding: "5px",
      repeatableLabelTopDelta: 0,
      formLeftInset: 6,
      formRightInset: 6,
    },
  );

  await clientNavigate("form-validation");
  const validationPreview = page.locator("#form-validation-preview");
  assert.equal(
    await validationPreview.locator(".cj-panel__title").innerText(),
    "Account Registration",
  );
  assert.deepEqual(
    await validationPreview
      .locator("input")
      .evaluateAll((inputs) => inputs.map((input) => input.type)),
    ["text", "email", "password", "password", "checkbox"],
  );
  assert.equal(
    await validationPreview
      .locator('[name="username"]')
      .evaluate((input) =>
        getComputedStyle(input).backgroundImage.includes("width='4'"),
      ),
    false,
  );
  assert.deepEqual(
    await validationPreview.evaluate((preview) => {
      const formBody = preview.querySelector(".validation-form__body");
      const details = preview.querySelector("[data-validation-details]");
      const formBounds = formBody.getBoundingClientRect();
      const detailsBounds = details.getBoundingClientRect();
      const overlaps = !(
        detailsBounds.right <= formBounds.left ||
        detailsBounds.left >= formBounds.right ||
        detailsBounds.bottom <= formBounds.top ||
        detailsBounds.top >= formBounds.bottom
      );
      return { overlaps, placement: details.dataset.placement };
    }),
    { overlaps: false, placement: "right" },
  );
  await validationPreview.locator('[name="username"]').fill("sercan");
  await validationPreview.locator('[name="email"]').fill("test@example.com");
  await validationPreview.locator('[name="password"]').fill("password1");
  await validationPreview.locator('[name="confirmPassword"]').fill("password1");
  await validationPreview.locator('[name="acceptTerms"]').check();
  assert.equal(
    await validationPreview.locator("[data-validation-status]").innerText(),
    "Form is valid",
  );
  assert.equal(
    await validationPreview.locator("[data-validation-submit]").isDisabled(),
    false,
  );
  await validationPreview.locator('[name="confirmPassword"]').fill("different");
  assert.equal(
    await validationPreview.locator("[data-validation-status]").innerText(),
    "Form has errors",
  );
  assert.equal(
    await validationPreview.locator("[data-validation-details]").isVisible(),
    true,
  );
  assert.match(
    await validationPreview.locator("[data-validation-errors]").innerText(),
    /Passwords must match/,
  );

  await page.setViewportSize({ width: 390, height: 844 });
  await clientNavigate("form-validation");
  assert.deepEqual(
    await page.locator("#form-validation-preview").evaluate((preview) => {
      const formBody = preview.querySelector(".validation-form__body");
      const details = preview.querySelector("[data-validation-details]");
      const code = document.querySelector("#form-validation-code");
      const formBounds = formBody.getBoundingClientRect();
      const detailsBounds = details.getBoundingClientRect();
      const codeBounds = code.getBoundingClientRect();
      const overlaps = !(
        detailsBounds.right <= formBounds.left ||
        detailsBounds.left >= formBounds.right ||
        detailsBounds.bottom <= formBounds.top ||
        detailsBounds.top >= formBounds.bottom
      );
      return {
        overlaps,
        overlapsCode: detailsBounds.bottom > codeBounds.top,
        placement: details.dataset.placement,
      };
    }),
    { overlaps: false, overlapsCode: false, placement: "bottom" },
  );
  await page.goto(`${baseURL}/docs/work-list/`, { waitUntil: "networkidle" });
  const mobileToggle = page.locator("[data-gallery-nav-toggle]");
  const mobileSidebar = page.locator("#navigation");
  const sidebarDisplay = () =>
    mobileSidebar.evaluate((element) => getComputedStyle(element).display);
  assert.equal(await sidebarDisplay(), "none");
  await mobileToggle.click();
  assert.equal(await mobileToggle.getAttribute("aria-expanded"), "true");
  assert.equal(await sidebarDisplay(), "flex");
  await mobileToggle.click();
  assert.equal(await mobileToggle.getAttribute("aria-expanded"), "false");
  assert.equal(await sidebarDisplay(), "none");
  await mobileToggle.click();
  const buttonsGroup = mobileSidebar.locator('[data-cj-tree-id="buttons"]');
  assert.equal(await buttonsGroup.getAttribute("data-cj-open"), null);
  await buttonsGroup
    .locator(":scope > [data-cj-tree-row] [data-cj-tree-expander]")
    .click();
  await mobileSidebar.locator('a[href="/docs/basic-buttons/"]').click();
  await page.waitForURL("**/docs/basic-buttons/");
  await page.waitForFunction(
    () =>
      document
        .querySelector("[data-gallery-nav-toggle]")
        ?.getAttribute("aria-expanded") === "false",
  );
  assert.equal(await mobileToggle.getAttribute("aria-expanded"), "false");
  assert.equal(await sidebarDisplay(), "none");
  await mobileToggle.click();
  assert.equal(await sidebarDisplay(), "flex");

  assert.deepEqual(errors, [], `browser errors: ${errors.join(", ")}`);
  console.log(
    "Client navigation lifecycle verified across component families.",
  );
} finally {
  await browser?.close();
  server?.kill();
}
