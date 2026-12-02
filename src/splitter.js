const instances = new WeakMap();

export function createSplitter(button, panel) {
  if (!button || !panel) throw new TypeError("Expected a button and panel");
  if (instances.has(button)) return instances.get(button);
  const abort = new button.ownerDocument.defaultView.AbortController();
  const collapseLabel =
    button.dataset.cjCollapseLabel ||
    button.getAttribute("aria-label") ||
    "Collapse panel";
  const expandLabel = button.dataset.cjExpandLabel || "Expand panel";
  button.addEventListener(
    "click",
    () => {
      const collapsed = panel.classList.toggle("cj-panel--collapsed");
      button.setAttribute("aria-expanded", String(!collapsed));
      panel.toggleAttribute("inert", collapsed);
      if (collapsed) panel.setAttribute("aria-hidden", "true");
      else panel.removeAttribute("aria-hidden");
      const label = collapsed ? expandLabel : collapseLabel;
      button.setAttribute("aria-label", label);
      button.title = label;
    },
    { signal: abort.signal },
  );
  const instance = {
    destroy() {
      abort.abort();
      instances.delete(button);
    },
  };
  instances.set(button, instance);
  return instance;
}
