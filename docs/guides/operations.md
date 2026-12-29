# Operations

Day-to-day operation of this workspace. [Getting started](getting-started.md#install) says how kit commands run, [Architecture](../design/architecture.md) defines ownership and state. Each kit's operations guide covers its own procedures: [Coordination Kit](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/operations.md) and [Delivery Kit](https://github.com/andornaut/delivery-kit/blob/main/docs/guides/operations.md).

## Delivery

The [development and delivery policy](../design/game-policies.md#development-and-delivery) defines integration and release eligibility. The [work lifecycle](../design/game-policies.md#work-lifecycle) records progress, evidence and acceptance.

1. Art and Gameplay hand Tech an exact branch and commit. Tech reviews it and merges it into the game's local `main` once its tests pass. Kit owners integrate their approved work the same way. The integrating owner removes the branch and worktree as part of landing.
2. One root Delivery Kit runner delivers every game on the schedule in the [README](../../README.md#delivery). The operational owner can submit a user-authorized delivery to the same runner.
3. GitHub Actions builds each delivered commit and deploys it to Cloudflare. Delivery Kit's [runner reference](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/runner.md#deliveries) defines the gate, push, CI watch and documentation-only path.
4. Failures are fixed forward with a new change on `main`. Failed trees are never retried unchanged, and nothing is reverted.

The gate is a fast subset run through the game's Make targets, which run its own check container under the 4 GiB ceiling. GitHub Actions owns the full required lint, tests and the release build. Full local verification uses the game's normal Make targets.

### Delivery control

The game's operational owner pauses, resumes and submits user-authorized deliveries with Delivery Kit's [delivery controls](https://github.com/andornaut/delivery-kit/blob/main/docs/guides/operations.md#pause-and-resume), naming the requester in the reason. Tech readiness and blockers stay separate from desired control.

<a id="update-a-runner"></a>

### Change the package set

Use Coordination Kit's [upgrade procedure](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/operations.md#upgrade) for a new Coordination Kit or Delivery Kit release, a `delivery-kit.json` change and any intentional runner replacement. In this workspace:

- The [operational owner](../design/architecture.md#ownership-and-authority) runs the window and records the pins, delivery controls, schedules, pending decisions and blocks.
- Change the pins together, in one window. Stop only the runner with Delivery Kit's `runner stop`, which waits until every game is idle; `npm stop` also exits every frontend, including the coordinator running the window.
- When `delivery-kit check` reports `workflow-pin-mismatch`, each game's Tech moves its hosted workflow pins to the new release's commit on local `main` while the runner is stopped.
- Install with `npm ci --ignore-scripts && npm run prepare` and the `.nvmrc` Node version, then restart with `npm start`.
- Preserve the desired delivery control and schedule, and verify the next normal deliveries.

## Monitoring

Review on inbox notices, owner updates and explicit review requests. Use Delivery Kit's `status` and the exact CI or deployment receipt for routine results. Treat delivery failures, unexpected skips, unresolved work and decisions as action items. Lead reports with user decisions, fresh failures, overdue waits and each owner's next action, and group repeated visibility limits by cause.

### Reconciliation evidence

- Each recipient collects its own originals from its bound session.
- Review gaps in closed work in batches. Start with existing work evidence, then published source and delivery receipts for the work ID. For new work, record the integrated revision with its CI, release or runner receipt. Report closed evidence gaps in delivery audits.
- Record durable questions and each owner's latest answer reference without answer text, separately from local markers and native prompt visibility. Where Codex history leaves the live prompt unknown, verify it with its owner or report the missing evidence and preserve its guard.
- Ask a parent session about its workers: the kits do not read worker queues. Report what is unavailable under that parent with a reason and next boundary. One unreadable session does not void the evidence from others.

### Review pass

1. Inventory open messages and ready work items for every registered game, kit and coordinator role, and use the parents' reports for their workers. An idle session can still have a backlog.
2. Work from exact originals and owner dispositions. Prioritize user replies and dependency unblockers, then independent work.
3. Use the existing owner pull for unread, unconfirmed or ambiguous cases. Send new confirmed unblockers as role messages. Reconcile ambiguity before any retry and preserve guarded originals.
4. Surface pending user decisions through their owning session's structured prompt. Never answer or cancel another owner's question, interrupt or restart its turn, or treat silence as a decision. Route release failures and cross-role dependencies to the role that can resolve them.
5. Escalate open items and watchdog wake failure reports in one packet per owner with each exact ID, blocker and next action, and reuse it while those facts are unchanged. Ask owners to close finished or stalled jobs after preserving diagnostics. Retain protected live resources and unresolved ownership.
6. Close the input notice after handling it, linking existing dispositions on the originals, work records or accepted successors. Record a new receipt only for a result the existing records cannot express.
7. Report current counts from Coordination Kit with each unresolved item's owner and next boundary, including unavailable scopes. Claim a drained backlog only when no open messages remain and visibility is complete.

Adding or changing a workspace trigger or schedule requires user approval. Preserve pauses and activation guards when communicating with paused owners.

## Coordination storage

| Limit | Rule                                                                                                 |
| ----- | ---------------------------------------------------------------------------------------------------- |
| 10 GB | Ceiling for coordination bookkeeping: journal, shared state, runner bookkeeping, backups and scratch |
| 8 GB  | Prioritize verified cleanup and defer discretionary allocations that would exceed the ceiling        |

Count each location once and check usage at safe boundaries and before allocating scratch. Inbox handling and delivery continue at any level. `npm run storage:check` reports the largest folders of `.coordination-kit/`, `.delivery-kit/` and `.worktrees/`, sets `cleanupRequired` at 8 GB and fails above the 10 GB ceiling or when a directory cannot be measured. Route the largest spent directories to their owners at the same boundary. The check adds no delivery gate.

- Record project receipts in the existing work item or message, linking exact revisions, outcomes and durable decisions. Keep design decisions in their owning records. Use a [verified reference](../design/game-policies.md#resource-cleanup) when the consumer can use one.
- Apply [resource cleanup](../design/game-policies.md#resource-cleanup) at shipment and transaction closure, even below the threshold. While reconciling a backlog, keep full queue, status and history exports in transaction scratch. Close the reconciliation with counts, dispositions and links for unresolved originals, decisions and unavailable scope, then delete its exports and rehearsal copies once references and consumers clear. Record cleanup counts, verification and retained exceptions in a compact receipt. Routine cleanup makes no backup, restore or archive of closed metadata.
- At safe boundaries, reconcile retained payloads against live work, message and operation records. A folder name or historical reference alone is insufficient. Remove closed derived payloads and unassociated files with no verified current use. Preserve unique unshipped work, unresolved questions and blocked work.
- Prune the store with Coordination Kit's [prune procedure](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/operations.md#prune-the-store) at a verified idle and drained boundary. Account for every bookkeeping location outside the kit's managed roots, including any external backup and restore locations.

### Transaction scratch

Use `<attempt>/` in the owning role's worker worktree `<repo>/.worktrees/<work-id>/` for disposable transaction data: copied sources, dependency installs, generated builds, full logs, raw traces and captures. Keep it untracked; it goes with the worktree. A transaction without a work file uses its exact original message or operation ID as the work ID.

1. Check for a usable exact reference before creating a payload. Materialize local bytes only for the operation that needs them.
2. When allocating the directory, link it from the existing work, message or operation record with the exact ID, owner and removal boundary. A transaction that needs the payload names its consumer in the same link. Record any verified purpose outside a transaction in the owning record with the path, owner and removal boundary.
3. For source checks, record the repository, exact commit, pinned build inputs and outcome. Use a temporary checkout or archive only for the check that consumes it. Keep the runner's verified deployment inputs while its attempt can still retry.
4. Worker checks own their scratch and remove it, including one-off dependency installs and package caches, once the result is routed and the last consumer finishes. The work keeps its ID, source revision and check or deploy result in the existing record, and a receipt that pointed at disposable output points at that record.
5. Once the work is shipped or closed and the last consumer is done, remove the attempt directory and close the link with a compact outcome in the existing record. Keep live payloads at their current paths until their consumers finish.

Every build input belongs in the repository or an immutable published dependency pinned there. List any exception with its owner, current consumer and removal boundary. An existing shared gate cache follows its own lifecycle.

## Sessions

A role's sessions run in its project's primary checkout on the default branch; the three roles of a game share its checkout. A role edits there only to integrate (fast-forward) and for bookkeeping; all other changes happen in [worker worktrees](../design/game-policies.md#worktree-location).

- Coordination Kit [names each session](https://github.com/andornaut/coordination-kit/blob/main/docs/design/architecture.md#session-identity) after its role: the project's `short` plus the role (`ada-tech`, `archie-art`, `chibi-gameplay`), or the project ID for a kit or the coordinator. A role's sessions on different harnesses share the name. The name is the conversation title and the window in tmux session `claude-games-workspace` or `codex-games-workspace`.
- Moving windows preserves processes and does not activate a session.

### Start and stop the workspace

Run `npm start` after a reboot, a crash or a partial start to resume every existing session and start the root runner; add `-- --harness claude` to also create missing sessions. Run `npm stop` before rebooting or to put the workspace idle. To start or stop only some sessions, run `./node_modules/.bin/coordination-kit session start ADDRESS... --harness HARNESS` or `session stop ADDRESS...`, which leave the runner alone. To recover a session, run `session start` for its role. Coordination Kit's [running sessions](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/run-sessions.md) defines the behavior.

To change harness, run `coordination-kit session start ADDRESS --harness OTHER --lead`, then `session stop ADDRESS --harness HARNESS` for the old one; without `ADDRESS`, `session stop` ends every session of that harness. No transfer record is needed: the new session rebuilds its state as below and takes the role's work items.

### Resume a role

A session keeps no checkpoint file: it rebuilds its state from `git worktree list` and Coordination Kit's `work list` and `status` ([work files](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/work-files.md)).

## Rename the coordinator

Follow Coordination Kit's [rename procedure](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/operations.md#rename-a-project-or-a-role), and rename `docs/roles/games-workspace.md` to the new ID.

## Conventions

- `make check` runs ShellCheck, the Prettier check and Markdown lint in isolated containers. Husky runs lint-staged with Prettier before each commit.
- Test suites and harnesses run in isolated containers with only the project checkout and scratch writable. Preserve per-job CPU, memory and worker caps.
- Tooling runs through a CLI or an imported Node module. Shell is limited to thin build wrappers, and there is no Python.
- Store project file references, including attachment paths, relative to their owning checkout, and resolve them against that checkout where an interface needs an absolute path.
