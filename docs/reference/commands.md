# Commands

Run every command from the primary games-workspace checkout, or pass its absolute path as the root. Each kit's command reference owns the full syntax; this page lists the entry points this workspace uses.

## Repository scripts

| Command                   | Runs                               | Use                                                                                                  |
| ------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `npm ci --ignore-scripts` | npm                                | Install the pinned kits with the Node version in `.nvmrc`                                            |
| `npm start [-- ARGS]`     | `workspace-kit start`              | [Start or resume](../guides/operations.md#start-and-stop-the-workspace) sessions and the root runner |
| `npm stop [-- ARGS]`      | `workspace-kit stop`               | Pause wakes, drain and stop the runner and exit sessions, or exit only the given `ADDRESS` sessions  |
| `npm run handoffs:check`  | `node scripts/handoff-storage.mjs` | Report [coordination storage](../guides/operations.md#coordination-storage) usage by owner           |
| `make check`              | `tests/container/check-stock`      | ShellCheck and Markdown lint in isolated containers, locally and in CI                               |

Husky runs lint-staged with Prettier on the host before each commit.

## Kit CLIs

| Kit              | Invocation                                                                       | Syntax                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Coordination Kit | `node ROOT/node_modules/@andornaut/coordination-kit/dist/cli.js --root ROOT ...` | [Commands](https://github.com/andornaut/coordination-kit/blob/v20.4.0/docs/reference/commands.md)               |
| Delivery Kit     | `node ROOT/node_modules/@andornaut/delivery-kit/dist/cli.js --root ROOT ...`     | [Commands](https://github.com/andornaut/delivery-kit/blob/v18.1.0/docs/reference/commands.md)                   |
| Workspace Kit    | `ROOT/node_modules/.bin/workspace-kit ... [--root ROOT]`                         | [Session operations](https://github.com/andornaut/workspace-kit/blob/v0.20.0/docs/guides/session-operations.md) |

`ROOT` is the absolute path of the primary games-workspace checkout. Every role, including workers in a worktree, uses the CLIs installed there, never `npx` or a game-local copy. The guides abbreviate the first two as `ck` and `dk`, and run Workspace Kit as `./node_modules/.bin/workspace-kit` from the checkout (`workspace-kit` in prose):

```sh
root=/absolute/path/to/games-workspace
ck() { node "$root/node_modules/@andornaut/coordination-kit/dist/cli.js" --root "$root" "$@"; }
dk() { node "$root/node_modules/@andornaut/delivery-kit/dist/cli.js" --root "$root" "$@"; }
```

Addresses follow Coordination Kit's [address rules](https://github.com/andornaut/coordination-kit/blob/v20.4.0/docs/reference/commands.md#addresses): `games-workspace` for the coordinator, the app ID for a kit and `APP/ROLE` (such as `ada-the-navigator/tech`) for a game role. Delivery Kit commands take the game's app ID.

## Coordination Kit

| Command                                    | Used for                                                                                              |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `join [ADDRESS]`                           | Bind or resume a role from its own conversation                                                       |
| `msg send`, `msg inbox`, `msg peek`        | Send, collect and inspect [role messages](../guides/operations.md#role-messaging)                     |
| `msg close`, `msg transfer`, `msg history` | Close or transfer a handled original and read message metadata                                        |
| `role list`, `role check [ADDRESS...]`     | Read roles, working directories and harnesses, and check bindings                                     |
| `status`, `check`                          | Read coordination state, and validate configuration and committed docs                                |
| `question open`, `hold list`               | Record your own visible prompt and list holds                                                         |
| `work ...`                                 | Record work under the [work lifecycle](../design/game-policies.md#work-lifecycle)                     |
| `handoff ready`, `handoff complete`        | [Complete a harness handoff](../guides/operations.md#verify-and-complete-a-handoff)                   |
| `rename OLD NEW`                           | [Rename the coordinator](../guides/operations.md#rename-the-coordinator)                              |
| `store prune`                              | Remove eligible closed history ([coordination storage](../guides/operations.md#coordination-storage)) |

## Delivery Kit

| Command                       | Used for                                                                                                                |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `status [APP]`, `check [APP]` | Read runner and delivery state, and validate each game's `delivery-kit.json`                                            |
| `pause APP --reason TEXT`     | Pause a game's scheduled and requested deliveries ([delivery control](../guides/operations.md#delivery-control))        |
| `resume APP --reason TEXT`    | Enable a game's deliveries                                                                                              |
| `deliver APP --key KEY`       | Request a user-authorized ad hoc delivery                                                                               |
| `stop`                        | Stop the root runner once every game is idle ([change the package set](../guides/operations.md#change-the-package-set)) |

With `delivery.managed` set, Workspace Kit runs the root runner's `start`.

## Workspace Kit

| Command               | Used for                                                                                                                                                       |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check [ADDRESS...]`  | Validate configuration, kit installs and peer ranges; also runs Coordination Kit and Delivery Kit `check`                                                      |
| `status [ADDRESS...]` | Report sessions, role checks, wake channels, the wake pause, the runner and coordination counts                                                                |
| `brief ADDRESS...`    | Write each role's generated startup brief; `--send` sends a previously unsent orientation                                                                      |
| `start [ADDRESS...]`  | Start missing or exited sessions; `--held`, `--new` and `--harness` prepare [handoff destinations](../guides/operations.md#prepare-fresh-handoff-destinations) |
| `stop [ADDRESS...]`   | Stop the workspace, or exit only the given sessions                                                                                                            |

## Libraries

| Import                                          | Provides                             |
| ----------------------------------------------- | ------------------------------------ |
| `@andornaut/coordination-kit/build/registry`    | Registry SDK                         |
| `@andornaut/delivery-kit/build/source-identity` | Delivery Kit source identity helpers |
