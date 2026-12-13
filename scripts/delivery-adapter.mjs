#!/usr/bin/env node
// Existing residents use this workspace-relative adapter path.
import { lstatSync, realpathSync } from "node:fs";
import { isAbsolute, join } from "node:path";

if (import.meta.main) {
  try {
    const [, , rootFlag, root] = process.argv;
    if (rootFlag !== "--root" || !root || !isAbsolute(root))
      throw new Error("--root must name an absolute coordinator workspace");

    const workspace = realpathSync(root);
    for (const pin of [
      "app-coordinator-admission.json",
      "workspace-kit-admission.json",
      "delivery-kit-admission.json",
    ]) {
      const path = join(workspace, ".coordination-kit", pin);
      if (lstatSync(path, { throwIfNoEntry: false }))
        throw new Error(
          `Retire ${pin} before starting the ordinary delivery adapter`,
        );
    }

    await import("../node_modules/@andornaut/delivery-kit/adapters/coordination-kit.mjs");
  } catch (error) {
    process.stderr.write(`delivery-adapter: ${error.message}\n`);
    process.exitCode = 1;
  }
}
