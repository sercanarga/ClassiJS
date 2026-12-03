const controllers = new WeakMap();

const valuesFrom = (value) => {
  if (Array.isArray(value)) return value.map(String);
  try {
    const parsed = JSON.parse(value || "[]");
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return String(value || "")
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
};

export function createRepeatableField(root) {
  if (!root || controllers.has(root)) return controllers.get(root) ?? null;
  const view = root.ownerDocument.defaultView;
  const document = root.ownerDocument;
  const abort = new view.AbortController();
  const name = root.dataset.cjName;
  let min = Math.max(0, Number(root.dataset.cjMin) || 1);
  let max = root.dataset.cjMax
    ? Math.max(min, Number(root.dataset.cjMax))
    : Infinity;
  let disabled = root.dataset.cjDisabled === "true";
  let values = valuesFrom(root.dataset.cjValues);
  if (!values.length) values = [""];
  const currentValues = () =>
    [...root.querySelectorAll("input")].map((input) => input.value);
  const render = (focusIndex = -1) => {
    const fragment = document.createDocumentFragment();
    values.slice(0, max).forEach((value, index) => {
      const row = document.createElement("span");
      row.className = "cj-repeatable__row";
      const input = document.createElement("input");
      input.className = "cj-field__input cj-repeatable__input";
      input.type = root.dataset.cjType || "text";
      input.name = name;
      input.value = value;
      input.placeholder = root.dataset.cjPlaceholder || "";
      input.disabled = disabled;
      input.dataset.repeatableIndex = String(index);
      const remove = document.createElement("button");
      remove.className = "cj-button cj-button--small cj-repeatable__remove";
      remove.type = "button";
      remove.dataset.removeIndex = String(index);
      remove.disabled = disabled || values.length <= min;
      remove.setAttribute("aria-label", `Remove item ${index + 1}`);
      remove.textContent = "Remove";
      row.append(input, remove);
      fragment.append(row);
    });
    if (values.length < max) {
      const add = document.createElement("button");
      add.className = "cj-button cj-button--small cj-repeatable__add";
      add.type = "button";
      add.dataset.repeatableAdd = "";
      add.disabled = disabled;
      add.textContent = "Add";
      fragment.append(add);
    }
    root.replaceChildren(fragment);
    if (focusIndex >= 0)
      root.querySelector(`[data-repeatable-index="${focusIndex}"]`)?.focus();
  };
  const emit = () =>
    root.dispatchEvent(
      new view.CustomEvent("cj-repeatable-change", {
        bubbles: true,
        detail: { values: currentValues() },
      }),
    );
  root.addEventListener(
    "input",
    (event) => {
      const index = Number(event.target.dataset.repeatableIndex);
      if (!Number.isInteger(index)) return;
      values[index] = event.target.value;
      emit();
    },
    { signal: abort.signal },
  );
  root.addEventListener(
    "click",
    (event) => {
      const remove = event.target.closest("[data-remove-index]");
      if (remove) {
        const index = Number(remove.dataset.removeIndex);
        values = currentValues();
        values.splice(index, 1);
        render(Math.min(index, values.length - 1));
        emit();
        return;
      }
      if (event.target.closest("[data-repeatable-add]")) {
        values = currentValues();
        values.push("");
        render(values.length - 1);
        emit();
      }
    },
    { signal: abort.signal },
  );
  root.addEventListener(
    "cj-repeatable-options",
    (event) => {
      const options = event.detail || {};
      values = currentValues();
      if ("values" in options) values = valuesFrom(options.values);
      if ("min" in options) min = Math.max(0, Number(options.min) || 0);
      if ("max" in options)
        max = Math.max(min, Number(options.max) || Infinity);
      if ("disabled" in options) disabled = Boolean(options.disabled);
      while (values.length < min) values.push("");
      render();
    },
    { signal: abort.signal },
  );
  while (values.length < min) values.push("");
  render();
  const controller = {
    values: currentValues,
    add(value = "") {
      values = currentValues();
      if (values.length >= max) return false;
      values.push(String(value));
      render();
      emit();
      return true;
    },
    remove(index) {
      values = currentValues();
      if (
        values.length <= min ||
        !Number.isInteger(index) ||
        index < 0 ||
        index >= values.length
      )
        return false;
      values.splice(index, 1);
      render();
      emit();
      return true;
    },
    destroy() {
      abort.abort();
      root.replaceChildren();
      controllers.delete(root);
    },
  };
  controllers.set(root, controller);
  return controller;
}

export function initRepeatableFields(root = document) {
  const elements = [...root.querySelectorAll("[data-cj-repeatable]")];
  if (root.nodeType === 1 && root.matches("[data-cj-repeatable]"))
    elements.unshift(root);
  const initialized = [...new Set(elements)]
    .map(createRepeatableField)
    .filter(Boolean);
  return () => initialized.forEach((controller) => controller.destroy());
}
