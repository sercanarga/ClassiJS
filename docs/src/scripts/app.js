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
  initOptions(createTabs, createExtraOptions);
  initStyleEditor(codeTheme);
  const tree = document.querySelector("[data-cj-tree]");
  const splitter = document.querySelector("[data-cj-splitter]");
  if (tree) createTreeSearch(tree);
  if (splitter) createSplitter(splitter, document.getElementById("navigation"));
  const navigationToggle = document.querySelector("[data-gallery-nav-toggle]");
  const layout = document.querySelector(".gallery-layout");
  const sidebar = document.getElementById("navigation");
  function closeMobileNavigation() {
    layout.classList.remove("gallery-layout--nav-open");
    navigationToggle?.setAttribute("aria-expanded", "false");
    navigationToggle?.setAttribute("aria-label", "Open navigation");
  }
  navigationToggle?.addEventListener("click", () => {
    const open = layout.classList.toggle("gallery-layout--nav-open");
    navigationToggle.setAttribute("aria-expanded", String(open));
    navigationToggle.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation",
    );
  });
  document.addEventListener("click", (event) => {
    if (
      layout.classList.contains("gallery-layout--nav-open") &&
      !sidebar?.contains(event.target) &&
      !navigationToggle?.contains(event.target)
    )
      closeMobileNavigation();
  });
  document.addEventListener("keydown", (event) => {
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
}
