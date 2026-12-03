const controllers = new WeakMap();

const parseValues = (value) => {
  if (Array.isArray(value)) return value.map(String);
  if (value == null || value === "") return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.map(String);
  } catch {}
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

const finite = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export function createMultiSelect(root) {
  if (!root || controllers.has(root)) return controllers.get(root) ?? null;
  const select = root.querySelector(":scope > select[multiple]");
  const view = root.ownerDocument.defaultView;
  if (!select || !view) return null;
  const document = root.ownerDocument;
  const abort = new view.AbortController();
  const { signal } = abort;
  const original = {
    tabindex: select.getAttribute("tabindex"),
    required: select.required,
  };
  const list = document.createElement("div");
  list.className = "cj-multi-select__list";
  list.tabIndex = select.disabled ? -1 : 0;
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-multiselectable", "true");
  const error = document.createElement("span");
  error.className = "cj-select__error cj-multi-select__error";
  error.id = `${select.id || "cj-multi-select"}-error`;
  error.setAttribute("role", "alert");
  error.hidden = true;
  root.append(list, error);
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  root.classList.add("cj-multi-select--enhanced");

  let anchor = -1;
  let active = -1;
  let dragged = -1;
  let minSelections = Math.max(
    select.required ? 1 : 0,
    finite(root.dataset.cjMinSelections, 0),
  );
  let maxSelections = Math.max(
    minSelections,
    finite(root.dataset.cjMaxSelections, Infinity),
  );
  let reorderable = root.dataset.cjReorderable === "true";

  const options = () => [...select.options];
  const selected = () => options().filter((option) => option.selected);
  const selectedValues = () => selected().map((option) => option.value);
  const enabled = (index) =>
    Boolean(select.options[index] && !select.options[index].disabled);
  const setError = (message = "") => {
    select.setCustomValidity(message);
    error.textContent = message;
    error.hidden = !message;
    list.setAttribute("aria-invalid", String(Boolean(message)));
    list.setAttribute("aria-describedby", message ? error.id : "");
  };
  const validate = ({ show = false } = {}) => {
    const count = selected().length;
    const message =
      count < minSelections
        ? `Select at least ${minSelections} item${minSelections === 1 ? "" : "s"}.`
        : count > maxSelections
          ? `Select no more than ${maxSelections} items.`
          : "";
    setError(show ? message : "");
    if (!show) select.setCustomValidity(message);
    return !message;
  };
  const setActive = (index, { scroll = true } = {}) => {
    active = enabled(index) ? index : -1;
    [...list.children].forEach((item, itemIndex) => {
      item.toggleAttribute("data-active", itemIndex === active);
      item.tabIndex = -1;
    });
    if (active >= 0 && scroll)
      list.children[active]?.scrollIntoView?.({ block: "nearest" });
  };
  const render = () => {
    const fragment = document.createDocumentFragment();
    options().forEach((option, index) => {
      const item = document.createElement("div");
      item.className = "cj-multi-select__option";
      item.dataset.index = String(index);
      item.draggable = reorderable && !option.disabled;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(option.selected));
      if (option.disabled) item.setAttribute("aria-disabled", "true");
      item.textContent = option.label;
      fragment.append(item);
    });
    list.replaceChildren(fragment);
    list.tabIndex = select.disabled ? -1 : 0;
    list.toggleAttribute("aria-disabled", select.disabled);
    root.classList.toggle("cj-multi-select--disabled", select.disabled);
    setActive(active, { scroll: false });
  };
  const emitChange = () => {
    select.dispatchEvent(new view.Event("input", { bubbles: true }));
    select.dispatchEvent(new view.Event("change", { bubbles: true }));
    root.dispatchEvent(
      new view.CustomEvent("cj-multi-select-change", {
        bubbles: true,
        detail: { values: selectedValues(), options: selected() },
      }),
    );
  };
  const sync = ({ notify = false, showError = false } = {}) => {
    render();
    validate({ show: showError });
    if (notify) emitChange();
  };
  const setSelection = (indexes, { notify = true } = {}) => {
    const next = new Set(indexes.filter(enabled).slice(0, maxSelections));
    options().forEach((option, index) => {
      option.selected = next.has(index);
    });
    sync({ notify, showError: true });
  };
  const toggle = (index, event = {}) => {
    if (select.disabled || !enabled(index)) return;
    const current = new Set(
      options().flatMap((option, i) => (option.selected ? [i] : [])),
    );
    if (event.shiftKey && anchor >= 0) {
      const [start, end] = [anchor, index].sort((a, b) => a - b);
      for (let i = start; i <= end; i++) if (enabled(i)) current.add(i);
    } else if (current.has(index)) current.delete(index);
    else if (current.size < maxSelections) current.add(index);
    anchor = index;
    setActive(index);
    setSelection([...current]);
  };
  const moveActive = (direction) => {
    if (!options().length) return;
    let next = active;
    for (let attempts = 0; attempts < options().length; attempts++) {
      next = Math.max(0, Math.min(options().length - 1, next + direction));
      if (enabled(next)) break;
      if (next === 0 || next === options().length - 1) break;
    }
    setActive(next);
  };
  const reorder = (from, to) => {
    if (
      !reorderable ||
      from === to ||
      !select.options[from] ||
      !select.options[to]
    )
      return;
    const option = select.options[from];
    select.insertBefore(
      option,
      from < to ? select.options[to].nextSibling : select.options[to],
    );
    active = to;
    anchor = to;
    sync({ notify: true });
    root.dispatchEvent(
      new view.CustomEvent("cj-multi-select-reorder", {
        bubbles: true,
        detail: { from, to, values: selectedValues() },
      }),
    );
  };

  list.addEventListener(
    "click",
    (event) => {
      const item = event.target.closest("[data-index]");
      if (!item) return;
      toggle(Number(item.dataset.index), event);
      list.focus({ preventScroll: true });
    },
    { signal },
  );
  list.addEventListener(
    "keydown",
    (event) => {
      if (select.disabled) return;
      if (
        event.altKey &&
        event.shiftKey &&
        reorderable &&
        ["ArrowUp", "ArrowDown"].includes(event.key)
      ) {
        event.preventDefault();
        reorder(active, active + (event.key === "ArrowUp" ? -1 : 1));
        return;
      }
      if (["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) {
        event.preventDefault();
        if (event.key === "Home")
          setActive(options().findIndex((option) => !option.disabled));
        else if (event.key === "End")
          setActive(options().findLastIndex((option) => !option.disabled));
        else moveActive(event.key === "ArrowUp" ? -1 : 1);
        return;
      }
      if (event.key === " " && active >= 0) {
        event.preventDefault();
        toggle(active, event);
      } else if (
        (event.ctrlKey || event.metaKey) &&
        event.key.toLowerCase() === "a"
      ) {
        event.preventDefault();
        setSelection(
          options().flatMap((option, index) =>
            !option.disabled ? [index] : [],
          ),
        );
      }
    },
    { signal },
  );
  list.addEventListener(
    "dragstart",
    (event) => {
      dragged = Number(
        event.target.closest("[data-index]")?.dataset.index ?? -1,
      );
    },
    { signal },
  );
  list.addEventListener(
    "dragover",
    (event) => {
      if (dragged >= 0) event.preventDefault();
    },
    { signal },
  );
  list.addEventListener(
    "drop",
    (event) => {
      const target = Number(
        event.target.closest("[data-index]")?.dataset.index ?? -1,
      );
      if (dragged >= 0 && target >= 0) reorder(dragged, target);
      dragged = -1;
    },
    { signal },
  );
  select.addEventListener("change", () => sync(), { signal });
  root.addEventListener(
    "cj-multi-select-options",
    (event) => {
      const settings = event.detail || {};
      if ("values" in settings) {
        const values = new Set(parseValues(settings.values));
        options().forEach(
          (option) => (option.selected = values.has(option.value)),
        );
      }
      if ("minSelections" in settings)
        minSelections = Math.max(0, finite(settings.minSelections, 0));
      if ("maxSelections" in settings)
        maxSelections = Math.max(
          minSelections,
          finite(settings.maxSelections, Infinity),
        );
      if ("reorderable" in settings)
        reorderable = Boolean(settings.reorderable);
      if ("required" in settings) {
        select.required = Boolean(settings.required);
        if (select.required) minSelections = Math.max(1, minSelections);
      }
      if ("disabled" in settings) select.disabled = Boolean(settings.disabled);
      sync();
    },
    { signal },
  );

  const initial = new Set(parseValues(root.dataset.cjValues));
  if (initial.size)
    options().forEach(
      (option) => (option.selected = initial.has(option.value)),
    );
  sync();
  const controller = {
    values: selectedValues,
    setValues(values, optionsValue = {}) {
      const next = new Set(parseValues(values));
      options().forEach((option) => (option.selected = next.has(option.value)));
      sync({ notify: optionsValue.notify !== false, showError: true });
    },
    clear() {
      setSelection([]);
    },
    validate: () => validate({ show: true }),
    destroy() {
      abort.abort();
      list.remove();
      error.remove();
      root.classList.remove(
        "cj-multi-select--enhanced",
        "cj-multi-select--disabled",
      );
      if (original.tabindex === null) select.removeAttribute("tabindex");
      else select.setAttribute("tabindex", original.tabindex);
      select.required = original.required;
      select.removeAttribute("aria-hidden");
      controllers.delete(root);
    },
  };
  controllers.set(root, controller);
  return controller;
}

export function initMultiSelects(root = document) {
  const fields = [...root.querySelectorAll("[data-cj-multi-select]")];
  if (root.nodeType === 1 && root.matches("[data-cj-multi-select]"))
    fields.unshift(root);
  const initialized = [...new Set(fields)]
    .map(createMultiSelect)
    .filter(Boolean);
  return () => initialized.forEach((controller) => controller.destroy());
}
