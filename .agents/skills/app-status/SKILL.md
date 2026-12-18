---
name: app-status
description: Report open and recent work, decisions, holds and deliveries across every registered app, kit and role in the games workspace, read-only. Use when asked for workspace status, backlog, progress or a request audit. Not for one role's own work items (coordination-status) or for changing anything.
---

# app-status

`<root>` is the primary games-workspace checkout; use its `.nvmrc` Node version. `ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>`; `wk` runs `@andornaut/workspace-kit` the same way. Read-only. Cover every registered app, kit and shared role unless the user narrows it. Dates are America/Toronto; recent means the last 24 hours unless the user gives another window.

## Collect

1. `wk status`: sessions, role checks, wake pause, runner, last delivery per game, per-role `coordination` counts and `problems`.
2. `ck work list` for open work and unmatched open requests; `ck work list --closed --since DATE` for completions (`--audit` for user-originated items). For nonzero counts, `ck question list --state pending` and `ck hold list --state active`. Read records as Coordination Kit's [coordination-status](https://github.com/andornaut/coordination-kit/blob/main/skills/coordination-status/SKILL.md) skill describes.

## Report

- Lead with decisions, active holds and recent deliveries. Confirm a pending prompt's visibility in its role's pane, or report it as unknown.
- One line per role with a nonzero question, hold or unread count, and per blocked, stopped or unbound session or stale wake channel. Give the runner state and each game's last delivery.
- Group open work by app and shared owner with counts: in progress; awaiting approval or execution; landed or deployed awaiting verification, acceptance or closure. Give each a short description and its next action or blocker. List unmatched open requests by owner.
- Summarize completed work by milestone. For a delivery audit, separate verified shipment, assumed shipment, closure without shipment and missing evidence. Name every unavailable source.
- If the list exceeds the response limit, link the full report and give counts and immediate blockers in chat. Raw exports are scratch under the [coordination storage rule](../../../docs/guides/operations.md#coordination-storage).
