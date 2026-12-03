const controllers = new WeakMap();

export function createSlider(root) {
  if (!root || controllers.has(root)) return controllers.get(root) ?? null;
  const input = root.querySelector('input[type="range"]');
  if (!input) return null;
  const output = root.querySelector("output");
  const view = root.ownerDocument.defaultView;
  const abort = new view.AbortController();
  const update = ({ notify = false } = {}) => {
    const min = Number(input.min) || 0;
    const max = Number(input.max) || 100;
    const value = Math.min(max, Math.max(min, Number(input.value) || 0));
    const percent = max === min ? 0 : ((value - min) / (max - min)) * 100;
    input.value = String(value);
    root.style.setProperty("--cj-slider-value", `${percent}%`);
    if (output) output.value = String(value);
    if (notify)
      root.dispatchEvent(
        new view.CustomEvent("cj-slider-change", {
          bubbles: true,
          detail: { value, percent },
        }),
      );
  };
  input.addEventListener("input", () => update({ notify: true }), {
    signal: abort.signal,
  });
  root.addEventListener(
    "cj-slider-options",
    (event) => {
      const options = event.detail || {};
      for (const key of ["min", "max", "step", "value"])
        if (key in options) input[key] = String(options[key]);
      if ("disabled" in options) input.disabled = Boolean(options.disabled);
      update();
    },
    { signal: abort.signal },
  );
  update();
  const controller = {
    value: () => Number(input.value),
    setValue(value, { notify = true } = {}) {
      input.value = String(value);
      update({ notify });
    },
    destroy() {
      abort.abort();
      controllers.delete(root);
    },
  };
  controllers.set(root, controller);
  return controller;
}

export function initSliders(root = document) {
  const elements = [...root.querySelectorAll("[data-cj-slider]")];
  if (root.nodeType === 1 && root.matches("[data-cj-slider]"))
    elements.unshift(root);
  const initialized = [...new Set(elements)].map(createSlider).filter(Boolean);
  return () => initialized.forEach((controller) => controller.destroy());
}
