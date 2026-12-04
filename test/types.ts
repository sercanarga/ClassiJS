import {
  createButton,
  createSegmentedButton,
  createSplitter,
  createTabs,
  createAccordion,
  createCardLayout,
  createBorderLayout,
  createResizeSplitter,
  createNumberField,
  createFileField,
  createComboBox,
  createTagField,
  createMultiSelect,
  createSlider,
  createRating,
  createRepeatableField,
  createUploadField,
  createValidationSummary,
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
  initAccordions,
  initCardLayouts,
  initBorderLayouts,
  initResizeSplitters,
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
createAccordion(root)?.setExpanded("overview");
initAccordions(root)();
createCardLayout(root).setActive("welcome");
initCardLayouts(root)();
createBorderLayout(root).setCollapsed("west", true);
initBorderLayouts(root)();
createResizeSplitter(root).resizeBy(10);
initResizeSplitters(root)();
createTreeSearch(root).destroy();
createTree(root).expandAll();
void treeNodes;
initTrees(root)();
createSplitter(button, root).destroy();
createNumberField(root)?.destroy();
createFileField(root)?.destroy();
createComboBox(root)?.query("cal");
createTagField(root)?.setValues(["ca", "co"]);
createMultiSelect(root)?.setValues(["one", "two"]);
createSlider(root)?.setValue(50);
createRating(root)?.setValue(4);
createRepeatableField(root)?.add("team@example.com");
createUploadField(root)?.setProgress(75);
createValidationSummary(root)?.setForm("account-form");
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
