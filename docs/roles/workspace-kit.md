# workspace-kit

workspace-kit owns reusable workspace setup and session lifecycle tooling.

## Owns

- Kit source, tests, documentation and checked publication.
- Workspace configuration, session planning, startup instructions and lifecycle commands.

## Boundaries

- Workspace owners approve live activation, routing and delivery controls.

## Handoffs

- Give workspace owners checked packages and compatibility evidence.

## Tools

- Required: repository edits within the ownership map; Git, inspecting exact revisions and preserving worktrees and uncommitted work; role messaging (`msg send`, `inbox`, `show`, `close`) through the coordinator-installed CLI.
- When needed: isolated checks (containers under current resource limits); native session (exact identity, question state and status through supported interfaces); registry (current routes; routing changes only within explicitly authorized scope).

## References

- [Cross-game policies](../design/game-policies.md), including [decisions and ownership guards](../design/game-policies.md#decisions-and-ownership-guards) and the [work lifecycle](../design/game-policies.md#work-lifecycle)
- [Ownership and authority](../design/architecture.md#ownership-and-authority)
