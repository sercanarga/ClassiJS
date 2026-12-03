const searchInstances = new WeakMap();
const treeInstances = new WeakMap();

export function createTreeSearch(root) {
  if (!root?.matches?.("[data-cj-tree]"))
    throw new TypeError("Expected a tree root");
  if (searchInstances.has(root)) return searchInstances.get(root);
  const input = root.querySelector("[data-cj-tree-search]");
  const clear = root.querySelector("[data-cj-tree-clear]");
  const empty = root.querySelector("[data-cj-tree-empty]");
  const submit = root.querySelector("[data-cj-tree-submit]");
  if (
    !input ||
    !clear ||
    !empty ||
    !root.querySelector("[data-cj-tree-content]")
  )
    throw new TypeError(
      "Tree search requires input, clear button, content and empty message",
    );
  const groups = [...root.querySelectorAll("[data-cj-tree-group]")];
  const abort = new root.ownerDocument.defaultView.AbortController();
  const stateKey = root.dataset.cjTreeStateKey;
  let navigationTimer;
  let originalState;

  const rowFor = (group) => group.querySelector(":scope > [data-cj-tree-row]");
  const syncExpanded = (group) => {
    const expander = rowFor(group)?.querySelector("[data-cj-tree-expander]");
    if (!expander) return;
    const open = group.hasAttribute("data-cj-open");
    expander.setAttribute("aria-expanded", String(open));
    expander.setAttribute(
      "aria-label",
      `${open ? "Collapse" : "Expand"} ${rowFor(group).textContent.trim()}`,
    );
  };
  const saveState = () => {
    if (!stateKey) return;
    try {
      const state = Object.fromEntries(
        groups
          .filter((group) => group.dataset.cjTreeId)
          .map((group) => [
            group.dataset.cjTreeId,
            group.hasAttribute("data-cj-open"),
          ]),
      );
      root.ownerDocument.defaultView.localStorage.setItem(
        stateKey,
        JSON.stringify(state),
      );
    } catch {}
  };
  const setOpen = (group, open, persist = false) => {
    group.toggleAttribute("data-cj-open", open);
    syncExpanded(group);
    if (persist) saveState();
  };
  const toggleGroup = (group) => {
    setOpen(group, !group.hasAttribute("data-cj-open"), true);
  };
  const selectRow = (row) => {
    root
      .querySelectorAll("[data-cj-tree-row][data-cj-selected]")
      .forEach((selected) => selected.removeAttribute("data-cj-selected"));
    row.setAttribute("data-cj-selected", "");
  };
  const syncCurrent = (href = root.ownerDocument.defaultView.location.href) => {
    const current = new URL(href, root.ownerDocument.baseURI);
    const normalizePath = (path) =>
      path === "/" ? path : path.replace(/\/+$/, "");
    let activeLink = null;

    root
      .querySelectorAll("[data-cj-tree-row][data-cj-selected]")
      .forEach((row) => row.removeAttribute("data-cj-selected"));
    root.querySelectorAll("a[href]").forEach((link) => {
      const target = new URL(link.href, root.ownerDocument.baseURI);
      const active =
        target.origin === current.origin &&
        normalizePath(target.pathname) === normalizePath(current.pathname) &&
        target.search === current.search &&
        target.hash === current.hash;
      if (active) {
        link.setAttribute("aria-current", "page");
        activeLink ??= link;
        link
          .closest("[data-cj-tree-row]")
          ?.setAttribute("data-cj-selected", "");
      } else {
        link.removeAttribute("aria-current");
      }
    });
    return activeLink;
  };

  function filterGroup(group, term, parentMatches = false) {
    const summary = rowFor(group);
    const matched =
      parentMatches ||
      summary.textContent.trim().toLocaleLowerCase().includes(term);
    let visible = matched;
    for (const child of group.children) {
      if (child.matches("[data-cj-tree-group]")) {
        if (filterGroup(child, term, matched)) visible = true;
      } else if (child.tagName === "NAV") {
        for (const link of child.querySelectorAll("a")) {
          const match =
            matched ||
            link.textContent.trim().toLocaleLowerCase().includes(term);
          link.hidden = !match;
          if (match) visible = true;
        }
      }
    }
    group.hidden = !visible;
    if (visible) {
      setOpen(group, true);
    }
    return visible;
  }

  function refresh() {
    const term = input.value.trim().toLocaleLowerCase();
    clear.hidden = !input.value;
    if (!term) {
      groups.forEach((group) => {
        group.hidden = false;
        if (originalState) {
          setOpen(group, originalState.get(group));
        }
      });
      root.querySelectorAll("nav a").forEach((link) => {
        link.hidden = false;
      });
      originalState = undefined;
      empty.hidden = true;
      return;
    }
    originalState ??= new Map(
      groups.map((group) => [group, group.hasAttribute("data-cj-open")]),
    );
    let found = false;
    root
      .querySelectorAll("[data-cj-tree-content] > [data-cj-tree-group]")
      .forEach((group) => {
        if (filterGroup(group, term)) found = true;
      });
    empty.hidden = found;
  }
  if (stateKey)
    try {
      const state = JSON.parse(
        root.ownerDocument.defaultView.localStorage.getItem(stateKey) || "{}",
      );
      groups.forEach((group) => {
        const id = group.dataset.cjTreeId;
        if (id && typeof state[id] === "boolean") setOpen(group, state[id]);
      });
    } catch {}
  groups.forEach((group) => {
    const row = rowFor(group);
    const expander = row.querySelector("[data-cj-tree-expander]");
    syncExpanded(group);
    expander.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        event.stopPropagation();
        clearTimeout(navigationTimer);
        selectRow(row);
        toggleGroup(group);
      },
      { signal: abort.signal },
    );
    row.addEventListener(
      "click",
      (event) => {
        if (event.target.closest("[data-cj-tree-expander]")) return;
        selectRow(row);
        const link = event.target.closest("a[href]");
        if (!link || event.detail === 0) return;
        event.preventDefault();
        if (event.detail > 1) return;
        clearTimeout(navigationTimer);
        navigationTimer = setTimeout(() => {
          if (link.href !== root.ownerDocument.defaultView.location.href)
            link.click();
        }, 240);
      },
      { signal: abort.signal },
    );
    row.addEventListener(
      "dblclick",
      (event) => {
        if (event.target.closest("[data-cj-tree-expander]")) return;
        event.preventDefault();
        clearTimeout(navigationTimer);
        toggleGroup(group);
      },
      { signal: abort.signal },
    );
  });
  function submitSearch() {
    refresh();
    const term = input.value.trim().toLocaleLowerCase();
    if (!term) {
      input.focus();
      return;
    }
    const candidates = [
      ...root.querySelectorAll("[data-cj-tree-row] a, nav a"),
    ].filter(
      (link) =>
        !link.hidden &&
        !link.closest("[data-cj-tree-group][hidden]") &&
        !link.closest("[data-cj-tree-group]:not([data-cj-open])"),
    );
    const result =
      candidates.find((link) =>
        link.textContent.trim().toLocaleLowerCase().includes(term),
      ) ?? candidates[0];
    if (result) result.focus();
    else input.focus();
  }
  submit?.addEventListener("click", submitSearch, { signal: abort.signal });
  input.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        submitSearch();
      }
    },
    { signal: abort.signal },
  );
  input.addEventListener("input", refresh, { signal: abort.signal });
  clear.addEventListener(
    "click",
    () => {
      input.value = "";
      refresh();
      input.focus();
    },
    { signal: abort.signal },
  );
  const instance = {
    refresh,
    syncCurrent,
    destroy() {
      clearTimeout(navigationTimer);
      abort.abort();
      searchInstances.delete(root);
    },
  };
  searchInstances.set(root, instance);
  refresh();
  syncCurrent();
  return instance;
}

export function createTree(root) {
  if (!root?.matches?.("[data-cj-tree-view]"))
    throw new TypeError("Expected a Tree root");
  if (treeInstances.has(root)) return treeInstances.get(root);
  const view = root.ownerDocument.defaultView;
  const abort = new view.AbortController();
  const { signal } = abort;

  const nodes = () => [...root.querySelectorAll("[data-cj-tree-node]")];
  const rowFor = (node) => node.querySelector(":scope > [data-cj-tree-item]");
  const nodeFor = (element) => element?.closest?.("[data-cj-tree-node]");
  const groupFor = (node) =>
    node.querySelector(":scope > .cj-tree-view__children");
  const childNodes = (node) => [
    ...(groupFor(node)?.querySelectorAll(":scope > [data-cj-tree-node]") ?? []),
  ];
  const parentNode = (node) =>
    node.parentElement?.closest("[data-cj-tree-node]") ?? null;
  const isDisabled = (row) => row?.getAttribute("aria-disabled") === "true";
  const isExpanded = (node) => node.hasAttribute("data-cj-expanded");
  const isBranch = (node) =>
    !!groupFor(node) && !node.hasAttribute("data-cj-leaf");
  const visibleRows = () =>
    nodes()
      .filter((node) => {
        for (let owner = parentNode(node); owner; owner = parentNode(owner))
          if (!isExpanded(owner)) return false;
        return true;
      })
      .map(rowFor)
      .filter((row) => row && !isDisabled(row));

  nodes().forEach((node) => {
    let depth = 0;
    for (let owner = parentNode(node); owner; owner = parentNode(owner))
      depth++;
    rowFor(node)?.style.setProperty("--cj-tree-depth", depth);
  });

  function syncNode(node) {
    const row = rowFor(node);
    const expander = row?.querySelector("[data-cj-tree-node-expander]");
    if (!row || !expander) return;
    const expanded = isExpanded(node);
    row.setAttribute("aria-expanded", String(expanded));
    expander.setAttribute(
      "aria-label",
      `${expanded ? "Collapse" : "Expand"} ${row.querySelector(".cj-tree-view__label")?.textContent?.trim() || "node"}`,
    );
  }

  function setExpanded(node, expanded, { notify = true } = {}) {
    if (!node || !isBranch(node)) return false;
    if (expanded && root.hasAttribute("data-cj-single-expand")) {
      const siblings = node.parentElement?.querySelectorAll(
        ":scope > [data-cj-tree-node][data-cj-expanded]",
      );
      siblings?.forEach((sibling) => {
        if (sibling !== node) {
          sibling.removeAttribute("data-cj-expanded");
          syncNode(sibling);
        }
      });
    }
    if (isExpanded(node) === expanded) return false;
    node.toggleAttribute("data-cj-expanded", expanded);
    syncNode(node);
    if (notify)
      root.dispatchEvent(
        new view.CustomEvent("cj-tree-toggle", {
          bubbles: true,
          detail: { id: node.dataset.cjTreeId, expanded },
        }),
      );
    return true;
  }

  function select(row, { focus = false, notify = true } = {}) {
    if (!row || isDisabled(row)) return false;
    root
      .querySelectorAll('[data-cj-tree-item][aria-selected="true"]')
      .forEach((selected) => {
        selected.setAttribute("aria-selected", "false");
        selected.tabIndex = -1;
      });
    row.setAttribute("aria-selected", "true");
    row.tabIndex = 0;
    if (focus) row.focus({ preventScroll: true });
    if (notify)
      root.dispatchEvent(
        new view.CustomEvent("cj-tree-select", {
          bubbles: true,
          detail: { id: nodeFor(row)?.dataset.cjTreeId },
        }),
      );
    return true;
  }

  function setChecked(input, checked, indeterminate = false) {
    if (!input || input.disabled) return;
    input.checked = checked;
    input.indeterminate = indeterminate;
    input.toggleAttribute("data-cj-indeterminate", indeterminate);
  }

  function checkedState(node) {
    const input = rowFor(node)?.querySelector("[data-cj-tree-check]");
    return input ? (input.indeterminate ? "mixed" : input.checked) : undefined;
  }

  function updateAncestors(node) {
    for (let owner = parentNode(node); owner; owner = parentNode(owner)) {
      const input = rowFor(owner)?.querySelector("[data-cj-tree-check]");
      if (!input) continue;
      const states = childNodes(owner)
        .map(checkedState)
        .filter((state) => state !== undefined);
      if (!states.length) continue;
      const all = states.every((state) => state === true);
      const none = states.every((state) => state === false);
      setChecked(input, all, !all && !none);
    }
  }

  function applyCheck(input) {
    const node = nodeFor(input);
    if (!node) return;
    const propagation = root.dataset.cjCheckPropagation || "none";
    input.indeterminate = false;
    input.removeAttribute("data-cj-indeterminate");
    if (propagation === "down" || propagation === "both")
      node.querySelectorAll("[data-cj-tree-check]").forEach((child) => {
        if (child !== input) setChecked(child, input.checked);
      });
    if (propagation === "up" || propagation === "both") updateAncestors(node);
    root.dispatchEvent(
      new view.CustomEvent("cj-tree-check", {
        bubbles: true,
        detail: {
          id: node.dataset.cjTreeId,
          checked: input.checked,
          indeterminate: input.indeterminate,
        },
      }),
    );
  }

  root.querySelectorAll("[data-cj-tree-check]").forEach((input) => {
    input.indeterminate = input.hasAttribute("data-cj-indeterminate");
  });
  nodes().forEach(syncNode);
  const selected = root.querySelector(
    '[data-cj-tree-item][aria-selected="true"]:not([aria-disabled="true"])',
  );
  const first = visibleRows()[0];
  if (selected) select(selected, { notify: false });
  else if (first) first.tabIndex = 0;

  root.addEventListener(
    "click",
    (event) => {
      const target = event.target;
      if (!(target instanceof view.Element)) return;
      const input = target.closest("[data-cj-tree-check]");
      if (input) {
        applyCheck(input);
        return;
      }
      const row = target.closest("[data-cj-tree-item]");
      if (!row || !root.contains(row) || isDisabled(row)) return;
      const node = nodeFor(row);
      if (target.closest("[data-cj-tree-node-expander]")) {
        event.preventDefault();
        setExpanded(node, !isExpanded(node));
        row.tabIndex = 0;
        row.focus({ preventScroll: true });
        return;
      }
      select(row, { focus: true });
    },
    { signal },
  );
  root.addEventListener(
    "dblclick",
    (event) => {
      const target = event.target;
      if (!(target instanceof view.Element)) return;
      if (target.closest("[data-cj-tree-check], [data-cj-tree-node-expander]"))
        return;
      const row = target.closest("[data-cj-tree-item]");
      const node = nodeFor(row);
      if (row && node && !isDisabled(row)) setExpanded(node, !isExpanded(node));
    },
    { signal },
  );
  root.addEventListener(
    "keydown",
    (event) => {
      const row = event.target.closest?.("[data-cj-tree-item]");
      if (!row || !root.contains(row)) return;
      const node = nodeFor(row);
      const rows = visibleRows();
      const index = rows.indexOf(row);
      let next;
      if (event.key === "ArrowDown") next = rows[index + 1] ?? rows[0];
      if (event.key === "ArrowUp") next = rows[index - 1] ?? rows.at(-1);
      if (event.key === "Home") next = rows[0];
      if (event.key === "End") next = rows.at(-1);
      if (event.key === "ArrowRight" && isBranch(node)) {
        if (!isExpanded(node)) setExpanded(node, true);
        else
          next = rowFor(
            childNodes(node).find((child) => !isDisabled(rowFor(child))),
          );
      }
      if (event.key === "ArrowLeft") {
        if (isBranch(node) && isExpanded(node)) setExpanded(node, false);
        else next = rowFor(parentNode(node));
      }
      if (event.key === "Enter" || event.key === " ") {
        setExpanded(node, !isExpanded(node));
        next = row;
      }
      if (
        !next &&
        !["ArrowRight", "ArrowLeft", "Enter", " "].includes(event.key)
      )
        return;
      event.preventDefault();
      if (next) select(next, { focus: true });
    },
    { signal },
  );
  root.addEventListener(
    "cj-tree-options",
    (event) => {
      const options = event.detail || {};
      if (options.label !== undefined)
        root.setAttribute("aria-label", options.label);
      if (options.variant) {
        root.classList.remove(
          "cj-tree-view--lines",
          "cj-tree-view--no-lines",
          "cj-tree-view--arrows",
        );
        root.classList.add(`cj-tree-view--${options.variant}`);
      }
      if (options.singleExpand !== undefined)
        root.toggleAttribute("data-cj-single-expand", options.singleExpand);
      if (options.checkPropagation)
        root.dataset.cjCheckPropagation = options.checkPropagation;
    },
    { signal },
  );
  root.addEventListener(
    "cj-tree-node-options",
    (event) => {
      const options = event.detail || {};
      const sourceNode = event.target.closest?.("[data-cj-tree-node]");
      const node =
        (sourceNode && root.contains(sourceNode) ? sourceNode : null) ??
        (options.id
          ? root.querySelector(
              `[data-cj-tree-node][data-cj-tree-id="${view.CSS.escape(options.id)}"]`,
            )
          : nodes()[0]);
      const row = rowFor(node);
      if (!node || !row) return;
      if (options.label !== undefined) {
        const label = row.querySelector(".cj-tree-view__label");
        if (label) label.textContent = options.label;
        row
          .querySelector("[data-cj-tree-check]")
          ?.setAttribute("aria-label", options.label);
        syncNode(node);
      }
      if (options.expanded !== undefined) setExpanded(node, options.expanded);
      if (options.selected !== undefined) {
        if (options.selected) select(row, { focus: false });
        else {
          row.setAttribute("aria-selected", "false");
          row.tabIndex = -1;
          const fallback = visibleRows().find((candidate) => candidate !== row);
          if (fallback) fallback.tabIndex = 0;
        }
      }
      if (options.disabled !== undefined) {
        if (options.disabled) row.setAttribute("aria-disabled", "true");
        else row.removeAttribute("aria-disabled");
        row.querySelectorAll("button, input").forEach((control) => {
          control.disabled = options.disabled;
        });
      }
      if (options.leaf !== undefined) {
        node.toggleAttribute("data-cj-leaf", options.leaf);
        const expander = row.querySelector("[data-cj-tree-node-expander]");
        const placeholder = row.querySelector(
          ".cj-tree-view__expander-placeholder",
        );
        if (expander) expander.hidden = options.leaf;
        if (placeholder) placeholder.hidden = !options.leaf;
        if (options.leaf) {
          row.removeAttribute("aria-expanded");
          node.removeAttribute("data-cj-expanded");
        } else row.setAttribute("aria-expanded", String(isExpanded(node)));
        row
          .querySelector(".cj-tree-view__icon")
          ?.classList.toggle("cj-tree-view__icon--leaf", options.leaf);
        row
          .querySelector(".cj-tree-view__icon")
          ?.classList.toggle("cj-tree-view__icon--folder", !options.leaf);
      }
      if (options.checked !== undefined) {
        let input = row.querySelector("[data-cj-tree-check]");
        if (options.checked === "none") {
          const wrapper = input?.closest(".cj-tree-view__checkbox");
          if (wrapper) wrapper.remove();
          else input?.remove();
        } else {
          if (!input) {
            const wrapper = root.ownerDocument.createElement("span");
            wrapper.className = "cj-tree-view__checkbox";
            const checkbox = root.ownerDocument.createElement("label");
            checkbox.className = "cj-checkbox";
            input = root.ownerDocument.createElement("input");
            input.type = "checkbox";
            input.dataset.cjTreeCheck = "";
            input.setAttribute(
              "aria-label",
              row.querySelector(".cj-tree-view__label")?.textContent || "Node",
            );
            const text = root.ownerDocument.createElement("span");
            checkbox.append(input, text);
            wrapper.append(checkbox);
            row.querySelector(".cj-tree-view__icon")?.before(wrapper);
          }
          setChecked(
            input,
            options.checked === true || options.checked === "true",
            options.checked === "mixed",
          );
        }
      }
    },
    { signal },
  );

  const instance = {
    select,
    expandAll() {
      nodes().forEach((node) => setExpanded(node, true, { notify: false }));
    },
    collapseAll() {
      nodes().forEach((node) => setExpanded(node, false, { notify: false }));
    },
    destroy() {
      abort.abort();
      treeInstances.delete(root);
    },
  };
  treeInstances.set(root, instance);
  return instance;
}

export function initTrees(scope = document) {
  const controllers = [...scope.querySelectorAll("[data-cj-tree-view]")].map(
    createTree,
  );
  return () => controllers.forEach((controller) => controller.destroy());
}
