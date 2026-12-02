export function initStyleEditor(theme) {
  const editor = document.querySelector("[data-style-editor]");
  if (!editor) return;
  const preview = document.getElementById(`${editor.dataset.page}-preview`);
  const output = editor.querySelector("[data-style-example] pre code");
  const controls = [...editor.querySelectorAll("[data-style-property]")];
  const readouts = new Map(
    Array.from(editor.querySelectorAll("[data-style-value]"), (element) => [
      element.dataset.styleValue,
      element,
    ]),
  );
  const values = new Map();
  const original = [...output.childNodes].map((node) => node.cloneNode(true));
  let revision = 0;
  const showValue = (input) => {
    const readout = readouts.get(input.dataset.styleProperty);
    if (readout) readout.textContent = input.value.toUpperCase();
  };
  const render = async () => {
    const current = ++revision;
    if (!values.size) {
      output.replaceChildren(...original.map((node) => node.cloneNode(true)));
      return;
    }
    const code = `:root {\n${[...values].map(([name, value]) => `  ${name}: ${value};`).join("\n")}\n}`;
    output.textContent = code;
    if (!theme) return;
    try {
      const { codeToHtml } = await import("shiki");
      const html = await codeToHtml(code, {
        lang: "css",
        theme: { ...theme, type: "light" },
      });
      if (current !== revision) return;
      const template = output.ownerDocument.createElement("template");
      template.innerHTML = html;
      const highlighted = template.content.querySelector("code");
      if (highlighted) output.replaceChildren(...highlighted.childNodes);
    } catch {}
  };
  editor.addEventListener("input", (event) => {
    const input = event.target;
    const name = input.dataset.styleProperty;
    if (!name) return;
    values.set(name, input.value);
    preview.style.setProperty(name, input.value);
    showValue(input);
    render();
  });
  editor.querySelector("[data-style-reset]").addEventListener("click", () => {
    controls.forEach((input) => {
      preview.style.removeProperty(input.dataset.styleProperty);
      input.value = input.defaultValue;
      if (input.matches("[data-color-field-input]"))
        input.dispatchEvent(
          new input.ownerDocument.defaultView.Event("change", {
            bubbles: true,
          }),
        );
      showValue(input);
    });
    values.clear();
    render();
  });
}
