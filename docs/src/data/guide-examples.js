export const overviewExample = `---
import { Button } from 'classijs';
---

<Button type="submit">Save changes</Button>`;

export const layoutExample = `---
import 'classijs/styles.css';
---

<html lang="en">
  <body>
    <slot />
  </body>
</html>`;

export const installCheckExample = `---
import { Button } from 'classijs';
---

<Button>Hello</Button>`;

export const firstPageExample = `---
import { Button, Checkbox, Panel, TextField } from 'classijs';
---

<Panel title="Profile" padded>
  <form method="post">
    <TextField label="Name" name="name" required />
    <TextField label="Email" name="email" type="email" required />
    <Checkbox name="updates">Email me product updates</Checkbox>
    <Button type="submit">Save changes</Button>
  </form>
</Panel>`;

export const tabsExample = `---
import { Tab, TabPanel, Tabs } from 'classijs';
---

<Tabs id="account" label="Account settings">
  <Fragment slot="tabs">
    <Tab id="profile" selected>Profile</Tab>
    <Tab id="security">Security</Tab>
  </Fragment>

  <TabPanel for="profile" selected>
    Profile settings
  </TabPanel>
  <TabPanel for="security">
    Security settings
  </TabPanel>
</Tabs>`;
