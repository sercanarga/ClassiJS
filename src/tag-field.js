import { createLoadingMask } from "./loading-mask.js";

let nextId = 0;

const booleanValue = (value) => value === "true";
const numberValue = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};
const normalized = (value) =>
  String(value ?? "")
    .trim()
    .toLocaleLowerCase();
const arrayValue = (value) => {
  if (Array.isArray(value)) return value.map(String);
  if (value == null || value === "") return [];
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

export function createTagField(root) {
  if (root.dataset.cjTagReady) return;
  const select = root.querySelector(":scope > select[multiple]");
  const view = root.ownerDocument.defaultView;
  if (!select || !view) return;
  root.dataset.cjTagReady = "true";
  const document = root.ownerDocument;
  const abort = new view.AbortController();
  const { signal } = abort;
  const label = select.labels?.[0];
  const original = {
    labelFor: label?.htmlFor,
    name: select.getAttribute("name"),
    required: select.required,
    tabindex: select.getAttribute("tabindex"),
    ariaHidden: select.getAttribute("aria-hidden"),
  };
  const id = `cj-tag-${++nextId}`;
  const control = document.createElement("div");
  control.className = "cj-field__input cj-tag-field__control";
  const tokens = document.createElement("div");
  tokens.className = "cj-tag-field__tokens";
  tokens.setAttribute("role", "listbox");
  tokens.setAttribute("aria-label", "Selected values");
  tokens.setAttribute("aria-multiselectable", "true");
  const input = document.createElement("input");
  input.id = `${id}-input`;
  input.className = "cj-tag-field__input";
  input.type = "text";
  input.autocomplete = "off";
  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-haspopup", "listbox");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-controls", `${id}-list`);
  const accessibleName =
    select.getAttribute("aria-label") || label?.textContent?.trim();
  if (accessibleName) input.setAttribute("aria-label", accessibleName);
  for (const attribute of ["aria-labelledby", "aria-describedby"]) {
    if (select.hasAttribute(attribute))
      input.setAttribute(attribute, select.getAttribute(attribute));
  }
  const trigger = document.createElement("button");
  trigger.className = "cj-select__arrow cj-tag-field__trigger";
  trigger.type = "button";
  trigger.tabIndex = -1;
  trigger.setAttribute("aria-label", "Show choices");
  const hidden = document.createElement("span");
  hidden.className = "cj-tag-field__hidden";
  hidden.hidden = true;
  const error = document.createElement("span");
  error.className = "cj-select__error cj-tag-field__error";
  error.id = `${id}-error`;
  error.setAttribute("role", "alert");
  error.hidden = true;
  const list = document.createElement("div");
  list.className = "cj-select__list cj-tag-field__list";
  list.id = `${id}-list`;
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-multiselectable", "true");
  list.hidden = true;
  tokens.append(input);
  control.append(tokens, trigger);
  select.after(control, hidden, error);
  document.body.append(list);
  select.removeAttribute("name");
  select.required = false;
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  if (label) label.htmlFor = input.id;
  root.classList.add("cj-tag-field--enhanced");

  let activeIndex = -1;
  let activeTag = -1;
  let visibleIndexes = [];
  let currentQuery = "";
  let touched = false;
  let queryTimer;
  let positionFrame;
  let request;
  let editable = booleanValue(root.dataset.cjEditable);
  let readOnly = booleanValue(root.dataset.cjReadOnly);
  let createOnEnter = booleanValue(root.dataset.cjCreateOnEnter);
  let createOnBlur = booleanValue(root.dataset.cjCreateOnBlur);
  let filterSelected = booleanValue(root.dataset.cjFilterSelected);
  let minChars = numberValue(root.dataset.cjMinChars);
  let queryMode = root.dataset.cjQueryMode === "remote" ? "remote" : "local";
  let queryDelay = numberValue(root.dataset.cjQueryDelay);
  let match = root.dataset.cjMatch === "contains" ? "contains" : "startsWith";
  let maxTags = root.dataset.cjMaxTags
    ? Math.max(0, numberValue(root.dataset.cjMaxTags, Infinity))
    : Infinity;
  let stacked = booleanValue(root.dataset.cjStacked);
  let removable = booleanValue(root.dataset.cjRemovable);
  let disabled = select.disabled;
  let required = original.required;

  const options = () => [...select.options];
  const optionLabel = (option) => option?.textContent?.trim() || "";
  const selectedOptions = () => options().filter((option) => option.selected);
  const selectedValues = () => selectedOptions().map((option) => option.value);
  const isEnabled = (option) =>
    option && !option.disabled && !option.parentElement?.disabled;
  const matches = (option, query) => {
    const labelValue = normalized(optionLabel(option));
    const queryValue = normalized(query);
    if (!queryValue) return true;
    return match === "contains"
      ? labelValue.includes(queryValue)
      : labelValue.startsWith(queryValue);
  };
  const optionIndex = (value) =>
    options().findIndex((option) => option.value === String(value));
  const setOpenState = (open) => {
    list.hidden = !open;
    root.classList.toggle("cj-tag-field--open", open);
    input.setAttribute("aria-expanded", String(open));
    if (!open) input.removeAttribute("aria-activedescendant");
  };
  const close = () => setOpenState(false);
  const setError = (message = "") => {
    input.setAttribute("aria-invalid", String(Boolean(message)));
    error.textContent = message;
    error.hidden = !message;
    const describedBy = select.getAttribute("aria-describedby");
    const ids = [describedBy, message && error.id].filter(Boolean).join(" ");
    if (ids) input.setAttribute("aria-describedby", ids);
    else input.removeAttribute("aria-describedby");
  };
  const validate = ({ show = touched } = {}) => {
    const valid = disabled || !required || selectedOptions().length > 0;
    input.setCustomValidity(valid ? "" : "Choose at least one value.");
    setError(show && !valid ? input.validationMessage : "");
    return valid;
  };
  const setActiveTag = (index) => {
    const tags = [...tokens.querySelectorAll("[data-tag-index]")];
    activeTag = index >= 0 && index < tags.length ? index : -1;
    tags.forEach((tag, tagIndex) => {
      const active = tagIndex === activeTag;
      tag.toggleAttribute("data-active", active);
      tag.setAttribute("aria-selected", String(active));
    });
  };
  const renderTags = () => {
    const fragment = document.createDocumentFragment();
    selectedOptions().forEach((option, index) => {
      const tag = document.createElement("span");
      tag.className = "cj-tag-field__tag";
      tag.dataset.tagIndex = String(index);
      tag.dataset.value = option.value;
      tag.setAttribute("role", "option");
      tag.setAttribute("aria-selected", String(index === activeTag));
      const text = document.createElement("span");
      text.className = "cj-tag-field__tag-label";
      text.textContent = optionLabel(option);
      tag.append(text);
      if (removable) {
        const remove = document.createElement("button");
        remove.className = "cj-tag-field__remove";
        remove.type = "button";
        remove.tabIndex = -1;
        remove.disabled = disabled || readOnly;
        remove.dataset.removeValue = option.value;
        remove.setAttribute("aria-label", `Remove ${optionLabel(option)}`);
        tag.append(remove);
      }
      fragment.append(tag);
    });
    tokens
      .querySelectorAll(":scope > .cj-tag-field__tag")
      .forEach((tag) => tag.remove());
    tokens.insertBefore(fragment, input);
    setActiveTag(activeTag);
  };
  const syncHidden = () => {
    const fragment = document.createDocumentFragment();
    if (original.name) {
      for (const option of selectedOptions()) {
        const field = document.createElement("input");
        field.type = "hidden";
        field.name = original.name;
        field.value = option.value;
        field.disabled = disabled;
        fragment.append(field);
      }
    }
    hidden.replaceChildren(fragment);
  };
  const setActive = (index) => {
    activeIndex = index;
    for (const item of list.querySelectorAll("[data-index]"))
      item.toggleAttribute("data-active", Number(item.dataset.index) === index);
    if (index >= 0) {
      const item = list.querySelector(`[data-index="${index}"]`);
      if (item) {
        input.setAttribute("aria-activedescendant", item.id);
        item.scrollIntoView?.({ block: "nearest" });
      }
    } else input.removeAttribute("aria-activedescendant");
  };
  const renderStatus = (text, state) => {
    list.replaceChildren();
    list.classList.toggle("cj-tag-field__list--loading", state === "loading");
    if (state === "loading") list.append(createLoadingMask(document, text));
    else {
      const status = document.createElement("div");
      status.className = "cj-tag-field__status";
      status.dataset.state = state;
      status.textContent = text;
      list.append(status);
    }
    visibleIndexes = [];
    setActive(-1);
  };
  const renderList = (query = "") => {
    currentQuery = query;
    list.replaceChildren();
    list.classList.remove("cj-tag-field__list--loading");
    visibleIndexes = [];
    options().forEach((option, index) => {
      if (!matches(option, query)) return;
      if (filterSelected && option.selected) return;
      visibleIndexes.push(index);
      const item = document.createElement("div");
      item.className = "cj-select__option cj-tag-field__option";
      item.id = `${id}-option-${index}`;
      item.dataset.index = String(index);
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(option.selected));
      if (!isEnabled(option)) item.setAttribute("aria-disabled", "true");
      item.textContent = optionLabel(option);
      const description = option.dataset.cjTagDescription;
      if (description) item.title = `${optionLabel(option)}: ${description}`;
      list.append(item);
    });
    if (!visibleIndexes.length) {
      renderStatus(root.dataset.cjNoResultsText || "No matches", "empty");
      return;
    }
    const enabled = visibleIndexes.find((index) =>
      isEnabled(select.options[index]),
    );
    setActive(enabled ?? -1);
  };
  const position = (event) => {
    if (list.hidden) return;
    const bounds = control.getBoundingClientRect();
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
    if (scroller instanceof view.HTMLElement && scroller.contains(control)) {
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
    const width = Math.min(bounds.width, viewportWidth);
    const left = Math.max(0, Math.min(bounds.left, viewportWidth - width));
    list.style.width = `${width}px`;
    list.style.left = `${left}px`;
    const border = list.offsetHeight - list.clientHeight;
    const preferred = Math.min(list.scrollHeight + border, 300);
    const below = viewportHeight - bounds.bottom + 1;
    const above = bounds.top + 1;
    const opensAbove = below < preferred && above > below;
    const available = opensAbove ? above : below;
    list.classList.toggle("cj-select__list--above", opensAbove);
    list.style.maxHeight = `${Math.min(available, 300)}px`;
    list.style.top = `${opensAbove ? above - Math.min(preferred, available) : bounds.bottom}px`;
  };
  const schedulePosition = () => {
    if (list.hidden) return;
    view.cancelAnimationFrame(positionFrame);
    positionFrame = view.requestAnimationFrame(() => {
      positionFrame = undefined;
      position();
    });
  };
  const open = (query = "") => {
    if (disabled || readOnly) return;
    renderList(query);
    setOpenState(true);
    position();
  };
  const emitChange = () => {
    select.dispatchEvent(new view.Event("input", { bubbles: true }));
    select.dispatchEvent(new view.Event("change", { bubbles: true }));
    root.dispatchEvent(
      new view.CustomEvent("cj-tag-field-change", {
        bubbles: true,
        detail: {
          values: selectedValues(),
          labels: selectedOptions().map(optionLabel),
          options: selectedOptions(),
        },
      }),
    );
  };
  const sync = ({ notify = false } = {}) => {
    renderTags();
    syncHidden();
    validate();
    if (!list.hidden) renderList(currentQuery);
    if (notify) emitChange();
    if (!list.hidden) {
      position();
      schedulePosition();
    }
  };
  const canAdd = () => selectedOptions().length < maxTags;
  const addIndex = (index, { notify = true, keepOpen = true } = {}) => {
    const option = select.options[index];
    if (!isEnabled(option) || option.selected || !canAdd()) return false;
    option.selected = true;
    input.value = "";
    touched = true;
    setActiveTag(-1);
    sync({ notify });
    if (keepOpen) {
      renderList("");
      setOpenState(true);
      position();
    } else close();
    return true;
  };
  const removeValue = (value, { notify = true } = {}) => {
    const index = optionIndex(value);
    const option = select.options[index];
    if (!option?.selected || disabled || readOnly) return false;
    option.selected = false;
    touched = true;
    setActiveTag(-1);
    sync({ notify });
    return true;
  };
  const createValue = (value, { notify = true, keepOpen = true } = {}) => {
    const text = String(value ?? "").trim();
    if (!text) return false;
    const exact = options().findIndex(
      (option) => normalized(optionLabel(option)) === normalized(text),
    );
    if (exact >= 0) return addIndex(exact, { notify, keepOpen });
    if (!canAdd()) return false;
    const option = document.createElement("option");
    option.value = text;
    option.textContent = text;
    option.dataset.cjTagCreated = "true";
    select.append(option);
    return addIndex(select.options.length - 1, { notify, keepOpen });
  };
  const setValues = (values, { notify = true } = {}) => {
    const next = new Set(arrayValue(values));
    for (const value of next) {
      if (optionIndex(value) < 0) {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        option.dataset.cjTagCreated = "true";
        select.append(option);
      }
    }
    let count = 0;
    for (const option of options()) {
      option.selected = next.has(option.value) && count < maxTags;
      if (option.selected) count++;
    }
    touched = true;
    setActiveTag(-1);
    sync({ notify });
  };
  const clear = (options = {}) => setValues([], options);
  const replaceRemoteOptions = (records) => {
    const displayKey = root.dataset.cjDisplayKey || "label";
    const valueKey = root.dataset.cjValueKey || "value";
    const selected = new Map(
      selectedOptions().map((option) => [option.value, optionLabel(option)]),
    );
    const next = records.map((record) => {
      const source = typeof record === "object" && record ? record : {};
      const option = document.createElement("option");
      option.value = String(source[valueKey] ?? record ?? "");
      option.textContent = String(source[displayKey] ?? record ?? "");
      option.selected = selected.has(option.value);
      return option;
    });
    for (const [value, text] of selected) {
      if (next.some((option) => option.value === value)) continue;
      const option = document.createElement("option");
      option.value = value;
      option.textContent = text;
      option.selected = true;
      next.push(option);
    }
    select.replaceChildren(...next);
  };
  const runRemoteQuery = async (query) => {
    request?.abort();
    request = new view.AbortController();
    renderStatus(root.dataset.cjLoadingText || "Loading...", "loading");
    setOpenState(true);
    position();
    try {
      let records;
      const source = root.dataset.cjSource;
      if (source) {
        const url = new URL(source, document.baseURI);
        url.searchParams.set(root.dataset.cjQueryParam || "q", query);
        const response = await view.fetch(url, { signal: request.signal });
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        const result = await response.json();
        records = Array.isArray(result)
          ? result
          : result.data || result.results || [];
      } else {
        records = await new Promise((resolve, reject) => {
          const event = new view.CustomEvent("cj-tag-field-query", {
            bubbles: true,
            cancelable: true,
            detail: { query, resolve, reject },
          });
          if (root.dispatchEvent(event)) resolve([]);
        });
      }
      replaceRemoteOptions(Array.isArray(records) ? records : []);
      renderList(query);
      renderTags();
      syncHidden();
      position();
    } catch (errorValue) {
      if (errorValue?.name !== "AbortError")
        renderStatus(root.dataset.cjNoResultsText || "No matches", "error");
    }
  };
  const query = (value) => {
    const queryValue = String(value ?? "");
    view.clearTimeout(queryTimer);
    if (queryValue.length < minChars) {
      close();
      return;
    }
    if (queryMode === "remote") {
      queryTimer = view.setTimeout(
        () => runRemoteQuery(queryValue),
        queryDelay,
      );
      return;
    }
    open(queryValue);
  };
  const moveActive = (direction) => {
    const enabled = visibleIndexes.filter((index) =>
      isEnabled(select.options[index]),
    );
    if (!enabled.length) return;
    const current = enabled.indexOf(activeIndex);
    const next =
      direction === "first"
        ? enabled[0]
        : direction === "last"
          ? enabled.at(-1)
          : enabled[
              Math.max(
                0,
                Math.min(
                  enabled.length - 1,
                  current + (direction === "next" ? 1 : -1),
                ),
              )
            ];
    setActive(next);
  };
  const syncDisabled = () => {
    disabled = select.disabled;
    input.disabled = disabled;
    input.readOnly = !editable || readOnly;
    trigger.disabled = disabled || readOnly;
    root.classList.toggle("cj-tag-field--disabled", disabled);
    root.classList.toggle("cj-tag-field--read-only", readOnly);
    root.classList.toggle("cj-tag-field--stacked", stacked);
    if (disabled || readOnly) close();
    renderTags();
    syncHidden();
    validate({ show: false });
  };
  const syncFromSelect = () => {
    if (root.hasAttribute("data-cj-values")) {
      let initial = [];
      try {
        initial = JSON.parse(root.dataset.cjValues || "[]");
      } catch {
        initial = [];
      }
      const selected = new Set(initial.map(String));
      for (const option of options())
        option.selected = selected.has(option.value);
    }
    input.placeholder = root.dataset.cjPlaceholder || "";
    input.required = required;
    syncDisabled();
  };

  trigger.addEventListener(
    "click",
    () => {
      if (list.hidden) {
        if (queryMode === "remote") query(input.value);
        else open(input.value);
      } else close();
      input.focus({ preventScroll: true });
    },
    { signal },
  );
  control.addEventListener(
    "click",
    (event) => {
      if (event.target === control || event.target === tokens) {
        input.focus({ preventScroll: true });
        if (list.hidden) query(input.value);
      }
    },
    { signal },
  );
  input.addEventListener(
    "click",
    () => {
      setActiveTag(-1);
      if (list.hidden) query(input.value);
    },
    { signal },
  );
  input.addEventListener(
    "input",
    () => {
      touched = true;
      setActiveTag(-1);
      query(input.value);
    },
    { signal },
  );
  input.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        if (!list.hidden || activeTag >= 0) {
          event.preventDefault();
          close();
          setActiveTag(-1);
        }
        return;
      }
      if (event.key === "Enter") {
        if (!list.hidden && activeIndex >= 0) {
          event.preventDefault();
          const option = select.options[activeIndex];
          if (option.selected && !filterSelected) removeValue(option.value);
          else addIndex(activeIndex);
        } else if (createOnEnter && input.value.trim()) {
          event.preventDefault();
          createValue(input.value);
        }
        return;
      }
      if (event.key === "Backspace" && !input.value) {
        const selected = selectedOptions();
        if (!selected.length) return;
        event.preventDefault();
        if (activeTag >= 0) removeValue(selected[activeTag]?.value);
        else setActiveTag(selected.length - 1);
        return;
      }
      if (event.key === "Delete" && activeTag >= 0) {
        event.preventDefault();
        removeValue(selectedOptions()[activeTag]?.value);
        return;
      }
      if (event.key === "ArrowLeft" && !input.value) {
        const count = selectedOptions().length;
        if (count) {
          event.preventDefault();
          setActiveTag(activeTag < 0 ? count - 1 : Math.max(0, activeTag - 1));
        }
        return;
      }
      if (event.key === "ArrowRight" && activeTag >= 0) {
        event.preventDefault();
        setActiveTag(
          activeTag >= selectedOptions().length - 1 ? -1 : activeTag + 1,
        );
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      setActiveTag(-1);
      if (list.hidden) {
        if (queryMode === "remote") {
          query(input.value);
          return;
        }
        open(input.value);
      }
      moveActive(
        event.key === "Home"
          ? "first"
          : event.key === "End"
            ? "last"
            : event.key === "ArrowDown"
              ? "next"
              : "previous",
      );
    },
    { signal },
  );
  input.addEventListener(
    "blur",
    (event) => {
      if (event.relatedTarget && root.contains(event.relatedTarget)) return;
      view.setTimeout(() => {
        const focused = document.activeElement;
        if (root.contains(focused) || list.contains(focused)) return;
        if (createOnBlur && input.value.trim())
          createValue(input.value, { keepOpen: false });
        else input.value = "";
        close();
        setActiveTag(-1);
      }, 0);
    },
    { signal },
  );
  input.addEventListener(
    "invalid",
    (event) => {
      event.preventDefault();
      touched = true;
      validate();
      input.focus();
    },
    { signal },
  );
  tokens.addEventListener(
    "pointerdown",
    (event) => {
      if (!event.target.closest("[data-remove-value]")) return;
      event.preventDefault();
      input.focus({ preventScroll: true });
    },
    { signal },
  );
  tokens.addEventListener(
    "click",
    (event) => {
      const remove = event.target.closest("[data-remove-value]");
      if (remove) {
        removeValue(remove.dataset.removeValue);
        input.focus({ preventScroll: true });
        return;
      }
      const tag = event.target.closest("[data-tag-index]");
      if (tag) {
        setActiveTag(Number(tag.dataset.tagIndex));
        input.focus({ preventScroll: true });
      }
    },
    { signal },
  );
  list.addEventListener("pointerdown", (event) => event.preventDefault(), {
    signal,
  });
  list.addEventListener(
    "click",
    (event) => {
      const item = event.target.closest("[data-index]");
      if (item) {
        const index = Number(item.dataset.index);
        const option = select.options[index];
        if (option?.selected && !filterSelected) removeValue(option.value);
        else addIndex(index);
      }
      input.focus({ preventScroll: true });
    },
    { signal },
  );
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!root.contains(event.target) && !list.contains(event.target)) close();
    },
    { signal },
  );
  document.addEventListener("scroll", position, { signal, capture: true });
  view.addEventListener("resize", position, { signal });
  select.addEventListener("change", () => sync(), { signal });
  select.form?.addEventListener(
    "reset",
    () => view.setTimeout(() => syncFromSelect(), 0),
    { signal },
  );
  root.addEventListener(
    "cj-tag-field-options",
    (event) => {
      const settings = event.detail || {};
      if ("label" in settings && label) {
        label.textContent = String(settings.label);
        input.setAttribute("aria-label", String(settings.label));
      }
      if ("values" in settings) setValues(settings.values);
      if ("placeholder" in settings)
        input.placeholder = String(settings.placeholder);
      if ("name" in settings) original.name = String(settings.name);
      if ("disabled" in settings) select.disabled = Boolean(settings.disabled);
      if ("required" in settings) required = Boolean(settings.required);
      if ("editable" in settings) editable = Boolean(settings.editable);
      if ("readOnly" in settings) readOnly = Boolean(settings.readOnly);
      if ("createOnEnter" in settings)
        createOnEnter = Boolean(settings.createOnEnter);
      if ("createOnBlur" in settings)
        createOnBlur = Boolean(settings.createOnBlur);
      if ("filterSelected" in settings)
        filterSelected = Boolean(settings.filterSelected);
      if ("minChars" in settings)
        minChars = Math.max(0, numberValue(settings.minChars));
      if ("queryMode" in settings)
        queryMode = settings.queryMode === "remote" ? "remote" : "local";
      if ("queryDelay" in settings)
        queryDelay = Math.max(0, numberValue(settings.queryDelay));
      if ("match" in settings)
        match = settings.match === "contains" ? "contains" : "startsWith";
      if ("maxTags" in settings)
        maxTags =
          settings.maxTags === "" || settings.maxTags == null
            ? Infinity
            : Math.max(0, numberValue(settings.maxTags, Infinity));
      if ("stacked" in settings) stacked = Boolean(settings.stacked);
      if ("removable" in settings) removable = Boolean(settings.removable);
      if ("source" in settings) root.dataset.cjSource = String(settings.source);
      for (const [key, dataKey] of [
        ["queryParam", "cjQueryParam"],
        ["displayKey", "cjDisplayKey"],
        ["valueKey", "cjValueKey"],
        ["loadingText", "cjLoadingText"],
        ["noResultsText", "cjNoResultsText"],
      ]) {
        if (key in settings) root.dataset[dataKey] = String(settings[key]);
      }
      input.required = required;
      syncDisabled();
      sync();
    },
    { signal },
  );

  const observer = new view.MutationObserver(() => {
    renderTags();
    syncHidden();
    if (!list.hidden) {
      renderList(currentQuery);
      position();
    }
  });
  observer.observe(select, {
    attributes: true,
    childList: true,
    subtree: true,
  });
  const resizeObserver =
    typeof view.ResizeObserver === "undefined"
      ? null
      : new view.ResizeObserver(position);
  resizeObserver?.observe(control);
  syncFromSelect();
  return {
    open: () => open(""),
    close,
    query,
    values: selectedValues,
    setValues,
    add(value, labelValue = value, options = {}) {
      const index = optionIndex(value);
      if (index >= 0) return addIndex(index, options);
      const option = document.createElement("option");
      option.value = String(value);
      option.textContent = String(labelValue);
      option.dataset.cjTagCreated = "true";
      select.append(option);
      return addIndex(select.options.length - 1, options);
    },
    remove: removeValue,
    clear,
    validate: () => validate({ show: true }),
    setDisabled(nextDisabled) {
      select.disabled = Boolean(nextDisabled);
      syncDisabled();
    },
    destroy() {
      abort.abort();
      request?.abort();
      view.clearTimeout(queryTimer);
      view.cancelAnimationFrame(positionFrame);
      observer.disconnect();
      resizeObserver?.disconnect();
      control.remove();
      hidden.remove();
      error.remove();
      list.remove();
      root.classList.remove(
        "cj-tag-field--enhanced",
        "cj-tag-field--open",
        "cj-tag-field--disabled",
        "cj-tag-field--read-only",
        "cj-tag-field--stacked",
      );
      delete root.dataset.cjTagReady;
      if (original.name === null) select.removeAttribute("name");
      else select.setAttribute("name", original.name);
      select.required = original.required;
      if (original.tabindex === null) select.removeAttribute("tabindex");
      else select.setAttribute("tabindex", original.tabindex);
      if (original.ariaHidden === null) select.removeAttribute("aria-hidden");
      else select.setAttribute("aria-hidden", original.ariaHidden);
      if (label) label.htmlFor = original.labelFor;
    },
  };
}

export function initTagFields(root = document) {
  const fields = [...root.querySelectorAll("[data-cj-tag-field]")];
  if (root.nodeType === 1 && root.matches("[data-cj-tag-field]"))
    fields.unshift(root);
  const controllers = fields.map(createTagField).filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}
