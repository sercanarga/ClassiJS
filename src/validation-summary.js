const controllers = new WeakMap();

export function createValidationSummary(root) {
  if (!root || controllers.has(root)) return controllers.get(root) ?? null;
  const document = root.ownerDocument;
  const view = document.defaultView;
  const list = root.querySelector("[data-validation-errors]");
  if (!list || !view) return null;
  const abort = new view.AbortController();
  const statusVariant = root.dataset.cjValidationVariant === "status";
  const statusText = root.querySelector("[data-validation-status]");
  const details = root.querySelector("[data-validation-details]");
  const statusBar = root.closest(".cj-status-bar");
  const originalStatusMarginBottom = statusBar?.style.marginBottom ?? "";
  let form = null;
  let formAbort = null;
  let updateQueued = false;
  const reserveDetailsSpace = (height = 0) => {
    if (!statusBar) return;
    statusBar.style.marginBottom = height
      ? `${Math.ceil(height)}px`
      : originalStatusMarginBottom;
  };
  const fields = () =>
    form
      ? [...form.elements].filter(
          (field) => typeof field.checkValidity === "function",
        )
      : [];
  const positionDetails = () => {
    if (!details || details.hidden) return;
    const anchor = (statusBar ?? root).getBoundingClientRect();
    const bounds = details.getBoundingClientRect();
    const gap = 8;
    const viewportGap = 8;
    const availableRight = view.innerWidth - anchor.right - gap - viewportGap;
    const availableLeft = anchor.left - gap - viewportGap;
    let placement = "bottom";
    let left = Math.min(
      Math.max(viewportGap, anchor.left),
      view.innerWidth - bounds.width - viewportGap,
    );
    let top = anchor.bottom + gap;

    if (availableRight >= bounds.width) {
      placement = "right";
      left = anchor.right + gap;
      top = anchor.bottom - bounds.height;
    } else if (availableLeft >= bounds.width) {
      placement = "left";
      left = anchor.left - bounds.width - gap;
      top = anchor.bottom - bounds.height;
    }

    if (placement !== "bottom") {
      reserveDetailsSpace();
      top = Math.min(
        Math.max(viewportGap, top),
        view.innerHeight - bounds.height - viewportGap,
      );
    } else {
      reserveDetailsSpace(bounds.height + gap);
    }
    details.dataset.placement = placement;
    details.style.left = `${Math.round(left)}px`;
    details.style.top = `${Math.round(top)}px`;
  };
  const setStatus = (valid) => {
    if (!statusVariant) {
      root.hidden = valid;
      return;
    }
    root.hidden = false;
    root.dataset.cjValidationState = valid ? "valid" : "invalid";
    if (statusText)
      statusText.textContent = valid
        ? root.dataset.cjValidText || "Form is valid"
        : root.dataset.cjInvalidText || "Form has errors";
    if (details) {
      details.hidden = valid;
      if (!valid) view.requestAnimationFrame(positionDetails);
      else reserveDetailsSpace();
    }
    statusBar?.classList.remove(
      "cj-status-bar--ready",
      "cj-status-bar--busy",
      "cj-status-bar--success",
      "cj-status-bar--warning",
      "cj-status-bar--error",
    );
    statusBar?.classList.add(
      valid ? "cj-status-bar--success" : "cj-status-bar--error",
    );
  };
  const update = () => {
    if (!form) {
      list.replaceChildren();
      root.hidden = true;
      if (details) details.hidden = true;
      reserveDetailsSpace();
      return true;
    }
    const invalid = fields().filter((field) => !field.checkValidity());
    const fragment = document.createDocumentFragment();
    invalid.forEach((field, index) => {
      if (!field.id) field.id = `${form.id || "form"}-invalid-${index + 1}`;
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = `#${field.id}`;
      const label = (
        field.labels?.[0]?.textContent?.trim() ||
        field.name ||
        "Field"
      ).replace(/:\s*$/, "");
      link.textContent = `${label}: ${field.validationMessage}`;
      item.append(link);
      fragment.append(item);
      field.setAttribute("aria-invalid", "true");
    });
    fields()
      .filter((field) => field.checkValidity())
      .forEach((field) => field.removeAttribute("aria-invalid"));
    list.replaceChildren(fragment);
    const valid = invalid.length === 0;
    setStatus(valid);
    return valid;
  };
  const submit = (event) => {
    if (!update()) {
      event.preventDefault();
      root.hidden = false;
      list.querySelector("a")?.focus();
    }
  };
  const queueUpdate = () => {
    if (updateQueued) return;
    updateQueued = true;
    view.queueMicrotask(() => {
      updateQueued = false;
      update();
    });
  };
  const bindForm = (id) => {
    formAbort?.abort();
    form = id ? document.getElementById(String(id)) : null;
    if (!form) return update();
    formAbort = new view.AbortController();
    form.addEventListener("submit", submit, { signal: formAbort.signal });
    form.addEventListener("input", queueUpdate, { signal: formAbort.signal });
    form.addEventListener("change", queueUpdate, { signal: formAbort.signal });
    form.addEventListener("cj-validation-refresh", update, {
      signal: formAbort.signal,
    });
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
        root.dataset.cjInvalidText = String(options.title);
        const title = statusVariant ? statusText : root.querySelector("strong");
        if (
          title &&
          (!statusVariant || root.dataset.cjValidationState !== "valid")
        )
          title.textContent = String(options.title);
      }
      if ("validText" in options) {
        root.dataset.cjValidText = String(options.validText);
        if (
          statusText &&
          statusVariant &&
          root.dataset.cjValidationState === "valid"
        )
          statusText.textContent = String(options.validText);
      }
      if ("detailsTitle" in options) {
        const title = root.querySelector("[data-validation-details-title]");
        if (title) title.textContent = String(options.detailsTitle);
      }
    },
    { signal: abort.signal },
  );
  document.addEventListener("scroll", positionDetails, {
    signal: abort.signal,
    capture: true,
  });
  view.addEventListener("resize", positionDetails, { signal: abort.signal });
  bindForm(root.dataset.cjForm);
  const controller = {
    validate: update,
    setForm: bindForm,
    destroy() {
      abort.abort();
      formAbort?.abort();
      reserveDetailsSpace();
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
