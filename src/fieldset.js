const collapsedState = (root) => root.dataset.cjCollapsed === "true";

export function createFieldset(root) {
  if (!(root instanceof root.ownerDocument.defaultView.HTMLFieldSetElement))
    return;
  const legend = root.querySelector(":scope > legend");
  const body = root.querySelector(":scope > .cj-fieldset__body");
  if (!legend || !body) return;

  const abort = new root.ownerDocument.defaultView.AbortController();
  let legendText =
    legend.querySelector(".cj-fieldset__legend-text")?.textContent ?? "";
  let collapsible = root.dataset.cjCollapsible === "true";
  let checkboxToggle = root.dataset.cjCheckboxToggle === "true";
  let checkboxName = root.dataset.cjCheckboxName || "";
  let checkboxValue = root.dataset.cjCheckboxValue || "on";
  const currentToggle = () => legend.querySelector("[data-cj-fieldset-toggle]");
  const currentCheckbox = () =>
    legend.querySelector("[data-cj-fieldset-checkbox]");
  const emit = (collapsed) => {
    const EventClass = root.ownerDocument.defaultView.CustomEvent;
    root.dispatchEvent(
      new EventClass("cj-fieldset-toggle", {
        bubbles: true,
        detail: { collapsed },
      }),
    );
  };
  const setCollapsed = (collapsed, options = {}) => {
    const next = Boolean(collapsed);
    const changed = collapsedState(root) !== next;
    root.dataset.cjCollapsed = String(next);
    root.classList.toggle("cj-fieldset--collapsed", next);
    root.classList.toggle(
      "cj-fieldset--toggleable",
      collapsible || checkboxToggle,
    );
    body.hidden = next;
    currentToggle()?.setAttribute("aria-expanded", String(!next));
    currentToggle()?.setAttribute(
      "aria-label",
      `${next ? "Expand" : "Collapse"} ${legendText}`,
    );
    const checkbox = currentCheckbox();
    if (checkbox) checkbox.checked = !next;
    if (changed && options.notify !== false) emit(next);
    return changed;
  };
  const renderLegend = () => {
    const document = root.ownerDocument;
    let control;
    if (checkboxToggle) {
      control = document.createElement("label");
      control.className = "cj-checkbox cj-fieldset__checkbox";
      const input = document.createElement("input");
      input.type = "checkbox";
      input.checked = !collapsedState(root);
      input.name = checkboxName;
      input.value = checkboxValue;
      input.disabled = root.disabled;
      input.dataset.cjFieldsetCheckbox = "";
      const label = document.createElement("span");
      const text = document.createElement("span");
      text.className = "cj-fieldset__legend-text";
      text.textContent = legendText;
      label.append(text);
      control.append(input, label);
    } else if (collapsible) {
      control = document.createElement("button");
      control.type = "button";
      control.className = "cj-fieldset__toggle";
      control.dataset.cjFieldsetToggle = "";
      control.setAttribute("aria-expanded", String(!collapsedState(root)));
      control.setAttribute(
        "aria-label",
        `${collapsedState(root) ? "Expand" : "Collapse"} ${legendText}`,
      );
      const icon = document.createElement("span");
      icon.className = "cj-fieldset__toggle-icon";
      icon.setAttribute("aria-hidden", "true");
      const text = document.createElement("span");
      text.className = "cj-fieldset__legend-text";
      text.textContent = legendText;
      control.append(icon);
      legend.replaceChildren(control, text);
      root.classList.toggle(
        "cj-fieldset--toggleable",
        collapsible || checkboxToggle,
      );
      return;
    } else {
      control = document.createElement("span");
      control.className = "cj-fieldset__legend-text";
      control.textContent = legendText;
    }
    legend.replaceChildren(control);
    root.classList.toggle(
      "cj-fieldset--toggleable",
      collapsible || checkboxToggle,
    );
    if (!collapsible && !checkboxToggle) setCollapsed(false, { notify: false });
  };

  root.addEventListener(
    "click",
    (event) => {
      if (root.disabled) return;
      const target = event.target;
      const checkbox = currentCheckbox();
      if (
        checkboxToggle &&
        checkbox &&
        target !== checkbox &&
        target.closest?.(".cj-fieldset__checkbox")
      ) {
        event.preventDefault();
        checkbox.click();
        return;
      }
      if (
        target.closest?.("[data-cj-fieldset-toggle]") ||
        (collapsible && target.closest?.(".cj-fieldset__legend-text"))
      )
        setCollapsed(!collapsedState(root));
    },
    { signal: abort.signal },
  );
  root.addEventListener(
    "change",
    (event) => {
      if (
        !root.disabled &&
        event.target.matches?.("[data-cj-fieldset-checkbox]")
      )
        setCollapsed(!event.target.checked);
    },
    { signal: abort.signal },
  );
  root.addEventListener(
    "cj-fieldset-options",
    (event) => {
      const options = event.detail || {};
      if ("collapsed" in options)
        setCollapsed(Boolean(options.collapsed), { notify: false });
      if ("disabled" in options) {
        root.disabled = Boolean(options.disabled);
        const checkbox = currentCheckbox();
        if (checkbox) checkbox.disabled = root.disabled;
      }
      if ("legend" in options) {
        legendText = String(options.legend);
        const text = legend.querySelector(".cj-fieldset__legend-text");
        if (text) text.textContent = legendText;
        currentToggle()?.setAttribute(
          "aria-label",
          `${collapsedState(root) ? "Expand" : "Collapse"} ${legendText}`,
        );
      }
      let render = false;
      if ("collapsible" in options) {
        collapsible = Boolean(options.collapsible);
        render = true;
      }
      if ("checkboxToggle" in options) {
        checkboxToggle = Boolean(options.checkboxToggle);
        render = true;
      }
      if ("checkboxName" in options) {
        checkboxName = String(options.checkboxName);
        render = true;
      }
      if ("checkboxValue" in options) {
        checkboxValue = String(options.checkboxValue);
        render = true;
      }
      if (render) renderLegend();
    },
    { signal: abort.signal },
  );
  setCollapsed((collapsible || checkboxToggle) && collapsedState(root), {
    notify: false,
  });

  return {
    setCollapsed,
    destroy: () => abort.abort(),
  };
}

export function initFieldsets(root = document) {
  const initialized = [...root.querySelectorAll("[data-cj-fieldset]")]
    .map(createFieldset)
    .filter(Boolean);
  return () => initialized.forEach((controller) => controller.destroy());
}
