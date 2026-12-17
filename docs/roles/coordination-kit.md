# coordination-kit

coordination-kit owns reusable cross-harness coordination: registry, store, messaging, harness adapters and work records.

## Owns

- Kit source, tests, documentation and checked publication.
- The registry, store, messaging, wake, harness adapter, session, handoff, work, question and hold contracts shared by Claude and Codex, and the `check` command.

## Boundaries

- Source ownership grants no game source, consumer adoption or live operational authority.
- Never create runners, restart owners or change routing without scoped authorization.

## Handoffs

- Give delivery-kit, games-workspace and Tech checked packages, exact APIs, pins and capability limits.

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
