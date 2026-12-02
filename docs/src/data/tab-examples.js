export function tabExample(page) {
  const longContent = [
    "This panel contains enough content to demonstrate scrolling while the tab bar stays in place.",
    "Drag a tab by its label to change its position. The selected panel remains connected to its tab.",
    "The fixed tab cannot be dragged, but other tabs can still be placed on either side of it.",
    "Use the close control on a tab to remove it. When the active tab closes, another available tab is selected.",
    "The button below this panel adds a new tab and opens it. Add several tabs to reveal the scrolling controls.",
    "When the tab bar runs out of space, use its arrows to move through the hidden tabs.",
    "Keyboard users can switch tabs with the arrow keys and reorder them with Alt, Shift and an arrow key.",
    "Each tab keeps its own panel, so switching between tabs does not replace the surrounding page.",
    "The active tab is brought into view automatically when you navigate to it with the keyboard.",
    "You can close the tabs you no longer need and add another whenever you want to continue exploring.",
  ].join("\n\n");
  const variant =
    {
      "plain-tabs": "plain",
      "framed-tabs": "framed",
    }[page] || "";
  const labels =
    page === "ajax-tabs"
      ? ["Local", "Remote"]
      : page === "lazy-tabs"
        ? ["Immediate", "Lazy"]
        : page === "overflow-tabs"
          ? Array.from({ length: 12 }, (_, index) => `Tab ${index + 1}`)
          : page === "reorderable-tabs"
            ? ["Tab 1", "Tab 2", "Tab 3", "Non Reorderable", "Tab 4"]
            : ["Tab 1", "Tab 2", "Tab 3"];
  const items = labels.map((label, index) => ({
    label,
    content:
      page === "reorderable-tabs" && index === 0
        ? "The tabs in this example are reorderable. Drag any tab to change the order."
        : page === "reorderable-tabs" && index === 3
          ? "This tab cannot be moved."
          : page === "reorderable-tabs"
            ? longContent
            : `Content for ${label}.`,
    ...(page === "basic-tabs" && index === 2 ? { disabled: true } : {}),
    ...(page === "basic-tabs" && index === 1 ? { closable: true } : {}),
    ...(page === "advanced-tabs" ? { closable: true } : {}),
    ...(page === "reorderable-tabs" ? { closable: true } : {}),
    ...(page === "reorderable-tabs" && index === 3 ? { fixed: true } : {}),
    ...(page === "lazy-tabs" && index === 1 ? { lazy: true } : {}),
    ...(page === "ajax-tabs" && index === 1 ? { src: "/tab-content.txt" } : {}),
  }));
  return { variant, items };
}

export function tabExampleCode(page) {
  if (page === "icon-tabs") return iconTabsCode;
  const { variant, items } = tabExample(page);
  const props = [
    variant && `variant="${variant}"`,
    page === "position-tabs" && 'position="top"',
    page === "reorderable-tabs" && "reorderable",
    page === "reorderable-tabs" && "addable",
  ]
    .filter(Boolean)
    .join(" ");
  const tabs = items
    .map((item, i) => {
      const attributes = [
        i === 0 && "selected",
        item.disabled && "disabled",
        item.closable && "closable",
        item.closable && `closeLabel="Close ${item.label}"`,
        item.fixed && "reorderable={false}",
      ]
        .filter(Boolean)
        .join(" ");
      return `    <Tab id="demo-tab-${i}"${attributes ? ` ${attributes}` : ""}>${item.label}</Tab>`;
    })
    .join("\n");
  const panels = items
    .map(
      (item, i) =>
        `  <TabPanel for="demo-tab-${i}"${i === 0 ? " selected" : ""}${item.lazy ? " lazy" : ""}${item.src ? ` src="${item.src}" minLoadingTime={1200}` : ""}>${item.content}</TabPanel>`,
    )
    .join("\n");
  const header = page === "header-tabs";
  const markup = `<Tabs id="demo-tabs" label="Example sections"${props ? ` ${props}` : ""}>\n  <Fragment slot="tabs">\n${tabs}\n  </Fragment>\n${panels}\n</Tabs>`;
  return `---\nimport { Tabs, Tab, TabPanel${header ? ", Panel" : ""} } from 'classijs';\nimport 'classijs/styles.css';\n---\n${header ? `<Panel title="Tab Panel">\n${markup}\n</Panel>` : markup}`;
}
const iconTabsCode = `---
import { Tabs, Tab, TabPanel, Icon } from 'classijs';
import { faHouse, faComment, faGear } from '@fortawesome/free-solid-svg-icons';
import 'classijs/styles.css';
---
<Tabs id="icon-tabs" label="Icon-only tabs">
  <Fragment slot="tabs">
    <Tab id="icon-home" label="Home" selected><Icon slot="icon" icon={faHouse} /></Tab>
    <Tab id="icon-messages" label="Messages"><Icon slot="icon" icon={faComment} /></Tab>
    <Tab id="icon-settings" label="Settings" disabled><Icon slot="icon" icon={faGear} /></Tab>
  </Fragment>
  <TabPanel for="icon-home" selected>Home content.</TabPanel>
  <TabPanel for="icon-messages">Messages content.</TabPanel>
  <TabPanel for="icon-settings">Settings content.</TabPanel>
</Tabs>

<Tabs id="labeled-icon-tabs" label="Tabs with icons" variant="plain">
  <Fragment slot="tabs">
    <Tab id="labeled-home" selected><Icon slot="icon" icon={faHouse} />Active Tab</Tab>
    <Tab id="labeled-messages"><Icon slot="icon" icon={faComment} />Inactive Tab</Tab>
    <Tab id="labeled-settings" disabled><Icon slot="icon" icon={faGear} />Disabled Tab</Tab>
  </Fragment>
  <TabPanel for="labeled-home" selected>Home content.</TabPanel>
  <TabPanel for="labeled-messages">Messages content.</TabPanel>
  <TabPanel for="labeled-settings">Settings content.</TabPanel>
</Tabs>`;
