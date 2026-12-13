#!/usr/bin/env node
// Existing residents use this workspace-relative adapter path.
import { realpathSync } from "node:fs";
import { isAbsolute } from "node:path";
import { withCoordinatorAdmission } from "@andornaut/app-coordinator/owner";

export {
  runSelectedAppResident,
  runSelectedDeliveryAdapter,
} from "@andornaut/app-coordinator/delivery";

function coordinatorRoot(root) {
  if (!root || !isAbsolute(root))
    throw new Error("--root must name an absolute coordinator workspace");
  return realpathSync(root);
}

if (import.meta.main) {
  try {
    const [, , rootFlag, root, command] = process.argv;
    const workspace = coordinatorRoot(rootFlag === "--root" ? root : null);
    await withCoordinatorAdmission(workspace, async (enrolled) => {
      if (enrolled && command !== "workspace")
        throw new Error(
          "Selected delivery requires an in-process owner provider",
        );
      return import("../node_modules/@andornaut/delivery-kit/adapters/coordination-kit.mjs");
    });
  } catch (error) {
    process.stderr.write(`delivery-adapter: ${error.message}\n`);
    process.exitCode = 1;
  }
}
