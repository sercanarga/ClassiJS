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
