import theme from "@classijs/astro/code-theme.json";

export function createCodePreview(preview) {
  const initial = preview.querySelector(".cj-code-block");
  const originalEditor = initial.querySelector("textarea");
  const state = {
    code:
      originalEditor?.value ??
      initial.querySelector("pre code")?.textContent ??
      "",
    lang: initial.querySelector("[data-code-lang]")?.dataset.codeLang || "js",
    title:
      initial.querySelector(".cj-code-block__header > span")?.textContent || "",
    label: originalEditor?.getAttribute("aria-label") || "Code editor",
    editable: !!originalEditor,
    lineNumbers: initial.classList.contains("cj-code-block--numbered"),
    wrap: initial.classList.contains("cj-code-block--wrap"),
    copy: !!initial.querySelector("[data-code-copy]"),
  };
  let revision = 0;
  async function render(field) {
    const current = ++revision;
    let html;
    try {
      const { codeToHtml } = await import("shiki");
      html = await codeToHtml(state.code, {
        lang: state.lang || "text",
        theme: { ...theme, type: "light" },
      });
    } catch {
      if (current === revision) field?.setAttribute("aria-invalid", "true");
      return;
    }
    if (current !== revision) return;
    field?.removeAttribute("aria-invalid");
    const block = document.createElement("cj-code-block");
    block.className = "cj-code-block";
    block.classList.toggle(
      "cj-code-block--numbered",
      state.lineNumbers && !state.editable,
    );
    block.classList.toggle("cj-code-block--wrap", state.wrap);
    let header;
    if (state.title) {
      header = document.createElement("div");
      header.className = "cj-code-block__header";
      const title = document.createElement("span");
      title.textContent = state.title;
      const language = document.createElement("span");
      language.className = "cj-code-block__language";
      language.textContent = state.lang;
      header.append(title, language);
      block.append(header);
    }
    if (state.copy) {
      const copy = document.createElement("button");
      copy.type = "button";
      copy.className =
        "cj-button cj-button--small cj-code-block__copy" +
        (header ? "" : " cj-code-block__copy--floating");
      copy.setAttribute("aria-label", "Copy code");
      copy.dataset.codeCopy = "";
      copy.textContent = "Copy";
      (header || block).append(copy);
    }
    const container = document.createElement("div");
    container.innerHTML = html;
    const pre = container.querySelector("pre");
    pre.className = "astro-code";
    pre.removeAttribute("tabindex");
    if (state.editable) {
      const editable = document.createElement("div");
      editable.className = "cj-code-block__editable";
      editable.dataset.codeLang = state.lang;
      const highlight = document.createElement("div");
      highlight.className = "cj-code-block__highlight";
      highlight.setAttribute("aria-hidden", "true");
      highlight.dataset.codeHighlight = "";
      highlight.append(pre);
      const editor = document.createElement("textarea");
      editor.className = "cj-code-block__editor";
      editor.setAttribute("aria-label", state.label || "Code editor");
      editor.spellcheck = false;
      editor.wrap = state.wrap ? "soft" : "off";
      editor.value = state.code;
      editable.append(highlight, editor);
      block.append(editable);
    } else block.append(pre);
    preview.querySelector(".cj-code-block").replaceWith(block);
  }
  return {
    state,
    update(name, value, field) {
      state[name] = value;
      return render(field);
    },
  };
}
