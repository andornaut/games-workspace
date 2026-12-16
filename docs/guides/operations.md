# Operating the workspace

Use [Workspace setup](setup.md) to initialize the coordinator and register games. See [Architecture](../design/architecture.md) for ownership and state.

## Delivery

The [development and delivery policy](../design/game-policies.md#development-and-delivery) defines integration and release eligibility. The [work lifecycle](../design/game-policies.md#work-lifecycle) records progress, evidence and acceptance.

1. Art and Gameplay hand Tech an exact branch and commit. Tech reviews it and merges it into the game's local `main` once its tests pass. Kit owners integrate their approved work the same way. The integrating owner handles [task branch cleanup](#task-branch-cleanup) as part of landing.
2. Each game uses at most one resident delivery-kit runner. Hourly departures follow the America/Toronto schedule of Ada the Navigator at :00, Archie at :10 and Chibi at :20. The operational owner can submit a user-authorized ad hoc departure to the same runner. Each game's delivery control enables or pauses both kinds of departure.
3. A departure captures local `main`, runs the app's configured pre-push gate in an isolated container and pushes that exact commit by fast-forward. GitHub Actions builds the admitted commit and deploys its artifact to Cloudflare after the required checks pass. The runner tracks CI and deployment for that same commit. When the range changes only paths under `docs/` and the runner has no pending deployment, it skips the gate and deployment, pushes the exact commit and watches required CI.
4. Failures are fixed forward with a new change on `main`. Failed trees are never retried unchanged, and nothing is reverted.

The games-workspace sets `resources.memoryMiB` to `4096` in each game's `delivery-kit.json`. Local container launchers use the same 4 GiB ceiling. See [resource admission](../design/game-policies.md#resource-admission).

Set local tasks in the app's ordered `gate.steps` array. For hosted delivery,
use the lockfile install, type checking and a small boot smoke suite as the
starting point. Keep app-specific checks locally when hosted checks lack
equivalent coverage. The normal Make targets remain available for full local
verification. GitHub Actions owns full required lint and tests and builds the
artifact for the admitted commit.

### Delivery control

The configured active bus owner is responsible for the app's desired state. Use the configured app ID, `enabled` or `paused` and a non-empty reason. Delivery Kit accepts routine operations from the local workspace and uses the configured owner for attribution when no requester is supplied. Workspace Kit manages [authority transfers](#sessions-and-handoffs).

```bash
COORDINATOR_ROOT="$(pwd -P)"
DK="$COORDINATOR_ROOT/node_modules/@andornaut/delivery-kit/dist/cli.js"
node "$DK" --root "$COORDINATOR_ROOT" control --app ID --state STATE \
  --reason 'TEXT'
node "$DK" --root "$COORDINATOR_ROOT" status --app ID
```

The operational owner uses the existing runner request command for a user-authorized ad hoc release.

```bash
node "$DK" --root "$COORDINATOR_ROOT" request --app ID --id REQUEST_ID
```

The request captures current `main`. The runner refuses it if `main` changes before departure.

`var/apps/<app>/bus/delivery-control.json` persists desired state separately from the runner's observed state. Tech readiness and blockers remain separate from desired control. Status reports desired and observed control, runner identity, drain state and blockers.

Pausing blocks new scheduled and requested departures. Already admitted gates, CI watches and deployments finish, and scheduled reviews continue. Missing or invalid control fails closed until explicitly initialized or repaired.

### Update a runner

The launcher starts the Delivery Kit CLI installed in the game checkout. Tech
provides the checked game-local package pin and lockfile. The coordinator
checkout's pin supplies its operator CLI. `npm start` preserves existing
residents. Use this procedure for intentional runner replacement.

Before upgrading Coordination Kit across a major version, give every game
runner a Delivery Kit version that supports both Coordination Kit versions.
Read the running versions with `status --app ID` before switching the shared
Coordination Kit install. The operator CLI and resident can run different pins.

1. The [operational owner](../design/architecture.md#ownership-and-authority) verifies the game-local
   package against its checked pin and compares the installed and running
   versions with `status --app ID`. Validate the layout with `check-config`.
   If an installed unit runs the app, verify its executable and arguments.
2. For an app-only change, wait until that runner is idle and drained. Verify
   that it has exited and both locks are free before starting its replacement.
   For a shared adapter path change, stop every affected resident at that
   boundary before updating `delivery-adapter.json`. Then start the replacements
   one at a time. Each resident expects the path selected at its startup.
3. Use `status --app ID` to compare resident and installed provenance and check
   the singleton locks and supported coordinator CLI. Verify the start receipt
   matches the running PID. Preserve the desired delivery control, review route
   and schedule. After a shared change, verify the next normal departures and
   the first genuine scheduled review.

### Diagnose a stalled remote-head check

If a departure stays in checking before the attempt is captured, inspect the
existing Git and SSH children first. Reproduce the read with a short deadline,
using the same checkout, remote and SSH configuration as the resident.
With `deliverySshAgent: "checkout"`, clear an inherited agent socket.

```bash
env -u SSH_AUTH_SOCK timeout 8s git -C "$APP_CHECKOUT" \
  ls-remote --exit-code origin refs/heads/main
```

A successful shell lookup with a different socket only verifies that shell's
authentication path. Exit 124 means the probe timed out. The read-only probe
leaves the existing attempt and delivery control in place. A Delivery Kit
remote-head timeout can release the departure lock after a fetch failure.
Verify that the configured authentication path responds before replacing an
affected resident, and use the idle and drained boundary above.

## Role messaging

All roles, in Claude and Codex, use the coordination-kit CLI installed in the primary games-workspace checkout and pass that checkout's absolute root, including from a game or kit worktree. Invoke it as `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root> ...`, never through `npx`. Follow the [communication and recipient guards](../design/game-policies.md#communication).

Use `@andornaut/coordination-kit/build/registry` for registry SDK imports and
`@andornaut/delivery-kit/build/source-identity` for Delivery Kit source identity
helpers. Coordination Kit and Delivery Kit provide `dist/cli.js`. Use the
installed `workspace-kit` executable for session operations.

Every message is committed to the selected coordination store before any native wake. This workspace uses the file authority under `.coordination-kit/coordination/`. `msg send` is the only payload path for role-to-role coordination. Native session messages and channel notifications direct recipients to `coordination-kit msg inbox`. Earlier releases used the short alias in notifications.

Routine durable messages require no separate sender-identity decision. Confirm the scope and authority for the requested action and preserve any already open prompt. Coordination Kit 12.5 supports role-addressed message operations. With an older installed CLI, retain originals that its reconciliation guard refuses. The registry fence still governs native session operations and exact recipient wakes. `harness select` rotates the binding. Verified Codex children can perform [documented linked work operations](https://github.com/andornaut/coordination-kit/blob/v12.4.0/docs/reference/store.md#codex-workers) from their own conversations. `--worker NAME` is an unverified label.

Use the shared CLI and root prefix shown below with these arguments.

| Operation | Arguments                                                                                                  | Result                                                                                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Send      | `msg send [UUID] --to ROLE --body-file FILE [--intent queue\|unblock] [--link KIND=REF]...`                | Store the message, then attempt at most one guarded wake. Reuse the positional UUID if a verified retry is needed. `--link` takes values such as `work=ck-0017`. |
| Read      | `msg inbox [--include-body] [--all]`                                                                       | Collect your open inbox and record delivery. `--all` includes closed history.                                                                                    |
| Preview   | `msg inbox --peek`                                                                                         | Read metadata for your unread originals and wakes without recording delivery.                                                                                    |
| Close     | `msg done ID [--work WORK_ID] [--superseded-by ID] [--evidence REF]...`                                    | Close your own message as `handled`, or `superseded` with `--superseded-by`, in one write.                                                                       |
| Transfer  | `msg transfer ID --to work:REPO:WORK_ID\|question:ID\|message:ID --evidence REF [--acceptance MESSAGE_ID]` | Close a collected original and record its live destination and owner in one write.                                                                               |
| Retain    | `msg retain ID --reason TEXT --next-boundary TEXT [--owner ROLE]`                                          | Keep your own message open with an owner, reason and next boundary. Retain again or close later.                                                                 |
| Inspect   | `msg status ID [--include-body]`                                                                           | Read the exact message state and, with a qualified binding, the original body.                                                                                   |
| History   | `msg history [--role ROLE] [--since ISO_TIMESTAMP] [--limit N] [--include-body]`                           | Read message events in order. Original bodies use the same visibility rules as exact lookup.                                                                     |
| Diagnose  | `harness doctor --role ROLE`                                                                               | Inspect the selected role's harness capabilities, including the Claude channel command and loaded version.                                                       |

The recipient collects an original through `msg inbox` or with its own authenticated exact close or retention. Exact collection leaves other unread originals and their wakes intact. A wake leaves message state unchanged. Use [the transfer contract](https://github.com/andornaut/coordination-kit/blob/v11.0.0/docs/reference/store.md#transferring-an-unresolved-message) for required target links and cross-role acceptance.

Pull your inbox once after startup or activation, on a Coordination Kit notice,
on an explicit operator request, or during the scheduled review. If a supported
check shows unread originals, pull once at the next safe boundary.

Send role messages from the role's registered conversation so the CLI can
resolve its native identity. If the runtime omits that context, pass your own
verified binding with `--native-id ID` and check `senderVerification` in the
send receipt. A role address alone can label a message without verifying its
sender. An unregistered conversation can still queue an unbound request.

Inspect the exact original with `msg status ID` when a send is ambiguous or a
wake is coalesced, guarded, or delayed. Report the original ID and message state
alongside the wake outcome, any blocker reference, and the next safe action. A
coalesced wake relies on an existing notice, so leave an unread original for the
recipient's next eligible pull or the scheduled review. Reconcile the original
before retrying, reuse its ID for a verified retry, and escalate repeated delays
by original ID and owner.

Use `harness doctor --role ROLE` to check the route and managed endpoint without sending. Session startup, `codex ready`, diagnostics and wakes use the same managed socket when no override is set. Invalid overrides fail closed. A readiness probe does not establish native question clearance.

Set `COORDINATOR_ROLE` to the coordinator’s public role name from the session
plan. Send the note, then read and close it in the recipient session.

```bash
COORDINATOR_ROOT=/absolute/path/to/games-workspace
CK="$COORDINATOR_ROOT/node_modules/@andornaut/coordination-kit/dist/cli.js"
node "$CK" --root "$COORDINATOR_ROOT" msg send --to "${COORDINATOR_ROLE:?Set the coordinator public role name}" \
  --body-file /absolute/path/to/message.md --link work=ck-0017
node "$CK" --root "$COORDINATOR_ROOT" msg status ID
node "$CK" --root "$COORDINATOR_ROOT" msg inbox --include-body
node "$CK" --root "$COORDINATOR_ROOT" msg done ID --work ck-0017
```

## Monitoring

The Ada runner asks Coordination Kit to store the hourly :30 America/Toronto
review. Use Delivery Kit status and the exact CI or deployment receipt for
routine results. Treat delivery failures, unexpected skips, unresolved work
and decisions as action items. On versions that also send routine completion
notices, acknowledge each exact original against the existing receipt.
Inspect a stored brief with `review show --app ID --slot ISO_TIMESTAMP` using
the review host's app ID. Coordination Kit stores scheduled review records in
`.coordination-kit/reviews/`.

Lead with user decisions, fresh failures, overdue handoffs and the next action
for each owner. Group repeated visibility limits by cause. Keep the full
inventory available for reconciliation, including work outside the route.

### Review evidence

- Inspect exact message metadata with `msg status ID`. Each recipient collects its original bodies with `msg inbox --include-body` from its bound session. Follow the existing handling and retention rules.
- Review gaps in closed work in batches. Start with existing work evidence, then check published source and delivery receipts for the work ID. Use an ordinary Outcome note for useful historical context. For new work, record the integrated revision and use the existing CI, release, or runner receipt for that revision. Report closed evidence gaps in delivery audits.
- The review records durable questions and each owner's latest answer reference without answer text. Keep these separate from local markers and exact native prompt visibility. Codex history and coarse state can leave the live prompt unknown. Verify the exact prompt with its owner or report the missing evidence and preserve its guard.
- Native queue reads are separate from the durable inbox. Check worker lineage under the actual parent. The slot's verified observations, previously verified observations and persisted archive-read progress describe different coverage. Report partial lineage, unavailable worker queues and refused acknowledgments under their owning parent, with a reason and next boundary.
- Read [the review reference](https://github.com/andornaut/coordination-kit/blob/v14.1.0/docs/reference/review.md) for recorded fields and observation limits.

### Review pass

1. Inventory open messages and ready handoffs for every registered game, kit and coordinator role, including roles outside the route. Include verified workers through supported queue reads and parent evidence. An idle session can still have a backlog.
2. Work from exact originals and owner dispositions. Prioritize user replies and dependency unblockers, then process independent work. Verify each retained item’s reason, owner and next boundary.
3. Use the existing owner pull or handoff for unread, unconfirmed or ambiguous cases. Send new confirmed unblockers with `msg send --intent unblock`. Existing wake deduplication and recipient guards apply. Reconcile ambiguity before any retry and preserve guarded originals.
4. Surface pending user decisions through their owning session's structured prompt. Preserve unanswered questions, source holds and independent work. Never answer or cancel another owner's question, interrupt or restart its turn, or treat silence as a decision. Route release failures and cross-role dependencies to the role that can resolve them.
5. Escalate items unhandled or repeatedly deferred across two scheduled slots in one packet per owner. Include each exact ID, blocker and next action. The existing review routes overdue retained dependencies once per original, owner and required action. Reuse that packet while those facts are unchanged. Ask owners to close finished or stalled jobs after preserving diagnostics. Retain protected live resources and unresolved ownership.
6. Close the slot's review notice in the same pass. Link existing dispositions on the original messages, work records or accepted successors. Record a new receipt only for a result the existing records cannot express.
7. Report current counts from Coordination Kit and name each unresolved item's owner and next boundary. Include unavailable scopes. Claim a fully drained backlog only when no open messages remain and visibility is complete.

Use the existing hourly :30 reviews without adding timers or teams. Preserve handoff and activation guards when communicating with held owners.

### Coordination storage

Keep coordination bookkeeping below 10 GB of allocated disk space. Count the local journal,
shared state, runner bookkeeping, handoffs, backups, restore verification and temporary copies
once each. Check usage during existing reviews and before allocating scratch. At 8 GB, prioritize
verified cleanup. Defer discretionary allocations that would exceed the ceiling. Inbox handling
and delivery continue.

Keep `var/handoffs/` at or below 1 GB across all owners. Store app handoff receipts under
`var/handoffs/apps/<app-id>/` and link exact revisions, outcomes and durable decisions. Keep
design decisions in their owning records. Use a [verified reference](../design/game-policies.md#resource-cleanup)
when the consumer can use one. Run `npm run handoffs:check` from the coordinator checkout at existing
reviews. It reports handoff usage by owner, the largest work evidence and transaction
folders, and evidence by owner in the configured external state root. It counts
`var/`, `.coordination-kit/` and that external root toward the 8 GB cleanup threshold.
Include any additional storage locations once. The check returns a failure when
handoffs exceed 1 GB or the directories cannot be measured. Route the largest spent
directories to their owners during the same review, even when storage is below the
threshold. This check adds no delivery gate.

Apply [resource cleanup](../design/game-policies.md#resource-cleanup) at shipment and transaction
closure, even below the storage threshold. Keep full queue, status and history exports in transaction
scratch while reconciling a review. Close the review with counts, dispositions, and links to the
existing records for unresolved originals, decisions and unavailable scope. When the review closes
and active references and consumers clear, delete its exports and rehearsal copies. Record cleanup
counts, verification and any retained exceptions in a compact receipt. Routine cleanup makes no
backup, restore or archive of closed metadata. Keep design decisions in the owning repositories.

During the existing review, reconcile retained payloads against live work, message and operation
records. A folder name or historical reference alone is insufficient. Verify any current use and its
owner. Remove closed derived payloads and unassociated files with no verified current use, including
copies under old handoff names. Preserve unique unshipped work, unresolved questions and active holds.

Use `store history prune` to preview eligibility and peak allocated
space without creating files. Pass `--account-path` for each bookkeeping location outside the
Kit's managed roots, including any existing external backup and restore locations. Check that
the plan preserves live work, unresolved originals, decisions, holds, runner cursors and current
deduplication keys. Apply at a verified idle and drained boundary with the same paths,
`--plan-sha256` from the preview and the existing approval reference. If interrupted, retry the
exact plan using the same paths. Check the selected journal and keep the compact result.

#### Transaction scratch

Check for a usable exact reference before creating a handoff payload. If the operation
requires local bytes, materialize them only for that operation and keep its receipt.

For source checks, record the repository, exact commit, pinned build inputs and check
outcome. Use a temporary checkout or archive only for the check that consumes it.
Retire that copy when the check finishes and the exact reference can serve subsequent
consumers. Keep the runner's verified deployment inputs while its attempt can still
retry. After successful delivery or verified abandonment, retain the compact outcome
and retire unused derived output under the existing owner boundary. Track the runner
change for a single immutable retry payload in [gc-0052](../work/gc-0052.md).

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

Each role keeps its exact conversation IDs and one shared edit worktree. Native cwd stays at the game root, or the games-workspace checkout for shared roles. Every role's window belongs in `codex-games` or `claude-games`. A game role's window is the first word of the game's `coordination-kit.json` name plus the role (`ada-tech`, `archie-art`, `chibi-gameplay`). The coordinator uses `games-workspace`. Kit windows use their registered role names. Windows are alphabetical. Moving windows preserves processes and does not activate a role.

The coordination-kit registry resolves each role through its optional harness override, otherwise the registry default. Handoffs select explicit games and any included kit roles or the games-workspace coordinator. Unselected roles retain their existing owners.

### Start and stop the workspace

Use the Node version in `.nvmrc`. From the games-workspace checkout,
`npm start` uses the pinned Workspace Kit launcher. Rerun it after a reboot,
a crash or a partial start to resume the same conversations. It reads each
role's effective harness from the registry, including per-role overrides.

```bash
npm start
npm start -- --role games-workspace --role art-kit
npm start -- --harness claude
```

Set `deliveryStartup.<app>` in [workspace-kit.json](../../workspace-kit.json)
to `external` when another service or operator starts the runner. Startup then
resumes the role without inspecting or changing that runner. Use `coordinator`
to manage runner startup here. Startup manages only apps explicitly set to
`coordinator` that have a registered bus owner.

- The pinned Workspace Kit resumes each role on its registered harness. Live panes are preserved, only missing or dead slots start, and blocked slots are reported without changes.
- `--role ROLE` (repeatable) limits the roles, and limits runners to games whose bus owner is selected. `--harness claude|codex` only asserts the registry: start refuses when any selected role resolves to another harness. A harness change goes through the [game-handoff](../../skills/game-handoff/SKILL.md) skill.
- On each Claude slot it launches, start confirms only the exact "Loading development channels" prompt (option 1 highlighted, `server:delivery-kit-monitor` listed, no draft text) within 60 seconds. A directory-trust prompt or any other prompt is reported for the user to answer.
- Delivery Kit uses each app's configured active `operations.<app>.busOwner` for runner attribution. Workspace Kit starts missing runners with both native session variables unset. Each start verifies the Delivery Kit receipt, running PID, both singleton locks and supported coordinator CLI.
- Workspace metadata sets `deliverySshAgent: "checkout"` to use the checkout's SSH configuration with `SSH_AUTH_SOCK` unset. `"desktop"` uses `/run/user/<uid>/gcr/ssh`. `"inherit"` keeps the caller's socket and is the default.
- The output has one line per role (harness, slot state, action) and per runner (PID, action). It exits nonzero when any role or runner is blocked.

Start preserves incumbent runners and their gates. Registry, harness selection,
delivery control and role holds are managed by their respective commands.

Run `npm stop` before rebooting or to put the workspace idle. It pauses automatic
agent wakes, requests a drained stop from managed runners and asks registered
frontends to exit gracefully. Messages keep queueing, and known pending prompts
stay open. If a lane or frontend remains active, check it and retry.
A successful full `npm start` resumes automatic wakes on the existing bindings.

### Inspect and resume

Run from the primary games-workspace checkout or pass its path with `--root`. Select each role explicitly.

`workspace-kit.json` sets `sessions.claudeRemoteControlTitlePrefix` to
`games-workspace`. A launcher that supports the setting passes an explicit
title such as `games-workspace: ada-tech` on the next authorized Claude resume.
The local session name still uses the role window name in `claude-games`.

```bash
./node_modules/.bin/workspace-kit plan --role games-workspace --role art-kit
./node_modules/.bin/workspace-kit brief --role games-workspace
```

- `plan` reports sorted exact-ID slots, catalog and tool checks and local blockers. `check` also exits nonzero for blockers. Optional role tools are reported separately from launch requirements.
- By default, `brief` writes the generated orientation artifact without delivery. Include it once in a new role's initial HOLD request after its registry entry is verified, or in an existing handoff activation packet.
- `brief --dispatch --role ROLE` completes previously unsent startup orientation after exact native identity verification for the live effective owner. It sends the brief with `msg send` under the caller's registry binding, which stores it and wakes the recipient. `--held` remains artifact-only. Do not use it for initial HOLD or handoff activation packets.
- `resume` preserves live panes and resumes only eligible missing/dead slots. A fresh resume briefly waits for the exact launched identity and sends one orientation with `msg send`. On timeout it reports the guarded `brief --dispatch` follow-up. An ambiguous send reports the original ID to inspect before retrying. `--held` suppresses standalone orientation for held preparation, including newly registered roles. Include the artifact once in the HOLD or activation packet. Another harness also needs `--harness TARGET`, asserting caller-verified source HOLD.
- `resume --new` starts Claude slots with `claude --session-id ID`, creating the conversation for a newly registered ID. Later launches resume it. It refuses Codex slots.
- Repeat `--runner-pid PID` to inspect resident socket configuration. `--handoff-marker TEXT` preserves the original marker separately from the bounded role marker.

Local inspection does not prove native project identity, pending-question state, quota or an effective Remote Control connection. The helper never selects ownership, activates work, stops frontends or changes a runner/daemon.

### Prepare fresh handoff destinations

Every Claude ↔ Codex handoff starts one fresh root conversation for each selected role. The checkpoint and durable work records supply its context. The outgoing sessions remain held until the new sessions activate. After verified source exit, future transfers have no dependency on either harness's old conversation history.

1. For a prepared handoff, record the handoff ID, scope, current registry revision, and each role's source ID and previous destination ID in its handoff evidence. Record every fresh ID before launch or registry mutation. For Codex, create an empty persistent root thread in the existing native project and role root using the [native creation transaction](../../skills/game-create/contracts.md#native-identity-transaction). For Claude, reserve a fresh UUID and use the [new-session launch path](../../skills/game-create/contracts.md#claude-path).
2. Use the installed `updateRegistry` API to replace only the selected roles' inactive `conversations[TARGET]` IDs in one revision-checked update. Verify that each destination differs from its source and previous destination, is unique across the registry, and leaves the effective source binding, worktree and hold unchanged. On a revision conflict, re-read and reconcile the exact scope and source bindings before proceeding.
3. Plan the selected roles with `./node_modules/.bin/workspace-kit plan --role ROLE --harness TARGET --held`. If an old destination occupies the canonical pane, verify its recorded identity and idle exit before clearing the slot. Preserve any live turn, pending prompt or draft and report that blocker. Launch the fresh IDs with `./node_modules/.bin/workspace-kit resume --role ROLE --harness TARGET --held --handoff-marker ID`. Add `--new` for the first Claude launch only. After ambiguity, verify the native launch before retrying and resume only the fresh ID recorded for this handoff.
4. Supply the exact role and handoff ID, current checkpoint location, and the instruction to stay held. The checkpoint links approved work, branches and proof, unresolved original messages, questions and holds. Obtain the fresh conversation's acceptance before switching the harness.

### Verify and complete a handoff

1. Verify native identities, source HOLDs, checkpoints, owned jobs and pending questions. Commit unfinished work to named branches and preserve all independent holds. Keep current checkpoints concise. Archive superseded state unchanged in sibling history before removing obsolete receipts.
2. Use the fresh destination IDs recorded for this handoff. A retry may reuse the matching live panes or resume these exact IDs. Verify effective Remote Control separately from launch flags and actual receipt. Leave directory-trust prompts to the user, including when No or exit is the default.
3. Obtain each target's exact marker/role/ID acceptance before selecting its harness. Reconcile matching existing acceptance on retries instead of repeating activation. Delivery acceptance alone is not handling.
4. The currently bound coordinator applies scoped `coordination-kit harness select` with a fresh expected registry revision, then the target validates configuration and scoped readiness. If the coordinator moves, its source applies selection and its target registers after selection. Verify that the route host's resident uses the effective target adapter and socket. Preserve delivery controls, route and cadence.
5. If the coordinator moves, after activation address COMPLETE to the exact outgoing conversation, using its verified idle pane when needed. Include the handoff IDs, registry revision and a shared exit receipt path under the handoff checkpoint. The role address now routes to the incoming coordinator, and the outgoing conversation has lost permission to send as the role. The outgoing coordinator replies in the shared receipt. Preserve pending questions and drafts if a conversation is guarded.
6. Exit held source frontends through their supported idle exit. Record the source roles exited, any blocked exits and owned MCP cleanup. If the coordinator moves, its source writes that evidence before exiting last. The bound coordinator independently checks each selected source frontend for an actual exit before marking the handoff completed. Keep scheduled review coverage pending until actual receipt at the next genuine review. Preserve runners, their gate containers and unrelated services.

If the target lacks quota, leave explicitly prepared targets idle and keep routing unchanged. If the source cannot act, the target coordinator may run the [recovery prepare](../../skills/game-handoff/SKILL.md#recovery-prepare-source-cannot-act) with the user's approval. A handoff never starts tests, builds or releases merely to move ownership.

## Rename the coordinator

For a display-name change, update the conversation and project labels, tmux
window, skills and documentation. Keep the registry ID and checkout path
stable. A display-name change needs no outage.

For a public role rename, first qualify the released Coordination Kit, App
Coordinator and Delivery Kit together. Check that the launcher still finds the
same conversation and that delivery reports and reviews resolve their existing
stored role keys. At the maintenance boundary, publish the address through
Coordination Kit with the current registry revision.

```bash
node "$CK" --root "$COORDINATOR_ROOT" role rename "$CURRENT_ROLE" "$NEW_ROLE" \
  --apply --expect-revision "$REGISTRY_REVISION"
```

Check the new address in the launcher, inbox and pending decisions. Confirm
that public commands reject the old address. Keep the stored work and report
references and verify the next scheduled review and delivery events.

For a repository and checkout rename, prepare everything before opening one
maintenance window:

1. Confirm the destination names and paths. Inventory the registered roles,
   active workers, runner owners, launch roots, Git remote, review and delivery
   routes, and any absolute references to the checkout. Record the current
   registry revision, journal head, runner controls and ingest cursors.
   Use the current owner or operator's confirmation for custody. Carry forward
   old records and unresolved work while checking today's processes and writes.
2. Rehearse the checkout move on a disposable copy using the exact supported
   Coordination Kit rebind procedure. Verify access to the same journal,
   original messages, work, holds, pending decisions and handoffs. Keep
   external state in place. If the public address changes too, rehearse both
   operations together. Qualify the reversal before booking the outage.
3. At the window, quiesce the affected writers, preserve pending prompts and
   drafts, and drain the affected runners through their supported lifecycle.
   Verify that the old processes and locks are gone. Leave unrelated
   applications and shared infrastructure running.
   When an approved pause affects a shared Codex endpoint, use the ephemeral
   Remote Control operation on the pinned server instance. Verify disabled
   Remote Control and continuing local access for unrelated sessions. Restore
   Remote Control if the move cannot begin, and verify it is connected before
   closing the window.
4. Move and rebind the checkout with writers stopped through destination
   verification. If a check fails before the new binding is published, restore
   the original checkout and cancel the prepared move using the rehearsed
   procedure. After publication, keep writers fenced and recover at the new
   checkout.
5. Rename the GitHub repository if in scope and update the remote and absolute
   launch references. Start the same registered roles and runner lanes using
   the verified paths. Check pending records, session identities, runner
   singleton locks, schedules and delivery controls. Verify the next genuine
   review and departure before removing temporary aliases and relocation
   material.

Keep unrelated kit releases and delivery repairs on their own schedules.

## Conventions

- Test suites and harnesses run in isolated containers, with only the project checkout and scratch writable. Preserve per-job CPU, memory and worker caps.
- Tooling runs through a CLI or an imported Node module. Shell is limited to thin build wrappers, and there is no Python.
- Follow the shared [worktree location policy](../design/game-policies.md#worktree-location)
  for role and task checkouts on both harnesses.

### Start a task in a worktree

From the owning repository's main checkout, create the worker branch from the
approved base and give the worker the explicit checkout path.

```sh
git worktree add -b worker/task-name .worktrees/task-name main
```

For an interactive worker, start Claude Code or Codex in that directory as a
local session. Claude Code's `--worktree` and Codex's desktop Worktree mode
create harness-managed checkouts under their own worktree roots.

Legacy checkouts can be relocated with `git worktree move` after the owner
releases the old path. A session path, pending handoff, process, mount or
unresolved hold can keep the checkout at its original location.

### Task branch cleanup

- Delete a merged local task branch after verifying its current tip is an ancestor of local `main`. Preserve `main` and permanent role branches.
- For rebased or squashed work, use the recorded integration and verify that no unique changes would be lost before deleting the task branch.
- Before removing an attached task worktree, verify that it is clean, its essential evidence has a durable reference, its owner has released it, and no consumer still uses it. Record an owner and reason for any deferred cleanup.
- Check integration against published `main` before deleting a merged GitHub task branch. Preserve protected branches and any branch used by an open pull request.
- Follow the [resource cleanup policy](../design/game-policies.md#resource-cleanup) for abandoned worktrees and branches, evidence retention and recovery archives.

## This repository

| Path                                | Committed | Contents                                                                                                  |
| ----------------------------------- | --------- | --------------------------------------------------------------------------------------------------------- |
| `README.md`                         | yes       | Project overview and documentation links                                                                  |
| `workspace-kit.json`              | yes       | Session namespace, window names and per-app runner startup responsibility                   |
| `coordination-kit.json`             | yes       | Workspace configuration for games, kits, shared role names and the review schedule                        |
| `roles.json`                        | yes       | Role catalog and startup brief inputs                                                                    |
| `docs/`                             | yes       | Workspace runbooks, shared policy, design and work history                                                |
| `scripts/`                          | yes       | Handoff storage check                                                                                    |
| `skills/`                           | yes       | Coordinator-local skills for game creation, handoff, session recovery and status                          |
| `tests/container/`                  | yes       | Isolated source check wrappers                                                                           |
| `Makefile`                          | yes       | `make check` and `make lint` entry points                                                                 |
| `package.json`, `package-lock.json` | yes       | The pinned delivery-kit and coordination-kit releases                                                     |
| `node_modules/`                     | no        | The installed delivery-kit and coordination-kit                                                           |
| `.worktrees/`                       | no        | Worktrees for changes to this repository                                                                  |
| `.coordination-kit/`                | no        | Native bindings, review route, live checkpoints, channel config and coordination journal.                 |
| `var/`                              | no        | Historical evidence and each game's runner state (`apps/<app>/bus/`).                                   |
| `.claude/`                          | no        | Harness-local files and the `skills` link to `skills/`                                                    |
| `.agents/`                          | no        | Harness-local files and the `skills` link to `skills/`                                                    |

See [where state lives](../design/architecture.md#where-state-lives) for runtime state and backup locations.

### Source checks

Run `make check` locally and in CI for ShellCheck and Markdown lint. The Node
container installs the pinned dependencies with lifecycle scripts disabled.
Husky runs lint-staged with Prettier on the host.

On the configured workspace, use `workspace-kit check` to inspect registered
session slots and `delivery-kit check-config` to validate the delivery layout.
Use the installed binaries in `node_modules/.bin` from the primary checkout.
