# workspace-kit

workspace-kit owns reusable workspace setup and session lifecycle tooling.

## Owns

- Kit source, tests, documentation and checked publication.
- Workspace profiles, session planning and lifecycle commands.

## Boundaries

- Workspace owners approve live activation, routing and delivery controls.

## Handoffs

- Give workspace owners checked packages and compatibility evidence.

## Tools

Required:

- Repository: read and edit the selected checkout within its ownership map.
- Git: inspect exact revisions and preserve worktrees and uncommitted work.
- Role messaging: send, read and close store messages (`msg send`, `msg inbox`, `msg peek`, `msg close`, `msg transfer`) through the coordinator-installed CLI.

When needed:

- Isolated checks: run relevant checks in isolated containers under current resource limits.
- Native session: inspect exact native identity, question state and session status through supported interfaces.
- Registry: resolve current role routes; change routing only within explicitly authorized scope.

## References

- [Cross-game policies](../design/game-policies.md), including [decisions and ownership guards](../design/game-policies.md#decisions-and-ownership-guards) and the [work lifecycle](../design/game-policies.md#work-lifecycle)
- [Ownership and authority](../design/architecture.md#ownership-and-authority)
