const controllers = new WeakMap();

function findTabList(target) {
  return target?.nodeType === 1 ? target.closest("[data-cj-tabs]") : null;
}

/** Initialize one tab list. Call destroy when the list is unmounted. */
export function createTabs(list) {
  if (!list || list.nodeType !== 1 || !list.matches("[data-cj-tabs]")) {
    throw new TypeError("createTabs expects an element with data-cj-tabs");
  }
  const existing = controllers.get(list);
  if (existing) return existing;

  const document = list.ownerDocument;
  const view = document.defaultView;
  const abort = new view.AbortController();
  const bar = list.parentElement?.matches(".cj-tabs__bar")
    ? list.parentElement
    : null;
  const root = bar?.parentElement;
  const previousScroll = bar?.querySelector('[data-cj-tab-scroll="previous"]');
  const nextScroll = bar?.querySelector('[data-cj-tab-scroll="next"]');
  const addButton = root?.querySelector(
    ":scope > .cj-tabs__footer [data-cj-add-tab]",
  );
  let resizeObserver;
  let mutationObserver;
  let scheduled;
  function updateOverflow() {
    if (!bar || !previousScroll || !nextScroll) return;
    const vertical = list.getAttribute("aria-orientation") === "vertical";
    const extent = vertical ? list.scrollHeight : list.scrollWidth;
    const available = vertical
      ? list.clientHeight +
        previousScroll.offsetHeight +
        nextScroll.offsetHeight
      : list.clientWidth + previousScroll.offsetWidth + nextScroll.offsetWidth;
    const overflow = extent > available;
    const previouslyOverflowing = !previousScroll.hidden;
    previousScroll.hidden = !overflow;
    nextScroll.hidden = !overflow;
    if (overflow && !previouslyOverflowing) {
      const selected = list.querySelector('[role="tab"][aria-selected="true"]');
      if (selected) {
        const tabRect = selected.getBoundingClientRect();
        const listRect = list.getBoundingClientRect();
        if (vertical && tabRect.bottom > listRect.bottom)
          list.scrollTop += tabRect.bottom - listRect.bottom;
        else if (vertical && tabRect.top < listRect.top)
          list.scrollTop -= listRect.top - tabRect.top;
        else if (!vertical && tabRect.right > listRect.right)
          list.scrollLeft += tabRect.right - listRect.right;
        else if (!vertical && tabRect.left < listRect.left)
          list.scrollLeft -= listRect.left - tabRect.left;
      }
    }
    previousScroll.setAttribute(
      "aria-label",
      vertical ? "Scroll tabs up" : "Scroll tabs left",
    );
    nextScroll.setAttribute(
      "aria-label",
      vertical ? "Scroll tabs down" : "Scroll tabs right",
    );
    const offset = vertical ? list.scrollTop : list.scrollLeft;
    const viewport = vertical ? list.clientHeight : list.clientWidth;
    previousScroll.disabled = offset <= 1;
    nextScroll.disabled = offset + viewport >= extent - 1;
  }
  function scheduleOverflow() {
    if (scheduled !== undefined) return;
    if (view.requestAnimationFrame)
      scheduled = view.requestAnimationFrame(() => {
        scheduled = undefined;
        updateOverflow();
      });
    else {
      scheduled = true;
      queueMicrotask(() => {
        scheduled = undefined;
        if (!abort.signal.aborted) updateOverflow();
      });
    }
  }
  if (bar && previousScroll && nextScroll) {
    for (const [button, direction] of [
      [previousScroll, -1],
      [nextScroll, 1],
    ]) {
      button.addEventListener(
        "click",
        () => {
          const vertical = list.getAttribute("aria-orientation") === "vertical";
          const amount =
            Math.max(
              60,
              (vertical ? list.clientHeight : list.clientWidth) * 0.8,
            ) * direction;
          if (vertical) list.scrollTop += amount;
          else list.scrollLeft += amount;
          updateOverflow();
        },
        { signal: abort.signal },
      );
    }
    list.addEventListener("scroll", scheduleOverflow, {
      signal: abort.signal,
      passive: true,
    });
    view.addEventListener("resize", scheduleOverflow, { signal: abort.signal });
    if (view.ResizeObserver) {
      resizeObserver = new view.ResizeObserver(scheduleOverflow);
      resizeObserver.observe(bar);
      resizeObserver.observe(list);
    }
    mutationObserver = new view.MutationObserver(scheduleOverflow);
    mutationObserver.observe(list, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
    });
    scheduleOverflow();
  }
  const tabs = () =>
    [...list.querySelectorAll('[role="tab"]')].filter(
      (tab) => tab.closest("[data-cj-tabs]") === list,
    );
  const panelFor = (tab) =>
    document.getElementById(tab.getAttribute("aria-controls"));
  const enabled = () =>
    tabs().filter(
      (tab) => !tab.disabled && tab.getAttribute("aria-disabled") !== "true",
    );

  function preparePanel(panel) {
    if (!panel) return;
    const template = panel.querySelector(":scope > template[data-cj-lazy]");
    if (template) template.replaceWith(template.content.cloneNode(true));
    const url = panel.dataset.cjSrc;
    if (!url || panel.dataset.cjLoaded === "true" || panel.dataset.cjLoading)
      return;
    panel.dataset.cjLoading = "true";
    panel.setAttribute("aria-busy", "true");
    const mask = document.createElement("div");
    mask.className = "cj-loading-mask";
    mask.setAttribute("role", "status");
    const message = document.createElement("div");
    message.className = "cj-loading-mask__message";
    const inner = document.createElement("div");
    inner.className = "cj-loading-mask__inner";
    const content = document.createElement("div");
    content.className = "cj-loading-mask__content";
    const spinner = document.createElement("span");
    spinner.className = "cj-loading-mask__spinner";
    spinner.setAttribute("aria-hidden", "true");
    content.append(spinner, document.createTextNode("Loading..."));
    inner.append(content);
    message.append(inner);
    mask.append(message);
    panel.append(mask);
    const minimum = Math.max(0, Number(panel.dataset.cjMinLoadingTime) || 0);
    const delay = new Promise((resolve) =>
      document.defaultView.setTimeout(resolve, minimum),
    );
    const request = document.defaultView.fetch(url, { signal: abort.signal });
    Promise.all([request, delay])
      .then(([response]) => response)
      .then((response) => {
        if (!response.ok) throw new Error("Request failed");
        return response.text();
      })
      .then((text) => {
        if (!panel.isConnected) return;
        panel.textContent = text;
        panel.dataset.cjLoaded = "true";
      })
      .catch(() => {
        if (!abort.signal.aborted && panel.isConnected)
          panel.textContent =
            "Content could not be loaded. Select this tab to retry.";
      })
      .finally(() => {
        mask.remove();
        panel.removeAttribute("aria-busy");
        delete panel.dataset.cjLoading;
      });
  }

  function select(tab, { focus = false, notify = true, scroll = true } = {}) {
    if (!enabled().includes(tab)) return false;
    const previous = tabs().find(
      (item) => item.getAttribute("aria-selected") === "true",
    );
    for (const item of tabs()) {
      const selected = item === tab;
      item.setAttribute("aria-selected", String(selected));
      item.tabIndex = selected ? 0 : -1;
      const panel = panelFor(item);
      if (panel) panel.hidden = !selected;
    }
    preparePanel(panelFor(tab));
    if (scroll) {
      const rect = tab.getBoundingClientRect();
      const bounds = list.getBoundingClientRect();
      if (rect.left < bounds.left) list.scrollLeft -= bounds.left - rect.left;
      else if (rect.right > bounds.right)
        list.scrollLeft += rect.right - bounds.right;
      if (rect.top < bounds.top) list.scrollTop -= bounds.top - rect.top;
      else if (rect.bottom > bounds.bottom)
        list.scrollTop += rect.bottom - bounds.bottom;
    }
    if (focus) tab.focus();
    if (notify && previous !== tab) {
      list.dispatchEvent(
        new document.defaultView.CustomEvent("cj-tab-change", {
          bubbles: true,
          detail: { tab, previous, panel: panelFor(tab) },
        }),
      );
    }
    return true;
  }

  function refresh() {
    if (list.hasAttribute("data-cj-reorderable")) {
      list.querySelectorAll(":scope > .cj-tabs__item").forEach((item) => {
        item.draggable =
          !item.hasAttribute("data-cj-fixed") &&
          !item.querySelector('[role="tab"]')?.disabled;
      });
    }
    const available = enabled();
    const current = available.find(
      (tab) => tab.getAttribute("aria-selected") === "true",
    );
    if (current || available[0])
      select(current || available[0], { notify: false, scroll: false });
    else {
      for (const tab of tabs()) {
        tab.setAttribute("aria-selected", "false");
        tab.tabIndex = -1;
        const panel = panelFor(tab);
        if (panel) panel.hidden = true;
      }
    }
    scheduleOverflow();
  }
  if (addButton) {
    let lastAddedNumber = 4;
    addButton.addEventListener(
      "click",
      () => {
        const panels = root.querySelector(":scope > .cj-tabs__panels");
        if (!panels) return;
        const numbers = tabs().map((tab) =>
          Number(tab.textContent.trim().match(/^Tab (\d+)$/)?.[1] || 0),
        );
        let number = Math.max(lastAddedNumber, ...numbers) + 1;
        let id = `${root.id || "tabs"}-added-${number}`;
        while (
          document.getElementById(id) ||
          document.getElementById(`${id}-panel`)
        )
          id = `${root.id || "tabs"}-added-${++number}`;
        lastAddedNumber = number;
        const item = document.createElement("div");
        item.className = "cj-tabs__item";
        const tab = document.createElement("button");
        tab.type = "button";
        tab.className = "cj-tabs__tab";
        tab.id = id;
        tab.setAttribute("role", "tab");
        tab.setAttribute("aria-selected", "false");
        tab.setAttribute("aria-controls", `${id}-panel`);
        tab.textContent = `Tab ${number}`;
        const close = document.createElement("button");
        close.type = "button";
        close.className = "cj-tabs__close";
        close.dataset.cjClose = id;
        close.setAttribute("aria-label", `Close Tab ${number}`);
        item.append(tab, close);
        const panel = document.createElement("div");
        panel.className = "cj-tabs__panel";
        panel.id = `${id}-panel`;
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", id);
        panel.tabIndex = 0;
        panel.hidden = true;
        panel.textContent = `Content for Tab ${number}.`;
        list.append(item);
        panels.append(panel);
        refresh();
        select(tab);
        list.dispatchEvent(
          new view.CustomEvent("cj-tab-add", {
            bubbles: true,
            detail: { tab, panel },
          }),
        );
      },
      { signal: abort.signal },
    );
  }

  if (list.hasAttribute("data-cj-reorderable")) {
    let dragged = null;
    let dropTarget = null;
    let dropBefore = false;
    let dragStartIndex = -1;
    const clearDropTarget = () => {
      dropTarget?.classList.remove(
        "cj-tabs__item--drop-before",
        "cj-tabs__item--drop-after",
      );
      dropTarget = null;
    };
    list.addEventListener(
      "dragstart",
      (event) => {
        const item = event.target.closest(".cj-tabs__item");
        if (
          !item ||
          item.parentElement !== list ||
          item.hasAttribute("data-cj-fixed") ||
          item.querySelector('[role="tab"]')?.disabled
        ) {
          event.preventDefault();
          return;
        }
        dragged = item;
        dragStartIndex = [...list.children].indexOf(item);
        item.classList.add("cj-tabs__item--dragging");
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", "");
      },
      { signal: abort.signal },
    );
    list.addEventListener(
      "dragover",
      (event) => {
        if (!dragged) return;
        event.preventDefault();
        const target = event.target.closest(".cj-tabs__item");
        if (!target || target.parentElement !== list || target === dragged) {
          clearDropTarget();
          return;
        }
        const rect = target.getBoundingClientRect();
        const vertical = list.getAttribute("aria-orientation") === "vertical";
        const before = vertical
          ? event.clientY < rect.top + rect.height / 2
          : event.clientX < rect.left + rect.width / 2;
        if (target !== dropTarget || before !== dropBefore) {
          clearDropTarget();
          dropTarget = target;
          dropBefore = before;
          target.classList.add(
            before ? "cj-tabs__item--drop-before" : "cj-tabs__item--drop-after",
          );
        }
      },
      { signal: abort.signal },
    );
    list.addEventListener(
      "drop",
      (event) => {
        const target = dropTarget || event.target.closest(".cj-tabs__item");
        if (
          !dragged ||
          !target ||
          target.parentElement !== list ||
          target === dragged
        )
          return;
        event.preventDefault();
        const items = [...list.children];
        target.insertAdjacentElement(
          dropTarget
            ? dropBefore
              ? "beforebegin"
              : "afterend"
            : items.indexOf(dragged) < items.indexOf(target)
              ? "afterend"
              : "beforebegin",
          dragged,
        );
        const tab = dragged.querySelector('[role="tab"]');
        const index = [...list.children].indexOf(dragged);
        if (tab) select(tab);
        if (index !== dragStartIndex)
          list.dispatchEvent(
            new view.CustomEvent("cj-tab-reorder", {
              bubbles: true,
              detail: { tab, previousIndex: dragStartIndex, index },
            }),
          );
        dragged.classList.remove("cj-tabs__item--dragging");
        clearDropTarget();
        dragged = null;
      },
      { signal: abort.signal },
    );
    list.addEventListener(
      "dragend",
      () => {
        dragged?.classList.remove("cj-tabs__item--dragging");
        clearDropTarget();
        dragged = null;
      },
      { signal: abort.signal },
    );
  }

  list.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!target || target.nodeType !== 1 || findTabList(target) !== list)
        return;
      const close = target.closest("[data-cj-close]");
      if (close) {
        const tab = document.getElementById(
          close.getAttribute("data-cj-close"),
        );
        if (
          !tabs().includes(tab) ||
          tab.disabled ||
          tab.getAttribute("aria-disabled") === "true"
        )
          return;
        const available = enabled();
        const index = available.indexOf(tab);
        const next = available[index + 1] || available[index - 1];
        const selected = tab.getAttribute("aria-selected") === "true";
        const panel = panelFor(tab);
        const allowed = list.dispatchEvent(
          new document.defaultView.CustomEvent("cj-tab-close", {
            bubbles: true,
            cancelable: true,
            detail: { tab, panel, next },
          }),
        );
        if (!allowed) return;
        panel?.remove();
        const item = tab.closest(".cj-tabs__item");
        if (item && list.contains(item)) item.remove();
        else {
          tab.remove();
          close.remove();
        }
        if (selected && next) select(next, { focus: true });
        else if (!enabled().length)
          list.dispatchEvent(
            new document.defaultView.CustomEvent("cj-tabs-empty", {
              bubbles: true,
            }),
          );
        return;
      }
      const tab = target.closest('[role="tab"]');
      if (tab && tabs().includes(tab)) select(tab);
    },
    { signal: abort.signal },
  );

  list.addEventListener(
    "keydown",
    (event) => {
      if (findTabList(event.target) !== list) return;
      const available = enabled();
      const index = available.indexOf(document.activeElement);
      if (index < 0) return;
      const vertical = list.getAttribute("aria-orientation") === "vertical";
      if (
        list.hasAttribute("data-cj-reorderable") &&
        event.altKey &&
        event.shiftKey
      ) {
        const direction =
          event.key === (vertical ? "ArrowUp" : "ArrowLeft")
            ? -1
            : event.key === (vertical ? "ArrowDown" : "ArrowRight")
              ? 1
              : 0;
        const item = document.activeElement.closest(".cj-tabs__item");
        const adjacent =
          direction < 0
            ? item?.previousElementSibling
            : item?.nextElementSibling;
        if (
          direction &&
          item &&
          !item.hasAttribute("data-cj-fixed") &&
          adjacent
        ) {
          event.preventDefault();
          const previousIndex = [...list.children].indexOf(item);
          adjacent.insertAdjacentElement(
            direction < 0 ? "beforebegin" : "afterend",
            item,
          );
          item.querySelector('[role="tab"]')?.focus();
          const tab = item.querySelector('[role="tab"]');
          list.dispatchEvent(
            new document.defaultView.CustomEvent("cj-tab-reorder", {
              bubbles: true,
              detail: {
                tab,
                previousIndex,
                index: [...list.children].indexOf(item),
              },
            }),
          );
        }
        return;
      }
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      let next;
      if (event.key === (vertical ? "ArrowDown" : "ArrowRight"))
        next = available[(index + 1) % available.length];
      else if (event.key === (vertical ? "ArrowUp" : "ArrowLeft"))
        next = available[(index - 1 + available.length) % available.length];
      else if (event.key === "Home") next = available[0];
      else if (event.key === "End") next = available.at(-1);
      else return;
      event.preventDefault();
      select(next, { focus: true });
    },
    { signal: abort.signal },
  );

  const controller = {
    select,
    refresh,
    destroy() {
      abort.abort();
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      if (typeof scheduled === "number") view.cancelAnimationFrame?.(scheduled);
      if (previousScroll) previousScroll.hidden = true;
      if (nextScroll) nextScroll.hidden = true;
      controllers.delete(list);
    },
  };
  controllers.set(list, controller);
  refresh();
  return controller;
}

/** Initialize tab lists inside a root and return a cleanup function. */
export function initTabs(root) {
  const scope = root ?? (typeof document === "undefined" ? null : document);
  if (!scope) return () => {};
  const lists = [...scope.querySelectorAll("[data-cj-tabs]")];
  if (scope.nodeType === 1 && scope.matches("[data-cj-tabs]"))
    lists.unshift(scope);
  const created = lists
    .filter((list) => !controllers.has(list))
    .map(createTabs);
  return () => created.forEach((controller) => controller.destroy());
}
