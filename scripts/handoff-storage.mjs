import { execFileSync } from "node:child_process";
import { lstatSync } from "node:fs";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";

const limitBytes = 1_000_000_000;
const cleanupThresholdBytes = 8_000_000_000;
const varDirectory = new URL("../var/", import.meta.url);

function storageRows(name, depth) {
  const root = fileURLToPath(new URL(name, varDirectory));
  try {
    if (!lstatSync(root).isDirectory()) {
      throw new Error(`var/${name} must be a directory`);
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

const rows = storageRows("handoffs", 5);
const { allocatedBytes } = rows.find(({ directory }) => directory === "");
const owners = largest(rows, /^(?:games-workspace|game-coordinator|(?:games|kits)\/[^/]+)$/);
const evidence = largest(rows, /^games\/[^/]+\/[^/]+\/evidence\/[^/]+$/, 10);

const transactionRows = storageRows("transactions", 2);
const transactions = {
  allocatedBytes: transactionRows.find(({ directory }) => directory === "").allocatedBytes,
  owners: largest(transactionRows, /^[^/]+$/),
  largestDirectories: largest(transactionRows, /^[^/]+\/[^/]+$/, 10),
};

const overBytes = Math.max(0, allocatedBytes - limitBytes);
const cleanupRequired =
  overBytes > 0 || allocatedBytes + transactions.allocatedBytes >= cleanupThresholdBytes;
console.log(
  JSON.stringify(
    { allocatedBytes, limitBytes, overBytes, cleanupRequired, owners, evidence, transactions },
    null,
    2,
  ),
);
if (overBytes > 0) process.exitCode = 1;
