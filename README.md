# ClassiJS

**You already know it.**

ClassiJS is an open-source Astro component library for application interfaces. It provides compact controls, native HTML behavior, responsive layouts and a consistent visual system without application-side initialization code.

[Documentation](https://classijs.dev/docs/overview/) · [Components](https://classijs.dev/docs/components/) · [Getting started](https://classijs.dev/docs/getting-started/) · [Source](https://github.com/sercanarga/ClassiJS)

![ClassiJS component library](./public/social-card.png)

> ClassiJS is in active development. The package is not published to npm yet and its API may change before the first release.

## Installation

Until the first npm release, build ClassiJS from a local checkout:

```sh
git clone https://github.com/sercanarga/ClassiJS.git
cd ClassiJS
npm ci
npm run build:lib
```

Install the checkout in an Astro project:

```sh
npm install /absolute/path/to/ClassiJS
```

Import the stylesheet once in the shared layout:

```astro
---
import "classijs/styles.css";
---
```

## Usage

Components render their initial markup on the server. Interactive controls include their own client behavior.

```astro
---
import { Button, Panel, SelectField, TextField } from "classijs";
---

<form>
  <Panel title="Account" padded>
    <TextField label="Name" name="name" autocomplete="name" required />

    <SelectField label="Role" name="role">
      <option value="member">Member</option>
      <option value="admin">Administrator</option>
    </SelectField>

    <Button type="submit">Save changes</Button>
  </Panel>
</form>
```

Native attributes such as `name`, `value`, `required`, `disabled`, `autocomplete` and `aria-*` pass through to the rendered element.

## Components

- Buttons, menus and segmented controls
- Text, number, date, time, color and select fields
- Tabs with overflow, closing, reordering and remote content
- Panels, toolbars, splitters and disclosures
- Trees, thumbnail views and code blocks
- Font Awesome compatible icons

![ClassiJS component gallery](./public/readme/components.png)

![ClassiJS tree components](./public/readme/trees.png)

Live examples, options, style controls and Astro source are available in the [component documentation](https://classijs.dev/docs/components/).

## Styling

ClassiJS ships compiled CSS and SCSS sources. Colors can be customized with CSS properties on the root or a local wrapper.

```css
.account-actions {
  --cj-button-background: #dceaf6;
  --cj-button-color: #15395b;
  --cj-button-border-color: #7199b9;
}
```

## Development

ClassiJS requires Astro 7.4 or newer and Node.js 22.23.4 or newer.

```sh
npm ci
npm run dev
```

Before submitting a change, run:

```sh
npm run format:check
npm run check
npm test
npm run test:astro
npm run test:docs
```

The `main` branch is deployed to [classijs.dev](https://classijs.dev/) through GitHub Pages.

## License

ClassiJS is available under the [MIT License](LICENSE). Third-party notices are listed in [NOTICE.md](NOTICE.md).
