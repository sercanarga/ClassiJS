const pad = (value) => String(value).padStart(2, "0");
const iso = (date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
const parse = (value) => {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : undefined;
};
const event = (node, type, detail) =>
  new node.ownerDocument.defaultView.CustomEvent(type, {
    bubbles: true,
    detail,
  });

export function createMonthPicker(root) {
  if (root.dataset.monthPickerReady === "true") return;
  const document = root.ownerDocument;
  const view = document.defaultView;
  const abort = new view.AbortController();
  const { signal } = abort;
  const input = root.querySelector("[data-picker-input]");
  let month = Number(root.dataset.selectedMonth);
  let year = Number(root.dataset.selectedYear);
  let firstYear = Number(root.dataset.firstYear);
  let locale = root.dataset.locale || "en-US";
  let hasSelection = Boolean(root.dataset.value);
  let committedMonth = month;
  let committedYear = year;
  let committedHasSelection = hasSelection;
  const buttons = () => [...root.querySelectorAll("[data-month], [data-year]")];

  function render() {
    root.dataset.selectedMonth = String(month);
    root.dataset.selectedYear = String(year);
    root.dataset.firstYear = String(firstYear);
    root.querySelectorAll("[data-month]").forEach((button) => {
      const value = Number(button.dataset.month);
      button.textContent = new Intl.DateTimeFormat(locale, {
        month: "short",
      }).format(new Date(2020, value, 1));
      const selected = hasSelection && value === month;
      button.classList.toggle("cj-month-picker__item--selected", selected);
      button.setAttribute("aria-selected", String(selected));
    });
    const values = Array.from({ length: 5 }, (_, index) => [
      firstYear + index,
      firstYear + index + 5,
    ]).flat();
    root.querySelectorAll("[data-year]").forEach((button, index) => {
      const value = values[index];
      button.dataset.year = String(value);
      button.textContent = String(value);
      const selected = hasSelection && value === year;
      button.classList.toggle("cj-month-picker__item--selected", selected);
      button.setAttribute("aria-selected", String(selected));
    });
  }

  function commit() {
    hasSelection = true;
    committedMonth = month;
    committedYear = year;
    committedHasSelection = true;
    const value = `${year}-${pad(month + 1)}`;
    root.dataset.value = value;
    if (input) {
      input.value = value;
      input.dispatchEvent(new view.Event("input", { bubbles: true }));
      input.dispatchEvent(new view.Event("change", { bubbles: true }));
    }
    root.dispatchEvent(event(root, "cj-month-change", { value, year, month }));
  }

  root.addEventListener(
    "click",
    (click) => {
      const target = click.target.closest("button");
      if (
        !target ||
        !root.contains(target) ||
        target.disabled ||
        root.getAttribute("aria-disabled") === "true"
      )
        return;
      if (target.matches("[data-month]")) month = Number(target.dataset.month);
      else if (target.matches("[data-year]"))
        year = Number(target.dataset.year);
      else if (target.dataset.yearPage) {
        firstYear += target.dataset.yearPage === "next" ? 10 : -10;
        render();
        return;
      } else if (target.matches("[data-month-confirm]")) {
        commit();
        return;
      } else if (target.matches("[data-month-cancel]")) {
        month = committedMonth;
        year = committedYear;
        hasSelection = committedHasSelection;
        render();
        root.dispatchEvent(event(root, "cj-month-cancel", {}));
        return;
      } else return;
      hasSelection = true;
      render();
      if (root.dataset.showButtons === "false") commit();
    },
    { signal },
  );
  root.addEventListener(
    "keydown",
    (keydown) => {
      if (keydown.key === "Escape") {
        root.dispatchEvent(event(root, "cj-month-cancel", {}));
        return;
      }
      const items = buttons();
      const index = items.indexOf(document.activeElement);
      if (index < 0) return;
      const columns = 2;
      const movement = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -columns,
        ArrowDown: columns,
      }[keydown.key];
      if (!movement) return;
      keydown.preventDefault();
      items[Math.max(0, Math.min(items.length - 1, index + movement))]?.focus();
    },
    { signal },
  );
  const controller = {
    setValue(value) {
      if (!value) {
        hasSelection = false;
        committedHasSelection = false;
        root.dataset.value = "";
        if (input) input.value = "";
        render();
        return;
      }
      const [nextYear, nextMonth] = value.split("-").map(Number);
      if (!Number.isFinite(nextYear) || !Number.isFinite(nextMonth)) return;
      month = nextMonth - 1;
      year = nextYear;
      hasSelection = true;
      committedMonth = month;
      committedYear = year;
      committedHasSelection = true;
      firstYear = year - 4;
      root.dataset.value = value;
      if (input) input.value = value;
      render();
    },
    destroy() {
      abort.abort();
      delete root.dataset.monthPickerReady;
    },
  };
  root.addEventListener(
    "cj-picker-options",
    (change) => {
      const options = change.detail || {};
      if ("value" in options) controller.setValue(options.value);
      if ("name" in options && input) input.name = options.name;
      if ("label" in options) root.setAttribute("aria-label", options.label);
      if ("locale" in options) {
        locale = options.locale || "en-US";
        render();
      }
      if ("showButtons" in options) {
        root.dataset.showButtons = String(options.showButtons);
        root
          .querySelector(":scope > .cj-month-picker__footer")
          ?.toggleAttribute("hidden", !options.showButtons);
      }
      if ("disabled" in options) {
        if (options.disabled) root.setAttribute("aria-disabled", "true");
        else root.removeAttribute("aria-disabled");
        root.querySelectorAll("button").forEach((button) => {
          if (options.disabled) button.tabIndex = -1;
          else button.removeAttribute("tabindex");
        });
      }
    },
    { signal },
  );
  root.dataset.monthPickerReady = "true";
  render();
  return controller;
}

export function createDatePicker(root) {
  if (root.dataset.datePickerReady === "true") return;
  const document = root.ownerDocument;
  const view = document.defaultView;
  const abort = new view.AbortController();
  const { signal } = abort;
  const input = root.querySelector(":scope > [data-picker-input]");
  const calendar = root.querySelector(".cj-date-picker__calendar");
  const label = root.querySelector("[data-month-label]");
  const overlay = root.querySelector("[data-month-overlay]");
  const toggle = root.querySelector("[data-month-toggle]");
  const embeddedMonth = overlay?.querySelector("[data-month-picker]");
  const monthController = embeddedMonth
    ? createMonthPicker(embeddedMonth)
    : undefined;
  let selected = parse(root.dataset.value);
  let current = parse(root.dataset.view) || selected || new Date();
  current = new Date(current.getFullYear(), current.getMonth(), 1);
  let today = parse(root.dataset.today) || new Date();
  let locale = root.dataset.locale || "en-US";

  function render() {
    const monthLabel = new Intl.DateTimeFormat(locale, {
      month: "long",
      year: "numeric",
    }).format(current);
    label.textContent = monthLabel;
    calendar.setAttribute("aria-label", monthLabel);
    root.dataset.view = iso(current);
    const first = new Date(current);
    first.setDate(1 - first.getDay());
    root.querySelectorAll("[data-date]").forEach((button, index) => {
      const date = new Date(first);
      date.setDate(first.getDate() + index);
      const value = iso(date);
      const cell = button.closest("td");
      const isSelected = selected && iso(selected) === value;
      const isToday = iso(today) === value;
      const outside = date.getMonth() !== current.getMonth();
      const disabled =
        (root.dataset.min && value < root.dataset.min) ||
        (root.dataset.max && value > root.dataset.max);
      button.dataset.date = value;
      button.textContent = String(date.getDate());
      button.disabled = Boolean(disabled);
      button.tabIndex =
        root.getAttribute("aria-disabled") !== "true" &&
        (isSelected || (!selected && isToday))
          ? 0
          : -1;
      button.setAttribute(
        "aria-label",
        new Intl.DateTimeFormat(locale, { dateStyle: "full" }).format(date),
      );
      cell.setAttribute("aria-selected", String(Boolean(isSelected)));
      cell.classList.toggle("cj-date-picker__cell--outside", outside);
      cell.classList.toggle(
        "cj-date-picker__cell--selected",
        Boolean(isSelected),
      );
      cell.classList.toggle("cj-date-picker__cell--today", isToday);
      cell.classList.toggle(
        "cj-date-picker__cell--disabled",
        Boolean(disabled),
      );
    });
    monthController?.setValue(
      `${current.getFullYear()}-${pad(current.getMonth() + 1)}`,
    );
  }

  function select(value, notify = true) {
    const date = parse(value);
    if (!date) return;
    selected = date;
    current = new Date(date.getFullYear(), date.getMonth(), 1);
    root.dataset.value = value;
    if (input) {
      input.value = value;
      if (notify) {
        input.dispatchEvent(new view.Event("input", { bubbles: true }));
        input.dispatchEvent(new view.Event("change", { bubbles: true }));
      }
    }
    render();
    if (notify)
      root.dispatchEvent(event(root, "cj-date-change", { value, date }));
  }

  function closeMonths() {
    if (!overlay) return;
    overlay.hidden = true;
    toggle?.setAttribute("aria-expanded", "false");
  }

  root.addEventListener(
    "click",
    (click) => {
      const target = click.target.closest("button");
      if (
        !target ||
        !root.contains(target) ||
        target.disabled ||
        root.getAttribute("aria-disabled") === "true"
      )
        return;
      if (target.dataset.date) select(target.dataset.date);
      else if (target.dataset.datePage) {
        current.setMonth(
          current.getMonth() + (target.dataset.datePage === "next" ? 1 : -1),
        );
        render();
      } else if (target.matches("[data-date-today]")) select(iso(today));
      else if (target.matches("[data-month-toggle]") && overlay) {
        overlay.hidden = !overlay.hidden;
        toggle.setAttribute("aria-expanded", String(!overlay.hidden));
      }
    },
    { signal },
  );
  root.addEventListener(
    "cj-month-change",
    (change) => {
      if (change.target === root) return;
      current = new Date(change.detail.year, change.detail.month, 1);
      closeMonths();
      render();
      toggle?.focus();
    },
    { signal },
  );
  root.addEventListener(
    "cj-month-cancel",
    (cancel) => {
      if (cancel.target === root) return;
      closeMonths();
      toggle?.focus();
    },
    { signal },
  );
  calendar.addEventListener(
    "keydown",
    (keydown) => {
      const button = keydown.target.closest("[data-date]");
      if (!button) return;
      if (keydown.key === "Enter" || keydown.key === " ") {
        keydown.preventDefault();
        select(button.dataset.date);
        return;
      }
      const movement = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -7,
        ArrowDown: 7,
        Home: -new Date(`${button.dataset.date}T12:00:00`).getDay(),
        End: 6 - new Date(`${button.dataset.date}T12:00:00`).getDay(),
      }[keydown.key];
      if (movement == null) return;
      keydown.preventDefault();
      const date = parse(button.dataset.date);
      date.setDate(date.getDate() + movement);
      current = new Date(date.getFullYear(), date.getMonth(), 1);
      render();
      root.querySelector(`[data-date="${iso(date)}"]`)?.focus();
    },
    { signal },
  );
  document.addEventListener(
    "pointerdown",
    (pointer) => {
      if (!overlay?.hidden && !root.contains(pointer.target)) closeMonths();
    },
    { signal },
  );
  const controller = {
    setValue(value) {
      if (value) select(value, false);
      else {
        selected = undefined;
        root.dataset.value = "";
        if (input) input.value = "";
        render();
      }
    },
    destroy() {
      abort.abort();
      monthController?.destroy();
      delete root.dataset.datePickerReady;
    },
  };
  root.addEventListener(
    "cj-picker-options",
    (change) => {
      const options = change.detail || {};
      if ("value" in options) controller.setValue(options.value);
      if ("viewDate" in options) {
        const viewDate = parse(options.viewDate);
        if (viewDate)
          current = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
      }
      if ("today" in options) today = parse(options.today) || today;
      if ("min" in options) root.dataset.min = options.min;
      if ("max" in options) root.dataset.max = options.max;
      if ("name" in options && input) input.name = options.name;
      if ("label" in options) root.setAttribute("aria-label", options.label);
      if ("locale" in options) locale = options.locale || "en-US";
      if ("showToday" in options)
        root
          .querySelector(":scope > .cj-date-picker__footer")
          ?.toggleAttribute("hidden", !options.showToday);
      if ("disabled" in options) {
        if (options.disabled) root.setAttribute("aria-disabled", "true");
        else root.removeAttribute("aria-disabled");
        root.querySelectorAll("button").forEach((button) => {
          if (options.disabled) button.tabIndex = -1;
          else button.removeAttribute("tabindex");
        });
        const todayButton = root.querySelector("[data-date-today]");
        if (todayButton) todayButton.disabled = options.disabled;
      }
      render();
    },
    { signal },
  );
  root.dataset.datePickerReady = "true";
  render();
  return controller;
}

export function initPickers(root = document) {
  const dateControllers = [...root.querySelectorAll("[data-date-picker]")]
    .map(createDatePicker)
    .filter(Boolean);
  const monthControllers = [...root.querySelectorAll("[data-month-picker]")]
    .map(createMonthPicker)
    .filter(Boolean);
  return () =>
    [...dateControllers, ...monthControllers].forEach((controller) =>
      controller.destroy(),
    );
}
