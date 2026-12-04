export const layoutComponentOptions = {
  "absolute-layout": [
    {
      component: "AbsoluteLayout",
      note: "Absolute items use component props for coordinates and return to document flow on narrow screens.",
      options: [
        ["label", "string", "None", "Names the positioned group."],
        [
          "minHeight",
          "number | string",
          "0",
          "Sets the minimum layout height.",
        ],
      ],
    },
    {
      component: "AbsoluteItem",
      options: [
        ["x", "number | string", "0", "Sets the inline coordinate."],
        ["y", "number | string", "0", "Sets the block coordinate."],
        ["width", "number | string", '"auto"', "Sets the item width."],
        ["height", "number | string", '"auto"', "Sets the item height."],
      ],
    },
  ],
  "card-layout": [
    {
      component: "CardLayout",
      note: "Place Card components in the default slot. Built-in controls update the active card without page scripts.",
      options: [
        ["label", "string", "required", "Names the card region."],
        ["activeId", "string", "First card", "Selects the active card."],
        ["controls", "boolean", "true", "Shows previous and next controls."],
        [
          "previousLabel",
          "string",
          '"Previous"',
          "Labels the previous control.",
        ],
        ["nextLabel", "string", '"Next"', "Labels the next control."],
        ["bodyPadding", "number | string", "15", "Sets card body padding."],
      ],
    },
    {
      component: "Card",
      note: "The default slot contains one card body.",
      options: [
        ["id", "string", "required", "Uniquely identifies the card."],
        ["title", "string", "None", "Provides the accessible name."],
        ["active", "boolean", "false", "Shows the card before hydration."],
      ],
    },
    {
      component: "Stack",
      note: "Every direct child occupies the same grid cell.",
      options: [
        ["label", "string", "None", "Names the stack group."],
        [
          "align",
          '"stretch" | "start" | "center" | "end"',
          '"stretch"',
          "Aligns children vertically.",
        ],
        [
          "justify",
          '"stretch" | "start" | "center" | "end"',
          '"stretch"',
          "Aligns children horizontally.",
        ],
      ],
    },
  ],
  "center-layout": [
    {
      component: "CenterLayout",
      options: [
        ["label", "string", "None", "Names the layout group."],
        [
          "inline",
          '"start" | "center" | "end" | "stretch"',
          '"center"',
          "Sets inline alignment.",
        ],
        [
          "block",
          '"start" | "center" | "end" | "stretch"',
          '"center"',
          "Sets block alignment.",
        ],
        ["padding", "number | string", "0", "Sets container padding."],
      ],
    },
  ],
  "fit-layout": [
    {
      component: "FitLayout",
      note: "Use one direct child; it fills the available content box.",
      options: [
        ["label", "string", "None", "Names the layout group."],
        ["padding", "number | string", "0", "Sets container padding."],
      ],
    },
  ],
  "hbox-layout": [
    {
      component: "HBox",
      options: [
        ["label", "string", "None", "Names the horizontal group."],
        [
          "align",
          '"start" | "center" | "end" | "stretch"',
          '"stretch"',
          "Sets cross-axis alignment.",
        ],
        [
          "pack",
          '"start" | "center" | "end" | "between" | "around" | "evenly"',
          '"start"',
          "Sets main-axis distribution.",
        ],
        ["gap", "number | string", "0", "Sets spacing between children."],
        ["wrap", "boolean", "false", "Allows children to wrap."],
      ],
    },
  ],
  "vbox-layout": [
    {
      component: "VBox",
      options: [
        ["label", "string", "None", "Names the vertical group."],
        [
          "align",
          '"start" | "center" | "end" | "stretch"',
          '"stretch"',
          "Sets cross-axis alignment.",
        ],
        [
          "pack",
          '"start" | "center" | "end" | "between" | "around" | "evenly"',
          '"start"',
          "Sets main-axis distribution.",
        ],
        ["gap", "number | string", "0", "Sets spacing between children."],
        ["wrap", "boolean", "false", "Allows children to wrap."],
      ],
    },
  ],
  "column-layout": [
    {
      component: "ColumnLayout",
      options: [
        ["label", "string", "None", "Names the column group."],
        [
          "columns",
          "number",
          "Responsive",
          "Sets a fixed desktop column count.",
        ],
        [
          "minColumnWidth",
          "number | string",
          "180",
          "Sets the responsive minimum width.",
        ],
        ["gap", "number | string", "5", "Sets row and column spacing."],
      ],
    },
    {
      component: "Column",
      options: [
        ["span", "number", "1", "Sets the number of occupied columns."],
      ],
    },
  ],
  "border-layout": [
    {
      component: "BorderLayout",
      options: [
        ["label", "string", "required", "Names the region group."],
        ["westSize", "number | string", "160", "Sets the west region width."],
        ["eastSize", "number | string", "160", "Sets the east region width."],
        [
          "northSize",
          "number | string",
          '"auto"',
          "Sets the north region height.",
        ],
        [
          "southSize",
          "number | string",
          '"auto"',
          "Sets the south region height.",
        ],
        [
          "collapsedSize",
          "number | string",
          "27",
          "Sets a collapsed track size.",
        ],
        ["gap", "number | string", "5", "Sets spacing between regions."],
      ],
    },
    {
      component: "BorderRegion",
      options: [
        [
          "position",
          '"north" | "south" | "east" | "west" | "center"',
          "required",
          "Places the region.",
        ],
        ["title", "string", "required", "Sets the region header."],
        ["collapsible", "boolean", "false", "Adds a collapse control."],
        ["collapsed", "boolean", "false", "Starts the region collapsed."],
        ["bodyPadding", "number | string", "10", "Sets body padding."],
      ],
    },
  ],
  "table-layout": [
    {
      component: "TableLayout",
      options: [
        ["label", "string", "None", "Names the table group."],
        ["columns", "number", "3", "Sets the grid column count."],
        ["gap", "number | string", "5", "Sets spacing between cells."],
      ],
    },
    {
      component: "TableCell",
      options: [
        ["columnSpan", "number", "1", "Spans multiple columns."],
        ["rowSpan", "number", "1", "Spans multiple rows."],
      ],
    },
  ],
  "resizable-layout": [
    {
      component: "ResizableLayout",
      options: [
        ["label", "string", "required", "Names the resizable group."],
        [
          "direction",
          '"horizontal" | "vertical"',
          '"horizontal"',
          "Sets the resize axis.",
        ],
      ],
    },
    {
      component: "ResizableRegion",
      options: [
        [
          "basis",
          "number | string",
          "Flexible",
          "Sets the initial region size.",
        ],
        ["minSize", "number", "60", "Sets the minimum pixel size."],
        ["maxSize", "number", "None", "Sets the maximum pixel size."],
      ],
    },
    {
      component: "ResizeSplitter",
      options: [
        ["label", "string", "required", "Names the controlled boundary."],
        [
          "orientation",
          '"horizontal" | "vertical"',
          '"vertical"',
          "Sets separator orientation.",
        ],
        ["step", "number", "10", "Sets the keyboard resize increment."],
        ["collapsible", "boolean", "false", "Adds a collapse control."],
      ],
    },
  ],
};
