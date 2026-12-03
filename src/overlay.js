const tooltipControllers = new WeakMap();
const popoverControllers = new WeakMap();
const windowControllers = new WeakMap();
const toastControllers = new WeakMap();

const viewportGap = 8;

function placeFloating(target, surface, preferred = "top", point) {
  const view = surface.ownerDocument.defaultView || window;
  surface.hidden = false;
  surface.style.position = "fixed";
  surface.style.inset = "auto";
  surface.style.maxWidth = `calc(100vw - ${viewportGap * 2}px)`;
  surface.style.maxHeight = `calc(100vh - ${viewportGap * 2}px)`;
  const anchor = point
    ? {
        top: point.y,
        right: point.x,
        bottom: point.y,
        left: point.x,
        width: 0,
        height: 0,
      }
    : target.getBoundingClientRect();
  const bounds = surface.getBoundingClientRect();
  const spaces = {
    top: anchor.top,
    right: view.innerWidth - anchor.right,
    bottom: view.innerHeight - anchor.bottom,
    left: anchor.left,
  };
  let placement = preferred;
  if (
    (placement === "top" && bounds.height + viewportGap > spaces.top) ||
    (placement === "bottom" && bounds.height + viewportGap > spaces.bottom)
  )
    placement = spaces.bottom >= spaces.top ? "bottom" : "top";
  if (
    (placement === "left" && bounds.width + viewportGap > spaces.left) ||
    (placement === "right" && bounds.width + viewportGap > spaces.right)
  )
    placement = spaces.right >= spaces.left ? "right" : "left";
  const gap = point ? 14 : 8;
  let left = anchor.left + (anchor.width - bounds.width) / 2;
  let top = anchor.top + (anchor.height - bounds.height) / 2;
  if (placement === "top") top = anchor.top - bounds.height - gap;
  if (placement === "bottom") top = anchor.bottom + gap;
  if (placement === "left") left = anchor.left - bounds.width - gap;
  if (placement === "right") left = anchor.right + gap;
  if (placement === "top" || placement === "bottom")
    left = Math.min(
      Math.max(viewportGap, left),
      view.innerWidth - bounds.width - viewportGap,
    );
  else
    top = Math.min(
      Math.max(viewportGap, top),
      view.innerHeight - bounds.height - viewportGap,
    );
  surface.style.left = `${Math.round(left)}px`;
  surface.style.top = `${Math.round(top)}px`;
  surface.dataset.placement = placement;
  return placement;
}

export function createTooltip(root) {
  if (!root) return null;
  if (tooltipControllers.has(root)) return tooltipControllers.get(root);
  const target = root.querySelector("[data-tooltip-target]");
  const surface = root.querySelector("[data-tooltip-surface]");
  if (!target || !surface) return null;
  const focusTarget = target.matches(
    "button, a, input, select, textarea, [tabindex]",
  )
    ? target
    : target.querySelector("button, a, input, select, textarea, [tabindex]");
  const followsPointer = () => root.hasAttribute("data-follow-pointer");
  const isClosable = () => root.hasAttribute("data-closable");
  const showDelay = () => Number(root.dataset.showDelay || 250);
  const hideDelay = () => Number(root.dataset.hideDelay || 80);
  let showTimer;
  let hideTimer;
  let lastPoint;
  if (focusTarget && surface.id)
    focusTarget.setAttribute("aria-describedby", surface.id);
  const place = () =>
    placeFloating(
      target,
      surface,
      root.dataset.position || "top",
      followsPointer() ? lastPoint : undefined,
    );
  const show = ({ immediate = false, point } = {}) => {
    clearTimeout(hideTimer);
    if (point) lastPoint = point;
    clearTimeout(showTimer);
    showTimer = setTimeout(
      () => {
        place();
        root.setAttribute("data-open", "");
        root.dispatchEvent(
          new CustomEvent("cj-tooltip-open", { bubbles: true }),
        );
      },
      immediate ? 0 : showDelay(),
    );
  };
  const hide = ({ immediate = false } = {}) => {
    if (isClosable() && !immediate) return;
    clearTimeout(showTimer);
    clearTimeout(hideTimer);
    hideTimer = setTimeout(
      () => {
        surface.hidden = true;
        root.removeAttribute("data-open");
        root.dispatchEvent(
          new CustomEvent("cj-tooltip-close", { bubbles: true }),
        );
      },
      immediate ? 0 : hideDelay(),
    );
  };
  const onMove = (event) => {
    if (!followsPointer()) return;
    lastPoint = { x: event.clientX, y: event.clientY };
    if (!surface.hidden) place();
  };
  const onEnter = (event) =>
    show({
      point: followsPointer()
        ? { x: event.clientX, y: event.clientY }
        : undefined,
    });
  const onLeave = (event) => {
    if (surface.contains(event.relatedTarget)) return;
    hide();
  };
  const onFocusIn = () => show({ immediate: true });
  const onFocusOut = (event) => {
    if (root.contains(event.relatedTarget)) return;
    hide();
  };
  const onSurfaceEnter = () => clearTimeout(hideTimer);
  const onSurfaceLeave = (event) => {
    if (target.contains(event.relatedTarget)) return;
    hide();
  };
  const onKeydown = (event) => {
    if (event.key === "Escape" && !surface.hidden) {
      event.stopPropagation();
      focusTarget?.focus();
      hide({ immediate: true });
    }
  };
  target.addEventListener("pointerenter", onEnter);
  target.addEventListener("pointermove", onMove);
  target.addEventListener("pointerleave", onLeave);
  root.addEventListener("focusin", onFocusIn);
  root.addEventListener("focusout", onFocusOut);
  root.addEventListener("keydown", onKeydown);
  surface.addEventListener("pointerenter", onSurfaceEnter);
  surface.addEventListener("pointerleave", onSurfaceLeave);
  const closeButton = surface.querySelector("[data-tooltip-close]");
  const onClose = () => hide({ immediate: true });
  closeButton?.addEventListener("click", onClose);
  if (root.hasAttribute("data-open")) show({ immediate: true });
  const controller = {
    show(options) {
      show({ immediate: true, ...options });
    },
    hide() {
      hide({ immediate: true });
    },
    refresh: place,
    destroy() {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      target.removeEventListener("pointerenter", onEnter);
      target.removeEventListener("pointermove", onMove);
      target.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      root.removeEventListener("keydown", onKeydown);
      surface.removeEventListener("pointerenter", onSurfaceEnter);
      surface.removeEventListener("pointerleave", onSurfaceLeave);
      closeButton?.removeEventListener("click", onClose);
      tooltipControllers.delete(root);
    },
  };
  tooltipControllers.set(root, controller);
  return controller;
}

export function initTooltips(root = document) {
  const controllers = [...root.querySelectorAll("[data-cj-tooltip]")]
    .map(createTooltip)
    .filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}

export function createPopover(root) {
  if (!root) return null;
  if (popoverControllers.has(root)) return popoverControllers.get(root);
  const trigger = root.querySelector("[data-popover-trigger]");
  const surface = root.querySelector("[data-popover-surface]");
  if (!trigger || !surface) return null;
  const doc = root.ownerDocument;
  const view = doc.defaultView || window;
  const control = trigger.matches("button, a, input, [tabindex]")
    ? trigger
    : trigger.querySelector("button, a, input, [tabindex]") || trigger;
  control.setAttribute("aria-haspopup", "dialog");
  control.setAttribute("aria-controls", surface.id);
  control.setAttribute("aria-expanded", "false");
  const place = () =>
    placeFloating(trigger, surface, root.dataset.position || "bottom");
  const open = () => {
    doc.querySelectorAll("[data-cj-popover][data-open]").forEach((item) => {
      if (item !== root) item.dispatchEvent(new Event("cj-popover-dismiss"));
    });
    place();
    root.setAttribute("data-open", "");
    control.setAttribute("aria-expanded", "true");
    surface.querySelector("button, a, input, [tabindex]")?.focus();
    root.dispatchEvent(new CustomEvent("cj-popover-open", { bubbles: true }));
  };
  const close = ({ focus = false } = {}) => {
    surface.hidden = true;
    root.removeAttribute("data-open");
    control.setAttribute("aria-expanded", "false");
    if (focus) control.focus();
    root.dispatchEvent(new CustomEvent("cj-popover-close", { bubbles: true }));
  };
  const toggle = () => (surface.hidden ? open() : close());
  const onDocumentClick = (event) => {
    if (event.target instanceof view.Node && !root.contains(event.target))
      close();
  };
  const onKeydown = (event) => {
    if (event.key === "Escape" && !surface.hidden) {
      event.preventDefault();
      close({ focus: true });
    }
  };
  trigger.addEventListener("click", toggle);
  surface
    .querySelector("[data-popover-close]")
    ?.addEventListener("click", () => close({ focus: true }));
  const onDismiss = () => close();
  const onResize = () => {
    if (!surface.hidden) place();
  };
  root.addEventListener("cj-popover-dismiss", onDismiss);
  doc.addEventListener("pointerdown", onDocumentClick);
  doc.addEventListener("keydown", onKeydown);
  view.addEventListener("resize", onResize);
  const controller = {
    open,
    close,
    toggle,
    destroy() {
      trigger.removeEventListener("click", toggle);
      root.removeEventListener("cj-popover-dismiss", onDismiss);
      doc.removeEventListener("pointerdown", onDocumentClick);
      doc.removeEventListener("keydown", onKeydown);
      view.removeEventListener("resize", onResize);
      popoverControllers.delete(root);
    },
  };
  popoverControllers.set(root, controller);
  return controller;
}

export function initPopovers(root = document) {
  const controllers = [...root.querySelectorAll("[data-cj-popover]")]
    .map(createPopover)
    .filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}

export function createWindow(root) {
  if (!root) return null;
  if (windowControllers.has(root)) return windowControllers.get(root);
  const dialog = root.matches("dialog") ? root : root.querySelector("dialog");
  if (!dialog) return null;
  const view = dialog.ownerDocument.defaultView || window;
  const header = dialog.querySelector("[data-window-header]");
  const resizeHandle = dialog.querySelector("[data-window-resize-handle]");
  let drag;
  let resize;
  const open = () => {
    if (dialog.open) return;
    if (
      dialog.hasAttribute("data-modal") &&
      typeof dialog.showModal === "function"
    )
      dialog.showModal();
    else if (typeof dialog.show === "function") dialog.show();
    else dialog.setAttribute("open", "");
    dialog.dispatchEvent(new CustomEvent("cj-window-open", { bubbles: true }));
  };
  const close = (value = "") => {
    if (!dialog.open) return;
    if (typeof dialog.close === "function") dialog.close(value);
    else dialog.removeAttribute("open");
  };
  const onPointerDown = (event) => {
    if (!header || !dialog.hasAttribute("data-draggable")) return;
    if (event.target.closest("button, a, input")) return;
    const bounds = dialog.getBoundingClientRect();
    drag = {
      id: event.pointerId,
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    };
    header.setPointerCapture?.(event.pointerId);
  };
  const onPointerMove = (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    const left = Math.min(
      Math.max(0, event.clientX - drag.x),
      view.innerWidth - dialog.offsetWidth,
    );
    const top = Math.min(
      Math.max(0, event.clientY - drag.y),
      view.innerHeight - dialog.offsetHeight,
    );
    dialog.style.margin = "0";
    dialog.style.left = `${left}px`;
    dialog.style.top = `${top}px`;
  };
  const onPointerUp = (event) => {
    if (drag?.id === event.pointerId) drag = null;
  };
  const onResizePointerDown = (event) => {
    const bounds = dialog.getBoundingClientRect();
    resize = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: bounds.left,
      top: bounds.top,
      width: bounds.width,
      height: bounds.height,
    };
    resizeHandle?.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };
  const onResizePointerMove = (event) => {
    if (!resize || event.pointerId !== resize.id) return;
    const width = Math.min(
      Math.max(250, resize.width + event.clientX - resize.x),
      view.innerWidth - resize.left,
    );
    const height = Math.min(
      Math.max(80, resize.height + event.clientY - resize.y),
      view.innerHeight - resize.top,
    );
    dialog.style.margin = "0";
    dialog.style.left = `${resize.left}px`;
    dialog.style.top = `${resize.top}px`;
    dialog.style.width = `${width}px`;
    dialog.style.height = `${height}px`;
  };
  const onResizePointerUp = (event) => {
    if (resize?.id === event.pointerId) resize = null;
  };
  header?.addEventListener("pointerdown", onPointerDown);
  header?.addEventListener("pointermove", onPointerMove);
  header?.addEventListener("pointerup", onPointerUp);
  resizeHandle?.addEventListener("pointerdown", onResizePointerDown);
  resizeHandle?.addEventListener("pointermove", onResizePointerMove);
  resizeHandle?.addEventListener("pointerup", onResizePointerUp);
  const closeBindings = [
    ...dialog.querySelectorAll("[data-cj-window-close]"),
  ].map((button) => {
    const listener = () => close(button.value || "");
    button.addEventListener("click", listener);
    return [button, listener];
  });
  if (
    dialog.hasAttribute("open") &&
    dialog.hasAttribute("data-modal") &&
    typeof dialog.showModal === "function"
  ) {
    dialog.removeAttribute("open");
    queueMicrotask(open);
  }
  const controller = {
    open,
    close,
    destroy() {
      header?.removeEventListener("pointerdown", onPointerDown);
      header?.removeEventListener("pointermove", onPointerMove);
      header?.removeEventListener("pointerup", onPointerUp);
      resizeHandle?.removeEventListener("pointerdown", onResizePointerDown);
      resizeHandle?.removeEventListener("pointermove", onResizePointerMove);
      resizeHandle?.removeEventListener("pointerup", onResizePointerUp);
      closeBindings.forEach(([button, listener]) =>
        button.removeEventListener("click", listener),
      );
      windowControllers.delete(root);
    },
  };
  windowControllers.set(root, controller);
  return controller;
}

export function initWindows(root = document) {
  const doc = root.ownerDocument || root;
  const controllers = [...root.querySelectorAll("[data-cj-window]")]
    .map(createWindow)
    .filter(Boolean);
  const onClick = (event) => {
    const opener = event.target.closest("[data-cj-window-open]");
    if (opener) {
      const target = doc.getElementById(opener.dataset.cjWindowOpen);
      if (target) createWindow(target)?.open();
    }
    const closer = event.target.closest("[data-cj-window-close]");
    if (closer)
      createWindow(closer.closest("[data-cj-window]"))?.close(closer.value);
  };
  doc.addEventListener("click", onClick);
  return () => {
    doc.removeEventListener("click", onClick);
    controllers.forEach((controller) => controller.destroy());
  };
}

export function createToast(toast) {
  if (toastControllers.has(toast)) return toastControllers.get(toast);
  let timer = null;
  const duration = () => Number(toast.dataset.duration || 4000);
  const close = () => {
    clearTimeout(timer);
    toast.classList.add("cj-toast--closing");
    setTimeout(() => toast.remove(), 160);
  };
  const schedule = () => {
    clearTimeout(timer);
    timer = duration() > 0 ? setTimeout(close, duration()) : null;
  };
  const closeButton = toast.querySelector("[data-toast-close]");
  const onEnter = () => {
    clearTimeout(timer);
    timer = null;
  };
  const onLeave = () => schedule();
  closeButton?.addEventListener("click", close);
  toast.addEventListener("pointerenter", onEnter);
  toast.addEventListener("pointerleave", onLeave);
  schedule();
  const controller = {
    close,
    refresh: schedule,
    destroy() {
      clearTimeout(timer);
      closeButton?.removeEventListener("click", close);
      toast.removeEventListener("pointerenter", onEnter);
      toast.removeEventListener("pointerleave", onLeave);
      toastControllers.delete(toast);
    },
  };
  toastControllers.set(toast, controller);
  return controller;
}

export function showToast({
  title = "Notification",
  message = "",
  status = "info",
  duration = 4000,
  region,
} = {}) {
  const target =
    region || document.querySelector("[data-cj-toast-region]") || document.body;
  const toast = document.createElement("section");
  toast.className = `cj-toast cj-toast--${status}`;
  toast.setAttribute("role", status === "error" ? "alert" : "status");
  toast.dataset.duration = String(duration);
  const heading = document.createElement("header");
  heading.className = "cj-toast__header";
  const strong = document.createElement("strong");
  strong.textContent = title;
  const close = document.createElement("button");
  close.type = "button";
  close.className = "cj-toast__close";
  close.dataset.toastClose = "";
  close.setAttribute("aria-label", "Close notification");
  heading.append(strong, close);
  const body = document.createElement("div");
  body.className = "cj-toast__body";
  body.textContent = message;
  toast.append(heading, body);
  target.append(toast);
  createToast(toast);
  return toast;
}

export function initToasts(root = document) {
  const controllers = [...root.querySelectorAll("[data-cj-toast]")].map(
    createToast,
  );
  return () => controllers.forEach((controller) => controller.destroy());
}
