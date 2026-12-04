export function buttonExampleCode(page) {
  if (
    [
      "menu-buttons",
      "menu-bottom-buttons",
      "split-buttons",
      "split-bottom-buttons",
    ].includes(page)
  ) {
    const split = page.includes("split");
    const bottom = page.includes("bottom");
    const component = split ? "SplitButton" : "MenuButton";
    const label = split ? "Save" : "Options";
    return `---\nimport { ${component}, MenuItem } from 'classijs';\nimport 'classijs/styles.css';\n---\n<${component} label="${label}"${bottom ? ' arrowPosition="bottom"' : ""}>\n  <MenuItem>${split ? "Save as" : "New"}</MenuItem>\n  <MenuItem>${split ? "Save a copy" : "Open"}</MenuItem>\n</${component}>`;
  }
  if (page === "segmented-buttons" || page === "vertical-segmented-buttons") {
    const vertical = page === "vertical-segmented-buttons";
    return `---\nimport { Button, SegmentedButton } from 'classijs';\nimport 'classijs/styles.css';\n---\n<SegmentedButton label="View"${vertical ? ' orientation="vertical"' : ""}>\n  <Button>List</Button>\n  <Button toggle pressed>Cards</Button>\n  <Button>Board</Button>\n</SegmentedButton>`;
  }
  if (page === "toggle-buttons")
    return `---\nimport { Button } from 'classijs';\nimport 'classijs/styles.css';\n---\n<Button toggle>Bold</Button>\n<Button toggle pressed>Preview</Button>`;
  if (page === "left-text-buttons" || page === "right-text-buttons") {
    const side = page.startsWith("left") ? "left" : "right";
    return `---\nimport { Button } from 'classijs';\nimport 'classijs/styles.css';\n---\n<Button textAlign="${side}" style="width: 150px">${side === "left" ? "Previous" : "Next"}</Button>`;
  }
  if (page === "button-links")
    return `---\nimport { Button } from 'classijs';\nimport 'classijs/styles.css';\n---\n<Button href="/docs/getting-started/">Read more</Button>`;
  if (page === "button-count")
    return `---\nimport { Button, ButtonBadge, Icon } from 'classijs';\nimport { faGithub } from '@fortawesome/free-brands-svg-icons';\nimport 'classijs/styles.css';\n---\n<Button href="https://github.com/sercanarga/ClassiJS" size="medium">\n  <Icon icon={faGithub} />\n  Star on GitHub\n  <ButtonBadge>1</ButtonBadge>\n</Button>`;
  const content =
    page === "button-icons"
      ? `<Button aria-label="Add">\n  <svg viewBox="0 0 16 16" aria-hidden="true">\n    <path d="M8 2v12M2 8h12" stroke="currentColor" />\n  </svg>\n</Button>`
      : `<Button size="small">Small</Button>\n<Button size="medium">Medium</Button>\n<Button size="large">Large</Button>`;
  return `---\nimport { Button } from 'classijs';\nimport 'classijs/styles.css';\n---\n${content}`;
}
export const checkboxExampleCode = `---
import { Checkbox } from 'classijs';
import 'classijs/styles.css';
---
<Checkbox>Unchecked</Checkbox>
<Checkbox checked>Checked</Checkbox>
<Checkbox disabled>Disabled</Checkbox>
<Checkbox checked disabled>Checked and disabled</Checkbox>`;
export const radioExampleCode = `---
import { Radio } from 'classijs';
import 'classijs/styles.css';
---
<Radio name="delivery" value="standard">Standard</Radio>
<Radio name="delivery" value="express" checked>Express</Radio>
<Radio name="unavailable" value="first" disabled>Disabled</Radio>
<Radio name="unavailable" value="second" checked disabled>Selected and disabled</Radio>`;
export const formExampleCode = `---
import { Fieldset, Form, TextField } from 'classijs';
import 'classijs/styles.css';
---
<Form labelWidth={97}>
  <Fieldset legend="Contact" collapsible>
    <TextField label="Name:" name="name" />
  </Fieldset>
</Form>`;
export const fieldGroupExampleCode = `---
import {
  Checkbox,
  CheckboxGroup,
  FieldContainer,
  Form,
  NumberField,
  Radio,
  RadioGroup,
} from 'classijs';
import 'classijs/styles.css';
---
<Form labelWidth={100}>
  <FieldContainer label="Size:" gap={6}>
    <NumberField style="width: 50px" aria-label="Width" name="width" value="4" />
    <NumberField style="width: 50px" aria-label="Height" name="height" value="8" />
  </FieldContainer>

  <CheckboxGroup label="Delivery:" columns={2}>
    <Checkbox name="delivery" value="standard">Standard</Checkbox>
    <Checkbox name="delivery" value="express" checked>Express</Checkbox>
  </CheckboxGroup>

  <RadioGroup label="Speed:" columns={2} required>
    <Radio name="speed" value="standard">Standard</Radio>
    <Radio name="speed" value="express" checked>Express</Radio>
  </RadioGroup>
</Form>`;
export const comboBoxExampleCode = `---
import { ComboBox, ComboBoxOption } from 'classijs';
import 'classijs/styles.css';
---
<ComboBox
  label="State"
  name="state"
  value="ca"
  minChars={0}
  typeAhead
  forceSelection
>
  <ComboBoxOption value="ca" meta="CA">California</ComboBoxOption>
  <ComboBoxOption value="co" meta="CO">Colorado</ComboBoxOption>
  <ComboBoxOption value="ny" meta="NY">New York</ComboBoxOption>
</ComboBox>`;
export const tagFieldExampleCode = `---
import { TagField, TagFieldOption } from 'classijs';
import 'classijs/styles.css';
---
<TagField
  label="States"
  name="states"
  values={["ca"]}
  createOnEnter
  filterSelected
>
  <TagFieldOption value="ca">California</TagFieldOption>
  <TagFieldOption value="co">Colorado</TagFieldOption>
  <TagFieldOption value="ny">New York</TagFieldOption>
</TagField>`;
export const thumbnailExampleCode = `---
import { ThumbnailItem, ThumbnailView } from 'classijs';
import { faCalendarDays, faFont, faPalette } from '@fortawesome/free-solid-svg-icons';
import 'classijs/styles.css';
---
<ThumbnailView label="Form field examples">
  <ThumbnailItem href="/text" label="Text Field" icon={faFont} />
  <ThumbnailItem href="/date" label="Date Picker" icon={faCalendarDays} />
  <ThumbnailItem href="/color" label="Color Field" icon={faPalette} />
</ThumbnailView>`;
export function fieldExampleCode(page) {
  if (page === "date-month-picker")
    return `---
import { DatePicker, MonthPicker, Panel } from 'classijs';
import 'classijs/styles.css';
---
<Panel title="Date Picker">
  <DatePicker name="date" value="2026-12-02" />
</Panel>
<Panel title="Month Picker">
  <MonthPicker name="month" value="2026-12" />
</Panel>`;
  if (page === "number-field")
    return `---
import { NumberField, Panel } from 'classijs';
import 'classijs/styles.css';
---
<Panel title="Number fields with spinner" framed padded>
  <NumberField label="Default" name="amount" value="1" min="1" max="125" />
  <NumberField label="With a step of 0.4" name="rate" step="0.4" />
  <NumberField label="Without spinner" name="plain" hideSpinner />
</Panel>`;
  if (page === "field-types")
    return `---
import {
  DateField,
  DisplayField,
  FileField,
  NumberField,
  Panel,
  TextAreaField,
  TextField,
  TimeField,
} from 'classijs';
import 'classijs/styles.css';
---
<Panel title="Form Fields" framed padded>
  <form>
    <TextField label="Text field" name="text" value="Text field value" />
    <TextField label="Password field" name="password" type="password" />
    <FileField label="File upload" name="file" />
    <TextAreaField label="TextArea" name="notes" />
    <DisplayField label="Display field" value="Display field value" />
    <NumberField label="Number field" name="number" value="5" />
    <DateField label="Date Field" name="date" />
    <TimeField label="Time Field" name="time" />
  </form>
</Panel>`;
  if (page === "text-area-field")
    return `---\nimport { TextAreaField } from 'classijs';\nimport 'classijs/styles.css';\n---\n<TextAreaField label="Notes" placeholder="Enter notes" />`;
  if (page === "color-field")
    return `---\nimport { ColorField } from 'classijs';\nimport 'classijs/styles.css';\n---\n<ColorField label="Accent color" name="accent" value="#3366FF" />`;
  if (page === "text-field")
    return `---\nimport { TextField } from 'classijs';\nimport 'classijs/styles.css';\n---\n<TextField label="Name" placeholder="Enter a name" />`;
  return `---\nimport { SelectField } from 'classijs';\nimport 'classijs/styles.css';\n---\n<SelectField label="Priority">\n  <option value="normal">Normal</option>\n  <option value="high">High</option>\n  <option value="low">Low</option>\n</SelectField>`;
}
export function panelExampleCode(page) {
  if (page === "panel-header-position")
    return `---
import { Panel } from 'classijs';
import 'classijs/styles.css';
---
<Panel title="Details" padded headerPosition="right">
  Panel content
</Panel>`;
  const framed = page === "framed-panels";
  return `---
import { Panel, PanelTool } from 'classijs';
import 'classijs/styles.css';
---
<Panel padded${framed ? " framed" : ""}>Panel without a title</Panel>
<Panel title="Title" padded${framed ? " framed" : ""}>Panel content</Panel>
<Panel title="Collapsible" padded collapsible${framed ? " framed" : ""}>
  Collapsible content
</Panel>
<Panel title="Built in Tools" collapsed${framed ? " framed" : ""}>
  <Fragment slot="tools">
    <PanelTool type="pin" />
    <PanelTool type="refresh" />
    <PanelTool type="search" />
    <PanelTool type="save" />
  </Fragment>
</Panel>`;
}

export function layoutExampleCode(page) {
  if (page === "absolute-layout")
    return `---
import { AbsoluteItem, AbsoluteLayout, Panel } from 'classijs';
import 'classijs/styles.css';
---
<AbsoluteLayout label="Positioned panels" minHeight={400}>
  <AbsoluteItem x={50} y={50} width={200} height={100}>
    <Panel title="Panel 1" padded framed>Positioned content</Panel>
  </AbsoluteItem>
</AbsoluteLayout>`;
  if (page === "accordion-layout")
    return `---
import { Accordion, AccordionItem } from 'classijs';
import 'classijs/styles.css';
---
<Accordion label="Account sections" style="width: 280px; height: 170px">
  <AccordionItem id="overview" title="Overview" bodyPadding={10} expanded>
    Details
  </AccordionItem>
  <AccordionItem id="history" title="History" bodyPadding={10}>
    Previous changes
  </AccordionItem>
</Accordion>`;
  if (page === "card-layout")
    return `---
import { Card, CardLayout } from 'classijs';
import 'classijs/styles.css';
---
<CardLayout label="Setup steps" activeId="welcome">
  <Card id="welcome" title="Welcome" active>Step 1</Card>
  <Card id="profile" title="Profile">Step 2</Card>
  <Card id="complete" title="Complete">Step 3</Card>
</CardLayout>`;
  if (page === "card-tabs-layout")
    return `---
import { Tab, TabPanel, Tabs } from 'classijs';
import 'classijs/styles.css';
---
<Tabs id="card-tabs" label="Card layout tabs">
  <Fragment slot="tabs">
    <Tab id="tab-one" selected>Tab 1</Tab>
    <Tab id="tab-two">Tab 2</Tab>
  </Fragment>
  <TabPanel for="tab-one" selected>First card</TabPanel>
  <TabPanel for="tab-two">Second card</TabPanel>
</Tabs>`;
  if (page === "center-layout")
    return `---
import { CenterLayout, Panel } from 'classijs';
import 'classijs/styles.css';
---
<CenterLayout label="Centered content">
  <Panel title="Centered">Content</Panel>
</CenterLayout>`;
  if (page === "fit-layout")
    return `---
import { FitLayout, Panel } from 'classijs';
import 'classijs/styles.css';
---
<FitLayout label="Fitted content" padding={10}>
  <Panel title="Fitted">Content</Panel>
</FitLayout>`;
  if (page === "hbox-layout")
    return `---
import { Button, HBox } from 'classijs';
import 'classijs/styles.css';
---
<HBox label="Actions" gap={5}>
  <Button>One</Button>
  <Button>Two</Button>
</HBox>`;
  if (page === "vbox-layout")
    return `---
import { Button, VBox } from 'classijs';
import 'classijs/styles.css';
---
<VBox label="Steps" gap={5}>
  <Button>One</Button>
  <Button>Two</Button>
</VBox>`;
  if (page === "column-layout")
    return `---
import { Column, ColumnLayout, Panel } from 'classijs';
import 'classijs/styles.css';
---
<ColumnLayout label="Dashboard" columns={3} minColumnWidth={160} gap={5}>
  <Column><Panel title="First">Content</Panel></Column>
  <Column><Panel title="Second">Content</Panel></Column>
  <Column><Panel title="Third">Content</Panel></Column>
</ColumnLayout>`;
  if (page === "border-layout")
    return `---
import { BorderLayout, BorderRegion } from 'classijs';
import 'classijs/styles.css';
---
<BorderLayout label="Workspace" westSize={180} eastSize={140}>
  <BorderRegion position="north" title="Header">Header</BorderRegion>
  <BorderRegion position="west" title="Navigation" collapsible>Navigation</BorderRegion>
  <BorderRegion position="center" title="Content">Content</BorderRegion>
  <BorderRegion position="east" title="Details" collapsible>Details</BorderRegion>
  <BorderRegion position="south" title="Status">Ready</BorderRegion>
</BorderLayout>`;
  if (page === "table-layout")
    return `---
import { Panel, TableCell, TableLayout } from 'classijs';
import 'classijs/styles.css';
---
<TableLayout label="Summary" columns={3} gap={5}>
  <TableCell columnSpan={2}><Panel title="Wide">Content</Panel></TableCell>
  <TableCell rowSpan={2}><Panel title="Tall">Content</Panel></TableCell>
  <TableCell><Panel title="Cell">Content</Panel></TableCell>
  <TableCell><Panel title="Cell">Content</Panel></TableCell>
</TableLayout>`;
  if (page === "resizable-layout")
    return `---
import {
  Panel,
  ResizableLayout,
  ResizableRegion,
  ResizeSplitter,
} from 'classijs';
import 'classijs/styles.css';
---
<ResizableLayout label="Workspace">
  <ResizableRegion basis={180} minSize={100}>
    <Panel title="Navigation">Navigation</Panel>
  </ResizableRegion>
  <ResizeSplitter label="navigation" collapsible />
  <ResizableRegion minSize={160}>
    <Panel title="Content">Content</Panel>
  </ResizableRegion>
</ResizableLayout>`;
  return "";
}

export function treeExampleCode(page) {
  if (page === "json-tree")
    return `---
import { Panel, Tree } from 'classijs';
import nodes from './project-tree.json';
import 'classijs/styles.css';
---
<Panel title="Files">
  <Tree label="Project files" variant="arrows" nodes={nodes} />
</Panel>`;
  return `---
import { Panel, Tree, TreeNode } from 'classijs';
import 'classijs/styles.css';
---
<Panel title="Project files">
  <Tree label="Project files" variant="arrows">
    <TreeNode id="src" label="src" expanded>
      <TreeNode id="components" label="components" expanded>
        <TreeNode id="button" label="Button.astro" />
        <TreeNode id="tabs" label="Tabs.astro" />
        <TreeNode id="tree" label="Tree.astro" />
      </TreeNode>
      <TreeNode id="styles" label="styles">
        <TreeNode id="scss" label="classijs.scss" />
      </TreeNode>
      <TreeNode id="index" label="index.ts" />
    </TreeNode>
    <TreeNode id="package" label="package.json" />
  </Tree>
</Panel>`;
}

export function toolbarExampleCode(page) {
  if (page === "toolbar-menus")
    return `---
import {
  CheckMenuItem,
  MenuButton,
  MenuHeading,
  MenuItem,
  MenuSeparator,
  RadioMenuItem,
  Submenu,
  Toolbar,
} from 'classijs';
import 'classijs/styles.css';
---
<Toolbar label="Application commands">
  <MenuButton label="View">
    <MenuHeading>View</MenuHeading>
    <CheckMenuItem checked>Toolbar</CheckMenuItem>
    <MenuSeparator />
    <RadioMenuItem group="density" checked>Compact</RadioMenuItem>
    <RadioMenuItem group="density">Comfortable</RadioMenuItem>
    <Submenu label="Zoom">
      <MenuItem>100%</MenuItem>
      <MenuItem>125%</MenuItem>
    </Submenu>
  </MenuButton>
</Toolbar>`;
  if (page === "breadcrumb-toolbar")
    return `---
import { Breadcrumb, BreadcrumbItem } from 'classijs';
import 'classijs/styles.css';
---
<Breadcrumb label="Project location">
  <BreadcrumbItem href="/workspace">Workspace</BreadcrumbItem>
  <BreadcrumbItem href="/workspace/src">src</BreadcrumbItem>
  <BreadcrumbItem current>Toolbar.astro</BreadcrumbItem>
</Breadcrumb>`;
  if (page === "status-bar")
    return `---
import { Button, StatusBar } from 'classijs';
import 'classijs/styles.css';
---
<StatusBar status="success">
  All changes saved
  <Fragment slot="actions"><Button>Details</Button></Fragment>
</StatusBar>`;
  if (page === "docked-toolbars")
    return `---
import { Button, Toolbar, ToolbarFill } from 'classijs';
import 'classijs/styles.css';
---
<section class="editor">
  <Toolbar label="Commands" dock="top">
    <Button>Open</Button>
    <Button>Save</Button>
    <ToolbarFill />
    <Button>Preview</Button>
  </Toolbar>
  <main>Editor content</main>
</section>`;
  const overflow = page === "toolbar-overflow";
  return `---
import { Button, Toolbar, ToolbarFill, ToolbarSeparator } from 'classijs';
import 'classijs/styles.css';
---
<Toolbar label="Document commands"${overflow ? ' overflow="menu"' : " reorderable"}>
  <Button>Open</Button>
  <Button>Save</Button>
  <ToolbarSeparator />
  <Button>Print</Button>
  <ToolbarFill />
  <Button>Help</Button>
</Toolbar>`;
}

export function overlayExampleCode(page) {
  if (page.includes("tooltip"))
    return `---
import { Button, Tooltip } from 'classijs';
import 'classijs/styles.css';
---
<Tooltip
  title="More information"
  content="This help stays close to its target."
  position="top"${page === "pointer-tooltips" ? "\n  followPointer" : ""}${page === "closable-tooltips" ? "\n  closable" : ""}
>
  <Button>Show help</Button>
</Tooltip>`;
  if (page === "popovers")
    return `---
import { Button, Popover } from 'classijs';
import 'classijs/styles.css';
---
<Popover label="Record details" title="Record details" position="bottom">
  <Fragment slot="trigger"><Button>Open details</Button></Fragment>
  <p>Interactive content can contain controls and links.</p>
  <Button>Open record</Button>
</Popover>`;
  if (page === "loading-mask")
    return `---
import { LoadingMask, Panel } from 'classijs';
import 'classijs/styles.css';
---
<LoadingMask visible text="Loading...">
  <Panel title="Results"></Panel>
</LoadingMask>`;
  if (page === "progress-bar")
    return `---
import { ProgressBar } from 'classijs';
import 'classijs/styles.css';
---
<ProgressBar value={60} />
<ProgressBar value={35} text="Uploading files" />
<ProgressBar indeterminate label="Waiting for response" />`;
  if (page === "windows")
    return `---
import { Button, Window } from 'classijs';
import 'classijs/styles.css';
---
<Button data-cj-window-open="details-window">Open window</Button>
<Window id="details-window" title="Details" width={260} height={135} draggable resizable>
  Review the details.
  <Fragment slot="footer">
    <Button data-cj-window-close>Close</Button>
  </Fragment>
</Window>`;
  if (page === "message-boxes")
    return `---
import { Button, MessageBox } from 'classijs';
import 'classijs/styles.css';
---
<Button data-cj-window-open="confirm-save">Confirm</Button>
<MessageBox
  id="confirm-save"
  title="Confirm"
  message="Save changes?"
  buttons="ok-cancel"
/>`;
  return `---
import { Toast, ToastRegion } from 'classijs';
import 'classijs/styles.css';
---
<ToastRegion position="bottom-right">
  <Toast title="Saved" status="success" duration={0}>
    All changes were saved.
  </Toast>
</ToastRegion>`;
}
export function advancedFormExampleCode(page) {
  if (page === "multi-select")
    return `---
import { MultiSelect, MultiSelectOption } from 'classijs';
import 'classijs/styles.css';
---
<MultiSelect label="Numbers" name="numbers" values={['3', '4']} minSelections={1} reorderable>
  <MultiSelectOption value="1">One</MultiSelectOption>
  <MultiSelectOption value="2">Two</MultiSelectOption>
  <MultiSelectOption value="3">Three</MultiSelectOption>
  <MultiSelectOption value="4">Four</MultiSelectOption>
</MultiSelect>`;
  if (page === "slider-field")
    return `---
import { SliderField } from 'classijs';
import 'classijs/styles.css';
---
<SliderField label="Volume" name="volume" value={50} min={0} max={100} showValue />`;
  if (page === "rating-field")
    return `---
import { RatingField } from 'classijs';
import 'classijs/styles.css';
---
<RatingField label="Rating" name="rating" value={3} max={5} />`;
  if (page === "repeatable-fields")
    return `---
import { RepeatableField } from 'classijs';
import 'classijs/styles.css';
---
<RepeatableField label="Send to" name="recipients" values={['']} type="email" min={1} max={6} />`;
  if (page === "upload-progress")
    return `---
import { UploadField } from 'classijs';
import 'classijs/styles.css';
---
<UploadField label="Photo" name="photo" accept="image/*" />`;
  if (page === "form-validation")
    return `---
import { Button, Form, Panel, StatusBar, TextField, ValidationSummary } from 'classijs';
import 'classijs/styles.css';
---
<Panel title="Account Registration" framed>
  <Form id="account-form" labelWidth={110} invalidStyle="none" novalidate>
    <TextField label="Email" name="email" type="email" required />
    <StatusBar status="error">
      <ValidationSummary slot="status" for="account-form" variant="status" />
      <Button slot="actions" type="submit">Save</Button>
    </StatusBar>
  </Form>
</Panel>`;
  return `---
import { Button, Fieldset, Form, TextField } from 'classijs';
import 'classijs/styles.css';
---
<Form labelWidth={115} errorTarget="side">
  <Fieldset legend="Account">
    <TextField label="Email" name="email" type="email" required />
    <TextField label="Password" name="password" type="password" required />
  </Fieldset>
  <Button type="submit">Create account</Button>
</Form>`;
}
export const astroExample = `---
import { Button, Tabs, Tab, TabPanel } from 'classijs';
import 'classijs/styles.css';
---
<Button>Save</Button>
<Tabs id="account" label="Account">
  <Fragment slot="tabs">
    <Tab id="profile" selected>Profile</Tab>
    <Tab id="settings">Settings</Tab>
  </Fragment>
  <TabPanel for="profile" selected>Profile content</TabPanel>
  <TabPanel for="settings">Settings content</TabPanel>
</Tabs>`;
