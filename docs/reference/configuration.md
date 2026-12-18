# Configuration

Each kit's configuration reference owns the keys and their validation; this page records the values this workspace uses.

| File                    | Location             | Owner            | Reference                                                                                                                    |
| ----------------------- | -------------------- | ---------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `coordination-kit.json` | This checkout        | Coordination Kit | [Configuration](https://github.com/andornaut/coordination-kit/blob/v20.4.0/docs/reference/configuration.md)                  |
| `workspace-kit.json`    | This checkout        | Workspace Kit    | [Workspace configuration](https://github.com/andornaut/workspace-kit/blob/v0.20.0/docs/reference/workspace-configuration.md) |
| `delivery-kit.json`     | Each game's checkout | Delivery Kit     | [Configuration](https://github.com/andornaut/delivery-kit/blob/v18.1.0/docs/reference/configuration.md)                      |
| `package.json`          | This checkout        | This workspace   | Kit pins as GitHub release tarballs and the [repository scripts](commands.md#repository-scripts)                             |
| `.nvmrc`                | This checkout        | This workspace   | The Node version (`24.24.0`) for installs and the `make check` container                                                     |

Configure art assets in each game's asset declarations and build entry points (Art Kit), and game runtime features in each game's TypeScript and build configuration (Game Kit).

## `coordination-kit.json`

| Key                    | Value                                                                                                                            |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `schema`               | `2`                                                                                                                              |
| `briefRoot`            | `docs/roles`: [role briefs](../roles/README.md) as `<role>.md` for each game role and `<app id>.md` for a kit or the coordinator |
| `apps.games-workspace` | `{"path": "."}`: the single-role coordinator app, whose role receives wake failure reports                                       |
| `apps.<kit>`           | `{"path": "../<kit>"}` for `art-kit`, `coordination-kit`, `delivery-kit`, `game-kit` and `workspace-kit`                         |
| `apps.<game>`          | `name`, `short`, `path`, `roles` (`art`, `gameplay`, `tech`) and `"defaultRole": "tech"`                                         |
| `renamed`              | `{"game-coordinator": "games-workspace"}`, so records under the former coordinator ID resolve                                    |

Paths are relative to this checkout. Each game's `short` names its tmux windows (`<short>-<role>`); a kit or the coordinator uses its app ID.

| Game ID             | `name`            | `short`  | `path`                 |
| ------------------- | ----------------- | -------- | ---------------------- |
| `ada-the-navigator` | Ada the Navigator | `ada`    | `../ada-the-navigator` |
| `archies-dog-walks` | Archie            | `archie` | `../archies-dog-walks` |
| `chibis-way-home`   | Chibi             | `chibi`  | `../chibis-way-home`   |

## `workspace-kit.json`

| Key                    | Value                 | Effect                                                                                         |
| ---------------------- | --------------------- | ---------------------------------------------------------------------------------------------- |
| `schema`               | `3`                   |                                                                                                |
| `tmux.namespace`       | `"games"`             | Sessions run in tmux sessions `claude-games` and `codex-games`                                 |
| `claude.remoteControl` | `true`                | Claude launches with Remote Control; with no title prefix, each title is the window name       |
| `delivery.managed`     | `true`                | A full `npm start` starts the root runner when missing and `npm stop` stops it after it drains |
| `delivery.notify`      | `["games-workspace"]` | Every game's delivery messages also go to the coordinator, besides the game's Tech             |

## `delivery-kit.json`

Each game commits a schema 1 `delivery-kit.json`. The display name comes from the game's `name` in `coordination-kit.json`, and the remote, delivered branch and GitHub repository from the checkout's only remote and its HEAD.

| Key         | Value in this workspace                                                                                                      |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `app`       | The game ID                                                                                                                  |
| `cron`      | The game's hourly minute in the system time zone (America/Toronto)                                                           |
| `gate`      | The game's Make targets, which run its own check container: type checking and a small boot smoke suite                       |
| `deploy`    | `"mode": "cloudflare"`, with a game-owned `skipPattern` for paths that need no deployment                                    |
| `loadLimit` | Omitted: deliveries start below the default load of 30 ([resource admission](../design/game-policies.md#resource-admission)) |
| `ci`        | Omitted: delivery waits for every push workflow run on the commit                                                            |

| Game              | `cron`         |
| ----------------- | -------------- |
| Ada the Navigator | `"0 * * * *"`  |
| Archie            | `"10 * * * *"` |
| Chibi             | `"20 * * * *"` |

The runner loads each file when it starts. Apply a change through [the package-set procedure](../guides/operations.md#change-the-package-set).
