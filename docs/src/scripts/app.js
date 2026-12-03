import {
  createSplitter,
  createTreeSearch,
  createTabs,
} from "@classijs/index.js";
import { allPages } from "@docs/data/navigation.js";
import { initOptions } from "@docs/scripts/options.js";
import { createExtraOptions } from "@docs/scripts/options-extra.js";
import { initStyleEditor } from "@docs/scripts/styles.js";
import codeTheme from "@classijs/astro/code-theme.json";

const legacy = location.hash.slice(1);
if (location.pathname === "/" && allPages.some((page) => page.id === legacy)) {
  location.replace(`/docs/${legacy}/`);
} else {
  const tree = document.querySelector("[data-cj-tree]");
  const treeScroller = tree?.querySelector("[data-cj-tree-content]");
  let treeScrollTop = treeScroller?.scrollTop ?? 0;
  const splitter = document.querySelector("[data-cj-splitter]");
  const treeController = tree ? createTreeSearch(tree) : null;
  if (splitter) createSplitter(splitter, document.getElementById("navigation"));
  const navigationToggle = document.querySelector("[data-gallery-nav-toggle]");
  const initializedPages = new WeakSet();
  function closeMobileNavigation() {
    const layout = document.querySelector(".gallery-layout");
    layout.classList.remove("gallery-layout--nav-open");
    navigationToggle?.setAttribute("aria-expanded", "false");
    navigationToggle?.setAttribute("aria-label", "Open navigation");
  }
  navigationToggle?.addEventListener("click", () => {
    const layout = document.querySelector(".gallery-layout");
    const open = layout.classList.toggle("gallery-layout--nav-open");
    navigationToggle.setAttribute("aria-expanded", String(open));
    navigationToggle.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation",
    );
  });
  document.addEventListener("click", (event) => {
    const layout = document.querySelector(".gallery-layout");
    const sidebar = document.getElementById("navigation");
    if (
      layout.classList.contains("gallery-layout--nav-open") &&
      !sidebar?.contains(event.target) &&
      !navigationToggle?.contains(event.target)
    )
      closeMobileNavigation();
  });
  document.addEventListener("keydown", (event) => {
    const layout = document.querySelector(".gallery-layout");
    if (
      event.key === "Escape" &&
      layout.classList.contains("gallery-layout--nav-open")
    ) {
      closeMobileNavigation();
      navigationToggle?.focus();
    }
  });
  window
    .matchMedia("(min-width: 601px)")
    .addEventListener("change", (event) => {
      if (event.matches) closeMobileNavigation();
    });
  function initializePage() {
    const content = document.getElementById("main-content");
    if (treeScroller) treeScroller.scrollTop = treeScrollTop;
    treeController?.syncCurrent(location.href);
    closeMobileNavigation();
    if (!content || initializedPages.has(content)) return;
    initializedPages.add(content);
    initOptions(createTabs, createExtraOptions);
    initStyleEditor(codeTheme);
  }
  initializePage();
  document.addEventListener("astro:before-swap", () => {
    treeScrollTop = treeScroller?.scrollTop ?? 0;
  });
  document.addEventListener("astro:after-swap", () => {
    if (treeScroller) treeScroller.scrollTop = treeScrollTop;
  });
  document.addEventListener("astro:page-load", initializePage);
}
