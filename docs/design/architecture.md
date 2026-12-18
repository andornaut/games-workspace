# Architecture

Games Workspace is the configured workspace for Ada the Navigator, Archie and
Chibi. Its policies, roles and schedules compose three reusable kits. For this
workspace's installation and registration steps, see [Workspace setup](../guides/setup.md).

## Choose a setup

| Need                                              | Minimum setup                   |
| ------------------------------------------------- | ------------------------------- |
| Durable work, decisions, messages and handoffs    | Coordination Kit                |
| Scheduled or ad hoc delivery for one or more apps | Coordination Kit + Delivery Kit |
| Managed agent sessions, recovery and delivery     | All three kits                  |

Start with the [kit setup links](../../README.md#projects-and-kits) or group apps that
share operators and policies in one workspace. Each app keeps its own Git
repository, implementation language and build. The kit CLIs use Node.js.
Game Kit and Art Kit are optional game development libraries.

## Responsibility boundaries

| Component        | Owns                                                                                                                                                                          |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Coordination Kit | The role registry and durable records for work, messages, decisions, holds and handoffs. It sends wakes and wake failure reports.                                             |
| Delivery Kit     | One root runner per workspace: schedules, delivery requests, exact-commit gates, pushes, observation of CI and deployment, and delivery messages.                             |
| Workspace Kit    | Starting, stopping and recovering registered agent sessions and their startup briefs. It starts and stops the workspace's Delivery Kit runner when `delivery.managed` is set. |
| Games Workspace  | The three games' role configuration, shared policy, schedules and operational coordination.                                                                                   |
| App repository   | Product design, source, gate commands and the CI workflow that builds its release artifact.                                                                                   |

### Interface rules

- Delivery Kit reads the apps from `coordination-kit role list`. Every app
  whose checkout holds `delivery-kit.json` is a delivery app, and one root
  runner schedules them all. Each `delivery-kit.json` names its `app`; the
  display name comes from `role list`, and the remote, delivered branch and
  GitHub repository from the checkout's only remote and its HEAD. Delivery Kit
  is installed only at the workspace root.
- The runner sends each delivery event as a Coordination Kit message from
  `delivery-kit` to the app's default role (Tech) and to each `--notify`
  address. Workspace Kit passes the `delivery.notify` addresses as the
  runner's complete `--notify` set. Routine local calls rely on the trusted
  workspace.
- Workspace Kit uses only the Coordination Kit and Delivery Kit CLIs. It reads
  roles and bindings with `role list`, guards each launch with `role check` and
  runs the root Delivery Kit. Follow the
  [package-set procedure](../guides/operations.md#change-the-package-set).

## Coordinator naming and migration

[**Workspace Kit**](https://github.com/andornaut/workspace-kit) is the
reusable tool. **games-workspace** is this instance for our three games. Its
coordinator uses the public role address for commands and a stable registry
key for existing work, checkpoints and delivery recipients.

The [rename runbook](../guides/operations.md#rename-the-coordinator) covers
label changes, renaming the coordinator app and moving the live checkout.

## Projects

| Project           | Repository                                                          | Purpose                                                        |
| ----------------- | ------------------------------------------------------------------- | -------------------------------------------------------------- |
| Archie            | [archies-dog-walks](https://github.com/andornaut/archies-dog-walks) | Game                                                           |
| Chibi             | [chibis-way-home](https://github.com/andornaut/chibis-way-home)     | Game                                                           |
| Ada the Navigator | [ada-the-navigator](https://github.com/andornaut/ada-the-navigator) | Game                                                           |
| art-kit           | [art-kit](https://github.com/andornaut/art-kit)                     | Raster, frame, font and Aseprite export primitives             |
| game-kit          | [game-kit](https://github.com/andornaut/game-kit)                   | Shared TypeScript runtime, input, layout and Phaser adapters   |
| delivery-kit      | [delivery-kit](https://github.com/andornaut/delivery-kit)           | Scheduled and ad hoc delivery                                  |
| coordination-kit  | [coordination-kit](https://github.com/andornaut/coordination-kit)   | Role registry, coordination store, messaging, harness adapters |
| workspace-kit     | [workspace-kit](https://github.com/andornaut/workspace-kit)         | Session planning, startup and orchestration across apps        |

Games consume kits as dev dependencies pinned to GitHub release tarballs.
The Delivery Kit runner is pinned only at the games-workspace root. A game may
pin Delivery Kit as a library dependency, as Ada does for its source-identity
check, and keeps that pin on the root's version.

## Roles and sessions

Every game has three permanent roles, Art, Gameplay and Tech. Each registered kit has one role, and the workspace has one coordinator. Each role is a long-running agent session (Claude or Codex) in its app's primary checkout on the default branch; the roles of a game share its checkout. Roles have no worktrees or branches of their own.

- Art and Gameplay design and build within their scope through workers.
- Tech owns the game's `main`, integrates reviewed work and supplies checked source and pins. Tech is each game's default role and receives its delivery messages. The coordinator takes over delivery operations only after a verified transfer.
- Kit roles own their kit's source, interfaces, checks and releases.
- The games-workspace coordinator owns shared policy, routing, the registry, monitoring and the status audit. It coordinates; it does not implement game or kit work.

Substantive work goes to short-lived workers, each in its own worktree at `.worktrees/<work-id>` on branch `<work-id>`. The parent role reviews and integrates their results by fast-forward.

Each role's brief in [docs/roles/](../roles/README.md) defines its
responsibilities, boundaries and tools. Workspace Kit hands it to the role's
sessions at startup.

## coordination-kit: how roles talk and keep records

All roles use the [workspace-pinned CLI](../guides/operations.md#role-messaging)
with Games Workspace as its root. The registry binds role addresses to native
conversations; each role works in its app's primary checkout. The file journal owns live work and message state,
and Coordination Kit rebuilds query indexes from it.

`msg send` stores the original before attempting a guarded wake. `msg inbox`
records delivery when the recipient collects it. The recipient then closes it
with `msg close` or `msg transfer`.
Native prompt visibility and durable decision state are separate observations.
Use the [operations guide](../guides/operations.md#role-messaging) for commands
and the [retention policy](game-policies.md#message-retention) for closure.

## delivery-kit: how games ship

One root runner runs the Delivery Kit installed at the games-workspace root.
For each game it runs the game's gate commands on the exact commit of its
default branch (`main`), pushes that commit, watches hosted CI and deployment,
and sends delivery messages through Coordination Kit.
GitHub Actions builds and deploys each admitted commit to Cloudflare. The
[delivery workflow](../guides/operations.md#delivery) owns the schedule,
documentation-only path and recovery procedure.

## How work flows

1. The user approves the work. The owner starts its work file and sends any cross-role requests through Coordination Kit.
2. Art and Gameplay hand checked branches to Tech. Tech reviews and integrates the changes into local `main`.
3. Delivery Kit reports the gate, push, CI and deployment for the captured commit. The coordinator routes failures to Tech.
4. The owner records acceptance and finishes the [work lifecycle](game-policies.md#work-lifecycle).

Keep design and work specifications in Git with their app. Use the coordination
store for current ownership, progress, questions and holds.

## Monitoring

The games-workspace coordinator reconciles messages and handoffs on inbox notices, owner updates and requested reviews. [Monitoring](../guides/operations.md#monitoring) defines the evidence and procedure.

## Ownership and authority

- Only the user makes decisions. Roles ask through structured prompts with a recommendation first, and an unanswered question blocks only the work that depends on it.
- The registry, role briefs and tool lists grant no activation, write, publication or delivery authority.
- Each role writes only in its app's checkout, its workers' worktrees and its own records. Only the owner writes its work, question and hold records. The registry changes only through Coordination Kit `join`, handoff and `rename` commands.
- Delivery is never paused for polish. Required red gates, game-breaking failures and explicit user pauses are the only delivery blockers.
- Shared product rules live in [game policies](game-policies.md); game-specific specifications stay with each game.

## Where state lives

Games Workspace tracks this instance's configuration, kit pins, role briefs
and shared policy. Workspace Kit
owns the reusable session launcher, recovery and role-brief rendering. Coordination Kit owns the store and messaging implementation. Delivery
Kit owns the delivery engine and generic workflow templates.

Each game tracks its own design, assets, code, tests and delivery configuration.
Game Kit and Art Kit track their reusable libraries and tools. Keep per-app
acceptance checks with the app and reusable behavior tests with the kit.

This example shows the primary coordinator checkout alongside Archie and one kit.
Game and kit paths are relative to the coordinator checkout in `coordination-kit.json`.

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

| Location                                                                                          | Contents                                                                                                                                     |
| ------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Each repository, tracked source                                                                   | Source, tests, checked configuration, lockfiles, design, approved work specifications and public decision lines.                             |
| Each repository, ignored `.worktrees/`                                                            | Worker checkouts. Commits belong to the owning repository.                                                                                   |
| Coordinator `.coordination-kit/registry.json`                                                     | Native role bindings and effective harnesses.                                                                                                |
| Coordinator `.coordination-kit/coordination/` and `.coordination-kit/coordination-authority.json` | The canonical journal, committed role records and verified authority selection.                                                              |
| Coordinator `.coordination-kit/wake/`, `channel/` and `artifacts/`                                | Wake and channel state and evidence artifacts. Every Coordination Kit record stays in `.coordination-kit/`; there is no external state root. |
| Coordinator `.coordination-kit/handoffs/`                                                         | Live checkpoints.                                                                                                                            |
| Coordinator `.delivery-kit/` and `.delivery-kit/apps/<app>/bus/`                                  | Root runner locks and log, and each game's delivery control, runner state, outbox and logs.                                                  |
| Coordinator `.workspace-kit/`                                                                     | Workspace Kit locks, generated briefs and Claude frontend launch configuration.                                                              |
| Coordinator `var/handoffs/`                                                                       | Review receipts, retained evidence and checkpoint history.                                                                                   |
| Coordinator `var/transactions/<repository>/<work-id>/<attempt>/`                                  | Generated handoff data removed after closure and the last consumer.                                                                          |
| Coordinator `var/reviews/` and `var/scratch/`                                                     | Retained review evidence and temporary output as needed.                                                                                     |
| Outside the coordinator checkout                                                                  | Independent backups and restore evidence.                                                                                                    |
| GitHub releases                                                                                   | Exact kit archives pinned in consumer lockfiles and verified by checksum.                                                                    |

Commit reviewable inputs. Keep live messages, questions, holds, private evidence, native IDs,
locks, generated runtime files and secret values out of Git. Keep credential references in an
approved configuration where required. See [workspace setup](../guides/setup.md#initialize-the-coordination-store)
for journal initialization and recovery.
