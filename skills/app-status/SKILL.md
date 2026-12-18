---
name: app-status
description: Read-only report of open and recent work, decisions, holds and deliveries across every registered app, kit and role in the games workspace. Use for status, backlog, progress or request audits.
---

# App status

Read-only. `<root>` is the games-workspace checkout; use its `.nvmrc` Node version. `ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>`. Cover every registered app, kit and shared role unless the user narrows it. Dates are America/Toronto; recent means the last 24 hours unless the user gives another window.

## Collect

1. `<root>/node_modules/.bin/workspace-kit status --root <root>`: each role's session, pane, conversation and `role check`, the wake pause, the runner, each game's last delivery, a `coordination` block with per-role `pendingQuestions`, `activeHolds` and `unread`, and `problems` as `{code, message, subject}` entries.
2. `ck work list` for open work and open requests no work file names; `ck work list --closed --since DATE` for completions (`--audit` for user-originated items only). For nonzero counts, `ck question list --state pending` and `ck hold list --state active`. `ck status` covers only questions, unread originals, holds and `staleChannels`, with no Git or work items. Read records as the pinned `skills/coordination-status/SKILL.md` describes.

## Report

- Lead with decisions, active holds and recent deliveries. Confirm a pending prompt's visibility in the role's pane; report unknown visibility.
- One line per role with a nonzero question, hold or unread count, and per blocked, stopped or unbound session or stale wake channel. Give the runner state and each game's last delivery.
- Group open work by app and shared owner, with counts: in progress; awaiting approval or execution; landed or deployed awaiting verification, acceptance or closure. Give each a short description and its next action or blocker. List unmatched open requests in their own subsection by owner or app.
- Keep completed work in the milestone summary. For a delivery audit, distinguish verified or assumed shipment, closure without shipment and missing evidence. Name any unavailable source, even in a partial report.
- If the full list exceeds the response limit, link the full report and give counts and immediate blockers in chat. Raw exports are scratch under the [coordination storage rule](../../docs/guides/operations.md#coordination-storage).
