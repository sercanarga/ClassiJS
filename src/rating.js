const controllers = new WeakMap();

const finite = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export function createRating(root) {
  if (!root || controllers.has(root)) return controllers.get(root) ?? null;
  const input = root.querySelector("[data-rating-value]");
  const itemsRoot = root.querySelector(".cj-rating__items");
  const view = root.ownerDocument.defaultView;
  if (!input || !itemsRoot || !view) return null;
  const document = root.ownerDocument;
  const abort = new view.AbortController();
  const { signal } = abort;
  let max = Math.max(1, Math.floor(finite(root.dataset.cjMax, 5)));
  let allowClear = root.dataset.cjAllowClear === "true";
  let disabled = itemsRoot.getAttribute("aria-disabled") === "true";
  let value = Math.min(max, Math.max(0, finite(root.dataset.cjValue, 0)));
  let tracking = -1;
  const items = () => [...itemsRoot.querySelectorAll("[data-rating]")];
  let base = itemsRoot.querySelector(".cj-rating__base");
  let fill = itemsRoot.querySelector(".cj-rating__value");
  const ensureVisuals = () => {
    if (!base) {
      base = document.createElement("span");
      base.className = "cj-rating__base";
      base.setAttribute("aria-hidden", "true");
      itemsRoot.prepend(base);
    }
    if (!fill) {
      fill = document.createElement("span");
      fill.className = "cj-rating__value";
      fill.setAttribute("aria-hidden", "true");
      base.after(fill);
    }
  };
  const createItem = (index) => {
    const item = document.createElement("button");
    item.className = "cj-rating__item";
    item.type = "button";
    item.setAttribute("role", "radio");
    item.dataset.rating = String(index);
    item.textContent = "☆";
    return item;
  };
  const ensureItems = () => {
    const current = items();
    if (current.length === max) return;
    const fragment = document.createDocumentFragment();
    for (let index = 1; index <= max; index += 1)
      fragment.append(current[index - 1] || createItem(index));
    current.forEach((item) => item.remove());
    itemsRoot.append(fragment);
  };
  const render = () => {
    ensureItems();
    ensureVisuals();
    value = Math.min(max, value);
    tracking = tracking < 0 ? -1 : Math.min(max, tracking);
    const shown = tracking >= 0 ? tracking : value;
    root.style.setProperty("--cj-rating-value", String(shown));
    base.textContent = "☆".repeat(max);
    fill.textContent = "★".repeat(max);
    fill.style.width = `${(shown / max) * 100}%`;
    itemsRoot.style.width = `${max * 15}px`;
    input.value = String(value);
    itemsRoot.setAttribute("aria-disabled", String(disabled));
    items().forEach((item, index) => {
      const rating = index + 1;
      item.dataset.rating = String(rating);
      item.style.insetInlineStart = `${((rating - 1) / max) * 100}%`;
      item.style.width = `${100 / max}%`;
      item.setAttribute("aria-label", `${rating} of ${max}`);
      item.setAttribute("aria-checked", String(rating === value));
      item.textContent = rating <= shown ? "★" : "☆";
      item.toggleAttribute("data-selected", rating <= value);
      item.toggleAttribute(
        "data-tracking",
        tracking >= 0 && rating <= tracking,
      );
      item.disabled = disabled;
    });
  };
  const setValue = (next, { notify = true } = {}) => {
    const bounded = Math.min(max, Math.max(0, finite(next, 0)));
    value = allowClear && bounded === value ? 0 : bounded;
    render();
    if (notify) {
      input.dispatchEvent(new view.Event("input", { bubbles: true }));
      input.dispatchEvent(new view.Event("change", { bubbles: true }));
      root.dispatchEvent(
        new view.CustomEvent("cj-rating-change", {
          bubbles: true,
          detail: { value },
        }),
      );
    }
  };
  root.addEventListener(
    "pointerover",
    (event) => {
      const item = event.target.closest?.("[data-rating]");
      if (!item || disabled) return;
      tracking = Number(item.dataset.rating);
      render();
    },
    { signal },
  );
  root.addEventListener(
    "click",
    (event) => {
      const item = event.target.closest?.("[data-rating]");
      if (item && !disabled) setValue(item.dataset.rating);
    },
    { signal },
  );
  root.addEventListener(
    "pointerleave",
    () => {
      tracking = -1;
      render();
    },
    { signal },
  );
  root.addEventListener(
    "keydown",
    (event) => {
      if (
        disabled ||
        !["ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp", "+", "-"].includes(
          event.key,
        )
      )
        return;
      event.preventDefault();
      const decrement = ["ArrowLeft", "ArrowDown", "-"].includes(event.key);
      setValue(value + (decrement ? -1 : 1));
      items()[Math.max(0, value - 1)]?.focus();
    },
    { signal },
  );
  root.addEventListener(
    "cj-rating-options",
    (event) => {
      const options = event.detail || {};
      if ("max" in options)
        max = Math.max(1, Math.floor(finite(options.max, max)));
      if ("allowClear" in options) allowClear = Boolean(options.allowClear);
      if ("disabled" in options) disabled = Boolean(options.disabled);
      if ("value" in options) setValue(options.value, { notify: false });
      else render();
    },
    { signal },
  );
  render();
  const controller = {
    value: () => value,
    setValue,
    destroy() {
      abort.abort();
      controllers.delete(root);
    },
  };
  controllers.set(root, controller);
  return controller;
}

export function initRatings(root = document) {
  const elements = [...root.querySelectorAll("[data-cj-rating]")];
  if (root.nodeType === 1 && root.matches("[data-cj-rating]"))
    elements.unshift(root);
  const initialized = [...new Set(elements)].map(createRating).filter(Boolean);
  return () => initialized.forEach((controller) => controller.destroy());
}
