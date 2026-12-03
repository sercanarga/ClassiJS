import {
  createButton,
  createSegmentedButton,
  createSplitter,
  createTabs,
  createNumberField,
  createFileField,
  createComboBox,
  createTagField,
  createFieldContainer,
  createChoiceGroup,
  createDatePicker,
  createMonthPicker,
  createColorPicker,
  createColorSelector,
  createColorField,
  createTemporalField,
  createTreeSearch,
  createTree,
  initButtons,
  initTabs,
  initColorPickers,
  initColorSelectors,
  initColorFields,
  initFieldContainers,
  initChoiceGroups,
  initComboBoxes,
  initTagFields,
  initTrees,
  createToolbar,
  initToolbars,
  createTooltip,
  initTooltips,
  createPopover,
  initPopovers,
  createWindow,
  initWindows,
  createToast,
  showToast,
  initToasts,
} from "classijs/core";
import type { TreeNodeData } from "classijs";

const treeNodes: TreeNodeData[] = [
  { id: "src", label: "src", children: [{ id: "tree", label: "Tree.astro" }] },
];

const root = document.createElement("div");
const button = document.createElement("button");
createButton(button)?.setPressed(true, { notify: false });
createSegmentedButton(root)?.setPressed([0, 2]);
initButtons(root)();
const cleanup: () => void = initTabs(root);
const tabs = createTabs(root);
tabs.select(button, { focus: true });
tabs.refresh();
tabs.destroy();
createTreeSearch(root).destroy();
createTree(root).expandAll();
void treeNodes;
initTrees(root)();
createSplitter(button, root).destroy();
createNumberField(root)?.destroy();
createFileField(root)?.destroy();
createComboBox(root)?.query("cal");
createTagField(root)?.setValues(["ca", "co"]);
createFieldContainer(root)?.setDisabled(false);
createChoiceGroup(root)?.setValue(["express"]);
createTemporalField(root)?.destroy();
createDatePicker(root)?.setValue("2026-12-02");
createMonthPicker(root)?.setValue("2026-12");
createColorPicker(root)?.setValue("#3366FF");
createColorSelector(root)?.setValue("#3366FF");
createColorField(root)?.setValue("#3366FF");
initColorPickers(root)();
initColorSelectors(root)();
initColorFields(root)();
initFieldContainers(root)();
initChoiceGroups(root)();
initComboBoxes(root)();
initTagFields(root)();
createToolbar(root)?.refresh();
initToolbars(root)();
createTooltip(root)?.show();
initTooltips(root)();
createPopover(root)?.open();
initPopovers(root)();
createWindow(root)?.open();
initWindows(root)();
createToast(root)?.refresh();
showToast({ title: "Saved", status: "success", duration: 0 });
initToasts(root)();
cleanup();
