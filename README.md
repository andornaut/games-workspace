# Games Workspace

Games Workspace coordinates the roles, shared policies and delivery of Ada the Navigator, Archie and Chibi. It also hosts the sessions of GamepadAutoBars and SteamControllerCompanion, which the shared game policies and delivery schedule do not cover. It runs on [Coordination Kit](https://github.com/andornaut/coordination-kit) and [Delivery Kit](https://github.com/andornaut/delivery-kit).

<a id="choose-a-setup"></a>

## Projects

| Project                                                                           | Kind    | Contents                                                     |
| --------------------------------------------------------------------------------- | ------- | ------------------------------------------------------------ |
| [Ada the Navigator](https://github.com/andornaut/ada-the-navigator)               | Game    | Source, design, build and CI workflow                        |
| [Archie](https://github.com/andornaut/archies-dog-walks)                          | Game    | Source, design, build and CI workflow                        |
| [Chibi](https://github.com/andornaut/chibis-way-home)                             | Game    | Source, design, build and CI workflow                        |
| [Game Kit](https://github.com/andornaut/game-kit)                                 | Library | Shared TypeScript runtime, input, UI, layout and Phaser code |
| [Art Kit](https://github.com/andornaut/art-kit)                                   | Library | Build-time raster, frame, font and Aseprite asset tools      |
| [GamepadAutoBars](https://github.com/andornaut/GamepadAutoBars)                   | Addon   | World of Warcraft addon, with its own release process        |
| [SteamControllerCompanion](https://github.com/andornaut/SteamControllerCompanion) | Addon   | World of Warcraft addon, with its own release process        |

## Get started

Clone the projects next to this checkout at the paths in [`coordination-kit.json`](coordination-kit.json) and use the Node version in `.nvmrc`.

```sh
npm ci --ignore-scripts && npm run prepare   # install, then set up the git hook
npm start -- --harness claude                # create each role's session
npm start                                    # later: resume them
npm stop
npm run check                                # verify the configuration
```

[Getting started](docs/guides/getting-started.md) covers this workspace's setup and adding a game. Coordination Kit's [running sessions](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/run-sessions.md) covers sessions.

## Documentation

| Section                               | Contents                                                      |
| ------------------------------------- | ------------------------------------------------------------- |
| [Guides](docs/guides/README.md)       | Getting started and this workspace's operations               |
| [Design](docs/design/README.md)       | Roles, authority and the canonical cross-game policies        |
| [Roles](docs/roles/README.md)         | Role instructions that Coordination Kit sends to each session |
| [Summaries](docs/summaries/README.md) | What closed work decided and still holds, by topic            |
| [Work](docs/work/README.md)           | Coordinator work records (`gc-*`)                             |

## Delivery

Tech lands checked changes on local `main`; one root Delivery Kit runner gates and pushes each game hourly in America/Toronto (Ada the Navigator :00, Archie :10, Chibi :20), and GitHub Actions deploys it to Cloudflare. See [Delivery](docs/guides/operations.md#delivery) for this workspace's delivery rules.
