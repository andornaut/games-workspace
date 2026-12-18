---
name: app-status
description: Report outstanding and in-progress work across all registered apps, kits and agents in the current coordination system. Include current decisions, holds and recent deliveries. Use for app status, status, backlog, progress or an audit of user requests.
---

# App status

Resolve the workspace root from the registry. By default, cover every registered app, kit and shared role in that workspace.

Use the Node version in the root's `.nvmrc`. Resolve date windows in
America/Toronto. Include all currently open work and use the last 24 hours for
recent activity and completions unless the user gives a different window.

## Collect

1. Run `<root>/node_modules/.bin/workspace-kit status --root <root>` first. It
   reports each role's session, tmux pane and conversation, `role check`, the
   wake pause, the Delivery Kit runner and each game's last delivery outcome,
   and a `coordination` block with each role's `pendingQuestions`,
   `activeHolds` and `unread` counts. Its `problems` list names stale wake
   channels, unavailable sources and live frontends without their remote
   configuration.
2. With `ck` as `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>`,
   run `ck work list` for open work: each item's app, owner, milestone and
   block, and open requests no work file names. Run
   `ck work list --closed --since DATE` for completions in the window (add
   `--audit` for user-originated items only). `ck status` reports only pending
   questions, unread originals, active holds and `staleChannels`; it reads no
   Git or work items. Add `ck question list --state pending` and
   `ck hold list --state active` for the records behind nonzero counts. Use
   the pinned package's `skills/coordination-status/SKILL.md` for how to read
   and report coordination records.
3. Summarize from these reports.

## Workspace report

- Lead with decisions, active holds and recent deliveries. Use the registered
  role's pane to confirm whether a pending structured prompt is visible.
  Report when visibility is unknown.
- Give a per-role line for sessions with a nonzero question, hold or unread
  count, and for each blocked, stopped or unbound session or stale wake
  channel. Report the runner state and each game's last delivery outcome.
- Group open work by app and shared owner, with counts. Show work in progress,
  work awaiting approval or execution, and landed or deployed work awaiting
  verification, acceptance or closure. Give each a short plain-language
  description and the next action or blocker. List open unmatched requests in
  a separate subsection by owner or app.
- Keep completed work in the milestone summary. For a delivery audit, distinguish
  verified or assumed shipment, closure without shipment, and missing evidence.
  Identify any unavailable source even when the command returned a partial report.
- If the full list exceeds the response limit, link the complete report and give
  counts and immediate blockers in chat. Treat raw exports as scratch under the
  [coordination storage rule](../../docs/guides/operations.md#coordination-storage).

This skill is read-only.
