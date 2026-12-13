# Single-app setup

A single app can use any of these setups from its own checkout. Keep its existing
language and build tools. Node.js runs the kit CLIs.

| Need | Setup |
| --- | --- |
| Work, decisions, messaging and handoffs | [Coordination Kit](#coordination-kit-alone) |
| Gates, scheduled delivery and CI tracking | [Delivery Kit](#delivery-kit-alone) |
| Delivery tied to registered operators, events and reviews | [Coordination Kit and Delivery Kit](#coordination-kit-and-delivery-kit-in-one-checkout) |
| Managed agent sessions, with optional delivery startup | [Coordination Kit and Workspace Kit](#managed-sessions-with-workspace-kit) |

## Install the tools

Use exact release archives. Keep npm-managed installs in the package manifest
and lockfile. For a checkout that uses no npm manifest, follow Coordination
Kit's [verified archive installer](https://github.com/andornaut/coordination-kit/blob/v16.0.1/docs/guides/getting-started.md#install-pinned-archives-in-a-checkout),
which also installs Delivery Kit. The same guide covers
[refreshing managed skills](https://github.com/andornaut/coordination-kit/blob/v16.0.1/docs/guides/getting-started.md#sync-project-skills).

<a id="direct-extraction-for-older-releases"></a>

### Direct extraction

For Delivery Kit alone without a package manager, follow the
[standalone Delivery Kit guide](https://github.com/andornaut/delivery-kit/blob/v12.2.0/docs/guides/single-app.md#delivery-kit-alone)
and use the CLI from a verified release archive. Verify the published checksum
and source commit before extracting into a fresh ignored package directory.

## Coordination Kit alone

Follow [standalone setup](https://github.com/andornaut/coordination-kit/blob/v16.0.1/docs/guides/getting-started.md#set-up-a-standalone-project)
to initialize the project and register its maintainer.

## Delivery Kit alone

Follow [standalone delivery setup](https://github.com/andornaut/delivery-kit/blob/v12.2.0/docs/guides/single-app.md#delivery-kit-alone)
to configure the app's gates, lane and deployment mode.

## Coordination Kit and Delivery Kit in one checkout

For a fresh checkout, follow Delivery Kit's
[coordinated one-app setup](https://github.com/andornaut/delivery-kit/blob/v12.2.0/docs/guides/single-app.md#one-app-with-coordination-kit).
An app with one registered role can use that role for delivery ownership and reports.

### Add delivery to an existing standalone project

Follow the [same-checkout procedure](https://github.com/andornaut/coordination-kit/blob/v16.0.1/docs/guides/getting-started.md#add-delivery-kit-to-an-existing-standalone-project)
to preserve the app's work records and add a lane in place.

## Managed sessions with Workspace Kit

Follow the [Workspace Kit installation guide](https://github.com/andornaut/workspace-kit/blob/v0.5.4/README.md#install-in-a-workspace)
to plan, check and start registered agents. Add Delivery Kit when the workspace also owns
runner startup. Games Workspace is an example of the same composition for three apps.
