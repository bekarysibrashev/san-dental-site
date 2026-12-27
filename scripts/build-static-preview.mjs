import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(fileURLToPath(new URL("../", import.meta.url)));
const outputDir = path.resolve(projectRoot, "render-preview");
const safePrefix = `${projectRoot}${path.sep}`;
if (!outputDir.startsWith(safePrefix)) {
  throw new Error("Preview output path must stay inside the project.");
}

await rm(outputDir, { recursive: true, force: true });
await mkdir(outputDir, { recursive: true });
await cp(path.join(projectRoot, "site-template", "index.html"), path.join(outputDir, "index.html"));
await cp(path.join(projectRoot, "public", "img"), path.join(outputDir, "img"), { recursive: true });
await cp(path.join(projectRoot, "public", "revisions-03-04.js"), path.join(outputDir, "revisions-03-04.js"));

console.log(`Static preview created in ${path.relative(projectRoot, outputDir)}.`);
