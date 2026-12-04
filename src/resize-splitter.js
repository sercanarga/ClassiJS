const instances = new WeakMap();

const regionBefore = (splitter) => {
  let region = splitter.previousElementSibling;
  while (region && !region.matches("[data-cj-resizable-region]"))
    region = region.previousElementSibling;
  return region;
};

const regionAfter = (splitter) => {
  let region = splitter.nextElementSibling;
  while (region && !region.matches("[data-cj-resizable-region]"))
    region = region.nextElementSibling;
  return region;
};

const limits = (region, fallbackMax = Infinity) => ({
  min: Number(region?.dataset.cjMinSize) || 0,
  max: Number(region?.dataset.cjMaxSize) || fallbackMax,
});

export function createResizeSplitter(splitter) {
  if (!splitter?.matches?.("[data-cj-resize-splitter]"))
    throw new TypeError("createResizeSplitter expects a resize splitter");
  const existing = instances.get(splitter);
  if (existing) return existing;
  const view = splitter.ownerDocument.defaultView;
  const abort = new view.AbortController();
  const usesInlineAxis = () =>
    view.getComputedStyle(splitter.parentElement).flexDirection === "row";
  let step = Math.max(1, Number(splitter.dataset.cjResizeStep) || 10);
  const toggle = splitter.querySelector("[data-cj-resize-collapse]");
  const disclosure = regionBefore(splitter)?.querySelector(
    ":scope > details.cj-panel--collapsible",
  );
  let savedSize;

  const regions = () => [regionBefore(splitter), regionAfter(splitter)];
  const sizeOf = (region) => {
    const rect = region.getBoundingClientRect();
    return usesInlineAxis() ? rect.width : rect.height;
  };
  const applySize = (region, size) => {
    region.style.flex = `0 0 ${Math.max(0, size)}px`;
  };
  const updateValue = () => {
    const [before] = regions();
    if (!before) return;
    splitter.setAttribute("aria-valuenow", String(Math.round(sizeOf(before))));
  };
  const resizeBy = (delta, notify = true) => {
    const [before, after] = regions();
    if (
      !before ||
      !after ||
      before.classList.contains("cj-resizable-region--collapsed")
    )
      return false;
    const beforeSize = sizeOf(before);
    const afterSize = sizeOf(after);
    const beforeLimits = limits(before, beforeSize + afterSize);
    const afterLimits = limits(after, beforeSize + afterSize);
    const minimumDelta = Math.max(
      beforeLimits.min - beforeSize,
      afterSize - afterLimits.max,
    );
    const maximumDelta = Math.min(
      beforeLimits.max - beforeSize,
      afterSize - afterLimits.min,
    );
    const applied = Math.min(maximumDelta, Math.max(minimumDelta, delta));
    if (!applied) return false;
    applySize(before, beforeSize + applied);
    applySize(after, afterSize - applied);
    updateValue();
    if (notify)
      splitter.dispatchEvent(
        new view.CustomEvent("cj-resize", {
          bubbles: true,
          detail: { before, after, size: beforeSize + applied },
        }),
      );
    return true;
  };
  const setCollapsed = (collapsed) => {
    const [before] = regions();
    if (!before) return false;
    const next = Boolean(collapsed);
    if (before.classList.contains("cj-resizable-region--collapsed") === next)
      return false;
    if (next) savedSize = sizeOf(before);
    before.classList.toggle("cj-resizable-region--collapsed", next);
    before.toggleAttribute("inert", next);
    before.setAttribute("aria-hidden", String(next));
    if (disclosure && disclosure.open === next) disclosure.open = !next;
    if (!next) {
      before.removeAttribute("aria-hidden");
      if (savedSize) applySize(before, savedSize);
    }
    if (toggle) {
      toggle.setAttribute("aria-expanded", String(!next));
      const action = next ? "Expand" : "Collapse";
      toggle.setAttribute(
        "aria-label",
        `${action} ${splitter.getAttribute("aria-label")}`,
      );
    }
    updateValue();
    return true;
  };

  splitter.addEventListener(
    "pointerdown",
    (event) => {
      if (event.target.closest("button") || event.button !== 0) return;
      const start = usesInlineAxis() ? event.clientX : event.clientY;
      let previous = start;
      splitter.setPointerCapture?.(event.pointerId);
      splitter.classList.add("cj-resize-splitter--dragging");
      const move = (moveEvent) => {
        const current = usesInlineAxis()
          ? moveEvent.clientX
          : moveEvent.clientY;
        resizeBy(current - previous);
        previous = current;
      };
      const finish = () => {
        splitter.classList.remove("cj-resize-splitter--dragging");
        view.removeEventListener("pointermove", move);
        view.removeEventListener("pointerup", finish);
        view.removeEventListener("pointercancel", finish);
      };
      view.addEventListener("pointermove", move);
      view.addEventListener("pointerup", finish, { once: true });
      view.addEventListener("pointercancel", finish, { once: true });
      event.preventDefault();
    },
    { signal: abort.signal },
  );
  splitter.addEventListener(
    "keydown",
    (event) => {
      const backward = usesInlineAxis() ? "ArrowLeft" : "ArrowUp";
      const forward = usesInlineAxis() ? "ArrowRight" : "ArrowDown";
      if (![backward, forward].includes(event.key)) return;
      event.preventDefault();
      resizeBy(event.key === backward ? -step : step);
    },
    { signal: abort.signal },
  );
  toggle?.addEventListener(
    "click",
    () => {
      const [before] = regions();
      setCollapsed(
        !before?.classList.contains("cj-resizable-region--collapsed"),
      );
    },
    { signal: abort.signal },
  );
  disclosure?.addEventListener("toggle", () => setCollapsed(!disclosure.open), {
    signal: abort.signal,
  });
  splitter.addEventListener(
    "cj-resize-splitter-options",
    (event) => {
      const options = event.detail || {};
      if ("label" in options) {
        splitter.setAttribute("aria-label", String(options.label));
        const action =
          toggle?.getAttribute("aria-expanded") === "false"
            ? "Expand"
            : "Collapse";
        toggle?.setAttribute("aria-label", `${action} ${options.label}`);
      }
      if ("orientation" in options) {
        const orientation = String(options.orientation);
        splitter.setAttribute("aria-orientation", orientation);
        splitter.classList.toggle(
          "cj-resize-splitter--vertical",
          orientation === "vertical",
        );
        splitter.classList.toggle(
          "cj-resize-splitter--horizontal",
          orientation === "horizontal",
        );
      }
      if ("step" in options) step = Math.max(1, Number(options.step) || 10);
      if ("collapsible" in options && toggle)
        toggle.hidden = !options.collapsible;
    },
    { signal: abort.signal },
  );
  updateValue();

  const instance = {
    resizeBy,
    setCollapsed,
    destroy() {
      abort.abort();
      instances.delete(splitter);
    },
  };
  instances.set(splitter, instance);
  return instance;
}

export function initResizeSplitters(root = document) {
  const controllers = [
    ...root.querySelectorAll("[data-cj-resize-splitter]"),
  ].map(createResizeSplitter);
  return () => controllers.forEach((controller) => controller.destroy());
}
