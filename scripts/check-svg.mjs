import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { optimize } from "svgo";
import config from "../svgo.config.mjs";

const styleDirectory = new URL("../src/styles/", import.meta.url);
const publicDirectory = new URL("../public/", import.meta.url);
const rasterFiles = (await readdir(styleDirectory)).filter((name) =>
  /\.(?:gif|jpe?g|png|webp)$/i.test(name),
);
assert.deepEqual(rasterFiles, [], "Runtime raster assets are not allowed");

const assets = [];
for (const directory of [styleDirectory, publicDirectory]) {
  for (const file of (await readdir(directory)).filter((name) =>
    name.endsWith(".svg"),
  )) {
    assets.push({ directory, file });
  }
}
assets.sort((left, right) => left.file.localeCompare(right.file));
assert.ok(assets.length, "No SVG assets found");

let bytes = 0;
for (const { directory, file } of assets) {
  const url = new URL(file, directory);
  const source = await readFile(url, "utf8");
  const result = optimize(source, { ...config, path: url.pathname });
  bytes += Buffer.byteLength(source);
  assert.equal(result.data, source, `${file} is not optimized`);
  assert.match(source, /\bviewBox=/, `${file} is missing a viewBox`);
  assert.doesNotMatch(source, /<script\b/i, `${file} contains a script`);
  assert.doesNotMatch(
    source,
    /(?:href|src)=["']https?:/i,
    `${file} contains an external resource`,
  );
}

console.log(`${assets.length} optimized SVG assets verified (${bytes} bytes).`);
