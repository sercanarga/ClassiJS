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
    id: "form-fields",
    href: sitePath("/docs/form-fields/"),
    label: "Form Fields",
    description:
      "Collect text, numbers, dates, choices and colors with accessible form controls.",
    kind: "field",
    icon: "field",
    items: [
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
