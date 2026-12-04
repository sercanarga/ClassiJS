const instances = new WeakMap();

const snapValue = (value, ratio, mode) => {
  const scaled = value * ratio;
  const snapped =
    mode === "ceil" ? Math.ceil(scaled - 0.001) : Math.round(scaled);
  const delta = snapped / ratio - value;
  return Math.abs(delta) < 0.001 ? 0 : delta;
};

export function createPixelSnap(root) {
  if (!root?.matches?.("[data-cj-pixel-snap]"))
    throw new TypeError("createPixelSnap expects a pixel-snap layout");
  const existing = instances.get(root);
  if (existing) return existing;
  const view = root.ownerDocument.defaultView;
  const mode = root.dataset.cjPixelSnap;
  const items = () =>
    [...root.children].filter(
      (child) => !child.hasAttribute("data-cj-pixel-snap-ignore"),
    );
  const originals = new WeakMap();
  let frame = 0;

  const apply = () => {
    frame = 0;
    const children = items();
    for (const child of children) {
      if (!originals.has(child))
        originals.set(child, {
          position: child.style.position,
          inline: child.style.insetInlineStart,
          block: child.style.insetBlockStart,
        });
      const original = originals.get(child);
      child.style.position = original.position;
      child.style.insetInlineStart = original.inline;
      child.style.insetBlockStart = original.block;
    }
    const ratio = view.devicePixelRatio || 1;
    for (const child of children) {
      const original = originals.get(child);
      if (original.position || original.inline || original.block) continue;
      const rect = child.getBoundingClientRect();
      const x = snapValue(
        rect.x,
        ratio,
        mode === "ceil-inline" ? "ceil" : "round",
      );
      const y = snapValue(rect.y, ratio, "round");
      if (x || y) {
        child.style.position = "relative";
        child.style.insetInlineStart = `${x}px`;
        child.style.insetBlockStart = `${y}px`;
      }
    }
  };
  const schedule = () => {
    if (frame) view.cancelAnimationFrame(frame);
    frame = view.requestAnimationFrame(apply);
  };
  const observer = view.ResizeObserver
    ? new view.ResizeObserver(schedule)
    : null;
  observer?.observe(root);
  for (const child of items()) observer?.observe(child);
  view.addEventListener("resize", schedule);
  schedule();

  const instance = {
    refresh: schedule,
    destroy() {
      if (frame) view.cancelAnimationFrame(frame);
      observer?.disconnect();
      view.removeEventListener("resize", schedule);
      for (const child of items()) {
        const original = originals.get(child);
        if (!original) continue;
        child.style.position = original.position;
        child.style.insetInlineStart = original.inline;
        child.style.insetBlockStart = original.block;
      }
      instances.delete(root);
    },
  };
  instances.set(root, instance);
  return instance;
}

export function initPixelSnaps(root = document) {
  const layouts = root.matches?.("[data-cj-pixel-snap]")
    ? [root]
    : [...root.querySelectorAll("[data-cj-pixel-snap]")];
  const controllers = layouts.map(createPixelSnap);
  return () => controllers.forEach((controller) => controller.destroy());
}
