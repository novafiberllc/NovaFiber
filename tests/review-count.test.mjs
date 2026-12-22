import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import test from "node:test";

async function getSourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);

      return entry.isDirectory() ? getSourceFiles(path) : path;
    }),
  );

  return files.flat().filter((path) => /\.(?:js|jsx|mjs)$/.test(path));
}

test("site content does not use a fixed Google review count", async () => {
  const sourceFiles = await getSourceFiles("src");

  for (const sourceFile of sourceFiles) {
    const content = await readFile(sourceFile, "utf8");

    assert.doesNotMatch(content, /googleReviewCount|28\s+reviews?/i, sourceFile);
  }
});
