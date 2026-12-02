import { defineConfig } from "astro/config";

const configuredBase = process.env.PUBLIC_BASE_PATH?.trim();
const base = configuredBase
  ? `/${configuredBase.replace(/^\/+|\/+$/g, "")}`
  : "/";

export default defineConfig({
  srcDir: "./docs/src",
  outDir: "./dist",
  base,
  output: "static",
  devToolbar: { enabled: false },
  vite: { build: { cssMinify: false } },
});
