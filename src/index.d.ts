export interface TabSelectionOptions {
  focus?: boolean;
  notify?: boolean;
  scroll?: boolean;
}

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
export declare function createNumberField(
  root: HTMLElement,
): { destroy(): void } | undefined;
export declare function initNumberFields(root?: ParentNode): () => void;
export declare function createFileField(
  root: HTMLElement,
): { destroy(): void } | undefined;
export declare function initFileFields(root?: ParentNode): () => void;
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
