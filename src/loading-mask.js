export function createLoadingMask(document, text) {
  const mask = document.createElement("div");
  mask.className = "cj-loading-mask";
  mask.setAttribute("role", "status");
  mask.setAttribute("aria-live", "polite");
  const message = document.createElement("div");
  message.className = "cj-loading-mask__message";
  const inner = document.createElement("div");
  inner.className = "cj-loading-mask__inner";
  const content = document.createElement("div");
  content.className = "cj-loading-mask__content";
  const spinner = document.createElement("span");
  spinner.className = "cj-loading-mask__spinner";
  spinner.setAttribute("aria-hidden", "true");
  content.append(spinner, document.createTextNode(text));
  inner.append(content);
  message.append(inner);
  mask.append(message);
  return mask;
}
