const controllers = new WeakMap();

const utilitySelector =
  ".cj-toolbar__separator, .cj-toolbar__spacer, .cj-toolbar__fill";

export function createToolbar(root) {
  if (!root) return null;
  if (controllers.has(root)) return controllers.get(root);

  const items = root.querySelector("[data-toolbar-items]");
  const overflow = root.querySelector("[data-toolbar-overflow]");
  const overflowTarget = root.querySelector("[data-toolbar-overflow-target]");
  const scrollers = [
    ...root.querySelectorAll(":scope > [data-toolbar-scroll]"),
  ];
  const reorderable = () => root.hasAttribute("data-toolbar-reorderable");
  const overflowEnabled = () =>
    root.getAttribute("data-toolbar-overflow-enabled") !== "false";
  const overflowMode = () =>
    root.getAttribute("data-toolbar-overflow-mode") ||
    (overflow ? "menu" : scrollers.length ? "scroller" : "none");
  const originalMenuState = new WeakMap();
  let dragged = null;

  const directItems = () =>
    items
      ? [...items.children].filter((item) => !item.matches(utilitySelector))
      : [];

  const restore = () => {
    if (!items || !overflowTarget) return;
    [...overflowTarget.children].forEach((item) => {
      const state = originalMenuState.get(item);
      if (!state?.menuItem) item.removeAttribute("data-menu-item");
      item.classList.remove("cj-toolbar__overflowed");
      items.append(item);
    });
  };

  const scrollMetrics = () => {
    const vertical = root.getAttribute("aria-orientation") === "vertical";
    return vertical
      ? {
          position: items?.scrollTop ?? 0,
          viewport: items?.clientHeight ?? 0,
          extent: items?.scrollHeight ?? 0,
        }
      : {
          position: items?.scrollLeft ?? 0,
          viewport: items?.clientWidth ?? 0,
          extent: items?.scrollWidth ?? 0,
        };
  };

  const refreshScrollers = () => {
    if (!items || !scrollers.length) return;
    const { position, viewport, extent } = scrollMetrics();
    const maximum = Math.max(0, extent - viewport);
    const visible =
      overflowEnabled() && overflowMode() === "scroller" && maximum > 0;
    scrollers.forEach((button) => {
      button.hidden = !visible;
      const backward = button.dataset.toolbarScroll === "backward";
      button.disabled = backward ? position <= 0 : position >= maximum - 1;
    });
  };

  const refresh = () => {
    if (!items) return;
    restore();
    if (!overflowEnabled()) {
      if (overflow) overflow.hidden = true;
      scrollers.forEach((button) => (button.hidden = true));
      return;
    }
    if (overflowMode() === "scroller") {
      if (overflow) overflow.hidden = true;
      refreshScrollers();
      root.dispatchEvent(
        new CustomEvent("cj-toolbar-overflow", {
          bubbles: true,
          detail: { mode: "scroller", count: 0 },
        }),
      );
      return;
    }
    scrollers.forEach((button) => (button.hidden = true));
    if (!overflow || !overflowTarget) return;
    overflow.hidden = false;
    const candidates = () =>
      [...items.children].filter(
        (item) =>
          !item.matches(utilitySelector) &&
          !item.hasAttribute("data-toolbar-fixed"),
      );
    let guard = candidates().length;
    while (items.scrollWidth > items.clientWidth && guard-- > 0) {
      const item = candidates().at(-1);
      if (!item) break;
      if (!originalMenuState.has(item))
        originalMenuState.set(item, {
          menuItem: item.hasAttribute("data-menu-item"),
        });
      item.setAttribute("data-menu-item", "");
      item.classList.add("cj-toolbar__overflowed");
      overflowTarget.prepend(item);
    }
    overflow.hidden = overflowTarget.children.length === 0;
    root.dispatchEvent(
      new CustomEvent("cj-toolbar-overflow", {
        bubbles: true,
        detail: { mode: "menu", count: overflowTarget.children.length },
      }),
    );
  };

  const onScrollerClick = (event) => {
    const button = event.currentTarget;
    if (!items || button.disabled) return;
    const direction = button.dataset.toolbarScroll === "backward" ? -1 : 1;
    const vertical = root.getAttribute("aria-orientation") === "vertical";
    const amount = Math.max(
      1,
      Math.round((vertical ? items.clientHeight : items.clientWidth) * 0.75),
    );
    const offset = direction * amount;
    if (typeof items.scrollBy === "function") {
      items.scrollBy(vertical ? { top: offset } : { left: offset });
    } else if (vertical) items.scrollTop += offset;
    else items.scrollLeft += offset;
    refreshScrollers();
  };

  const setDraggable = () => {
    directItems().forEach((item) => {
      item.draggable = reorderable();
      item.toggleAttribute("data-toolbar-item", reorderable());
    });
    if (!reorderable()) return;
  };

  const move = (item, direction) => {
    if (!items || item.parentElement !== items) return;
    const siblings = directItems();
    const index = siblings.indexOf(item);
    const nextIndex = index + direction;
    const neighbor = siblings[nextIndex];
    if (!neighbor) return;
    if (direction < 0) items.insertBefore(item, neighbor);
    else items.insertBefore(neighbor, item);
    item.focus?.();
    root.dispatchEvent(
      new CustomEvent("cj-toolbar-reorder", {
        bubbles: true,
        detail: { item, index: nextIndex, previousIndex: index },
      }),
    );
    refresh();
  };

  const onKeydown = (event) => {
    if (!reorderable() || !event.altKey || !event.shiftKey) return;
    if (
      !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
    )
      return;
    const item = event.target.closest("[data-toolbar-item]");
    if (!item || item.parentElement !== items) return;
    event.preventDefault();
    const backward = event.key === "ArrowLeft" || event.key === "ArrowUp";
    move(item, backward ? -1 : 1);
  };

  const onDragstart = (event) => {
    const item = event.target.closest("[data-toolbar-item]");
    if (!reorderable() || !item || item.parentElement !== items) return;
    dragged = item;
    item.classList.add("cj-toolbar__dragging");
    event.dataTransfer?.setData("text/plain", "toolbar-item");
  };

  const onDragover = (event) => {
    if (!dragged) return;
    const target = event.target.closest("[data-toolbar-item]");
    if (!target || target === dragged || target.parentElement !== items) return;
    event.preventDefault();
    const bounds = target.getBoundingClientRect();
    const vertical = root.getAttribute("aria-orientation") === "vertical";
    const after = vertical
      ? event.clientY > bounds.top + bounds.height / 2
      : event.clientX > bounds.left + bounds.width / 2;
    items.insertBefore(dragged, after ? target.nextSibling : target);
  };

  const onDragend = () => {
    if (!dragged) return;
    dragged.classList.remove("cj-toolbar__dragging");
    dragged = null;
    refresh();
  };

  root.addEventListener("keydown", onKeydown);
  root.addEventListener("dragstart", onDragstart);
  root.addEventListener("dragover", onDragover);
  root.addEventListener("dragend", onDragend);
  items?.addEventListener("scroll", refreshScrollers, { passive: true });
  scrollers.forEach((button) =>
    button.addEventListener("click", onScrollerClick),
  );
  const observer =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(refresh);
  observer?.observe(root);
  observer?.observe(items ?? root);
  setDraggable();
  queueMicrotask(refresh);

  const controller = {
    refresh() {
      setDraggable();
      refresh();
    },
    destroy() {
      restore();
      observer?.disconnect();
      root.removeEventListener("keydown", onKeydown);
      root.removeEventListener("dragstart", onDragstart);
      root.removeEventListener("dragover", onDragover);
      root.removeEventListener("dragend", onDragend);
      items?.removeEventListener("scroll", refreshScrollers);
      scrollers.forEach((button) =>
        button.removeEventListener("click", onScrollerClick),
      );
      controllers.delete(root);
    },
  };
  controllers.set(root, controller);
  return controller;
}

export function initToolbars(root = document) {
  const initialized = [...root.querySelectorAll("[data-cj-toolbar]")]
    .map(createToolbar)
    .filter(Boolean);
  return () => initialized.forEach((controller) => controller.destroy());
}
