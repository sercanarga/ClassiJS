import buttonSource from "@classijs/styles/_button.scss?raw";
import tabSource from "@classijs/styles/_tabs.scss?raw";
import formSource from "@classijs/styles/_forms.scss?raw";
import codeSource from "@classijs/styles/_code.scss?raw";
import panelSource from "@classijs/styles/_panel.scss?raw";
import pickerSource from "@classijs/styles/_picker.scss?raw";
import thumbnailSource from "@classijs/styles/_thumbnail.scss?raw";
import treeSource from "@classijs/styles/_tree.scss?raw";
import toolbarSource from "@classijs/styles/_toolbar.scss?raw";
import overlaySource from "@classijs/styles/_overlay.scss?raw";
import accordionSource from "@classijs/styles/_accordion.scss?raw";
import layoutSource from "@classijs/styles/_layouts.scss?raw";

const styles = {
  button: {
    title: "Button styles",
    filename: "_button.scss",
    source: buttonSource,
    tokens: [
      ["Background", "--cj-button-background", "#e7e7e7"],
      ["Text", "--cj-button-color", "#333333"],
      ["Border", "--cj-button-border-color", "#d1d1d1"],
      ["Hover background", "--cj-button-hover-background", "#c6dcf6"],
      ["Hover border", "--cj-button-hover-border-color", "#b0ccf2"],
      ["Pressed background", "--cj-button-active-background", "#b6cbe4"],
    ],
  },
  tabs: {
    title: "Tab styles",
    filename: "_tabs.scss",
    source: tabSource,
    tokens: [
      ["Background", "--cj-tab-background", "#deecfd"],
      ["Text", "--cj-tab-color", "#416da3"],
      ["Border", "--cj-tab-border-color", "#8db3e3"],
      ["Hover background", "--cj-tab-hover-background", "#e8f2ff"],
      ["Selected background", "--cj-tab-selected-background", "#deecfd"],
      ["Selected text", "--cj-tab-selected-color", "#15498b"],
    ],
  },
  checkbox: {
    title: "Checkbox styles",
    filename: "_forms.scss",
    source: formSource,
    tokens: [
      ["Background", "--cj-checkbox-background", "#f2f3f4"],
      ["Border", "--cj-checkbox-border-color", "#85898e"],
      ["Hover background", "--cj-checkbox-hover-background", "#eef5fb"],
      ["Focus background", "--cj-checkbox-focus-background", "#eef5fb"],
      ["Selected background", "--cj-checkbox-selected-background", "#eef0f2"],
    ],
  },
  radio: {
    title: "Radio styles",
    filename: "_forms.scss",
    source: formSource,
    tokens: [
      ["Background", "--cj-radio-background", "#f2f3f4"],
      ["Border", "--cj-radio-border-color", "#85898e"],
      ["Hover background", "--cj-radio-hover-background", "#eef5fb"],
      ["Focus background", "--cj-radio-focus-background", "#eef5fb"],
      ["Selected background", "--cj-radio-selected-background", "#eef0f2"],
      ["Selected mark", "--cj-radio-selected-color", "#24567f"],
    ],
  },
  field: {
    title: "Field styles",
    filename: "_forms.scss",
    source: formSource,
    tokens: [
      ["Background", "--cj-field-background", "#ffffff"],
      ["Text", "--cj-field-color", "#000000"],
      ["Border", "--cj-field-border-color", "#b5b8c8"],
      ["Focus border", "--cj-field-focus-border-color", "#7eadd9"],
    ],
  },
  code: {
    title: "Code block styles",
    filename: "_code.scss",
    source: codeSource,
    tokens: [
      ["Background", "--cj-code-background", "#ffffff"],
      ["Border", "--cj-code-border-color", "#b5b8c8"],
    ],
  },
  panel: {
    title: "Panel styles",
    filename: "_panel.scss",
    source: panelSource,
    tokens: [
      ["Header background", "--cj-panel-header-background", "#cbddf3"],
      ["Title", "--cj-panel-title-color", "#04408c"],
      ["Border", "--cj-panel-border", "#99bce8"],
      ["Content background", "--cj-panel-background", "#ffffff"],
      ["Content text", "--cj-panel-color", "#000000"],
      ["Framed background", "--cj-panel-framed-background", "#dfe9f6"],
    ],
  },
  picker: {
    title: "Picker styles",
    filename: "_picker.scss",
    source: pickerSource,
    tokens: [
      ["Background", "--cj-picker-background", "#ffffff"],
      ["Border", "--cj-picker-border-color", "#1b376c"],
      ["Header", "--cj-picker-header-background", "#23427c"],
      ["Footer", "--cj-picker-footer-background", "#dfecfb"],
      ["Hover", "--cj-picker-hover-background", "#ddecfe"],
      ["Selected", "--cj-picker-selected-background", "#dae5f3"],
      ["Selected border", "--cj-picker-selected-border-color", "#8db2e3"],
      ["Today border", "--cj-picker-today-border-color", "#8b0000"],
    ],
  },
  thumbnail: {
    title: "Thumbnail styles",
    filename: "_thumbnail.scss",
    source: thumbnailSource,
    tokens: [
      ["Icon background", "--cj-thumbnail-background", "#275287"],
      ["Icon", "--cj-thumbnail-color", "#ffffff"],
      ["Text", "--cj-thumbnail-text-color", "#333333"],
    ],
  },
  tree: {
    title: "Tree styles",
    filename: "_tree.scss",
    source: treeSource,
    tokens: [
      ["Background", "--cj-tree-background", "#ffffff"],
      ["Text", "--cj-tree-color", "#000000"],
      ["Hover", "--cj-tree-hover-background", "#efefef"],
      ["Selected", "--cj-tree-selected-background", "#dfe8f6"],
      ["Selected border", "--cj-tree-selected-border-color", "#8aaad0"],
    ],
  },
  toolbar: {
    title: "Toolbar styles",
    filename: "_toolbar.scss / _button.scss",
    source: `${toolbarSource}\n${buttonSource}`,
    tokens: [
      ["Background", "--cj-toolbar-background", "#d3e1f1"],
      ["Border", "--cj-toolbar-border-color", "#99bce8"],
      ["Menu background", "--cj-menu-background", "#f0f0f0"],
      ["Menu border", "--cj-menu-border-color", "#99bce8"],
    ],
  },
  overlay: {
    title: "Overlay styles",
    filename: "_overlay.scss",
    source: overlaySource,
    tokens: [
      ["Surface", "--cj-overlay-background", "#e9f2ff"],
      ["Text", "--cj-overlay-color", "#333333"],
      ["Border", "--cj-overlay-border-color", "#8eaace"],
      ["Progress background", "--cj-progress-background", "#e0edfc"],
      ["Progress border", "--cj-progress-border-color", "#6593cf"],
      ["Window background", "--cj-window-background", "#dfe9f6"],
      ["Window border", "--cj-window-border-color", "#99bce8"],
    ],
  },
  colorPicker: {
    title: "Color picker styles",
    filename: "_picker.scss",
    source: pickerSource,
    tokens: [
      ["Background", "--cj-color-picker-background", "#ffffff"],
      ["Swatch border", "--cj-color-picker-swatch-border-color", "#aca899"],
      [
        "Selection border",
        "--cj-color-picker-selection-border-color",
        "#8bb8f3",
      ],
      [
        "Selection background",
        "--cj-color-picker-selection-background",
        "#deecfd",
      ],
    ],
  },
};
/** @param {{ id: string, kind: keyof typeof styles }} page */
export function styleOptions(page) {
  if (page.id === "accordion-layout")
    return {
      title: "Accordion styles",
      filename: "_accordion.scss",
      source: accordionSource,
      tokens: [
        ["Header background", "--cj-accordion-header-background", "#CBDDF3"],
        ["Title", "--cj-accordion-title-color", "#04408C"],
        ["Border", "--cj-accordion-border-color", "#99BCE8"],
        ["Content background", "--cj-accordion-background", "#FFFFFF"],
        ["Content text", "--cj-accordion-color", "#000000"],
      ],
    };
  if (page.kind === "layout")
    return {
      title: "Layout styles",
      filename: "_layouts.scss",
      source: layoutSource,
      tokens: [
        ["Surface", "--cj-layout-surface", "#DFE8F6"],
        ["Content background", "--cj-layout-background", "#FFFFFF"],
        ["Content text", "--cj-layout-color", "#000000"],
        ["Border", "--cj-layout-border-color", "#99BCE8"],
        ["Splitter", "--cj-splitter-background", "#DFE8F6"],
        ["Splitter hover", "--cj-splitter-hover-background", "#C7D9EE"],
      ],
    };
  if (
    [
      "multi-select",
      "slider-field",
      "rating-field",
      "form-validation",
      "repeatable-fields",
      "upload-progress",
      "form-examples",
    ].includes(page.id)
  )
    return {
      title: "Advanced form styles",
      filename: "_forms.scss",
      source: formSource,
      tokens: [
        ...styles.field.tokens,
        [
          "Selected list item",
          "--cj-multi-select-selected-background",
          "#cbdaf0",
        ],
        ["Rating", "--cj-rating-selected-color", "#f5b400"],
        ["Rating hover", "--cj-rating-hover-color", "#f28b00"],
      ],
    };
  if (page.id === "date-month-picker") return styles.picker;
  if (page.id === "forms-fieldsets")
    return {
      title: "Form and fieldset styles",
      filename: "_forms.scss",
      source: formSource,
      tokens: [
        ["Fieldset border", "--cj-fieldset-border-color", "#b5b8c8"],
        ["Legend text", "--cj-fieldset-legend-color", "#244f91"],
        ["Fieldset background", "--cj-fieldset-background", "#ffffff"],
        ...styles.field.tokens,
      ],
    };
  if (page.id === "field-groups")
    return {
      title: "Field group styles",
      filename: "_forms.scss",
      source: formSource,
      tokens: [
        ["Text", "--cj-field-group-color", "#000000"],
        ["Error text", "--cj-field-group-error-color", "#CC3300"],
        ["Invalid border", "--cj-field-group-invalid-border-color", "#CC3300"],
        ...styles.checkbox.tokens,
        ...styles.radio.tokens,
      ],
    };
  if (page.id === "combo-box")
    return {
      title: "Combo box styles",
      filename: "_forms.scss",
      source: formSource,
      tokens: [
        ...styles.field.tokens,
        ["Option metadata", "--cj-combo-box-meta-color", "#555555"],
        ["Status text", "--cj-combo-box-status-color", "#666666"],
      ],
    };
  if (page.id === "tag-field")
    return {
      title: "Tag field styles",
      filename: "_forms.scss",
      source: formSource,
      tokens: [
        ...styles.field.tokens,
        ["Tag background", "--cj-tag-background", "#DFE9F6"],
        ["Tag border", "--cj-tag-border-color", "#99BCE8"],
        ["Tag text", "--cj-tag-color", "#000000"],
        ["Tag hover background", "--cj-tag-hover-background", "#AFC9E9"],
        ["Tag hover border", "--cj-tag-hover-border-color", "#679BDD"],
        ["Selected background", "--cj-tag-selected-background", "#6F96C7"],
        ["Selected border", "--cj-tag-selected-border-color", "#2D6CBB"],
        ["Selected text", "--cj-tag-selected-color", "#FFFFFF"],
        ["Status text", "--cj-tag-status-color", "#666666"],
      ],
    };
  if (page.id === "color-field")
    return {
      title: "Color field styles",
      filename: "_forms.scss / _picker.scss",
      source: `${formSource}\n${pickerSource}`,
      tokens: [...styles.field.tokens, ...styles.colorPicker.tokens],
    };
  return styles[
    [
      "number-field",
      "field-types",
      "text-field",
      "text-area-field",
      "select-field",
    ].includes(page.id)
      ? "field"
      : page.id === "radio"
        ? "radio"
        : page.id === "checkbox"
          ? "checkbox"
          : page.kind
  ];
}
