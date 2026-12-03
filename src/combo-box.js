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

export function createComboBox(root) {
  if (root.dataset.cjComboReady) return;
  const select = root.querySelector(":scope > select");
  const view = root.ownerDocument.defaultView;
  if (!select || !view) return;
  root.dataset.cjComboReady = "true";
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
  const id = `cj-combo-${++nextId}`;
  const control = document.createElement("div");
  control.className =
    "cj-field__input cj-select__trigger cj-combo-box__control";
  const input = document.createElement("input");
  input.id = `${id}-input`;
  input.className = "cj-combo-box__input";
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
  trigger.className = "cj-select__arrow cj-combo-box__trigger";
  trigger.type = "button";
  trigger.tabIndex = -1;
  trigger.setAttribute("aria-label", "Show choices");
  const hidden = document.createElement("input");
  hidden.type = "hidden";
  const error = document.createElement("span");
  error.className = "cj-select__error cj-combo-box__error";
  error.id = `${id}-error`;
  error.setAttribute("role", "alert");
  error.hidden = true;
  const list = document.createElement("div");
  list.className = "cj-select__list cj-combo-box__list";
  list.id = `${id}-list`;
  list.setAttribute("role", "listbox");
  list.hidden = true;
  control.append(input, trigger);
  select.after(control, hidden, error);
  document.body.append(list);
  select.removeAttribute("name");
  select.required = false;
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  if (label) label.htmlFor = input.id;
  root.classList.add("cj-combo-box--enhanced");

  let activeIndex = -1;
  let visibleIndexes = [];
  let currentQuery = "";
  let committedLabel = "";
  let touched = false;
  let queryTimer;
  let request;
  let editable = booleanValue(root.dataset.cjEditable);
  let forceSelection = booleanValue(root.dataset.cjForceSelection);
  let minChars = numberValue(root.dataset.cjMinChars);
  let typeAhead = booleanValue(root.dataset.cjTypeAhead);
  let queryMode = root.dataset.cjQueryMode === "remote" ? "remote" : "local";
  let queryDelay = numberValue(root.dataset.cjQueryDelay);
  let match = root.dataset.cjMatch === "contains" ? "contains" : "startsWith";
  let disabled = select.disabled;
  let required = original.required;

  const options = () => [...select.options];
  const optionLabel = (option) => option?.textContent?.trim() || "";
  const selectedOption = () => select.options[select.selectedIndex];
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
  const setOpenState = (open) => {
    list.hidden = !open;
    root.classList.toggle("cj-combo-box--open", open);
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
    const valid = disabled || !required || Boolean(hidden.value.trim());
    input.setCustomValidity(valid ? "" : "Choose a value.");
    setError(show && !valid ? input.validationMessage : "");
    return valid;
  };
  const syncDisabled = () => {
    disabled = select.disabled;
    input.disabled = disabled;
    trigger.disabled = disabled;
    hidden.disabled = disabled;
    root.classList.toggle("cj-combo-box--disabled", disabled);
    if (disabled) close();
    validate({ show: false });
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
    list.classList.toggle("cj-combo-box__list--loading", state === "loading");
    if (state === "loading") {
      list.append(createLoadingMask(document, text));
      visibleIndexes = [];
      setActive(-1);
      return;
    }
    const status = document.createElement("div");
    status.className = "cj-combo-box__status";
    status.dataset.state = state;
    status.textContent = text;
    list.append(status);
    visibleIndexes = [];
    setActive(-1);
  };
  const render = (query = "") => {
    currentQuery = query;
    list.replaceChildren();
    list.classList.remove("cj-combo-box__list--loading");
    const detailed = root.dataset.cjOptionLayout === "detailed";
    visibleIndexes = [];
    options().forEach((option, index) => {
      if (!matches(option, query)) return;
      visibleIndexes.push(index);
      const item = document.createElement("div");
      item.className = "cj-select__option cj-combo-box__option";
      item.id = `${id}-option-${index}`;
      item.dataset.index = String(index);
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(option.selected));
      if (!isEnabled(option)) item.setAttribute("aria-disabled", "true");
      const text = document.createElement("span");
      text.className = "cj-combo-box__option-label";
      text.textContent = optionLabel(option);
      item.append(text);
      const meta = option.dataset.cjComboMeta;
      if (detailed && meta) {
        const detail = document.createElement("span");
        detail.className = "cj-combo-box__option-meta";
        detail.textContent = ` (${meta})`;
        item.append(detail);
      }
      const description = option.dataset.cjComboDescription;
      if (description) item.title = `${optionLabel(option)}: ${description}`;
      list.append(item);
    });
    if (!visibleIndexes.length) {
      renderStatus(root.dataset.cjNoResultsText || "No matches", "empty");
      return;
    }
    const selected = select.selectedIndex;
    setActive(visibleIndexes.includes(selected) ? selected : visibleIndexes[0]);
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
    list.style.top = `${opensAbove ? above - Math.min(preferred, available) : bounds.bottom - 1}px`;
  };
  const open = (query = "") => {
    if (disabled) return;
    render(query);
    setOpenState(true);
    position();
  };
  const emitChange = () => {
    select.dispatchEvent(new view.Event("input", { bubbles: true }));
    select.dispatchEvent(new view.Event("change", { bubbles: true }));
    root.dispatchEvent(
      new view.CustomEvent("cj-combo-box-change", {
        bubbles: true,
        detail: {
          value: hidden.value,
          label: input.value,
          option: selectedOption() || null,
        },
      }),
    );
  };
  const commitIndex = (index, { notify = true } = {}) => {
    const option = select.options[index];
    if (!isEnabled(option)) return false;
    const changed =
      select.selectedIndex !== index || hidden.value !== option.value;
    select.selectedIndex = index;
    committedLabel = optionLabel(option);
    input.value = committedLabel;
    hidden.value = option.value;
    touched = true;
    validate();
    render();
    close();
    if (notify && changed) emitChange();
    return true;
  };
  const commitText = ({ notify = true } = {}) => {
    const exact = options().findIndex(
      (option) =>
        isEnabled(option) &&
        normalized(optionLabel(option)) === normalized(input.value),
    );
    if (exact >= 0) return commitIndex(exact, { notify });
    if (forceSelection) {
      input.value = committedLabel;
      hidden.value = selectedOption()?.value || "";
      validate();
      return false;
    }
    const changed = hidden.value !== input.value;
    select.selectedIndex = -1;
    committedLabel = input.value;
    hidden.value = input.value;
    validate();
    if (notify && changed) emitChange();
    return true;
  };
  const setValue = (value, options = {}) => {
    const stringValue = String(value ?? "");
    const index = [...select.options].findIndex(
      (option) =>
        option.value === stringValue ||
        normalized(optionLabel(option)) === normalized(stringValue),
    );
    if (index >= 0) return commitIndex(index, options);
    input.value = forceSelection ? committedLabel : stringValue;
    hidden.value = forceSelection ? selectedOption()?.value || "" : stringValue;
    validate({ show: false });
    return !forceSelection;
  };
  const replaceRemoteOptions = (records) => {
    const displayKey = root.dataset.cjDisplayKey || "label";
    const valueKey = root.dataset.cjValueKey || "value";
    const metaKey = root.dataset.cjMetaKey || "meta";
    const descriptionKey = root.dataset.cjDescriptionKey || "description";
    const next = records.map((record) => {
      const source = typeof record === "object" && record ? record : {};
      const option = document.createElement("option");
      option.value = String(source[valueKey] ?? record ?? "");
      option.textContent = String(source[displayKey] ?? record ?? "");
      if (source[metaKey] != null)
        option.dataset.cjComboMeta = String(source[metaKey]);
      if (source[descriptionKey] != null)
        option.dataset.cjComboDescription = String(source[descriptionKey]);
      return option;
    });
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
          const event = new view.CustomEvent("cj-combo-box-query", {
            bubbles: true,
            cancelable: true,
            detail: { query, resolve, reject },
          });
          if (root.dispatchEvent(event)) resolve([]);
        });
      }
      replaceRemoteOptions(Array.isArray(records) ? records : []);
      render(query);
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
  const syncFromSelect = () => {
    const initial = root.dataset.cjValue;
    if (initial && options().some((option) => option.value === initial))
      select.value = initial;
    const option = selectedOption();
    committedLabel = optionLabel(option);
    input.value = committedLabel;
    hidden.name = original.name || "";
    hidden.value = option?.value || "";
    input.required = required;
    input.readOnly = !editable;
    syncDisabled();
    validate({ show: false });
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

  trigger.addEventListener(
    "click",
    () => {
      if (list.hidden) {
        if (queryMode === "remote") query("");
        else open("");
      } else close();
      input.focus({ preventScroll: true });
    },
    { signal },
  );
  input.addEventListener(
    "click",
    () => {
      if (!editable && list.hidden) open("");
    },
    { signal },
  );
  input.addEventListener(
    "input",
    (event) => {
      touched = true;
      if (forceSelection) hidden.value = "";
      else hidden.value = input.value;
      validate();
      const typed = input.value;
      query(typed);
      if (typeAhead && event.inputType?.startsWith("insert") && typed) {
        view.setTimeout(() => {
          const index = visibleIndexes.find((optionIndex) =>
            isEnabled(select.options[optionIndex]),
          );
          const labelValue = optionLabel(select.options[index]);
          if (
            index >= 0 &&
            labelValue
              .toLocaleLowerCase()
              .startsWith(typed.toLocaleLowerCase()) &&
            labelValue.length > typed.length
          ) {
            input.value = labelValue;
            input.setSelectionRange(typed.length, labelValue.length);
          }
        });
      }
    },
    { signal },
  );
  input.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        if (!list.hidden) {
          event.preventDefault();
          close();
          input.value = committedLabel;
        }
        return;
      }
      if (event.key === "Tab") {
        close();
        commitText();
        return;
      }
      if (event.key === "Enter") {
        if (!list.hidden && activeIndex >= 0) {
          event.preventDefault();
          commitIndex(activeIndex);
        }
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      if (list.hidden) {
        const currentQuery = editable ? input.value : "";
        if (queryMode === "remote") query(currentQuery);
        else open(currentQuery);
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
        if (!root.contains(focused) && !list.contains(focused)) commitText();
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
  list.addEventListener("pointerdown", (event) => event.preventDefault(), {
    signal,
  });
  list.addEventListener(
    "pointermove",
    (event) => {
      const item = event.target.closest("[data-index]");
      const index = Number(item?.dataset.index);
      if (item && isEnabled(select.options[index])) setActive(index);
    },
    { signal },
  );
  list.addEventListener(
    "click",
    (event) => {
      const item = event.target.closest("[data-index]");
      if (item) commitIndex(Number(item.dataset.index));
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
  select.addEventListener(
    "change",
    () => {
      const option = selectedOption();
      committedLabel = optionLabel(option);
      input.value = committedLabel;
      hidden.value = option?.value || "";
      validate();
    },
    { signal },
  );
  select.form?.addEventListener(
    "reset",
    () => view.setTimeout(() => syncFromSelect(), 0),
    { signal },
  );
  root.addEventListener(
    "cj-combo-box-options",
    (event) => {
      const settings = event.detail || {};
      if ("label" in settings && label) {
        label.textContent = String(settings.label);
        input.setAttribute("aria-label", String(settings.label));
      }
      if ("value" in settings) setValue(settings.value);
      if ("placeholder" in settings)
        input.placeholder = String(settings.placeholder);
      if ("name" in settings) hidden.name = String(settings.name);
      if ("disabled" in settings) select.disabled = Boolean(settings.disabled);
      if ("required" in settings) required = Boolean(settings.required);
      if ("editable" in settings) editable = Boolean(settings.editable);
      if ("forceSelection" in settings)
        forceSelection = Boolean(settings.forceSelection);
      if ("minChars" in settings)
        minChars = Math.max(0, numberValue(settings.minChars));
      if ("typeAhead" in settings) typeAhead = Boolean(settings.typeAhead);
      if ("queryMode" in settings)
        queryMode = settings.queryMode === "remote" ? "remote" : "local";
      if ("queryDelay" in settings)
        queryDelay = Math.max(0, numberValue(settings.queryDelay));
      if ("match" in settings)
        match = settings.match === "contains" ? "contains" : "startsWith";
      if ("source" in settings) root.dataset.cjSource = String(settings.source);
      for (const [key, dataKey] of [
        ["queryParam", "cjQueryParam"],
        ["displayKey", "cjDisplayKey"],
        ["valueKey", "cjValueKey"],
        ["metaKey", "cjMetaKey"],
        ["descriptionKey", "cjDescriptionKey"],
        ["optionLayout", "cjOptionLayout"],
        ["loadingText", "cjLoadingText"],
        ["noResultsText", "cjNoResultsText"],
      ]) {
        if (key in settings) root.dataset[dataKey] = String(settings[key]);
      }
      input.required = required;
      input.readOnly = !editable;
      syncDisabled();
      validate();
      if (!list.hidden) render(currentQuery);
    },
    { signal },
  );

  const observer = new view.MutationObserver(() => {
    if (!list.hidden) render(currentQuery);
  });
  observer.observe(select, {
    attributes: true,
    childList: true,
    subtree: true,
  });
  syncFromSelect();
  return {
    open: () => open(""),
    close,
    query,
    value: () => hidden.value,
    setValue,
    validate: () => validate({ show: true }),
    setDisabled(nextDisabled) {
      select.disabled = Boolean(nextDisabled);
      syncDisabled();
    },
    destroy() {
      abort.abort();
      request?.abort();
      view.clearTimeout(queryTimer);
      observer.disconnect();
      control.remove();
      hidden.remove();
      error.remove();
      list.remove();
      root.classList.remove(
        "cj-combo-box--enhanced",
        "cj-combo-box--open",
        "cj-combo-box--disabled",
      );
      delete root.dataset.cjComboReady;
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

export function initComboBoxes(root = document) {
  const boxes = [...root.querySelectorAll("[data-cj-combo-box]")];
  if (root.nodeType === 1 && root.matches("[data-cj-combo-box]"))
    boxes.unshift(root);
  const controllers = boxes.map(createComboBox).filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}
