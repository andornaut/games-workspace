# Single-app setup

One app can use any implementation language and keep its existing build tools.
The Node.js requirement applies to the kit CLIs. Choose the setup that fits the
app.

| Kits                                                                                    | Use them for                                                                  |
| --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| [Coordination Kit](#coordination-kit-alone)                                             | Tasks, evidence, and role coordination                                        |
| [Delivery Kit](#delivery-kit-alone)                                                     | Local delivery, gates, and CI tracking                                        |
| [Coordination Kit and Delivery Kit](#coordination-kit-and-delivery-kit-in-one-checkout) | Coordinated delivery ownership, events, and optional scheduled reviews        |
| [Coordination Kit and Workspace Kit](#managed-sessions-with-workspace-kit)              | Managed startup and inspection of registered agent sessions, even for one app |

## Install the tools

This guide uses Coordination Kit 14.3.0, Delivery Kit 12.1.0, and Workspace
Kit 0.5.3. Use Node.js 24.21.0 or newer for Coordination Kit and Delivery
Kit, or 24.24.0 or newer when using Workspace Kit.

- **Verified archives.** For Coordination Kit alone or with Delivery Kit,
  use the [offline installer](https://github.com/andornaut/coordination-kit/blob/v14.3.0/docs/guides/getting-started.md#install-pinned-archives-in-a-checkout).
  Verify the release assets against `SHA256SUMS` and `SOURCE_COMMIT` and
  commit the exact `tool-pins.json`. The installer requires a Coordination Kit
  pin and keeps the tools under ignored `node_modules/` without npm or
  `package.json`.
- **npm-managed tools.** Pin the exact GitHub release tarballs in
  `package.json`, commit the lockfile, and install with `npm ci`. Keep
  existing npm-managed paths under npm custody. For Workspace Kit, use the
  [installation guide](https://github.com/andornaut/workspace-kit/blob/v0.5.3/README.md#install-in-a-workspace)
  with the versions above.

<a id="direct-extraction-for-older-releases"></a>

### Direct extraction

For Delivery Kit alone without npm, or for an older archive that predates
the offline installer, verify the release checksum and source commit before
extracting the package. Extract only the tools this checkout uses. Set
`kit` to the package name and `archive` to the verified file's absolute path.

```sh
mkdir -p "node_modules/@andornaut/${kit:?}"
tar -xzf "${archive:?}" --strip-components=1 -C "node_modules/@andornaut/$kit"
node "node_modules/@andornaut/$kit/dist/cli.js" --version
```

Ignore `/node_modules/`. Extract into a fresh package directory so files
from an older install cannot survive. Use the documented migration for an
existing live installation.

### Refresh managed skills after an upgrade

The offline installer refreshes harnesses with an existing managed skill
manifest. After a manual archive or npm upgrade, use Coordination Kit's
[skills sync procedure](https://github.com/andornaut/coordination-kit/blob/v14.3.0/docs/guides/getting-started.md#sync-project-skills)
for the installed harness. Review any local conflicts.

## Coordination Kit alone

Follow [standalone setup](https://github.com/andornaut/coordination-kit/blob/v14.3.0/docs/guides/getting-started.md#set-up-a-standalone-project)
to preview initialization, create the default `maintainer` role, and bind
its actual conversation. Keep the primary checkout as the task root.
The [standalone walkthrough](https://github.com/andornaut/coordination-kit/blob/v14.3.0/docs/guides/standalone.md)
covers approvals, checks, and landing work.

## Delivery Kit alone

Follow [standalone delivery setup](https://github.com/andornaut/delivery-kit/blob/v12.1.0/docs/guides/single-app.md#delivery-kit-alone).
Use `delivery-workspace.json` with the app at `.` in a root free of
`coordination-kit.json`, legacy `config.json`, and `delivery-adapter.json`.
Commit the app's `delivery-kit.json` with its actual branch, gate image,
checks and deployment mode. Keep generated `.delivery-kit/` state local.
The local account operates the lane with its existing authentication.

## Coordination Kit and Delivery Kit in one checkout

For a fresh root, use Coordination Kit's `apps` workspace configuration
with the app at `.`. Follow the [registry seed procedure](https://github.com/andornaut/coordination-kit/blob/v14.3.0/docs/reference/configuration.md#registry-seed-example)
and [Delivery Kit's coordinated setup](https://github.com/andornaut/delivery-kit/blob/v12.1.0/docs/guides/single-app.md#one-app-with-coordination-kit).
Commit `delivery-adapter.json` with the packaged adapter selected. Keep
registry and runtime state local.

For one role, bind its actual conversation, set its worktree to `.`, and
use its exact role key in both `operations.<app>.busOwner` and
`reports.recipient`. Leave `reports.workerParents` empty. Ordinary delivery
commands rely on write access to the trusted workspace. The adapter checks
that the configured bus owner is active and unheld. Coordination Kit checks
native bindings when review or event delivery targets a conversation. See
[app-mode authorization](https://github.com/andornaut/delivery-kit/blob/v12.1.0/docs/reference/commands.md#app-mode-authorization).

Keep `wakeMinutes` empty for event ingest without
automatic reviews. Configure a [review route](https://github.com/andornaut/coordination-kit/blob/v14.3.0/docs/reference/review.md#review-route)
and review minutes to enable scheduled reviews.

Use Delivery Kit's [configuration check](https://github.com/andornaut/delivery-kit/blob/v12.1.0/docs/guides/single-app.md#validate-the-configuration)
before separately approving runner startup.

### Add delivery to an existing standalone project

Add Delivery Kit in the existing checkout. Keep the standalone
`coordination-kit.json`, task IDs, journal and registry. The project ID becomes
the delivery app ID.

1. Install Coordination Kit 14.3.0 and Delivery Kit 12.1.0 or compatible later
   releases. Add `delivery-kit.json` and select Delivery Kit's packaged adapter
   in `delivery-adapter.json`.
2. Bind delivery to an existing active role with `operations.<app>.busOwner`.
   Keep the role's native binding and use an existing role for `reports.recipient`.
3. Run `node "$DK" --root "$PWD" check-config --app "$project_id"` using the
   existing project ID. Enable or start delivery separately.

Task and delivery commands use the same root. Delivery state lives under
`.coordination-kit/apps/<project-id>/bus`. Adapter selection alone leaves
existing records in place and starts neither a runner nor scheduled reviews.
See the [same-checkout procedure](https://github.com/andornaut/coordination-kit/blob/v14.3.0/docs/guides/getting-started.md#add-delivery-kit-to-an-existing-standalone-project)
for the selector and registry update. The [companion-workspace procedure](https://github.com/andornaut/coordination-kit/blob/v14.1.0/docs/guides/getting-started.md#add-delivery-kit-to-an-existing-standalone-project)
still applies when using older releases that lack same-checkout support.

## Managed sessions with Workspace Kit

Add Workspace Kit to a Coordination Kit app workspace to inspect or resume
the registered sessions, including a single role for a single app. Follow
[workspace configuration](https://github.com/andornaut/workspace-kit/blob/v0.5.3/README.md#workspace-configuration)
for exact role keys, optional tmux settings, and launch configuration.
Delivery Kit is optional here. Delegate runner startup only when the workspace
owns that lane.
