# Configuration

This page records the values this workspace uses. Each kit's configuration reference defines its keys and defaults.

| File                    | Location             | Owner            | Reference                                                                                                       |
| ----------------------- | -------------------- | ---------------- | --------------------------------------------------------------------------------------------------------------- |
| `coordination-kit.json` | This checkout        | Coordination Kit | [Configuration](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/configuration.md)        |
| `workspace-kit.json`    | This checkout        | Workspace Kit    | [Workspace configuration](https://github.com/andornaut/workspace-kit/blob/main/docs/reference/configuration.md) |
| `delivery-kit.json`     | Each game's checkout | Delivery Kit     | [Configuration](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/configuration.md)            |
| `package.json`          | This checkout        | This workspace   | Kit pins as GitHub release tarballs and the [repository scripts](commands.md#repository-scripts)                |
| `.nvmrc`                | This checkout        | This workspace   | The Node version (`24.24.0`) for installs and the `make check` container                                        |

Configure art assets in each game's asset declarations and build entry points (Art Kit), and game runtime features in each game's TypeScript and build configuration (Game Kit).

## `coordination-kit.json`

| Key                                                                                                                        | Value                                                                |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| [`schema`](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/configuration.md#the-configuration-file) | `2`                                                                  |
| [`instructionsRoot`](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/configuration.md#instructions) | `docs/roles` ([role instructions](../roles/README.md))               |
| [`apps`](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/configuration.md#apps-and-roles)           | `games-workspace` at `.`; each kit at `../<kit>`; each game as below |

The kits are `art-kit`, `coordination-kit`, `delivery-kit`, `game-kit` and `workspace-kit`. Each game has the roles `art`, `gameplay` and `tech`, with `"defaultRole": "tech"`.

| Game ID             | `name`            | `short`  | `path`                 |
| ------------------- | ----------------- | -------- | ---------------------- |
| `ada-the-navigator` | Ada the Navigator | `ada`    | `../ada-the-navigator` |
| `archies-dog-walks` | Archie            | `archie` | `../archies-dog-walks` |
| `chibis-way-home`   | Chibi             | `chibi`  | `../chibis-way-home`   |

## `workspace-kit.json`

| Key                                                                                                                                | Value                 |
| ---------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| [`schema`](https://github.com/andornaut/workspace-kit/blob/main/docs/reference/configuration.md#keys)                              | `5`                   |
| [`namespace`](https://github.com/andornaut/workspace-kit/blob/main/docs/reference/configuration.md#namespace)                      | `"games"`             |
| [`harnesses.claude.mode`](https://github.com/andornaut/workspace-kit/blob/main/docs/reference/configuration.md#launch-modes)       | `"bypass"`            |
| [`harnesses.claude.remoteControl`](https://github.com/andornaut/workspace-kit/blob/main/docs/reference/configuration.md#harnesses) | `true`                |
| [`harnesses.codex.mode`](https://github.com/andornaut/workspace-kit/blob/main/docs/reference/configuration.md#launch-modes)        | `"bypass"`            |
| [`delivery.managed`](https://github.com/andornaut/workspace-kit/blob/main/docs/reference/configuration.md#delivery)                | `true`                |
| [`delivery.notify`](https://github.com/andornaut/workspace-kit/blob/main/docs/reference/configuration.md#delivery)                 | `["games-workspace"]` |

## `delivery-kit.json`

Each game commits a schema 1 [`delivery-kit.json`](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/configuration.md#app-delivery-kitjson).

| Key         | Value in this workspace                                                                                |
| ----------- | ------------------------------------------------------------------------------------------------------ |
| `app`       | The game ID                                                                                            |
| `cron`      | The game's hourly minute, below, in the system time zone (America/Toronto)                             |
| `gate`      | The game's Make targets, which run its own check container: type checking and a small boot smoke suite |
| `deploy`    | `"mode": "cloudflare"`, with a game-owned `skipPattern` for paths that need no deployment              |
| `loadLimit` | Omitted ([resource admission](../design/game-policies.md#resource-admission))                          |
| `ci`        | Omitted                                                                                                |

| Game              | `cron`         |
| ----------------- | -------------- |
| Ada the Navigator | `"0 * * * *"`  |
| Archie            | `"10 * * * *"` |
| Chibi             | `"20 * * * *"` |

Apply a change through [the package-set procedure](../guides/operations.md#change-the-package-set).
