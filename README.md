# games-workspace

[![Source checks](https://github.com/andornaut/games-workspace/actions/workflows/source.yml/badge.svg)](https://github.com/andornaut/games-workspace/actions/workflows/source.yml)

Games Workspace coordinates [Ada the Navigator](https://github.com/andornaut/ada-the-navigator),
[Archie](https://github.com/andornaut/archies-dog-walks) and
[Chibi](https://github.com/andornaut/chibis-way-home). It defines their shared roles,
policies and release schedules. Each game owns its source, design, build and CI workflow.

<a id="choose-a-setup"></a>
<a id="projects"></a>

## Projects and kits

| Project                                                           | Use it for                                                                                       |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| [Coordination Kit](https://github.com/andornaut/coordination-kit) | Tracking work, decisions, messages and handoffs, from a single repository to a shared workspace. |
| [Delivery Kit](https://github.com/andornaut/delivery-kit)         | Running scheduled and one-off delivery, gating exact commits and tracking CI and deployment.     |
| [Workspace Kit](https://github.com/andornaut/workspace-kit)       | Starting, stopping and recovering registered agent sessions and delegated delivery runners.      |
| [Game Kit](https://github.com/andornaut/game-kit)                 | Sharing game runtime, input, UI and layout code.                                                 |
| [Art Kit](https://github.com/andornaut/art-kit)                   | Producing and validating game assets at build time.                                              |

For one app, start with [standalone Coordination Kit](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/standalone.md)
to track work, or [Delivery Kit's single-app guide](https://github.com/andornaut/delivery-kit/blob/main/docs/guides/single-app.md)
to automate delivery. The delivery guide also covers using both in the same
checkout. Add Workspace Kit when you want managed agent sessions. Game Kit and
Art Kit are optional game development libraries.

<a id="start-the-workspace"></a>

## Get started

Games Workspace expects the game and kit checkouts at the relative paths in
[`coordination-kit.json`](coordination-kit.json). Use the
[setup runbook](docs/guides/setup.md) to configure this instance, restore its
registry or add a game.

From the configured checkout, use the Node version in `.nvmrc`. Install the
pinned dependencies before the first start.

```sh
npm ci --ignore-scripts
npm start
```

`npm start` resumes the registered harness sessions and starts the root
Delivery Kit runner when it is missing. Use `npm stop` to stop the workspace and pause automatic wakes until a
successful restart. To set up a different workspace, follow
[Workspace Kit's getting-started guide](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/getting-started.md).

Use `games-workspace` as the coordinator's public role and slash-qualified
addresses such as `ada-the-navigator/tech` for game roles. The role catalog
in `briefs` of [workspace-kit.json](workspace-kit.json) defines the
responsibilities and startup guidance.
Art and Gameplay own their designs and handoffs. Tech integrates and checks
game changes. Kit owners maintain and publish their kits. Games Workspace owns
shared policy, routing and review.

<a id="delivery-control"></a>

## Delivery

Tech lands checked changes on local `main`. One root Delivery Kit runner gates
and pushes each game's exact admitted commit. GitHub Actions builds and deploys
it to Cloudflare. Hourly deliveries run at :00 for Ada the Navigator, :10 for
Archie and :20 for Chibi, in the system time zone (America/Toronto).

- [Delivery and controls](docs/guides/operations.md#delivery)
- <a id="role-messaging"></a>[Role messaging](docs/guides/operations.md#role-messaging)
- <a id="monitoring"></a>[Monitoring](docs/guides/operations.md#monitoring)
- <a id="sessions-and-handoffs"></a>[Sessions and handoffs](docs/guides/operations.md#sessions-and-handoffs)
- <a id="inspect-and-resume"></a>[Inspect and resume](docs/guides/operations.md#inspect-and-resume)

## Workspace records

- [Documentation index](docs/README.md)
- <a id="roles"></a>[Role catalog](workspace-kit.json) and [cross-game policies](docs/design/game-policies.md)
- [Coordination work records](docs/work/README.md)
- <a id="conventions"></a>[Conventions](docs/guides/operations.md#conventions) and <a id="task-branch-cleanup"></a>[task branch cleanup](docs/guides/operations.md#task-branch-cleanup)
- <a id="this-repository"></a>[Repository layout](docs/guides/operations.md#this-repository) and <a id="source-checks"></a>[source checks](docs/guides/operations.md#source-checks)
