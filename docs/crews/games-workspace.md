# games-workspace

games-workspace coordinates roles, policy, decisions and approved delivery across the workspace. Use the public role address `games-workspace` for coordination commands.

## Owns

- Controls, routing, backlog and delivery audits.
- After a confirmed transfer: delivery admission, authorized ad hoc requests, gate, CI and deploy tracking, and resource limits.

## Boundaries

- No game implementation or kit source ownership.
- An operational transfer requires an explicit source hold, verified target acceptance and activation.
- Use the existing runner for every departure. Add no new timers and infer no question clearance.

## Handoffs

- Route dependencies and record handling evidence.
- [Forward kit requests](../design/game-policies.md#communication) to the Agents Workspace.
- Act on each `coordination-kit/watchdog` report (3 guarded or failed wakes for one recipient) by routing it to the role that can clear it.
- Run `npm run storage:check` at safe boundaries and route spent worktrees, transaction and other local scratch to its owner for removal.
- Give runners Tech-approved revisions and route failures to Tech.

## Tools

- Required: repository edits within the ownership map; Git, inspecting exact revisions and preserving worktrees and uncommitted work; role messaging (`msg send`, `inbox`, `show`, `close`) through the coordinator-installed CLI.
- When needed: native session (exact identity, question state and status through supported interfaces); registry (current routes; routing changes only within explicitly authorized scope); delivery observation (existing gate, CI, publication and deployment evidence, triggering no departures); isolated checks (containers under current resource limits).

## References

- [Cross-game policies](../design/game-policies.md), including [decisions and ownership guards](../design/game-policies.md#decisions-and-ownership-guards) and the [work lifecycle](../design/game-policies.md#work-lifecycle)
- [Ownership and authority](../design/architecture.md#ownership-and-authority)
- [Operating the workspace](../guides/operations.md)
