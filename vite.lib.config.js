import { defineConfig } from "vite";

export default defineConfig({
  publicDir: false,
  build: {
    outDir: "dist-lib",
    emptyOutDir: true,
    lib: { entry: "src/index.js", formats: ["es"], fileName: () => "index.js" },
  },
});
