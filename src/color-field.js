const normalizeColor = (value) => {
  const color = String(value || "")
    .trim()
    .replace(/^#/, "")
    .toUpperCase();
  return /^(?:[0-9A-F]{6}|[0-9A-F]{8})$/.test(color) ? `#${color}` : "";
};

export function createColorField(root) {
  if (root.dataset.colorFieldReady === "true") return;
  const input = root.querySelector("[data-color-field-input]");
  const trigger = root.querySelector("[data-color-field-trigger]");
  const swatch = root.querySelector("[data-color-field-swatch]");
  const popup = root.querySelector("[data-color-field-popup]");
  const picker = popup?.querySelector("[data-color-field-picker]");
  const selector = popup?.querySelector("[data-color-field-selector]");
  const paletteView = popup?.querySelector("[data-color-field-palette-view]");
  const detailsView = popup?.querySelector("[data-color-field-details-view]");
  const detailsButton = popup?.querySelector("[data-color-field-details]");
  const actions = popup?.querySelector("[data-color-field-actions]");
  const apply = popup?.querySelector("[data-color-field-apply]");
  const cancel = popup?.querySelector("[data-color-field-cancel]");
  if (
    !input ||
    !trigger ||
    !swatch ||
    !popup ||
    !picker ||
    !selector ||
    !paletteView ||
    !detailsView ||
    !detailsButton ||
    !actions ||
    !apply ||
    !cancel
  )
    return;
  const document = root.ownerDocument;
  const view = document.defaultView;
  const abort = new view.AbortController();
  const { signal } = abort;
  const popupParent = popup.parentNode;
  const popupNext = popup.nextSibling;
  let previousDisabled;
  let detailsOpen = false;
  let pendingValue = normalizeColor(input.value) || "#000000";
  document.body.append(popup);

  function syncPicker() {
    picker.dispatchEvent(
      new view.CustomEvent("cj-color-options", {
        detail: { value: input.value.slice(0, 7) },
      }),
    );
  }

  function syncSelector() {
    selector.dispatchEvent(
      new view.CustomEvent("cj-color-selector-options", {
        detail: { value: pendingValue },
      }),
    );
  }

  function render() {
    const normalized = normalizeColor(input.value);
    const value = normalized || "#000000";
    if (!normalized) input.value = value;
    root.dataset.value = value;
    swatch.style.backgroundColor = value;
    trigger.disabled = input.disabled;
    trigger.setAttribute("aria-label", `${root.dataset.label}: ${value}`);
    if (previousDisabled !== input.disabled) {
      picker.dispatchEvent(
        new view.CustomEvent("cj-color-options", {
          detail: { disabled: input.disabled },
        }),
      );
      selector.dispatchEvent(
        new view.CustomEvent("cj-color-selector-options", {
          detail: { disabled: input.disabled },
        }),
      );
      detailsButton.disabled = input.disabled;
      apply.disabled = input.disabled;
      cancel.disabled = input.disabled;
      previousDisabled = input.disabled;
    }
    if (!popup.hidden && !detailsOpen) syncPicker();
    if (input.disabled) close();
  }

  function showDetails(show, { focus = false } = {}) {
    detailsOpen = Boolean(show);
    paletteView.hidden = detailsOpen;
    detailsView.hidden = !detailsOpen;
    actions.hidden = !detailsOpen;
    detailsButton.setAttribute("aria-expanded", String(detailsOpen));
    detailsButton.querySelector(".cj-button__content").textContent = detailsOpen
      ? "« Palette"
      : "Details »";
    popup.classList.toggle("cj-color-field__popup--details", detailsOpen);
    if (detailsOpen) {
      pendingValue = normalizeColor(input.value) || "#000000";
      syncSelector();
    } else {
      pendingValue = normalizeColor(input.value) || "#000000";
      swatch.style.backgroundColor = pendingValue;
    }
    if (!popup.hidden) {
      position();
      if (focus)
        (detailsOpen
          ? selector.querySelector("[data-color-map]")
          : picker.querySelector('[tabindex="0"]')
        )?.focus();
    }
  }

  function close({ focus = false } = {}) {
    if (popup.hidden) return;
    popup.hidden = true;
    showDetails(false);
    root.classList.remove("cj-color-field--open");
    trigger.setAttribute("aria-expanded", "false");
    if (focus) trigger.focus({ preventScroll: true });
  }

  function position(event) {
    if (popup.hidden) return;
    const bounds = trigger.getBoundingClientRect();
    const viewportWidth =
      document.documentElement.clientWidth || view.innerWidth;
    const viewportHeight =
      document.documentElement.clientHeight || view.innerHeight;
    if (
      !bounds.width ||
      !bounds.height ||
      bounds.bottom <= 0 ||
      bounds.top >= viewportHeight
    ) {
      close();
      return;
    }
    const scroller = event?.target;
    if (scroller instanceof view.HTMLElement && scroller.contains(trigger)) {
      const area = scroller.getBoundingClientRect();
      if (
        bounds.right <= area.left ||
        bounds.left >= area.right ||
        bounds.bottom <= area.top ||
        bounds.top >= area.bottom
      ) {
        close();
        return;
      }
    }
    const width = popup.offsetWidth;
    const height = popup.offsetHeight;
    const left = Math.round(
      Math.max(0, Math.min(bounds.left, viewportWidth - width)),
    );
    const below = viewportHeight - bounds.bottom + 1;
    const above = bounds.top + 1;
    const opensAbove = below < height && above > below;
    popup.toggleAttribute("data-above", opensAbove);
    popup.style.left = `${left}px`;
    popup.style.top = `${Math.round(
      opensAbove ? bounds.top - height + 1 : bounds.bottom - 1,
    )}px`;
  }

  function open() {
    if (input.disabled) return;
    document.querySelectorAll(".cj-color-field--open").forEach((field) => {
      if (field !== root)
        field.dispatchEvent(new view.CustomEvent("cj-color-field-close"));
    });
    showDetails(false);
    syncPicker();
    popup.hidden = false;
    root.classList.add("cj-color-field--open");
    trigger.setAttribute("aria-expanded", "true");
    position();
  }

  function setValue(nextValue, notify = true) {
    const value = normalizeColor(nextValue);
    if (!value) return;
    const changed = input.value.toUpperCase() !== value;
    input.value = value;
    render();
    if (notify && changed) {
      input.dispatchEvent(new view.Event("input", { bubbles: true }));
      input.dispatchEvent(new view.Event("change", { bubbles: true }));
      root.dispatchEvent(
        new view.CustomEvent("cj-color-field-change", {
          bubbles: true,
          detail: { value },
        }),
      );
    }
  }

  trigger.addEventListener("click", () => (popup.hidden ? open() : close()), {
    signal,
  });
  root.querySelector(".cj-color-field__label")?.addEventListener(
    "click",
    (event) => {
      event.preventDefault();
      trigger.click();
    },
    { signal },
  );
  trigger.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        if (!popup.hidden) {
          event.preventDefault();
          close();
        }
      } else if (event.key === "ArrowDown" && popup.hidden) {
        event.preventDefault();
        open();
        popup.querySelector('[tabindex="0"]')?.focus();
      }
    },
    { signal },
  );
  picker.addEventListener(
    "cj-color-change",
    (event) => {
      if (event.target === picker) {
        setValue(event.detail.value);
        close({ focus: true });
      }
    },
    { signal },
  );
  selector.addEventListener(
    "cj-color-selector-change",
    (event) => {
      if (event.target !== selector) return;
      pendingValue = normalizeColor(event.detail.value) || pendingValue;
      swatch.style.backgroundColor = pendingValue;
    },
    { signal },
  );
  detailsButton.addEventListener(
    "click",
    () => showDetails(!detailsOpen, { focus: true }),
    { signal },
  );
  apply.addEventListener(
    "click",
    () => {
      setValue(pendingValue);
      close({ focus: true });
    },
    { signal },
  );
  cancel.addEventListener("click", () => close({ focus: true }), { signal });
  input.addEventListener("input", render, { signal });
  input.addEventListener("change", render, { signal });
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!root.contains(event.target) && !popup.contains(event.target))
        close();
    },
    { signal },
  );
  document.addEventListener(
    "keydown",
    (event) => {
      if (
        event.key === "Escape" &&
        !popup.hidden &&
        popup.contains(event.target)
      ) {
        event.preventDefault();
        close({ focus: true });
      }
    },
    { signal },
  );
  document.addEventListener("scroll", position, { signal, capture: true });
  view.addEventListener("resize", position, { signal });
  root.addEventListener("cj-color-field-close", () => close(), { signal });
  root.addEventListener(
    "cj-color-field-options",
    (event) => {
      const options = event.detail || {};
      if ("value" in options) setValue(options.value, false);
      if ("name" in options) input.name = options.name;
      if ("label" in options) {
        root.dataset.label = options.label;
        root.querySelector(".cj-color-field__label").textContent =
          options.label;
        picker.dispatchEvent(
          new view.CustomEvent("cj-color-options", {
            detail: { label: `${options.label} palette` },
          }),
        );
        selector.dispatchEvent(
          new view.CustomEvent("cj-color-selector-options", {
            detail: { label: `${options.label} details` },
          }),
        );
        popup.setAttribute("aria-label", `${options.label} color picker`);
      }
      if ("disabled" in options) input.disabled = options.disabled;
      render();
    },
    { signal },
  );
  input.form?.addEventListener("reset", () => view.setTimeout(render, 0), {
    signal,
  });
  const observer = new view.MutationObserver(render);
  observer.observe(input, { attributes: true, attributeFilter: ["disabled"] });
  root.dataset.colorFieldReady = "true";
  render();
  return {
    open,
    close,
    setValue,
    destroy() {
      abort.abort();
      observer.disconnect();
      close();
      if (popupParent)
        popupParent.insertBefore(
          popup,
          popupNext?.parentNode === popupParent ? popupNext : null,
        );
      delete root.dataset.colorFieldReady;
    },
  };
}

export function initColorFields(root = document) {
  const fields = [...root.querySelectorAll("[data-color-field]")];
  if (root.nodeType === 1 && root.matches("[data-color-field]"))
    fields.unshift(root);
  const controllers = fields.map(createColorField).filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}
