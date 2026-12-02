export function createFileField(root) {
  const input = root.querySelector('input[type="file"]');
  const name = root.querySelector("[data-file-name]");
  if (!input || !name || root.dataset.fileFieldReady === "true") return;
  const emptyText = name.textContent;
  const update = () => {
    name.textContent = input.files?.[0]?.name || emptyText;
  };
  root.dataset.fileFieldReady = "true";
  input.addEventListener("change", update);
  return {
    destroy() {
      input.removeEventListener("change", update);
      delete root.dataset.fileFieldReady;
    },
  };
}

export function initFileFields(root = document) {
  const controllers = [...root.querySelectorAll(".cj-file-field")]
    .map(createFileField)
    .filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}
