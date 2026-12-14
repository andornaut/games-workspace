import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { main } from "@andornaut/workspace-kit/start";

test("the workspace profile starts only the selected app runner without session identity or inherited SSH", async () => {
  const readProfile = (name) =>
    JSON.parse(readFileSync(new URL(`../${name}`, import.meta.url), "utf8"));
  const config = readProfile("coordination-kit.json");
  const settings = readProfile("workspace-kit.json");
  const app = "ada-the-navigator";
  const role = `${app}/tech`;
  const selectedRegistry = {
    revision: 3,
    harness: "codex",
    host: { root: "." },
    roles: Object.fromEntries(
      Object.keys(config.apps).map((appId) => [`${appId}/tech`, {}]),
    ),
    operations: Object.fromEntries(
      Object.keys(config.apps).map((appId) => [
        appId,
        { busOwner: `${appId}/tech` },
      ]),
    ),
  };
  const responses = [
    {
      status: "not running",
      runner_lock_held: false,
      loop_lock_held: false,
    },
    {
      schema: 1,
      appId: app,
      method: "spawn",
      pid: 5151,
      status: { running: true },
    },
    {
      status: "running",
      runner_lock_held: true,
      loop_lock_held: true,
      identity: { pid: 5151 },
      identity_status: "current",
      coordinator_cli: { supported: true },
    },
  ];
  const calls = [];
  const lines = [];
  const result = await main(
    {
      loadLayout: () => ({ root: "/", config }),
      readRegistry: () => selectedRegistry,
      readFile: () => JSON.stringify(settings),
      env: {
        PATH: "/bin",
        CODEX_THREAD_ID: "abcdefab-1234-1234-1234-123456789abc",
        CLAUDE_CODE_SESSION_ID: "12345678-1234-1234-1234-123456789abc",
        SSH_AUTH_SOCK: "/fixture/socket",
      },
      output: (text) => lines.push(...text.split("\n")),
      sessions: ({ output }, args) => {
        assert.deepEqual(args, ["resume", "--role", role, "--root", "/"]);
        output(
          JSON.stringify({
            slots: [{ role, harness: "codex", state: "blocked" }],
          }),
        );
      },
      dk: (appId, args, env) => {
        assert.equal(appId, app);
        assert.deepEqual(env, { PATH: "/bin", DELIVERY_KIT_ROOT: "/" });
        calls.push(args);
        assert.ok(responses.length);
        return { status: 0, stdout: JSON.stringify(responses.shift()) };
      },
    },
    ["--root", "/", "--role", role],
  );
  assert.equal(result, 1, "the separate session failure remains visible");
  assert.deepEqual(calls, [
    ["status", "--app", app],
    ["runner", "start", "--app", app],
    ["status", "--app", app],
  ]);
  assert.match(lines[0], /role ada-the-navigator\/tech  codex  blocked/);
  assert.equal(lines[1], "runner ada-the-navigator  pid 5151  started");
});
