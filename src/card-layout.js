const instances = new WeakMap();

const cardsOf = (root) => [
  ...root.querySelectorAll(":scope > .cj-card-layout__body > [data-cj-card]"),
];

export function createCardLayout(root) {
  if (!root?.matches?.("[data-cj-card-layout]"))
    throw new TypeError("createCardLayout expects a card layout element");
  const existing = instances.get(root);
  if (existing) return existing;
  const view = root.ownerDocument.defaultView;
  const abort = new view.AbortController();
  const previous = root.querySelector("[data-cj-card-previous]");
  const next = root.querySelector("[data-cj-card-next]");

  const activeIndex = () => cardsOf(root).findIndex((card) => !card.hidden);

  const updateControls = () => {
    const index = activeIndex();
    if (previous) previous.disabled = index <= 0;
    if (next) next.disabled = index < 0 || index >= cardsOf(root).length - 1;
  };

  const setActive = (target, options = {}) => {
    const cards = cardsOf(root);
    const card =
      typeof target === "number"
        ? cards[target]
        : typeof target === "string"
          ? cards.find((candidate) => candidate.id === target)
          : target;
    if (!card || !cards.includes(card)) return false;
    const current = cards.find((candidate) => !candidate.hidden);
    if (current === card) {
      updateControls();
      return false;
    }
    cards.forEach((candidate) => {
      const active = candidate === card;
      candidate.hidden = !active;
      candidate.setAttribute("aria-hidden", String(!active));
    });
    root.dataset.cjActiveCard = card.id;
    updateControls();
    if (options.notify !== false)
      root.dispatchEvent(
        new view.CustomEvent("cj-card-change", {
          bubbles: true,
          detail: { card, previous: current, index: cards.indexOf(card) },
        }),
      );
    return true;
  };

  const move = (offset) => setActive(activeIndex() + offset);
  previous?.addEventListener("click", () => move(-1), { signal: abort.signal });
  next?.addEventListener("click", () => move(1), { signal: abort.signal });
  root.addEventListener(
    "cj-card-layout-options",
    (event) => {
      const options = event.detail || {};
      if ("activeId" in options) setActive(String(options.activeId));
      if ("bodyPadding" in options) {
        const value = options.bodyPadding;
        root.style.setProperty(
          "--cj-card-layout-padding",
          typeof value === "number" || /^\d+(?:\.\d+)?$/.test(String(value))
            ? `${value}px`
            : String(value),
        );
      }
      if ("controls" in options) {
        const footer = root.querySelector(".cj-card-layout__footer");
        if (footer) footer.hidden = !options.controls;
      }
    },
    { signal: abort.signal },
  );

  const initial =
    cardsOf(root).find((card) => card.id === root.dataset.cjActiveCard) ||
    cardsOf(root).find((card) => !card.hidden) ||
    cardsOf(root)[0];
  if (initial) {
    cardsOf(root).forEach((card) => {
      const active = card === initial;
      card.hidden = !active;
      card.setAttribute("aria-hidden", String(!active));
    });
    root.dataset.cjActiveCard = initial.id;
  }
  updateControls();

  const instance = {
    setActive,
    next: () => move(1),
    previous: () => move(-1),
    get activeCard() {
      return cardsOf(root).find((card) => !card.hidden) || null;
    },
    destroy() {
      abort.abort();
      instances.delete(root);
    },
  };
  instances.set(root, instance);
  return instance;
}

export function initCardLayouts(root = document) {
  const controllers = [...root.querySelectorAll("[data-cj-card-layout]")].map(
    createCardLayout,
  );
  return () => controllers.forEach((controller) => controller.destroy());
}
