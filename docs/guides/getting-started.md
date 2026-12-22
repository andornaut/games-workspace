# Getting started

Set up the games-workspace coordinator checkout after [Workspace Kit's getting started](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/getting-started.md), which covers the kit prerequisites, installation and registration. To recover a role, use Workspace Kit's [recover a role](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/operations.md#recover-a-role).

## Prerequisites

- The Node version in `.nvmrc` and an authorized Claude or Codex harness.
- For delivery, the container runtime that each game's gate targets use and existing GitHub authentication.
- The game and kit checkouts next to this one, at the paths in [`coordination-kit.json`](../../coordination-kit.json).

## Install

From the primary games-workspace checkout, install the pinned kits. [Commands](../reference/commands.md#kit-clis) defines `ck`.

```sh
npm ci --ignore-scripts
```

The project skills, including Coordination Kit's and Workspace Kit's managed skills, are committed in `.agents/skills/` with the `.claude/skills` link, the [skill layout](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/getting-started.md#link-the-project-skills) that `ck role join` requires.

## Register the coordinator

The committed `coordination-kit.json` describes this workspace ([values](../reference/configuration.md#coordination-kitjson)).

1. Through the approved harness, create or select the coordinator project and conversation in this checkout. Verify the returned project and conversation IDs, working directory and parentage, and reconcile an ambiguous creation before retrying.
2. In that conversation, run `ck role join games-workspace`. Each other role joins from its own conversation with `ck role join ADDRESS`, where the address is the app ID for a kit and `APP/ROLE` for a game role.
3. Run `./node_modules/.bin/workspace-kit check`, which also runs Coordination Kit's and Delivery Kit's checks. Verify a Codex control socket or Claude Remote Control connection separately.

When recovering a workspace, preserve the existing `.coordination-kit/` store and independent backups.

## Add a game

Use [game-create](../../.agents/skills/game-create/SKILL.md) for authorized creation and its [registration contract](../../.agents/skills/game-create/contracts.md#coordinated-registration) for the coordinated writes. For an existing repository, start from its verified location, pins, roles and approvals.

1. Prepare the game repository on `main` with its source, checks, kit pins, lockfile and a schema 1 `delivery-kit.json` ([values](../reference/configuration.md#delivery-kitjson)). For a new game, set `cron` to an approved unused minute, omit `deploy` until deployment is separately approved, and start `gate` with type checking and a small boot smoke suite, keeping any check that hosted CI does not cover. Meet Delivery Kit's [Git settings](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/configuration.md#git-settings).
2. Add `.worktrees/` to the game's `.gitignore`, and keep project skills in `.agents/skills/` with a committed `.claude/skills` link to `../.agents/skills`. Every role runs in the game's primary checkout on `main`, so verify that the native project and each persistent root conversation start there.
3. Add the game's entry, such as the object below as `apps.example-app`, to this checkout's `coordination-kit.json`. Art, Gameplay and Tech use the shared role instructions in [docs/roles/](../roles/README.md). Each role's conversation then runs `ck role join APP/ROLE`, which installs Coordination Kit's skills in the game's `.agents/skills/`; commit them in the game.
4. Install the game's locked dependencies in its primary checkout. From this checkout, check the game and inspect each role's startup instructions. Start each role with `./node_modules/.bin/workspace-kit start ADDRESS`, which sends them, and verify actual replies and harness capability.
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
./node_modules/.bin/workspace-kit check "$APP_ID"
./node_modules/.bin/workspace-kit instructions "$APP_ID"
```

Start a registered frontend only under startup authority. Record infrastructure acceptance separately from registration and preserve independent holds. Runner startup and delivery enablement need explicit approval and checked Tech readiness; the runner loads the new `delivery-kit.json` at the next [package-set change](operations.md#change-the-package-set).

## Start the workspace

Run `npm start`. [Operations](operations.md) covers delivery, monitoring, storage, sessions and handoffs.
