---
name: app-status
description: Report outstanding and in-progress work across all registered apps, kits and agents in the current coordination system. Include current decisions, holds and recent deliveries. Use for app status, status, backlog, progress or an audit of user requests.
---

# App status

Resolve the workspace root from the registry. By default, cover every registered app, kit and shared role in that workspace.

Run `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>` followed by the commands below.

Use the pinned package's `skills/coordination-status/SKILL.md` for how to read
and report coordination records. Resolve date windows in America/Toronto.
Include all currently open work and use the last 24 hours for recent activity
and completions unless the user gives a different window.

## Workspace report

- Lead with decisions, active holds and recent deliveries. Use the registered role's
  pane to confirm whether a pending structured prompt is visible. Report when
  visibility is unknown.
- Group open work by app and shared owner, with counts. Show work in progress,
  work awaiting approval or execution, and landed or deployed work awaiting
  verification, acceptance or closure. Give each a short plain-language
  description and the next action or blocker. List open unmatched requests in
  a separate subsection by owner or repository.
- Keep completed work in the milestone summary. For a delivery audit, distinguish
  verified or assumed shipment, closure without shipment, and missing evidence.
  Identify any unavailable source even when the command returned a partial report.
- If the full list exceeds the response limit, link the complete report and give
  counts and immediate blockers in chat. Treat raw exports as scratch under the
  [coordination storage rule](../../docs/guides/operations.md#coordination-storage).

This skill is read-only.
