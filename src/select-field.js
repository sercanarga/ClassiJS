let nextId = 0;

export function createSelectField(root) {
  if (root.dataset.cjSelectReady) return;
  const select = root.querySelector("select");
  if (!select || select.multiple || select.size > 1) return;
  root.dataset.cjSelectReady = "true";
  const document = root.ownerDocument;
  const view = document.defaultView;
  const abort = new view.AbortController();
  const { signal } = abort;
  const label = select.labels?.[0];
  const originalFor = label?.htmlFor;
  const originalTabindex = select.getAttribute("tabindex");
  const originalAriaHidden = select.getAttribute("aria-hidden");
  const id = `cj-select-${++nextId}`;
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "cj-field__input cj-select__trigger";
  trigger.id = `${id}-trigger`;
  trigger.setAttribute("role", "combobox");
  trigger.setAttribute("aria-haspopup", "listbox");
  trigger.setAttribute("aria-expanded", "false");
  trigger.setAttribute("aria-controls", `${id}-list`);
  const accessibleName =
    select.getAttribute("aria-label") || label?.textContent?.trim();
  if (accessibleName) trigger.setAttribute("aria-label", accessibleName);
  for (const attribute of ["aria-labelledby", "aria-describedby"]) {
    if (select.hasAttribute(attribute))
      trigger.setAttribute(attribute, select.getAttribute(attribute));
  }
  const value = document.createElement("span");
  value.className = "cj-select__value";
  const arrow = document.createElement("span");
  arrow.className = "cj-select__arrow";
  arrow.setAttribute("aria-hidden", "true");
  trigger.append(value, arrow);
  const error = document.createElement("span");
  error.className = "cj-select__error";
  error.id = `${id}-error`;
  error.setAttribute("role", "alert");
  error.hidden = true;
  const list = document.createElement("div");
  list.className = "cj-select__list";
  list.id = `${id}-list`;
  list.setAttribute("role", "listbox");
  list.hidden = true;
  select.after(trigger, error);
  document.body.append(list);
  select.tabIndex = -1;
  select.setAttribute("aria-hidden", "true");
  if (label) label.htmlFor = trigger.id;
  root.classList.add("cj-select--enhanced");
  let active = select.selectedIndex;
  let keyboardActive = false;
  function close() {
    list.hidden = true;
    root.classList.remove("cj-select--open");
    trigger.setAttribute("aria-expanded", "false");
    trigger.removeAttribute("aria-activedescendant");
  }
  function render() {
    value.textContent = select.selectedOptions[0]?.textContent || "";
    trigger.disabled = select.disabled;
    if (select.required) trigger.setAttribute("aria-required", "true");
    else trigger.removeAttribute("aria-required");
    if (select.disabled) close();
    list.replaceChildren();
    [...select.options].forEach((option, index) => {
      const item = document.createElement("div");
      item.className = "cj-select__option";
      item.id = `${id}-option-${index}`;
      item.dataset.index = String(index);
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(option.selected));
      if (!list.hidden && keyboardActive && index === active)
        item.dataset.active = "";
      if (option.disabled || option.parentElement?.disabled)
        item.setAttribute("aria-disabled", "true");
      item.textContent = option.textContent;
      list.append(item);
    });
    if (!list.hidden && active >= 0)
      trigger.setAttribute("aria-activedescendant", `${id}-option-${active}`);
  }
  function open() {
    if (select.disabled) return;
    active = select.selectedIndex;
    keyboardActive = false;
    list.hidden = false;
    root.classList.add("cj-select--open");
    trigger.setAttribute("aria-expanded", "true");
    render();
    position();
  }
  function position(event) {
    if (list.hidden) return;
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
      const left = area.left + scroller.clientLeft;
      const top = area.top + scroller.clientTop;
      if (
        bounds.right <= left ||
        bounds.left >= left + scroller.clientWidth ||
        bounds.bottom <= top ||
        bounds.top >= top + scroller.clientHeight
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
    const preferred = Math.min(list.scrollHeight + border, 180);
    const below = viewportHeight - bounds.bottom + 1;
    const above = bounds.top + 1;
    const opensAbove = below < preferred && above > below;
    const available = opensAbove ? above : below;
    list.classList.toggle("cj-select__list--above", opensAbove);
    list.style.maxHeight = `${Math.min(available, 180)}px`;
    list.style.top = `${opensAbove ? above - Math.min(preferred, available) : bounds.bottom - 1}px`;
  }
  function selectIndex(index) {
    const option = select.options[index];
    if (!option || option.disabled || option.parentElement?.disabled) return;
    const changed = select.selectedIndex !== index;
    select.selectedIndex = index;
    active = index;
    render();
    if (changed) {
      select.dispatchEvent(new view.Event("input", { bubbles: true }));
      select.dispatchEvent(new view.Event("change", { bubbles: true }));
    }
    close();
    trigger.focus({ preventScroll: true });
  }
  trigger.addEventListener("click", () => (list.hidden ? open() : close()), {
    signal,
  });
  trigger.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") {
        if (!list.hidden) {
          event.preventDefault();
          close();
        }
        return;
      }
      if (event.key === "Tab") {
        close();
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (list.hidden) open();
        else selectIndex(active);
        return;
      }
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      if (list.hidden) open();
      const enabled = [...select.options]
        .map((option, i) =>
          !option.disabled && !option.parentElement?.disabled ? i : -1,
        )
        .filter((i) => i >= 0);
      if (!enabled.length) return;
      const position = enabled.indexOf(active);
      active =
        event.key === "Home"
          ? enabled[0]
          : event.key === "End"
            ? enabled.at(-1)
            : enabled[
                Math.max(
                  0,
                  Math.min(
                    enabled.length - 1,
                    position + (event.key === "ArrowDown" ? 1 : -1),
                  ),
                )
              ];
      keyboardActive = true;
      render();
      const item = list.children[active];
      if (item) {
        const bounds = item.getBoundingClientRect();
        const top = list.getBoundingClientRect().top + list.clientTop;
        const bottom = top + list.clientHeight;
        if (bounds.top < top) list.scrollTop -= top - bounds.top;
        else if (bounds.bottom > bottom)
          list.scrollTop += bounds.bottom - bottom;
      }
    },
    { signal },
  );
  list.addEventListener(
    "click",
    (event) => {
      const item = event.target.closest("[data-index]");
      if (item) selectIndex(Number(item.dataset.index));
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
  document.addEventListener(
    "toggle",
    () => {
      if (!list.hidden && !trigger.getClientRects().length) close();
    },
    { signal, capture: true },
  );
  function clearError() {
    trigger.removeAttribute("aria-invalid");
    error.hidden = true;
    error.textContent = "";
    const describedBy = select.getAttribute("aria-describedby");
    if (describedBy) trigger.setAttribute("aria-describedby", describedBy);
    else trigger.removeAttribute("aria-describedby");
  }
  select.addEventListener(
    "change",
    () => {
      clearError();
      render();
    },
    { signal },
  );
  select.addEventListener(
    "invalid",
    (event) => {
      event.preventDefault();
      trigger.setAttribute("aria-invalid", "true");
      error.textContent = select.validationMessage;
      error.hidden = false;
      trigger.setAttribute(
        "aria-describedby",
        [select.getAttribute("aria-describedby"), error.id]
          .filter(Boolean)
          .join(" "),
      );
      trigger.focus();
    },
    { signal },
  );
  select.form?.addEventListener(
    "reset",
    () =>
      view.setTimeout(() => {
        clearError();
        render();
      }, 0),
    {
      signal,
    },
  );
  const observer = new view.MutationObserver(render);
  observer.observe(select, {
    attributes: true,
    childList: true,
    subtree: true,
  });
  render();
  return {
    destroy() {
      abort.abort();
      observer.disconnect();
      trigger.remove();
      error.remove();
      list.remove();
      root.classList.remove("cj-select--enhanced", "cj-select--open");
      delete root.dataset.cjSelectReady;
      if (originalTabindex === null) select.removeAttribute("tabindex");
      else select.setAttribute("tabindex", originalTabindex);
      if (originalAriaHidden === null) select.removeAttribute("aria-hidden");
      else select.setAttribute("aria-hidden", originalAriaHidden);
      if (label) label.htmlFor = originalFor;
    },
  };
}
export function initSelectFields(root = document) {
  const fields = [...root.querySelectorAll(".cj-select")];
  if (root.nodeType === 1 && root.matches(".cj-select")) fields.unshift(root);
  const controllers = fields.map(createSelectField).filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}
