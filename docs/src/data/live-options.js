const toggle = (value = false) => ({ kind: "boolean", value });
const text = (value = "") => ({ kind: "text", value });
const select = (value, choices) => ({ kind: "select", value, choices });
const size = () =>
  select("", [
    ["", "Original"],
    ["small", "Small"],
    ["medium", "Medium"],
    ["large", "Large"],
  ]);
/** @returns {Record<string, {kind: 'boolean' | 'text' | 'select' | 'textarea' | 'number', value: string | boolean, choices?: string[][]}>} */
function configuredOptions(page, component) {
  if (component === "AbsoluteLayout")
    return {
      label: text("Positioned panels"),
      minHeight: { kind: "number", value: "400" },
    };
  if (component === "AbsoluteItem")
    return {
      x: { kind: "number", value: "50" },
      y: { kind: "number", value: "50" },
      width: { kind: "number", value: "200" },
      height: { kind: "number", value: "100" },
    };
  if (component === "Accordion")
    return {
      label: text("Account sections"),
      multiple: toggle(),
      allowCollapse: toggle(),
      class: text(),
    };
  if (component === "AccordionItem")
    return {
      id: text("accordion-overview"),
      title: text("Overview"),
      expanded: toggle(true),
      disabled: toggle(),
      bodyPadding: { kind: "number", value: "10" },
    };
  if (component === "CardLayout")
    return {
      label: text("Setup steps"),
      activeId: select("card-welcome", [
        ["card-welcome", "Welcome"],
        ["card-profile", "Profile"],
        ["card-complete", "Complete"],
      ]),
      controls: toggle(true),
      previousLabel: text("Previous"),
      nextLabel: text("Next"),
      bodyPadding: { kind: "number", value: "15" },
    };
  if (component === "Card")
    return {
      id: text("card-welcome"),
      title: text("Welcome"),
      active: toggle(true),
    };
  if (component === "Stack")
    return {
      label: text("Stacked status"),
      align: select("stretch", [
        ["stretch", "Stretch"],
        ["start", "Start"],
        ["center", "Center"],
        ["end", "End"],
      ]),
      justify: select("stretch", [
        ["stretch", "Stretch"],
        ["start", "Start"],
        ["center", "Center"],
        ["end", "End"],
      ]),
    };
  if (component === "CenterLayout")
    return {
      label: text("Centered content"),
      inline: select("center", [
        ["start", "Start"],
        ["center", "Center"],
        ["end", "End"],
        ["stretch", "Stretch"],
      ]),
      block: select("center", [
        ["start", "Start"],
        ["center", "Center"],
        ["end", "End"],
        ["stretch", "Stretch"],
      ]),
      padding: { kind: "number", value: "0" },
    };
  if (component === "FitLayout")
    return {
      label: text("Fitted content"),
      padding: { kind: "number", value: "10" },
    };
  if (component === "HBox" || component === "VBox")
    return {
      label: text(
        component === "HBox" ? "Horizontal actions" : "Vertical actions",
      ),
      align: select("stretch", [
        ["start", "Start"],
        ["center", "Center"],
        ["end", "End"],
        ["stretch", "Stretch"],
      ]),
      pack: select("start", [
        ["start", "Start"],
        ["center", "Center"],
        ["end", "End"],
        ["between", "Space between"],
        ["around", "Space around"],
        ["evenly", "Space evenly"],
      ]),
      gap: { kind: "number", value: "5" },
      wrap: toggle(),
    };
  if (component === "ColumnLayout")
    return {
      label: text("Responsive columns"),
      columns: { kind: "number", value: "3" },
      minColumnWidth: { kind: "number", value: "140" },
      gap: { kind: "number", value: "5" },
    };
  if (component === "Column") return { span: { kind: "number", value: "1" } };
  if (component === "BorderLayout")
    return {
      label: text("Application regions"),
      westSize: { kind: "number", value: "150" },
      eastSize: { kind: "number", value: "120" },
      northSize: text("auto"),
      southSize: text("auto"),
      collapsedSize: { kind: "number", value: "27" },
      gap: { kind: "number", value: "5" },
    };
  if (component === "BorderRegion")
    return {
      position: select("west", [
        ["north", "North"],
        ["south", "South"],
        ["east", "East"],
        ["west", "West"],
        ["center", "Center"],
      ]),
      title: text("West"),
      collapsible: toggle(true),
      collapsed: toggle(),
      bodyPadding: { kind: "number", value: "10" },
    };
  if (component === "TableLayout")
    return {
      label: text("Table layout"),
      columns: { kind: "number", value: "3" },
      gap: { kind: "number", value: "5" },
    };
  if (component === "TableCell")
    return {
      columnSpan: { kind: "number", value: "2" },
      rowSpan: { kind: "number", value: "1" },
    };
  if (component === "ResizableLayout")
    return {
      label: text("Resizable regions"),
      direction: select("horizontal", [
        ["horizontal", "Horizontal"],
        ["vertical", "Vertical"],
      ]),
    };
  if (component === "ResizableRegion")
    return {
      basis: { kind: "number", value: "180" },
      minSize: { kind: "number", value: "100" },
      maxSize: { kind: "number", value: "320" },
    };
  if (component === "ResizeSplitter")
    return {
      label: text("navigation"),
      orientation: select("vertical", [
        ["vertical", "Vertical"],
        ["horizontal", "Horizontal"],
      ]),
      step: { kind: "number", value: "10" },
      collapsible: toggle(true),
    };
  if (component === "MultiSelect")
    return {
      label: text("Numbers:"),
      name: text("numbers"),
      values: text("3,4,6"),
      minSelections: { kind: "number", value: "1" },
      maxSelections: { kind: "number", value: "5" },
      reorderable: toggle(true),
      required: toggle(),
      disabled: toggle(),
      height: { kind: "number", value: "100" },
    };
  if (component === "MultiSelectOption")
    return { value: text("1"), selected: toggle(), disabled: toggle() };
  if (component === "SliderField")
    return {
      label: text("Sound Effects"),
      name: text("effects"),
      value: { kind: "number", value: "50" },
      min: { kind: "number", value: "0" },
      max: { kind: "number", value: "100" },
      step: { kind: "number", value: "1" },
      showValue: toggle(true),
      disabled: toggle(),
    };
  if (component === "RatingField")
    return {
      label: text("Current rating"),
      name: text("rating"),
      value: { kind: "number", value: "3" },
      max: { kind: "number", value: "5" },
      allowClear: toggle(true),
      disabled: toggle(),
    };
  if (component === "RepeatableField")
    return {
      label: text("Send to"),
      name: text("recipients"),
      values: text("test@example.com"),
      placeholder: text("name@example.com"),
      type: text("email"),
      min: { kind: "number", value: "1" },
      max: { kind: "number", value: "6" },
      disabled: toggle(),
    };
  if (component === "UploadField")
    return {
      label: text("Photo"),
      name: text("photo"),
      buttonLabel: text("Browse"),
      emptyText: text("Select a file"),
      accept: text("image/*"),
      multiple: toggle(),
      required: toggle(),
      progress: { kind: "number", value: "0" },
      disabled: toggle(),
    };
  if (component === "ValidationSummary")
    return {
      for: text("advanced-validation-form"),
      title: text("Form has errors"),
      validText: text("Form is valid"),
      detailsTitle: text("Error Details:"),
    };
  if (component === "Tooltip")
    return {
      content: text(
        page.id === "anchored-tooltips"
          ? "More information"
          : "A simple tooltip",
      ),
      title: text(page.id === "rich-tooltips" ? "Account status" : ""),
      position: select("top", [
        ["top", "Top"],
        ["right", "Right"],
        ["bottom", "Bottom"],
        ["left", "Left"],
      ]),
      followPointer: toggle(page.id === "pointer-tooltips"),
      closable: toggle(page.id === "closable-tooltips"),
      open: toggle(true),
      showDelay: { kind: "number", value: "250" },
      hideDelay: { kind: "number", value: "80" },
      width: text(page.id === "anchored-tooltips" ? "155" : ""),
    };
  if (component === "Popover")
    return {
      label: text("Record details"),
      title: text("Record details"),
      position: select("bottom", [
        ["top", "Top"],
        ["right", "Right"],
        ["bottom", "Bottom"],
        ["left", "Left"],
      ]),
    };
  if (component === "LoadingMask")
    return { visible: toggle(true), text: text("Loading...") };
  if (component === "ProgressBar")
    return {
      value: { kind: "number", value: "60" },
      max: { kind: "number", value: "100" },
      label: text("Progress"),
      text: text(),
      indeterminate: toggle(),
    };
  if (component === "Window")
    return {
      id: text("basic-demo-window"),
      title: text("Details"),
      open: toggle(),
      modal: toggle(),
      closable: toggle(true),
      draggable: toggle(true),
      resizable: toggle(true),
      width: text("260"),
      height: text("135"),
    };
  if (component === "MessageBox")
    return {
      id: text("confirm-message"),
      title: text("Confirm"),
      message: text("Save changes?"),
      type: select("none", [
        ["none", "None"],
        ["info", "Info"],
        ["question", "Question"],
        ["warning", "Warning"],
        ["error", "Error"],
      ]),
      buttons: select("ok-cancel", [
        ["ok", "OK"],
        ["ok-cancel", "OK / Cancel"],
        ["yes-no", "Yes / No"],
        ["yes-no-cancel", "Yes / No / Cancel"],
      ]),
      open: toggle(),
      width: text("250"),
    };
  if (component === "ToastRegion")
    return {
      label: text("Notifications"),
      position: select("bottom-right", [
        ["top-left", "Top left"],
        ["top-right", "Top right"],
        ["bottom-left", "Bottom left"],
        ["bottom-right", "Bottom right"],
      ]),
    };
  if (component === "Toast")
    return {
      title: text("Saved"),
      status: select("success", [
        ["info", "Info"],
        ["success", "Success"],
        ["warning", "Warning"],
        ["error", "Error"],
      ]),
      duration: { kind: "number", value: "0" },
    };
  if (component === "Toolbar")
    return {
      label: text("Document commands"),
      orientation: select("horizontal", [
        ["horizontal", "Horizontal"],
        ["vertical", "Vertical"],
      ]),
      dock: select("", [
        ["", "None"],
        ["top", "Top"],
        ["right", "Right"],
        ["bottom", "Bottom"],
        ["left", "Left"],
      ]),
      overflow: select(page.id === "toolbar-overflow" ? "menu" : "", [
        ["", "Off"],
        ["menu", "Menu"],
        ["scroller", "Scroller"],
      ]),
      reorderable: toggle(page.id === "basic-toolbar"),
    };
  if (component === "Breadcrumb") return { label: text("Project location") };
  if (component === "BreadcrumbItem")
    return { href: text("#workspace"), current: toggle(), disabled: toggle() };
  if (component === "StatusBar")
    return {
      label: text("Status"),
      status: select("ready", [
        ["ready", "Ready"],
        ["busy", "Busy"],
        ["success", "Success"],
        ["warning", "Warning"],
        ["error", "Error"],
      ]),
    };
  if (component === "CheckMenuItem")
    return { checked: toggle(true), disabled: toggle() };
  if (component === "RadioMenuItem")
    return { group: text("density"), checked: toggle(), disabled: toggle() };
  if (component === "Submenu")
    return { label: text("Zoom"), disabled: toggle() };
  if (component === "Tree")
    return {
      label: text(
        page.id === "json-tree"
          ? "Project files loaded from JSON"
          : "Project files",
      ),
      variant: select(page.id === "json-tree" ? "arrows" : "lines", [
        ["lines", "Lines"],
        ["no-lines", "No lines"],
        ["arrows", "Arrows"],
      ]),
      singleExpand: toggle(),
      checkPropagation: select("none", [
        ["none", "None"],
        ["up", "Up"],
        ["down", "Down"],
        ["both", "Both"],
      ]),
      class: text(),
    };
  if (component === "TreeNode")
    return {
      id: text(page.id === "json-tree" ? "json-src" : "lines-src"),
      label: text("src"),
      expanded: toggle(true),
      selected: toggle(),
      disabled: toggle(),
      leaf: toggle(),
      checked: select("none", [
        ["none", "Not checkable"],
        ["false", "Unchecked"],
        ["true", "Checked"],
        ["mixed", "Mixed"],
      ]),
    };
  if (component === "ThumbnailView")
    return { label: text("Form field examples") };
  if (component === "ThumbnailItem")
    return {
      href: text("#text"),
      label: text("Text Field"),
      icon: select("font", [
        ["font", "Text"],
        ["calendar", "Calendar"],
        ["palette", "Palette"],
      ]),
      current: toggle(),
    };
  if (component === "Button")
    return {
      size: size(),
      disabled: toggle(),
      toggle: toggle(page.id === "toggle-buttons"),
      pressed: toggle(),
      iconPosition: select("left", [
        ["left", "Left"],
        ["top", "Top"],
        ["right", "Right"],
        ["bottom", "Bottom"],
      ]),
      textAlign: select(
        page.id === "left-text-buttons"
          ? "left"
          : page.id === "right-text-buttons"
            ? "right"
            : "center",
        [
          ["left", "Left"],
          ["center", "Center"],
          ["right", "Right"],
        ],
      ),
      ...(["button-links", "button-count"].includes(page.id)
        ? {}
        : {
            type: select("button", [
              ["button", "Button"],
              ["submit", "Submit"],
              ["reset", "Reset"],
            ]),
          }),
    };
  if (component === "MenuButton" || component === "SplitButton")
    return {
      label: text(component === "MenuButton" ? "Options" : "Save"),
      size: size(),
      disabled: toggle(),
      arrowPosition: select(page.id.includes("bottom") ? "bottom" : "right", [
        ["right", "Right"],
        ["bottom", "Bottom"],
      ]),
      iconPosition: select("left", [
        ["left", "Left"],
        ["top", "Top"],
        ["right", "Right"],
        ["bottom", "Bottom"],
      ]),
      textAlign: select("center", [
        ["left", "Left"],
        ["center", "Center"],
        ["right", "Right"],
      ]),
      ...(component === "SplitButton"
        ? { toggle: toggle(), pressed: toggle() }
        : {}),
    };
  if (component === "SegmentedButton")
    return {
      label: text("Example group"),
      orientation: select(
        page.id === "vertical-segmented-buttons" ? "vertical" : "horizontal",
        [
          ["horizontal", "Horizontal"],
          ["vertical", "Vertical"],
        ],
      ),
      allowToggle: toggle(true),
      allowMultiple: toggle(),
      allowDepress: toggle(),
      disabled: toggle(),
    };
  if (component === "Tabs")
    return {
      addable: toggle(page.id === "reorderable-tabs"),
      label: text(
        page.id === "icon-tabs" ? "Icon-only tabs" : "Example sections",
      ),
      position: select("top", [
        ["top", "Top"],
        ["right", "Right"],
        ["bottom", "Bottom"],
        ["left", "Left"],
      ]),
      variant: select(
        page.id === "plain-tabs"
          ? "plain"
          : page.id === "framed-tabs"
            ? "framed"
            : "",
        [
          ["", "Default"],
          ["plain", "Plain"],
          ["framed", "Framed"],
        ],
      ),
    };
  if (component === "Tab")
    return {
      selected: toggle(true),
      disabled: toggle(),
      closable: toggle(),
      closeLabel: text("Close tab"),
      label: text(page.id === "icon-tabs" ? "Home" : ""),
    };
  if (component === "TabPanel") return { selected: toggle(true) };
  if (component === "Panel")
    return {
      title: text(page.id === "panel-header-position" ? "Panel" : "Title"),
      padded: toggle(true),
      collapsible: toggle(),
      collapsed: toggle(),
      framed: toggle(page.id === "framed-panels"),
      headerPosition: select("top", [
        ["top", "Top"],
        ["right", "Right"],
        ["bottom", "Bottom"],
        ["left", "Left"],
      ]),
    };
  if (component === "PanelTool")
    return {
      type: select("pin", [
        ["pin", "Pin"],
        ["refresh", "Refresh"],
        ["search", "Search"],
        ["save", "Save"],
      ]),
      label: text("Pin"),
      disabled: toggle(),
    };
  if (component === "Form")
    return {
      labelWidth: text("97"),
      errorTarget: select("none", [
        ["none", "None"],
        ["side", "Side"],
      ]),
      invalidStyle: select("field", [
        ["field", "Field"],
        ["none", "None"],
      ]),
    };
  if (component === "FieldContainer")
    return {
      label: text("Size:"),
      direction: select("horizontal", [
        ["horizontal", "Horizontal"],
        ["vertical", "Vertical"],
      ]),
      wrap: toggle(),
      gap: text("6"),
      disabled: toggle(),
      class: text(),
    };
  if (component === "CheckboxGroup" || component === "RadioGroup")
    return {
      label: text("Delivery:"),
      columns: { kind: "number", value: "2" },
      direction: select("horizontal", [
        ["horizontal", "Horizontal"],
        ["vertical", "Vertical"],
      ]),
      required: toggle(component === "RadioGroup"),
      disabled: toggle(),
      errorMessage: text(
        component === "RadioGroup"
          ? "Choose a delivery method."
          : "Choose an option.",
      ),
    };
  if (component === "ComboBox")
    return {
      label: text("Local data"),
      name: text("localState"),
      value: text("ca"),
      placeholder: text("Choose a state"),
      editable: toggle(true),
      forceSelection: toggle(),
      minChars: { kind: "number", value: "0" },
      typeAhead: toggle(true),
      queryMode: select("local", [
        ["local", "Local"],
        ["remote", "Remote"],
      ]),
      queryDelay: { kind: "number", value: "0" },
      source: text(),
      queryParam: text("q"),
      displayKey: text("label"),
      valueKey: text("value"),
      metaKey: text("meta"),
      descriptionKey: text("description"),
      match: select("startsWith", [
        ["startsWith", "Starts with"],
        ["contains", "Contains"],
      ]),
      optionLayout: select("text", [
        ["text", "Text"],
        ["detailed", "Detailed"],
      ]),
      loadingText: text("Loading..."),
      noResultsText: text("No matches"),
      disabled: toggle(),
      required: toggle(),
      class: text(),
    };
  if (component === "ComboBoxOption")
    return {
      value: text("al"),
      meta: text("AL"),
      description: text("The Heart of Dixie"),
      disabled: toggle(),
      selected: toggle(),
    };
  if (component === "TagField")
    return {
      label: text("Select state(s)"),
      name: text("states"),
      values: text("ca"),
      placeholder: text("Choose states"),
      editable: toggle(true),
      readOnly: toggle(),
      createOnEnter: toggle(),
      createOnBlur: toggle(),
      filterSelected: toggle(true),
      minChars: { kind: "number", value: "0" },
      queryMode: select("local", [
        ["local", "Local"],
        ["remote", "Remote"],
      ]),
      queryDelay: { kind: "number", value: "0" },
      source: text(),
      queryParam: text("q"),
      displayKey: text("label"),
      valueKey: text("value"),
      match: select("startsWith", [
        ["startsWith", "Starts with"],
        ["contains", "Contains"],
      ]),
      maxTags: { kind: "number", value: "" },
      stacked: toggle(),
      removable: toggle(true),
      loadingText: text("Loading..."),
      noResultsText: text("No matches"),
      disabled: toggle(),
      required: toggle(),
      class: text(),
    };
  if (component === "TagFieldOption")
    return {
      value: text("al"),
      description: text("The Heart of Dixie"),
      disabled: toggle(),
      selected: toggle(),
    };
  if (component === "Fieldset")
    return {
      legend: text("Contact"),
      collapsible: toggle(true),
      collapsed: toggle(),
      checkboxToggle: toggle(),
      checkboxName: text("contactEnabled"),
      checkboxValue: text("on"),
      disabled: toggle(),
    };
  if (component === "Checkbox" || component === "Radio")
    return {
      checked: toggle(),
      disabled: toggle(),
      name: text(component === "Radio" ? "delivery" : ""),
      value: text(component === "Radio" ? "standard" : "on"),
      required: toggle(),
    };
  if (component === "NumberField")
    return {
      label: text(page.id === "number-field" ? "Default" : "Number field"),
      name: text(page.id === "number-field" ? "basic" : "number"),
      value: text(page.id === "number-field" ? "1" : "5"),
      min: text(page.id === "number-field" ? "1" : "0"),
      max: text(page.id === "number-field" ? "125" : "50"),
      step: text("1"),
      hideSpinner: toggle(),
      disabled: toggle(),
      required: toggle(),
    };
  if (component === "DatePicker")
    return {
      value: text("2026-12-02"),
      viewDate: text("2026-12-02"),
      today: text("2026-12-02"),
      min: text(),
      max: text(),
      name: text("date"),
      showToday: toggle(true),
      disabled: toggle(),
      label: text("Choose a date"),
      locale: text("en-US"),
    };
  if (component === "MonthPicker")
    return {
      value: text(),
      name: text("month"),
      showButtons: toggle(true),
      disabled: toggle(),
      label: text("Choose a month"),
      locale: text("en-US"),
    };
  if (component === "ColorPicker")
    return {
      value: text("#3366FF"),
      name: text("accent"),
      disabled: toggle(),
      label: text("Choose a color"),
      columns: { kind: "number", value: "8" },
      allowReselect: toggle(),
    };
  if (component === "ColorSelector")
    return {
      value: text("#3366FF"),
      disabled: toggle(),
      label: text("Accent color details"),
    };
  if (component === "FileField")
    return {
      label: text("File upload"),
      buttonLabel: text(page.id === "field-types" ? "Browse..." : "Browse"),
      emptyText: text(),
      name: text("file"),
      accept: text(),
      multiple: toggle(),
      disabled: toggle(),
    };
  if (component === "DisplayField")
    return { label: text("Display field"), value: text("Display field value") };
  if (component === "DateField" || component === "TimeField")
    return {
      label: text(component === "DateField" ? "Date Field" : "Time Field"),
      name: text(component === "DateField" ? "date" : "time"),
      value: text(),
      min: text(component === "DateField" ? "" : "01:30"),
      max: text(component === "DateField" ? "" : "21:15"),
      ...(component === "DateField"
        ? {
            today: text("2026-12-02"),
            showToday: toggle(true),
            locale: text("en-US"),
          }
        : {
            step: text("60"),
            increment: { kind: "number", value: "15" },
            pickerMaxHeight: { kind: "number", value: "300" },
          }),
      disabled: toggle(),
    };
  if (
    component === "TextField" ||
    component === "TextAreaField" ||
    component === "SelectField" ||
    component === "ColorField"
  )
    return {
      label: text(
        component === "TextField"
          ? page.id === "field-types"
            ? "Text field"
            : "Name"
          : component === "TextAreaField"
            ? "Notes"
            : component === "SelectField"
              ? "Priority"
              : "Accent color",
      ),
      name: text(),
      value: text(
        component === "SelectField"
          ? "normal"
          : component === "ColorField"
            ? "#3366FF"
            : "",
      ),
      disabled: toggle(),
      ...(component !== "ColorField" ? { required: toggle() } : {}),
      ...(component === "TextField" || component === "TextAreaField"
        ? {
            placeholder: text(
              component === "TextAreaField" ? "Enter notes" : "Enter a name",
            ),
          }
        : {}),
    };
  if (component === "CodeBlock")
    return {
      ...(page.id !== "code-block-editable"
        ? { lineNumbers: toggle(page.id === "code-block-numbered") }
        : {}),
      wrap: toggle(page.id === "code-block-wrapped"),
      copy: toggle(true),
      ...(page.id === "code-block-editable"
        ? { label: text("Code editor") }
        : {}),
    };
  return {};
}

/** @returns {Record<string, {kind: 'boolean' | 'text' | 'select' | 'textarea' | 'number', value: string | boolean, choices?: string[][], auto?: boolean}>} */
export function liveOptions(page, component, rows) {
  const configured = configuredOptions(page, component);
  for (const [name, type, defaultValue] of rows) {
    if (configured[name]) {
      if (type === "number" && configured[name].kind === "text")
        configured[name] = { ...configured[name], kind: "number" };
      continue;
    }
    let kind =
      type === "boolean" ? "boolean" : type === "number" ? "number" : "text";
    let value =
      kind === "boolean"
        ? defaultValue === "true"
        : defaultValue === "None" || defaultValue === "required"
          ? ""
          : defaultValue.replace(/^"|"$/g, "");
    let choices;
    if (type.includes("|") && type.includes('"')) {
      const values = [...type.matchAll(/"([^"]+)"/g)].map((match) => match[1]);
      if (values.length) {
        kind = "select";
        choices = values.map((entry) => [entry, entry]);
        if (!values.includes(value)) value = values[0];
      }
    }
    if (component === "CodeBlock" && name === "code") {
      kind = "textarea";
      value = "";
    }
    if (component === "Icon" && name === "icon") {
      kind = "textarea";
      value = "";
    }
    configured[name] = { kind, value, choices, auto: true };
  }
  return configured;
}
