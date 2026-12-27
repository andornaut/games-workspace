---
title: Game code and tests
read-when: You change a game's source layout, a generated system, a random draw, a routine test, an art check or what belongs in a shared kit
---

## Current state

The games share a way to layer source, build generated systems and test them. The [source structure](../design/game-policies.md#source-structure), [procedural systems](../design/game-policies.md#procedural-systems) and [testing](../design/game-policies.md#testing) policies state the rules, and each game maps its own directories onto them.

## Decisions

- Each game maps its source onto the eight bands, and ESLint rejects an import that points up, outside tests. There is no separate import-check script (gc-0029).
- Archie's pure UI kit belongs to the Presentation band, above Model (gc-0029).
- Runtime import cycles are errors; cycles of type-only imports are allowed only among files that the game's layer table does not order, such as those of one directory group (gc-0029).
- A generated system is a pure function of the state and seed it is given, and draws from Game Kit's `randomStream(seed, name)`, so a new draw does not shift the other streams (gc-0028). Some of Ada's encounters and platforms draw without a seed ([procedural systems](../design/game-policies.md#procedural-systems)).
- A golden hash set is only a temporary aid while refactoring to identical output; lasting tests check contracts and properties (gc-0028).
- A game uses the published Game Kit or Art Kit API where one exists and accepts its behaviour instead of keeping a copy. A capability moves into a kit when a second game needs it or it fits the kit closely ([shared code](../design/game-policies.md#shared-code), [gc-0061](../work/gc-0061.md)).
- A game's routine tests finish in under 10 minutes, locally and hosted (gc-0080).
- Routine tests validate the committed art and do not rebuild it. After an input or producer changes, regenerate only the affected outputs with Art Kit's `--regenerate`; a full rebuild is a separate, occasional check (gc-0080).

## Limits

- Ada still pins digests of its spawn plans, saved campaign and ore fields as lasting tests, and replaces the values with each deliberate change ([spawn plans](https://github.com/andornaut/ada-the-navigator/blob/main/src/model/spawnPlanDigest.test.ts), against gc-0028).
