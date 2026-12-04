import { sitePath } from "../lib/site-path.js";

const item = (id, label, description = "") => ({
  id,
  label,
  description,
  href: sitePath(`/docs/${id}/`),
});
export const guides = [
  item("overview", "Overview"),
  item("installation", "Installation"),
  item("getting-started", "Getting Started"),
  item(
    "work-list",
    "Work List",
    "See what is available, what comes next and what is deferred.",
  ),
];
export const groups = [
  {
    id: "buttons",
    href: sitePath("/docs/buttons/"),
    label: "Buttons",
    description:
      "Buttons, menus and joined actions for common application tasks.",
    kind: "button",
    icon: "buttons",
    items: [
      item(
        "basic-buttons",
        "Basic Buttons",
        "Buttons in three sizes with text and icons.",
      ),
      item(
        "toggle-buttons",
        "Toggle Buttons",
        "Buttons with persistent pressed and unpressed states.",
      ),
      item(
        "button-states",
        "Button States",
        "Preview hover and keyboard focus.",
      ),
      item(
        "button-icons",
        "Button Icons",
        "Buttons with icons and accessible labels.",
      ),
      item("menu-buttons", "Menu Buttons", "Open a menu from a button."),
      item(
        "menu-bottom-buttons",
        "Menu Bottom Buttons",
        "Place the menu arrow below the button content.",
      ),
      item(
        "split-buttons",
        "Split Buttons",
        "Use a primary action alongside a menu.",
      ),
      item(
        "split-bottom-buttons",
        "Split Bottom Buttons",
        "Place the split menu trigger below the primary action.",
      ),
      item(
        "left-text-buttons",
        "Left Text Buttons",
        "Align content to the left in fixed-width buttons.",
      ),
      item(
        "right-text-buttons",
        "Right Text Buttons",
        "Align content to the right in fixed-width buttons.",
      ),
      item(
        "button-links",
        "Link Buttons",
        "Navigate with buttons that render as native links.",
      ),
      item(
        "button-count",
        "Button with Count",
        "Combine an icon, link label and compact count.",
      ),
      item(
        "segmented-buttons",
        "Segmented Buttons",
        "Join actions into exclusive, multiple or non-toggle groups.",
      ),
      item(
        "vertical-segmented-buttons",
        "Vertical Segmented Buttons",
        "Stack joined button groups vertically.",
      ),
    ],
  },
  {
    id: "tabs",
    href: sitePath("/docs/tabs/"),
    label: "Tabs",
    description: "Organize related content into selectable tab panels.",
    kind: "tabs",
    icon: "tabs",
    items: [
      item(
        "basic-tabs",
        "Basic Tabs",
        "Switch between panels and close a tab.",
      ),
      item(
        "plain-tabs",
        "Plain Tabs",
        "A tab bar without a filled background.",
      ),
      item("framed-tabs", "Framed Tabs", "Tabs inside a framed panel."),
      item("icon-tabs", "Icon Tabs", "Tabs with icons and labels."),
      item(
        "advanced-tabs",
        "Advanced Tabs",
        "Change the tab position and close tabs.",
      ),
      item("header-tabs", "Header Tabs", "Place tabs in a titled panel."),
      item(
        "ajax-tabs",
        "Remote Content Tabs",
        "Load tab content on first selection.",
      ),
      item(
        "lazy-tabs",
        "Lazy Tabs",
        "Defer rendering a panel until it is selected.",
      ),
      item(
        "reorderable-tabs",
        "Reorderable Tabs",
        "Reorder tabs by dragging or using Alt+Shift and the arrow keys.",
      ),
      item(
        "overflow-tabs",
        "Overflow Tabs",
        "Scroll through tabs when the tab bar runs out of space.",
      ),
      item(
        "position-tabs",
        "Tab Positions",
        "Choose where the tab bar appears using Options.",
      ),
    ],
  },
  {
    id: "menus-toolbars",
    href: sitePath("/docs/menus-toolbars/"),
    label: "Menus and Toolbars",
    description:
      "Arrange commands, nested menus, overflow actions and application status.",
    kind: "toolbar",
    icon: "menus-toolbars",
    items: [
      item(
        "basic-toolbar",
        "Basic Toolbar",
        "Arrange commands, separators, spacing and flexible alignment.",
      ),
      item(
        "docked-toolbars",
        "Docked Toolbars",
        "Attach horizontal and vertical toolbars to a content surface.",
      ),
      item(
        "breadcrumb-toolbar",
        "Breadcrumb Toolbar",
        "Display a compact hierarchy of linked locations.",
      ),
      item(
        "toolbar-overflow",
        "Toolbar Overflow",
        "Move actions into an overflow menu when space runs out.",
      ),
      item(
        "toolbar-menus",
        "Toolbar Menus",
        "Use headings, checks, radio choices and nested menus.",
      ),
      item(
        "status-bar",
        "Status Bar",
        "Show application state and secondary actions.",
      ),
    ],
  },
  {
    id: "panels",
    href: sitePath("/docs/panels/"),
    label: "Panels",
    description: "Frame, title and collapse related application content.",
    kind: "panel",
    icon: "panels",
    items: [
      item(
        "basic-panels",
        "Basic Panel",
        "Compare untitled, titled, collapsible and tool-equipped panels.",
      ),
      item(
        "framed-panels",
        "Framed Panel",
        "Use the rounded framed panel treatment.",
      ),
      item(
        "panel-header-position",
        "Header Positioning",
        "Place a panel header on any side.",
      ),
    ],
  },
  {
    id: "layouts",
    href: sitePath("/docs/layouts/"),
    label: "Layouts",
    description: "Arrange application regions and collapsible content.",
    kind: "layout",
    icon: "layouts",
    items: [
      item(
        "absolute-layout",
        "Absolute Layout",
        "Position panels at explicit coordinates with a responsive fallback.",
      ),
      item(
        "accordion-layout",
        "Accordion Layout",
        "Switch between vertically stacked content sections.",
      ),
      item(
        "border-layout",
        "Border Layout",
        "Compose collapsible application regions around a center.",
      ),
      item(
        "card-layout",
        "Card Layout",
        "Display one card at a time with built-in navigation.",
      ),
      item(
        "card-tabs-layout",
        "Card (Tabs)",
        "Control card content through the shared tabs component.",
      ),
      item(
        "center-layout",
        "Center Layout",
        "Center content on either axis within the available space.",
      ),
      item(
        "column-layout",
        "Column Layout",
        "Build columns that adapt to the available width.",
      ),
      item(
        "fit-layout",
        "Fit Layout",
        "Stretch one child to fill the available content box.",
      ),
      item(
        "hbox-layout",
        "HBox Layout",
        "Arrange content horizontally with alignment and spacing.",
      ),
      item(
        "table-layout",
        "Table Layout",
        "Arrange cells across explicit rows and columns.",
      ),
      item(
        "vbox-layout",
        "VBox Layout",
        "Arrange content vertically with alignment and spacing.",
      ),
      item(
        "resizable-layout",
        "Resizable Regions",
        "Resize and collapse adjacent application regions.",
      ),
    ],
  },
  {
    id: "feedback-overlays",
    href: sitePath("/docs/feedback-overlays/"),
    label: "Feedback and Overlays",
    description:
      "Explain state and place temporary information above application content.",
    kind: "overlay",
    icon: "feedback-overlays",
    items: [
      item(
        "anchored-tooltips",
        "Anchored Tooltips",
        "Place concise help around a target.",
      ),
      item(
        "pointer-tooltips",
        "Pointer Tooltips",
        "Keep help close to pointer movement.",
      ),
      item(
        "rich-tooltips",
        "Rich Tooltips",
        "Display titled and structured tooltip content.",
      ),
      item(
        "closable-tooltips",
        "Closable Tooltips",
        "Keep a tooltip visible until dismissed.",
      ),
      item(
        "popovers",
        "Popovers",
        "Open interactive content with viewport collision handling.",
      ),
      item(
        "loading-mask",
        "Loading Mask",
        "Block a component while work is in progress.",
      ),
      item(
        "progress-bar",
        "Progress Bar",
        "Show determinate and indeterminate progress.",
      ),
      item(
        "windows",
        "Windows",
        "Open modal, draggable and resizable windows.",
      ),
      item(
        "message-boxes",
        "Message Boxes",
        "Present alerts and confirmation choices.",
      ),
      item(
        "toasts",
        "Toast Notifications",
        "Show temporary application notifications.",
      ),
    ],
  },
  {
    id: "form-fields",
    href: sitePath("/docs/form-fields/"),
    label: "Form Fields",
    description:
      "Collect text, numbers, dates, choices and colors with accessible form controls.",
    kind: "field",
    icon: "field",
    items: [
      item(
        "forms-fieldsets",
        "Forms and Fieldsets",
        "Group labeled fields in responsive forms and collapsible fieldsets.",
      ),
      item(
        "field-groups",
        "Field Groups",
        "Arrange related inputs, checkboxes and radio choices.",
      ),
      item(
        "combo-box",
        "Combo Box",
        "Filter local choices, query remote data and render detailed options.",
      ),
      item(
        "tag-field",
        "Tag Field",
        "Select multiple values and create removable tags.",
      ),
      item(
        "number-field",
        "Number Field",
        "Enter bounded values with optional spinner controls.",
      ),
      item(
        "date-month-picker",
        "Date/Month Picker",
        "Choose dates and months with keyboard-accessible picker panels.",
      ),
      item(
        "field-types",
        "Field Types",
        "Use the standard field types together in a form.",
      ),
      item(
        "checkbox",
        "Checkbox",
        "Checkboxes in enabled and disabled states.",
      ),
      item("radio", "Radio", "Choose one option from a group."),
      item("text-field", "Text Field", "A single-line text input."),
      item("text-area-field", "Text Area", "A multi-line text input."),
      item(
        "color-field",
        "Color Field",
        "Choose a color with a field or compact palette.",
      ),
      item(
        "select-field",
        "Select Field",
        "Choose an option from a native select.",
      ),
    ],
  },
  {
    id: "advanced-forms",
    href: sitePath("/docs/advanced-forms/"),
    label: "Advanced Forms",
    description:
      "Build multi-value, rated, validated and repeatable form workflows.",
    kind: "advanced-form",
    icon: "field",
    items: [
      item(
        "multi-select",
        "Multi-select",
        "Select, validate and reorder multiple values in a list.",
      ),
      item(
        "slider-field",
        "Slider Field",
        "Choose numeric values with keyboard and pointer input.",
      ),
      item(
        "rating-field",
        "Rating Field",
        "Set an accessible rating with pointer or keyboard controls.",
      ),
      item(
        "form-validation",
        "Form Validation",
        "Combine native constraints with a linked validation summary.",
      ),
      item(
        "repeatable-fields",
        "Repeatable Fields",
        "Add and remove repeated form values without manual DOM code.",
      ),
      item(
        "upload-progress",
        "Upload Progress",
        "Pair file selection with externally controlled progress.",
      ),
      item(
        "form-examples",
        "Form Examples",
        "Compose complete forms from ClassiJS components.",
      ),
    ],
  },
  {
    id: "trees",
    href: sitePath("/docs/trees/"),
    label: "Trees",
    description:
      "Display hierarchical data with selectable and expandable tree nodes.",
    kind: "tree",
    icon: "trees",
    items: [
      item(
        "basic-trees",
        "Basic Trees",
        "Compare connected lines, no-line nodes and arrow expanders.",
      ),
      item(
        "json-tree",
        "JSON Tree",
        "Render nested JSON data with Astro components.",
      ),
    ],
  },
  {
    id: "code-blocks",
    href: sitePath("/docs/code-blocks/"),
    label: "Code Block",
    description: "Present highlighted, copyable and editable source code.",
    kind: "code",
    icon: "code",
    items: [
      item(
        "code-block",
        "Basic Code Block",
        "A highlighted code block without a title.",
      ),
      item(
        "code-block-numbered",
        "Title and Line Numbers",
        "Show a file name, language and line numbers.",
      ),
      item(
        "code-block-wrapped",
        "Wrapped Code",
        "Wrap long lines to fit the available width.",
      ),
      item(
        "code-block-editable",
        "Editable Code",
        "Edit and copy code in a text area.",
      ),
    ],
  },
  {
    id: "navigation",
    href: sitePath("/docs/navigation/"),
    label: "Navigation",
    description: "Move between documentation categories and related examples.",
    kind: "thumbnail",
    icon: "navigation",
    items: [
      item(
        "thumbnail-view",
        "Thumbnail View",
        "Display related destinations as large icon tiles.",
      ),
    ],
  },
];
export const componentIndex = {
  id: "components",
  label: "Components",
  href: sitePath("/docs/components/"),
  description: "Browse the ClassiJS component library by category.",
  kind: "category",
  category: "Components",
  items: groups.map(({ id, label, href, description, icon }) => ({
    id,
    label,
    href,
    description,
    icon,
  })),
};
export const categoryPages = [
  componentIndex,
  ...groups.map((group) => ({
    ...group,
    kind: "category",
    category: "Components",
  })),
];
export const allPages = [
  ...guides.map((page) => ({
    ...page,
    kind: "guide",
    category: "Documentation",
  })),
  ...categoryPages,
  ...groups.flatMap((group) =>
    group.items.map((page) => ({
      ...page,
      kind: group.kind,
      category: group.label,
    })),
  ),
];
export const findPage = (id) => allPages.find((page) => page.id === id);
