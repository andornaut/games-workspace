# Operating the workspace

Use [Workspace setup](setup.md) to initialize the coordinator and register games. See [Architecture](../design/architecture.md) for ownership and state.

## Delivery

The [development and delivery policy](../design/game-policies.md#development-and-delivery) defines integration and release eligibility. The [work lifecycle](../design/game-policies.md#work-lifecycle) records progress, evidence and acceptance.

1. Art and Gameplay hand Tech an exact branch and commit. Tech reviews it and merges it into the game's local `main` once its tests pass. Kit owners integrate their approved work the same way. The integrating owner handles [task branch cleanup](#task-branch-cleanup) as part of landing.
2. One root Delivery Kit runner schedules every game from the `cron` expression in its `delivery-kit.json`, in the system time zone (America/Toronto): Ada the Navigator `"0 * * * *"`, Archie `"10 * * * *"` and Chibi `"20 * * * *"`. The operational owner can submit a user-authorized ad hoc delivery to the same runner. Each game's delivery control enables or pauses both kinds of delivery.
3. A delivery captures the game's default branch (`main`, the branch its only remote's HEAD names), runs the game's `gate` commands on the host in a worktree of that exact commit and pushes the commit by fast-forward. GitHub Actions builds the admitted commit and deploys its artifact to Cloudflare after every push workflow run on that commit passes (skipped jobs count as passed), so any failing push workflow blocks the delivery. A run cancelled by a later push to `main` is reported as superseded (`ci_superseded`), and the later commit's delivery decides. The runner tracks CI and deployment for that same commit. When the range changes only paths under `docs/` and the runner has no pending deployment, it skips the gate and deployment, pushes the exact commit and watches its push workflows.
4. Failures are fixed forward with a new change on `main`. Failed trees are never retried unchanged, and nothing is reverted.

Each game's `delivery-kit.json` sets `app`, `cron`, `gate` and `deploy`. The display name comes from `apps.<id>.name` in [coordination-kit.json](../../coordination-kit.json), and the remote, delivered branch and GitHub repository from the checkout's only remote. `loadLimit` is omitted, so deliveries start below the default load of 30. See the [Delivery Kit configuration reference](https://github.com/andornaut/delivery-kit/blob/v18.2.0/docs/reference/configuration.md) and [resource admission](../design/game-policies.md#resource-admission).

Delivery Kit runs no gate container. `gate` is an ordered list of host
commands, each run with `sh -c`, and the first failure stops the gate. Build it
from the game's Make targets, which run the game's own check container under the
4 GiB ceiling. For hosted delivery, use type checking and a small boot smoke
suite as the starting point. Keep app-specific checks locally when hosted
checks lack equivalent coverage. The normal Make targets remain available for
full local verification. GitHub Actions owns full required lint and tests and
builds the artifact for the admitted commit. Hosted delivery follows the
repository's default branch and waits for every push workflow run on the
admitted commit.

Read delivery state with Delivery Kit or Workspace Kit `status`. The runner
sends no hourly status message.

### Delivery control

The app's operational owner sets its desired state with `pause` or `resume` and a non-empty reason. Delivery Kit accepts routine operations from the local workspace and records no requester; attribute a change in the reason or the caller's own records. Workspace Kit manages [authority transfers](#sessions-and-handoffs).

```bash
COORDINATOR_ROOT="$(pwd -P)"
DK="$COORDINATOR_ROOT/node_modules/@andornaut/delivery-kit/dist/cli.js"
node "$DK" --root "$COORDINATOR_ROOT" pause APP --reason 'TEXT'
node "$DK" --root "$COORDINATOR_ROOT" resume APP --reason 'TEXT'
node "$DK" --root "$COORDINATOR_ROOT" status APP
```

The operational owner uses `deliver` for a user-authorized ad hoc release. Reusing a key returns the existing receipt.

```bash
node "$DK" --root "$COORDINATOR_ROOT" deliver APP --key KEY
```

The request captures current `main`. The runner refuses it if `main` changes before delivery.

`.delivery-kit/apps/<app>/bus/delivery-control.json` persists desired state separately from the runner's observed state. Tech readiness and blockers remain separate from desired control. Status reports desired and observed control, runner identity, drain state and blockers.

Pausing blocks new scheduled and requested deliveries. Already admitted gates, CI watches and deployments finish. Missing or invalid control fails closed until explicitly initialized or repaired.

<a id="update-a-runner"></a>

### Change the package set

One root runner runs the Delivery Kit installed at the games-workspace root for
every game whose checkout holds `delivery-kit.json`. Games do not pin the
runner. `npm start` keeps a verified running runner. Use this procedure for a
new Coordination Kit, Delivery Kit or Workspace Kit release and for intentional
runner replacement. It follows Workspace Kit's
[package-set procedure](https://github.com/andornaut/workspace-kit/blob/v0.20.0/docs/guides/getting-started.md#change-the-package-set).

Workspace Kit declares peer ranges for the other two kits (Workspace Kit 0.20
requires Coordination Kit `>=20.4.0 <21.0.0` and Delivery Kit
`>=18.0.1 <19.0.0`), and Delivery Kit requires one Coordination Kit major
version. Change the pins together, in one window, with the runner stopped.
Each release's notes list its configuration changes.

1. The [operational owner](../design/architecture.md#ownership-and-authority)
   records the pins, delivery controls, schedules, pending decisions and
   holds, and compares the installed and running Delivery Kit versions with
   `workspace-kit status` (`runner.deliveryKitVersion`).
2. Wait until Delivery Kit `status` reports every game idle, then stop the
   runner with the installed Delivery Kit's `stop --root ROOT`, which waits for
   every app to be idle and verifies that both root locks are free. A full
   `npm stop` also stops the runner, but pauses wakes and asks every frontend
   to exit, including the coordinator running the window.
3. Land the prepared pins and configuration, run `npm ci --ignore-scripts`
   with the `.nvmrc` Node version, then run Delivery Kit `check` and
   `workspace-kit check`.
4. Start the replacement with `npm start`. Delivery Kit `start` runs the same
   root checks and starts nothing while they report a problem, and takes the
   `delivery.notify` addresses as its complete recipient set.
5. Use `status` to compare resident and installed provenance, check the root
   runner locks and confirm `runner.notify`. Verify that `outbox_pending`
   returns to 0 and `outbox_parked` stays at 0. Preserve the desired delivery
   control and schedule, and verify the next normal deliveries.
6. After a Coordination Kit change, reconnect the `coordination-kit` MCP
   server (`/mcp`, then Reconnect) in every running Claude session, or restart
   the session with `npm stop -- ADDRESS` and `npm start -- ADDRESS`, then read
   its inbox. A running session keeps its wake channel on the code it started
   with. Coordination Kit refuses wakes to that channel (`channel-server-stale`)
   and lists the role under `staleChannels` in its `status`. `workspace-kit status`
   and `check` report each such role as
   `ROLE: wake channel runs a Coordination Kit that is no longer installed; reconnect /mcp or restart the session`,
   and `check` exits 1 until none remains.

### Diagnose a stalled remote-head check

If a delivery stays in checking before the attempt is captured, inspect the
existing Git and SSH children first. Reproduce the read with a short deadline,
using the same checkout, remote and SSH configuration as the resident.
The runner starts without `SSH_AUTH_SOCK`, so clear an inherited agent socket.

```bash
env -u SSH_AUTH_SOCK timeout 8s git -C "$APP_CHECKOUT" \
  ls-remote --exit-code origin refs/heads/main
```

A successful shell lookup with a different socket only verifies that shell's
authentication path. Exit 124 means the probe timed out. The read-only probe
leaves the existing attempt and delivery control in place. A Delivery Kit
remote-head timeout can release `departure.lock` after a fetch failure.
Verify that the configured authentication path responds before replacing an
affected resident, and use the idle boundary above.

## Role messaging

All roles, in Claude and Codex, use the coordination-kit CLI installed in the primary games-workspace checkout and pass that checkout's absolute root, including from a worker worktree. Invoke it as `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root> ...`, never through `npx`. The procedures below abbreviate that invocation as `ck`. Follow the [communication and recipient guards](../design/game-policies.md#communication).

Use `@andornaut/coordination-kit/build/registry` for registry SDK imports and
`@andornaut/delivery-kit/build/source-identity` for Delivery Kit source identity
helpers. Coordination Kit and Delivery Kit provide `dist/cli.js`. Use the
installed `workspace-kit` executable for session operations.

Every message is committed to the selected coordination store before any native wake. This workspace uses the file authority under `.coordination-kit/coordination/`. `msg send` is the payload path for role-to-role coordination. Native session messages and channel notifications direct recipients to `coordination-kit msg inbox`.

Routine durable messages require no separate sender-identity decision. Confirm the scope and authority for the requested action and preserve open prompts. Address one role as `APP/ROLE`. `APP` alone means every role of the app for holds, lists and status; `msg send --to` and `join` need `APP/ROLE` or `APP --default-role` (Tech for games). The registry governs native session operations and exact recipient wakes. `handoff complete` switches a role's harness. Identity comes from the session binding only; a plain shell writes as `coordination-kit/operator`; Codex child threads and Claude subagents act as their parent role.

Use the shared CLI and root prefix shown below with these arguments.

| Operation | Arguments                                                                                                 | Result                                                                                                                                                  |
| --------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Send      | `msg send --to ADDRESS [--key KEY] --body-file FILE [--link KIND=REF]...`                                 | Store the message, then attempt at most one guarded wake. Reuse `--key` for a retry; a repeat returns the first message. `--link` takes `work=ck-0017`. |
| Read      | `msg inbox [--all]`                                                                                       | Collect your open messages with bodies and record delivery. `--all` adds closed history.                                                                |
| Preview   | `msg peek`                                                                                                | List your open messages without recording delivery.                                                                                                     |
| Close     | `msg close ID [--work WORK_ID] [--superseded-by ID] [--evidence REF]...`                                  | Close your own message as `handled`, or `superseded` with `--superseded-by`, in one write.                                                              |
| Transfer  | `msg transfer ID --to work:APP:WORK_ID\|question:ID\|message:ID --evidence REF [--acceptance MESSAGE_ID]` | Close a collected original and record its live destination and owner in one write.                                                                      |
| Inspect   | `msg peek ID`                                                                                             | Read one message with its body and its delivery and wake diagnostics, recording nothing.                                                                |
| History   | `msg history [ADDRESS] [--since ISO_TIMESTAMP] [--limit N]`                                               | Read message event metadata in order. Bodies are never included.                                                                                        |
| Diagnose  | `role check [ADDRESS...]`                                                                                 | Check each role's binding, its conversation on its harness and the Codex control socket. Exit 1 unless all pass.                                        |

The recipient collects an original through `msg inbox` or with its own exact close. Exact collection leaves other unread originals and their wakes intact. A wake leaves message state unchanged. Use [the transfer contract](https://github.com/andornaut/coordination-kit/blob/v20.4.1/docs/reference/store.md#transferring-an-unresolved-message) for required target links and cross-role acceptance.

Pull your inbox once after startup or activation, on a Coordination Kit notice,
or on an explicit operator request. If a supported check shows unread originals,
pull once at the next safe boundary.

Send role messages from the role's registered conversation; the CLI records the
sender as `verified`. A plain shell sends as `coordination-kit/operator`, or as
`--from ADDRESS` for a registered role, recorded as `declared`. An unregistered
conversation is refused `caller-unbound`.

Inspect the exact original with `msg peek ID` when a send is ambiguous or a
wake is coalesced, guarded, or delayed. Report the original ID and message state
alongside the wake outcome, any blocker reference, and the next safe action. A
coalesced wake relies on an existing notice, so leave an unread original for the
recipient's next eligible pull. Reconcile the original before retrying, resend
with the same `--key`, and escalate repeated delays by original ID and owner.

Use `role check ADDRESS` to check the binding and managed endpoint without sending. Session startup, harness readiness and wakes use the managed socket unless an override is set. Invalid overrides report a blocker. Verify native question clearance in the presenting session.

Send a note to the coordinator, then read and close it in the recipient session.

```bash
COORDINATOR_ROOT=/absolute/path/to/games-workspace
CK="$COORDINATOR_ROOT/node_modules/@andornaut/coordination-kit/dist/cli.js"
node "$CK" --root "$COORDINATOR_ROOT" msg send --to games-workspace \
  --key ck-0017-review --body-file /absolute/path/to/message.md --link work=ck-0017
node "$CK" --root "$COORDINATOR_ROOT" msg peek ID
node "$CK" --root "$COORDINATOR_ROOT" msg inbox
node "$CK" --root "$COORDINATOR_ROOT" msg close ID --work ck-0017
```

## Monitoring

Review work on inbox notices, owner updates and explicit review requests.
Use Delivery Kit status and the exact CI or deployment receipt for
routine results. Treat delivery failures, unexpected skips, unresolved work
and decisions as action items. On versions that also send routine completion
notices, acknowledge each exact original against the existing receipt.
Historical review briefs remain readable as messages with `msg peek ID` and
`msg history`.

Lead with user decisions, fresh failures, overdue handoffs and the next action
for each owner. Group repeated visibility limits by cause. Keep the full
inventory available for reconciliation.

### Reconciliation evidence

- Inspect an exact message with `msg peek ID`. Each recipient collects its original bodies with `msg inbox` from its bound session. Follow the existing handling rules.
- Review gaps in closed work in batches. Start with existing work evidence, then check published source and delivery receipts for the work ID. Use an ordinary Outcome note for useful historical context. For new work, record the integrated revision and use the existing CI, release, or runner receipt for that revision. Report closed evidence gaps in delivery audits.
- Reconciliation records durable questions and each owner's latest answer reference without answer text. Keep these separate from local markers and exact native prompt visibility. Codex history and coarse state can leave the live prompt unknown. Verify the exact prompt with its owner or report the missing evidence and preserve its guard.
- Native queue reads are separate from the durable inbox. Check worker lineage under the actual parent. The slot's verified observations, previously verified observations and persisted archive-read progress describe different coverage. Report partial lineage, unavailable worker queues and refused acknowledgments under their owning parent, with a reason and next boundary.

### Review pass

1. Inventory open messages and ready handoffs for every registered game, kit and coordinator role. Include verified workers through supported queue reads and parent evidence. An idle session can still have a backlog.
2. Work from exact originals and owner dispositions. Prioritize user replies and dependency unblockers, then process independent work.
3. Use the existing owner pull or handoff for unread, unconfirmed or ambiguous cases. Send new confirmed unblockers with `msg send`. Existing wake deduplication and recipient guards apply. Reconcile ambiguity before any retry and preserve guarded originals.
4. Surface pending user decisions through their owning session's structured prompt. Preserve unanswered questions, source holds and independent work. Never answer or cancel another owner's question, interrupt or restart its turn, or treat silence as a decision. Route release failures and cross-role dependencies to the role that can resolve them.
5. Escalate open items and watchdog wake failure reports in one packet per owner. Include each exact ID, blocker and next action. Reuse that packet while those facts are unchanged. Ask owners to close finished or stalled jobs after preserving diagnostics. Retain protected live resources and unresolved ownership.
6. Close the input notice after handling it. Link existing dispositions on the original messages, work records or accepted successors. Record a new receipt only for a result the existing records cannot express.
7. Report current counts from Coordination Kit and name each unresolved item's owner and next boundary. Include unavailable scopes. Claim a fully drained backlog only when no open messages remain and visibility is complete.

Adding or changing a workspace trigger or schedule requires user approval. Preserve handoff and activation guards when communicating with held owners.

### Coordination storage

Keep coordination bookkeeping below 10 GB of allocated disk space. Count the local journal,
shared state, runner bookkeeping, handoffs, backups, restore verification and temporary copies
once each. Check usage at safe boundaries and before allocating scratch. At 8 GB, prioritize
verified cleanup. Defer discretionary allocations that would exceed the ceiling. Inbox handling
and delivery continue.

Keep `var/handoffs/` at or below 1 GB across all owners. Store app handoff receipts under
`var/handoffs/apps/<app-id>/` and link exact revisions, outcomes and durable decisions. Keep
design decisions in their owning records. Use a [verified reference](../design/game-policies.md#resource-cleanup)
when the consumer can use one. Run `npm run handoffs:check` from the coordinator checkout at safe
boundaries. It reports handoff usage by owner and the largest work evidence and transaction
folders. It counts `var/`, `.coordination-kit/`, `.delivery-kit/` and `.workspace-kit/` toward the 8 GB
cleanup threshold. The check returns a failure when
handoffs exceed 1 GB or the directories cannot be measured. Route the largest spent
directories to their owners at the same boundary, even when storage is below the
threshold. This check adds no delivery gate.

Apply [resource cleanup](../design/game-policies.md#resource-cleanup) at shipment and transaction
closure, even below the storage threshold. Keep full queue, status and history exports in transaction
scratch while reconciling a backlog. Close the reconciliation with counts, dispositions, and links to the
existing records for unresolved originals, decisions and unavailable scope. When it closes
and active references and consumers clear, delete its exports and rehearsal copies. Record cleanup
counts, verification and any retained exceptions in a compact receipt. Routine cleanup makes no
backup, restore or archive of closed metadata. Keep design decisions in the owning repositories.

At safe boundaries, reconcile retained payloads against live work, message and operation
records. A folder name or historical reference alone is insufficient. Verify any current use and its
owner. Remove closed derived payloads and unassociated files with no verified current use, including
copies under old handoff names. Preserve unique unshipped work, unresolved questions and active holds.

Use `store prune` to preview eligibility and peak allocated
space without creating files. Pass `--account-path` for each bookkeeping location outside the
Kit's managed roots, including any existing external backup and restore locations. Check that
the plan preserves live work, unresolved originals, decisions, holds, runner cursors and current
deduplication keys. Apply at a verified idle and drained boundary with
`store prune --apply --plan-sha256 SHA256` and the same paths. If interrupted, retry the
exact plan using the same paths. Check the selected journal and keep the compact result.

#### Transaction scratch

Check for a usable exact reference before creating a handoff payload. If the operation
requires local bytes, materialize them only for that operation and keep its receipt.

For source checks, record the repository, exact commit, pinned build inputs and check
outcome. Use a temporary checkout or archive only for the check that consumes it.
Retire that copy when the check finishes and the exact reference can serve subsequent
consumers. Keep the runner's verified deployment inputs while its attempt can still
retry. After successful delivery or verified abandonment, retain the compact outcome
and retire unused derived output under the existing owner boundary.

Use `var/transactions/<repository>/<work-id>/<attempt>/` in the coordinator checkout for
disposable handoff data. For a transaction without a work file, use its exact original message or
operation ID in the work ID position. Put copied sources, dependency installs, generated builds,
full logs, raw traces and captures under the attempt directory. When allocating the directory, link
it from the existing work, message or operation record with the exact ID, owner and removal boundary.
If a handoff needs the payload, identify its consumer and keep the same link. Record verified
purposes outside a transaction in the owning record with the path, owner and removal boundary.

The owner derives open or closed status from the existing work, message or operation record.
At handoff closure, record consumption and any continuing dependency on the work item.
Remove one-off dependency installs and package caches when the check and its current
consumers finish. The source pin, lockfile and compact check outcome carry forward to
shipment. An existing shared gate cache follows its own operational lifecycle.
Worker checks own their scratch and remove it after the result is routed and the last
consumer finishes. A work item can continue through integration and delivery after
its check scratch is removed. Keep the work ID, source revision and check or deploy
result in the existing record. A receipt that still points to disposable output
should point to that record once the consumer is finished.
Once the work is shipped or otherwise closed and the last consumer is done, remove the exact
attempt directory and any released legacy payloads in place. Close the link with a compact outcome
in the existing work, message or operation record. Every build input belongs in
the repository or an immutable published dependency pinned there. List any exception with
the exact owner, current consumer and removal boundary. Keep live handoffs at their current
paths until their consumers finish.

## Sessions and handoffs

Use lowercase conversation titles. Shared roles use dash-separated names such as
`games-workspace` and `delivery-kit`. Game roles use the full registry role key
with a forward slash, such as `ada-the-navigator/tech`.

Each role keeps its exact conversation IDs and runs in its app's primary checkout on the default branch, which `ck role list` reports as its `cwd`. The three roles of a game share the game's checkout. A role edits there only to integrate (fast-forward) and for bookkeeping; all other changes happen in [worker worktrees](#start-a-task-in-a-worktree). Every role's window belongs in `codex-games` or `claude-games`. Window names come from each app's `short` in `coordination-kit.json`, which defaults to the app ID: a game role's window is the short name plus the role (`ada-tech`, `archie-art`, `chibi-gameplay`), and a kit or the coordinator uses its app ID (`delivery-kit`, `games-workspace`). Windows are alphabetical. Moving windows preserves processes and does not activate a role.

The coordination-kit registry records each role's effective harness: the harness it first joined from, changed only by `handoff complete`. Handoffs select explicit games and any included kit roles or the games-workspace coordinator. Unselected roles retain their existing owners.

### Start and stop the workspace

Use the Node version in `.nvmrc`. From the games-workspace checkout,
`npm start` runs the pinned `workspace-kit start`. Rerun it after a reboot,
a crash or a partial start to resume the same conversations. It reads each
role's effective harness with `coordination-kit role list`.

```bash
npm start
npm start -- games-workspace art-kit
npm start -- --harness claude
```

[workspace-kit.json](../../workspace-kit.json) sets `delivery.managed` to
`true`: a full `npm start` starts the root Delivery Kit runner when it is
missing and `npm stop` stops it after it drains. Set it to `false` when another
service or operator starts the runner. `delivery.notify` sends every game's
delivery messages to `games-workspace` as well as the game's Tech.

- Workspace Kit starts each role on its registered harness. Live panes are preserved, only missing or exited sessions start, and blocked sessions are reported without changes. Before each launch it runs `coordination-kit role check ADDRESS`; a role that fails it is blocked. A role with no conversation is `unbound` and skipped.
- Positional addresses limit the roles: `APP` selects every role of a game and `APP/ROLE` one role. A start with addresses leaves the runner and the wake pause alone. `--harness claude|codex` only asserts the registry: start refuses when any selected role resolves to another harness. A harness change goes through the [game-handoff](../../skills/game-handoff/SKILL.md) skill.
- On each Claude session it launches, start confirms only the exact "Loading development channels" prompt (option 1 highlighted, `server:coordination-kit` listed, no draft text) within 60 seconds. A directory-trust prompt or any other prompt is reported for the user to answer.
- Workspace Kit runs the root Delivery Kit as `start --root ROOT` with one `--notify` per `delivery.notify` entry, the runner's complete recipient set besides each game's Tech, and no Delivery Kit or Coordination Kit environment variables. It keeps a verified running runner and reports it as `kept`, `started` or `blocked`.
- The runner always starts without `SSH_AUTH_SOCK`, so its pushes use each checkout's SSH configuration.
- `start` launches each role in its `cwd` and creates no worktree or branch. It reports a role whose directory is missing as blocked (`ROLE: working directory missing: PATH`).
- `start` and `stop` print one JSON report with `sessions`, `runner` and `wakes`. They exit 1 when an entry is blocked, 2 for a usage error and 3 for a refusal such as an unknown address.

Start preserves an incumbent runner and its gates. Registry, harness selection,
delivery control and role holds are managed by their respective commands.

Run `npm stop` before rebooting or to put the workspace idle. It pauses automatic
agent wakes, requests a drained stop from the managed runner and asks registered
frontends to exit gracefully. Messages keep queueing, and known pending prompts
stay open. `npm stop -- ADDRESS` exits only the selected sessions and leaves wakes
and the runner alone. If the runner or a frontend remains active, check it and retry.
A successful full `npm start` resumes automatic wakes on the existing bindings.

### Inspect and resume

Run from the primary games-workspace checkout or pass its path with `--root`. Pass addresses to narrow a command.

`workspace-kit.json` sets `claude.remoteControl` to `true` and no title
prefix, so each Claude Remote Control title is the role's window name, such as
`ada-tech`. The Claude app groups game roles under their game folder and the
kits and coordinator under `games-workspace`. A changed title applies on the
next authorized Claude resume.

```bash
./node_modules/.bin/workspace-kit check
./node_modules/.bin/workspace-kit status games-workspace art-kit
./node_modules/.bin/workspace-kit brief games-workspace
```

- `check` covers configuration only: `workspace-kit.json`, the kits installed at the root and their peer ranges, colliding session names, missing role working directories, the notify addresses and each live Claude session whose wake channel runs a Coordination Kit that is no longer installed. It also runs `coordination-kit check`, which reports a role without its brief as `brief-missing`, and `delivery-kit check`. It exits 1 when it lists problems.
- `status` covers runtime only: each session's pane and conversation, `coordination-kit role check`, stale wake channels, the wake pause, the runner and each game's last delivery outcome. Its `coordination` block gives each role's `pendingQuestions`, `activeHolds` and `unread` counts from the coordination store. It always exits 0.
- By default, `brief` writes the generated orientation artifact without delivery. The artifact holds the role's live facts followed by its brief from [docs/roles/](../roles/README.md). Include it once in a new role's initial HOLD request after its registry entry is verified, or in an existing handoff activation packet.
- `brief --send ADDRESS` completes previously unsent startup orientation after `coordination-kit role check` verifies the live session. It sends the brief with `msg send --key`, so a retry returns the stored original. `brief` without `--send` remains artifact-only. Do not use `--send` for initial HOLD or handoff activation packets.
- `start ADDRESS` preserves live panes and launches only missing or exited sessions. A fresh launch briefly waits for the exact launched identity and sends one orientation with `msg send --key`. On timeout it reports the `brief --send` follow-up. `--held` skips the role check, sends no orientation, leaves the runner alone and leaves wakes paused for held preparation. Include the artifact once in the HOLD or activation packet. Another harness also needs `--harness TARGET` with `--held`.
- `start --new` starts Claude sessions with `claude --session-id ID`, creating the conversation for its registered ID. Later launches resume it.
- `--handoff-marker TEXT` preserves the original marker separately from the bounded role marker.

Local inspection does not prove native project identity, pending-question state, quota or an effective Remote Control connection. `check`, `status` and `brief` never select ownership, activate work, stop frontends or change the runner.

### Prepare fresh handoff destinations

Every Claude ↔ Codex handoff starts one fresh root conversation for each selected role. The checkpoint and durable work records supply its context. The outgoing sessions remain held until the new sessions activate. After verified source exit, future transfers have no dependency on either harness's old conversation history.

<!-- CLEANUP (added 2026-12-17): drop the manual Codex launch in step 2 once Workspace Kit's `start --new` launches Codex targets that have no registered conversation. -->

1. For a prepared handoff, record the handoff ID, scope and each role's source ID in its handoff evidence. Inspect the selected roles with `./node_modules/.bin/workspace-kit status ADDRESS`. If an old destination occupies the canonical pane, verify its recorded identity and idle exit before clearing the pane. Preserve any live turn, pending prompt or draft and report that blocker.
2. Launch one fresh target conversation per role. For Claude, run `./node_modules/.bin/workspace-kit start ADDRESS --harness claude --held --new`; it reports the new conversation as unregistered. For Codex, launch Codex by hand in the role's tmux window and working directory with Remote Control, because Workspace Kit cannot yet launch an unregistered Codex target.
3. In each fresh destination conversation, run `ck join ADDRESS` while the handoff is open. It registers the conversation as the role's target-harness binding and starts no session; the role stays on its source harness until `handoff complete`. A destination already bound to another role is refused `caller-bound`. Record the registered ID. After `handoff complete`, exit each hand-started Codex destination at an idle boundary and relaunch it with `./node_modules/.bin/workspace-kit start ADDRESS`, which resumes the registered conversation with its wake channel.
4. Supply the exact role and handoff ID, current checkpoint location, and the instruction to stay held. The checkpoint links approved work, branches and proof, unresolved original messages, questions and holds. Obtain the fresh conversation's acceptance before switching the harness.

### Verify and complete a handoff

1. Verify native identities, source HOLDs, checkpoints, owned jobs and pending questions. Commit unfinished work to named branches and preserve all independent holds. Keep current checkpoints concise. Archive superseded state unchanged in sibling history before removing obsolete receipts.
2. Use the fresh destination IDs recorded for this handoff. A retry may reuse the matching live panes or resume these exact IDs. Verify effective Remote Control separately from launch flags and actual receipt. Leave directory-trust prompts to the user, including when No or exit is the default.
3. Obtain each target's exact marker/role/ID acceptance before completing the handoff. Reconcile matching existing acceptance on retries instead of repeating activation. Delivery acceptance alone is not handling.
4. The coordinator runs `ck handoff complete ID`, which makes the target harness effective for every role in the handoff, releases the handoff holds and wakes each role once. `handoff-target-unbound` means a role has no target conversation yet; run `join` in its destination first. Then the target runs `ck role check ADDRESS`. Preserve delivery controls and cadence.
5. If the coordinator moves, after activation address COMPLETE to the exact outgoing conversation, using its verified idle pane when needed. Include the handoff IDs, registry revision and a shared exit receipt path under the handoff checkpoint. The role address now routes to the incoming coordinator, and the outgoing conversation has lost permission to send as the role. The outgoing coordinator replies in the shared receipt. Preserve pending questions and drafts if a conversation is guarded.
6. Exit held source frontends through their supported idle exit. Record the source roles exited, any blocked exits and owned MCP cleanup. If the coordinator moves, its source writes that evidence before exiting last. The bound coordinator independently checks each selected source frontend for an actual exit before marking the handoff completed. Preserve runners, their gates and unrelated services.

If the target lacks quota, leave explicitly prepared targets idle and keep routing unchanged. If a source session has ended, any bound session or the operator marks its role ready with `ck handoff ready ADDRESS`, recorded as the caller; see the [recovery prepare](../../skills/game-handoff/SKILL.md#recovery-prepare-source-cannot-act). A handoff never starts tests, builds or releases merely to move ownership.

## Rename the coordinator

For a display-name change, update the conversation and project labels, tmux
window, skills and documentation. Keep the registry ID and checkout path
stable. A display-name change needs no outage.

To rename the coordinator, rename its app. Wake failure reports go to the
default role of the app at `.`, so they follow.

1. Finish or cancel any open handoff of the coordinator.
2. From the coordinator's session or a plain shell, run `ck rename OLD NEW`. It
   renames the app in `coordination-kit.json`, records
   `"renamed": {"OLD": "NEW"}`, renames the registry key with its bindings and
   moves `.coordination-kit/handoffs/OLD/`.
3. Commit `coordination-kit.json`.
4. Run `ck join` in the coordinator's session.

History recorded under the old name reads under the new one. Rename the
coordinator's brief in `docs/roles/` to the new ID, and update scripts and
other kits' configuration that name the old ID.

For a repository and checkout rename, prepare everything before opening one
maintenance window:

1. Confirm the destination names and paths. Inventory the registered roles,
   active workers, launch roots, Git remote, delivery recipients and any
   absolute references to the checkout. Record the current registry revision,
   journal head and runner controls.
   Use the current owner or operator's confirmation for custody. Carry forward
   old records and unresolved work while checking today's processes and writes.
2. Rehearse the checkout move on a disposable copy. Verify access to the same
   journal, original messages, work, holds, pending decisions and handoffs.
   Kit state in `.coordination-kit/`, `.delivery-kit/` and `.workspace-kit/`
   moves with the checkout. If the public address changes too, rehearse both
   operations together. Qualify the reversal before booking the outage.
3. At the window, quiesce the affected writers, preserve pending prompts and
   drafts, and drain and stop the root runner through its supported lifecycle.
   Verify that the old processes and locks are gone. Leave unrelated
   applications and shared infrastructure running.
   When an approved pause affects a shared Codex endpoint, use the ephemeral
   Remote Control operation on the pinned server instance. Verify disabled
   Remote Control and continuing local access for unrelated sessions. Restore
   Remote Control if the move cannot begin, and verify it is connected before
   closing the window.
4. Move the checkout with writers stopped through destination verification.
   If a check fails, restore the original checkout using the rehearsed
   procedure. After the move, keep writers fenced and recover at the new
   checkout.
5. Rename the GitHub repository if in scope and update the remote and absolute
   launch references. Start the same registered roles and the root runner
   using the verified paths. Check pending records, session identities, runner
   singleton locks, schedules and delivery controls. Verify the next delivery
   before removing temporary aliases and relocation material.

Keep unrelated kit releases and delivery repairs on their own schedules.

## Conventions

- Test suites and harnesses run in isolated containers, with only the project checkout and scratch writable. Preserve per-job CPU, memory and worker caps.
- Tooling runs through a CLI or an imported Node module. Shell is limited to thin build wrappers, and there is no Python.
- Follow the shared [worktree location policy](../design/game-policies.md#worktree-location)
  for worker checkouts on both harnesses.

### Start a task in a worktree

From the owning repository's primary checkout, create the worker branch, named
after the work ID, from the default branch and give the worker the explicit
checkout path.

```sh
git worktree add -b gc-0123 .worktrees/gc-0123 main
```

For an interactive worker, start Claude Code or Codex in that directory as a
local session. Claude Code's `--worktree` and Codex's desktop Worktree mode
create harness-managed checkouts under their own worktree roots.

Legacy checkouts can be relocated with `git worktree move` after the owner
releases the old path. A session path, pending handoff, process, mount or
unresolved hold can keep the checkout at its original location.

### Task branch cleanup

- Delete a merged local task branch after verifying its current tip is an ancestor of local `main`. Preserve `main`.
- For rebased or squashed work, use the recorded integration and verify that no unique changes would be lost before deleting the task branch.
- Before removing an attached task worktree, verify that it is clean, its essential evidence has a durable reference, its owner has released it, and no consumer still uses it. Record an owner and reason for any deferred cleanup.
- Check integration against published `main` before deleting a merged GitHub task branch. Preserve protected branches and any branch used by an open pull request.
- Follow the [resource cleanup policy](../design/game-policies.md#resource-cleanup) for abandoned worktrees and branches, evidence retention and recovery archives.

## This repository

| Path                                | Committed | Contents                                                                                          |
| ----------------------------------- | --------- | ------------------------------------------------------------------------------------------------- |
| `README.md`                         | yes       | Project overview and documentation links                                                          |
| `workspace-kit.json`                | yes       | Session namespace, Claude Remote Control and delivery runner management                           |
| `coordination-kit.json`             | yes       | Workspace configuration: games, kits, the workspace app, roles, short names and the brief root    |
| `docs/`                             | yes       | Workspace runbooks, shared policy, design, role briefs and work history                           |
| `scripts/`                          | yes       | Handoff storage check                                                                             |
| `skills/`                           | yes       | Coordinator-local skills for game creation, handoff, session recovery and status                  |
| `tests/container/`                  | yes       | Isolated source check wrappers                                                                    |
| `.github/`                          | yes       | Source check and AI attribution workflows, Dependabot configuration                               |
| `Makefile`                          | yes       | `make check` entry point                                                                          |
| `package.json`, `package-lock.json` | yes       | The pinned Coordination Kit, Delivery Kit and Workspace Kit releases                              |
| `node_modules/`                     | no        | The installed kits                                                                                |
| `.worktrees/`                       | no        | Worktrees for changes to this repository                                                          |
| `.coordination-kit/`                | no        | Native bindings, live checkpoints, wake and channel state, artifacts and the coordination journal |
| `.delivery-kit/`                    | no        | Root runner state and each game's bus (`apps/<app>/bus/`)                                         |
| `.workspace-kit/`                   | no        | Workspace Kit locks, generated briefs and Claude frontend launch configuration                    |
| `var/`                              | no        | Historical evidence, handoff receipts and transaction scratch                                     |
| `.claude/`                          | no        | Harness-local files, a link per project skill in `skills/` and Coordination Kit's managed skills  |
| `.codex/`                           | no        | Codex skill links to `.claude/skills/`                                                            |
| `.agents/`                          | no        | Codex discovery links to `skills/`                                                                |

See [where state lives](../design/architecture.md#where-state-lives) for runtime state and backup locations.

### Source checks

Run `make check` locally and in CI for ShellCheck and Markdown lint. The Node
container installs the pinned dependencies with lifecycle scripts disabled.
Husky runs lint-staged with Prettier on the host.

On the configured workspace, use `workspace-kit check` to validate the
configuration and kit installs, which also runs `coordination-kit check` and
`delivery-kit check`, and `workspace-kit status` to inspect sessions.
Use the installed binaries in `node_modules/.bin` from the primary checkout.
