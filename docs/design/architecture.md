# Architecture

Games Workspace configures Workspace Kit, Delivery Kit and Coordination Kit (the [stack](../../README.md#stack)) for Ada the Navigator, Archie and Chibi. Each kit documents its own design: [Workspace Kit](https://github.com/andornaut/workspace-kit/blob/main/docs/design/architecture.md), [Delivery Kit](https://github.com/andornaut/delivery-kit/blob/main/docs/design/architecture.md) and [Coordination Kit](https://github.com/andornaut/coordination-kit/blob/main/docs/design/architecture.md).

## Responsibility boundaries

| Component       | Owns                                                                                       |
| --------------- | ------------------------------------------------------------------------------------------ |
| Games Workspace | The three games' role configuration, shared policy, schedules and operational coordination |
| App repository  | Product design, source, gate commands and the CI workflow that builds its release artifact |

## Kit pins

Games consume kits as dev dependencies pinned to GitHub release tarballs. Coordination Kit, Delivery Kit and Workspace Kit are pinned and run only at the games-workspace root. A game may pin Delivery Kit as a library dependency, as Ada the Navigator does for its source-identity check, and keeps that pin on the root's version.

## Roles and sessions

Every game has three permanent roles, Art, Gameplay and Tech. Each registered kit has one role, and the workspace has one coordinator, `games-workspace`. Each role is a long-running agent session (Claude or Codex) in its app's primary checkout on the default branch; the roles of a game share its checkout. Roles have no worktrees or branches of their own.

- Art and Gameplay design and build within their scope through workers.
- Tech owns the game's `main`, integrates reviewed work and supplies checked source and pins. Tech is each game's default role and receives its delivery messages. The coordinator takes over delivery operations only after a verified transfer.
- Kit roles own their kit's source, interfaces, checks and releases.
- The games-workspace coordinator owns shared policy, routing, the registry, monitoring and the status audit. It coordinates; it does not implement game or kit work.

Substantive work goes to short-lived workers, each in its own worktree at `.worktrees/<work-id>` on branch `<work-id>`. The parent role reviews and integrates their results by fast-forward.

Each role's brief in [docs/roles/](../roles/README.md) defines its responsibilities, boundaries and tools.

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

Games Workspace tracks this instance's configuration, kit pins, role briefs and shared policy. Each game tracks its own design, assets, code, tests and delivery configuration. Game Kit and Art Kit track their reusable libraries and tools. Keep per-app acceptance checks with the app and reusable behavior tests with the kit.

| Path in this checkout                                   | Tracked | Contents                                                                                                                        |
| ------------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `coordination-kit.json`, `workspace-kit.json`, `.nvmrc` | yes     | [Configuration](../reference/configuration.md)                                                                                  |
| `package.json`, `package-lock.json`                     | yes     | The pinned Coordination Kit, Delivery Kit and Workspace Kit releases                                                            |
| `docs/`                                                 | yes     | Guides, reference, design, shared policy, role briefs and work records                                                          |
| `scripts/`, `tests/container/`, `Makefile`              | yes     | The handoff storage check and the isolated `make check` wrappers                                                                |
| `skills/`                                               | yes     | Coordinator skills for game creation, handoff, session recovery and status                                                      |
| `.github/`                                              | yes     | Source check and AI attribution workflows, Dependabot configuration                                                             |
| `node_modules/`                                         | no      | The installed kits                                                                                                              |
| `.worktrees/`                                           | no      | Worker checkouts; commits belong to this repository                                                                             |
| `.coordination-kit/`                                    | no      | Coordination Kit [state](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/store.md#location)              |
| `.coordination-kit/handoffs/<role>/current.md`          | no      | Each role's live checkpoint, keyed by registry role (`<app-id>/<role>`, `<kit>` or `games-workspace`)                           |
| `.delivery-kit/`                                        | no      | Delivery Kit [state](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/state.md)                               |
| `.workspace-kit/`                                       | no      | Workspace Kit [state](https://github.com/andornaut/workspace-kit/blob/main/docs/design/architecture.md#state-and-configuration) |
| `var/handoffs/`                                         | no      | Review receipts, retained evidence and checkpoint history; app handoff evidence under `apps/<app-id>/`                          |
| `var/transactions/<repository>/<work-id>/<attempt>/`    | no      | Generated [handoff data](../guides/operations.md#transaction-scratch), removed after closure and the last consumer              |
| `var/reviews/`, `var/scratch/`                          | no      | Retained review evidence and temporary output                                                                                   |
| `.claude/`, `.codex/`, `.agents/`                       | no      | Harness-local files, project skill links and Coordination Kit's managed skills                                                  |

Each other repository tracks its source, tests, configuration, lockfiles, design, approved work specifications and public decision lines, and keeps worker checkouts in its ignored `.worktrees/` (such as `archies-dog-walks/.worktrees/adw-0123/`). Independent backups and restore evidence live outside the coordinator checkout. GitHub releases hold the exact kit archives that consumer lockfiles pin and verify by checksum.

Commit reviewable inputs. Keep live messages, questions, holds, private evidence, native IDs, locks, generated runtime files and secret values out of Git. Keep credential references in an approved configuration where required.
