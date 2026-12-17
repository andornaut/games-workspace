import { execFileSync } from "node:child_process";
import { lstatSync } from "node:fs";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";

const limitBytes = 1_000_000_000;
const cleanupThresholdBytes = 8_000_000_000;
const varDirectory = new URL("../var/", import.meta.url);
const kitStateDirectories = {
  coordinationKit: new URL("../.coordination-kit/", import.meta.url),
  deliveryKit: new URL("../.delivery-kit/", import.meta.url),
  workspaceKit: new URL("../.workspace-kit/", import.meta.url),
};

function storageRows(directory, depth) {
  const root = fileURLToPath(directory);
  try {
    if (!lstatSync(root).isDirectory()) {
      throw new Error(`${root} must be a directory`);
    }
  } catch (error) {
    if (error.code === "ENOENT") return [{ directory: "", allocatedBytes: 0 }];
    throw error;
  }

  const output = execFileSync(
    "du",
    [
      "--one-file-system",
      "--block-size=1",
      `--max-depth=${depth}`,
      "--null",
      "--",
      root,
    ],
    { encoding: "utf8", maxBuffer: 8 * 1024 * 1024 },
  );
  return output
    .split("\0")
    .filter(Boolean)
    .map((line) => {
      const tab = line.indexOf("\t");
      return {
        directory: relative(root, line.slice(tab + 1)),
        allocatedBytes: Number(line.slice(0, tab)),
      };
    });
}

function largest(rows, pattern, limit = rows.length) {
  return rows
    .filter(({ directory }) => pattern.test(directory))
    .sort((left, right) => right.allocatedBytes - left.allocatedBytes)
    .slice(0, limit);
}

function summarize(rows) {
  return {
    allocatedBytes: rows.find(({ directory }) => directory === "")
      .allocatedBytes,
    largestDirectories: largest(rows, /^[^/]+$/, 10),
  };
}

const rows = storageRows(new URL("handoffs", varDirectory), 5);
const { allocatedBytes } = rows.find(({ directory }) => directory === "");
const owners = largest(rows, /^(?:games-workspace|(?:apps|kits)\/[^/]+)$/);
const evidence = largest(rows, /^apps\/[^/]+\/[^/]+\/evidence\/[^/]+$/, 10);

const transactionRows = storageRows(new URL("transactions", varDirectory), 2);
const transactions = {
  allocatedBytes: transactionRows.find(({ directory }) => directory === "")
    .allocatedBytes,
  owners: largest(transactionRows, /^[^/]+$/),
  largestDirectories: largest(transactionRows, /^[^/]+\/[^/]+$/, 10),
};

const workspaceStorage = summarize(storageRows(varDirectory, 1));
const kitStorage = Object.fromEntries(
  Object.entries(kitStateDirectories).map(([kit, directory]) => [
    kit,
    summarize(storageRows(directory, 1)),
  ]),
);
const totalMeasuredBytes = Object.values(kitStorage).reduce(
  (total, storage) => total + storage.allocatedBytes,
  workspaceStorage.allocatedBytes,
);

const overBytes = Math.max(0, allocatedBytes - limitBytes);
const cleanupRequired =
  overBytes > 0 || totalMeasuredBytes >= cleanupThresholdBytes;
console.log(
  JSON.stringify(
    {
      allocatedBytes,
      limitBytes,
      overBytes,
      cleanupRequired,
      owners,
      evidence,
      transactions,
      workspaceStorage,
      kitStorage,
      totalMeasuredBytes,
    },
    null,
    2,
  ),
);
if (overBytes > 0) process.exitCode = 1;
