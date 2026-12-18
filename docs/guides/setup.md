# Workspace setup

Use this runbook for a new coordinator checkout or an approved game addition. Restore the
registry, authority and backups when recovering an existing workspace. Use
[game-sessions](../../skills/game-sessions/SKILL.md) for existing native identities.

## Choose the configuration by job

| Job                                                               | Owner            | Where to configure it                                                                                                                 |
| ----------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Register apps and roles, coordinate work, or set candidate review | Coordination Kit | `coordination-kit.json`                                                                                                               |
| Launch, stop, or resume agent sessions                            | Workspace Kit    | `workspace-kit.json` for session settings and runner management. Role identities, window names and briefs come from Coordination Kit. |
| Build, check, or deploy an app                                    | Delivery Kit     | `delivery-kit.json` in the app checkout. Delivery Kit is installed only at the workspace root.                                        |
| Declare or rebuild art assets                                     | Art Kit          | The app's asset declarations and build entry points.                                                                                  |
| Configure game runtime features                                   | Game Kit         | The consuming game's TypeScript and build config.                                                                                     |

Use the role address (`APP/ROLE`, or the app ID of a single-role app) when
targeting an agent and the app ID when targeting delivery. In a shared workspace, pass the coordinator checkout
explicitly when invoking commands from another repository.

## Initialize a new coordinator

Use the primary games-workspace checkout. Its committed [coordination-kit.json](../../coordination-kit.json)
describes the existing workspace. For a fresh workspace, use app and kit paths relative
to the coordinator checkout. Start with the coordinator, then register apps and kits
as they are added. Every app, kit and the workspace itself is an entry of `apps`;
the workspace is the single-role app at `"."`, whose role receives wake failure
reports. `"briefRoot": "docs/roles"` names the folder that holds the briefs,
[docs/roles/](../roles/README.md): `<role>.md` for each declared role and an
optional `<app id>.md` for an app. Each kit
keeps its state in its own ignored folder at the root: `.coordination-kit/`,
`.delivery-kit/` and `.workspace-kit/`. Schedules use the system time zone. See
[workspace startup](operations.md#start-and-stop-the-workspace) for window names,
runner management and startup.

```json
{
  "schema": 2,
  "briefRoot": "docs/roles",
  "apps": {
    "games-workspace": { "path": "." }
  }
}
```

Store project file references, including attachment paths, relative to their owning
checkout. Resolve them against that checkout when an interface requires an absolute path.

Use the Node version in `.nvmrc` to install the pinned packages from the coordinator checkout.
Use the repository's pinned check image for source checks. Session operations need
Git, `flock`, tmux and the authorized native harness. Scheduled delivery also needs the
container runtime that each game's gate targets use and existing GitHub authentication.

```bash
COORDINATOR_ROOT="$(pwd -P)"
npm ci --ignore-scripts
CK="$COORDINATOR_ROOT/node_modules/@andornaut/coordination-kit/dist/cli.js"
DK="$COORDINATOR_ROOT/node_modules/@andornaut/delivery-kit/dist/cli.js"
node "$CK" --version --json
node "$DK" --version
```

Link each tracked project skill from `.claude/skills`. Use relative links from
`.codex/skills` to those Claude paths. The Codex workspace discovery links in
`.agents/skills` also resolve to the same skill files.

```bash
mkdir -p .claude/skills .codex/skills .agents/skills
for skill_path in skills/*/SKILL.md; do
  skill_dir="$(dirname "$skill_path")"
  skill_name="$(basename "$skill_dir")"
  ln -sT "../../$skill_dir" ".claude/skills/$skill_name"
  ln -sT "../../.claude/skills/$skill_name" ".codex/skills/$skill_name"
  ln -sT "../../$skill_dir" ".agents/skills/$skill_name"
done
```

Through the approved harness, create or select the coordinator project and required root
conversations. Verify the returned project and conversation IDs, working directories and
parentage. Reconcile ambiguous creation before retrying. The session helper resumes existing
IDs. Verify the managed Codex control socket or effective Claude Remote Control separately.

From the coordinator conversation, run `join games-workspace`. The first bind creates
`.coordination-kit/registry.json` at revision 1 and binds the session; the session's harness
becomes the role's harness. New roles register the same way with `join APP/ROLE` from their
own conversations.

```bash
node "$CK" --root "$COORDINATOR_ROOT" join games-workspace
```

From the coordinator checkout, inspect the registered coordinator. If an authorized
frontend needs starting, use the scoped [session procedure](operations.md#inspect-and-resume).
For Claude, Workspace Kit writes the per-conversation MCP configuration to ignored
`.workspace-kit/`. Current bindings, creation records and channel configuration are local
runtime state.

```bash
./node_modules/.bin/workspace-kit check
./node_modules/.bin/workspace-kit status games-workspace
node "$CK" --root "$COORDINATOR_ROOT" role check games-workspace
node "$DK" --root "$COORDINATOR_ROOT" check
```

### Initialize the coordination store

Coordination Kit initializes the file journal on the first successful write, which the first
`join` performs. After a restart, the coordinator resumes its binding from its conversation with
`join` and no address.

```bash
node "$CK" --root "$COORDINATOR_ROOT" join
```

Verify the returned binding and startup record. Coordination Kit keeps every record in the
primary checkout's ignored `.coordination-kit/`, including the journal, its authority receipt,
wake and channel files and artifacts. There is no external state root: a
`.coordination-kit/work-protocol.json` pointer is refused with `external-state-root`. Preserve the
existing journal, receipt and independent backups when recovering a workspace.

See the [store layout](https://github.com/andornaut/coordination-kit/blob/v20.3.3/docs/reference/store.md#location)
for the state directory.

## Add a game

Use [game-create](../../skills/game-create/SKILL.md) for authorized creation and its
[registration contract](../../skills/game-create/contracts.md#coordinated-registration) for the
coordinated writes. If a checked repository already exists, start with its verified
location, pins, roles and approvals.

1. Create or prepare the game repository on `main`. Commit its source, checks and kit pins,
   a lockfile and schema-1 `delivery-kit.json` with `app` set to the game ID. Games do not
   pin the Delivery Kit runner. See the
   [Delivery Kit configuration reference](https://github.com/andornaut/delivery-kit/blob/v18.1.0/docs/reference/configuration.md)
   for the shape. The display name comes from the coordinator's app entry.
   Delivery messages go to the game's default role and the `delivery.notify` addresses in
   `workspace-kit.json`. Omit `ci`: delivery waits for every push workflow on the commit. Set `cron` to
   an approved unused minute, such as `"30 * * * *"`, keep `deploy.mode: "none"` until
   separately approved and leave other schedules intact. Omit `loadLimit` for the default 30.
   Set `gate` to a list of the game's Make targets, which run its own check container; start
   hosted delivery with type checking and a small boot smoke suite, such as
   `["make typecheck", "make smoke"]`. Keep any check that hosted CI does not cover. Give the
   checkout exactly one GitHub remote with a remote HEAD (`git remote set-head origin --auto`).
   See [delivery](operations.md#delivery) for the pre-push boundary.
2. Create distinct role branches and ignored `.worktrees/art`, `.worktrees/gameplay` and
   `.worktrees/tech`, the worktrees Coordination Kit derives for the roles. Workspace Kit
   `start` creates any that are missing. Verify the native project and each persistent root
   conversation before registering. Each native conversation starts in its role's worktree.
3. Add the game ID, display name, relative path, the role names `art`, `gameplay` and `tech`
   and `"defaultRole": "tech"` to the coordinator's tracked `coordination-kit.json`, with a
   `short` name that gives its windows their names (`<short>-<role>`). Art, Gameplay and Tech
   already have shared briefs in [docs/roles/](../roles/README.md). Each role's conversation then registers itself with
   `join APP/ROLE`; a new role's harness is the harness it first joins from.
4. Install the game's locked dependencies in its primary checkout. Validate the full layout
   from the coordinator checkout, check the selected roles and generate each role's held brief.
   Its reported artifact belongs in the corresponding initial HOLD request. Verify actual
   replies and effective harness capability. Initialize desired delivery control as paused
   from the active registered Tech session before requesting runner startup.

For example, add this object as `apps.example-app` in the coordinator's `coordination-kit.json`.
The sibling checkout uses the same game ID in registration and Delivery Kit commands.

```json
{
  "name": "Example Game",
  "short": "example",
  "path": "../example-app",
  "roles": ["art", "gameplay", "tech"],
  "defaultRole": "tech"
}
```

Delivery Kit accepts routine commands from the trusted local workspace.

```bash
APP_ID=example-app
node "$DK" --root "$COORDINATOR_ROOT" check "$APP_ID"
./node_modules/.bin/workspace-kit check "$APP_ID"
./node_modules/.bin/workspace-kit brief "$APP_ID"
node "$DK" --root "$COORDINATOR_ROOT" status "$APP_ID"
```

After the approved Tech activation and before runner startup, have the
registered Tech owner initialize `paused` delivery using the
[delivery control command](operations.md#delivery-control).

If a registered frontend needs to start for held preparation, use
`./node_modules/.bin/workspace-kit start ADDRESS --held` under startup
authority. Resolve any remaining blockers
with the owning role. Record infrastructure acceptance separately from registration and
preserve independent holds. Runner startup and delivery enablement require explicit approval
and checked Tech readiness.
