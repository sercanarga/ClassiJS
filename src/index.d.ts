export interface TabSelectionOptions {
  focus?: boolean;
  notify?: boolean;
  scroll?: boolean;
}

export interface AccordionController {
  setExpanded(
    target: string | HTMLElement,
    expanded?: boolean,
    options?: { notify?: boolean },
  ): boolean;
  refresh(): void;
  destroy(): void;
}
export declare function createAccordion(
  root: HTMLElement,
): AccordionController | undefined;
export declare function initAccordions(root?: ParentNode): () => void;

export interface CardLayoutController {
  setActive(
    target: string | number | HTMLElement,
    options?: { notify?: boolean },
  ): boolean;
  next(): boolean;
  previous(): boolean;
  readonly activeCard: HTMLElement | null;
  destroy(): void;
}
export declare function createCardLayout(
  root: HTMLElement,
): CardLayoutController;
export declare function initCardLayouts(root?: ParentNode): () => void;

export interface BorderLayoutController {
  setCollapsed(
    position: "north" | "south" | "east" | "west" | "center",
    collapsed: boolean,
    notify?: boolean,
  ): boolean;
  destroy(): void;
}
export declare function createBorderLayout(
  root: HTMLElement,
): BorderLayoutController;
export declare function initBorderLayouts(root?: ParentNode): () => void;

export interface ResizeSplitterController {
  resizeBy(delta: number, notify?: boolean): boolean;
  setCollapsed(collapsed: boolean): boolean;
  destroy(): void;
}
export declare function createResizeSplitter(
  splitter: HTMLElement,
): ResizeSplitterController;
export declare function initResizeSplitters(root?: ParentNode): () => void;

export interface ButtonController {
  setPressed(pressed: boolean, options?: { notify?: boolean }): boolean;
  destroy(): void;
}
export interface SegmentedButtonController {
  setPressed(indexes: number | number[], options?: { notify?: boolean }): void;
  destroy(): void;
}
export declare function createButton(
  button: HTMLButtonElement,
): ButtonController | undefined;
export declare function createSegmentedButton(
  root: HTMLElement,
): SegmentedButtonController | undefined;
export declare function initButtons(root?: ParentNode): () => void;

export interface TabsController {
  select(tab: HTMLElement, options?: TabSelectionOptions): boolean;
  refresh(): void;
  destroy(): void;
}

export declare function createTabs(list: HTMLElement): TabsController;
export declare function initTabs(root?: ParentNode): () => void;

export interface TreeSearchController {
  refresh(): void;
  syncCurrent(href?: string | URL): HTMLAnchorElement | null;
  destroy(): void;
}
export declare function createTreeSearch(
  root: HTMLElement,
): TreeSearchController;
export interface TreeController {
  select(
    row: HTMLElement,
    options?: { focus?: boolean; notify?: boolean },
  ): boolean;
  expandAll(): void;
  collapseAll(): void;
  destroy(): void;
}
export declare function createTree(root: HTMLElement): TreeController;
export declare function initTrees(root?: ParentNode): () => void;
export declare function createSplitter(
  button: HTMLButtonElement,
  panel: HTMLElement,
): { destroy(): void };
export declare function createSelectField(
  root: HTMLElement,
): { destroy(): void } | undefined;
export declare function initSelectFields(root?: ParentNode): () => void;
export interface ComboBoxController {
  open(): void;
  close(): void;
  query(value: string): void;
  value(): string;
  setValue(value: string, options?: { notify?: boolean }): boolean;
  validate(): boolean;
  setDisabled(disabled: boolean): void;
  destroy(): void;
}
export declare function createComboBox(
  root: HTMLElement,
): ComboBoxController | undefined;
export declare function initComboBoxes(root?: ParentNode): () => void;
export interface TagFieldController {
  open(): void;
  close(): void;
  query(value: string): void;
  values(): string[];
  setValues(values: string | string[], options?: { notify?: boolean }): void;
  add(
    value: string,
    label?: string,
    options?: { notify?: boolean; keepOpen?: boolean },
  ): boolean;
  remove(value: string, options?: { notify?: boolean }): boolean;
  clear(options?: { notify?: boolean }): void;
  validate(): boolean;
  setDisabled(disabled: boolean): void;
  destroy(): void;
}
export declare function createTagField(
  root: HTMLElement,
): TagFieldController | undefined;
export declare function initTagFields(root?: ParentNode): () => void;
export interface MultiSelectController {
  values(): string[];
  setValues(values: string | string[], options?: { notify?: boolean }): void;
  clear(): void;
  validate(): boolean;
  destroy(): void;
}
export declare function createMultiSelect(
  root: HTMLElement,
): MultiSelectController | null;
export declare function initMultiSelects(root?: ParentNode): () => void;
export interface SliderController {
  value(): number;
  setValue(value: number, options?: { notify?: boolean }): void;
  destroy(): void;
}
export declare function createSlider(
  root: HTMLElement,
): SliderController | null;
export declare function initSliders(root?: ParentNode): () => void;
export interface RatingController extends SliderController {}
export declare function createRating(
  root: HTMLElement,
): RatingController | null;
export declare function initRatings(root?: ParentNode): () => void;
export interface RepeatableFieldController {
  values(): string[];
  add(value?: string): boolean;
  remove(index: number): boolean;
  destroy(): void;
}
export declare function createRepeatableField(
  root: HTMLElement,
): RepeatableFieldController | null;
export declare function initRepeatableFields(root?: ParentNode): () => void;
export interface UploadFieldController {
  progress(): number;
  setProgress(value: number, options?: { notify?: boolean }): void;
  reset(): void;
  destroy(): void;
}
export declare function createUploadField(
  root: HTMLElement,
): UploadFieldController | null;
export declare function initUploadFields(root?: ParentNode): () => void;
export interface ValidationSummaryController {
  validate(): boolean;
  setForm(id: string): boolean;
  destroy(): void;
}
export declare function createValidationSummary(
  root: HTMLElement,
): ValidationSummaryController | null;
export declare function initValidationSummaries(root?: ParentNode): () => void;
export declare function createNumberField(
  root: HTMLElement,
): { destroy(): void } | undefined;
export declare function initNumberFields(root?: ParentNode): () => void;
export declare function createFileField(
  root: HTMLElement,
): { destroy(): void } | undefined;
export declare function initFileFields(root?: ParentNode): () => void;
export interface FieldsetController {
  setCollapsed(collapsed: boolean, options?: { notify?: boolean }): boolean;
  destroy(): void;
}
export declare function createFieldset(
  root: HTMLFieldSetElement,
): FieldsetController | undefined;
export declare function initFieldsets(root?: ParentNode): () => void;
export interface FieldContainerController {
  setDisabled(disabled: boolean): void;
  destroy(): void;
}
export declare function createFieldContainer(
  root: HTMLElement,
): FieldContainerController | undefined;
export declare function initFieldContainers(root?: ParentNode): () => void;
export interface ChoiceGroupController {
  value(): string | string[];
  setValue(value: string | string[], options?: { notify?: boolean }): void;
  validate(): boolean;
  setDisabled(disabled: boolean): void;
  destroy(): void;
}
export declare function createChoiceGroup(
  root: HTMLElement,
): ChoiceGroupController | undefined;
export declare function initChoiceGroups(root?: ParentNode): () => void;
export declare function createTemporalField(
  root: HTMLElement,
): { destroy(): void } | undefined;
export declare function initTemporalFields(root?: ParentNode): () => void;
export interface PickerController {
  setValue(value: string): void;
  destroy(): void;
}
export declare function createDatePicker(
  root: HTMLElement,
): PickerController | undefined;
export declare function createMonthPicker(
  root: HTMLElement,
): PickerController | undefined;
export declare function initPickers(root?: ParentNode): () => void;
export interface ColorPickerController {
  setValue(value: string): void;
  destroy(): void;
}
export declare function createColorPicker(
  root: HTMLElement,
): ColorPickerController | undefined;
export declare function initColorPickers(root?: ParentNode): () => void;
export interface ColorSelectorController {
  setValue(value: string): boolean;
  destroy(): void;
}
export declare function createColorSelector(
  root: HTMLElement,
): ColorSelectorController | undefined;
export declare function initColorSelectors(root?: ParentNode): () => void;
export interface ColorFieldController {
  open(): void;
  close(options?: { focus?: boolean }): void;
  setValue(value: string): void;
  destroy(): void;
}
export declare function createColorField(
  root: HTMLElement,
): ColorFieldController | undefined;
export declare function initColorFields(root?: ParentNode): () => void;
export interface ToolbarController {
  refresh(): void;
  destroy(): void;
}
export declare function createToolbar(
  root: HTMLElement,
): ToolbarController | null;
export declare function initToolbars(root?: ParentNode): () => void;
export interface TooltipController {
  show(options?: { point?: { x: number; y: number } }): void;
  hide(): void;
  refresh(): void;
  destroy(): void;
}
export declare function createTooltip(
  root: HTMLElement,
): TooltipController | null;
export declare function initTooltips(root?: ParentNode): () => void;
export interface PopoverController {
  open(): void;
  close(options?: { focus?: boolean }): void;
  toggle(): void;
  destroy(): void;
}
export declare function createPopover(
  root: HTMLElement,
): PopoverController | null;
export declare function initPopovers(root?: ParentNode): () => void;
export interface WindowController {
  open(): void;
  close(value?: string): void;
  destroy(): void;
}
export declare function createWindow(
  root: HTMLElement,
): WindowController | null;
export declare function initWindows(root?: ParentNode): () => void;
export interface ToastOptions {
  title?: string;
  message?: string;
  status?: "info" | "success" | "warning" | "error";
  duration?: number;
  region?: HTMLElement;
}
export interface ToastController {
  close(): void;
  refresh(): void;
  destroy(): void;
}
export declare function createToast(toast: HTMLElement): ToastController | null;
export declare function showToast(options?: ToastOptions): HTMLElement;
export declare function initToasts(root?: ParentNode): () => void;
