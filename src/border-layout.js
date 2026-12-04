const instances = new WeakMap();

const positions = new Set(["north", "south", "east", "west", "center"]);
const regionFor = (root, position) =>
  positions.has(String(position))
    ? root.querySelector(`[data-cj-border-region="${position}"]`)
    : null;

export function createBorderLayout(root) {
  if (!root?.matches?.("[data-cj-border-layout]"))
    throw new TypeError("createBorderLayout expects a border layout");
  const existing = instances.get(root);
  if (existing) return existing;
  const view = root.ownerDocument.defaultView;
  const abort = new view.AbortController();

  const sync = (region) => {
    const button = region.querySelector(":scope > [data-cj-border-collapse]");
    if (!button) return;
    const expanded = region.open;
    const title = region.querySelector(".cj-panel__title")?.textContent.trim();
    button.setAttribute("aria-expanded", String(expanded));
    button.setAttribute("aria-label", `Collapse ${title || "region"}`);
  };

  const setCollapsed = (position, collapsed, notify = true) => {
    const region = regionFor(root, position);
    if (!region?.matches?.("details")) return false;
    const open = !Boolean(collapsed);
    if (region.open === open) return false;
    region.open = open;
    sync(region);
    if (notify)
      root.dispatchEvent(
        new view.CustomEvent("cj-border-region-toggle", {
          bubbles: true,
          detail: { position: String(position), collapsed: !open },
        }),
      );
    return true;
  };

  root.querySelectorAll("details[data-cj-border-region]").forEach((region) => {
    const button = region.querySelector(":scope > [data-cj-border-collapse]");
    sync(region);
    button?.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        event.stopPropagation();
        setCollapsed(region.dataset.cjBorderRegion, true);
      },
      { signal: abort.signal },
    );
    region.addEventListener("toggle", () => sync(region), {
      signal: abort.signal,
    });
  });

  const instance = {
    setCollapsed,
    destroy() {
      abort.abort();
      instances.delete(root);
    },
  };
  instances.set(root, instance);
  return instance;
}

export function initBorderLayouts(root = document) {
  const layouts = root.matches?.("[data-cj-border-layout]")
    ? [root]
    : [...root.querySelectorAll("[data-cj-border-layout]")];
  const controllers = layouts.map(createBorderLayout);
  return () => controllers.forEach((controller) => controller.destroy());
}
