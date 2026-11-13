# Workflow: New App Design

Use for a new app, a new major screen, or a product concept. Runs all ten phases.

## Phase 1 — Discovery
1. Read the request and any repository. Detect the stack (`references/platform-guidelines.md`).
2. Fill in the Design Brief from `SKILL.md`. Ask at most two questions, and only if the answer
   changes mode or platform; otherwise write "Assumption: …".
3. Choose the mode with `references/design-modes.md` (signals → overrides → budget). Assign modes
   per surface when the product is mixed.

**Gate:** brief and mode written. No visual decisions before this.

## Phase 2 — Product structure
Read `references/navigation-and-layout.md`.
1. Rank tasks; pick the navigation model for compact and regular widths.
2. Write the screen tree; mark one primary action per screen.
3. Walk the three primary journeys; count taps; remove steps.
4. Sketch the key screen as an ASCII wireframe (compact + regular).

## Phase 3 — Design direction
Read `references/design-philosophy.md`, `references/typography.md`,
`references/color-and-materials.md`.
1. State the feeling in three words (e.g. "calm, precise, warm").
2. Choose type stance, palette roles (with contrast numbers), shape language, and the single
   signature moment — all inside the mode's budget.
3. Self-critique: would this direction fit a different product equally well? If yes, revise.

## Phase 4 — Design system
Read `references/component-design.md`, `references/dark-and-light-modes.md`,
`references/responsive-design.md`. Produce the token sheet and the component list with states.
Light and dark from the start.

## Phase 5 — Liquid Glass
Read `references/liquid-glass.md`. Produce the glass map. The default answer for any surface is
"no glass" unless it is floating navigation or controls. Record fallbacks.

## Phase 6 — Motion
Read `references/motion-principles.md`; then `references/animation-and-springs.md` and
`references/gestures-and-interactions.md` as needed. Produce the motion spec; each row has a job
and a reduced-motion version.

## Phase 7 — Implementation
1. Build tokens first, then components, then screens.
2. Use the stack's idioms and system components; real content, not lorem ipsum.
3. Include empty, loading and error states for the key screen.
4. Build accessibility in as you go (labels, scaling, settings) — see
   `references/accessibility.md`.

## Phase 8 — Visual validation
Follow "Inspecting rendered output" in `workflows/design-review.md`. Capture compact and regular
widths, light and dark, and the largest text size for the key screen.

## Phase 9 — Refinement
Fix in priority order: accessibility → hierarchy → spacing/alignment → consistency → motion →
polish. Re-capture after fixes.

## Phase 10 — Final audit
Score with `checklists/design-quality.md`; run `checklists/liquid-glass-audit.md`,
`checklists/motion-audit.md`, `checklists/accessibility-audit.md` where those areas are in play.
Below 85 → return to Phase 9 (max three cycles). Deliver using the Output contract in `SKILL.md`.

A worked example: `examples/fitness-app.md`.
