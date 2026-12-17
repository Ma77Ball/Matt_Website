// Refreshes public/resume.pdf from the resume-source submodule (the LaTeX CV
// repo) when that submodule is checked out. Runs as the `prebuild` step.
//
// The submodule is private, so it is NOT guaranteed to be present: a public
// clone or a Docker build that did not init submodules will have an empty
// resume-source/. In that case this script is a no-op and the committed
// public/resume.pdf (kept in sync with the repo) is served as-is. It never
// fails the build.

import { existsSync, copyFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "resume-source", "cv", "main.pdf");
const dest = join(root, "public", "resume.pdf");

if (!existsSync(src)) {
  console.log(
    "[sync-resume] resume-source submodule not checked out; keeping committed public/resume.pdf"
  );
  process.exit(0);
}

try {
  copyFileSync(src, dest);
  console.log(
    `[sync-resume] copied ${src} -> ${dest} (${statSync(dest).size} bytes)`
  );
} catch (err) {
  console.warn(
    `[sync-resume] could not copy resume (${err.message}); keeping committed public/resume.pdf`
  );
}
