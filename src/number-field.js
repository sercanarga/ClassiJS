export function createNumberField(root) {
  const input = root.querySelector('input[type="number"]');
  if (!input || root.dataset.numberFieldReady === "true") return;
  const onClick = (event) => {
    const button = event.target.closest("[data-number-step]");
    if (!button || input.disabled || input.readOnly) return;
    if (button.dataset.numberStep === "up") input.stepUp();
    else input.stepDown();
    const EventConstructor = input.ownerDocument.defaultView.Event;
    input.dispatchEvent(new EventConstructor("input", { bubbles: true }));
    input.dispatchEvent(new EventConstructor("change", { bubbles: true }));
    input.focus();
  };
  root.dataset.numberFieldReady = "true";
  root.addEventListener("click", onClick);
  return {
    destroy() {
      root.removeEventListener("click", onClick);
      delete root.dataset.numberFieldReady;
    },
  };
}

export function initNumberFields(root = document) {
  const controllers = [...root.querySelectorAll(".cj-number-field")]
    .map(createNumberField)
    .filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}
