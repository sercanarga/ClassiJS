const rawBase = import.meta.env?.BASE_URL ?? "/";
const base = rawBase === "/" ? "" : `/${rawBase.replace(/^\/+|\/+$/g, "")}`;

export function sitePath(path = "/") {
  if (/^(?:[a-z]+:|\/\/|#)/i.test(path)) return path;

  const normalized = `/${path}`.replace(/\/+/g, "/");
  return normalized === "/" ? `${base}/` : `${base}${normalized}`;
}
