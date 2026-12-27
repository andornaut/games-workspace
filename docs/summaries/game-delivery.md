---
title: Game delivery
read-when: You change how a game is gated, built, deployed or retried, its delivery notices, or the kit releases that the workspace and the games pin
---

## Current state

One Delivery Kit runner at this root takes each game's local `main` at its scheduled minute, runs the game's short gate and pushes the commit. GitHub Actions then runs the full checks, builds the commit and deploys that build to Cloudflare. A change to `docs/` alone skips the gate and the deployment, and one that matches the game's `skipPattern` skips the deployment. [Operations](../guides/operations.md#delivery) has the procedure and Delivery Kit's [runner reference](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/runner.md) the behaviour.

## Decisions

- A deployment uses the build that GitHub Actions made of the exact pushed commit, checked by digest; the runner keeps no deployable build (gc-0053, replacing gc-0052). Only the deploy job, in the `production` environment, receives the Cloudflare token ([workflow](https://github.com/andornaut/delivery-kit/blob/main/.github/workflows/cloudflare-delivery.yml), gc-0053).
- The gate before the push is `make typecheck` and `make smoke` in each game. The full lint, tests and release build run in GitHub Actions, which keeps the gate short without dropping a check (gc-0081).
- Every push workflow run on the commit must pass before it deploys, so a failing workflow that seems unrelated also blocks delivery (gc-0092).
- Only failures, blockers and decisions send a message to `games-workspace`. Read successful deliveries with `status` (gc-0081).
- Delivery Kit is pinned and run at this root only (gc-0086). Each game's workflows name the commit of a release with the same hosted code as the root's, so only a release that changes that code moves the games' pins too, in the same window as the root ([Change the package set](../guides/operations.md#change-the-package-set), gc-0100, gc-0101).
