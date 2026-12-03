const availableComponents = [
  "Buttons",
  "Menus",
  "Tabs",
  "Panels",
  "Fields",
  "Checkbox and radio",
  "Pickers",
  "Trees",
  "Thumbnail views",
  "Code blocks",
  "Toolbars and feedback",
];

const nextGroup = {
  id: "form-composition",
  title: "Advanced forms",
  items: [
    "Forms and fieldsets",
    "Field groups",
    "Combo box",
    "Tag field",
    "Multi-select",
    "Slider",
    "Rating",
    "Validation",
    "Repeatable fields",
    "Upload progress",
    "Form examples",
  ],
};

const plannedGroups = [
  {
    id: "layouts",
    title: "Layouts",
    items: [
      "Stack and card layout",
      "Accordion",
      "Center and fit containers",
      "Horizontal and vertical box layouts",
      "Responsive column layout",
      "Border layout with collapsible regions",
      "Table-style layout",
      "Resizable regions and splitters",
    ],
  },
  {
    id: "data-views",
    title: "Data views",
    items: [
      "Data and list views",
      "Single and multiple selection",
      "Empty, loading and error states",
      "Sorting and filtering controls",
      "Item keyboard navigation",
      "Virtualized item rendering",
    ],
  },
  {
    id: "grid-foundation",
    title: "Grid foundation",
    items: [
      "Basic data grid",
      "Column definitions and renderers",
      "Single and multiple sorting",
      "Row selection and row numbers",
      "Grouped headers and rows",
      "Paging toolbar",
      "Cell and row editing",
      "Row expansion",
      "Action column",
      "Property grid",
    ],
  },
  {
    id: "advanced-data",
    title: "Advanced data",
    items: [
      "Grid filtering and filter bar",
      "Locked columns",
      "Column reconfiguration",
      "Infinite and virtualized grid",
      "Cell and row widgets",
      "Grid export contract",
      "Drag source and drop target primitives",
      "Drag between lists, trees and grids",
    ],
  },
  {
    id: "advanced-trees",
    title: "Advanced trees",
    items: [
      "Filtered, checked and tristate trees",
      "Heterogeneous nodes",
      "Reorderable tree",
      "Transfer between two trees",
      "Flat-data tree adapter",
      "Tree list and tree grid",
      "Virtualized large tree",
    ],
  },
  {
    id: "visualization",
    title: "Data visualization",
    items: [
      "Linear gauge",
      "Circular and needle gauges",
      "Sparkline",
      "Progress ring",
    ],
  },
  {
    id: "recipes",
    title: "Application recipes",
    items: [
      "Account and horizontal account forms",
      "Login and password reset screens",
      "Master-detail layout",
      "Search results layout",
    ],
  },
];

const deferredComponents = [
  "Full calendar and scheduling system",
  "Full charting and drawing engine",
  "Pivot tables",
  "Navigation-tab and side-navigation-tab variants",
  "Rich-text editor integrations",
  "Enterprise transport layers",
  "QR scanning and camera workflows",
  "Signature capture",
  "Framework-level data binding",
];

const leafNodes = (prefix, labels) =>
  labels.map((label, index) => ({
    id: `${prefix}-${index + 1}`,
    label,
  }));

const availableNodes = leafNodes("available", availableComponents);
const plannedNodes = plannedGroups.map((group) => ({
  id: group.id,
  label: group.title,
  children: leafNodes(group.id, group.items),
}));
const deferredNodes = leafNodes("deferred", deferredComponents);

export const workListNodes = [
  {
    id: "available",
    label: "Available now",
    expanded: true,
    children: availableNodes,
  },
  {
    id: "next",
    label: `Next: ${nextGroup.title}`,
    expanded: true,
    children: leafNodes(nextGroup.id, nextGroup.items),
  },
  {
    id: "planned",
    label: "Planned",
    expanded: true,
    children: plannedNodes,
  },
  {
    id: "deferred",
    label: "Deferred",
    expanded: true,
    children: deferredNodes,
  },
];
