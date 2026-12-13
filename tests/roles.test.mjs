import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { loadCatalog, main, renderRoleDocs } from "../scripts/role-catalog.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const catalog = loadCatalog(root);
const workspace = JSON.parse(
  readFileSync(join(root, "coordination-kit.json"), "utf8"),
);

function fixture(run) {
  const directory = mkdtempSync(join(tmpdir(), "role-catalog-"));
  try {
    mkdirSync(join(directory, "docs"));
    writeFileSync(join(directory, "roles.json"), JSON.stringify(catalog));
    run(directory);
  } finally {
    rmSync(directory, { recursive: true });
  }
}

test("workspace catalog maps registered game roles and owns shared role policy", () => {
  for (const [app, config] of Object.entries(workspace.apps)) {
    for (const role of config.roles) {
      const [owner, type] = role.split("/");
      assert.equal(owner, app);
      assert.equal(catalog.roleTypes[role], type);
      assert.equal(catalog.roles[type].scope, "game");
    }
  }
  assert.equal(catalog.roleTypes["game-coordinator"], "games-workspace");
  assert.equal(catalog.roles["games-workspace"].scope, "workspace");
  for (const kit of Object.keys(workspace.kits)) {
    assert.equal(catalog.roles[kit].scope, "shared");
    assert.match(
      catalog.roles[kit].owns.join(" "),
      /source, tests, documentation and checked publication/,
    );
  }

  const gameplay = catalog.roles.gameplay;
  assert.match(gameplay.owns.join(" "), /Precise approved rules, values and player copy/);
  assert.match(gameplay.owns.join(" "), /Proposals and unresolved decisions/);
  assert.match(gameplay.handoffs.join(" "), /Pair design-document updates with implementation/);
  for (const state of [
    "proposed",
    "approved",
    "implemented",
    "checked",
    "integrated",
    "deployed",
    "accepted",
  ]) {
    assert.ok(catalog.protocol.some((rule) => rule.includes(state)));
  }
});

test("workspace catalog rejects missing ownership, unknown capabilities and unsupported schemas", () => {
  fixture((directory) => {
    for (const mutate of [
      (value) => { value.schema = 2; },
      (value) => { value.roles.tech.owns = []; },
      (value) => { value.roles.art.tools.required.push("invented-tool"); },
      (value) => { value.roles.extra = value.roles.tech; },
      (value) => { value.references[0].path = "docs/design/../../roles.md"; },
    ]) {
      const value = structuredClone(catalog);
      mutate(value);
      writeFileSync(join(directory, "roles.json"), JSON.stringify(value));
      assert.throws(() => loadCatalog(directory), /Invalid|Unknown|known role types/);
    }
  });
});

test("generated role documentation retains workspace authority and references", () => {
  const docs = renderRoleDocs(catalog);
  for (const reference of catalog.references)
    assert.ok(docs.includes(`](../${reference.path.slice(5)})`));
  assert.match(docs, /After confirmed transfer: delivery admission, authorized ad hoc requests/);
  assert.match(docs, /Tech verifies interactions; item owner records evidence and finish/);
  assert.match(docs, /existing runners execute game delivery gates/);
  assert.match(docs, /file ownership maps remain authoritative/);
  assert.doesNotMatch(docs, /AGENTS\.md|CLAUDE\.md|GEMINI\.md|\u2014/);
});

test("catalog check detects missing or stale output without writing it", () => {
  fixture((directory) => {
    const args = ["--root", directory];
    assert.throws(() => main([...args, "--check"]), /stale/);
    main(args);
    const output = join(directory, "docs/reference/roles.md");
    const expected = readFileSync(output, "utf8");
    main([...args, "--check"]);
    writeFileSync(output, expected + "changed\n");
    assert.throws(() => main([...args, "--check"]), /stale/);
    assert.equal(readFileSync(output, "utf8"), expected + "changed\n");
    main(args);
    assert.equal(readFileSync(output, "utf8"), expected);
    assert.throws(() => main(["--root", "--check"]), /Usage/);
    assert.throws(() => main(["--unknown"]), /Usage/);
  });
});
