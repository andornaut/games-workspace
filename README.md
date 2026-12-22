# Games Workspace

[![Source checks](https://github.com/andornaut/games-workspace/actions/workflows/source.yml/badge.svg)](https://github.com/andornaut/games-workspace/actions/workflows/source.yml)

Games Workspace is the configured workspace that coordinates the crews, shared policies and delivery of Ada the Navigator, Archie and Chibi.

## Stack

| Layer | Project                                                             | Builds on                                         | Provides                                                              |
| ----- | ------------------------------------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------- |
| **4** | **[Games Workspace](https://github.com/andornaut/games-workspace)** | **Workspace Kit, Delivery Kit, Coordination Kit** | **The games workspace: crews, shared policies and operations**        |
| 3     | [Workspace Kit](https://github.com/andornaut/workspace-kit)         | Delivery Kit, Coordination Kit                    | Agent sessions in tmux, startup instructions and the runner lifecycle |
| 2     | [Delivery Kit](https://github.com/andornaut/delivery-kit)           | Coordination Kit                                  | Scheduled, gated delivery of each app                                 |
| 1     | [Coordination Kit](https://github.com/andornaut/coordination-kit)   | None                                              | Crews, registry, messages, wakes and work items                       |

## Get started

Clone the game and kit repositories next to this checkout at the paths in [`coordination-kit.json`](coordination-kit.json), then install the pinned kits and start the workspace.

```sh
npm ci --ignore-scripts
npm start -- --harness claude   # create each crew's session
npm start                       # later: resume them
npm stop
```

[Getting started](docs/guides/getting-started.md) covers this workspace's setup and adding a game. Workspace Kit's [getting started](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/getting-started.md) and [operations](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/operations.md) cover sessions.

## Documentation

| Section                               | Contents                                                   |
| ------------------------------------- | ---------------------------------------------------------- |
| [Guides](docs/guides/README.md)       | Getting started and this workspace's operations            |
| [Reference](docs/reference/README.md) | Scripts, kit CLI invocation and configuration values       |
| [Design](docs/design/README.md)       | Crews, authority and the canonical cross-game policies     |
| [Crews](docs/crews/README.md)         | Crew instructions that Workspace Kit sends to each session |
| [Work](docs/work/README.md)           | Coordinator work records (`gc-*`)                          |

<a id="choose-a-setup"></a>

## Projects

| Project                                                             | Kind    | Contents                                                     |
| ------------------------------------------------------------------- | ------- | ------------------------------------------------------------ |
| [Ada the Navigator](https://github.com/andornaut/ada-the-navigator) | Game    | Source, design, build and CI workflow                        |
| [Archie](https://github.com/andornaut/archies-dog-walks)            | Game    | Source, design, build and CI workflow                        |
| [Chibi](https://github.com/andornaut/chibis-way-home)               | Game    | Source, design, build and CI workflow                        |
| [Game Kit](https://github.com/andornaut/game-kit)                   | Library | Shared TypeScript runtime, input, UI, layout and Phaser code |
| [Art Kit](https://github.com/andornaut/art-kit)                     | Library | Build-time raster, frame, font and Aseprite asset tools      |

## Delivery

Tech lands checked changes on local `main`. One root Delivery Kit runner gates and pushes each game's exact commit, and GitHub Actions builds and deploys it to Cloudflare. Hourly deliveries run in America/Toronto time:

| Game              | Minute |
| ----------------- | ------ |
| Ada the Navigator | :00    |
| Archie            | :10    |
| Chibi             | :20    |

See [Delivery](docs/guides/operations.md#delivery) for this workspace's delivery rules.
