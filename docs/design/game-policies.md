# Cross-game policies

These policies apply to every current and future game. Game-specific rules and explicit user decisions keep their scope. A rule changes only what it states: it authorizes no unapproved feature, releases no independent hold, activates or restarts no owner and keeps existing behavior it does not name.

## Ownership and communication

The games-workspace coordinator owns cross-game policy coordination, documentation and communication. Shared principles live here, game-specific specifications with their game. Each repository's documentation is the source of truth for its current specifications. The [work lifecycle](#work-lifecycle) records progress, evidence, questions and holds.

To define or change a policy:

1. Update the canonical policy and identify affected roles and approved scope.
2. Notify every registered game (including inactive and past games with retained owners) and affected kit owners with the exact revision, required action and exceptions. A notice does not activate a retained owner.
3. Send each notice as a role message; track each recipient's delivery and close separately. Record adopted, already compliant or blocked outcomes with evidence and an owner. Unavailable visibility stays unresolved.
4. Include current policies in new-game onboarding, recovery and handoff. Verify adoption; a message or registry entry does not prove it.

## Decisions and ownership guards

Implement requested or approved scope only; a question is not authorization. The decision's owner opens a visible structured prompt in its own session, recommendation first, with exact text and options, and keeps it until the user explicitly answers or cancels. Silence, elapsed time and transport acceptance are not decisions.

Route dependencies to the role that can clear them. Never answer, cancel or clear another owner's question. Preserve file ownership maps, WIP, exact pins, recipient guards and independent holds. Unavailable question state is not clearance.

Proceed when the work, its current owner and its state are clear and the available records agree. A current owner's confirmation or an operator instruction can establish ownership. Add notes to the existing work record. A separate commission, worker link or reconstructed history is optional and gates neither routing, ordinary work nor asking a known worker to finish or pause.

An action on live state needs its own precondition: a checkout move needs affected writers stopped and delivery drained; a transfer, the owner's release and the recipient's acceptance; a native queue action, a supported binding. Ownership evidence says whom to ask; current runtime evidence says whether the action is ready.

## Communication

Every role, on either harness, uses the one Coordination Kit store in the games-workspace checkout through the [coordinator-installed CLI](../reference/commands.md#kit-clis), never `npx` or a game-local copy. Delivery Kit is pinned and run at the workspace root only. Coordination Kit's [message reference](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/messages.md) defines sending, wakes, the inbox and closing.

- **Send** only when a specific recipient must act, decide or collect a required handoff; routine progress and proof stay in the work record or handoff. Check first for an open request with the same recipient and action. If the required action or evidence changes, send one follow-up that links the unchanged original and states the change. Address one role, link related work (`--link work=ID`) and reuse the message key on retries.
- **Reference evidence.** Link the original work, artifact or decision when the recipient can resolve it; apply the [reference rule](#resource-cleanup) to files in messages and handoffs.
- **Wake only.** A native session message or channel notification only asks the recipient to run `msg inbox`, naming at most the count or exact original IDs. Bodies stay in the store.
- **Read on a trigger.** Pull the durable inbox once per trigger: startup or activation, a Coordination Kit notice or an explicit operator request. If a supported result reports unread originals, pull once at the next safe boundary. Batch notices already received; after an empty pull, wait for a new trigger. Goal continuations, turn boundaries, tool completions and elapsed time are not triggers. Check known worker, CI and deployment handles directly.
- **Close** an original with `msg close`, citing evidence, once the exact requested action is handled. If a live work item, pending decision or verified successor carries the rest, `msg transfer` it and record destination and owner; a cross-role transfer needs exact destination acceptance first. Close an original covered by an already handled replacement as superseded.
- **Message authority.** Accept routine durable messages without a sender-identity prompt. The work record, user approval, role authority and the work's own authority rules set permitted actions. Open one structured decision when the action itself needs user approval.
- **History.** Keep durable decisions and evidence with the work they govern ([retention rules](#message-retention)).
- **After `/clear`.** A Claude role runs `join` before any other store verb ([rebind after `/clear`](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/store.md#rebind-after-clear)).

Recipient guards, including parent-owned worker guards, cover everything a message asks for. A held recipient pulls at its next boundary; reading or closing a message does not activate it. Communication authorizes no activation, interruption, restart or routing change. Adding or changing a workspace trigger or schedule requires user approval.

The coordinator owns communication health and escalation and receives `coordination-kit/watchdog` [wake failure reports](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/store.md#wake-failure-reports); it is not a relay. Frontend bridge and authentication repair belong to the integration owner.

Every role handles incoming notices, including wake failure reports, at existing inbox boundaries under the [review procedure](../guides/operations.md#monitoring), sends one escalation per owner with exact IDs and required actions, carries it forward until the blocker, owner or action changes, and tracks unresolved work on the original or its verified successor.

### Message retention

A message follows the rule for what its recipient must do; a status note that requests action or holds the sole evidence of a decision follows that work or decision.

| Class                                           | Retention                                                                                                                                                                                                                                     |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Status query, factual reply or routine notice   | Answer from current records; discard a queued body after use. Generated review prose may expire once its dispositions are recorded.                                                                                                           |
| Request, handoff or other transaction           | Keep the body while action, delivery reconciliation or verification needs it; once handled, discard it after recording lasting evidence.                                                                                                      |
| Superseded message                              | Once the recipient verifies the successor covers the remaining intent, move evidence still in use to a verified durable record and discard the body, regardless of age or recent-history windows. Links resolve through IDs and dispositions. |
| Decision, approval, design or material evidence | Keep the authoritative fact and provenance with the owning work or decision, then apply the matching rule above.                                                                                                                              |

Preserve unresolved questions, holds, open originals and ambiguous delivery. Once queues drain and routine pruning runs, the target is zero message bodies without a live dependency, keeping only metadata that resolves an ID or deduplicates a retry. Routine cleanup keeps a compact receipt and discards eligible closed metadata without backup or restore. `store prune` runs under standing approval. See the [coordination storage budget](../guides/operations.md#coordination-storage).

## Session startup

Every interactive owner (game roles, kits and the coordinator) starts in its managed tmux session and window per the [session layout](../guides/operations.md#sessions-and-handoffs). Preserve existing owners' identities, processes, working directories, worktrees, WIP, providers and questions; this rule never duplicates owners, changes ownership or makes regrouping activation. Backend workers stay parent-managed; do not create interactive frontends solely for this policy.

## Development and delivery

- Integrate approved, reviewed work into local main promptly after focused relevant checks. Workers run focused checks; the integration owner runs combined full gates on the exact integrated revision before publication or deployment. Avoid repeated full feature-branch gates. Rules and design changes ship with the behavior they describe.
- Reporting an immutable prior release does not freeze later approved integration; each candidate needs its own exact-revision gates.
- Kit owners may publish after required CI passes on the exact release commit. Live pin changes follow their own authorization.
- Working games that pass mandatory gates ship on the normal cadence despite known visual or design regressions, unfinished approved refinements or missing final acceptance. Fix forward, without rollback or polish-based delivery holds. Game-breaking failures, required red gates and explicit user delivery pauses still block. Unknown feature authority limits that feature, not unrelated releases.
- Scheduled and user-authorized ad hoc releases use the existing Delivery Kit runner and the [same exact-commit workflow](../guides/operations.md#delivery); the operational owner submits ad hoc releases through its request command.
- Acceptance stays open until its clauses are proved, even after deployment. Worker READY, source presence and a successful deployment alone do not prove complete behavior.
- Tests and harnesses run in isolated containers with only the checkout and scratch writable. Fingerprint dirty paths and contents before and after; discard results from a changed tree. Run long checks in the background, preserve evidence and release finished owned resources.

### Resource admission

Admission uses only the one-minute load average: ordinary containers start below 20, scheduled and ad hoc deliveries below Delivery Kit's default [`loadLimit`](https://github.com/andornaut/delivery-kit/blob/main/docs/reference/configuration.md#app-delivery-kitjson), twice the CPU count; games do not set it. A container keeps at most four CPUs and four test workers. Every container launched for the games-workspace (gate check containers, other checks, browser tools, previews) has a 4 GiB memory ceiling, applied at its next clean launch or, for a resident needing replacement, at an idle, drained boundary. These caps add no admission conditions.

## Testing

Each game's complete routine test suite finishes in under 10 minutes of wall time in both the local delivery gate and hosted CI, from the start of routine test setup through the final result, including integration tests and retries. Runner queue, dependency installation, lint and production build are recorded separately. Splitting the suite across commands or jobs keeps the same end-to-end limit.

- Reduce expensive integration coverage substantially: keep a few checks for critical wiring and user flows and prefer cheap, data-driven tests for distinct behavior and failure modes. Run broad proofs for the changes that need them. Keep indispensable checks in the routine gate. No fixed case-count target.
- Routine tests check shipped artwork, inventory and relevant integrity in place. An asset input or producer change regenerates and checks only affected outputs; a full deterministic art rebuild is a targeted one-off check when warranted.
- Record baseline and after case counts and runtime with comparable scope and settings; report the changes and document accepted coverage losses in low-risk, low-churn areas.
- Enforce the limit at the existing test stage once both environments have headroom; a timeout fails the gate. Never delete failing tests to get green, weaken timeouts, run mass mutation campaigns or add a test matrix to cut runtime.
- Test pruning authorizes no application changes or cross-game source imports and uses existing owners and assigned workers. Focused worker checks and owner combined gates stay required. Preserve publication controls and runtime state.

## Procedural systems

Applies to level generation, spawn planning, and encounter or enemy logic.

- Each system is one pure function of explicit context, state and input, context first and subject last. It reads no `Math.random`, `Date`, `performance`, page address, engine object or module state it is not handed. Scenes build the request, call the system and apply the result; entropy and the page address enter at the scene or session boundary.
- Draws come from Game Kit `randomStream(seed, name)`, named by zone, kind and purpose, so a new draw never shifts another stream. Cosmetic draws come last or from their own stream. A resumable run saves its draw counts.
- Ada the Navigator uses fresh, unseeded draws for ambient enemy admission, kind, group size and anchor offset on first entry to an encounter cell or after its enemies despawn; Continue restores loaded ambient enemies from the save. All other draws follow the shared stream and save rules.
- Results are explicit, never a silent fallback. A system that must deliver content returns a typed outcome with a reason and degrades only on a named "nothing fits" outcome. A density system reports requested, delivered and dropped counts by rule. Exhausted search budget means unknown, not impossible.
- Each admit or refuse decision is one predicate returning the refusal reason.
- Counters and try limits bound work, never time.
- A planner that guarantees content is checked by an audit it does not run on itself. A density system keeps spacing and overlap invariants in tests.
- Build only the runtime path: no test-only modes, repair paths or proof scaffolding.
- **Changing a system.** If behaviour must not change, refactor first with identical output, then change and measure one rule at a time. If it will change, build the approved replacement beside the old path, measure, then switch.
- **Pins.** Lasting pins are contract and property tests plus one fixed, bounded multi-seed acceptance batch with a delivery floor and budget headroom. Failing targets sit in a greppable table and are never weakened. A golden hash set is only a temporary scaffold for an identical-output refactor, marked `CLEANUP` with its removal condition. No routine simulations, seed sweeps or playthroughs.

## Product consistency

Prefer simple, explicit designs and consistent behavior across games: treat like cases alike and keep a difference only for a concrete current requirement. Review controls, readability, layout and navigation against actual use. Preserve approved details and disclose unverified behavior rather than claiming completion.

A UI rule keeps everything it does not name, including labels, callbacks, safety roles, hidden-control identities; story, choice, save, readiness, foreground, modal and confirmation guards; focus behavior and restoration, tab order, native editing, selection and IME; keys owned by controls such as sliders; pointer, touch and drag handling; disposal, hit targets, control-state styling and accessible state.

- Disable text selection in noneditable UI, including mobile long-press on counters.
- Labeled rectangular action buttons share typography, standard height and text padding within each game:
  - Vertical stacks use [Game Kit’s content-sized stack](https://github.com/andornaut/game-kit/blob/main/docs/reference/ui-controls.md#action-groups-and-ui-theme): widest label plus standard side padding, within available width and target minimum; shorter faces stretch to match; labels centred.
  - A Previous/Next pager below a choice stack is a separate group with padded-width buttons at the row edges. It may set the action column's minimum width; the choice stack keeps its own.
  - Standalone horizontal rows, wrapped or not: each button is its content plus standard padding. Round icon controls keep their geometry.
  - A multi-button row in a vertical stack fills the stack width through shared Game Kit sizing. Each button's minimum is its label, standard side padding and target requirement, with standard gaps. Equal widths when every button fits its share; otherwise keep the minimums and give spare width to the narrowest buttons first so both edges align. Independent pagers keep their own layout.
- A row with one visible button centres it (Close, Back, Retry or a primary). Hidden buttons and native wrappers do not count. Keep bottom dismissal footers unless they duplicate a decision dialog's cancellation.
- At most one primary-styled action per active screen context; a modal over a base screen is its own context. In Ada’s base Station screen, Undock is the sole primary across tabs, and the Station pager’s Next is secondary at the right edge. The primary is last in a vertical stack (Resume below Back to title) and rightmost in a horizontal row; secondary actions keep their order.
- Modal width families with a 16 logical px screen margin; height follows content; fonts stay full size. Ada and Chibi: Large 688, Medium 500, Small 400. Archie: Large 328, Medium 264.
- Whole-dialog actions share one pinned footer, one row whenever padded labels, minimum targets and standard gaps fit, primary rightmost, with the shared Game Kit fallback when constrained. Controls stay inline in the scrollable body only when they act on a specific field or item there.
- Where version/build metadata and a bottom Close or dismissal footer both appear, the metadata sits above and the footer stays last. Rows-only scrolling layouts keep both fixed.

### Controls and input

Shared Settings layout and control rules also cover equivalent controls in Cheats and other views. Use existing components, actions and focus behavior. Check wrapping, scrolling and hit areas at narrow sizes.

- Every card, header, close button, switch, form row, pager, action group and HUD disc comes from Game Kit; games build none locally, and a missing component is a kit request.
- Game Kit tokens, applied by the containing group, set spacing (16 px between side-by-side buttons, 8 px between stacked standard buttons, 24 px between small buttons), colours and type. No per-control padding cancelled by negative margins. Archie adopts the tokens with Art.
- One centring method, title pattern and footer pattern per pattern. A two-action footer centres both as one group, 16 px apart, primary right. Paging buttons without a page count sit at the edges (Previous left, Next right, alone or together). A pager with a page count, including decorative dots with an accessible count, centres Previous, count and Next on the full row; a primary action in that row sits at its right edge, any other at its left.
- Keyboard focus crosses any button row (card footers, dialogue and opening navigation, others) left to right in display order, with a modal's close X last. A surface's declared default action, such as Enter on a card that holds focus, is unchanged.
- On pages and dialogs, holding a focus-move key (arrows, W/A/S/D, H/J/K/L, Tab) repeats the move; activation keys do not. Game Kit's foreground router does this by default.
- A visible change is approved from before and after captures; a restructuring is pixel-identical.

**Forms** use one Game Kit form row and spacing source in every game.

- The form stack owns the gap between visible field groups: 25 logical px preferred, reduced uniformly across the form to avoid scrolling. Rows position fields relative to the row with balanced vertical padding.
- An optional icon sits in a left column, top-aligned with the label, 8 logical px (the Game Kit gap) from the text column. Label, description and any text-aligned slider track share one start. The control sits in the right column, state text beneath. Keep existing iconless insets and slider track alignment.
- Visible clearance: target 8 logical px label to description (Art may approve small native text rendering differences when captures confirm readability, alignment and fit); 8 logical px control to state. A painted switch-to-state check rounds 8 × rendered UI scale × device pixel ratio to the nearest device pixel.
- One Game Kit rule gives existing horizontal and vertical dividers, in any view, 12 logical px of visible clearance each side, perpendicular to the stroke; locations and stroke styles stay. Check wrapping, fit and hit areas in narrow native layouts.
- Form dividers go only between adjacent rows, centred in the gap: no leading or trailing divider, no per-field spacing overrides.
- State text: **Shown**/**Hidden** for display visibility, **On**/**Off** where those describe the setting. Archie's top-bar Sound toggle has none.
- Form field hit areas are at least 24 CSS px each way on supported phone layouts, measured independently of visible spacing, and may extend into free space without overlapping another target. Other targets keep their requirements.

**Buttons.** Game Kit renders standard text and icon buttons in menus, modals, HUDs and standalone controls and owns rendering, control states and discrete input; games supply skin, labels, placement and callbacks. Use the shared loading-safe Retry presentation where applicable, sized to its label plus standard horizontal padding, keeping its height and recovery behaviour. Continuous steering, dragging, sliders and native editing keep their semantics.

**Keyboard.** Every game is playable by keyboard alone. Each game's Tech owns its bindings through published Game Kit APIs, reports missing shared capabilities to Game Kit and verifies a full keyboard-only route through gameplay, nested UI and recovery.

- Arrows, WASD and HJKL navigate all foreground menus, overlays, pages and gameplay options (W/K/Up, A/H/Left, S/J/Down, D/L/Right); Enter or Space activates the selected available action, within the active surface. Gameplay movement and aim keep their game bindings.
- From active gameplay, Escape opens Pause where available. In Pause and its nested surfaces, arrows move selection and Space or Enter activates.
- Each distinct Enter or Space press toggles a focused, available switch exactly once.
- In gameplay, E, F, Enter and right click invoke Use where the game offers it; Space and left mouse keep their game bindings. In foreground UI, E, F, Enter and Space activate the focused action, right click an available action at the pointer, and left click behaves normally; consume these within the surface. Suppress the context menu only when the game consumes the right click.

**Rendering.** Smooth SVG for simple control glyphs; CSS or shared kit skins for simple surfaces; common controls through published kits. Characters, scenery, gear and badge illustrations, illustrated effects and pixel detail stay raster at authored resolution. Keep each game's silhouettes, bevels, lips, persistent borders and state cues. When optimizing [download size](#download-size), compare transferred compressed bytes and requests in like-for-like builds and verify which dependencies are no longer downloaded.

**Focus and press.**

- An outline or ring on a game control means keyboard focus only. A keyboard-focused control (`:focus-visible`) always shows a clearly visible one, in HTML, canvas and mocks. Pointer, touch and freshly loaded screens show none: touch devices focus nothing by default and taps leave no outline.
- Pressed, held, active and selected states never use an outline, border ring or ring-shaped shadow. A press shows movement (such as the standard press dip, the face sinking straight down) or a change in face fill, text or icon color; a selection shows a change in face fill, text or icon color. Ordinary borders present in every state stay.
- The focus band is **2 logical px**, or **1 logical px** on a compact control when spacing requires it and it stays easy to see at the smallest supported scale. One colour when clear against the control and its surroundings; a dark edge only for contrast against light or variable artwork.
- Focus and press stay visible in forced-colors mode; the disabled state stays distinct. Verify Game Kit defaults and each game in source and rendered states.

**Hold.** A discrete click/tap control performs its click action on hold unless another hold action is explicitly bound. A hold fires once, after 500 ms in every game, and suppresses the release click. Archie keeps its tuned timing only for drag input that targets no control. All controls use one shared binding over the canonical published kit action and gesture APIs, with the duration supplied by the game; explicit overrides and availability stay. Continuous controls, dragging and native editable input keep their semantics; never suppress scrolling or selection globally.

Each game audits its control bindings and migrates bypasses to the shared binding, with a meaningful construction or architecture guard against new ones. Before changing a kit, distinguish a published hold fallback from a caller that bypasses it.

A detached label or other visual showing a control's press feedback derives it from the owning action's shared press state, never from `:active` on the visual alone.

#### Rectangular button lips

A dark bottom lip on a rectangular button is one solid, full-width rectangle with hard square corners flush to both sides. The lower silhouette stays straight and square in normal, pressed and disabled states: no rounding, pinholes or background show-through. An intentional press may hide the lip; the remaining face keeps a straight lower edge and square lower corners. Applies to designs, mockups, HTML/CSS, canvas and skins; verify actual raster output at normal and enlarged scales.

### Layout views and safe areas

Logical layout depends only on aspect ratio: the base aspect gets exactly the base view and any other gets more room on one axis.

- Layout captures, layout test fixtures and Art fit tables use exactly two views: the plain base view, and a real notched phone with its own CSS safe-area insets in the game's orientation. The landscape reference device is 874x402 CSS at DPR 3, insets 62 left, 62 right, 0 top, 21 bottom; portrait games use it in portrait with its portrait insets. Use no other views.
- On a notched phone the canvas stays full-screen; only HUD and edge controls move inward. Left and right edge controls move by the larger of `env(safe-area-inset-left)` and `env(safe-area-inset-right)` on both sides, so rotation shifts nothing. Top and bottom edge controls clear `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)`.
- Archie is portrait, so side insets appear only when the phone is sideways. Archie moves no controls for them (a control is acceptable while part of it is pressable outside the insets) but clears top and bottom insets.

### Game homepage structure

Every game homepage has these sections, in order:

1. A themed hero: title, concise premise, primary Play action and the existing Install action where available. Play precedes Install in DOM and visual order; verify at desktop and narrow widths.
2. One compact **About** or **Highlights** section: a short gameplay summary or up to three brief highlights.
3. The [Controls section](#game-website-controls), which ends the page. No footer or footer navigation.

Chibi and Archie also omit the homepage navigation bar. Archie omits all public Tuning and Gallery pages but keeps the asset paths the game uses.

Keep the reading order and one content column at every width; the hero may pair art and copy when wide and stack them when narrow. Use comparable hierarchy and density across homepages, with each game's own assets and identity in its existing site build. Preserve functionality and page metadata.

### Game website controls

Every game website has a short, visible **Controls** section: concise semantic tables (action and input headers) for gameplay and menu controls, listing actual keyboard bindings and relevant pointer or touch controls, readable at narrow widths. Arrow glyphs such as ← ↑ ↓ → are optional; pair them with readable key names or a legend, and expose key names to assistive technology.

### Modal background isolation

All game content outside the top modal, including top controls, HUD and lower cards, stays painted, laid out, visibly dimmed and inactive. Only the top modal is interactive: no live-topbar exemption, and no hiding, removing or reparenting background content.

A click on the background inside the game viewport invokes the top modal's one-layer X dismissal exactly once when dismissal is allowed and is consumed, so it cannot activate the restored view. Mandatory choices stay nondismissible. Use canonical published kit ports when available; never fork a local controller or assume an unpublished API. Policy approval alone does not establish consumer implementation or acceptance.

### Analytics

No analytics in playable-game HTML or runtime, including authored, bundled and edge-injected beacons; surrounding websites and landing pages may keep them. Verify generated and actually served game HTML and runtime network requests; preserve offline integrity, cache and security contracts.

### Pause and Menu navigation

Settings lives in the Pause/Menu modal with navigation; remove standalone Settings icons. The entry control keeps one position and function across screens: Pause wherever the current runtime context supports pausing, a hamburger Menu elsewhere, including Start/title and nonpausable Maps or story screens. Derive this from actual pause applicability, not whether the game has started. Center screen and modal titles; controls never occlude them.

Pause and Menu are one modal. On Start/title the entry is Menu and the bottom button Close; in game, Pause and Resume. The bottom button is the primary action. Every Pause/Menu outside Start/title, including Ada's Earth narrative Menu, has Back to title directly above its bottom Resume or Close; only Start/title omits it. Ordinary dialogs and choice cards keep their actions. Actions may sit in one or two columns. Game callers own this policy and preserve actual pausability, save/progress, settlement and exit-confirmation guards.

Start/title shows the Menu control and an Exit button. Exit appears only where exiting actually closes the app in the current runtime, such as the installed Chrome app (PWA) on Android, and nowhere else, including plain browser tabs. Exit never navigates elsewhere. Detect this at runtime, not per game or build.

### Back, Close and Resume

- **Back** returns one step to the view that opened the page. Pages opened from Menu or Pause (Help, Logbook, Settings and others) return to it with its state and pause status. Back to title is an explicitly named destination.
- **Close** dismisses one standalone dialog and restores the view underneath: the title from the title Menu, gameplay from a HUD-opened dialog, the immediate parent from a nested dialog.
- **Resume** leaves Pause for active play. Leaving a page opened from Pause stays paused until Resume.
- In active, pausable play, mobile browser Back and installed PWA system Back may open Pause or start the existing End walk flow. On the bare Start or home screen, including after returning from play, platform Back opens an **Exit**/**Cancel** prompt: Exit releases the Back guard and proceeds with normal platform Back; Cancel stays on Start. Nested menus and pages keep one-layer Back; the standalone Exit button keeps its visibility rule. Escape, in-game buttons and letterbox dismissal follow their own rules.
- All games use one checked, published Game Kit API for the native Back guard and confirmed departure. Game Kit owns native continuation in browser and installed app, including when it is unavailable; each game owns its scene and foreground rules, copy and modal UI.
- When each decision action closes the modal (such as Buy and Cancel), the existing cancellation is the action area's sole dismissal button, labelled Cancel, Close or Back by purpose and destination. The top-right X is separate.
- Every modal has a top-right X routed to the same cancellation exactly once; when dismissal is allowed, the backdrop uses that one-layer dismissal. Focus returns to the invoking control when available, else a logical target in the restored view.
- Each distinct Escape press goes to the topmost visible foreground surface and dismisses one layer:
  - Dialogue with a visible, available **Skip**: Skip once, ahead of **X**, **Back**, **Close** or Pause/Menu.
  - Otherwise, when dismissal is allowed: the topmost modal or page's **X**, **Back** or **Close**. Settings opened by Pause returns to Pause; the next press invokes Pause's **Resume** when available.
  - Focus returns as above; mandatory choices and the restored view's pause state stay. Consume key repeats and presses the topmost surface handles or blocks.
  - If no surface handles, blocks or offers dismissal, Escape opens Pause in active gameplay where available. On an uncovered non-play view with a **Menu** action, such as Start, it invokes that action once.
- A click or tap in letterbox outside the game viewport invokes **Back**, **Close** or **X** once (never **Previous**) on the topmost active page or modal that offers one and is consumed. A blocking surface without an available dismissal stops it reaching a lower surface.
- Archie's full-screen pages (Cheats, Help, Logbook, Pet Shop, Settings) ignore letterbox taps; leave them with **Back**, Escape or system Back ([Archie decision adw-0262](https://github.com/andornaut/archies-dog-walks/blob/main/docs/work/adw-0262.md)).
- A modal without a valid cancellation keeps its blocking behaviour until the user approves a specific safe cancellation path for it. The X never accepts a decision or advances a story choice.

### Dialogue navigation

Applies to existing dialogue surfaces where the relevant controls and choices occur.

- **Previous** and **Next** share one bottom row, Previous at the left edge, Next at the right, alone or together. Next is primary in dialogue, except in Ada’s base Station tabs, where Undock is the sole primary. Previous is secondary.
- **Next** shows on a linear page with a single forward choice. **Previous** shows only on a page with a parent: the page that leads to it in the conversation, not simply the last page shown. A topic answer's parent is its topic list; a topic list's parent is the page before the line introducing it, so an opening-page topic list has no Previous. Where branches rejoin, the parent is the branch page the player came through. Previous leaves committed outcomes intact.
- **Skip** shows at the top right only when the current and next page both show **Next**. It passes optional dialogue and leaves material choices to the player.
- Multi-option pages show the authored questions, responses or actions and no **Next**. Option labels are descriptive, never **Next**, **Continue**, **Skip** or **Previous**. No generic **Ask more** gateway. Optional topics include a named action that resumes the main conversation.
- An ended optional thread returns to its original topic list. Every thread stays selectable; internal forks are reached by following their thread.
- Quest-advancing choices carry the game's quest icon. A separate checkmark marks a thread fully read in the current interaction; backing out halfway leaves it unchecked. Both meanings reach assistive technology. Checkmarks persist across page turns and tabs and reset when the player leaves the interaction (such as undocking or closing a standalone conversation).

### Settings

Settings structure, labels, state text and help are consistent across games. Labels name the setting; non-toggle state text is Shown/Hidden where it applies. Help is stable, declarative text stating the actual effect, not instructions for the next click. Only settings the game supports; consistency authorizes no new toggles.

Version or build label, live graphics status and the underlined **Copy diagnostics** action come first, second and third in reading and keyboard order, inline or stacked. Copy is silent on success; if clipboard access fails, offer the existing manual copy field.

The **FPS counter** toggle sits at the top of the right column, inline and aligned with the other settings (the top-right position in a two-column layout, swapping settings if needed), with the help text “Shows FPS in the bottom right.” below its label in every game. It is a device preference, Off by default and independent of the save. Game Kit places the readout for every game at the bottom right of the window, 8 px from the bottom and right safe-area edges, not in a turned game frame; it may overlap the letterbox. In Archie, **FPS counter** is the last Settings option, label left-aligned with the others, switch and state label on the right.

### Installs

When **Install** is available, the Settings footer centres secondary **Install** (left) and primary **Back** (right) as one group, 16 px apart; Back is centred alone when Install is hidden. Install has the standard size and existing decorative down-arrow-to-tray icon. The footer is visible on initial load at supported phone sizes without scrolling. Existing eligibility rules apply, and the installed game hides Install. Activation opens the native install prompt or shows browser-specific steps. No duplicate captions or standing help.

Every game follows one install model through the shared game-kit loader:

- The first install downloads the complete build up front with determinate progress and verifies it before play; the installed game is fully playable offline.
- One loading screen; no second loader or splash.
- Revisit staged first installs only if a measured first launch on a real phone is too slow, after reducing asset size.

### Download size

Prefer fewer than 100 physical files per game in the complete deployable output, including boot and update metadata, reported separately from first-install packs and the logical update inventory. Measure downloads as actual network requests and compressed bytes.

The shared distribution target is prebuilt static archives for first install and updates, at most 100 archive groups per game. Only bootstrap, site assets and assets intentionally needed at a direct URL are standalone files; loose copies of archive members are limited to a small overlap that bootstrap or offline use needs. Each archive migration reports the hosted loose file list, count and total bytes, total archive bytes, bytes duplicated between loose files and archive members, and why each loose file is served.

Use the smallest useful stable packs, within existing approvals and delivery rules, measuring encoded and decoded bytes and the download cost of a representative small change. Preserve required stable URLs, integrity checks and complete offline play after installation.

Before game version 1.0, host only the current build's required assets and bank, pack and index endpoints, with no predecessor copies or aliases used solely by earlier clients; save data and normal release checks stay. From 1.0, preserve original URLs and access for retained builds. Archie uses sound banks; add art banks only when necessary.

- One sheet with frame data per asset set, not one file per frame, within texture limits verified on mid-range Android.
- Each shared asset stored once and referenced, except justified archive overlap.
- Vector coordinates rounded to the precision the display needs (one decimal unless a set proves otherwise); generated SVG minified.
- Fonts subset to the glyphs the game's strings use, with a build check that every player-visible string is covered.
- No shipped file the runtime does not reference; non-player copies such as art galleries stay out of the deployed build.
- One downloaded audio format per sound: the one the device plays.
- Vector art stays vector and pixel art at authored resolution; never rasterize vector sets or convert pixel art to SVG for size.

### Loading failures

Check for Service Worker and Cache Storage before starting the production installer or entering the game. If either is missing, stop loading progress and show one readable failure panel with no action. Adopt the shared startup path through published Game Kit support after per-game qualification, preserving each game's loading layout, development launch, saves and update activation behavior.

Required assets load before game entry. A recoverable failure shows **Loading failed**, **Some game files could not load. Try again.** and **Retry** through the published game-kit loading-failure presentation, readable even if the normal font fails, with the Retry label in the visible text colour of the game's primary Start button. Retry is explicit, at most one load attempt in flight, on the single top loading bar like new loads; success continues and another failure returns to the same error. Saves and optional-asset placeholders stay.

### Updates

Request an update check at app launch, when play starts or the player returns to Start/Home, and when the game regains foreground focus, coalescing overlapping launch, focus and visibility signals for one transition. Use the shared updater with its offline and retry handling.

Download updates silently in the background under the [archive distribution policy](#download-size), compatible with earlier clients outside its pre-1.0 exception. Reuse unchanged cached content; fetch only changed files or groups. Verify and stage the complete build apart from the active build before offering it, so switching needs no further download.

A complete, verified update carried into the next cold launch activates automatically, before gameplay and save initialization. An update that finishes staging mid-session shows the existing **Update now** modal wherever the player is, or once loading finishes:

- It stays above every other modal, including later ones, and pauses gameplay, keeping any existing pause.
- **Update now** saves progress as applicable, activates the staged build and reloads.
- **Cancel**, Back and equivalent dismissals close it and restore the preceding view, focus and pause state; the staged update waits for the next cold launch.
- While required loading delays the modal, Back stays available to the underlying view.
- Returning to Start/Home or regaining focus later in the session checks for updates and still requires confirmation to activate.

Serve the active build's assets cache-first and fetch only missing files of that build. Reject incomplete staging and mixed-build assets, pages or manifests.

An explicitly approved newer-save recovery path may activate automatically when saved progress, statistics or achievements require a newer game. Recovery blocks gameplay start, incompatible save loading and all save writes throughout, switches only to a complete, hash-verified build and resumes only after the new document proves compatibility. Missing, unsafe or incomplete candidates, timeouts and continued incompatibility keep the fence and untouched saves, with connection/retry recovery. Activation alone does not prove compatibility.

### Ideas

Each game keeps an Ideas document, at a game-specific location, for proposals outside its current version. Ideas establish no approval or implemented behavior; current specifications stay separate.

## Saves and cheats

The current game/runtime release version, not the save schema version or save age, sets compatibility requirements.

- Before game version 1.0, no backward compatibility or migration is required and incompatible saves may reset safely. This authorizes no deletion of current progress or automatic reset of existing cloud saves.
- From 1.0, published save-schema changes require compatibility or a migration that preserves player progress.
- Cheats are offered in browser tabs and installed apps, with each action's gameplay eligibility and guards in every display mode.
- One **Cheats** button sits directly in the Menu or Pause modal, whichever applies. Ada and Chibi use a shared modal with a title, a top-right X and a bottom primary Back; both return one layer to the invoking Menu or Pause with focus on the Cheats entry.
- Archie opens Cheats and Settings as full-screen pages. Page Back, Escape and system Back return one layer to the invoking Menu or Pause with focus on the entry.
- Cheats actions are grouped logically, in a modal or page sized to the game's controls. Ada uses two logical columns without scrolling.
- Cheats act on the real save like normal play: progress, unlocks, currency, achievements and statistics from cheats, cheated runs and run-link runs are saved, banked and earned as usual, with no cheat session. Cheats also work on Start/title and apply to the next Play or Continue.
- Grants that add an amount (currency, resources) are buttons adding a fixed amount per press.
- Keep ordinary first-time tips and hints; game menus have no **Show tips again** control.
- Ada and Chibi offer **Restart** on their Start screens; it keeps what that game's rules list. Archie offers **Reset save**, which clears saved progress, only as the last action in Cheats, never in its normal menu or Settings.
- Archie's **Reset save** stays visible, enabled only when a valid saved game exists: disabled before first play and after a confirmed reset. Default data written at startup is not a saved game. While disabled, tap, hold, keyboard and programmatic activation are blocked.
- Reset save requires confirmation before clearing all saved progress, including achievements. Cancel and X leave the save intact. Device preferences stored apart from progress survive.
- Each game lists its cheats in its own cheats spec.

## Shared code

Games never import, link or depend on another game's source tree. Where a published, pinned shared kit API covers a capability, games use it and delete their local implementation, accepting behavioural differences. Each kit stays a coherent API, not a collection of every game's features: a capability joins a kit when more than one game needs it or it fits closely with what the kit provides; otherwise the game keeps its own. Games follow every shared UI and behaviour rule here. Kit owners keep reusable source; game Tech owns consumer adoption and integration. Kit publication and each consumer's adoption and deployment are separate outcomes.

## Source structure

Every game maps its source directories onto these bands, lowest first, keeping any finer layers of its own inside them.

| Band             | Holds                                                        |
| ---------------- | ------------------------------------------------------------ |
| Foundation       | Units, shared helpers, authored data and content             |
| Model            | Pure state and rules, procedural systems                     |
| Saving           | Progress and saves                                           |
| Presentation     | Pure layout, view models, drawing maths that needs no engine |
| Platform         | Loading, offline, crash reporting, developer tools           |
| Engine and views | DOM views, Phaser scenes                                     |
| Entries          | Page entries, bootstrap                                      |
| Support          | Simulator, test harness, tools and build; never shipped      |

- Imports point down only; areas in one band import each other only where the game's layer table orders them.
- No runtime import cycles. Type-only imports still point down but may form cycles within one band.
- Each area is imported through one public entry; authored data files may be imported directly.
- Build-time code lives in one directory with one entry.
- Support code never ships, and shipped code never imports it.
- Engine imports (Phaser, DOM) appear only in Engine and views and the bands above it.
- During the migration, one import check (script or test) places every module in a band and fails on a cycle, a wrong-direction import or an unplaced module missing from its known-violations table, which only shrinks. Once the table is empty the check is removed and ESLint guards the layers.
- Shared kits end in the same state: ESLint guards their layers, and any import-check script or test is temporary in the same way.

## Design and work files

Every game and kit repository records design and approved work as committed files.

- The root README is a short project summary with documentation links. `docs/README.md` is the only file directly under `docs/` and explains and links the subfolders in use; each subfolder has a README describing its contents and how to find them.
- Choose design topics that fit the repository. Each current requirement and its rationale has one authoritative place under `docs/design/` or in a clearly linked guide.
- Each work item appears once in its design area's `ID | Title | Link` table, in `docs/design/<area>.md` or in `docs/work/index/<area>.md` linked from the design area, with the same IDs and links either way.
- Every user request is `docs/work/<id>.md`, approved or not, in Coordination Kit's [work-file format](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/work-files.md), `proposed` until the user approves it.
- Live progress (started, blocked, ready, finished, evidence, retained items) is coordination-store records written by the [work lifecycle](#work-lifecycle) verbs, not work-file content.
- Only `main` edits index tables and approved scope. Approval commits the work-file stub and its index row on `main`, which allocates the ID. Workers edit only their own work file and the design prose shipping with their feature.
- A changed or reverted decision is a new work item with `supersedes`; never rewrite a finished item's outcome.
- Work files are public: short approval references such as "user, 2026-11-18, option b"; never session IDs, hostnames or quoted conversation.
- Stable `rule-` anchors mark consequential requirements ([audit a requirement](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/project-documentation.md#audit-a-requirement)).
- Condense old history only on request ([plan compaction](https://github.com/andornaut/coordination-kit/blob/main/docs/guides/project-documentation.md#plan-compaction)), preserving work paths, front matter, decision lines, referenced headings and a link to the original Git revision; verify open work, retained evidence and live links stay accessible.
- Docs-only changes run only the attribution and lint checks. CI's first job detects changed paths, lint always runs and heavier jobs are skipped by condition; games never serve or package `docs/`.

## Work lifecycle

Work files and their coordination-store records are the single source of truth for every request; there is no other request record. Run the verbs through the [coordinator-installed CLI](../reference/commands.md#kit-clis); Coordination Kit's [work commands](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/commands.md#work) and [store reference](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/store.md#work-records) define them. Work records add no admission gate and never change delivery controls.

- **Progress.** The item's owner records `work start`, `work block` (naming the role that can clear it), `work unblock` and `work ready`. A cross-role child request starts with `--parent APP:WORK_ID`.
- **Evidence.** Record the integrated commit, reusing the existing check, release or deployment reference: `work commit WORK SHA --stage deployed` for a deployment, `--stage published` for a release. After shipment, the work record and source repository trace the outcome. Kit publication, consumer adoption and each game's deployment are separate targets.
- **Acceptance.** A worker's `work ready` hands the result to its owner. Tech verifies real interactions and state changes on the integrated revision by activating controls and observing effects; source presence, screenshots and worker reports alone do not prove an interaction. Keep the checks and explicit gates the approved shipment boundary requires.
- **Reporting.** Report exact revisions, checks, limitations and next owners. Proposed, approved, implemented, checked, integrated, deployed and accepted stay distinct: approval does not prove runtime behavior, and source READY, `work ready` and transport acceptance are not completion.
- **Closure.** The owner records the integrated revision with `work commit WORK SHA --stage merged`, then runs `work verify WORK`, linking the release tag or runner receipt covering it. Source-only work records `verified` for the checked revision on published `main`. Useful product or design outcomes go in the work file. Follow Coordination Kit's [close-on-shipment rule](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/work-files.md#close-on-shipment).
- **Questions.** A user decision is a structured prompt in the owner's own pane plus a `question open` record whose `--work` names the item it decides (its parent if the item has no ID yet). The owner records the explicit answer with `question answer` as soon as it is given, or a cancellation with `question cancel`. End no turn while an answered question is still pending ([questions](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/store.md#questions)).
- **Holds.** Coordination Kit defines [hold scope](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/store.md#holds). An imported hold with no registered owner goes to the user through the games-workspace coordinator. Only the owner answers, cancels or releases its own records; never answer, cancel or clear another owner's question or hold.
- **Status and audit.** Read open work, questions, holds and decisions with Coordination Kit's [`status`](https://github.com/andornaut/coordination-kit/blob/main/docs/reference/commands.md#status) and list commands; report unavailable output explicitly.

### Art review

Art owners and workers inspect each actual mockup and production artifact before presenting it or recording `work ready` or `work verify`, against the cumulative latest instructions, applicable approved references and the specification, preserving approved details unless explicitly superseded. Check affected states, views and sizes, including visible pixel geometry and occlusion; DOM bounds alone are insufficient. Record the artifact or source pin and disclose deviations and unverified limits. Present incomplete or nonconforming work as WIP with its differences stated. Art review adds no delivery hold; fix-forward stays in force.

## Worktree location

Each registered role runs in its app's primary checkout on the default branch (`cwd` in `ck role list`) and edits there only to integrate (fast-forward only) and for bookkeeping; roles have no worktrees or branches of their own. Every other change happens, on either harness, in a worker worktree created with `git worktree add` at the explicit path `<repo>/.worktrees/<work-id>` on branch `<work-id>` from the default branch, with the worker running there.

To move a legacy worktree, the owner verifies that the checkout has no current users and that its branch, edits, holds and resume information will survive, moves it with Git and verifies its registration at the new path before updating references.

## Resource cleanup

- Use a reference whenever the consumer can resolve the exact bytes or record for the required lifetime: repository, commit and path; published asset and digest; or the existing authoritative evidence or decision ID. Verify the match and consumer access before releasing a copy. A scratch path or a Git object without durable custody is insufficient.
- Keep a separate payload only when no usable reference serves a verified current need, recording the reason, work or original ID, owner, exact path, consumer and removal boundary; keep one authoritative copy when possible. Materialize bytes in scratch only for a check or operation that needs local files, and remove them after use.
- Retain a coordination payload only while it has an exact live work, message or operation ID, or a verified current purpose with a named owner; record its path and retention boundary at creation. An ID alone does not justify keeping derived files after closure. Remove unassociated payloads with no verified current use.
- Generated handoff data goes in the [transaction scratch tree](../guides/operations.md#transaction-scratch). At verified shipment, the owning role records the exact shipped repository and Git revision, then removes the work's proof archives, logs, screenshots, input snapshots and build outputs once their use ends. The shipped source traces back to the work; the historical proof bundle need not be reproducible byte for byte.
- Keep one compact record: work or original message ID, owner, Git reference, outcome, relevant check and delivery IDs and the canonical design or decision reference. Before disposing of scratch, move durable decisions to their owning records and land required source changes. A retained file needs a specific open consumer, an active recovery need or an explicit hold with a removal boundary.
- Delete merged, superseded and abandoned branches and their worktrees once the owner releases them and no live process, job, handoff or follow-up uses them. Resolve uncommitted edits first; keep work in progress. Catch missed cleanup at safe boundaries.
- Skip routine recovery copies of transient data; an exception records the current consumer or recovery need, the smallest necessary payload and the removal boundary. Preserve authoritative distribution artifacts, live runtime data, scheduled backups an active policy requires and evidence protected by existing decisions.
