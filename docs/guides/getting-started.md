# Getting started

Set up the games-workspace coordinator checkout, register its roles and add a game. To resume existing sessions, use [game-sessions](../../skills/game-sessions/SKILL.md).

## Prerequisites

- [Getting started with Workspace Kit](https://github.com/andornaut/workspace-kit/blob/v0.20.0/docs/guides/getting-started.md), which builds on Delivery Kit and Coordination Kit.
- The Node version in `.nvmrc`, Git, `flock`, tmux and an authorized Claude or Codex harness.
- For delivery, the container runtime that each game's gate targets use and existing GitHub authentication.
- The game and kit checkouts next to this one, at the paths in [`coordination-kit.json`](../../coordination-kit.json).

## Install

From the primary games-workspace checkout, install the pinned kits and check their versions. [Commands](../reference/commands.md#kit-clis) defines `ck` and `dk`.

```sh
npm ci --ignore-scripts
ck --version --json
dk --version
```

Link each tracked project skill from `.claude/skills`, with relative links from `.codex/skills` and the Codex discovery links in `.agents/skills`.

```sh
mkdir -p .claude/skills .codex/skills .agents/skills
for skill_path in skills/*/SKILL.md; do
  skill_dir="$(dirname "$skill_path")"
  skill_name="$(basename "$skill_dir")"
  ln -sT "../../$skill_dir" ".claude/skills/$skill_name"
  ln -sT "../../.claude/skills/$skill_name" ".codex/skills/$skill_name"
  ln -sT "../../$skill_dir" ".agents/skills/$skill_name"
done
```

## Register the coordinator

The committed `coordination-kit.json` describes this workspace. A new workspace starts with the coordinator alone and adds each app and kit as it joins. [Configuration](../reference/configuration.md#coordination-kitjson) lists the keys in use.

```json
{
  "schema": 2,
  "briefRoot": "docs/roles",
  "apps": {
    "games-workspace": { "path": "." }
  }
}
```

1. Through the approved harness, create or select the coordinator project and conversation. Verify the returned project and conversation IDs, working directory and parentage, and reconcile an ambiguous creation before retrying.
2. In that conversation, run `ck join games-workspace`. The first bind creates `.coordination-kit/registry.json` and the conversation's harness becomes the role's harness. Each other role joins the same way with `ck join APP/ROLE` from its own conversation.
3. Check the configuration and the coordinator binding.

```sh
./node_modules/.bin/workspace-kit check
./node_modules/.bin/workspace-kit status games-workspace
ck role check games-workspace
dk check
```

Workspace Kit writes each Claude conversation's MCP configuration to ignored `.workspace-kit/`. Verify a Codex control socket or Claude Remote Control connection separately from these checks.

### Initialize the coordination store

The first `join` creates the file journal. After a restart, the coordinator resumes its binding with `ck join` and no address. Coordination Kit keeps every record, including the journal, its authority receipt, wake and channel state and artifacts, in this checkout's ignored [`.coordination-kit/`](https://github.com/andornaut/coordination-kit/blob/v20.4.0/docs/reference/store.md#location). When recovering a workspace, preserve the existing journal, receipt and independent backups.

## Add a game

Use [game-create](../../skills/game-create/SKILL.md) for authorized creation and its [registration contract](../../skills/game-create/contracts.md#coordinated-registration) for the coordinated writes. For an existing repository, start from its verified location, pins, roles and approvals.

1. Prepare the game repository on `main` with its source, checks, kit pins, lockfile and a schema 1 `delivery-kit.json` (see [Configuration](../reference/configuration.md#delivery-kitjson)). For a new game, set `cron` to an approved unused minute, keep `deploy.mode` `"none"` until separately approved, and start `gate` with type checking and a small boot smoke suite, keeping any check that hosted CI does not cover. Give the checkout exactly one GitHub remote with a remote HEAD (`git remote set-head origin --auto`).
2. Add `.worktrees/` to the game's `.gitignore`. Every role runs in the game's primary checkout on `main`, so verify that the native project and each persistent root conversation start there.
3. Add the game's entry, such as the object below as `apps.example-app`, to this checkout's `coordination-kit.json`. Art, Gameplay and Tech use the shared briefs in [docs/roles/](../roles/README.md). Each role's conversation then runs `ck join APP/ROLE`.
4. Install the game's locked dependencies in its primary checkout. From this checkout, validate the layout, check the selected roles and generate each role's held brief. Include the brief in the role's initial HOLD request and verify actual replies and harness capability.
5. After the approved Tech activation and before runner startup, the registered Tech initializes `paused` [delivery control](operations.md#delivery-control).

```json
{
  "name": "Example Game",
  "short": "example",
  "path": "../example-app",
  "roles": ["art", "gameplay", "tech"],
  "defaultRole": "tech"
}
```

```sh
APP_ID=example-app
dk check "$APP_ID"
./node_modules/.bin/workspace-kit check "$APP_ID"
./node_modules/.bin/workspace-kit brief "$APP_ID"
dk status "$APP_ID"
```

To start a registered frontend for held preparation, run `./node_modules/.bin/workspace-kit start ADDRESS --held` under startup authority. Record infrastructure acceptance separately from registration and preserve independent holds. Runner startup and delivery enablement need explicit approval and checked Tech readiness; the runner loads the new `delivery-kit.json` at the next [package-set change](operations.md#change-the-package-set).

## Start the workspace

```sh
npm start
```

`npm start` resumes the registered sessions on their harnesses and starts the root Delivery Kit runner when it is missing. `npm stop` pauses wakes, stops the runner and exits the sessions.

## Next step

[Operations](operations.md) covers delivery, messaging, monitoring, sessions and handoffs.
