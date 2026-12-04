const pad = (value) => String(value).padStart(2, "0");
const timeValue = (minutes) =>
  `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
const timeLabel = (minutes) => {
  const hours = Math.floor(minutes / 60);
  return `${hours % 12 || 12}:${pad(minutes % 60)} ${hours < 12 ? "AM" : "PM"}`;
};
const parseTime = (value, fallback) => {
  const match = value?.match(/^(\d{2}):(\d{2})$/);
  if (!match) return fallback;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : fallback;
};

export function createTemporalField(root) {
  if (root.dataset.temporalFieldReady === "true") return;
  const input = root.querySelector(
    '[data-temporal-input], input[type="date"], input[type="time"]',
  );
  const trigger = root.querySelector("[data-temporal-trigger]");
  const popup = root.querySelector("[data-temporal-popup]");
  if (!input || !trigger || !popup) return;
  const document = root.ownerDocument;
  const view = document.defaultView;
  const abort = new view.AbortController();
  const { signal } = abort;
  const control = input.closest(".cj-trigger-field");
  const isTime =
    root.dataset.temporalKind === "time" ||
    (!root.dataset.temporalKind && input.type === "time");
  const popupParent = popup.parentNode;
  const popupNext = popup.nextSibling;
  if (!isTime) document.body.append(popup);
  let active = -1;

  const options = () => [...popup.querySelectorAll("[data-time]")];
  const updateField = () => {
    root.classList.toggle("cj-temporal-field--valued", Boolean(input.value));
    trigger.disabled = input.disabled || input.readOnly;
    if (input.disabled || input.readOnly) close();
  };
  const renderTimeOptions = () => {
    if (!isTime) return;
    const increment = Math.max(1, Number(root.dataset.timeIncrement) || 15);
    const minimum = parseTime(input.min, 0);
    const maximum = parseTime(input.max, 24 * 60 - 1);
    const fragment = document.createDocumentFragment();
    let selected = -1;
    for (let minutes = 0, index = 0; minutes < 24 * 60; minutes += increment) {
      if (minutes < minimum || minutes > maximum) continue;
      const value = timeValue(minutes);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "cj-time-picker__option";
      button.id = `${popup.id}-option-${index}`;
      button.dataset.time = value;
      button.setAttribute("role", "option");
      button.setAttribute("aria-selected", String(value === input.value));
      button.tabIndex = -1;
      button.textContent = timeLabel(minutes);
      if (value === input.value) selected = index;
      fragment.append(button);
      index++;
    }
    popup.replaceChildren(fragment);
    active = selected >= 0 ? selected : 0;
    markActive();
  };
  const markActive = () => {
    options().forEach((option, index) => {
      option.toggleAttribute("data-active", !popup.hidden && index === active);
      option.setAttribute(
        "aria-selected",
        String(option.dataset.time === input.value),
      );
    });
    const option = options()[active];
    if (option && !popup.hidden)
      trigger.setAttribute("aria-activedescendant", option.id || popup.id);
    else trigger.removeAttribute("aria-activedescendant");
  };
  const syncDatePicker = () => {
    if (isTime) return;
    const picker = popup.matches("[data-date-picker]")
      ? popup
      : popup.querySelector("[data-date-picker]");
    picker?.dispatchEvent(
      new view.CustomEvent("cj-picker-options", {
        detail: {
          value: input.value || root.dataset.today,
          today: root.dataset.today,
          min: input.min,
          max: input.max,
          disabled: input.disabled || input.readOnly,
          locale: root.dataset.locale,
          showToday: root.dataset.showToday !== "false",
        },
      }),
    );
  };
  function close({ focus = false } = {}) {
    if (popup.hidden) return;
    popup.hidden = true;
    root.classList.remove("cj-temporal-field--open");
    trigger.setAttribute("aria-expanded", "false");
    trigger.removeAttribute("aria-activedescendant");
    if (focus) trigger.focus({ preventScroll: true });
  }
  function position(event) {
    if (popup.hidden) return;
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
    if (isTime)
      popup.style.width = `${Math.min(bounds.width, viewportWidth)}px`;
    else popup.style.removeProperty("width");
    const width = popup.offsetWidth;
    const left = Math.max(0, Math.min(bounds.left, viewportWidth - width));
    popup.style.left = `${left + (isTime ? 0 : view.scrollX)}px`;
    const contentHeight = isTime ? popup.scrollHeight : popup.offsetHeight;
    const maximum = isTime
      ? Math.max(1, Number(root.dataset.pickerMaxHeight) || 300)
      : contentHeight;
    const preferred = Math.min(contentHeight, maximum);
    const below = viewportHeight - bounds.bottom + 1;
    const above = bounds.top + 1;
    const opensAbove = below < preferred && above > below;
    const available = Math.max(1, opensAbove ? above : below);
    popup.classList.toggle("cj-temporal-popup--above", opensAbove);
    popup.style.maxHeight = `${Math.min(preferred, available)}px`;
    const height = Math.min(contentHeight, preferred, available);
    const top = opensAbove ? above - height : bounds.bottom - 1;
    popup.style.top = `${top + (isTime ? 0 : view.scrollY)}px`;
  }
  function open() {
    if (input.disabled || input.readOnly) return;
    document.querySelectorAll(".cj-temporal-field--open").forEach((field) => {
      if (field !== root)
        field.dispatchEvent(new view.CustomEvent("cj-temporal-close"));
    });
    if (isTime) renderTimeOptions();
    else syncDatePicker();
    popup.hidden = false;
    root.classList.add("cj-temporal-field--open");
    trigger.setAttribute("aria-expanded", "true");
    markActive();
    position();
    options()[active]?.scrollIntoView({ block: "nearest" });
  }
  function setValue(value) {
    if (input.value === value) {
      close({ focus: true });
      return;
    }
    input.value = value;
    updateField();
    input.dispatchEvent(new view.Event("input", { bubbles: true }));
    input.dispatchEvent(new view.Event("change", { bubbles: true }));
    close({ focus: true });
  }

  trigger.addEventListener("click", () => (popup.hidden ? open() : close()), {
    signal,
  });
  input.addEventListener(
    "input",
    () => {
      updateField();
      if (isTime && !popup.hidden) renderTimeOptions();
      if (!isTime && !popup.hidden) syncDatePicker();
    },
    { signal },
  );
  if (!isTime)
    input.addEventListener(
      "click",
      () => {
        if (popup.hidden) open();
      },
      { signal },
    );
  input.addEventListener("change", updateField, { signal });
  input.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") close();
      else if (event.key === "ArrowDown" && (event.altKey || popup.hidden)) {
        event.preventDefault();
        open();
      }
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
        return;
      }
      if (event.key === "Tab") {
        close();
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (popup.hidden) open();
        else if (isTime) setValue(options()[active]?.dataset.time || "");
        return;
      }
      if (
        !isTime ||
        !["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)
      )
        return;
      event.preventDefault();
      if (popup.hidden) open();
      const last = options().length - 1;
      active =
        event.key === "Home"
          ? 0
          : event.key === "End"
            ? last
            : Math.max(
                0,
                Math.min(last, active + (event.key === "ArrowDown" ? 1 : -1)),
              );
      markActive();
      options()[active]?.scrollIntoView({ block: "nearest" });
    },
    { signal },
  );
  popup.addEventListener(
    "click",
    (event) => {
      const option = event.target.closest("[data-time]");
      if (option) setValue(option.dataset.time);
    },
    { signal },
  );
  popup.addEventListener(
    "pointermove",
    (event) => {
      if (!isTime) return;
      const option = event.target.closest("[data-time]");
      const index = options().indexOf(option);
      if (index >= 0 && index !== active) {
        active = index;
        markActive();
      }
    },
    { signal },
  );
  popup.addEventListener(
    "cj-date-change",
    (event) => {
      if (event.target.matches("[data-date-picker]"))
        setValue(event.detail.value);
    },
    { signal },
  );
  document.addEventListener(
    "pointerdown",
    (event) => {
      if (!root.contains(event.target) && !popup.contains(event.target))
        close();
    },
    { signal },
  );
  document.addEventListener("scroll", position, { signal, capture: true });
  view.addEventListener("resize", position, { signal });
  root.addEventListener("cj-temporal-close", () => close(), { signal });
  root.addEventListener(
    "cj-temporal-options",
    (event) => {
      const values = event.detail || {};
      if ("today" in values) root.dataset.today = values.today;
      if ("locale" in values) root.dataset.locale = values.locale;
      if ("showToday" in values)
        root.dataset.showToday = String(values.showToday);
      if ("increment" in values)
        root.dataset.timeIncrement = String(values.increment);
      if ("pickerMaxHeight" in values) {
        root.dataset.pickerMaxHeight = String(values.pickerMaxHeight);
        popup.style.setProperty(
          "--cj-time-picker-max-height",
          `${values.pickerMaxHeight}px`,
        );
      }
      if (isTime) renderTimeOptions();
      else syncDatePicker();
      position();
    },
    { signal },
  );
  input.form?.addEventListener("reset", () => view.setTimeout(updateField, 0), {
    signal,
  });
  const observer = new view.MutationObserver(() => {
    updateField();
    if (isTime) renderTimeOptions();
    else syncDatePicker();
  });
  observer.observe(input, {
    attributes: true,
    attributeFilter: ["disabled", "min", "max"],
  });
  root.dataset.temporalFieldReady = "true";
  updateField();
  if (isTime) renderTimeOptions();
  return {
    open,
    close,
    destroy() {
      abort.abort();
      observer.disconnect();
      close();
      if (!isTime && popupParent)
        popupParent.insertBefore(
          popup,
          popupNext?.parentNode === popupParent ? popupNext : null,
        );
      delete root.dataset.temporalFieldReady;
    },
  };
}

export function initTemporalFields(root = document) {
  const fields = [...root.querySelectorAll(".cj-temporal-field")];
  if (root.nodeType === 1 && root.matches(".cj-temporal-field"))
    fields.unshift(root);
  const controllers = fields.map(createTemporalField).filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}
