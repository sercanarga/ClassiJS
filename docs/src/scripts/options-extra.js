import { faGithub } from "@fortawesome/free-brands-svg-icons";
import { createCodePreview } from "@docs/scripts/code-preview.js";
import {
  createPopover,
  createToast,
  createTooltip,
  createToolbar,
  createWindow,
} from "@classijs/index.js";

const deferred = new Set(["id", "for", "href", "src"]);

export function createExtraOptions({
  form,
  preview,
  createTabs,
  transferButton,
}) {
  const doc = preview.ownerDocument;
  const code = form.dataset.kind === "code" ? createCodePreview(preview) : null;
  const classes = new WeakMap();
  const componentControl = (component, option) =>
    form.querySelector(
      `[data-component="${component}"][data-option="${option}"]`,
    );
  const setControl = (component, option, value) => {
    const input = componentControl(component, option);
    if (!input || doc.activeElement === input) return;
    if (input.type === "checkbox") input.checked = !!value;
    else input.value = value ?? "";
  };
  const firstTabs = () => preview.querySelector(".cj-tabs");
  const firstTab = () => firstTabs()?.querySelector('[role="tab"]');
  const panelFor = (tab) =>
    tab && doc.getElementById(tab.getAttribute("aria-controls"));
  const firstPanelElement = () =>
    firstTabs()?.querySelector('.cj-tabs__panels > [role="tabpanel"]');
  const firstMenuItem = () => preview.querySelector("[data-menu-item]");
  let buttonType = "button";
  function valid(field, value) {
    field.setAttribute("aria-invalid", String(!value));
    if (value) field.removeAttribute("title");
    else field.setAttribute("title", "Enter a valid value.");
    return value;
  }
  function updateIdentifier(field, kind, targetTab = firstTab()) {
    const value = field.value.trim();
    const tab = targetTab;
    const panel = panelFor(tab);
    const tabs = firstTabs();
    if (
      !valid(
        field,
        !!value &&
          !/\s/.test(value) &&
          (!doc.getElementById(value) ||
            doc.getElementById(value) === (kind === "tabs" ? tabs : tab)) &&
          (kind === "tabs" ||
            !doc.getElementById(`${value}-panel`) ||
            doc.getElementById(`${value}-panel`) === panel),
      )
    )
      return;
    if (kind === "tabs") {
      tabs.id = value;
    } else {
      tab.id = value;
      tab.setAttribute("aria-controls", `${value}-panel`);
      if (panel) {
        panel.id = `${value}-panel`;
        panel.setAttribute("aria-labelledby", value);
      }
      const close = tab.parentElement?.querySelector("[data-cj-close]");
      if (close) close.dataset.cjClose = value;
      setControl("Tab", "id", firstTab()?.id || "");
      setControl(
        "TabPanel",
        "for",
        firstPanelElement()?.getAttribute("aria-labelledby") || "",
      );
    }
  }
  function replaceAsLink(element, href) {
    const link = !!href;
    if (link && !validUrl(href)) return null;
    const target = link ? "A" : "BUTTON";
    let result = element;
    if (element.tagName !== target) {
      result = doc.createElement(target.toLowerCase());
      for (const { name, value } of [...element.attributes])
        if (!["href", "type", "disabled"].includes(name))
          result.setAttribute(name, value);
      while (element.firstChild) result.append(element.firstChild);
      if (target === "BUTTON") {
        result.type = element.classList.contains("cj-button")
          ? buttonType
          : "button";
        result.disabled = element.getAttribute("aria-disabled") === "true";
        result.removeAttribute("aria-disabled");
      } else if (element.disabled) result.setAttribute("aria-disabled", "true");
      const appliedClasses = classes.get(element);
      if (appliedClasses) classes.set(result, appliedClasses);
      transferButton?.(element, result);
      element.replaceWith(result);
    }
    if (link) result.setAttribute("href", href);
    return result;
  }
  function validUrl(value) {
    try {
      return ["http:", "https:", "mailto:", "tel:"].includes(
        new URL(value, doc.baseURI).protocol,
      );
    } catch {
      return false;
    }
  }
  function setTabIcon(tab, value) {
    let slot = tab.querySelector(".cj-tabs__icon");
    if (!value) {
      slot?.remove();
      return;
    }
    if (!slot) {
      slot = doc.createElement("span");
      slot.className = "cj-tabs__icon";
      slot.setAttribute("aria-hidden", "true");
      tab.prepend(slot);
    }
    slot.textContent = value;
  }
  function syncTabControls() {
    const tabs = firstTabs();
    const tab = firstTab();
    if (!tabs) return;
    setControl("Tab", "id", tab?.id || "");
    const firstPanelOwner = doc.getElementById(
      firstPanelElement()?.getAttribute("aria-labelledby") || "",
    );
    setControl("TabPanel", "for", firstPanelOwner?.id || "");
    setControl("Tab", "disabled", !!tab?.disabled);
    setControl(
      "Tab",
      "closable",
      !!tab?.parentElement?.querySelector("[data-cj-close]"),
    );
    setControl(
      "Tab",
      "selected",
      !!tab && tab.getAttribute("aria-selected") === "true",
    );
    setControl(
      "TabPanel",
      "selected",
      !!firstPanelOwner &&
        firstPanelOwner.getAttribute("aria-selected") === "true",
    );
  }
  function initial(component, name) {
    const tab = firstTab();
    const tabs = firstTabs();
    if (component === "Button") {
      const button = preview.querySelector(".cj-button");
      return name === "href"
        ? button?.getAttribute("href") || ""
        : name === "class"
          ? ""
          : name === "type"
            ? button?.getAttribute("type") || "button"
            : "";
    }
    if (component === "ButtonBadge")
      return !!preview.querySelector(".cj-button__badge")?.hidden;
    if (component === "Icon")
      return name === "size"
        ? "16"
        : name === "label"
          ? preview.querySelector(".cj-icon")?.getAttribute("aria-label") || ""
          : JSON.stringify(faGithub, null, 2);
    if (component === "MenuItem")
      return name === "href"
        ? firstMenuItem()?.getAttribute("href") || ""
        : !!firstMenuItem()?.disabled;
    if (component === "SplitButton" && name === "menuLabel")
      return (
        preview
          .querySelector("[data-menu-trigger]")
          ?.getAttribute("aria-label") || ""
      );
    if (component === "Tabs")
      return name === "id"
        ? tabs?.id
        : name === "reorderable"
          ? !!tabs?.querySelector("[data-cj-reorderable]")
          : "";
    if (component === "Tab")
      return name === "id"
        ? tab?.id
        : name === "reorderable"
          ? !tab?.parentElement?.hasAttribute("data-cj-fixed")
          : name === "icon"
            ? ""
            : "";
    if (component === "TabPanel") {
      const targetPanel = firstPanelElement();
      return name === "for"
        ? targetPanel?.getAttribute("aria-labelledby")
        : name === "src"
          ? targetPanel?.dataset.cjSrc || ""
          : name === "minLoadingTime"
            ? targetPanel?.dataset.cjMinLoadingTime || "0"
            : name === "lazy"
              ? !!targetPanel?.querySelector("template[data-cj-lazy]")
              : "";
    }
    if (component === "CodeBlock") return code.state[name];
    return "";
  }
  for (const field of form.querySelectorAll("[data-auto][data-option]")) {
    const value = initial(field.dataset.component, field.dataset.option);
    if (field.type === "checkbox") field.checked = !!value;
    else if (value != null) {
      field.value = String(value);
      if (field.tagName === "SELECT")
        field.dispatchEvent(
          new doc.defaultView.Event("change", { bubbles: false }),
        );
    }
  }
  function apply(field, eventType) {
    const { component, option } = field.dataset;
    if (!component || !option) return false;
    if (
      (deferred.has(option) || (component === "Icon" && option === "icon")) &&
      eventType === "input"
    )
      return true;
    const value = field.type === "checkbox" ? field.checked : field.value;
    const setFieldLabel = (target) => {
      const label = target
        .closest(".cj-field")
        ?.querySelector(".cj-field__label");
      if (label) label.textContent = String(value);
    };
    if (component === "CodeBlock") {
      code.update(option, value, field);
      return true;
    }
    if (component === "MultiSelect") {
      const target = preview.querySelector(
        ".advanced-form-options-target [data-cj-multi-select], [data-cj-multi-select].advanced-form-options-target",
      );
      if (!target) return true;
      if (option === "label") setFieldLabel(target);
      else if (option === "name") target.querySelector("select").name = value;
      else if (option === "height")
        target.style.setProperty("--cj-multi-select-height", `${value}px`);
      else
        target.dispatchEvent(
          new doc.defaultView.CustomEvent("cj-multi-select-options", {
            detail: { [option]: value },
          }),
        );
      return true;
    }
    if (component === "MultiSelectOption") {
      const optionElement = preview.querySelector(
        "[data-cj-multi-select] option",
      );
      if (!optionElement) return true;
      if (option === "value") optionElement.value = value;
      else optionElement[option] = Boolean(value);
      optionElement
        .closest("select")
        .dispatchEvent(new doc.defaultView.Event("change"));
      return true;
    }
    if (component === "SliderField") {
      const target = preview.querySelector(
        ".advanced-form-options-target [data-cj-slider], [data-cj-slider].advanced-form-options-target, [data-cj-slider]",
      );
      if (!target) return true;
      const input = target.querySelector("input");
      if (option === "label") setFieldLabel(target);
      else if (option === "name") input.name = value;
      else if (option === "showValue")
        target.querySelector("output")?.toggleAttribute("hidden", !value);
      else
        target.dispatchEvent(
          new doc.defaultView.CustomEvent("cj-slider-options", {
            detail: { [option]: value },
          }),
        );
      return true;
    }
    if (component === "RatingField") {
      const target = preview.querySelector(
        ".advanced-form-options-target [data-cj-rating], [data-cj-rating].advanced-form-options-target, [data-cj-rating]",
      );
      if (!target) return true;
      if (option === "label") setFieldLabel(target);
      else if (option === "name") target.querySelector("input").name = value;
      else
        target.dispatchEvent(
          new doc.defaultView.CustomEvent("cj-rating-options", {
            detail: { [option]: value },
          }),
        );
      return true;
    }
    if (component === "RepeatableField") {
      const target = preview.querySelector("[data-cj-repeatable]");
      if (!target) return true;
      if (option === "label") setFieldLabel(target);
      else if (["name", "placeholder", "type"].includes(option)) {
        target.dataset[`cj${option[0].toUpperCase()}${option.slice(1)}`] =
          value;
        target.dispatchEvent(
          new doc.defaultView.CustomEvent("cj-repeatable-options", {
            detail: {},
          }),
        );
      } else
        target.dispatchEvent(
          new doc.defaultView.CustomEvent("cj-repeatable-options", {
            detail: { [option]: value },
          }),
        );
      return true;
    }
    if (component === "UploadField") {
      const target = preview.querySelector("[data-cj-upload]");
      if (!target) return true;
      if (option === "label")
        target.querySelector(".cj-field__label").textContent = value;
      else if (option === "name") target.querySelector("input").name = value;
      else if (option === "buttonLabel")
        target.querySelector(".cj-button__content").textContent = value;
      else
        target.dispatchEvent(
          new doc.defaultView.CustomEvent("cj-upload-options", {
            detail: { [option]: value },
          }),
        );
      return true;
    }
    if (component === "ValidationSummary") {
      const target = preview.querySelector("[data-cj-validation-summary]");
      if (!target) return true;
      target.dispatchEvent(
        new doc.defaultView.CustomEvent("cj-validation-summary-options", {
          detail: { [option]: value },
        }),
      );
      return true;
    }
    if (component === "Toolbar") {
      const toolbar = preview.querySelector(
        ".toolbar-options-target .cj-toolbar, .toolbar-docked-example .cj-toolbar",
      );
      if (!toolbar) return true;
      if (option === "label") toolbar.setAttribute("aria-label", value);
      if (option === "orientation") {
        toolbar.classList.remove(
          "cj-toolbar--horizontal",
          "cj-toolbar--vertical",
        );
        toolbar.classList.add(`cj-toolbar--${value}`);
        toolbar.setAttribute("aria-orientation", value);
      }
      if (option === "dock") {
        toolbar.classList.remove(
          "cj-toolbar--dock-top",
          "cj-toolbar--dock-right",
          "cj-toolbar--dock-bottom",
          "cj-toolbar--dock-left",
        );
        if (value) toolbar.classList.add(`cj-toolbar--dock-${value}`);
      }
      if (option === "reorderable")
        toolbar.toggleAttribute("data-toolbar-reorderable", value);
      if (option === "overflow") {
        toolbar.setAttribute(
          "data-toolbar-overflow-enabled",
          String(Boolean(value)),
        );
        if (value) toolbar.setAttribute("data-toolbar-overflow-mode", value);
      }
      createToolbar(toolbar)?.refresh();
      return true;
    }
    if (component === "Tooltip") {
      const root = preview.querySelector("[data-cj-tooltip]");
      if (!root) return true;
      const surface = root.querySelector("[data-tooltip-surface]");
      const controller = createTooltip(root);
      if (option === "content") {
        const body = surface?.querySelector(".cj-tooltip__body");
        if (body) body.textContent = value;
      }
      if (option === "title") {
        let header = surface?.querySelector(".cj-tooltip__header");
        if (!header && value) {
          header = doc.createElement("header");
          header.className = "cj-tooltip__header";
          header.append(doc.createElement("strong"));
          surface?.prepend(header);
        }
        const title = header?.querySelector("strong");
        if (title) title.textContent = value;
        if (header && !value && !root.hasAttribute("data-closable"))
          header.remove();
      }
      if (option === "position") {
        root.dataset.position = value;
        controller?.refresh();
      }
      if (option === "followPointer")
        root.toggleAttribute("data-follow-pointer", value);
      if (option === "closable") {
        root.toggleAttribute("data-closable", value);
        let header = surface?.querySelector(".cj-tooltip__header");
        if (!header && value) {
          header = doc.createElement("header");
          header.className = "cj-tooltip__header";
          header.append(doc.createElement("strong"));
          surface?.prepend(header);
        }
        const current = header?.querySelector("[data-tooltip-close]");
        if (value && !current) {
          const close = doc.createElement("button");
          close.type = "button";
          close.className = "cj-tooltip__close";
          close.dataset.tooltipClose = "";
          close.setAttribute("aria-label", "Close tooltip");
          header?.append(close);
        } else if (!value) current?.remove();
        if (
          header &&
          !header.querySelector("strong")?.textContent &&
          !header.querySelector("[data-tooltip-close]")
        )
          header.remove();
        controller?.destroy();
        createTooltip(root);
      }
      if (option === "open") value ? controller?.show() : controller?.hide();
      if (option === "showDelay") root.dataset.showDelay = value;
      if (option === "hideDelay") root.dataset.hideDelay = value;
      if (option === "width")
        surface.style.width = /^\d+(\.\d+)?$/.test(value)
          ? `${value}px`
          : value;
      return true;
    }
    if (component === "Popover") {
      const root = preview.querySelector("[data-cj-popover]");
      if (!root) return true;
      if (option === "label")
        root
          .querySelector("[data-popover-surface]")
          ?.setAttribute("aria-label", value);
      if (option === "title") {
        let header = root.querySelector(".cj-popover__header");
        if (!header && value) {
          header = doc.createElement("header");
          header.className = "cj-popover__header";
          const heading = doc.createElement("strong");
          const close = doc.createElement("button");
          close.type = "button";
          close.className = "cj-popover__close";
          close.dataset.popoverClose = "";
          close.setAttribute("aria-label", "Close popover");
          header.append(heading, close);
          root.querySelector("[data-popover-surface]")?.prepend(header);
        }
        const heading = header?.querySelector("strong");
        if (heading) heading.textContent = value;
        if (header && !value) header.remove();
        createPopover(root)?.destroy();
        createPopover(root);
      }
      if (option === "position") root.dataset.position = value;
      createPopover(root)?.close();
      return true;
    }
    if (component === "LoadingMask") {
      const mask = preview.querySelector("[data-loading-mask]");
      if (!mask) return true;
      if (option === "visible") {
        mask.hidden = !value;
        mask.parentElement.setAttribute("aria-busy", String(value));
      }
      if (option === "text")
        mask.querySelector(
          ".cj-loading-mask__content span:last-child",
        ).textContent = value;
      return true;
    }
    if (component === "ProgressBar") {
      const progress = preview.querySelector(".cj-progress");
      if (!progress) return true;
      const currentMax = Number(progress.getAttribute("aria-valuemax")) || 100;
      const currentValue = Number(progress.getAttribute("aria-valuenow")) || 0;
      const nextMax =
        option === "max" ? Math.max(1, Number(value) || 100) : currentMax;
      const nextValue = option === "value" ? Number(value) || 0 : currentValue;
      const percent = Math.round(
        (Math.min(nextMax, Math.max(0, nextValue)) / nextMax) * 100,
      );
      if (option === "label") progress.setAttribute("aria-label", value);
      if (option === "max")
        progress.setAttribute("aria-valuemax", String(nextMax));
      if (option === "value")
        progress.setAttribute("aria-valuenow", String(nextValue));
      if (option === "text") progress.dataset.customText = value;
      if (option === "indeterminate") {
        progress.classList.toggle("cj-progress--indeterminate", value);
        if (value) progress.removeAttribute("aria-valuenow");
        else progress.setAttribute("aria-valuenow", String(nextValue));
      }
      progress.style.setProperty("--cj-progress-value", `${percent}%`);
      const displayText =
        progress.dataset.customText ||
        (progress.classList.contains("cj-progress--indeterminate")
          ? ""
          : `${percent}%`);
      progress.dataset.progressText = displayText;
      progress.querySelector(".cj-progress__text").textContent = displayText;
      return true;
    }
    if (component === "Window" || component === "MessageBox") {
      const dialog = preview.querySelector("[data-cj-window]");
      if (!dialog) return true;
      if (option === "id" && value) {
        const previous = dialog.id;
        dialog.id = value;
        preview.querySelectorAll("[data-cj-window-open]").forEach((button) => {
          if (button.dataset.cjWindowOpen === previous)
            button.dataset.cjWindowOpen = value;
        });
      }
      if (option === "title")
        dialog.querySelector(".cj-window__title").textContent = value;
      if (option === "message")
        dialog.querySelector(".cj-message-box__content p").textContent = value;
      if (option === "open")
        value ? createWindow(dialog)?.open() : createWindow(dialog)?.close();
      if (option === "modal") dialog.toggleAttribute("data-modal", value);
      if (option === "draggable")
        dialog.toggleAttribute("data-draggable", value);
      if (option === "resizable")
        dialog.classList.toggle("cj-window--resizable", value);
      if (option === "closable") {
        const close = dialog.querySelector(".cj-window__close");
        if (close) close.hidden = !value;
      }
      if (option === "width" || option === "height")
        dialog.style[option] = /^\d+(\.\d+)?$/.test(value)
          ? `${value}px`
          : value;
      if (option === "type") {
        const icon = dialog.querySelector(".cj-message-box__icon");
        if (icon) {
          [...icon.classList]
            .filter((name) => name.startsWith("cj-message-box__icon--"))
            .forEach((name) => icon.classList.remove(name));
          icon.classList.add(`cj-message-box__icon--${value}`);
        }
      }
      if (option === "buttons") {
        const footer = dialog.querySelector(".cj-window__footer");
        const labels = {
          ok: [["OK", "ok"]],
          "ok-cancel": [
            ["OK", "ok"],
            ["Cancel", "cancel"],
          ],
          "yes-no": [
            ["Yes", "yes"],
            ["No", "no"],
          ],
          "yes-no-cancel": [
            ["Yes", "yes"],
            ["No", "no"],
            ["Cancel", "cancel"],
          ],
        }[value];
        if (footer && labels) {
          footer.replaceChildren(
            ...labels.map(([label, response]) => {
              const button = doc.createElement("button");
              button.type = "button";
              button.value = response;
              button.className = "cj-button cj-button--small";
              button.dataset.cjWindowClose = "";
              button.textContent = label;
              return button;
            }),
          );
          createWindow(dialog)?.destroy();
          createWindow(dialog);
        }
      }
      return true;
    }
    if (component === "ToastRegion") {
      const region = preview.querySelector(".cj-toast-region");
      if (!region) return true;
      if (option === "label") region.setAttribute("aria-label", value);
      if (option === "position") {
        [...region.classList]
          .filter((name) => name.startsWith("cj-toast-region--"))
          .forEach((name) => region.classList.remove(name));
        region.classList.add(`cj-toast-region--${value}`);
      }
      return true;
    }
    if (component === "Toast") {
      const toast = preview.querySelector(".cj-toast");
      if (!toast) return true;
      if (option === "title")
        toast.querySelector(".cj-toast__header strong").textContent = value;
      if (option === "status") {
        [...toast.classList]
          .filter((name) => name.startsWith("cj-toast--"))
          .forEach((name) => toast.classList.remove(name));
        toast.classList.add(`cj-toast--${value}`);
      }
      if (option === "duration") {
        toast.dataset.duration = value;
        createToast(toast)?.refresh();
      }
      return true;
    }
    if (component === "Breadcrumb") {
      preview
        .querySelector(".cj-breadcrumb")
        ?.setAttribute("aria-label", value);
      return true;
    }
    if (component === "BreadcrumbItem") {
      const item = preview.querySelector(".cj-breadcrumb__link");
      if (!item) return true;
      if (option === "href") item.setAttribute("href", value);
      if (option === "current") {
        item
          .closest(".cj-breadcrumb__item")
          ?.classList.toggle("cj-breadcrumb__item--current", value);
        if (value) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
      }
      if (option === "disabled")
        item.setAttribute("aria-disabled", String(value));
      return true;
    }
    if (component === "StatusBar") {
      const bar = preview.querySelector(".cj-status-bar");
      if (!bar) return true;
      if (option === "label") bar.setAttribute("aria-label", value);
      if (option === "status") {
        for (const name of ["ready", "busy", "success", "warning", "error"])
          bar.classList.remove(`cj-status-bar--${name}`);
        bar.classList.add(`cj-status-bar--${value}`);
      }
      return true;
    }
    if (["CheckMenuItem", "RadioMenuItem", "Submenu"].includes(component)) {
      const selector =
        component === "CheckMenuItem"
          ? '[role="menuitemcheckbox"]'
          : component === "RadioMenuItem"
            ? '[role="menuitemradio"]'
            : "[data-submenu-trigger]";
      const item = preview.querySelector(selector);
      if (!item) return true;
      if (option === "checked")
        item.setAttribute("aria-checked", String(value));
      if (option === "disabled") item.toggleAttribute("disabled", value);
      if (option === "group") item.dataset.menuGroup = value;
      if (option === "label")
        item.querySelector(".cj-menu-item__label").textContent = value;
      return true;
    }
    if (component === "Button" && option === "type") {
      buttonType = value;
      preview.querySelectorAll("button.cj-button").forEach((button) => {
        button.type = value;
      });
      return true;
    }
    if (component === "Button" && option === "href") {
      if (value && !validUrl(value)) {
        valid(field, false);
        return true;
      }
      valid(field, true);
      [...preview.querySelectorAll(".cj-button")].forEach((button) =>
        replaceAsLink(button, value),
      );
      return true;
    }
    if (component === "Button" && option === "class") {
      preview.querySelectorAll(".cj-button").forEach((button) => {
        (classes.get(button) || []).forEach((name) =>
          button.classList.remove(name),
        );
        const names = value.trim().split(/\s+/).filter(Boolean);
        button.classList.add(...names);
        classes.set(button, names);
      });
      return true;
    }
    if (
      component === "Button" &&
      ["toggle", "pressed", "iconPosition", "textAlign"].includes(option)
    ) {
      preview.querySelectorAll(".cj-button").forEach((button) => {
        if (option === "toggle") {
          button.toggleAttribute("data-cj-toggle", value);
          if (value)
            button.setAttribute(
              "aria-pressed",
              button.getAttribute("aria-pressed") || "false",
            );
          else button.removeAttribute("aria-pressed");
        }
        if (option === "pressed" && button.hasAttribute("data-cj-toggle"))
          button.setAttribute("aria-pressed", String(value));
        if (option === "iconPosition") {
          button.classList.remove(
            "cj-button--icon-left",
            "cj-button--icon-top",
            "cj-button--icon-right",
            "cj-button--icon-bottom",
          );
          button.classList.add(`cj-button--icon-${value}`);
        }
        if (option === "textAlign") {
          button.classList.remove(
            "cj-button--text-left",
            "cj-button--text-center",
            "cj-button--text-right",
          );
          button.classList.add(`cj-button--text-${value}`);
        }
      });
      return true;
    }
    if (component === "ButtonBadge" && option === "hidden") {
      const badge = preview.querySelector(".cj-button__badge");
      if (badge) badge.hidden = value;
      return true;
    }
    if (component === "Tree") {
      const tree = preview.querySelector("[data-cj-tree-view]");
      if (!tree) return true;
      if (option === "class") {
        (classes.get(tree) || []).forEach((name) =>
          tree.classList.remove(name),
        );
        const names = value.trim().split(/\s+/).filter(Boolean);
        tree.classList.add(...names);
        classes.set(tree, names);
      } else {
        tree.dispatchEvent(
          new doc.defaultView.CustomEvent("cj-tree-options", {
            detail: { [option]: value },
          }),
        );
      }
      return true;
    }
    if (component === "TreeNode") {
      const tree = preview.querySelector("[data-cj-tree-view]");
      const node = tree?.querySelector("[data-cj-tree-node]");
      if (!tree || !node) return true;
      if (option === "id") {
        const next = value.trim();
        const duplicate = [
          ...preview.querySelectorAll("[data-cj-tree-id]"),
        ].find(
          (candidate) =>
            candidate !== node && candidate.dataset.cjTreeId === next,
        );
        if (!valid(field, !!next && !duplicate)) return true;
        node.dataset.cjTreeId = next;
      } else {
        tree.dispatchEvent(
          new doc.defaultView.CustomEvent("cj-tree-node-options", {
            detail: { [option]: value },
          }),
        );
      }
      return true;
    }
    if (component === "Icon") {
      const svg = preview.querySelector(".cj-icon");
      if (!svg) return true;
      if (option === "size") {
        if (
          !valid(
            field,
            value === "" ||
              (Number.isFinite(Number(value)) && Number(value) > 0),
          )
        )
          return true;
        svg.style.setProperty(
          "--cj-icon-size",
          `${Math.max(1, Number(value) || 16)}px`,
        );
      }
      if (option === "label") {
        if (value) {
          svg.setAttribute("role", "img");
          svg.setAttribute("aria-label", value);
          svg.removeAttribute("aria-hidden");
        } else {
          svg.removeAttribute("role");
          svg.removeAttribute("aria-label");
          svg.setAttribute("aria-hidden", "true");
        }
      }
      if (option === "icon") {
        let definition;
        try {
          definition = JSON.parse(value);
          const shape = definition.icon;
          if (
            !Array.isArray(shape) ||
            shape.length < 5 ||
            !Number.isFinite(shape[0]) ||
            !Number.isFinite(shape[1]) ||
            shape[0] <= 0 ||
            shape[1] <= 0 ||
            !(
              typeof shape[4] === "string" ||
              (Array.isArray(shape[4]) &&
                shape[4].every((path) => typeof path === "string"))
            )
          )
            throw new Error();
        } catch {
          valid(field, false);
          return true;
        }
        valid(field, true);
        const [w, h, , , paths] = definition.icon;
        svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        svg.replaceChildren(
          ...(Array.isArray(paths) ? paths : [paths]).map((d) => {
            const p = doc.createElementNS("http://www.w3.org/2000/svg", "path");
            p.setAttribute("d", d);
            return p;
          }),
        );
      }
      return true;
    }
    if (component === "MenuItem") {
      let item = firstMenuItem();
      if (!item) return true;
      if (option === "href") {
        if (value && !validUrl(value)) {
          valid(field, false);
          return true;
        }
        valid(field, true);
        item = replaceAsLink(item, value);
      }
      if (option === "disabled") {
        if (item.tagName === "A") {
          item.setAttribute("aria-disabled", String(value));
          item.tabIndex = value ? -1 : 0;
        } else item.disabled = value;
      }
      return true;
    }
    if (component === "SegmentedButton") {
      preview.querySelectorAll("[data-cj-segmented]").forEach((group) => {
        if (option === "label") group.setAttribute("aria-label", value);
        if (option === "orientation") {
          group.classList.remove(
            "cj-segmented-button--horizontal",
            "cj-segmented-button--vertical",
          );
          group.classList.add(`cj-segmented-button--${value}`);
          group.setAttribute("aria-orientation", value);
        }
        if (option === "allowToggle")
          group.dataset.cjAllowToggle = value ? "" : "false";
        if (option === "allowMultiple")
          group.toggleAttribute("data-cj-allow-multiple", value);
        if (option === "allowDepress")
          group.toggleAttribute("data-cj-allow-depress", value);
        if (option === "disabled")
          group.toggleAttribute("aria-disabled", value);
        group.dispatchEvent(
          new doc.defaultView.CustomEvent("cj-segmented-options", {
            detail: { [option]: value },
          }),
        );
      });
      return true;
    }
    if (
      (component === "MenuButton" || component === "SplitButton") &&
      [
        "label",
        "arrowPosition",
        "iconPosition",
        "textAlign",
        "toggle",
        "pressed",
      ].includes(option)
    ) {
      const split = component === "SplitButton";
      const owners = split
        ? preview.querySelectorAll(".cj-split-button")
        : preview.querySelectorAll(
            "cj-menu-popup:not(.cj-menu-popup--split):not(.cj-split-button cj-menu-popup)",
          );
      owners.forEach((owner) => {
        const trigger = split
          ? owner.querySelector(":scope > .cj-button")
          : owner.querySelector(":scope > .cj-menu-popup__trigger");
        if (!trigger) return;
        if (option === "label") {
          const content = trigger.querySelector(".cj-button__content");
          if (content) content.textContent = value;
        }
        if (option === "arrowPosition") {
          const target = split ? owner : owner;
          target.classList.remove(
            split
              ? "cj-split-button--arrow-right"
              : "cj-menu-popup--arrow-right",
            split
              ? "cj-split-button--arrow-bottom"
              : "cj-menu-popup--arrow-bottom",
          );
          target.classList.add(
            `${split ? "cj-split-button" : "cj-menu-popup"}--arrow-${value}`,
          );
          if (split) {
            const popup = owner.querySelector(":scope > cj-menu-popup");
            popup?.classList.remove(
              "cj-menu-popup--arrow-right",
              "cj-menu-popup--arrow-bottom",
            );
            popup?.classList.add(`cj-menu-popup--arrow-${value}`);
          }
        }
        if (option === "iconPosition") {
          trigger.classList.remove(
            "cj-button--icon-left",
            "cj-button--icon-top",
            "cj-button--icon-right",
            "cj-button--icon-bottom",
          );
          trigger.classList.add(`cj-button--icon-${value}`);
        }
        if (option === "textAlign") {
          trigger.classList.remove(
            "cj-button--text-left",
            "cj-button--text-center",
            "cj-button--text-right",
          );
          trigger.classList.add(`cj-button--text-${value}`);
        }
        if (option === "toggle") {
          trigger.toggleAttribute("data-cj-toggle", value);
          if (value) trigger.setAttribute("aria-pressed", "false");
          else trigger.removeAttribute("aria-pressed");
        }
        if (option === "pressed" && trigger.hasAttribute("data-cj-toggle"))
          trigger.setAttribute("aria-pressed", String(value));
      });
      return true;
    }
    if (component === "SplitButton" && option === "menuLabel") {
      preview
        .querySelectorAll("[data-menu-trigger]")
        .forEach((button) => button.setAttribute("aria-label", value));
      return true;
    }
    if (component === "Tabs" && option === "addable") {
      const footer = firstTabs()?.querySelector(":scope > .cj-tabs__footer");
      if (footer) footer.hidden = !value;
      return true;
    }
    if (component === "Tabs" && option === "id") {
      updateIdentifier(field, "tabs");
      return true;
    }
    if (component === "Tabs" && option === "reorderable") {
      const list = firstTabs().querySelector("[data-cj-tabs]");
      createTabs(list).destroy();
      list.toggleAttribute("data-cj-reorderable", value);
      if (!value)
        list
          .querySelectorAll(".cj-tabs__item")
          .forEach((item) => item.removeAttribute("draggable"));
      createTabs(list).refresh();
      return true;
    }
    if (component === "Tab" && option === "id") {
      updateIdentifier(field, "tab");
      return true;
    }
    if (component === "TabPanel" && option === "for") {
      const panel = firstPanelElement();
      const target = doc.getElementById(value);
      if (!target) {
        const owner =
          panel && doc.getElementById(panel.getAttribute("aria-labelledby"));
        if (!owner) {
          valid(field, false);
          return true;
        }
        updateIdentifier(field, "tab", owner);
        return true;
      }
      const list = firstTabs()?.querySelector("[data-cj-tabs]");
      if (
        !valid(
          field,
          !!panel &&
            !!list &&
            target.matches('[role="tab"]') &&
            list.contains(target),
        )
      )
        return true;
      const owner = doc.getElementById(panel.getAttribute("aria-labelledby"));
      const otherPanel = panelFor(target);
      if (!valid(field, !!owner && !!otherPanel)) return true;
      if (owner !== target) {
        owner.setAttribute("aria-controls", otherPanel.id);
        otherPanel.setAttribute("aria-labelledby", owner.id);
        target.setAttribute("aria-controls", panel.id);
        panel.setAttribute("aria-labelledby", target.id);
        createTabs(list).refresh();
      }
      return true;
    }
    if (component === "Tab" && option === "reorderable") {
      const tab = firstTab();
      tab.parentElement.toggleAttribute("data-cj-fixed", !value);
      createTabs(tab.closest("[data-cj-tabs]")).refresh();
      return true;
    }
    if (component === "Tab" && option === "icon") {
      setTabIcon(firstTab(), value);
      return true;
    }
    if (component === "TabPanel") {
      const panel = firstPanelElement();
      const tab =
        panel && doc.getElementById(panel.getAttribute("aria-labelledby"));
      if (!panel || !tab) return true;
      if (option === "minLoadingTime") {
        if (
          !valid(
            field,
            value === "" ||
              (Number.isFinite(Number(value)) && Number(value) >= 0),
          )
        )
          return true;
        panel.dataset.cjMinLoadingTime = String(
          Math.max(0, Number(value) || 0),
        );
        return true;
      }
      if (option === "src") {
        if (value) panel.dataset.cjSrc = value;
        else delete panel.dataset.cjSrc;
        delete panel.dataset.cjLoaded;
        if (value && tab.getAttribute("aria-selected") === "true")
          createTabs(tab.closest("[data-cj-tabs]")).select(tab);
        return true;
      }
      if (option === "lazy") {
        let template = panel.querySelector(":scope > template[data-cj-lazy]");
        if (value && !template) {
          const other = [
            ...tab.closest("[data-cj-tabs]").querySelectorAll('[role="tab"]'),
          ].find((item) => item !== tab && !item.disabled);
          if (other && tab.getAttribute("aria-selected") === "true")
            createTabs(tab.closest("[data-cj-tabs]")).select(other);
          template = doc.createElement("template");
          template.dataset.cjLazy = "";
          while (panel.firstChild) template.content.append(panel.firstChild);
          panel.append(template);
        } else if (!value && template)
          template.replaceWith(template.content.cloneNode(true));
        return true;
      }
    }
    return false;
  }
  preview.addEventListener("input", (event) => {
    if (code && event.target.matches(".cj-code-block__editor")) {
      code.state.code = event.target.value;
      setControl("CodeBlock", "code", event.target.value);
    }
  });
  if (form.dataset.kind === "tabs") {
    form.addEventListener("change", (event) => {
      if (event.target.getAttribute("aria-invalid") !== "true")
        queueMicrotask(syncTabControls);
    });
    preview.addEventListener("cj-tab-change", syncTabControls);
    preview.addEventListener("cj-tab-close", () =>
      queueMicrotask(syncTabControls),
    );
  }
  return apply;
}
