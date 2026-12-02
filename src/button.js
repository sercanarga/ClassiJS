const isDisabled = (button) =>
  button.disabled || button.getAttribute("aria-disabled") === "true";

const emitToggle = (button, pressed) => {
  const EventClass = button.ownerDocument.defaultView?.CustomEvent;
  if (!EventClass) return;
  button.dispatchEvent(
    new EventClass("cj-button-toggle", {
      bubbles: true,
      detail: { button, pressed },
    }),
  );
};

const setPressed = (button, pressed, notify = true) => {
  const next = Boolean(pressed);
  if (button.getAttribute("aria-pressed") === String(next)) return false;
  button.setAttribute("aria-pressed", String(next));
  if (notify) emitToggle(button, next);
  return true;
};

export function createButton(button) {
  if (!(button instanceof button.ownerDocument.defaultView.HTMLButtonElement))
    return;
  const abort = new button.ownerDocument.defaultView.AbortController();
  button.addEventListener(
    "click",
    () => {
      if (!button.hasAttribute("data-cj-toggle") || isDisabled(button)) return;
      setPressed(button, button.getAttribute("aria-pressed") !== "true");
    },
    { signal: abort.signal },
  );
  return {
    setPressed: (pressed, options = {}) =>
      setPressed(button, pressed, options.notify !== false),
    destroy: () => abort.abort(),
  };
}

const directButtons = (root) =>
  [...root.children].filter((child) => child.matches?.("button.cj-button"));

export function createSegmentedButton(root) {
  if (!(root instanceof root.ownerDocument.defaultView.HTMLElement)) return;
  const abort = new root.ownerDocument.defaultView.AbortController();
  let allowToggle = root.dataset.cjAllowToggle !== "false";
  let allowMultiple = root.hasAttribute("data-cj-allow-multiple");
  let allowDepress = root.hasAttribute("data-cj-allow-depress");
  const buttons = directButtons(root);
  const allButtons = [...root.querySelectorAll("button.cj-button")];
  const originalDisabled = new WeakMap(
    allButtons.map((button) => [button, button.disabled]),
  );

  const syncDisabled = (disabled) => {
    root.classList.toggle("cj-segmented-button--disabled", disabled);
    if (disabled) root.setAttribute("aria-disabled", "true");
    else root.removeAttribute("aria-disabled");
    allButtons.forEach((button) => {
      button.disabled = disabled || originalDisabled.get(button);
    });
  };

  const syncToggleState = () => {
    if (!allowToggle) {
      buttons.forEach((button) => {
        delete button.dataset.cjSegmentItem;
        button.removeAttribute("aria-pressed");
      });
      return;
    }
    let selected = false;
    buttons.forEach((button) => {
      button.dataset.cjSegmentItem = "";
      const pressed = button.getAttribute("aria-pressed") === "true";
      if (!allowMultiple && selected && pressed)
        button.setAttribute("aria-pressed", "false");
      else {
        button.setAttribute("aria-pressed", String(pressed));
        selected ||= pressed;
      }
    });
  };

  syncToggleState();
  syncDisabled(root.getAttribute("aria-disabled") === "true");

  root.addEventListener(
    "cj-segmented-options",
    (event) => {
      const options = event.detail || {};
      if ("allowToggle" in options) allowToggle = Boolean(options.allowToggle);
      if ("allowMultiple" in options)
        allowMultiple = Boolean(options.allowMultiple);
      if ("allowDepress" in options)
        allowDepress = Boolean(options.allowDepress);
      if ("disabled" in options) syncDisabled(Boolean(options.disabled));
      syncToggleState();
    },
    { signal: abort.signal },
  );

  root.addEventListener(
    "click",
    (event) => {
      const button = event.target.closest?.("button.cj-button");
      if (!button || button.parentElement !== root || isDisabled(button))
        return;
      if (!allowToggle) return;
      const pressed = button.getAttribute("aria-pressed") === "true";
      if (pressed && !allowDepress && !allowMultiple) return;
      if (!allowMultiple && !pressed)
        buttons.forEach((peer) => {
          if (peer !== button) setPressed(peer, false);
        });
      setPressed(button, !pressed);
    },
    { signal: abort.signal },
  );

  return {
    setPressed(indexes, options = {}) {
      const values = new Set(
        (Array.isArray(indexes) ? indexes : [indexes]).map(Number),
      );
      buttons.forEach((button, index) =>
        setPressed(
          button,
          values.has(index) &&
            (allowMultiple || values.values().next().value === index),
          options.notify !== false,
        ),
      );
    },
    destroy: () => abort.abort(),
  };
}

export function initButtons(root = document) {
  const groups = [
    ...(root.matches?.("[data-cj-segmented]") ? [root] : []),
    ...root.querySelectorAll("[data-cj-segmented]"),
  ];
  const groupControllers = groups
    .map((group) => createSegmentedButton(group))
    .filter(Boolean);
  const buttons = [
    ...(root.matches?.("button.cj-button") ? [root] : []),
    ...root.querySelectorAll("button.cj-button"),
  ];
  const buttonControllers = buttons
    .filter((button) => !button.closest("[data-cj-segmented]"))
    .map((button) => createButton(button))
    .filter(Boolean);
  return () => {
    groupControllers.forEach((controller) => controller.destroy());
    buttonControllers.forEach((controller) => controller.destroy());
  };
}
