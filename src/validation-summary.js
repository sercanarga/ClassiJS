const controllers = new WeakMap();

export function createValidationSummary(root) {
  if (!root || controllers.has(root)) return controllers.get(root) ?? null;
  const document = root.ownerDocument;
  const view = document.defaultView;
  const list = root.querySelector("[data-validation-errors]");
  if (!list || !view) return null;
  const abort = new view.AbortController();
  let form = null;
  let formAbort = null;
  const fields = () =>
    form
      ? [...form.elements].filter(
          (field) => typeof field.checkValidity === "function",
        )
      : [];
  const update = () => {
    if (!form) {
      list.replaceChildren();
      root.hidden = true;
      return true;
    }
    const invalid = fields().filter((field) => !field.checkValidity());
    const fragment = document.createDocumentFragment();
    invalid.forEach((field, index) => {
      if (!field.id) field.id = `${form.id || "form"}-invalid-${index + 1}`;
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = `#${field.id}`;
      const label =
        field.labels?.[0]?.textContent?.trim() || field.name || "Field";
      link.textContent = `${label}: ${field.validationMessage}`;
      item.append(link);
      fragment.append(item);
      field.setAttribute("aria-invalid", "true");
    });
    fields()
      .filter((field) => field.checkValidity())
      .forEach((field) => field.removeAttribute("aria-invalid"));
    list.replaceChildren(fragment);
    root.hidden = invalid.length === 0;
    return invalid.length === 0;
  };
  const submit = (event) => {
    if (!update()) {
      event.preventDefault();
      root.hidden = false;
      list.querySelector("a")?.focus();
    }
  };
  const bindForm = (id) => {
    formAbort?.abort();
    form = id ? document.getElementById(String(id)) : null;
    if (!form) return update();
    formAbort = new view.AbortController();
    form.addEventListener("submit", submit, { signal: formAbort.signal });
    form.addEventListener("input", update, { signal: formAbort.signal });
    update();
    return true;
  };
  root.addEventListener(
    "click",
    (event) => {
      const link = event.target.closest("a[href^='#']");
      if (!link) return;
      event.preventDefault();
      document.getElementById(link.hash.slice(1))?.focus();
    },
    { signal: abort.signal },
  );
  root.addEventListener(
    "cj-validation-summary-options",
    (event) => {
      const options = event.detail || {};
      if ("for" in options) {
        root.dataset.cjForm = String(options.for);
        bindForm(options.for);
      }
      if ("title" in options) {
        const title = root.querySelector("strong");
        if (title) title.textContent = String(options.title);
      }
    },
    { signal: abort.signal },
  );
  bindForm(root.dataset.cjForm);
  const controller = {
    validate: update,
    setForm: bindForm,
    destroy() {
      abort.abort();
      formAbort?.abort();
      controllers.delete(root);
    },
  };
  controllers.set(root, controller);
  return controller;
}

export function initValidationSummaries(root = document) {
  const elements = [...root.querySelectorAll("[data-cj-validation-summary]")];
  if (root.nodeType === 1 && root.matches("[data-cj-validation-summary]"))
    elements.unshift(root);
  const initialized = [...new Set(elements)]
    .map(createValidationSummary)
    .filter(Boolean);
  return () => initialized.forEach((controller) => controller.destroy());
}
