const button = {
  component: "Button",
  note: "Native button or link attributes, including aria-* and data-*, are forwarded. The default slot contains the label and optional icon.",
  options: [
    [
      "size",
      '"small" | "medium" | "large"',
      '"small"',
      "Sets the button size.",
    ],
    [
      "type",
      '"button" | "submit" | "reset"',
      '"button"',
      "Controls the native button behavior in a form.",
    ],
    ["disabled", "boolean", "false", "Prevents interaction with the button."],
    [
      "toggle",
      "boolean",
      "false",
      "Enables persistent pressed and unpressed states.",
    ],
    ["pressed", "boolean", "false", "Sets the initial toggle state."],
    [
      "iconPosition",
      '"left" | "top" | "right" | "bottom"',
      '"left"',
      "Places the named icon slot around the label.",
    ],
    [
      "textAlign",
      '"left" | "center" | "right"',
      '"center"',
      "Aligns content inside a fixed-width button.",
    ],
    ["href", "string", "None", "Renders a link styled as a button."],
    ["class", "string", "None", "Adds a CSS class to the button."],
  ],
};
const tabs = [
  {
    component: "Tabs",
    note: 'Place Tab components in the "tabs" slot and TabPanel components in the default slot.',
    options: [
      ["id", "string", "required", "Unique identifier for the tab group."],
      ["label", "string", "required", "Accessible label for the tab list."],
      [
        "reorderable",
        "boolean",
        "false",
        "Allows tabs to be reordered by drag or Alt+Shift and arrow keys.",
      ],
      [
        "addable",
        "boolean",
        "false",
        "Displays a button that adds and selects a new tab.",
      ],
      [
        "position",
        '"top" | "right" | "bottom" | "left"',
        '"top"',
        "Places the tab list around its panels.",
      ],
      [
        "variant",
        '"plain" | "framed"',
        "None",
        "Changes the appearance of the tab group.",
      ],
    ],
  },
  {
    component: "Tab",
    note: "The default slot provides the tab label. Use the icon slot for a decorative icon.",
    options: [
      [
        "id",
        "string",
        "required",
        "Unique tab identifier, matched by TabPanel for.",
      ],
      ["selected", "boolean", "false", "Marks the initially selected tab."],
      ["disabled", "boolean", "false", "Prevents selection and closing."],
      ["closable", "boolean", "false", "Displays a close control."],
      [
        "reorderable",
        "boolean",
        "true",
        "Allows this tab to move when the tab list is reorderable.",
      ],
      [
        "closeLabel",
        "string",
        '"Close tab"',
        "Accessible label for the close control.",
      ],
      [
        "icon",
        "string",
        "None",
        "Displays a decorative icon before the label.",
      ],
      ["label", "string", "None", "Accessible name for icon-only tabs."],
    ],
  },
  {
    component: "TabPanel",
    note: "The default slot contains the panel content.",
    options: [
      ["for", "string", "required", "ID of the associated Tab."],
      [
        "lazy",
        "boolean",
        "false",
        "Defers inserting the slot into the live document until this panel is selected.",
      ],
      [
        "src",
        "string",
        "None",
        "Loads plain text from this URL on first selection.",
      ],
      [
        "minLoadingTime",
        "number",
        "0",
        "Minimum time to show the loading indicator, in milliseconds.",
      ],
      [
        "selected",
        "boolean",
        "false",
        "Shows this panel initially; match the selected tab.",
      ],
    ],
  },
];
const buttonBadge = {
  component: "ButtonBadge",
  note: "Place inside a Button to display a count or short label. Native span attributes are forwarded.",
  options: [
    [
      "hidden",
      "boolean",
      "false",
      "Hides the badge until its value is available.",
    ],
  ],
};
const codeBlock = {
  component: "CodeBlock",
  note: "Read-only code is highlighted at build time. Editable code is highlighted while typing; line numbers are available in read-only mode.",
  options: [
    ["code", "string", "required", "Source code to display."],
    ["lang", "string", '"astro"', "Syntax language used for highlighting."],
    [
      "title",
      "string",
      "None",
      "Displays a header with this title and the language.",
    ],
    ["lineNumbers", "boolean", "false", "Shows line numbers."],
    ["editable", "boolean", "false", "Allows editing code in a text area."],
    ["copy", "boolean", "true", "Shows the copy button."],
    [
      "label",
      "string",
      '"Code editor"',
      "Accessible label for the editable text area.",
    ],
    [
      "wrap",
      "boolean",
      "false",
      "Wraps long lines instead of scrolling horizontally.",
    ],
  ],
};
const checkbox = {
  component: "Checkbox",
  note: "Native checkbox attributes are passed to the input. The default slot provides the label.",
  options: [
    ["checked", "boolean", "false", "Sets the initial checked state."],
    ["disabled", "boolean", "false", "Prevents interaction with the checkbox."],
    ["name", "string", "None", "Names the checkbox for form submission."],
    ["value", "string", '"on"', "Value submitted when checked."],
    [
      "required",
      "boolean",
      "false",
      "Requires a checked value before form submission.",
    ],
  ],
};
const radio = {
  component: "Radio",
  note: "Native radio attributes are passed to the input. Use the same name to group choices.",
  options: [
    ["checked", "boolean", "false", "Sets the initial selected state."],
    ["disabled", "boolean", "false", "Prevents interaction with the radio."],
    ["name", "string", "None", "Groups choices for form submission."],
    ["value", "string", '"on"', "Value submitted when selected."],
    ["required", "boolean", "false", "Requires a selection from the group."],
  ],
};
const icon = {
  component: "Icon",
  note: "Accepts a Font Awesome SVG icon definition. Icons are decorative unless a label is provided.",
  options: [
    ["icon", "IconDefinition", "required", "Font Awesome icon definition."],
    ["size", "number", "16", "Width and height in pixels."],
    [
      "label",
      "string",
      "None",
      "Accessible name for a meaningful standalone icon.",
    ],
  ],
};
const menuItem = {
  component: "MenuItem",
  note: "The default slot provides the item label. Other attributes are forwarded to the item.",
  options: [
    ["href", "string", "None", "Renders the item as a link."],
    ["disabled", "boolean", "false", "Prevents activation."],
  ],
};
const menuButton = {
  component: "MenuButton",
  note: "Place MenuItem components in the default slot.",
  options: [
    ["label", "string", "required", "Text shown on the trigger."],
    [
      "size",
      '"small" | "medium" | "large"',
      '"small"',
      "Sets the trigger size.",
    ],
    ["disabled", "boolean", "false", "Disables the trigger."],
    [
      "arrowPosition",
      '"right" | "bottom"',
      '"right"',
      "Places the menu arrow beside or below the content.",
    ],
    [
      "iconPosition",
      '"left" | "top" | "right" | "bottom"',
      '"left"',
      "Places an icon supplied through the label slot.",
    ],
    [
      "textAlign",
      '"left" | "center" | "right"',
      '"center"',
      "Aligns content inside a fixed-width trigger.",
    ],
  ],
};
const splitButton = {
  component: "SplitButton",
  note: "The default slot contains MenuItem components. Use the label slot for custom primary content; other attributes are forwarded to the primary button.",
  options: [
    ["label", "string", "required", "Primary button label."],
    [
      "menuLabel",
      "string",
      "label + options",
      "Accessible name for the menu trigger.",
    ],
    [
      "size",
      '"small" | "medium" | "large"',
      '"small"',
      "Sets both button sizes.",
    ],
    ["disabled", "boolean", "false", "Disables both actions."],
    [
      "arrowPosition",
      '"right" | "bottom"',
      '"right"',
      "Places the menu trigger beside or below the primary action.",
    ],
    [
      "iconPosition",
      '"left" | "top" | "right" | "bottom"',
      '"left"',
      "Places the primary action icon around its label.",
    ],
    [
      "textAlign",
      '"left" | "center" | "right"',
      '"center"',
      "Aligns primary content inside a fixed-width action.",
    ],
    ["toggle", "boolean", "false", "Makes the primary action toggleable."],
    ["pressed", "boolean", "false", "Sets its initial toggle state."],
  ],
};
const segmentedButton = {
  component: "SegmentedButton",
  note: "Place Button, MenuButton or SplitButton components in the default slot.",
  options: [
    ["label", "string", "required", "Provides the accessible group name."],
    [
      "orientation",
      '"horizontal" | "vertical"',
      '"horizontal"',
      "Joins items in a row or column.",
    ],
    [
      "allowToggle",
      "boolean",
      "true",
      "Enables pressed states for direct Button children.",
    ],
    [
      "allowMultiple",
      "boolean",
      "false",
      "Allows more than one button to remain pressed.",
    ],
    [
      "allowDepress",
      "boolean",
      "false",
      "Allows the active button to return to an unpressed state.",
    ],
    ["disabled", "boolean", "false", "Disables the complete group."],
  ],
};
/**
 * @param {string} page
 * @returns {{ component: string, note?: string, options: string[][] }[]}
 */
export function componentOptions(page) {
  if (["basic-trees", "json-tree"].includes(page))
    return [
      {
        component: "Tree",
        note: "Pass JSON data through nodes or compose custom content with nested TreeNode children. Selection and keyboard navigation initialize automatically.",
        options: [
          ["label", "string", "required", "Provides the accessible tree name."],
          [
            "nodes",
            "TreeNodeData[]",
            "None",
            "Renders nested JSON data without a separate recursive component.",
          ],
          [
            "variant",
            '"lines" | "no-lines" | "arrows"',
            '"lines"',
            "Selects the branch connector and expander treatment.",
          ],
          [
            "singleExpand",
            "boolean",
            "false",
            "Keeps one sibling branch expanded at a time.",
          ],
          [
            "checkPropagation",
            '"none" | "up" | "down" | "both"',
            '"none"',
            "Controls how checked state moves through checkable nodes.",
          ],
          ["class", "string", "None", "Adds a CSS class to the tree root."],
        ],
      },
      {
        component: "TreeNode",
        note: "Nest TreeNode components in the default slot to create branches.",
        options: [
          ["id", "string", "required", "Unique node identifier."],
          ["label", "string", "required", "Displays the node label."],
          ["expanded", "boolean", "false", "Shows child nodes initially."],
          ["selected", "boolean", "false", "Selects the node initially."],
          ["disabled", "boolean", "false", "Prevents node interaction."],
          [
            "leaf",
            "boolean",
            "slot dependent",
            "Forces a node to render as a leaf or branch.",
          ],
          [
            "checked",
            'boolean | "mixed"',
            "None",
            "Adds a checkbox and sets its initial state.",
          ],
        ],
      },
    ];
  if (page === "thumbnail-view")
    return [
      {
        component: "ThumbnailView",
        note: "Compose the view with ThumbnailItem children. Native navigation attributes are forwarded.",
        options: [
          [
            "label",
            "string",
            "required",
            "Provides the accessible navigation name.",
          ],
        ],
      },
      {
        component: "ThumbnailItem",
        note: "Native anchor attributes are forwarded. Font Awesome icon definitions work directly with the icon prop.",
        options: [
          ["href", "string", "required", "Sets the destination URL."],
          ["label", "string", "required", "Displays the item label."],
          [
            "icon",
            "IconDefinition",
            "required",
            "Displays an icon definition from a compatible icon library.",
          ],
          [
            "current",
            "boolean",
            "false",
            "Marks the destination as the current page.",
          ],
        ],
      },
    ];
  if (["basic-panels", "framed-panels", "panel-header-position"].includes(page))
    return [
      {
        component: "Panel",
        options: [
          ["title", "string", "None", "Displays a title in the header."],
          ["padded", "boolean", "false", "Adds padding around the contents."],
          [
            "collapsible",
            "boolean",
            "false",
            "Makes the header toggle the panel body.",
          ],
          [
            "collapsed",
            "boolean",
            "false",
            "Starts with the panel body hidden.",
          ],
          ["framed", "boolean", "false", "Uses the rounded framed appearance."],
          [
            "headerPosition",
            '"top" | "right" | "bottom" | "left"',
            '"top"',
            "Places the header around the panel body.",
          ],
        ],
      },
      {
        component: "PanelTool",
        options: [
          [
            "type",
            '"pin" | "refresh" | "search" | "save"',
            "None",
            "Selects the tool glyph.",
          ],
          [
            "label",
            "string",
            "tool name",
            "Provides the accessible button name.",
          ],
          ["disabled", "boolean", "false", "Disables the tool button."],
        ],
      },
    ];
  if (page === "number-field")
    return [
      {
        component: "NumberField",
        note: "Native number attributes are forwarded. Spinner buttons use stepUp and stepDown and emit input and change events.",
        options: [
          ["label", "string", "None", "Displays a label for the field."],
          ["name", "string", "None", "Names the field for form submission."],
          ["value", "number", "None", "Sets the initial numeric value."],
          ["min", "number", "None", "Sets the minimum accepted value."],
          ["max", "number", "None", "Sets the maximum accepted value."],
          ["step", "number", "1", "Sets the spinner increment."],
          ["hideSpinner", "boolean", "false", "Hides the step controls."],
          ["disabled", "boolean", "false", "Disables the field."],
          ["required", "boolean", "false", "Requires a value."],
        ],
      },
    ];
  if (page === "date-month-picker")
    return [
      {
        component: "DatePicker",
        note: "The hidden native input participates in form submission. Selection emits input, change and cj-date-change events.",
        options: [
          ["value", "string", "None", "Sets an ISO date and the selected day."],
          ["viewDate", "string", "value or today", "Sets the visible month."],
          [
            "today",
            "string",
            "current date",
            "Overrides the date used by the Today action.",
          ],
          ["min", "string", "None", "Disables dates before this ISO date."],
          ["max", "string", "None", "Disables dates after this ISO date."],
          ["name", "string", "None", "Names the submitted date value."],
          ["showToday", "boolean", "true", "Shows the Today action."],
          ["disabled", "boolean", "false", "Disables picker interaction."],
          [
            "label",
            "string",
            '"Choose a date"',
            "Provides the accessible name.",
          ],
          [
            "locale",
            "string",
            '"en-US"',
            "Formats month, weekday and date labels.",
          ],
        ],
      },
      {
        component: "MonthPicker",
        note: "Selection emits input, change and cj-month-change events. Without action buttons, changes are committed immediately.",
        options: [
          ["value", "string", "None", "Sets an ISO year and month."],
          ["name", "string", "None", "Names the submitted month value."],
          ["showButtons", "boolean", "true", "Shows OK and Cancel actions."],
          ["disabled", "boolean", "false", "Disables picker interaction."],
          [
            "label",
            "string",
            '"Choose a month"',
            "Provides the accessible name.",
          ],
          ["locale", "string", '"en-US"', "Formats month labels."],
        ],
      },
    ];
  if (page === "field-types")
    return [
      {
        component: "TextField",
        options: [
          ["label", "string", "None", "Displays a label for the field."],
          ["name", "string", "None", "Names the field for form submission."],
          ["value", "string", "None", "Sets the initial value."],
          ["type", '"text" | "password"', '"text"', "Sets the input type."],
          ["disabled", "boolean", "false", "Disables the field."],
        ],
      },
      {
        component: "FileField",
        options: [
          ["label", "string", "None", "Displays a label for the field."],
          [
            "buttonLabel",
            "string",
            '"Browse"',
            "Labels the file picker button.",
          ],
          [
            "emptyText",
            "string",
            "None",
            "Shows text before a file is selected.",
          ],
          ["name", "string", "None", "Names the uploaded file."],
          ["accept", "string", "None", "Limits selectable file types."],
          ["multiple", "boolean", "false", "Allows multiple files."],
          ["disabled", "boolean", "false", "Disables the field."],
        ],
      },
      {
        component: "DisplayField",
        options: [
          ["label", "string", "None", "Displays a label for the value."],
          ["value", "string", "None", "Displays a plain text value."],
        ],
      },
      {
        component: "NumberField",
        options: [
          ["label", "string", "None", "Displays a label for the field."],
          ["value", "number", "None", "Sets the initial numeric value."],
          ["min", "number", "None", "Sets the minimum accepted value."],
          ["max", "number", "None", "Sets the maximum accepted value."],
          ["step", "number", "1", "Sets the spinner increment."],
          ["hideSpinner", "boolean", "false", "Hides the step controls."],
          ["disabled", "boolean", "false", "Disables the field."],
        ],
      },
      {
        component: "DateField",
        options: [
          ["label", "string", "None", "Displays a label for the field."],
          ["name", "string", "None", "Names the field for form submission."],
          ["value", "string", "None", "Sets an ISO date value."],
          ["min", "string", "None", "Sets the earliest accepted date."],
          ["max", "string", "None", "Sets the latest accepted date."],
          ["today", "string", "current date", "Sets the picker's Today value."],
          ["showToday", "boolean", "true", "Displays the Today button."],
          ["locale", "string", '"en-US"', "Formats picker labels."],
          ["disabled", "boolean", "false", "Disables the field."],
        ],
      },
      {
        component: "TimeField",
        options: [
          ["label", "string", "None", "Displays a label for the field."],
          ["name", "string", "None", "Names the field for form submission."],
          ["value", "string", "None", "Sets a 24-hour time value."],
          ["min", "string", "None", "Sets the earliest accepted time."],
          ["max", "string", "None", "Sets the latest accepted time."],
          ["step", "number", "60", "Sets the increment in seconds."],
          ["increment", "number", "15", "Sets the popup interval in minutes."],
          [
            "pickerMaxHeight",
            "number",
            "300",
            "Limits the popup height in pixels.",
          ],
          ["disabled", "boolean", "false", "Disables the field."],
        ],
      },
    ];
  if (page === "color-field")
    return [
      {
        component: "ColorField",
        note: "The field combines a quick palette with an expandable detailed selector and submits a hexadecimal value.",
        options: [
          ["label", "string", "required", "Accessible label for the field."],
          [
            "value",
            "string",
            '"#000000"',
            "Initial color in six or eight-digit hexadecimal form.",
          ],
          ["name", "string", "None", "Names the field for form submission."],
          [
            "disabled",
            "boolean",
            "false",
            "Prevents interaction with the field.",
          ],
        ],
      },
      {
        component: "ColorPicker",
        options: [
          ["value", "string", '""', "Selects a six-digit hexadecimal color."],
          ["name", "string", "None", "Names the submitted color value."],
          ["disabled", "boolean", "false", "Prevents palette interaction."],
          [
            "label",
            "string",
            '"Choose a color"',
            "Provides the accessible palette name.",
          ],
          ["columns", "number", "8", "Sets the number of colors in each row."],
          [
            "allowReselect",
            "boolean",
            "false",
            "Emits a change event when the selected color is chosen again.",
          ],
        ],
      },
      {
        component: "ColorSelector",
        options: [
          [
            "value",
            "string",
            '"#000000"',
            "Sets a six or eight-digit detailed color value.",
          ],
          ["disabled", "boolean", "false", "Disables the detailed controls."],
          [
            "label",
            "string",
            '"Detailed color selector"',
            "Provides the accessible selector name.",
          ],
        ],
      },
    ];
  if (["text-field", "text-area-field", "select-field"].includes(page)) {
    const isText = page !== "select-field";
    return [
      {
        component:
          page === "text-area-field"
            ? "TextAreaField"
            : isText
              ? "TextField"
              : "SelectField",
        note: isText
          ? "Native text input attributes are forwarded to the input."
          : "Native select attributes are forwarded for form submission. Place option elements in the default slot; an accessible list is enhanced on the client.",
        options: [
          ["label", "string", "None", "Displays a label for the field."],
          ["name", "string", "None", "Names the field for form submission."],
          ["value", "string", "None", "Sets the field value."],
          [
            "disabled",
            "boolean",
            "false",
            "Prevents interaction with the field.",
          ],
          [
            "required",
            "boolean",
            "false",
            "Requires a value before form submission.",
          ],
          ...(isText
            ? [
                [
                  "placeholder",
                  "string",
                  "None",
                  "Displays a hint when the input is empty.",
                ],
              ]
            : []),
        ],
      },
    ];
  }
  if (["menu-buttons", "menu-bottom-buttons"].includes(page))
    return [menuButton, menuItem];
  if (["split-buttons", "split-bottom-buttons"].includes(page))
    return [splitButton, menuItem];
  if (["segmented-buttons", "vertical-segmented-buttons"].includes(page))
    return [segmentedButton, button, menuButton, splitButton, menuItem];
  if (page === "checkbox") return [checkbox];
  if (page === "radio") return [radio];
  if (page.endsWith("-tabs")) return tabs;
  return page.startsWith("code-block")
    ? [codeBlock]
    : page === "button-count"
      ? [button, buttonBadge, icon]
      : [button];
}
