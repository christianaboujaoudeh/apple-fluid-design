# Workflow: Existing App Redesign

Use when there is already a UI (code, screenshots, or a live URL) to improve.

## 1. Audit before touching anything
1. Render and capture the current state if tools allow — it is the baseline for comparison.
2. Run `workflows/design-review.md` in short form: top issues by severity, what already works.
3. Inventory what exists: tokens, components, navigation, dependencies, brand assets.
4. Write the Design Brief. Note the **current** mode and the **target** mode; move at most one
   mode unless the user asked for a reinvention (overrides in `references/design-modes.md`).

## 2. Decide the scope

| Level | What changes | When |
| --- | --- | --- |
| Polish | Spacing, type, color roles, states, motion timing | Structure is sound |
| Restructure | Navigation, hierarchy, component choices | People get lost or tasks are slow |
| Reimagine | New direction and system | Explicitly requested, or structure is unfixable |

State the level and what will be **kept** (familiar patterns, brand equity, muscle memory).

The current identity is the starting direction. Write the technique ledger
(`references/design-direction.md`) for what you add **and** for what is already there, so habits get
questioned too. Adding 3D needs the gate in `references/three-d.md`.

## 3. Plan the changes
- Order: accessibility → platform conventions → hierarchy/layout → system consistency → glass →
  motion → polish.
- Replace custom components with system or accessible primitives where they exist.
- Remove before adding: decorative gradients, nested cards, content-layer blur, redundant
  borders, entrance animations, duplicate actions.
- Glass: usually *subtract* — strip blur from content, keep or add it only on floating chrome
  (`references/liquid-glass.md`). On iOS 26/27 migrations, first delete code that fights system
  materials (opaque bar backgrounds, custom sheet backgrounds).

## 4. Implement incrementally
1. Introduce tokens (map old values to roles); keep the diff reviewable.
2. Migrate shared components, then screens, highest-traffic first.
3. Avoid changing behavior and appearance in the same step.
4. Keep existing tests and routes working; add no dependency without need.
5. A redesign does not change who can see what. If it touches sign-in, data access, forms or
   uploads, keep or add server-side checks (`security/security-principles.md`) and flag any
   security problem you notice in the code you touch, with its severity, even if fixing it is
   out of scope.

## 5. Validate against the baseline
Capture the same screens and sizes as step 1 and compare before/after. Score both with
`checklists/design-quality.md` so the improvement is measurable. Report regressions honestly.

## 6. Deliver
Before/after summary, changes grouped by reason, score change (Verified or Estimated), and what
was deliberately left alone.

A worked example: `examples/productivity-app.md`.
