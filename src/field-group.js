const inputsFor = (root, selector = "input, select, textarea, button") => [
  ...root.querySelectorAll(selector),
];

const normalizeGap = (value) => {
  const gap = String(value ?? "").trim();
  return /^\d+(?:\.\d+)?$/.test(gap) ? `${gap}px` : gap;
};

const applyLayout = (root, options = {}) => {
  if ("direction" in options) {
    const direction =
      options.direction === "vertical" ? "vertical" : "horizontal";
    root.dataset.cjDirection = direction;
    root.classList.toggle(
      "cj-field-container--vertical",
      direction === "vertical",
    );
  }
  if ("wrap" in options) {
    const wrap = Boolean(options.wrap);
    root.dataset.cjWrap = String(wrap);
    root.classList.toggle("cj-field-container--wrap", wrap);
  }
  if ("gap" in options) {
    const gap = normalizeGap(options.gap);
    if (gap) root.style.setProperty("--cj-field-group-gap", gap);
    else root.style.removeProperty("--cj-field-group-gap");
  }
  if ("label" in options) {
    const label = root.querySelector(":scope > .cj-field-container__label");
    if (label) label.textContent = String(options.label);
  }
};

export function createFieldContainer(root) {
  if (!(root instanceof root.ownerDocument.defaultView.HTMLElement)) return;
  const abort = new root.ownerDocument.defaultView.AbortController();
  const controls = inputsFor(root);
  const originalDisabled = new Map(
    controls.map((control) => [control, control.disabled]),
  );
  const setDisabled = (disabled) => {
    const next = Boolean(disabled);
    root.dataset.cjDisabled = String(next);
    root.classList.toggle("cj-field-container--disabled", next);
    root.setAttribute("aria-disabled", String(next));
    for (const control of controls)
      control.disabled = next || originalDisabled.get(control);
  };
  root.addEventListener(
    "cj-field-container-options",
    (event) => {
      const options = event.detail || {};
      applyLayout(root, options);
      if ("disabled" in options) setDisabled(options.disabled);
    },
    { signal: abort.signal },
  );
  setDisabled(root.dataset.cjDisabled === "true");
  return {
    setDisabled,
    destroy() {
      abort.abort();
      for (const [control, disabled] of originalDisabled)
        control.disabled = disabled;
    },
  };
}

export function initFieldContainers(root = document) {
  const initialized = [...root.querySelectorAll("[data-cj-field-container]")]
    .map(createFieldContainer)
    .filter(Boolean);
  return () => initialized.forEach((controller) => controller.destroy());
}

export function createChoiceGroup(root) {
  if (!(root instanceof root.ownerDocument.defaultView.HTMLElement)) return;
  const view = root.ownerDocument.defaultView;
  const abort = new view.AbortController();
  const { signal } = abort;
  const kind = root.dataset.cjChoiceGroup;
  const selector =
    kind === "radio"
      ? '.cj-radio > input[type="radio"]'
      : '.cj-checkbox > input[type="checkbox"]';
  const controls = inputsFor(root, selector);
  const originalDisabled = new Map(
    controls.map((control) => [control, control.disabled]),
  );
  const error = root.querySelector(":scope > .cj-choice-group__error");
  let required = root.dataset.cjRequired === "true";
  let disabled = root.dataset.cjDisabled === "true";
  let touched = false;

  const value = () => {
    const checked = controls.filter((control) => control.checked);
    return kind === "radio"
      ? (checked[0]?.value ?? "")
      : checked.map((control) => control.value);
  };
  const validate = ({ show = touched } = {}) => {
    const enabled = controls.filter((control) => !control.disabled);
    const valid =
      disabled || !required || enabled.some((control) => control.checked);
    for (const control of controls) control.setCustomValidity("");
    if (!valid && enabled[0])
      enabled[0].setCustomValidity(
        error?.textContent.trim() || "Choose an option.",
      );
    root.classList.toggle("cj-choice-group--invalid", show && !valid);
    root.setAttribute("aria-invalid", String(show && !valid));
    if (error) error.hidden = !show || valid;
    return valid;
  };
  const setDisabled = (nextDisabled) => {
    disabled = Boolean(nextDisabled);
    root.dataset.cjDisabled = String(disabled);
    root.classList.toggle("cj-choice-group--disabled", disabled);
    root.setAttribute("aria-disabled", String(disabled));
    for (const control of controls)
      control.disabled = disabled || originalDisabled.get(control);
    validate();
  };
  const setValue = (nextValue, options = {}) => {
    const values = new Set(
      Array.isArray(nextValue)
        ? nextValue.map(String)
        : [String(nextValue ?? "")],
    );
    for (const control of controls) control.checked = values.has(control.value);
    validate({ show: false });
    if (options.notify !== false) {
      root.dispatchEvent(
        new view.CustomEvent("cj-choice-group-change", {
          bubbles: true,
          detail: {
            value: value(),
            values: controls
              .filter((control) => control.checked)
              .map((control) => control.value),
          },
        }),
      );
    }
  };
  const setColumns = (columns) => {
    const next = Math.max(1, Math.floor(Number(columns) || 1));
    root.dataset.cjColumns = String(next);
    root.style.setProperty("--cj-choice-group-columns", String(next));
  };

  root.addEventListener(
    "change",
    (event) => {
      if (!controls.includes(event.target)) return;
      touched = true;
      validate();
      root.dispatchEvent(
        new view.CustomEvent("cj-choice-group-change", {
          bubbles: true,
          detail: {
            value: value(),
            values: controls
              .filter((control) => control.checked)
              .map((control) => control.value),
          },
        }),
      );
    },
    { signal },
  );
  root.addEventListener(
    "invalid",
    (event) => {
      if (!controls.includes(event.target)) return;
      touched = true;
      validate();
    },
    { capture: true, signal },
  );
  root.addEventListener(
    "cj-choice-group-options",
    (event) => {
      const options = event.detail || {};
      applyLayout(root, options);
      if ("columns" in options) setColumns(options.columns);
      if ("required" in options) {
        required = Boolean(options.required);
        root.dataset.cjRequired = String(required);
        root.setAttribute("aria-required", String(required));
      }
      if ("disabled" in options) setDisabled(options.disabled);
      if ("errorMessage" in options && error)
        error.textContent = String(options.errorMessage);
      validate();
    },
    { signal },
  );
  root
    .closest("form")
    ?.addEventListener(
      "reset",
      () => view.setTimeout(() => validate({ show: false })),
      { signal },
    );

  setColumns(root.dataset.cjColumns);
  setDisabled(disabled);
  validate({ show: false });
  return {
    value,
    setValue,
    validate: () => validate({ show: true }),
    setDisabled,
    destroy() {
      abort.abort();
      for (const [control, wasDisabled] of originalDisabled) {
        control.disabled = wasDisabled;
        control.setCustomValidity("");
      }
    },
  };
}

export function initChoiceGroups(root = document) {
  const initialized = [...root.querySelectorAll("[data-cj-choice-group]")]
    .map(createChoiceGroup)
    .filter(Boolean);
  return () => initialized.forEach((controller) => controller.destroy());
}
