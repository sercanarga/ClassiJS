const clamp = (value, min, max) =>
  Math.min(max, Math.max(min, Number(value) || 0));

const normalizeHex = (value) => {
  const hex = String(value || "")
    .trim()
    .replace(/^#/, "")
    .toUpperCase();
  return /^(?:[0-9A-F]{6}|[0-9A-F]{8})$/.test(hex) ? `#${hex}` : "";
};

const hexToRgb = (hex) => {
  const value = (normalizeHex(hex) || "#000000").slice(1);
  const color = {
    r: Number.parseInt(value.slice(0, 2), 16),
    g: Number.parseInt(value.slice(2, 4), 16),
    b: Number.parseInt(value.slice(4, 6), 16),
  };
  return {
    ...color,
    a:
      value.length === 8
        ? Math.round((Number.parseInt(value.slice(6, 8), 16) / 255) * 100)
        : 100,
  };
};

const rgbToHex = ({ r, g, b, a = 100 }) => {
  const rgb = [r, g, b]
    .map((value) =>
      Math.round(clamp(value, 0, 255))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("");
  const alpha =
    a < 100
      ? Math.round((clamp(a, 0, 100) / 100) * 255)
          .toString(16)
          .padStart(2, "0")
      : "";
  return `#${rgb}${alpha}`.toUpperCase();
};

const rgbToHsv = ({ r, g, b }) => {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;
  let h = 0;
  if (delta) {
    if (max === red) h = 60 * (((green - blue) / delta) % 6);
    else if (max === green) h = 60 * ((blue - red) / delta + 2);
    else h = 60 * ((red - green) / delta + 4);
  }
  return {
    h: Math.round(h < 0 ? h + 360 : h),
    s: Math.round((max ? delta / max : 0) * 100),
    v: Math.round(max * 100),
  };
};

const hsvToRgb = ({ h, s, v }) => {
  const hue = ((h % 360) + 360) % 360;
  const saturation = clamp(s, 0, 100) / 100;
  const value = clamp(v, 0, 100) / 100;
  const chroma = value * saturation;
  const segment = hue / 60;
  const x = chroma * (1 - Math.abs((segment % 2) - 1));
  const [red, green, blue] =
    segment < 1
      ? [chroma, x, 0]
      : segment < 2
        ? [x, chroma, 0]
        : segment < 3
          ? [0, chroma, x]
          : segment < 4
            ? [0, x, chroma]
            : segment < 5
              ? [x, 0, chroma]
              : [chroma, 0, x];
  const match = value - chroma;
  return {
    r: Math.round((red + match) * 255),
    g: Math.round((green + match) * 255),
    b: Math.round((blue + match) * 255),
  };
};

export function createColorSelector(root) {
  if (root.dataset.colorSelectorReady === "true") return;
  const document = root.ownerDocument;
  const view = document.defaultView;
  const abort = new view.AbortController();
  const { signal } = abort;
  const map = root.querySelector("[data-color-map]");
  const marker = root.querySelector("[data-color-marker]");
  const preview = root.querySelector("[data-color-preview]");
  const hex = root.querySelector('[data-color-channel="hex"]');
  const channels = Object.fromEntries(
    [...root.querySelectorAll("[data-color-channel]")]
      .filter((input) => input !== hex)
      .map((input) => [input.dataset.colorChannel, input]),
  );
  const ranges = Object.fromEntries(
    [...root.querySelectorAll("[data-color-range]")].map((input) => [
      input.dataset.colorRange,
      input,
    ]),
  );
  if (!map || !marker || !preview || !hex) return;
  const initial = hexToRgb(root.dataset.value || "#000000");
  let hsv = rgbToHsv(initial);
  let alpha = initial.a;

  const detail = () => {
    const rgb = hsvToRgb(hsv);
    return {
      value: rgbToHex({ ...rgb, a: alpha }),
      ...rgb,
      ...hsv,
      a: alpha,
    };
  };

  function render() {
    const color = detail();
    root.dataset.value = color.value;
    root.style.setProperty("--cj-color-selector-hue", String(hsv.h));
    root.style.setProperty(
      "--cj-color-selector-color",
      rgbToHex({ r: color.r, g: color.g, b: color.b }),
    );
    marker.style.left = `${hsv.s}%`;
    marker.style.top = `${100 - hsv.v}%`;
    preview.style.backgroundColor = `rgb(${color.r} ${color.g} ${color.b} / ${alpha}%)`;
    hex.value = color.value;
    for (const channel of ["r", "g", "b", "h", "s", "v", "a"])
      if (channels[channel]) channels[channel].value = String(color[channel]);
    for (const channel of ["h", "s", "v", "a"])
      if (ranges[channel]) ranges[channel].value = String(color[channel]);
    map.setAttribute(
      "aria-valuetext",
      `${color.value}, ${hsv.s}% saturation, ${hsv.v}% brightness`,
    );
    map.setAttribute("aria-valuenow", String(hsv.s));
  }

  function notify() {
    root.dispatchEvent(
      new view.CustomEvent("cj-color-selector-change", {
        bubbles: true,
        detail: detail(),
      }),
    );
  }

  function setValue(value, shouldNotify = false) {
    const normalized = normalizeHex(value);
    if (!normalized) return false;
    const color = hexToRgb(normalized);
    hsv = rgbToHsv(color);
    alpha = color.a;
    render();
    if (shouldNotify) notify();
    return true;
  }

  function setMapValue(event) {
    const bounds = map.getBoundingClientRect();
    hsv.s = Math.round(
      clamp(((event.clientX - bounds.left) / bounds.width) * 100, 0, 100),
    );
    hsv.v = Math.round(
      clamp((1 - (event.clientY - bounds.top) / bounds.height) * 100, 0, 100),
    );
    render();
    notify();
  }

  map.addEventListener(
    "pointerdown",
    (event) => {
      if (root.getAttribute("aria-disabled") === "true") return;
      event.preventDefault();
      map.setPointerCapture?.(event.pointerId);
      setMapValue(event);
    },
    { signal },
  );
  map.addEventListener(
    "pointermove",
    (event) => {
      if (map.hasPointerCapture?.(event.pointerId)) setMapValue(event);
    },
    { signal },
  );
  map.addEventListener(
    "keydown",
    (event) => {
      if (root.getAttribute("aria-disabled") === "true") return;
      const movement = {
        ArrowLeft: ["s", -1],
        ArrowRight: ["s", 1],
        ArrowUp: ["v", 1],
        ArrowDown: ["v", -1],
      }[event.key];
      if (!movement) return;
      event.preventDefault();
      const [channel, direction] = movement;
      hsv[channel] = clamp(
        hsv[channel] + direction * (event.shiftKey ? 10 : 1),
        0,
        100,
      );
      render();
      notify();
    },
    { signal },
  );
  root.addEventListener(
    "input",
    (event) => {
      const input = event.target;
      const range = input.dataset.colorRange;
      const channel = input.dataset.colorChannel;
      if (range) {
        if (range === "a") alpha = clamp(input.value, 0, 100);
        else hsv[range] = clamp(input.value, 0, range === "h" ? 359 : 100);
      } else if (channel === "hex") {
        if (!setValue(input.value, true))
          input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
        return;
      } else if (["r", "g", "b"].includes(channel)) {
        const rgb = Object.fromEntries(
          ["r", "g", "b"].map((name) => [
            name,
            clamp(channels[name].value, 0, 255),
          ]),
        );
        hsv = rgbToHsv(rgb);
      } else if (["h", "s", "v"].includes(channel)) {
        hsv[channel] = clamp(input.value, 0, channel === "h" ? 359 : 100);
      } else if (channel === "a") {
        alpha = clamp(input.value, 0, 100);
      } else return;
      render();
      notify();
    },
    { signal },
  );
  root.addEventListener(
    "cj-color-selector-options",
    (event) => {
      const options = event.detail || {};
      if ("value" in options) setValue(options.value);
      if ("label" in options) root.setAttribute("aria-label", options.label);
      if ("disabled" in options) {
        root.setAttribute("aria-disabled", String(Boolean(options.disabled)));
        root.querySelectorAll("input").forEach((input) => {
          input.disabled = Boolean(options.disabled);
        });
        root.querySelectorAll("button").forEach((button) => {
          button.disabled = Boolean(options.disabled);
        });
        map.tabIndex = options.disabled ? -1 : 0;
      }
    },
    { signal },
  );
  root.dataset.colorSelectorReady = "true";
  render();
  return {
    setValue,
    destroy() {
      abort.abort();
      delete root.dataset.colorSelectorReady;
    },
  };
}

export function initColorSelectors(root = document) {
  const selectors = [...root.querySelectorAll("[data-color-selector]")];
  if (root.nodeType === 1 && root.matches("[data-color-selector]"))
    selectors.unshift(root);
  const controllers = selectors.map(createColorSelector).filter(Boolean);
  return () => controllers.forEach((controller) => controller.destroy());
}
