# Architecture

Games Workspace is the configured workspace for Ada the Navigator, Archie and Chibi. It composes Workspace Kit, Delivery Kit and Coordination Kit (the [stack](../../README.md#stack)) with this workspace's roles, shared policy and schedules. [Getting started](../guides/getting-started.md) covers installation and registration.

## Responsibility boundaries

| Component        | Owns                                                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Coordination Kit | The role registry and durable records for work, messages, decisions, holds and handoffs. It sends wakes and wake failure reports.                                             |
| Delivery Kit     | One root runner per workspace: schedules, delivery requests, exact-commit gates, pushes, observation of CI and deployment, and delivery messages.                             |
| Workspace Kit    | Starting, stopping and recovering registered agent sessions and their startup briefs. It starts and stops the workspace's Delivery Kit runner when `delivery.managed` is set. |
| Games Workspace  | The three games' role configuration, shared policy, schedules and operational coordination.                                                                                   |
| App repository   | Product design, source, gate commands and the CI workflow that builds its release artifact.                                                                                   |

### Interface rules

- Delivery Kit reads the apps from `coordination-kit role list`. Every app whose checkout holds `delivery-kit.json` is a delivery app, and one root runner schedules them all. Delivery Kit is installed only at the workspace root.
- The runner sends each delivery event as a Coordination Kit message from `delivery-kit` to the app's default role (Tech) and to each `delivery.notify` address, which Workspace Kit passes as the runner's complete `--notify` set. Routine local calls rely on the trusted workspace.
- Workspace Kit uses only the Coordination Kit and Delivery Kit CLIs. It reads roles and bindings with `role list`, guards each launch with `role check` and runs the root Delivery Kit. Kit upgrades follow the [package-set procedure](../guides/operations.md#change-the-package-set).

## Kit pins

The README lists the [projects](../../README.md#projects). Games consume kits as dev dependencies pinned to GitHub release tarballs. The Delivery Kit runner is pinned only at the games-workspace root. A game may pin Delivery Kit as a library dependency, as Ada the Navigator does for its source-identity check, and keeps that pin on the root's version.

## Roles and sessions

Every game has three permanent roles, Art, Gameplay and Tech. Each registered kit has one role, and the workspace has one coordinator, `games-workspace`. Each role is a long-running agent session (Claude or Codex) in its app's primary checkout on the default branch; the roles of a game share its checkout. Roles have no worktrees or branches of their own.

- Art and Gameplay design and build within their scope through workers.
- Tech owns the game's `main`, integrates reviewed work and supplies checked source and pins. Tech is each game's default role and receives its delivery messages. The coordinator takes over delivery operations only after a verified transfer.
- Kit roles own their kit's source, interfaces, checks and releases.
- The games-workspace coordinator owns shared policy, routing, the registry, monitoring and the status audit. It coordinates; it does not implement game or kit work.

Substantive work goes to short-lived workers, each in its own worktree at `.worktrees/<work-id>` on branch `<work-id>`. The parent role reviews and integrates their results by fast-forward.

Each role's brief in [docs/roles/](../roles/README.md) defines its responsibilities, boundaries and tools, and Workspace Kit hands it to the role's sessions at startup.

## Coordination

All roles use the [workspace-pinned CLI](../reference/commands.md#kit-clis) with Games Workspace as its root. The registry binds role addresses to native conversations, and the file journal under `.coordination-kit/` holds work and message state. Messages follow Coordination Kit's [message design](https://github.com/andornaut/coordination-kit/blob/v20.4.0/docs/design/messages.md): the store holds each original, a wake only asks the recipient to collect its inbox, and the recipient closes or transfers what it handled. Native prompt visibility and durable decision state are separate observations. [Role messaging](../guides/operations.md#role-messaging) gives the procedure and [message retention](game-policies.md#message-retention) the closure rules.

## Delivery

One root runner runs the Delivery Kit installed at the games-workspace root, as Delivery Kit's [runner design](https://github.com/andornaut/delivery-kit/blob/v18.1.0/docs/design/runner.md) describes. For each game it gates the exact commit of `main`, pushes it, watches hosted CI and deployment and sends delivery messages through Coordination Kit. GitHub Actions builds and deploys each admitted commit to Cloudflare. [Delivery](../guides/operations.md#delivery) gives the workflow, the documentation-only path and recovery.

## How work flows

1. The user approves the work. The owner starts its work file and sends any cross-role requests through Coordination Kit.
2. Art and Gameplay hand checked branches to Tech. Tech reviews and integrates the changes into local `main`.
3. Delivery Kit reports the gate, push, CI and deployment for the captured commit. The coordinator routes failures to Tech.
4. The owner records acceptance and finishes the [work lifecycle](game-policies.md#work-lifecycle).

Keep design and work specifications in Git with their app. Use the coordination store for current ownership, progress, questions and holds. The coordinator reconciles messages and handoffs on inbox notices, owner updates and requested reviews, following [monitoring](../guides/operations.md#monitoring).

## Ownership and authority

- Only the user makes decisions. Roles ask through structured prompts with a recommendation first, and an unanswered question blocks only the work that depends on it.
- The registry, role briefs and tool lists grant no activation, write, publication or delivery authority.
- Each role writes only in its app's checkout, its workers' worktrees and its own records. Only the owner writes its work, question and hold records. The registry changes only through Coordination Kit `join`, handoff and [`rename`](../guides/operations.md#rename-the-coordinator) commands.
- Delivery is never paused for polish. Required red gates, game-breaking failures and explicit user pauses are the only delivery blockers.
- Shared product rules live in [game policies](game-policies.md); game-specific specifications stay with each game.

## Where state lives

Games Workspace tracks this instance's configuration, kit pins, role briefs and shared policy. Workspace Kit owns the reusable session launcher, recovery and brief rendering, Coordination Kit the store and messaging implementation, and Delivery Kit the delivery engine and workflow templates. Each game tracks its own design, assets, code, tests and delivery configuration. Game Kit and Art Kit track their reusable libraries and tools. Keep per-app acceptance checks with the app and reusable behavior tests with the kit.

Game and kit paths are relative to the coordinator checkout in `coordination-kit.json`. This example shows the coordinator alongside Archie:

```text
workspace/
  games-workspace/
    coordination-kit.json            tracked app and role configuration
    workspace-kit.json               tracked session and delivery settings
    package.json, package-lock.json  tracked kit pins
    docs/, scripts/, skills/, tests/ tracked policy, role briefs, tooling and checks
    .worktrees/                      ignored worker checkouts
    node_modules/                    local installation
    .coordination-kit/               ignored coordination state
      registry.json                  native bindings
      coordination-authority.json    selects the active file authority
      coordination/                  authoritative journal and role records
      wake/, channel/, artifacts/    wake and channel state and artifacts
      handoffs/archies-dog-walks/tech/current.md  Tech checkpoint
    .delivery-kit/                   ignored root runner state
      apps/archies-dog-walks/bus/    game runner state and delivery control
    .workspace-kit/                  ignored briefs and Claude frontend configuration
    var/                             ignored historical evidence
      handoffs/                      retained evidence and checkpoint history
        apps/archies-dog-walks/      app handoff evidence
      transactions/                  disposable handoff attempts by repository and work ID
  archies-dog-walks/
    delivery-kit.json                tracked game delivery configuration
    package.json, package-lock.json  tracked game dependencies and pins
    docs/design/, docs/work/         tracked design and work specifications
    .worktrees/                      ignored worker checkouts
      adw-0123/                      one per work item
```

| Path in this checkout                                            | Tracked | Contents                                                                                                           |
| ---------------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------ |
| `coordination-kit.json`, `workspace-kit.json`, `.nvmrc`          | yes     | [Configuration](../reference/configuration.md)                                                                     |
| `package.json`, `package-lock.json`                              | yes     | The pinned Coordination Kit, Delivery Kit and Workspace Kit releases                                               |
| `docs/`                                                          | yes     | Guides, reference, design, shared policy, role briefs and work records                                             |
| `scripts/`, `tests/container/`, `Makefile`                       | yes     | The handoff storage check and the isolated `make check` wrappers                                                   |
| `skills/`                                                        | yes     | Coordinator skills for game creation, handoff, session recovery and status                                         |
| `.github/`                                                       | yes     | Source check and AI attribution workflows, Dependabot configuration                                                |
| `node_modules/`                                                  | no      | The installed kits                                                                                                 |
| `.worktrees/`                                                    | no      | Worker checkouts; commits belong to this repository                                                                |
| `.coordination-kit/registry.json`                                | no      | Native role bindings and effective harnesses                                                                       |
| `.coordination-kit/coordination/`, `coordination-authority.json` | no      | The canonical journal, committed role records and verified authority selection                                     |
| `.coordination-kit/wake/`, `channel/`, `artifacts/`              | no      | Wake and channel state and evidence artifacts; there is no external state root                                     |
| `.coordination-kit/handoffs/`                                    | no      | Live checkpoints                                                                                                   |
| `.delivery-kit/`                                                 | no      | Root runner locks and log, and each game's delivery control, runner state, outbox and logs under `apps/<app>/bus/` |
| `.workspace-kit/`                                                | no      | Workspace Kit locks, generated briefs and Claude frontend launch configuration                                     |
| `var/handoffs/`                                                  | no      | Review receipts, retained evidence and checkpoint history                                                          |
| `var/transactions/<repository>/<work-id>/<attempt>/`             | no      | Generated handoff data, removed after closure and the last consumer                                                |
| `var/reviews/`, `var/scratch/`                                   | no      | Retained review evidence and temporary output                                                                      |
| `.claude/`, `.codex/`, `.agents/`                                | no      | Harness-local files, project skill links and Coordination Kit's managed skills                                     |

Outside this checkout, each repository's tracked source holds its source, tests, configuration, lockfiles, design, approved work specifications and public decision lines, and its ignored `.worktrees/` holds worker checkouts. Independent backups and restore evidence live outside the coordinator checkout. GitHub releases hold the exact kit archives that consumer lockfiles pin and verify by checksum.

Commit reviewable inputs. Keep live messages, questions, holds, private evidence, native IDs, locks, generated runtime files and secret values out of Git. Keep credential references in an approved configuration where required. See [Initialize the coordination store](../guides/getting-started.md#initialize-the-coordination-store) for the journal.
