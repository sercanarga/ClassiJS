const normalizeColor = (value) => {
  const color = String(value || "")
    .trim()
    .replace(/^#/, "")
    .toUpperCase();
  return /^[0-9A-F]{6}$/.test(color) ? color : "";
};

const colorEvent = (root, value) =>
  new root.ownerDocument.defaultView.CustomEvent("cj-color-change", {
    bubbles: true,
    detail: { color: value, value: value ? `#${value}` : "" },
  });

export function createColorPicker(root) {
  if (root.dataset.colorPickerReady === "true") return;
  const document = root.ownerDocument;
  const view = document.defaultView;
  const abort = new view.AbortController();
  const { signal } = abort;
  const input = root.querySelector("[data-color-input]");
  const items = () => [...root.querySelectorAll("[data-color]")];
  let value = normalizeColor(root.dataset.value);
  let columns = Math.max(1, Number(root.dataset.columns) || 8);

  function render() {
    const disabled = root.getAttribute("aria-disabled") === "true";
    const swatches = items();
    const selectedIndex = swatches.findIndex(
      (item) => item.dataset.color === value,
    );
    swatches.forEach((item, index) => {
      const selected = index === selectedIndex;
      item.classList.toggle("cj-color-picker__item--selected", selected);
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = disabled
        ? -1
        : selected || (selectedIndex < 0 && index === 0)
          ? 0
          : -1;
    });
    root.dataset.value = value;
    root.dataset.columns = String(columns);
    root.style.setProperty("--cj-color-picker-columns", String(columns));
    root.setAttribute("aria-colcount", String(columns));
    root.setAttribute(
      "aria-rowcount",
      String(Math.ceil(swatches.length / columns)),
    );
    if (input) input.value = value ? `#${value}` : "";
  }

  function select(nextValue, notify = true) {
    const color = normalizeColor(nextValue);
    if (!color || !items().some((item) => item.dataset.color === color)) return;
    const changed = color !== value;
    value = color;
    render();
    if (notify && (changed || root.hasAttribute("data-allow-reselect"))) {
      if (input) {
        input.dispatchEvent(new view.Event("input", { bubbles: true }));
        input.dispatchEvent(new view.Event("change", { bubbles: true }));
      }
      root.dispatchEvent(colorEvent(root, value));
    }
  }

  root.addEventListener(
    "click",
    (event) => {
      const item = event.target.closest("[data-color]");
      if (
        !item ||
        !root.contains(item) ||
        root.getAttribute("aria-disabled") === "true"
      )
        return;
      select(item.dataset.color);
    },
    { signal },
  );
  root.addEventListener(
    "keydown",
    (event) => {
      const item = event.target.closest("[data-color]");
      if (!item || root.getAttribute("aria-disabled") === "true") return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        select(item.dataset.color);
        return;
      }
      const swatches = items();
      const index = swatches.indexOf(item);
      const movement = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -columns,
        ArrowDown: columns,
      }[event.key];
      const next =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? swatches.length - 1
            : movement == null
              ? index
              : Math.max(0, Math.min(swatches.length - 1, index + movement));
      if (
        next === index ||
        (movement == null && !["Home", "End"].includes(event.key))
      )
        return;
      event.preventDefault();
      swatches[next]?.focus();
    },
    { signal },
  );

  const controller = {
    setValue(nextValue) {
      if (!nextValue) {
        value = "";
        render();
      } else select(nextValue, false);
    },
    destroy() {
      abort.abort();
      delete root.dataset.colorPickerReady;
    },
  };
  root.addEventListener(
    "cj-color-options",
    (event) => {
      const options = event.detail || {};
      if ("value" in options) controller.setValue(options.value);
      if ("name" in options && input) input.name = options.name;
      if ("label" in options) root.setAttribute("aria-label", options.label);
      if ("columns" in options) {
        const nextColumns = Number(options.columns);
        if (Number.isFinite(nextColumns) && nextColumns > 0)
          columns = Math.floor(nextColumns);
      }
      if ("allowReselect" in options)
        root.toggleAttribute("data-allow-reselect", options.allowReselect);
      if ("disabled" in options) {
        if (options.disabled) root.setAttribute("aria-disabled", "true");
        else root.removeAttribute("aria-disabled");
      }
      render();
    },
    { signal },
  );
  root.dataset.colorPickerReady = "true";
  render();
  return controller;
}

export function initColorPickers(root = document) {
  const controllers = [...root.querySelectorAll("[data-color-picker]")]
    .map(createColorPicker)
    .filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}
