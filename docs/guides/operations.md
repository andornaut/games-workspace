# Operations

Day-to-day operation of the configured workspace. [Getting started](getting-started.md) covers setup, [Commands](../reference/commands.md) defines `ck` and `dk`, and [Architecture](../design/architecture.md) defines ownership and state.

## Delivery

The [development and delivery policy](../design/game-policies.md#development-and-delivery) defines integration and release eligibility. The [work lifecycle](../design/game-policies.md#work-lifecycle) records progress, evidence and acceptance.

1. Art and Gameplay hand Tech an exact branch and commit. Tech reviews it and merges it into the game's local `main` once its tests pass. Kit owners integrate their approved work the same way. The integrating owner handles [task branch cleanup](#task-branch-cleanup) as part of landing.
2. One root Delivery Kit runner schedules every game from the `cron` in its [`delivery-kit.json`](../reference/configuration.md#delivery-kitjson). The operational owner can submit a user-authorized ad hoc delivery to the same runner. Each game's delivery control enables or pauses both kinds.
3. A delivery captures the game's default branch (`main`), runs the game's `gate` commands on the host in a worktree of that exact commit and pushes the commit by fast-forward. GitHub Actions builds the commit and deploys it to Cloudflare after every push workflow run on it passes (skipped jobs count as passed), so any failing push workflow blocks the delivery. A run cancelled by a later push to `main` is reported as superseded (`ci_superseded`), and the later commit's delivery decides. The runner tracks CI and deployment for that commit.
4. When the pushed range changes only paths under `docs/` and no deployment is pending, the runner skips the gate and deployment, pushes the exact commit and watches its push workflows.
5. Failures are fixed forward with a new change on `main`. Failed trees are never retried unchanged, and nothing is reverted.

The gate is a fast subset run through the game's Make targets, which run its own check container under the 4 GiB ceiling. GitHub Actions owns the full required lint, tests and the release build. Full local verification uses the game's normal Make targets.

Read delivery state with `dk status` or `workspace-kit status`. The runner sends no hourly status message.

### Delivery control

The game's operational owner sets the desired state with a non-empty reason. Delivery Kit accepts routine operations from the local workspace and records no requester, so attribute a change in the reason or the caller's own records. Workspace Kit manages [authority transfers](#sessions-and-handoffs).

```sh
dk pause APP --reason 'TEXT'
dk resume APP --reason 'TEXT'
dk status APP
```

The operational owner submits a user-authorized ad hoc delivery with `dk deliver APP --key KEY`. Reusing a key returns the existing receipt. The request captures current `main`, and the runner refuses it if `main` changes before delivery.

- `.delivery-kit/apps/<app>/bus/delivery-control.json` persists desired state separately from the runner's observed state. Tech readiness and blockers stay separate from desired control.
- `status` reports desired and observed control, runner identity, drain state and blockers.
- Pausing blocks new scheduled and requested deliveries. Admitted gates, CI watches and deployments finish.
- Missing or invalid control fails closed until explicitly initialized or repaired.

<a id="update-a-runner"></a>

### Change the package set

Use this procedure for a new Coordination Kit, Delivery Kit or Workspace Kit release, a `delivery-kit.json` change and any intentional runner replacement. It applies Workspace Kit's [package-set procedure](https://github.com/andornaut/workspace-kit/blob/v0.20.0/docs/guides/getting-started.md#change-the-package-set) to this workspace. Change the pins together, in one window, with the runner stopped; `workspace-kit check` verifies Workspace Kit's peer ranges, and each release's notes list its configuration changes.

1. The [operational owner](../design/architecture.md#ownership-and-authority) records the pins, delivery controls, schedules, pending decisions and holds, and compares the installed and running Delivery Kit versions (`runner.deliveryKitVersion` in `workspace-kit status`).
2. Wait until `dk status` reports every game idle, then run `dk stop`, which waits for every app to be idle and verifies that both root locks are free. A full `npm stop` also stops the runner, but pauses wakes and exits every frontend, including the coordinator running the window.
3. Land the prepared pins and configuration, run `npm ci --ignore-scripts` with the `.nvmrc` Node version, then run `dk check` and `workspace-kit check`.
4. Start the replacement with `npm start`. It starts nothing while the root checks report a problem.
5. Use `status` to compare resident and installed provenance, check the root runner locks and confirm `runner.notify`. Verify that `outbox_pending` returns to 0 and `outbox_parked` stays at 0. Preserve the desired delivery control and schedule, and verify the next normal deliveries.
6. After a Coordination Kit change, reconnect the `coordination-kit` MCP server (`/mcp`, then Reconnect) in every running Claude session, or restart it with `npm stop -- ADDRESS` and `npm start -- ADDRESS`, then read its inbox. Until then Coordination Kit refuses wakes to its stale channel, and `workspace-kit check` exits 1.

### Diagnose a stalled remote-head check

If a delivery stays in checking before the attempt is captured, inspect the existing Git and SSH children first. Reproduce the read with a short deadline, using the same checkout, remote and SSH configuration as the resident. The runner starts without `SSH_AUTH_SOCK`, so clear an inherited agent socket.

```sh
env -u SSH_AUTH_SOCK timeout 8s git -C "$APP_CHECKOUT" \
  ls-remote --exit-code origin refs/heads/main
```

- Exit 124 means the probe timed out. A successful lookup with a different socket only verifies that shell's authentication path.
- The read-only probe leaves the attempt and delivery control in place. A Delivery Kit remote-head timeout can release `departure.lock` after a fetch failure.
- Verify that the configured authentication path responds before replacing an affected resident at the idle boundary above.

## Role messaging

Every role, in Claude and Codex, runs `ck` from the primary games-workspace checkout, including from a worker worktree. Follow the [communication policy](../design/game-policies.md#communication) and Coordination Kit's [message model](https://github.com/andornaut/coordination-kit/blob/v20.4.0/docs/reference/messages.md). [Commands](../reference/commands.md#coordination-kit) lists the verbs.

- Every message is committed to the file journal under `.coordination-kit/coordination/` before any native wake. Native session messages and channel notifications only direct recipients to `ck msg inbox`.
- Identity comes from the session binding. A registered conversation sends as its role (`verified`). A plain shell sends as `coordination-kit/operator`, or with `--from ADDRESS` as `declared`. An unregistered conversation is refused `caller-unbound`. Codex child threads and Claude subagents act as their parent role.
- Address one role as `APP/ROLE`, or `APP --default-role` for a game's Tech. `APP` alone means every role of the app for holds, lists and status.
- Pull the inbox once after startup or activation, on a Coordination Kit notice or on an explicit operator request. If a supported check shows unread originals, pull once at the next safe boundary.
- When a send is ambiguous or a wake is coalesced, guarded or delayed, inspect the original with `ck msg peek ID`. Report its ID and state with the wake outcome, any blocker and the next safe action. A coalesced wake relies on an existing notice, so leave the original for the recipient's next pull. Reconcile before resending with the same `--key`, and escalate repeated delays by original ID and owner.
- `ck role check ADDRESS` checks a binding and its managed endpoint without sending. Verify native question clearance in the presenting session.
- Close a collected original with `msg close` or `msg transfer`. Follow the [transfer contract](https://github.com/andornaut/coordination-kit/blob/v20.4.0/docs/reference/store.md#transferring-an-unresolved-message) for target links and cross-role acceptance.

```sh
ck msg send --to games-workspace --key gc-0123-review \
  --body-file /absolute/path/to/message.md --link work=gc-0123
ck msg inbox
ck msg close ID --work gc-0123
```

## Monitoring

Review on inbox notices, owner updates and explicit review requests. Use `dk status` and the exact CI or deployment receipt for routine results. Treat delivery failures, unexpected skips, unresolved work and decisions as action items. Lead reports with user decisions, fresh failures, overdue handoffs and each owner's next action, and group repeated visibility limits by cause.

### Reconciliation evidence

- Inspect an exact message with `msg peek ID`. Each recipient collects its own originals with `msg inbox` from its bound session.
- Review gaps in closed work in batches. Start with existing work evidence, then published source and delivery receipts for the work ID. For new work, record the integrated revision with its CI, release or runner receipt. Report closed evidence gaps in delivery audits.
- Record durable questions and each owner's latest answer reference without answer text, separately from local markers and native prompt visibility. Where Codex history leaves the live prompt unknown, verify it with its owner or report the missing evidence and preserve its guard.
- Native queue reads are separate from the durable inbox. Check worker lineage under the actual parent, and report partial lineage, unavailable worker queues and refused acknowledgments under that parent with a reason and next boundary.

### Review pass

1. Inventory open messages and ready handoffs for every registered game, kit and coordinator role, including verified workers through supported queue reads and parent evidence. An idle session can still have a backlog.
2. Work from exact originals and owner dispositions. Prioritize user replies and dependency unblockers, then independent work.
3. Use the existing owner pull or handoff for unread, unconfirmed or ambiguous cases. Send new confirmed unblockers with `msg send`. Reconcile ambiguity before any retry and preserve guarded originals.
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
- Preview `ck store prune` for eligibility and peak allocated space; it creates no files. Pass `--account-path` for each bookkeeping location outside the kit's managed roots, including any external backup and restore locations. Check that the plan preserves live work, unresolved originals, decisions, holds, runner cursors and current deduplication keys. Apply it at a verified idle and drained boundary with `--apply --plan-sha256 SHA256` and the same paths. If interrupted, retry the exact plan with the same paths, then check the journal and keep the compact result.

### Transaction scratch

Use `var/transactions/<repository>/<work-id>/<attempt>/` in the coordinator checkout for disposable handoff data: copied sources, dependency installs, generated builds, full logs, raw traces and captures. A transaction without a work file uses its exact original message or operation ID in the work ID position.

1. Check for a usable exact reference before creating a payload. Materialize local bytes only for the operation that needs them.
2. When allocating the directory, link it from the existing work, message or operation record with the exact ID, owner and removal boundary. A handoff that needs the payload names its consumer in the same link. Record any verified purpose outside a transaction in the owning record with the path, owner and removal boundary.
3. For source checks, record the repository, exact commit, pinned build inputs and outcome. Use a temporary checkout or archive only for the check that consumes it. Keep the runner's verified deployment inputs while its attempt can still retry.
4. Worker checks own their scratch and remove it, including one-off dependency installs and package caches, once the result is routed and the last consumer finishes. The work keeps its ID, source revision and check or deploy result in the existing record, and a receipt that pointed at disposable output points at that record.
5. Once the work is shipped or closed and the last consumer is done, remove the attempt directory and close the link with a compact outcome in the existing record. Keep live handoffs at their current paths until their consumers finish.

Every build input belongs in the repository or an immutable published dependency pinned there. List any exception with its owner, current consumer and removal boundary. An existing shared gate cache follows its own lifecycle.

## Sessions and handoffs

Each role runs in its app's primary checkout on the default branch, which `ck role list` reports as its `cwd`; the three roles of a game share its checkout. A role edits there only to integrate (fast-forward) and for bookkeeping; all other changes happen in [worker worktrees](#start-a-task-in-a-worktree).

- Conversation titles are lowercase: the app ID for the coordinator and kits (`games-workspace`, `delivery-kit`) and the full role key for game roles (`ada-the-navigator/tech`).
- Every role's window belongs in tmux session `claude-games` or `codex-games`, in alphabetical order. A game role's window is its app's `short` plus the role (`ada-tech`, `archie-art`, `chibi-gameplay`); a kit or the coordinator uses its app ID. Moving windows preserves processes and does not activate a role.
- The registry records each role's effective harness: the harness it first joined from, changed only by `handoff complete`. A handoff selects explicit games and any included kit roles or the coordinator; unselected roles keep their owners.

### Start and stop the workspace

`npm start` runs the pinned `workspace-kit start`. Rerun it after a reboot, a crash or a partial start to resume the same conversations.

```sh
npm start
npm start -- games-workspace art-kit
npm start -- --harness claude
```

- Each role starts on its registered harness. Live panes are preserved, only missing or exited sessions start, and a role that fails `ck role check` or whose working directory is missing is reported as blocked. A role with no conversation is `unbound` and skipped.
- `APP` selects every role of a game and `APP/ROLE` one role. A start with addresses leaves the runner and the wake pause alone. `--harness claude|codex` only asserts the registry; a harness change goes through [game-handoff](../../skills/game-handoff/SKILL.md).
- Start confirms only the exact Claude "Loading development channels" prompt. A directory-trust prompt or any other prompt is left for the user.
- Start runs the root Delivery Kit runner with the `delivery.notify` addresses and keeps a verified running runner. The runner starts without `SSH_AUTH_SOCK`, so its pushes use each checkout's SSH configuration.

Workspace Kit's [session operations](https://github.com/andornaut/workspace-kit/blob/v0.20.0/docs/guides/session-operations.md) define the JSON report and exit codes.

Run `npm stop` before rebooting or to put the workspace idle. It pauses automatic wakes, requests a drained stop from the runner and asks registered frontends to exit. Messages keep queueing and known pending prompts stay open. `npm stop -- ADDRESS` exits only the selected sessions and leaves wakes and the runner alone. If the runner or a frontend remains active, check it and retry. A successful full `npm start` resumes wakes.

### Inspect and resume

Pass addresses to narrow a command.

```sh
./node_modules/.bin/workspace-kit check
./node_modules/.bin/workspace-kit status games-workspace art-kit
./node_modules/.bin/workspace-kit brief games-workspace
```

| Command         | Covers                                                                                                                                                                                                            |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check`         | Configuration, kit installs and peer ranges, session names, working directories, notify addresses and stale wake channels; also Coordination Kit (`brief-missing`) and Delivery Kit `check`. Exits 1 on a problem |
| `status`        | Panes, conversations, role checks, wake channels, the wake pause, the runner, each game's last delivery and each role's `pendingQuestions`, `activeHolds` and `unread`. Always exits 0                            |
| `brief`         | Writes the role's generated orientation (live facts, then its [brief](../roles/README.md)) without sending it. Include it once in a new role's initial HOLD request or a handoff activation packet                |
| `brief --send`  | Sends previously unsent startup orientation to a verified live session with `msg send --key`. Not for HOLD or activation packets                                                                                  |
| `start ADDRESS` | Launches a missing or exited session and sends one orientation, or reports the `brief --send` follow-up on timeout                                                                                                |
| `start --held`  | Skips the role check and orientation and leaves the runner and the wake pause alone, for held preparation. Another harness also needs `--harness TARGET`                                                          |
| `start --new`   | Starts Claude with `--session-id ID`, creating the conversation for its registered ID                                                                                                                             |

Each Claude Remote Control title is the role's window name, such as `ada-tech`; the Claude app groups game roles under their game folder and the kits and coordinator under `games-workspace`. A changed title applies on the next authorized resume.

Local inspection does not prove native project identity, pending-question state, quota or an effective Remote Control connection. `check`, `status` and `brief` never select ownership, activate work, stop frontends or change the runner.

### Prepare fresh handoff destinations

Every Claude and Codex handoff starts one fresh root conversation for each selected role, with context from the checkpoint and durable work records. The outgoing sessions stay held until the new ones activate.

<!-- CLEANUP (added 2026-12-17): drop the manual Codex launch in step 2 once Workspace Kit's `start --new` launches Codex targets that have no registered conversation. -->

1. Record the handoff ID, scope and each role's source ID in its handoff evidence. Inspect the selected roles with `workspace-kit status ADDRESS`. If an old destination occupies the canonical pane, verify its recorded identity and idle exit before clearing the pane. Preserve any live turn, pending prompt or draft and report that blocker.
2. Launch one fresh target conversation per role. For Claude, run `workspace-kit start ADDRESS --harness claude --held --new`; it reports the new conversation as unregistered. For Codex, launch Codex by hand with Remote Control in the role's tmux window and working directory, because Workspace Kit cannot launch an unregistered Codex target.
3. In each destination conversation, run `ck join ADDRESS` while the handoff is open. It registers the conversation as the role's target-harness binding; the role stays on its source harness until `handoff complete`. A destination already bound to another role is refused `caller-bound`. Record the registered ID. After `handoff complete`, exit each hand-started Codex destination at an idle boundary and relaunch it with `workspace-kit start ADDRESS`, which resumes it with its wake channel.
4. Supply the exact role and handoff ID, the current checkpoint location and the instruction to stay held. The checkpoint links approved work, branches and proof, unresolved originals, questions and holds. Obtain the destination's acceptance before switching the harness.

### Verify and complete a handoff

1. Verify native identities, source HOLDs, checkpoints, owned jobs and pending questions. Commit unfinished work to named branches and preserve all independent holds. Keep checkpoints concise, and archive replaced state unchanged in sibling history before removing spent receipts.
2. Use the destination IDs recorded for this handoff. A retry may reuse the matching live panes or resume these exact IDs. Verify effective Remote Control separately from launch flags and actual receipt. Leave directory-trust prompts to the user.
3. Obtain each target's exact marker, role and ID acceptance. On a retry, reconcile matching existing acceptance instead of repeating activation. Delivery acceptance alone is not handling.
4. The coordinator runs `ck handoff complete ID`, which makes the target harness effective for every role in the handoff, releases the handoff holds and wakes each role once. `handoff-target-unbound` means a role has no target conversation yet; run `join` in its destination first. The target then runs `ck role check ADDRESS`. Preserve delivery controls and cadence.
5. If the coordinator moves, address COMPLETE to the exact outgoing conversation after activation, using its verified idle pane when needed, with the handoff IDs, registry revision and a shared exit receipt path under the handoff checkpoint. The role address now routes to the incoming coordinator, and the outgoing conversation can no longer send as the role. It replies in the shared receipt. Preserve pending questions and drafts if a conversation is guarded.
6. Exit held source frontends through their supported idle exit. Record the source roles exited, any blocked exits and owned MCP cleanup. A moving coordinator's source writes that evidence and exits last. The bound coordinator checks each selected source frontend for an actual exit before marking the handoff completed. Preserve runners, their gates and unrelated services.

If the target lacks quota, leave prepared targets idle and keep routing unchanged. If a source session has ended, any bound session or the operator marks its role ready with `ck handoff ready ADDRESS`; see the [recovery prepare](../../skills/game-handoff/SKILL.md#recovery-prepare-source-cannot-act). A handoff never starts tests, builds or releases only to move ownership.

## Rename the coordinator

A display-name change updates the conversation and project labels, tmux window, skills and documentation, keeps the registry ID and checkout path, and needs no outage.

To change the coordinator's app ID, rename its app. Wake failure reports go to the default role of the app at `.`, so they follow.

1. Finish or cancel any open handoff of the coordinator.
2. From the coordinator's session or a plain shell, run `ck rename OLD NEW`. It renames the app in `coordination-kit.json`, records `"renamed": {"OLD": "NEW"}`, renames the registry key with its bindings and moves `.coordination-kit/handoffs/OLD/`.
3. Commit `coordination-kit.json`.
4. Run `ck join` in the coordinator's session.
5. Rename the coordinator's brief in `docs/roles/` and update scripts and other kits' configuration that name the old ID. Records under the old ID resolve under the new one.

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
