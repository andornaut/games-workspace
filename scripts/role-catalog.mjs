import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, posix, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const types = [
  "art",
  "gameplay",
  "tech",
  "art-kit",
  "game-kit",
  "delivery-kit",
  "coordination-kit",
  "workspace-kit",
  "games-workspace",
];
const roleDocsPath = "docs/reference/roles.md";
const text = (value) =>
  typeof value === "string" && value.trim().length > 0 && !/[\r\n]/.test(value);
const record = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);
const strings = (value) =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.every(text) &&
  new Set(value).size === value.length;

function validate(catalog) {
  if (
    !record(catalog) ||
    catalog.schema !== 1 ||
    !strings(catalog.protocol) ||
    !record(catalog.roles) ||
    !record(catalog.tools)
  ) {
    throw new Error("Invalid role catalog header");
  }
  if (Object.keys(catalog.roles).sort().join() !== [...types].sort().join())
    throw new Error("Catalog must define exactly the known role types");
  if (
    !Object.entries(catalog.tools).every(
      ([id, tool]) =>
        /^[a-z]+(?:-[a-z]+)*$/.test(id) &&
        record(tool) &&
        text(tool.description),
    )
  ) {
    throw new Error("Invalid tool capability");
  }
  for (const type of types) {
    const role = catalog.roles[type];
    const scope =
      type === "games-workspace"
        ? "workspace"
        : type.includes("-")
          ? "shared"
          : "game";
    if (
      !record(role) ||
      !text(role.name) ||
      !text(role.purpose) ||
      role.scope !== scope ||
      ![role.owns, role.boundaries, role.handoffs].every(strings) ||
      !record(role.tools)
    ) {
      throw new Error(`Invalid role contract: ${type}`);
    }
    if (
      !strings(role.tools.required) ||
      !Array.isArray(role.tools.whenNeeded) ||
      !role.tools.whenNeeded.every(text)
    )
      throw new Error(`Invalid tools: ${type}`);
    const tools = [...role.tools.required, ...role.tools.whenNeeded];
    if (
      new Set(tools).size !== tools.length ||
      tools.some((id) => !Object.hasOwn(catalog.tools, id))
    )
      throw new Error(`Unknown or repeated tool: ${type}`);
  }
  if (
    !Array.isArray(catalog.workflow) ||
    catalog.workflow.length === 0 ||
    !catalog.workflow.every(
      (step) =>
        record(step) && [step.stage, step.owner, step.evidence].every(text),
    )
  )
    throw new Error("Invalid workflow");
  if (
    !Array.isArray(catalog.references) ||
    catalog.references.length === 0 ||
    !catalog.references.every(
      (reference) =>
        record(reference) &&
        text(reference.label) &&
        /^docs\/(?:[a-z-]+\/)*[a-z-]+\.md(?:#[a-z-]+)?$/.test(reference.path),
    )
  )
    throw new Error("Invalid references");
  return catalog;
}

export function loadCatalog(root) {
  return validate(
    JSON.parse(readFileSync(resolve(root, "roles.json"), "utf8")),
  );
}

const cell = (value) => value.replaceAll("|", "\\|");
export function renderRoleDocs(catalog) {
  validate(catalog);
  const docsDirectory = posix.dirname(roleDocsPath);
  return [
    "# Role contracts",
    "",
    `Generated from [roles.json](${posix.relative(docsDirectory, "roles.json")}). Run \`node scripts/role-catalog.mjs\` to regenerate or add \`--check\` to detect drift.`,
    "",
    "These contracts describe duties and desired capabilities. They grant no authority and do not prove installed tools, native identity or activation.",
    "",
    "## Shared protocol",
    "",
    ...catalog.protocol.map((line) => `- ${line}`),
    "",
    "## Workflow",
    "",
    "| Stage | Owner | Evidence |",
    "| --- | --- | --- |",
    ...catalog.workflow.map(
      (step) =>
        `| ${cell(step.stage)} | ${cell(step.owner)} | ${cell(step.evidence)} |`,
    ),
    "",
    "## Roles",
    "",
    "Game roles are addressed as `<game>/art`, `<game>/gameplay` and `<game>/tech`. Shared roles use their names directly. Repository file ownership maps remain authoritative.",
    "",
    ...types.flatMap((type) => {
      const role = catalog.roles[type];
      return [
        `### ${role.name}`,
        "",
        role.purpose,
        "",
        `- Owns: ${role.owns.join("; ")}.`,
        `- Boundaries: ${role.boundaries.join("; ")}.`,
        `- Handoffs: ${role.handoffs.join("; ")}.`,
        `- Desired tools: core ${role.tools.required.join(", ")}; task-specific ${role.tools.whenNeeded.join(", ") || "none"}.`,
        "",
      ];
    }),
    "## Desired capabilities",
    "",
    "Capability IDs are shared by Claude and Codex. Startup checks must report actual availability separately; this list is not installation evidence.",
    "",
    "| ID | Capability |",
    "| --- | --- |",
    ...Object.entries(catalog.tools).map(
      ([id, tool]) => `| ${id} | ${cell(tool.description)} |`,
    ),
    "",
    "## References",
    "",
    ...catalog.references.map(
      (reference) =>
        `- [${reference.label}](${posix.relative(docsDirectory, reference.path)})`,
    ),
    "",
  ].join("\n");
}

export function main(args = process.argv.slice(2)) {
  let root = process.cwd();
  let check = false;
  for (let index = 0; index < args.length; index++) {
    if (args[index] === "--check") check = true;
    else if (
      args[index] === "--root" &&
      text(args[index + 1]) &&
      !args[index + 1].startsWith("--")
    )
      root = resolve(args[++index]);
    else
      throw new Error(
        "Usage: node scripts/role-catalog.mjs [--root PATH] [--check]",
      );
  }
  const path = resolve(root, roleDocsPath);
  const expected = renderRoleDocs(loadCatalog(root));
  if (!check) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, expected);
  } else {
    let actual;
    try {
      actual = readFileSync(path, "utf8");
    } catch {
      /* Missing generated output is stale. */
    }
    if (actual !== expected)
      throw new Error(
        `${roleDocsPath} is stale; run node scripts/role-catalog.mjs`,
      );
  }
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
