# Getting started

Set up the games-workspace coordinator checkout after [Workspace Kit's getting started](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/getting-started.md), which covers the kit prerequisites, installation and registration. To recover a session, use Workspace Kit's [operations guide](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/operations.md).

## Prerequisites

- The Node version in `.nvmrc` and an authorized Claude or Codex harness.
- For delivery, the container runtime that each game's gate targets use and existing GitHub authentication.
- The game and kit checkouts next to this one, at the paths in [`coordination-kit.json`](../../coordination-kit.json).

## Install

From the primary games-workspace checkout, install the pinned kits. Kit commands in these guides run with the CLIs installed here (`node node_modules/@andornaut/<kit>/dist/cli.js --root <checkout>`, or `./node_modules/.bin/workspace-kit`), never `npx` or a game-local copy.

```sh
npm ci --ignore-scripts && npm run prepare
```

The project skill [game-create](../../.agents/skills/game-create/SKILL.md) is committed in `.agents/skills/` with the `.claude/skills` link.

## Register the coordinator

The committed `coordination-kit.json` describes this workspace.

1. Through the approved harness, create or select the coordinator project and conversation in this checkout. Verify the returned project and conversation IDs, working directory and parentage, and reconcile an ambiguous creation before retrying.
2. In that conversation, run Coordination Kit's `crew join games-workspace`. Workspace Kit's `start` joins each session it launches; a conversation started by hand runs `crew join ADDRESS` with the crew's [address](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/commands.md#addresses).
3. Run `./node_modules/.bin/workspace-kit check`, which also runs Coordination Kit's and Delivery Kit's checks. Verify a Codex control socket or Claude Remote Control connection separately.

When recovering a workspace, preserve the existing `.coordination-kit/` store and independent backups.

## Add a game

Use [game-create](../../.agents/skills/game-create/SKILL.md) for authorized creation and its [registration contract](../../.agents/skills/game-create/contracts.md#coordinated-registration) for the coordinated writes. For an existing repository, start from its verified location, pins, crews and approvals.

1. Prepare the game repository on `main` with its source, checks, kit pins, lockfile and a schema 1 `delivery-kit.json` ([configuration](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/configuration.md#app-delivery-kitjson)). For a new game, set `cron` to an approved unused minute, omit `deploy` until deployment is separately approved, and start `gate` with type checking and a small boot smoke suite, keeping any check that hosted CI does not cover. Meet Delivery Kit's [Git settings](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/configuration.md#git-settings).
2. Add `.worktrees/` to the game's `.gitignore`. Every crew runs in the game's primary checkout on `main`, so verify that each session starts there.
3. Add the game's entry, such as the object below as `apps.example-app`, to this checkout's `coordination-kit.json` and commit it, then run Coordination Kit's `init`, which writes Coordination Kit's section into each app's local `AGENTS.md`. Art, Gameplay and Tech use the shared crew instructions in [docs/crews/](../crews/README.md).
4. Install the game's locked dependencies in its primary checkout. From this checkout, run `./node_modules/.bin/workspace-kit check`, then start each crew with `./node_modules/.bin/workspace-kit start example-app/CREW --harness HARNESS`, which creates its conversation, joins it and sends its startup instructions. Verify actual replies and harness capability.
5. After the approved Tech activation and before runner startup, the registered Tech pauses the app with Delivery Kit's `delivery pause example-app --reason TEXT` ([delivery control](operations.md#delivery-control)) and verifies `status`.

```json
{
  "name": "Example Game",
  "short": "example",
  "path": "../example-app",
  "crews": ["art", "gameplay", "tech"],
  "defaultCrew": "tech"
}
```

Start a session only under startup authority. Record infrastructure acceptance separately from registration and preserve independent blocks and pauses. Runner startup and delivery enablement need explicit approval and checked Tech readiness; the runner loads the new `delivery-kit.json` at the next [package-set change](operations.md#change-the-package-set).

## Start the workspace

Run `npm start -- --harness claude` to create every crew's session; `npm start` alone resumes existing sessions. [Operations](operations.md) covers delivery, monitoring, storage and sessions.
