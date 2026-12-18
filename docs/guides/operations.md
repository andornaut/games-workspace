# Operations

Day-to-day operation of this workspace. [Commands](../reference/commands.md) defines `ck` and `dk`, and [Architecture](../design/architecture.md) defines ownership and state. Each kit's operations guide covers its own procedures: [Workspace Kit](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/operations.md), [Delivery Kit](https://github.com/andornaut/delivery-kit/blob/main/docs/guides/operations.md) and [Coordination Kit](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/operations.md).

## Delivery

The [development and delivery policy](../design/game-policies.md#development-and-delivery) defines integration and release eligibility. The [work lifecycle](../design/game-policies.md#work-lifecycle) records progress, evidence and acceptance.

1. Art and Gameplay hand Tech an exact branch and commit. Tech reviews it and merges it into the game's local `main` once its tests pass. Kit owners integrate their approved work the same way. The integrating owner handles [task branch cleanup](#task-branch-cleanup) as part of landing.
2. One root Delivery Kit runner delivers every game on the schedule in the [README](../../README.md#delivery). The operational owner can submit a user-authorized ad hoc delivery to the same runner.
3. GitHub Actions builds each delivered commit and deploys it to Cloudflare. Delivery Kit's [runner reference](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/runner.md#deliveries) defines the gate, push, CI watch and documentation-only path.
4. Failures are fixed forward with a new change on `main`. Failed trees are never retried unchanged, and nothing is reverted.

The gate is a fast subset run through the game's Make targets, which run its own check container under the 4 GiB ceiling. GitHub Actions owns the full required lint, tests and the release build. Full local verification uses the game's normal Make targets.

### Delivery control

The game's operational owner pauses, resumes and submits ad hoc deliveries with Delivery Kit's [delivery controls](https://github.com/andornaut/delivery-kit/blob/main/docs/guides/operations.md#pause-and-resume), naming the requester in the reason. Tech readiness and blockers stay separate from desired control. Workspace Kit manages [authority transfers](#sessions-and-handoffs).

<a id="update-a-runner"></a>

### Change the package set

Use Workspace Kit's [package-set procedure](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/operations.md#change-the-package-set) for a new Coordination Kit, Delivery Kit or Workspace Kit release, a `delivery-kit.json` change and any intentional runner replacement. In this workspace:

- The [operational owner](../design/architecture.md#ownership-and-authority) runs the window and records the pins, delivery controls, schedules, pending decisions and holds.
- Change the pins together, in one window. Stop only the runner with `dk stop` once every game is idle; `npm stop` also exits every frontend, including the coordinator running the window.
- Install with `npm ci --ignore-scripts` and the `.nvmrc` Node version, then restart with `npm start`.
- Preserve the desired delivery control and schedule, and verify the next normal deliveries.

## Monitoring

Review on inbox notices, owner updates and explicit review requests. Use `dk status` and the exact CI or deployment receipt for routine results. Treat delivery failures, unexpected skips, unresolved work and decisions as action items. Lead reports with user decisions, fresh failures, overdue handoffs and each owner's next action, and group repeated visibility limits by cause.

### Reconciliation evidence

- Each recipient collects its own originals from its bound session.
- Review gaps in closed work in batches. Start with existing work evidence, then published source and delivery receipts for the work ID. For new work, record the integrated revision with its CI, release or runner receipt. Report closed evidence gaps in delivery audits.
- Record durable questions and each owner's latest answer reference without answer text, separately from local markers and native prompt visibility. Where Codex history leaves the live prompt unknown, verify it with its owner or report the missing evidence and preserve its guard.
- Native queue reads are separate from the durable inbox. Check worker lineage under the actual parent, and report partial lineage, unavailable worker queues and refused acknowledgments under that parent with a reason and next boundary.

### Review pass

1. Inventory open messages and ready handoffs for every registered game, kit and coordinator role, including verified workers through supported queue reads and parent evidence. An idle session can still have a backlog.
2. Work from exact originals and owner dispositions. Prioritize user replies and dependency unblockers, then independent work.
3. Use the existing owner pull or handoff for unread, unconfirmed or ambiguous cases. Send new confirmed unblockers as role messages. Reconcile ambiguity before any retry and preserve guarded originals.
4. Surface pending user decisions through their owning session's structured prompt. Never answer or cancel another owner's question, interrupt or restart its turn, or treat silence as a decision. Route release failures and cross-role dependencies to the role that can resolve them.
5. Escalate open items and watchdog wake failure reports in one packet per owner with each exact ID, blocker and next action, and reuse it while those facts are unchanged. Ask owners to close finished or stalled jobs after preserving diagnostics. Retain protected live resources and unresolved ownership.
6. Close the input notice after handling it, linking existing dispositions on the originals, work records or accepted successors. Record a new receipt only for a result the existing records cannot express.
7. Report current counts from Coordination Kit with each unresolved item's owner and next boundary, including unavailable scopes. Claim a drained backlog only when no open messages remain and visibility is complete.

Adding or changing a workspace trigger or schedule requires user approval. Preserve handoff and activation guards when communicating with held owners.

## Coordination storage

| Limit | Rule                                                                                                           |
| ----- | -------------------------------------------------------------------------------------------------------------- |
| 10 GB | Ceiling for coordination bookkeeping: journal, shared state, runner bookkeeping, handoffs, backups and scratch |
| 8 GB  | Prioritize verified cleanup and defer discretionary allocations that would exceed the ceiling                  |
| 1 GB  | Ceiling for `var/handoffs/` across all owners                                                                  |

Count each location once and check usage at safe boundaries and before allocating scratch. Inbox handling and delivery continue at any level. `npm run handoffs:check` reports handoff usage by owner and the largest work evidence and transaction folders, counts `var/`, `.coordination-kit/`, `.delivery-kit/` and `.workspace-kit/` toward the 8 GB threshold and fails when handoffs exceed 1 GB or a directory cannot be measured. Route the largest spent directories to their owners at the same boundary. The check adds no delivery gate.

- Store app handoff receipts under `var/handoffs/apps/<app-id>/`, linking exact revisions, outcomes and durable decisions. Keep design decisions in their owning records. Use a [verified reference](../design/game-policies.md#resource-cleanup) when the consumer can use one.
- Apply [resource cleanup](../design/game-policies.md#resource-cleanup) at shipment and transaction closure, even below the threshold. While reconciling a backlog, keep full queue, status and history exports in transaction scratch. Close the reconciliation with counts, dispositions and links for unresolved originals, decisions and unavailable scope, then delete its exports and rehearsal copies once references and consumers clear. Record cleanup counts, verification and retained exceptions in a compact receipt. Routine cleanup makes no backup, restore or archive of closed metadata.
- At safe boundaries, reconcile retained payloads against live work, message and operation records. A folder name or historical reference alone is insufficient. Remove closed derived payloads and unassociated files with no verified current use. Preserve unique unshipped work, unresolved questions and active holds.
- Prune closed message history with Coordination Kit's [prune procedure](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/operations.md#prune-closed-message-history) at a verified idle and drained boundary. Account for every bookkeeping location outside the kit's managed roots, including any external backup and restore locations.

### Transaction scratch

Use `var/transactions/<repository>/<work-id>/<attempt>/` in the coordinator checkout for disposable handoff data: copied sources, dependency installs, generated builds, full logs, raw traces and captures. A transaction without a work file uses its exact original message or operation ID in the work ID position.

1. Check for a usable exact reference before creating a payload. Materialize local bytes only for the operation that needs them.
2. When allocating the directory, link it from the existing work, message or operation record with the exact ID, owner and removal boundary. A handoff that needs the payload names its consumer in the same link. Record any verified purpose outside a transaction in the owning record with the path, owner and removal boundary.
3. For source checks, record the repository, exact commit, pinned build inputs and outcome. Use a temporary checkout or archive only for the check that consumes it. Keep the runner's verified deployment inputs while its attempt can still retry.
4. Worker checks own their scratch and remove it, including one-off dependency installs and package caches, once the result is routed and the last consumer finishes. The work keeps its ID, source revision and check or deploy result in the existing record, and a receipt that pointed at disposable output points at that record.
5. Once the work is shipped or closed and the last consumer is done, remove the attempt directory and close the link with a compact outcome in the existing record. Keep live handoffs at their current paths until their consumers finish.

Every build input belongs in the repository or an immutable published dependency pinned there. List any exception with its owner, current consumer and removal boundary. An existing shared gate cache follows its own lifecycle.

## Sessions and handoffs

Each role runs in its app's primary checkout on the default branch; the three roles of a game share its checkout. A role edits there only to integrate (fast-forward) and for bookkeeping; all other changes happen in [worker worktrees](#start-a-task-in-a-worktree).

- Conversation titles are lowercase: the app ID for the coordinator and kits (`games-workspace`, `delivery-kit`) and the full role key for game roles (`ada-the-navigator/tech`).
- Every role's window belongs in tmux session `claude-games` or `codex-games`, in alphabetical order. A game role's window is its app's `short` plus the role (`ada-tech`, `archie-art`, `chibi-gameplay`); a kit or the coordinator uses its app ID. Moving windows preserves processes and does not activate a role.
- A handoff selects explicit games and any included kit roles or the coordinator; unselected roles keep their owners.

### Start and stop the workspace

Run `npm start` after a reboot, a crash or a partial start to resume the same conversations, and `npm stop` before rebooting or to put the workspace idle. To start or stop only some sessions, run `./node_modules/.bin/workspace-kit start ADDRESS...` or `stop ADDRESS...`, which leave wakes and the runner alone. Workspace Kit's [session operations](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/operations.md#start-and-recover-sessions) define the behavior. A harness change goes through [game-sessions](../../.agents/skills/game-sessions/SKILL.md#prepare).

### Resume a role

A role keeps no checkpoint file. At startup and when it takes over a role in a handoff, it rebuilds its state from three records:

1. `git worktree list` in its repository: each worker worktree is `<repo>/.worktrees/<work-id>` on branch `<work-id>`.
2. `ck work list`: the open work items it owns, with milestone and block.
3. `ck status ADDRESS`: its pending questions, active holds and unread messages.

Record a wait on another role with `ck work block WORK --reason TEXT --owner ADDRESS` and clear it with `ck work unblock WORK`. A branch with no open work item becomes a work item or is deleted after the [task branch cleanup](#task-branch-cleanup) checks.

### Prepare fresh handoff destinations

Every handoff starts one root conversation for each selected role (fresh for Claude targets; Codex targets follow Workspace Kit's Codex steps), which [resumes the role](#resume-a-role) from its records, following Workspace Kit's [handoff target procedure](https://github.com/andornaut/workspace-kit/blob/main/docs/guides/operations.md#prepare-a-handoff-target). The outgoing sessions stay held until the new ones activate.

1. Record the handoff ID, scope and each role's source ID in its handoff evidence. Inspect the targets with `workspace-kit status --handoff ID`. If an old destination occupies the canonical pane, verify its recorded identity and idle exit before clearing the pane. Preserve any live turn, pending prompt or draft and report that blocker.
2. Launch one target conversation per role with Remote Control. `workspace-kit start --handoff ID --new` launches each Claude target held in a fresh conversation and marks its pane with the handoff ID. For Codex targets run `workspace-kit start --handoff ID` without `--new`, which resumes a registered Codex conversation; a target with none is reported as blocked, so launch Codex in its window by hand. Each target runs `ck join ADDRESS` while the handoff is open. Record the registered ID. After `handoff complete`, exit each hand-started Codex destination at an idle boundary and relaunch it with `workspace-kit start ADDRESS`.
3. Supply the exact role and handoff ID, a link to [Resume a role](#resume-a-role) and the instruction to stay held. Obtain the destination's acceptance before switching the harness.

### Verify and complete a handoff

1. Verify native identities, source HOLDs, owned jobs and pending questions. Commit unfinished work to its `<work-id>` branch, record each wait with `ck work block` and preserve all independent holds.
2. Use the destination IDs recorded for this handoff. A retry may reuse the matching live panes or resume these exact IDs. Verify effective Remote Control separately from launch flags and actual receipt. Leave directory-trust prompts to the user.
3. Obtain each target's exact marker, role and ID acceptance. On a retry, reconcile matching existing acceptance instead of repeating activation. Delivery acceptance alone is not handling.
4. The coordinator runs `ck handoff complete ID`. The target then runs `ck role check ADDRESS`. Preserve delivery controls and cadence.
5. If the coordinator moves, address COMPLETE to the exact outgoing conversation after activation, using its verified idle pane when needed, with the handoff IDs, registry revision and a shared exit receipt path in the handoff evidence. It replies in the shared receipt. Preserve pending questions and drafts if a conversation is guarded.
6. Exit held source frontends through their supported idle exit. Record the source roles exited, any blocked exits and owned MCP cleanup. A moving coordinator's source writes that evidence and exits last. The bound coordinator checks each selected source frontend for an actual exit before marking the handoff completed. Preserve runners, their gates and unrelated services.

If the target lacks quota, leave prepared targets idle and keep routing unchanged. If a source session has ended, use the [recovery prepare](../../.agents/skills/game-sessions/recovery.md). A handoff never starts tests, builds or releases only to move ownership.

## Rename the coordinator

A display-name change updates the conversation and project labels, tmux window, skills and documentation, keeps the registry ID and checkout path, and needs no outage.

To change the coordinator's app ID, finish or cancel any open handoff of the coordinator, then follow Coordination Kit's [rename procedure](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/operations.md#rename-an-app-or-a-role). Commit `coordination-kit.json`, run `ck join` in the coordinator's session, rename the coordinator's role instructions in `docs/roles/` and update scripts and other kits' configuration that name the old ID.

To rename the repository and checkout, prepare everything before opening one maintenance window:

1. Confirm the destination names and paths. Inventory the registered roles, active workers, launch roots, Git remote, delivery recipients and absolute references to the checkout. Record the registry revision, journal head and runner controls, and confirm custody with the current owner or operator.
2. Rehearse the checkout move on a disposable copy. Verify access to the same journal, originals, work, holds, pending decisions and handoffs. Kit state in `.coordination-kit/`, `.delivery-kit/` and `.workspace-kit/` moves with the checkout. If the public address changes too, rehearse both together. Qualify the reversal before booking the outage.
3. At the window, quiesce the affected writers, preserve pending prompts and drafts, and drain and stop the root runner. Verify that the processes and locks are gone, and leave unrelated applications and shared infrastructure running. When an approved pause affects a shared Codex endpoint, use the ephemeral Remote Control operation on the pinned server instance, verify that unrelated sessions keep local access, and restore and verify Remote Control before closing the window.
4. Move the checkout with writers stopped through destination verification. If a check fails, restore the original checkout with the rehearsed procedure. After the move, keep writers fenced and recover at the new checkout.
5. Rename the GitHub repository if in scope and update the remote and absolute launch references. Start the same registered roles and the root runner from the verified paths. Check pending records, session identities, runner locks, schedules and delivery controls. Verify the next delivery before removing temporary aliases and relocation material.

Keep unrelated kit releases and delivery repairs on their own schedules.

## Conventions

- Test suites and harnesses run in isolated containers with only the project checkout and scratch writable. Preserve per-job CPU, memory and worker caps.
- Tooling runs through a CLI or an imported Node module. Shell is limited to thin build wrappers, and there is no Python.
- Store project file references, including attachment paths, relative to their owning checkout, and resolve them against that checkout where an interface needs an absolute path.
- Follow the [worktree location policy](../design/game-policies.md#worktree-location) for worker checkouts on both harnesses.

### Start a task in a worktree

From the owning repository's primary checkout, create the worker branch, named after the work ID, from the default branch and give the worker the explicit checkout path.

```sh
git worktree add -b gc-0123 .worktrees/gc-0123 main
```

Start an interactive worker as a local Claude Code or Codex session in that directory. Claude Code's `--worktree` and Codex's desktop Worktree mode create harness-managed checkouts under their own roots instead.

### Task branch cleanup

- Delete a merged local task branch after verifying its tip is an ancestor of local `main`. Preserve `main`.
- For rebased or squashed work, use the recorded integration and verify that no unique changes would be lost before deleting the branch.
- Before removing a task worktree, verify that it is clean, its essential evidence has a durable reference, its owner has released it and no consumer still uses it. Record an owner and reason for any deferred cleanup.
- Check integration against published `main` before deleting a merged GitHub task branch. Preserve protected branches and any branch used by an open pull request.
- Follow the [resource cleanup policy](../design/game-policies.md#resource-cleanup) for abandoned worktrees and branches, evidence retention and recovery archives.
