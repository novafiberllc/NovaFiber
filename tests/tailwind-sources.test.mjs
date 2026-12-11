import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { resolve, sep } from "node:path";
import test from "node:test";
import tailwind from "@tailwindcss/postcss";

const require = createRequire(import.meta.url);
const postcss = createRequire(require.resolve("@tailwindcss/postcss"))("postcss");

test("Tailwind skips the environment template when scanning the app", async () => {
  const stylesheet = resolve("src/app/globals.css");
  const css = await readFile(stylesheet, "utf8");
  const result = await postcss([tailwind()]).process(css, { from: stylesheet });
  const dependencies = result.messages
    .filter(({ type }) => type === "dependency")
    .map(({ file }) => resolve(file));

  assert.ok(dependencies.some((file) => file.startsWith(resolve("src/app") + sep)),
    "App sources must still be scanned");
  assert.ok(!dependencies.includes(resolve("env.example")), "Environment template must not be scanned");
});
