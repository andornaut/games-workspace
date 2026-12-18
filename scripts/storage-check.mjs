import { execFileSync } from "node:child_process";
import { lstatSync } from "node:fs";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";

const ceilingBytes = 10_000_000_000;
const cleanupThresholdBytes = 8_000_000_000;
const directories = {
  coordinationKit: new URL("../.coordination-kit/", import.meta.url),
  deliveryKit: new URL("../.delivery-kit/", import.meta.url),
  workspaceKit: new URL("../.workspace-kit/", import.meta.url),
  worktrees: new URL("../.worktrees/", import.meta.url),
};

function storageRows(directory) {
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
      "--max-depth=1",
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

function summarize(rows) {
  return {
    allocatedBytes: rows.find(({ directory }) => directory === "")
      .allocatedBytes,
    largestDirectories: rows
      .filter(({ directory }) => directory !== "")
      .sort((left, right) => right.allocatedBytes - left.allocatedBytes)
      .slice(0, 10),
  };
}

const storage = Object.fromEntries(
  Object.entries(directories).map(([name, directory]) => [
    name,
    summarize(storageRows(directory)),
  ]),
);
const totalMeasuredBytes = Object.values(storage).reduce(
  (total, { allocatedBytes }) => total + allocatedBytes,
  0,
);

console.log(
  JSON.stringify(
    {
      ceilingBytes,
      cleanupRequired: totalMeasuredBytes >= cleanupThresholdBytes,
      totalMeasuredBytes,
      storage,
    },
    null,
    2,
  ),
);
if (totalMeasuredBytes > ceilingBytes) process.exitCode = 1;
