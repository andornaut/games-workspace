import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  assertHarness,
  classifyPane,
  confirmChannelPrompts,
  main,
  selectRoles,
} from "@andornaut/workspace-kit/start";

const claudeId = "12345678-1234-1234-1234-123456789abc";
const codexId = "abcdefab-1234-1234-1234-123456789abc";
const registry = {
  revision: 3,
  harness: "claude",
  host: { root: "." },
  roles: {
    "game-coordinator": {
      publicName: "games-workspace",
      worktree: ".",
      conversations: { claude: "c0000000-0000-0000-0000-000000000000" },
    },
    "game/tech": {
      worktree: "../game/.worktrees/tech",
      conversations: { claude: claudeId, codex: codexId },
    },
    "game/art": {
      worktree: "../game/.worktrees/art",
      harness: "codex",
      conversations: { claude: claudeId, codex: codexId },
    },
  },
  operations: { game: { busOwner: "game/tech" } },
};
const dialog = (option = "❯ 1. I am using this for local development") =>
  [
    " WARNING: Loading development channels",
    "",
    " --dangerously-load-development-channels is for local channel development only.",
    "",
    " Channels: server:delivery-kit-monitor",
    "",
    ` ${option}`,
    "   2. Exit",
    "",
    " Enter to confirm · Esc to cancel",
  ].join("\n");

test("roles default to every registered role and reject unknown names", () => {
  assert.deepEqual(selectRoles(registry, []), [
    "game-coordinator",
    "game/art",
    "game/tech",
  ]);
  assert.deepEqual(selectRoles(registry, ["game/tech", "game/tech"]), [
    "game/tech",
  ]);
  assert.deepEqual(selectRoles(registry, ["games-workspace"]), [
    "game-coordinator",
  ]);
  assert.throws(() => selectRoles(registry, ["nope"]), /nope/);
});

test("harness option only asserts the registry and names game-handoff on refusal", () => {
  assert.doesNotThrow(() =>
    assertHarness(registry, undefined, ["game/art", "game/tech"]),
  );
  assert.doesNotThrow(() =>
    assertHarness(registry, "claude", ["game-coordinator", "game/tech"]),
  );
  assert.throws(
    () => assertHarness(registry, "claude", ["game/art", "game/tech"]),
    (error) =>
      /game\/art \(codex\)/.test(error.message) &&
      !/game\/tech/.test(error.message) &&
      /complete a handoff/i.test(error.message),
  );
});

const channel = "delivery-kit-monitor";
const classifyDeliveryChannel = (text) => classifyPane(text, channel);

test("only the exact highlighted channel dialog is confirmable", () => {
  assert.equal(classifyDeliveryChannel(dialog()), "channels");
  assert.equal(
    classifyDeliveryChannel(
      dialog("  1. I am using this for local development"),
    ),
    "other-prompt",
  );
  assert.equal(
    classifyDeliveryChannel(dialog().replace("delivery-kit-monitor", "other")),
    "other-prompt",
  );
  assert.equal(
    classifyDeliveryChannel(`${dialog()}\n> draft text`),
    "other-prompt",
  );
  assert.equal(
    classifyDeliveryChannel(
      "Do you trust the files in this folder?\n❯ 1. Yes\n  2. No",
    ),
    "trust",
  );
  assert.equal(
    classifyDeliveryChannel(
      "WARNING: Claude Code running in Bypass Permissions mode\n❯ 1. No, exit\n  2. Yes, I accept",
    ),
    "other-prompt",
  );
  assert.equal(classifyDeliveryChannel("Welcome back\n"), "none");
});

function fakeClock() {
  let now = 0;
  return { now: () => now, sleep: async (ms) => void (now += ms) };
}

test("channel confirmation sends one Enter and never answers other prompts", async () => {
  const sent = [];
  const screens = {
    "%1": [dialog(), dialog(), "Welcome back"],
    "%2": ["Do you trust the files in this folder?\n❯ 1. Yes"],
    "%3": ["loading"],
  };
  const tmux = (args) => {
    if (args[0] === "send-keys") return void sent.push(args);
    const queue = screens[args.at(-1)];
    return queue.length > 1 ? queue.shift() : queue[0];
  };
  const results = await confirmChannelPrompts({ tmux, ...fakeClock() }, 5000, [
    { role: "a", pane: "%1", channel },
    { role: "b", pane: "%2", channel },
    { role: "c", pane: "%3", channel },
  ]);
  assert.deepEqual(sent, [["send-keys", "-t", "%1", "Enter"]]);
  const byRole = Object.fromEntries(results.map((r) => [r.role, r]));
  assert.equal(byRole.a.result, "channel prompt confirmed");
  assert.match(byRole.b.blocked, /Directory-trust/);
  assert.match(byRole.c.blocked, /not observed/);
});

test("start refuses a harness mismatch before touching sessions or runners", async () => {
  const touched = [];
  const ports = {
    loadLayout: () => ({ root: "/", config: { games: { game: {} } } }),
    readRegistry: () => registry,
    sessions: () => touched.push("sessions"),
    dk: () => touched.push("dk"),
  };
  await assert.rejects(
    main(ports, ["--root", "/", "--harness", "claude"]),
    /complete a handoff/i,
  );
  assert.deepEqual(touched, []);
});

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
        CODEX_THREAD_ID: codexId,
        CLAUDE_CODE_SESSION_ID: claudeId,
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

test("start skips externally managed runners and rejects unknown app metadata", async () => {
  const ports = {
    loadLayout: () => ({ root: "/", config: { apps: { game: {} } } }),
    readRegistry: () => registry,
    dk: () => assert.fail("start contacted an externally managed runner"),
    output: (text) => assert.doesNotMatch(text, /runner /),
    sessions: ({ output }) =>
      output(JSON.stringify({ slots: [{ role: "game/tech", state: "live" }] })),
  };
  const selection = ["--root", "/", "--role", "game/tech"];
  assert.equal(
    await main(
      {
        ...ports,
        readFile: () =>
          JSON.stringify({ deliveryStartup: { game: "external" } }),
      },
      selection,
    ),
    0,
  );
  await assert.rejects(
    main(
      {
        ...ports,
        readFile: () =>
          JSON.stringify({ deliveryStartup: { gaem: "external" } }),
        sessions: () => assert.fail("start used invalid metadata"),
      },
      selection,
    ),
    /unknown app in deliveryStartup: gaem/i,
  );
});
