import assert from "node:assert/strict";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { main } from "@andornaut/workspace-kit/sessions";

test("workspace configuration retains exact session grouping, roots, public address and brief", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "games-workspace-sessions-"));
  t.after(() => rmSync(root, { recursive: true }));
  mkdirSync(join(root, ".coordination-kit"));
  for (const file of ["workspace-kit.json", "coordination-kit.json", "roles.json"])
    writeFileSync(
      join(root, file),
      readFileSync(new URL(`../${file}`, import.meta.url)),
    );
  const config = JSON.parse(
    readFileSync(join(root, "coordination-kit.json"), "utf8"),
  );
  const role = "ada-the-navigator/art";
  const value = {
    schema: 1,
    revision: 14,
    updatedAt: "2026-11-12T00:00:00Z",
    harness: "codex",
    host: { root: ".", nativeProjectId: "fixture-project" },
    operations: {},
    transfers: [],
  };
  const ids = [
    ...config.sharedRoles,
    ...Object.values(config.apps).flatMap((app) => app.roles),
  ];
  value.roles = Object.fromEntries(
    ids.map((key, index) => [
      key,
      {
        worktree: key.includes("/")
          ? `../${key.split("/")[0]}/.worktrees/${key.split("/")[1]}`
          : ".",
        conversations: {
          codex: `00000000-0000-4000-8000-${String(index + 10).padStart(12, "0")}`,
        },
        ownership: "fixture",
        ...(key === "game-coordinator"
          ? { publicName: "games-workspace" }
          : {}),
      },
    ]),
  );
  writeFileSync(
    join(root, ".coordination-kit/registry.json"),
    JSON.stringify(value),
  );
  const coordinator = {
    pid: 42,
    ppid: 41,
    harness: "codex",
    remoteRequested: true,
    id: value.roles["game-coordinator"].conversations.codex,
    cwd: root,
  };
  const pane = {
    pane: "%1",
    session: "codex-games",
    name: "games-workspace",
    dead: false,
    role: "game-coordinator",
    harness: "codex",
    id: coordinator.id,
    frontends: [coordinator],
  };
  let report;
  const ports = {
    tools: () => ({ launchIssues: [], capabilities: [] }),
    processes: () => [coordinator],
    panes: () => [pane],
    socketAvailable: async () => true,
    tmux: () => assert.fail("planning and brief must leave the pane untouched"),
    output: (text) => (report = JSON.parse(text)),
  };
  await main(ports, ["plan", "--root", root]);
  const names = new Map(report.slots.map((entry) => [entry.role, entry.name]));
  const workspaceSettings = JSON.parse(
    readFileSync(join(root, "workspace-kit.json"), "utf8"),
  );
  assert.deepEqual(
    Object.fromEntries(names),
    workspaceSettings.sessions.windows,
  );
  const adaArt = report.slots.find((entry) => entry.role === role);
  assert.equal(adaArt.session, "codex-games");
  assert.equal(adaArt.cwd, join(root, "../ada-the-navigator"));
  assert.equal(
    adaArt.worktree,
    join(root, "../ada-the-navigator/.worktrees/art"),
  );
  const current = report.slots.find(
    (entry) => entry.role === "games-workspace",
  );
  assert.equal(current.pane, pane.pane);
  assert.equal(current.state, "live");
  await assert.rejects(
    main(ports, ["plan", "--root", root, "--role", "game-coordinator"]),
    /no registered role named game-coordinator/,
  );
  await main(ports, ["brief", "--root", root, "--role", "games-workspace"]);
  const brief = readFileSync(report.slots[0].brief.path, "utf8");
  assert.match(brief, /^Role games-workspace on codex\./m);
  assert.match(
    brief,
    /Checkpoint \.coordination-kit\/handoffs\/game-coordinator\/current\.md/,
  );
  assert.match(brief, /Registered contacts include .*ada-the-navigator\/art/);
  assert.match(brief, /Controls, routing, backlog and delivery audits/);

  await main(ports, ["brief", "--root", root, "--role", role]);
  const artBrief = readFileSync(report.slots[0].brief.path, "utf8");
  assert.match(artBrief, /^Role ada-the-navigator\/art on codex\./m);
  assert.match(
    artBrief,
    /Owns Approved assets, visual specifications and asset pipeline work/,
  );
  assert.match(artBrief, /preserve active holds and pending decisions/);
});
