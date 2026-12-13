# games-workspace

[![Source checks](https://github.com/andornaut/games-workspace/actions/workflows/source.yml/badge.svg)](https://github.com/andornaut/games-workspace/actions/workflows/source.yml)

Games Workspace coordinates Ada the Navigator, Archie and Chibi. This repository
holds their shared roles, policies and schedules. Coordination Kit records work
and decisions, Delivery Kit runs the delivery lanes, and
[Workspace Kit](https://github.com/andornaut/workspace-kit) manages agent sessions
and starts delegated runners.

Use `games-workspace` as the public coordinator role in commands, alongside
app roles such as `ada-the-navigator/tech`. Existing records keep their stable
stored identities.

- [Choose kits for your setup](docs/design/architecture.md#choose-a-setup) and follow the [single-app guide](docs/guides/single-app.md) or [Games Workspace setup](docs/guides/setup.md).
- [Documentation index](docs/README.md)
- <a id="projects"></a>[Projects](docs/design/architecture.md#projects), <a id="roles"></a>[role catalog](docs/reference/roles.md) and [architecture](docs/design/architecture.md)
- <a id="delivery"></a>[Delivery](docs/guides/operations.md#delivery) and <a id="delivery-control"></a>[delivery controls](docs/guides/operations.md#delivery-control)
- <a id="role-messaging"></a>[Role messaging](docs/guides/operations.md#role-messaging) and <a id="monitoring"></a>[scheduled review procedure](docs/guides/operations.md#monitoring)
- Bring the workspace up with `npm start` ([start the workspace](docs/guides/operations.md#start-the-workspace)). A harness change goes through the game-handoff skill.
- <a id="sessions-and-handoffs"></a>[Sessions and handoffs](docs/guides/operations.md#sessions-and-handoffs) and <a id="inspect-and-resume"></a>[inspect and resume](docs/guides/operations.md#inspect-and-resume)
- [Cross-game policies](docs/design/game-policies.md), <a id="conventions"></a>[conventions](docs/guides/operations.md#conventions) and <a id="task-branch-cleanup"></a>[task branch cleanup](docs/guides/operations.md#task-branch-cleanup)
- <a id="this-repository"></a>[Repository layout](docs/guides/operations.md#this-repository) and <a id="source-checks"></a>[source checks](docs/guides/operations.md#source-checks)
