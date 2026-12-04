import {
  faCalendarDays,
  faFont,
  faPalette,
} from "@fortawesome/free-solid-svg-icons";

const thumbnailIcons = {
  calendar: faCalendarDays,
  font: faFont,
  palette: faPalette,
};

export function initOptions(createTabs, createExtraOptions) {
  const form = document.querySelector("[data-live-options]");
  if (!form) return;
  const preview = document.getElementById(`${form.dataset.page}-preview`);
  if (!preview) return;
  let panel =
    form.dataset.kind === "panel"
      ? (preview.querySelector(".panel-options-target") ??
        preview.querySelector(".cj-panel"))
      : null;
  const collapsed = form.querySelector(
    '[data-component="Panel"][data-option="collapsed"]',
  );
  const syncCollapsed = () => {
    if (panel?.matches("details") && collapsed) collapsed.checked = !panel.open;
  };
  const bindPanelToggle = () =>
    panel?.addEventListener("toggle", syncCollapsed);
  if (panel && collapsed) bindPanelToggle();
  const originalDisabled = new WeakMap();
  const originalSizes = new WeakMap();
  preview.querySelectorAll(".cj-button").forEach((button) => {
    originalDisabled.set(
      button,
      button.disabled || button.getAttribute("aria-disabled") === "true",
    );
    originalSizes.set(
      button,
      ["small", "medium", "large"].find((size) =>
        button.classList.contains(`cj-button--${size}`),
      ),
    );
  });
  const applyExtra = createExtraOptions?.({
    form,
    preview,
    createTabs,
    transferButton(oldButton, newButton) {
      if (originalDisabled.has(oldButton))
        originalDisabled.set(newButton, originalDisabled.get(oldButton));
      if (originalSizes.has(oldButton))
        originalSizes.set(newButton, originalSizes.get(oldButton));
    },
  });
  preview.addEventListener(
    "click",
    (event) => {
      if (event.target.closest('a[aria-disabled="true"]')) {
        event.preventDefault();
        event.stopPropagation();
      }
    },
    true,
  );
  const syncTabSelection = () => {
    const first = preview.querySelector('[role="tab"]');
    const panel = preview.querySelector('.cj-tabs__panels > [role="tabpanel"]');
    const panelTab =
      panel &&
      preview.ownerDocument.getElementById(
        panel.getAttribute("aria-labelledby"),
      );
    for (const component of ["Tab", "TabPanel"]) {
      const selected = form.querySelector(
        `[data-component="${component}"][data-option="selected"]`,
      );
      const tab = component === "Tab" ? first : panelTab;
      if (selected && tab)
        selected.checked = tab.getAttribute("aria-selected") === "true";
    }
  };
  preview.addEventListener("cj-tab-change", syncTabSelection);
  preview.addEventListener("input", (event) => {
    const input = event.target;
    if (input.matches("[data-color-field-input]")) {
      const fieldControl = form.querySelector(
        '[data-component="ColorField"][data-option="value"]',
      );
      const pickerControl = form.querySelector(
        '[data-component="ColorPicker"][data-option="value"]',
      );
      const selectorControl = form.querySelector(
        '[data-component="ColorSelector"][data-option="value"]',
      );
      if (fieldControl) fieldControl.value = input.value;
      if (pickerControl)
        pickerControl.value = input.value.slice(0, 7).toUpperCase();
      if (selectorControl) selectorControl.value = input.value.toUpperCase();
      return;
    }
    if (input.matches("[data-color-input]")) {
      const control = form.querySelector(
        '[data-component="ColorPicker"][data-option="value"]',
      );
      if (control) control.value = input.value;
      return;
    }
    const first = preview.querySelector(
      ".cj-checkbox input, .cj-radio input, .cj-field__input, [data-color-field-input], [data-color-input]",
    );
    // Selecting another radio also unchecks the first one without firing its input event.
    if (
      !first ||
      (input !== first && !(first.type === "radio" && input.type === "radio"))
    )
      return;
    const isChoice = first.type === "checkbox" || first.type === "radio";
    const control = form.querySelector(
      `[data-option="${isChoice ? "checked" : "value"}"]`,
    );
    if (!control) return;
    if (isChoice) control.checked = first.checked;
    else control.value = first.value;
  });
  function update(event) {
    const field = event.target;
    const option = field.dataset.option;
    if (!option) return;
    if (applyExtra?.(field, event.type)) return;
    const checked = field.checked;
    if (field.dataset.component === "PanelTool") {
      const tool = preview.querySelector(".cj-panel-tool");
      if (!tool) return;
      if (option === "type") {
        tool.classList.remove(
          "cj-panel-tool--pin",
          "cj-panel-tool--refresh",
          "cj-panel-tool--search",
          "cj-panel-tool--save",
        );
        tool.classList.add(`cj-panel-tool--${field.value}`);
      }
      if (option === "label") {
        tool.setAttribute("aria-label", field.value);
        tool.title = field.value;
      }
      if (option === "disabled") tool.disabled = checked;
    } else if (panel) {
      if (option === "collapsible") {
        const tag = checked ? "details" : "section";
        if (panel.localName !== tag) {
          const replacement = panel.ownerDocument.createElement(tag);
          for (const attribute of panel.attributes)
            replacement.setAttribute(attribute.name, attribute.value);
          replacement.replaceChildren(...panel.childNodes);
          const header = replacement.querySelector(
            ":scope > .cj-panel__header",
          );
          if (header) {
            const nextHeader = panel.ownerDocument.createElement(
              checked ? "summary" : "header",
            );
            for (const attribute of header.attributes)
              nextHeader.setAttribute(attribute.name, attribute.value);
            nextHeader.replaceChildren(...header.childNodes);
            header.replaceWith(nextHeader);
          }
          replacement.classList.toggle("cj-panel--collapsible", checked);
          if (checked) replacement.open = !collapsed?.checked;
          panel.replaceWith(replacement);
          panel = replacement;
          bindPanelToggle();
        }
      }
      if (option === "collapsed") {
        if (panel.matches("details")) panel.open = !checked;
        else {
          panel.classList.toggle("cj-panel--body-collapsed", checked);
          const body = panel.querySelector(".cj-panel__body");
          if (body) body.hidden = checked;
        }
      }
      if (option === "padded")
        panel
          .querySelector(".cj-panel__body")
          .classList.toggle("cj-panel__body--padded", checked);
      if (option === "title") {
        const title = panel.querySelector(".cj-panel__title");
        title.textContent =
          field.value || (panel.matches("details") ? "Panel" : "");
        title.closest(".cj-panel__header").hidden = !title.textContent;
      }
      if (option === "framed")
        panel.classList.toggle("cj-panel--framed", checked);
      if (option === "headerPosition") {
        panel.classList.remove(
          "cj-panel--header-top",
          "cj-panel--header-right",
          "cj-panel--header-bottom",
          "cj-panel--header-left",
        );
        panel.classList.add(`cj-panel--header-${field.value}`);
      }
    } else if (form.dataset.page === "forms-fieldsets") {
      const updateClass = (element) => {
        const previous = element.dataset.cjLiveOptionClass || "";
        previous
          .split(/\s+/)
          .filter(Boolean)
          .forEach((name) => element.classList.remove(name));
        field.value
          .split(/\s+/)
          .filter(Boolean)
          .forEach((name) => element.classList.add(name));
        element.dataset.cjLiveOptionClass = field.value;
      };
      if (field.dataset.component === "Form" && option === "labelWidth") {
        const value = field.value.trim();
        preview
          .querySelector(".fieldset-reference-form")
          ?.style.setProperty(
            "--cj-form-label-width",
            /^\d+(?:\.\d+)?$/.test(value) ? `${value}px` : value,
          );
      }
      if (field.dataset.component === "Form" && option === "class")
        updateClass(preview.querySelector(".fieldset-reference-form"));
      if (field.dataset.component === "Fieldset") {
        const fieldset = preview.querySelector(".fieldset-options-target");
        if (option === "class") {
          updateClass(fieldset);
          return;
        }
        fieldset?.dispatchEvent(
          new preview.ownerDocument.defaultView.CustomEvent(
            "cj-fieldset-options",
            {
              detail: {
                [option]: field.type === "checkbox" ? checked : field.value,
              },
            },
          ),
        );
      }
    } else if (form.dataset.page === "field-groups") {
      const component = field.dataset.component;
      const target =
        component === "FieldContainer"
          ? preview.querySelector(".field-container-options-target")
          : component === "CheckboxGroup"
            ? preview.querySelector(".checkbox-group-options-target")
            : preview.querySelector(".radio-group-options-target");
      if (!target) return;
      if (option === "class") {
        const previous = target.dataset.cjLiveOptionClass || "";
        previous
          .split(/\s+/)
          .filter(Boolean)
          .forEach((name) => target.classList.remove(name));
        field.value
          .split(/\s+/)
          .filter(Boolean)
          .forEach((name) => target.classList.add(name));
        target.dataset.cjLiveOptionClass = field.value;
        return;
      }
      const value =
        field.type === "checkbox"
          ? checked
          : field.type === "number"
            ? Number(field.value)
            : field.value;
      target.dispatchEvent(
        new preview.ownerDocument.defaultView.CustomEvent(
          component === "FieldContainer"
            ? "cj-field-container-options"
            : "cj-choice-group-options",
          { detail: { [option]: value } },
        ),
      );
    } else if (form.dataset.page === "combo-box") {
      const fieldRoot = preview.querySelector(".combo-box-options-target");
      const combo = fieldRoot?.querySelector("[data-cj-combo-box]");
      if (!combo) return;
      if (field.dataset.component === "ComboBox") {
        if (option === "class") {
          const previous = fieldRoot.dataset.cjLiveOptionClass || "";
          previous
            .split(/\s+/)
            .filter(Boolean)
            .forEach((name) => fieldRoot.classList.remove(name));
          field.value
            .split(/\s+/)
            .filter(Boolean)
            .forEach((name) => fieldRoot.classList.add(name));
          fieldRoot.dataset.cjLiveOptionClass = field.value;
          return;
        }
        const value =
          field.type === "checkbox"
            ? checked
            : field.type === "number"
              ? Number(field.value)
              : field.value;
        combo.dispatchEvent(
          new preview.ownerDocument.defaultView.CustomEvent(
            "cj-combo-box-options",
            { detail: { [option]: value } },
          ),
        );
        return;
      }
      const select = combo.querySelector("select");
      const comboOption = select?.options[0];
      if (!comboOption) return;
      if (option === "value") comboOption.value = field.value;
      if (option === "meta") comboOption.dataset.cjComboMeta = field.value;
      if (option === "description")
        comboOption.dataset.cjComboDescription = field.value;
      if (option === "disabled") comboOption.disabled = checked;
      if (option === "selected") {
        comboOption.selected = checked;
        select.dispatchEvent(
          new preview.ownerDocument.defaultView.Event("change", {
            bubbles: true,
          }),
        );
      }
    } else if (form.dataset.page === "tag-field") {
      const fieldRoot = preview.querySelector(".tag-field-options-target");
      const tagField = fieldRoot?.querySelector("[data-cj-tag-field]");
      if (!tagField) return;
      if (field.dataset.component === "TagField") {
        if (option === "class") {
          const previous = fieldRoot.dataset.cjLiveOptionClass || "";
          previous
            .split(/\s+/)
            .filter(Boolean)
            .forEach((name) => fieldRoot.classList.remove(name));
          field.value
            .split(/\s+/)
            .filter(Boolean)
            .forEach((name) => fieldRoot.classList.add(name));
          fieldRoot.dataset.cjLiveOptionClass = field.value;
          return;
        }
        const value =
          field.type === "checkbox"
            ? checked
            : field.type === "number"
              ? option === "maxTags" && field.value === ""
                ? ""
                : Number(field.value)
              : field.value;
        tagField.dispatchEvent(
          new preview.ownerDocument.defaultView.CustomEvent(
            "cj-tag-field-options",
            { detail: { [option]: value } },
          ),
        );
        return;
      }
      const select = tagField.querySelector("select");
      const tagOption = select?.options[0];
      if (!tagOption) return;
      if (option === "value") tagOption.value = field.value;
      if (option === "description")
        tagOption.dataset.cjTagDescription = field.value;
      if (option === "disabled") tagOption.disabled = checked;
      if (option === "selected") {
        tagOption.selected = checked;
        select.dispatchEvent(
          new preview.ownerDocument.defaultView.Event("change", {
            bubbles: true,
          }),
        );
      }
    } else if (form.dataset.page === "accordion-layout") {
      const accordion = preview.querySelector("[data-cj-accordion]");
      const item = accordion?.querySelector("[data-cj-accordion-item]");
      if (!accordion || !item) return;
      const value = field.type === "checkbox" ? checked : field.value;
      if (field.dataset.component === "Accordion") {
        if (option === "label") accordion.setAttribute("aria-label", value);
        else if (option === "class") {
          const previous = accordion.dataset.cjLiveOptionClass || "";
          previous
            .split(/\s+/)
            .filter(Boolean)
            .forEach((name) => accordion.classList.remove(name));
          value
            .split(/\s+/)
            .filter(Boolean)
            .forEach((name) => accordion.classList.add(name));
          accordion.dataset.cjLiveOptionClass = value;
        } else
          accordion.dispatchEvent(
            new preview.ownerDocument.defaultView.CustomEvent(
              "cj-accordion-options",
              { detail: { [option]: value } },
            ),
          );
      } else {
        item.dispatchEvent(
          new preview.ownerDocument.defaultView.CustomEvent(
            "cj-accordion-item-options",
            { bubbles: true, detail: { [option]: value } },
          ),
        );
      }
    } else if (
      form.dataset.kind === "layout" &&
      form.dataset.page !== "card-tabs-layout"
    ) {
      const component = field.dataset.component;
      const value = field.type === "checkbox" ? checked : field.value;
      const px = (input) =>
        /^-?\d+(?:\.\d+)?$/.test(String(input)) ? `${input}px` : String(input);
      const replaceVariant = (element, prefix, next) => {
        [...element.classList]
          .filter((name) => name.startsWith(prefix))
          .forEach((name) => element.classList.remove(name));
        element.classList.add(`${prefix}${next}`);
      };
      if (form.dataset.page === "absolute-layout") {
        const layout = preview.querySelector(".layout-options-target");
        const item = preview.querySelector(".absolute-item-options-target");
        if (component === "AbsoluteLayout" && layout) {
          if (option === "label")
            layout.setAttribute("aria-label", field.value);
          if (option === "minHeight")
            layout.style.setProperty(
              "--cj-absolute-min-height",
              px(field.value),
            );
        }
        if (component === "AbsoluteItem" && item) {
          const properties = {
            x: "--cj-absolute-x",
            y: "--cj-absolute-y",
            width: "--cj-absolute-width",
            height: "--cj-absolute-height",
          };
          item.style.setProperty(properties[option], px(field.value));
        }
      }
      if (form.dataset.page === "card-layout") {
        const layout = preview.querySelector("[data-cj-card-layout]");
        const card = layout?.querySelector("[data-cj-card]");
        const stack = preview.querySelector(".stack-options-target");
        if (component === "CardLayout" && layout) {
          if (option === "label")
            layout.setAttribute("aria-label", field.value);
          else if (option === "previousLabel")
            layout.querySelector(
              "[data-cj-card-previous] .cj-button__content",
            ).textContent = field.value;
          else if (option === "nextLabel")
            layout.querySelector(
              "[data-cj-card-next] .cj-button__content",
            ).textContent = field.value;
          else
            layout.dispatchEvent(
              new preview.ownerDocument.defaultView.CustomEvent(
                "cj-card-layout-options",
                { detail: { [option]: value } },
              ),
            );
        }
        if (component === "Card" && card) {
          if (option === "id") {
            const wasActive = !card.hidden;
            card.id = field.value;
            if (wasActive) layout.dataset.cjActiveCard = field.value;
          }
          if (option === "title") card.setAttribute("aria-label", field.value);
          if (option === "active") {
            const cards = [...layout.querySelectorAll("[data-cj-card]")];
            const nextCard = checked
              ? card
              : cards.find((candidate) => candidate !== card);
            if (!nextCard) return;
            layout.dispatchEvent(
              new preview.ownerDocument.defaultView.CustomEvent(
                "cj-card-layout-options",
                { detail: { activeId: nextCard.id } },
              ),
            );
          }
        }
        if (component === "Stack" && stack) {
          if (option === "label") stack.setAttribute("aria-label", field.value);
          if (option === "align")
            replaceVariant(stack, "cj-stack--align-", field.value);
          if (option === "justify")
            replaceVariant(stack, "cj-stack--justify-", field.value);
        }
      }
      if (["center-layout", "fit-layout"].includes(form.dataset.page)) {
        const target = preview.querySelector(
          component === "CenterLayout"
            ? ".center-options-target"
            : ".fit-options-target",
        );
        if (!target) return;
        if (option === "label") target.setAttribute("aria-label", field.value);
        if (option === "inline")
          target.style.setProperty("--cj-center-inline", field.value);
        if (option === "block")
          target.style.setProperty("--cj-center-block", field.value);
        if (option === "padding")
          target.style.setProperty("--cj-layout-padding", px(field.value));
      }
      if (["hbox-layout", "vbox-layout"].includes(form.dataset.page)) {
        const target = preview.querySelector(
          component === "HBox"
            ? ".hbox-options-target"
            : ".vbox-options-target",
        );
        if (!target) return;
        if (option === "label") target.setAttribute("aria-label", field.value);
        if (option === "align")
          replaceVariant(target, "cj-box-layout--align-", field.value);
        if (option === "pack")
          replaceVariant(target, "cj-box-layout--pack-", field.value);
        if (option === "gap")
          target.style.setProperty("--cj-box-gap", px(field.value));
        if (option === "wrap")
          target.classList.toggle("cj-box-layout--wrap", checked);
      }
      if (form.dataset.page === "column-layout") {
        const layout = preview.querySelector(".layout-options-target");
        const column = preview.querySelector(".column-options-target");
        if (component === "ColumnLayout" && layout) {
          if (option === "label")
            layout.setAttribute("aria-label", field.value);
          if (option === "columns") {
            layout.style.setProperty("--cj-column-count", field.value);
            if (Number(field.value) === 3)
              layout.style.removeProperty("grid-template-columns");
            else
              layout.style.gridTemplateColumns = `repeat(${Math.max(
                1,
                Number(field.value) || 1,
              )}, minmax(0, 1fr))`;
            layout.classList.toggle(
              "cj-column-layout--fixed",
              Number(field.value) > 0,
            );
          }
          if (option === "minColumnWidth")
            layout.style.setProperty("--cj-column-min", px(field.value));
          if (option === "gap")
            layout.style.setProperty("--cj-column-gap", px(field.value));
        }
        if (component === "Column" && column && option === "span")
          column.style.setProperty("--cj-column-span", field.value);
      }
      if (form.dataset.page === "border-layout") {
        const layout = preview.querySelector(".layout-options-target");
        let region = preview.querySelector(".border-region-options-target");
        if (component === "BorderLayout" && layout) {
          if (option === "label")
            layout.setAttribute("aria-label", field.value);
          const properties = {
            westSize: "--cj-border-west-size",
            eastSize: "--cj-border-east-size",
            northSize: "--cj-border-north-size",
            southSize: "--cj-border-south-size",
            collapsedSize: "--cj-border-collapsed",
            gap: "--cj-border-gap",
          };
          if (properties[option])
            layout.style.setProperty(properties[option], px(field.value));
        }
        if (component === "BorderRegion" && region) {
          if (
            option === "collapsible" &&
            region.localName !== (checked ? "details" : "section")
          ) {
            const replacement = region.ownerDocument.createElement(
              checked ? "details" : "section",
            );
            for (const attribute of region.attributes)
              replacement.setAttribute(attribute.name, attribute.value);
            replacement.replaceChildren(...region.childNodes);
            const header = replacement.querySelector(
              ":scope > .cj-panel__header",
            );
            if (header) {
              const nextHeader = region.ownerDocument.createElement(
                checked ? "summary" : "header",
              );
              for (const attribute of header.attributes)
                nextHeader.setAttribute(attribute.name, attribute.value);
              nextHeader.replaceChildren(...header.childNodes);
              header.replaceWith(nextHeader);
            }
            replacement.classList.toggle("cj-panel--collapsible", checked);
            if (checked) replacement.open = true;
            region.replaceWith(replacement);
            region = replacement;
          }
          if (option === "position") {
            replaceVariant(region, "cj-border-layout__region--", field.value);
            region.dataset.cjBorderRegion = field.value;
          }
          if (option === "title")
            region.querySelector(".cj-panel__title").textContent = field.value;
          if (option === "collapsed" && region.matches("details"))
            region.open = !checked;
          if (option === "bodyPadding")
            region.style.setProperty(
              "--cj-border-region-padding",
              px(field.value),
            );
        }
      }
      if (form.dataset.page === "table-layout") {
        const layout = preview.querySelector(".layout-options-target");
        const cell = preview.querySelector(".table-cell-options-target");
        if (component === "TableLayout" && layout) {
          if (option === "label")
            layout.setAttribute("aria-label", field.value);
          if (option === "columns") {
            layout.style.setProperty("--cj-table-columns", field.value);
            if (Number(field.value) === 3)
              layout.style.removeProperty("grid-template-columns");
            else
              layout.style.gridTemplateColumns = `repeat(${Math.max(
                1,
                Number(field.value) || 1,
              )}, minmax(0, 1fr))`;
          }
          if (option === "gap")
            layout.style.setProperty("--cj-table-gap", px(field.value));
        }
        if (component === "TableCell" && cell)
          cell.style.setProperty(
            option === "columnSpan"
              ? "--cj-table-column-span"
              : "--cj-table-row-span",
            field.value,
          );
      }
      if (form.dataset.page === "resizable-layout") {
        const layout = preview.querySelector(".layout-options-target");
        const region = preview.querySelector(
          ".resizable-region-options-target",
        );
        const splitter = preview.querySelector(
          ".resize-splitter-options-target",
        );
        if (component === "ResizableLayout" && layout) {
          if (option === "label")
            layout.setAttribute("aria-label", field.value);
          if (option === "direction")
            replaceVariant(layout, "cj-resizable-layout--", field.value);
        }
        if (component === "ResizableRegion" && region) {
          if (option === "basis") {
            region.style.setProperty("--cj-region-basis", px(field.value));
            region.classList.add("cj-resizable-region--fixed");
          }
          if (option === "minSize") region.dataset.cjMinSize = field.value;
          if (option === "maxSize") region.dataset.cjMaxSize = field.value;
        }
        if (component === "ResizeSplitter" && splitter)
          splitter.dispatchEvent(
            new preview.ownerDocument.defaultView.CustomEvent(
              "cj-resize-splitter-options",
              { detail: { [option]: value } },
            ),
          );
      }
    } else if (form.dataset.kind === "thumbnail") {
      const view = preview.querySelector(".cj-thumbnail-view");
      const item = view?.querySelector(".cj-thumbnail-item");
      if (field.dataset.component === "ThumbnailView" && option === "label")
        view?.setAttribute("aria-label", field.value);
      if (field.dataset.component === "ThumbnailItem" && item) {
        if (option === "href") item.setAttribute("href", field.value);
        if (option === "label")
          item.querySelector(".cj-thumbnail-item__label").textContent =
            field.value;
        if (option === "current") {
          if (checked) item.setAttribute("aria-current", "page");
          else item.removeAttribute("aria-current");
        }
        if (option === "icon") {
          const definition = thumbnailIcons[field.value];
          const svg = item.querySelector(".cj-icon");
          if (definition && svg) {
            const [width, height, , , paths] = definition.icon;
            svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
            svg.replaceChildren(
              ...(Array.isArray(paths) ? paths : [paths]).map((path) => {
                const element = svg.ownerDocument.createElementNS(
                  "http://www.w3.org/2000/svg",
                  "path",
                );
                element.setAttribute("d", path);
                return element;
              }),
            );
          }
        }
      }
    } else if (form.dataset.kind === "button") {
      if (option === "label") {
        if (form.dataset.page === "menu-buttons") {
          preview.querySelectorAll("[data-menu-trigger]").forEach((button) => {
            const arrow = button.querySelector(".cj-menu-popup__arrow");
            button.replaceChildren(document.createTextNode(field.value), arrow);
          });
        } else if (form.dataset.page === "split-buttons") {
          preview
            .querySelectorAll(".cj-split-button > .cj-button")
            .forEach((button) => {
              button.textContent = field.value;
            });
        }
      }
      preview.querySelectorAll(".cj-button").forEach((button) => {
        if (option === "size") {
          const size = field.value || originalSizes.get(button);
          button.classList.remove(
            "cj-button--small",
            "cj-button--medium",
            "cj-button--large",
          );
          if (size) button.classList.add(`cj-button--${size}`);
        }
        if (option === "disabled") {
          const disabled = checked || originalDisabled.get(button);
          if (button.tagName === "BUTTON") button.disabled = disabled;
          else if (disabled) button.setAttribute("aria-disabled", "true");
          else button.removeAttribute("aria-disabled");
          if (disabled && button.matches("[data-menu-trigger]")) {
            button.setAttribute("aria-expanded", "false");
            button.parentElement.querySelector("[data-menu-content]").hidden =
              true;
          }
        }
      });
    } else if (field.dataset.component === "ColorPicker") {
      const popupId = preview
        .querySelector("[data-color-field-trigger]")
        ?.getAttribute("aria-controls");
      const picker =
        preview.querySelector("[data-color-picker]") ||
        (popupId &&
          preview.ownerDocument
            .getElementById(popupId)
            ?.querySelector("[data-color-field-picker]"));
      const valid =
        option === "value"
          ? !field.value || /^#?[\da-f]{6}$/i.test(field.value)
          : option !== "columns" || Number(field.value) > 0;
      field.setAttribute("aria-invalid", String(!valid));
      if (!valid) return;
      picker?.dispatchEvent(
        new preview.ownerDocument.defaultView.CustomEvent("cj-color-options", {
          detail: {
            [option]:
              field.type === "checkbox"
                ? checked
                : option === "columns"
                  ? Number(field.value)
                  : field.value,
          },
        }),
      );
      if (option === "value")
        preview
          .querySelector("[data-color-field]")
          ?.dispatchEvent(
            new preview.ownerDocument.defaultView.CustomEvent(
              "cj-color-field-options",
              { detail: { value: field.value } },
            ),
          );
    } else if (field.dataset.component === "ColorField") {
      const root = preview.querySelector("[data-color-field]");
      const valid =
        option !== "value" || /^#[\da-f]{6}(?:[\da-f]{2})?$/i.test(field.value);
      field.setAttribute("aria-invalid", String(!valid));
      if (!valid) return;
      root?.dispatchEvent(
        new preview.ownerDocument.defaultView.CustomEvent(
          "cj-color-field-options",
          {
            detail: {
              [option]: field.type === "checkbox" ? checked : field.value,
            },
          },
        ),
      );
    } else if (field.dataset.component === "ColorSelector") {
      const popupId = preview
        .querySelector("[data-color-field-trigger]")
        ?.getAttribute("aria-controls");
      const selector = popupId
        ? preview.ownerDocument
            .getElementById(popupId)
            ?.querySelector("[data-color-field-selector]")
        : null;
      const valid =
        option !== "value" || /^#[\da-f]{6}(?:[\da-f]{2})?$/i.test(field.value);
      field.setAttribute("aria-invalid", String(!valid));
      if (!valid) return;
      selector?.dispatchEvent(
        new preview.ownerDocument.defaultView.CustomEvent(
          "cj-color-selector-options",
          {
            detail: {
              [option]: field.type === "checkbox" ? checked : field.value,
            },
          },
        ),
      );
    } else if (
      ["tabs", "layout"].includes(form.dataset.kind) &&
      (form.dataset.kind === "tabs" ||
        form.dataset.page === "card-tabs-layout") &&
      ["Tab", "TabPanel"].includes(field.dataset.component)
    ) {
      const list = preview.querySelector("[data-cj-tabs]");
      const panel = preview.querySelector(
        '.cj-tabs__panels > [role="tabpanel"]',
      );
      const tab =
        field.dataset.component === "TabPanel" && panel
          ? preview.ownerDocument.getElementById(
              panel.getAttribute("aria-labelledby"),
            )
          : list?.querySelector('[role="tab"]');
      if (!tab) return;
      const item = tab.closest(".cj-tabs__item");
      const controller = createTabs(list);
      if (option === "selected") {
        const other = [...list.querySelectorAll('[role="tab"]')].find(
          (element) => element !== tab && !element.disabled,
        );
        controller.select(checked ? tab : (other ?? tab));
      }
      if (option === "disabled") {
        tab.disabled = checked;
        const close = item?.querySelector("[data-cj-close]");
        if (close) close.disabled = checked;
        controller.refresh();
      }
      if (option === "closable" && item) {
        let close = item.querySelector("[data-cj-close]");
        if (checked && !close) {
          close = document.createElement("button");
          close.type = "button";
          close.className = "cj-tabs__close";
          close.dataset.cjClose = tab.id;
          close.setAttribute(
            "aria-label",
            tab.dataset.liveCloseLabel || "Close tab",
          );
          close.disabled = tab.disabled;
          item.append(close);
        } else if (!checked) close?.remove();
      }
      if (option === "closeLabel") {
        tab.dataset.liveCloseLabel = field.value;
        item
          ?.querySelector("[data-cj-close]")
          ?.setAttribute("aria-label", field.value);
      }
      if (option === "label") {
        if (field.value) tab.setAttribute("aria-label", field.value);
        else tab.removeAttribute("aria-label");
      }
      syncTabSelection();
    } else if (
      form.dataset.kind === "tabs" ||
      form.dataset.page === "card-tabs-layout"
    ) {
      preview.querySelectorAll(".cj-tabs").forEach((tabs) => {
        if (option === "label")
          tabs
            .querySelector('[role="tablist"]')
            .setAttribute("aria-label", field.value);
        if (option === "position") {
          tabs.classList.remove(
            "cj-tabs--top",
            "cj-tabs--right",
            "cj-tabs--bottom",
            "cj-tabs--left",
          );
          tabs.classList.add(`cj-tabs--${field.value}`);
          tabs
            .querySelector('[role="tablist"]')
            .setAttribute(
              "aria-orientation",
              ["left", "right"].includes(field.value)
                ? "vertical"
                : "horizontal",
            );
        }
        if (option === "variant") {
          tabs.classList.remove("cj-tabs--plain", "cj-tabs--framed");
          if (field.value) tabs.classList.add(`cj-tabs--${field.value}`);
        }
      });
    } else if (form.dataset.page === "date-month-picker") {
      const root = preview.querySelector(
        field.dataset.component === "DatePicker"
          ? ".date-picker-target [data-date-picker]"
          : ".month-picker-target [data-month-picker]",
      );
      if (!root) return;
      root.dispatchEvent(
        new CustomEvent("cj-picker-options", {
          detail: {
            [option]: field.type === "checkbox" ? checked : field.value,
          },
        }),
      );
    } else if (
      form.dataset.page === "number-field" ||
      form.dataset.page === "field-types"
    ) {
      const targets = {
        TextField: ".field-types-text-target",
        FileField: ".field-types-file-target",
        DisplayField: ".field-types-display-target",
        NumberField:
          form.dataset.page === "number-field"
            ? ".number-options-target"
            : ".field-types-number-target",
        DateField: ".field-types-date-target",
        TimeField: ".field-types-time-target",
      };
      const root = preview.querySelector(targets[field.dataset.component]);
      if (!root) return;
      const input = root.querySelector("input, textarea, select");
      if (
        [
          "today",
          "showToday",
          "locale",
          "increment",
          "pickerMaxHeight",
        ].includes(option)
      )
        root.dispatchEvent(
          new CustomEvent("cj-temporal-options", {
            detail: {
              [option]: field.type === "checkbox" ? checked : field.value,
            },
          }),
        );
      if (option === "label") {
        const label = root.querySelector(".cj-field__label");
        if (label) label.textContent = field.value;
      }
      if (option === "buttonLabel") {
        const label = root.querySelector(
          ".cj-file-field__button .cj-button__content",
        );
        if (label) label.textContent = field.value;
      }
      if (option === "emptyText") {
        const name = root.querySelector("[data-file-name]");
        if (name && !input?.files?.length) name.textContent = field.value;
      }
      if (option === "hideSpinner")
        root
          .querySelector(".cj-number-field__spinner")
          ?.toggleAttribute("hidden", checked);
      if (field.dataset.component === "DisplayField" && option === "value") {
        root.querySelector(".cj-display-field__value").textContent =
          field.value;
      } else if (input) {
        if (["disabled", "required", "multiple", "readonly"].includes(option))
          input[option] = checked;
        if (
          ["name", "value", "min", "max", "step", "accept", "type"].includes(
            option,
          )
        )
          input[option] = field.value;
        if (option === "value")
          input.dispatchEvent(
            new preview.ownerDocument.defaultView.Event("input", {
              bubbles: true,
            }),
          );
        if (option === "disabled") {
          root.querySelectorAll("button").forEach((button) => {
            button.disabled = checked;
          });
          root
            .querySelector(".cj-file-field__button")
            ?.classList.toggle("cj-button--disabled", checked);
          root
            .querySelector(".cj-file-field__button")
            ?.setAttribute("aria-disabled", String(checked));
        }
        if (option === "readonly") {
          root.querySelectorAll("button").forEach((button) => {
            button.disabled = checked;
          });
          input.dispatchEvent(
            new preview.ownerDocument.defaultView.Event("change", {
              bubbles: true,
            }),
          );
        }
      }
    } else if (["checkbox", "radio"].includes(form.dataset.page)) {
      const checkbox = preview.querySelector(`.cj-${form.dataset.page} input`);
      if (option === "checked") checkbox.checked = checked;
      if (option === "disabled") checkbox.disabled = checked;
      if (option === "required") checkbox.required = checked;
      if (option === "name" || option === "value")
        checkbox[option] = field.value;
    } else if (
      form.dataset.page === "text-field" ||
      form.dataset.page === "text-area-field" ||
      form.dataset.page === "select-field"
    ) {
      const input = preview.querySelector(".cj-field__input");
      if (option === "disabled") input.disabled = checked;
      if (option === "placeholder") input.placeholder = field.value;
      if (option === "required") input.required = checked;
      if (option === "name") input.name = field.value;
      if (option === "value") {
        const validColor =
          input.type !== "color" || /^#[\da-f]{6}$/i.test(field.value);
        const validChoice =
          input.tagName !== "SELECT" ||
          [...input.options].some((option) => option.value === field.value);
        const valid = validColor && validChoice;
        field.setAttribute("aria-invalid", String(!valid));
        if (valid) {
          input.value = field.value;
          if (input.tagName === "SELECT")
            input.dispatchEvent(
              new preview.ownerDocument.defaultView.Event("change", {
                bubbles: true,
              }),
            );
        }
      }
      if (option === "label") {
        const label = preview.querySelector(
          ".cj-field__label, .cj-color-field__label",
        );
        if (label) label.textContent = field.value;
        preview
          .querySelector(".cj-select__trigger")
          ?.setAttribute("aria-label", field.value);
      }
    }
  }
  form.addEventListener("input", update);
  form.addEventListener("change", update);
}
