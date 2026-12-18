# Creation contracts

Read the installed Coordination Kit registry and Delivery Kit configuration definitions before mutation. Verify configuration and registry schema versions against the installed release. Package major and JSON schema numbers differ. A role's effective harness is the harness it first joined from, changed only by a completed handoff. `ck` is `node <root>/node_modules/@andornaut/coordination-kit/dist/cli.js --root <root>`. Never invent fields, switch unselected owners or infer activation from registration. Shared-role transfers require explicit authority; game-handoff owns that procedure.

## Coordination store

Game registration uses the coordinator's shared file journal. Use the
[workspace setup runbook](../../docs/guides/setup.md#initialize-the-coordination-store) for a
fresh coordinator or to recover an existing store. After verifying scope and activation, each
owner runs `ck join` in its bound conversation and records approved work using the
installed store commands. Preserve questions, holds and unresolved worker lineage under their
owning role.

## Native identity transaction

Use game-sessions runtime/native preflight. The numbered transaction is the Codex app-server path; Claude follows [the Claude path](#claude-path). Missing capability blocks creation rather than authorizing another daemon.

1. Persist a creation journal under the games-workspace’s ignored `.coordination-kit/` with slug, normalized game root, display name, authorization, a stable project idempotency key, role worktrees and per-step states. Preserve and reconcile any existing creation journal before taking up an interrupted creation. Write temp file, fsync, rename and fsync its directory for each transition.
2. Reconcile journaled project IDs through `project/read` and paginated `project/list`. `project/create` accepts `idempotencyKey`, `name` and `roots: [{path: absoluteGameRoot}]`; reuse the same key after an ambiguous response. Persist `response.project.id` before the next mutation. Reject conflicting roots or multiple candidates.
3. For each role, persist creation intent and a native listing baseline. `thread/start` must specify `projectId`, `cwd: absoluteRoleWorktree` and `ephemeral: false`, creating a root conversation rather than a spawned worker. Persist `response.thread.id` immediately, before `thread/name/set` or another start. Set the title to the full role key, such as `ada-the-navigator/tech`. Read back project association, cwd and parentage through supported metadata APIs. Store role-to-ID mapping in the journal.
4. Thread creation has no assumed idempotency key. If its response is lost, mark it ambiguous; reconcile paginated `thread/list` (explicit project/cwd) and `thread/read` against the baseline and recorded intent. Verify visibility of empty persistent threads through supported metadata before treating a listing as complete. Adopt only an unambiguously identified root thread. Incomplete visibility or multiple candidates require parent/user reconciliation. Never blindly retry or silently archive a possible duplicate.
5. Each returned thread registers itself with `ck join APP/ROLE` through the transaction below before game-sessions frontend recovery. Keep native creation, registration and infrastructure activation distinct.

### Claude path

1. Persist the creation journal as in step 1.
2. Create each role's Claude conversation in its role worktree (`<game>/.worktrees/<role>`), in its `<short>-<role>` window of `claude-games`. Its first action is `ck join APP/ROLE` ([coordinated registration](#coordinated-registration)). Verify the native session ID and cwd before recording the step done.
3. After an ambiguous launch, reconcile the conversation natively before creating another. Never bind two conversations to one role.

## Coordinated registration

Use installed validators and writers. Treat the registry as the role identity source, preserve unknown fields and keep the verified native project identity in the creation journal.

- Add the app entry in `coordination-kit.json` (role names `art`, `gameplay` and `tech`, `"defaultRole": "tech"`) with a `short` name for its windows, using the [setup runbook](../../docs/guides/setup.md#add-a-game). Preserve other apps, roles and schedules.
- `.coordination-kit/registry.json`: schema 1, written only by Coordination Kit. Each new role's conversation runs `ck join APP/ROLE`, which records the `<slug>/<role>` entry with its conversation and sets its harness. Preserve `harness`, `host`, existing conversations, holds and transfers. Never fabricate transfer or activation evidence.

Commit the configuration change before the roles join. A changed registry revision during `join` is `registry-conflict`; run it again. Use a journal identifying any partially completed multi-file transaction. On interruption, reconcile exact recorded writes before proceeding; never overwrite concurrent changes or roll back unrelated state.

The root runner loads each game's `delivery-kit.json` at startup, so a new game delivers only after an idle, drained runner replacement under the [package-set procedure](../../docs/guides/operations.md#change-the-package-set). Preserve existing schedules, state and artifacts. No extra runner, timer, daemon, manual wake or delivery. A fresh CLI probe is not resident proof; actual scheduled receipt establishes coverage.

Follow the [current setup runbook](../../docs/guides/setup.md#add-a-game) for the game's schema-1 `delivery-kit.json`, including `app`, actual `ci.requiredNames`, the approved `cron` minute, disabled deploy mode and a `gate` list of the game's Make targets. Delivery Kit runs no gate container: the targets run the game's own check container with at most four CPUs and 4 GiB, and the default `loadLimit` applies. Preserve current cadences and paused control. Runner startup and delivery enablement require separate checked Tech READY and explicit activation.

After checked Tech activation and before runner startup, the game's Tech initializes `paused` control using the [delivery control command](../../docs/guides/operations.md#delivery-control). Verify status before runner approval. The command owns `control.lock` and durable control state; never handcraft observations.
