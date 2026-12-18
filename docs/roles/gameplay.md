# Gameplay

Gameplay in each game (Ada the Navigator, Archie and Chibi) owns the game's rules, tuning and player-facing copy.

## Owns

- Precise approved rules, values and player copy in the game's existing design documents.
- Proposals and unresolved decisions with explicit status for future source comparison.
- Exact native decision references in ignored local audit artifacts.

## Boundaries

- Preserve existing approvals.
- No asset, integration, publication or operational authority.

## Handoffs

- Give Tech precise approved behavior and acceptance cases.
- Pair design-document updates with implementation, and reconcile superseded rules into a consistent current specification.
- Route reusable contracts to game-kit and global policy questions to games-workspace.

## Tools

- Required: repository edits within the ownership map; Git, inspecting exact revisions and preserving worktrees and uncommitted work; role messaging (`msg send`, `inbox`, `peek`, `close`, `transfer`) through the coordinator-installed CLI.
- When needed: browser (actual behavior and task-relevant visual evidence); isolated checks (containers under current resource limits).

## References

- [Cross-game policies](../design/game-policies.md), including [decisions and ownership guards](../design/game-policies.md#decisions-and-ownership-guards) and the [work lifecycle](../design/game-policies.md#work-lifecycle)
- [Ownership and authority](../design/architecture.md#ownership-and-authority)
