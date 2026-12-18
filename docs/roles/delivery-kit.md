# delivery-kit

delivery-kit owns reusable game delivery for scheduled and ad hoc releases: the runner, gate, push, CI watch and deploy.

## Owns

- Kit source, tests, documentation and checked publication.
- Runner, delivery control, request and configuration-check contracts for every game.

## Boundaries

- Source ownership grants no game source, consumer adoption or live operational authority.
- Never create runners, restart owners or change routing without scoped authorization.

## Handoffs

- Give games-workspace and Tech checked packages, exact APIs, pins and capability limits.

## Tools

- Required: repository edits within the ownership map; Git, inspecting exact revisions and preserving worktrees and uncommitted work; role messaging (`msg send`, `inbox`, `peek`, `close`, `transfer`) through the coordinator-installed CLI.
- When needed: isolated checks (containers under current resource limits); native session (exact identity, question state and status through supported interfaces); registry (current routes; routing changes only within explicitly authorized scope); delivery observation (existing gate, CI, publication and deployment evidence, triggering no departures).

## References

- [Cross-game policies](../design/game-policies.md), including [decisions and ownership guards](../design/game-policies.md#decisions-and-ownership-guards) and the [work lifecycle](../design/game-policies.md#work-lifecycle)
- [Ownership and authority](../design/architecture.md#ownership-and-authority)
