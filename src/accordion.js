const itemsOf = (root) => [
  ...root.querySelectorAll(":scope > [data-cj-accordion-item]"),
];

const headerOf = (item) =>
  item.querySelector(":scope > [data-cj-accordion-header]");

const bodyOf = (item) =>
  item.querySelector(":scope > [data-cj-accordion-body]");

const isExpanded = (item) =>
  item.classList.contains("cj-accordion__item--expanded");

export function createAccordion(root) {
  if (!root || root.dataset.cjAccordionReady === "true") return;
  root.dataset.cjAccordionReady = "true";
  const view = root.ownerDocument.defaultView;
  const abort = new view.AbortController();
  let multiple = root.dataset.cjAccordionMultiple === "true";
  let allowCollapse = root.dataset.cjAccordionAllowCollapse === "true";

  const refresh = () => {
    const items = itemsOf(root);
    let expanded = items.filter(
      (item) => isExpanded(item) && !headerOf(item)?.disabled,
    );
    if (!multiple && expanded.length > 1) {
      expanded.slice(1).forEach((item) => setItem(item, false));
      expanded = expanded.slice(0, 1);
    }
    if (!allowCollapse && !expanded.length) {
      const first = items.find((item) => !headerOf(item)?.disabled);
      if (first) setItem(first, true);
    }
    items.forEach((item) =>
      setItem(item, isExpanded(item) && !headerOf(item)?.disabled),
    );
  };

  const setItem = (item, expanded) => {
    const header = headerOf(item);
    const body = bodyOf(item);
    if (!header || !body) return false;
    const next = Boolean(expanded);
    if (next && header.disabled) return false;
    const changed = isExpanded(item) !== next;
    item.classList.toggle("cj-accordion__item--expanded", next);
    header.setAttribute("aria-expanded", String(next));
    body.hidden = !next;
    return changed;
  };

  const emit = (item) => {
    root.dispatchEvent(
      new view.CustomEvent("cj-accordion-change", {
        bubbles: true,
        detail: { id: item.id, expanded: isExpanded(item) },
      }),
    );
  };

  const setExpanded = (target, expanded = true, options = {}) => {
    const item =
      typeof target === "string"
        ? itemsOf(root).find((candidate) => candidate.id === target)
        : target;
    if (!item || !root.contains(item) || headerOf(item)?.disabled) return false;
    const next = Boolean(expanded);
    if (!next && !allowCollapse && isExpanded(item)) return false;
    if (next && !multiple)
      itemsOf(root).forEach((candidate) => {
        if (candidate !== item) setItem(candidate, false);
      });
    const changed = setItem(item, next);
    if (changed && options.notify !== false) emit(item);
    return changed;
  };

  root.addEventListener(
    "click",
    (event) => {
      const header = event.target.closest("[data-cj-accordion-header]");
      if (!header || !root.contains(header)) return;
      const item = header.closest("[data-cj-accordion-item]");
      setExpanded(item, !isExpanded(item));
    },
    { signal: abort.signal },
  );

  root.addEventListener(
    "keydown",
    (event) => {
      const header = event.target.closest("[data-cj-accordion-header]");
      if (!header || !root.contains(header)) return;
      const headers = itemsOf(root)
        .map(headerOf)
        .filter((candidate) => candidate && !candidate.disabled);
      const index = headers.indexOf(header);
      let next;
      if (["ArrowDown", "ArrowRight"].includes(event.key))
        next = headers[(index + 1) % headers.length];
      if (["ArrowUp", "ArrowLeft"].includes(event.key))
        next = headers[(index - 1 + headers.length) % headers.length];
      if (event.key === "Home") next = headers[0];
      if (event.key === "End") next = headers.at(-1);
      if (!next) return;
      event.preventDefault();
      next.focus();
    },
    { signal: abort.signal },
  );

  root.addEventListener(
    "cj-accordion-options",
    (event) => {
      const options = event.detail || {};
      if ("multiple" in options) multiple = Boolean(options.multiple);
      if ("allowCollapse" in options)
        allowCollapse = Boolean(options.allowCollapse);
      refresh();
    },
    { signal: abort.signal },
  );

  root.addEventListener(
    "cj-accordion-item-options",
    (event) => {
      const item = event.target.closest("[data-cj-accordion-item]");
      if (!item || !root.contains(item)) return;
      const options = event.detail || {};
      const header = headerOf(item);
      const body = bodyOf(item);
      if ("id" in options && options.id) {
        const id = String(options.id);
        const headerId = `${id}-header`;
        const bodyId = `${id}-panel`;
        item.id = id;
        header.id = headerId;
        header.setAttribute("aria-controls", bodyId);
        body.id = bodyId;
        body.setAttribute("aria-labelledby", headerId);
      }
      if ("title" in options)
        header.querySelector(".cj-accordion__title").textContent = String(
          options.title,
        );
      if ("disabled" in options) header.disabled = Boolean(options.disabled);
      if ("bodyPadding" in options) {
        const value = options.bodyPadding;
        item.style.setProperty(
          "--cj-accordion-body-padding",
          typeof value === "number" || /^\d+(?:\.\d+)?$/.test(String(value))
            ? `${value}px`
            : String(value),
        );
      }
      if ("expanded" in options)
        setExpanded(item, Boolean(options.expanded), { notify: false });
      refresh();
    },
    { signal: abort.signal },
  );

  refresh();
  return {
    setExpanded,
    refresh,
    destroy() {
      abort.abort();
      delete root.dataset.cjAccordionReady;
    },
  };
}

export function initAccordions(root = document) {
  const controllers = [...root.querySelectorAll("[data-cj-accordion]")]
    .map(createAccordion)
    .filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}
