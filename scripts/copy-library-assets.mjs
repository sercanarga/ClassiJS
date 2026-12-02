import { cp, copyFile, readdir, writeFile } from "node:fs/promises";
import { compile } from "sass";

const assets = (await readdir("src/styles")).filter((file) =>
  file.endsWith(".svg"),
);

await Promise.all([
  copyFile("src/astro-index.js", "dist-lib/astro-index.js"),
  copyFile("src/astro-index.d.ts", "dist-lib/astro-index.d.ts"),
  writeFile("dist-lib/classijs.css", compile("src/styles/classijs.scss").css),
  cp("src/styles", "dist-lib/styles", { recursive: true }),
  ...assets.map((file) => copyFile(`src/styles/${file}`, `dist-lib/${file}`)),
  copyFile("src/index.d.ts", "dist-lib/index.d.ts"),
  cp("src/astro", "dist-lib/astro", { recursive: true }),
]);
