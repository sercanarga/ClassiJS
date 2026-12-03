# ClassiJS Work List

This list tracks the public component surface and the order in which the remaining component groups will be developed. Source comparison material and visual reference tooling stay local and are not part of the repository.

## Delivery standard

Every component group must include:

- Astro-first composition with native HTML semantics
- Keyboard and screen-reader behavior
- Responsive layouts at narrow and wide widths
- Hover, focus, active, selected, open, loading and disabled states where relevant
- Public options and style tokens without configuration-object APIs
- Gallery pages with live examples and Astro source
- Unit, interaction, type and documentation tests
- Local visual review for every documented state

## Available now

- [x] Buttons, links, toggles, split buttons and segmented buttons
- [x] Button menus and menu popups used by button examples
- [x] Tabs, positions, overflow, closing, reordering, lazy and remote panels
- [x] Panels, panel tools, collapsing and header positions
- [x] Text, text area, number, file, date, time and display fields
- [x] Responsive forms and collapsible or checkbox-controlled fieldsets
- [x] Checkbox, radio, select and color controls
- [x] Date, month, color and detailed color pickers
- [x] Basic trees, JSON data, selection and checkbox states
- [x] Thumbnail views
- [x] Code blocks
- [x] Shared icons, search, splitter and basic toolbar primitives

## 1. Menus and toolbars

Completed.

- [x] Menu surface
- [x] Menu heading and separator
- [x] Checkable menu item
- [x] Radio menu item group
- [x] Nested submenu
- [x] Menu scrolling and viewport collision handling
- [x] Horizontal, vertical and docked toolbars
- [x] Reorderable toolbar items
- [x] Toolbar separator, spacer and fill
- [x] Toolbar overflow menu
- [x] Breadcrumb
- [x] Status bar

Examples:

- [x] Basic Toolbar
- [x] Docked Toolbar
- [x] Breadcrumb Toolbar
- [x] Toolbar Overflow
- [x] Toolbar with Menus
- [x] Status Bar

## 2. Feedback and overlays

Completed.

- [x] Anchored tooltip
- [x] Pointer-following tooltip
- [x] Rich-content tooltip
- [x] Closable tooltip
- [x] Popover positioning and collision handling
- [x] Loading mask
- [x] Progress bar
- [x] Window and modal window
- [x] Draggable and resizable window
- [x] Message box and confirmation dialog
- [x] Toast notifications

## 3. Form composition and advanced inputs

In progress.

- [x] Form and fieldset composition
- [ ] Field container and grouped labels
- [ ] Checkbox group
- [ ] Radio group
- [ ] Local ComboBox
- [ ] Remote ComboBox
- [ ] Custom option template
- [ ] Tag field
- [ ] Multi-select and item selector
- [ ] Slider and slider field
- [ ] Rating field
- [ ] Validation messages and error summary
- [ ] Repeatable fields
- [ ] File upload states and progress

Recipes:

- [ ] Login form
- [ ] Contact form
- [ ] Registration form
- [ ] Checkout form
- [ ] Multi-column responsive form

## 4. Layout and container primitives

- [ ] Stack and card layout
- [ ] Accordion
- [ ] Center and fit containers
- [ ] Horizontal and vertical box layouts
- [ ] Responsive column layout
- [ ] Border layout with collapsible regions
- [ ] Table-style layout
- [ ] Resizable regions and splitters

Fixed pixel positioning will not be exposed as a primary layout API. Equivalent examples will use modern CSS layout primitives.

## 5. Data views and selection

- [ ] Data view
- [ ] List view
- [ ] Single and multiple selection
- [ ] Empty, loading and error states
- [ ] Sorting and filtering controls
- [ ] Item keyboard navigation
- [ ] Virtualized item rendering

## 6. Grid foundation

- [ ] Basic data grid
- [ ] Column definitions and renderers
- [ ] Sorting and multiple sorting
- [ ] Single, multiple and checkbox row selection
- [ ] Row numbers
- [ ] Grouped column headers
- [ ] Grouped rows
- [ ] Paging toolbar
- [ ] Progress and sliding pager variants
- [ ] Cell editing
- [ ] Row editing
- [ ] Row expansion
- [ ] Action column
- [ ] Property grid

## 7. Advanced data interaction

- [ ] Grid filtering and filter bar
- [ ] Locked columns
- [ ] Column reconfiguration
- [ ] Infinite and virtualized grid
- [ ] Cell widgets
- [ ] Row widgets
- [ ] Grid export contract
- [ ] Drag source and drop target primitives
- [ ] Constrained drag, handles, proxies and groups
- [ ] Drag between lists, trees and grids

## 8. Advanced trees

- [ ] Filtered tree
- [ ] Check tree
- [ ] Tristate tree
- [ ] Heterogeneous nodes
- [ ] Reorderable tree
- [ ] Transfer between two trees
- [ ] Flat-data tree adapter
- [ ] Tree list
- [ ] Tree grid
- [ ] Virtualized large tree

Tree data examples use JSON. XML-specific examples are not part of the public API.

## 9. Compact data visualization

- [ ] Linear gauge
- [ ] Circular gauge
- [ ] Needle gauge
- [ ] Sparkline
- [ ] Progress ring

## 10. Application recipes

- [ ] Account form
- [ ] Horizontal account form
- [ ] Login screen
- [ ] Password reset screen
- [ ] Master-detail layout
- [ ] Search results layout

These are compositions of public ClassiJS components, not separate runtime primitives.

## Deferred

The following areas are intentionally outside the current UI-kit sequence:

- Full calendar and scheduling system
- Full charting and drawing engine
- Pivot tables
- Navigation-tab and side-navigation-tab variants
- Rich-text editor integrations
- Vendor-specific RPC and enterprise transport layers
- QR scanning and camera workflows
- Signature capture
- Framework-level data binding

They can be evaluated as independent packages after the core component library is complete.
