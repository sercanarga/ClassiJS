const controllers = new WeakMap();

export function createUploadField(root) {
  if (!root || controllers.has(root)) return controllers.get(root) ?? null;
  const input = root.querySelector('input[type="file"]');
  const name = root.querySelector("[data-upload-name]");
  const progress = root.querySelector('[role="progressbar"]');
  const bar = root.querySelector(".cj-upload-field__bar");
  const text = root.querySelector(".cj-upload-field__text");
  const view = root.ownerDocument.defaultView;
  if (!input || !progress || !view) return null;
  const abort = new view.AbortController();
  let value = Math.min(100, Math.max(0, Number(root.dataset.cjProgress) || 0));
  let emptyText = root.dataset.cjEmptyText || name?.textContent?.trim() || "";
  const update = (next = value, { notify = false } = {}) => {
    value = Math.min(100, Math.max(0, Number(next) || 0));
    progress.style.setProperty("--cj-progress-value", `${value}%`);
    progress.setAttribute("aria-valuenow", String(value));
    if (bar) bar.style.width = `${value}%`;
    if (text) text.textContent = `${Math.round(value)}%`;
    root.toggleAttribute("data-upload-complete", value >= 100);
    if (notify)
      root.dispatchEvent(
        new view.CustomEvent("cj-upload-progress", {
          bubbles: true,
          detail: { value, file: input.files?.[0] ?? null },
        }),
      );
  };
  input.addEventListener(
    "change",
    () => {
      if (name) name.textContent = input.files?.[0]?.name || emptyText;
      update(0, { notify: true });
      root.dispatchEvent(
        new view.CustomEvent("cj-upload-select", {
          bubbles: true,
          detail: { file: input.files?.[0] ?? null },
        }),
      );
    },
    { signal: abort.signal },
  );
  root.addEventListener(
    "cj-upload-options",
    (event) => {
      const options = event.detail || {};
      if ("progress" in options) update(options.progress);
      if ("disabled" in options) input.disabled = Boolean(options.disabled);
      if ("accept" in options) input.accept = String(options.accept);
      if ("multiple" in options) input.multiple = Boolean(options.multiple);
      if ("required" in options) input.required = Boolean(options.required);
      if ("emptyText" in options) {
        emptyText = String(options.emptyText);
        root.dataset.cjEmptyText = emptyText;
        if (name && !input.files?.length) name.textContent = emptyText;
      }
    },
    { signal: abort.signal },
  );
  update();
  const controller = {
    progress: () => value,
    setProgress: (next, options) =>
      update(next, { notify: options?.notify !== false }),
    reset() {
      input.value = "";
      if (name) name.textContent = emptyText;
      update(0);
    },
    destroy() {
      abort.abort();
      controllers.delete(root);
    },
  };
  controllers.set(root, controller);
  return controller;
}

export function initUploadFields(root = document) {
  const elements = [...root.querySelectorAll("[data-cj-upload]")];
  if (root.nodeType === 1 && root.matches("[data-cj-upload]"))
    elements.unshift(root);
  const initialized = [...new Set(elements)]
    .map(createUploadField)
    .filter(Boolean);
  return () => initialized.forEach((controller) => controller.destroy());
}
