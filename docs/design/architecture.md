# Architecture

Games Workspace is the configured workspace for Ada the Navigator, Archie and
Chibi. Its policies, roles and schedules compose three reusable kits. For this
workspace's installation and registration steps, see [Workspace setup](../guides/setup.md).

## Choose a setup

| Need                                                      | Minimum setup                    |
| --------------------------------------------------------- | -------------------------------- |
| Durable work, decisions, messages and handoffs            | Coordination Kit                 |
| Scheduled or ad hoc delivery for one or more apps         | Delivery Kit                     |
| Delivery tied to registered operators, events and reviews | Coordination Kit + Delivery Kit  |
| Managed agent sessions and recovery, even for one app     | Coordination Kit + Workspace Kit |
| Managed sessions and delivery lanes from one workspace    | All three kits                   |

Start with the [kit setup links](../../README.md#choose-a-setup) or group apps that
share operators and policies in one workspace. Each app keeps its own Git
repository, implementation language and build. The kit CLIs use Node.js.
Game Kit and Art Kit are optional game development libraries.

## Responsibility boundaries

| Component        | Owns                                                                                                                                       |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Coordination Kit | The role registry and durable records for work, messages, decisions, holds and handoffs. It builds review briefs and routes notifications. |
| Delivery Kit     | Lane schedules, delivery requests, isolated gates, exact-commit pushes and observation of CI and deployment.                               |
| Workspace Kit    | Planning, starting and recovering registered agent sessions. It starts Delivery Kit runners for explicitly delegated lanes.                |
| Games Workspace  | The three games' role configuration, shared policy, schedules and operational coordination.                                                |
| App repository   | Product design, source, gate commands and the CI workflow that builds its release artifact.                                                |

### Interface rules

- Standalone Delivery Kit gets its lanes from `delivery-workspace.json`.
  Every lane uses its app's `delivery-kit.json` for checks and delivery.
- A coordinated installation selects an adapter in `delivery-adapter.json`.
  The adapter reads the Coordination Kit registry, checks the configured
  active bus owner and hold state, and forwards events and reviews. Routine
  local calls rely on the trusted workspace. One app can use Delivery Kit's
  adapter with a single registered operator.
- Games Workspace selects Workspace Kit's packaged adapter. It checks the
  workspace's admission state and delegates to Delivery Kit's adapter. A
  selector change affects every resident using the path. Follow the
  [runner replacement procedure](../guides/operations.md#update-a-runner).
- Give each review route one caller. Use an operator invocation, an existing
  scheduler or a configured Delivery Kit lane. Coordination Kit owns the review
  regardless of the caller.

## Coordinator naming and migration

[**Workspace Kit**](https://github.com/andornaut/workspace-kit) is the
reusable tool. **games-workspace** is this instance for our three games. Its
coordinator uses the public role address for commands and a stable registry
key for existing work, checkpoints and delivery routes.

The [rename runbook](../guides/operations.md#rename-the-coordinator) covers
label changes, publishing a role address and moving the live checkout.

## Current game workspace

Workspace Kit starts registered roles and any delegated Delivery Kit lanes.
Agents use the shared Coordination Kit inbox. Each game has one resident
runner. GitHub Actions
builds and deploys each admitted game commit to Cloudflare.

## Projects

| Project           | Repository                                                          | Purpose                                                        |
| ----------------- | ------------------------------------------------------------------- | -------------------------------------------------------------- |
| Archie            | [archies-dog-walks](https://github.com/andornaut/archies-dog-walks) | Game                                                           |
| Chibi             | [chibis-way-home](https://github.com/andornaut/chibis-way-home)     | Game                                                           |
| Ada the Navigator | [ada-the-navigator](https://github.com/andornaut/ada-the-navigator) | Game                                                           |
| art-kit           | [art-kit](https://github.com/andornaut/art-kit)                     | Raster, frame, font and Aseprite export primitives             |
| game-kit          | [game-kit](https://github.com/andornaut/game-kit)                   | Shared TypeScript runtime, input, layout and Phaser adapters   |
| delivery-kit      | [delivery-kit](https://github.com/andornaut/delivery-kit)           | Scheduled and ad hoc delivery, with optional review triggers   |
| coordination-kit  | [coordination-kit](https://github.com/andornaut/coordination-kit)   | Role registry, coordination store, messaging, harness adapters |
| workspace-kit     | [workspace-kit](https://github.com/andornaut/workspace-kit)         | Session planning, startup and orchestration across apps        |

Games consume kits as dev dependencies pinned to GitHub release tarballs.

## Roles and sessions

Every game has three permanent roles, Art, Gameplay and Tech. Each registered kit has one role, and the workspace has one coordinator. Each role is a long-running agent session (Claude or Codex) with its own Git worktree in the owning repository's ignored `.worktrees/` directory.

- Art and Gameplay design and build within their scope on their own branches.
- Tech owns the game's `main`, integrates reviewed work and supplies checked source and pins. The active bus owner is named in the registry. The coordinator takes over bus operations only after a verified transfer.
- Kit roles own their kit's source, interfaces, checks and releases.
- The games-workspace coordinator owns shared policy, routing, the registry, the scheduled reviews and the status audit. It coordinates; it does not implement game or kit work.

Substantive work goes to short-lived workers, each in its own worktree and branch. The parent role reviews and integrates their results.

The [role catalog](../../roles.json) defines roles, scopes and boundaries.
Workspace Kit uses it to build startup briefs.

## coordination-kit: how roles talk and keep records

All roles use the [workspace-pinned CLI](../guides/operations.md#role-messaging)
with Games Workspace as its root. The registry binds role addresses to native
conversations and worktrees. The file journal owns live work and message state,
and Coordination Kit rebuilds query indexes from it.

`msg send` stores the original before attempting a guarded wake. `msg inbox`
records delivery when the recipient collects it. The recipient then records
handling or retains the original with an owner, reason and next boundary.
Native prompt visibility and durable decision state are separate observations.
Use the [operations guide](../guides/operations.md#role-messaging) for commands
and the [retention policy](game-policies.md#message-retention) for closure.

## delivery-kit: how games ship

Each resident runs the Delivery Kit installed in its game checkout. It gates and
pushes the exact local `main` commit, watches hosted CI and deployment, and
forwards events through the workspace adapter. The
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
- Each role writes only its own worktree and records. Only the owner writes its work, question and hold records. The games-workspace coordinator alone writes the registry.
- Delivery is never paused for polish. Required red gates, game-breaking failures and explicit user pauses are the only delivery blockers.
- Shared product rules live in [game policies](game-policies.md); game-specific specifications stay with each game.

## Where state lives

Games Workspace tracks this instance's configuration, kit pins, role catalog
and shared policy. Workspace Kit
owns the reusable session launcher, recovery, role-brief rendering and adapter
code. Coordination Kit owns the store and messaging implementation. Delivery
Kit owns the delivery engine and generic workflow templates.

Each game tracks its own design, assets, code, tests and delivery configuration.
Game Kit and Art Kit track their reusable libraries and tools. Keep per-app
acceptance checks with the app and reusable behavior tests with the kit.

This example shows the primary coordinator checkout alongside Archie and one kit.
Game and kit paths are relative to the coordinator checkout in `coordination-kit.json`.

```text
workspace/
  games-workspace/
    coordination-kit.json, roles.json           tracked workspace and role definitions
    package.json, package-lock.json   tracked kit pins
    docs/, scripts/, skills/, tests/  tracked policy, tooling and checks
    .worktrees/                      ignored task checkouts
    node_modules/                    local installation
    .coordination-kit/               ignored coordination state
      registry.json, route.json     native bindings and review route
      coordination-authority.json   selects the active file authority
      coordination/                authoritative journal and role records
      work-protocol.json           optional pointer to external state
      handoffs/archies-dog-walks/tech/current.md  Tech checkpoint
      reviews/                     scheduled review records
      session-frontends/           generated Claude channel configuration
    var/                             ignored delivery and historical evidence
      apps/archies-dog-walks/bus/   runner state and delivery control
      handoffs/                    retained evidence and checkpoint history
        apps/archies-dog-walks/     app handoff evidence
      transactions/                disposable handoff attempts by repository and work ID
  archies-dog-walks/
    delivery-kit.json                tracked game delivery configuration
    package.json, package-lock.json  tracked game dependencies and pins
    docs/design/, docs/work/         tracked design and work specifications
    .worktrees/                      ignored checkout paths for role branches
      art/, gameplay/, tech/
  coordination-kit/
    .worktrees/coordinator/          ignored checkout path for the kit role
```

| Location                                                                                          | Contents                                                                                                         |
| ------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Each repository, tracked source                                                                   | Source, tests, checked configuration, lockfiles, design, approved work specifications and public decision lines. |
| Each repository, ignored `.worktrees/`                                                            | Role and task checkouts. Commits belong to the owning repository.                                                |
| Coordinator `.coordination-kit/registry.json` and `.coordination-kit/route.json`                  | Native role bindings, ownership and scheduled review routing.                                                    |
| Coordinator `.coordination-kit/coordination/` and `.coordination-kit/coordination-authority.json` | The canonical journal, committed role records and verified authority selection.                                  |
| Coordinator `var/apps/<app>/bus/`                                                                 | Delivery control, resident state, logs and ingest cursors.                                                       |
| Coordinator `.coordination-kit/handoffs/` and `.coordination-kit/session-frontends/`              | Live checkpoints and generated per-conversation Claude channel configuration.                                    |
| Coordinator `var/handoffs/`                                                                       | Review receipts, retained evidence and checkpoint history.                                                       |
| Coordinator `var/transactions/<repository>/<work-id>/<attempt>/`                                  | Generated handoff data removed after closure and the last consumer.                                              |
| Configured external state root, or `.coordination-kit/` when unset                                | Wake and channel state and artifacts.                                                                            |
| Coordinator `.coordination-kit/reviews/`                                                          | Scheduled review records.                                                                                        |
| Coordinator `var/reviews/` and `var/scratch/`                                                     | Retained review evidence and temporary output as needed.                                                         |
| Outside the coordinator checkout                                                                  | Independent backups and restore evidence.                                                                        |
| GitHub releases                                                                                   | Exact kit archives pinned in consumer lockfiles and verified by checksum.                                        |

Commit reviewable inputs. Keep live messages, questions, holds, private evidence, native IDs,
locks, generated runtime files and secret values out of Git. Keep credential references in an
approved configuration where required. See [workspace setup](../guides/setup.md#initialize-the-coordination-store)
for journal initialization and recovery.
