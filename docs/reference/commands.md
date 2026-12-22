# Commands

Run every command from the primary games-workspace checkout, or pass its absolute path as the root.

## Repository scripts

| Command                   | Runs                             | Use                                                                                                             |
| ------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `npm ci --ignore-scripts` | npm                              | Install the pinned kits with the Node version in `.nvmrc`                                                       |
| `npm start`               | `workspace-kit start`            | [Resume](../guides/operations.md#start-and-stop-the-workspace) every existing session and start the root runner |
| `npm stop`                | `workspace-kit stop --all`       | Stop the workspace                                                                                              |
| `npm run check`           | `workspace-kit check`            | Check the three kits' installation and configuration                                                            |
| `npm run storage:check`   | `node scripts/storage-check.mjs` | Report [coordination storage](../guides/operations.md#coordination-storage) usage by folder                     |
| `make check`              | `tests/container/check-stock`    | ShellCheck and Markdown lint in isolated containers, locally and in CI                                          |

[Start and stop the workspace](../guides/operations.md#start-and-stop-the-workspace) covers starting or stopping only some sessions.

Husky runs lint-staged with Prettier on the host before each commit.

## Kit CLIs

| Kit              | Invocation                                                                       | Reference                                                                                      |
| ---------------- | -------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Coordination Kit | `node ROOT/node_modules/@andornaut/coordination-kit/dist/cli.js --root ROOT ...` | [Commands](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/commands.md) |
| Delivery Kit     | `node ROOT/node_modules/@andornaut/delivery-kit/dist/cli.js --root ROOT ...`     | [Commands](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/commands.md)     |
| Workspace Kit    | `ROOT/node_modules/.bin/workspace-kit ... [--root ROOT]`                         | [Commands](https://github.com/andornaut/workspace-kit/blob/main/docs/reference/commands.md)    |

`ROOT` is the absolute path of the primary games-workspace checkout. Every role, including workers in a worktree, uses the CLIs installed there, never `npx` or a game-local copy. The guides abbreviate the first two as `ck` and `dk`, and run Workspace Kit as `./node_modules/.bin/workspace-kit` from the checkout (`workspace-kit` in prose):

```sh
root=/absolute/path/to/games-workspace
ck() { node "$root/node_modules/@andornaut/coordination-kit/dist/cli.js" --root "$root" "$@"; }
dk() { node "$root/node_modules/@andornaut/delivery-kit/dist/cli.js" --root "$root" "$@"; }
```

This workspace's crew [addresses](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/commands.md#addresses) are `games-workspace` for the coordinator, the app ID for a kit (`game-kit`) and `APP/CREW` for a game role (`ada-the-navigator/tech`). Delivery Kit commands take the game's app ID.
