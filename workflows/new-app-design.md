# Workflow: New App Design

Use for a new app, a new major screen, or a product concept. Runs all ten phases. Security is
planned in Phase 6, built in Phase 7 and tested in Phase 8 — never bolted on at the end.

## Phase 1 — Discovery
1. Read the request and any repository. Detect the stack (`references/platform-guidelines.md`).
2. Fill in the Design Brief from `SKILL.md`, including its security line (accounts, data,
   money, uploads?). Ask at most two questions, and only if the answer changes mode, platform
   or security posture; otherwise write "Assumption: …".
3. Choose the mode with `references/design-modes.md` (signals → overrides → budget). Assign modes
   per surface when the product is mixed.

**Gate:** brief and mode written. No visual decisions before this.

## Phase 2 — Product structure
Read `references/navigation-and-layout.md`.
1. Rank tasks; pick the navigation model for compact and regular widths.
2. Write the screen tree; mark one primary action per screen.
3. Walk the three primary journeys; count taps; remove steps.
4. Sketch the key screen as an ASCII wireframe (compact + regular).
5. Note the architecture: client(s), backend, database, auth provider. Include the screens that
   security needs (sign-in, account, permission and error states) in the tree.

## Phase 3 — Design
Direction — read `references/design-direction.md`, `references/design-philosophy.md`,
`references/typography.md`, `references/color-and-materials.md`:
1. Collect the evidence, then write the DIRECTION block. Each line names a fact about this project.
2. Fill in the technique ledger: glass, motion, 3D and the rest, used or refused, per surface. Read
   `references/three-d.md` only if 3D passes its test or the user asked for it.
3. Choose type stance, palette roles (with contrast numbers), shape language, and the single
   signature moment — all inside the mode's budget.
4. Run the swap test: would this direction fit a different product equally well? If yes, revise.

**Gate:** direction and ledger written, with at least one refusal that has a reason.

System — read `references/component-design.md`, `references/dark-and-light-modes.md`,
`references/responsive-design.md`. Produce the token sheet and the component list with states.
Light and dark from the start.

## Phase 4 — Liquid Glass
Read `references/liquid-glass.md`. Produce the glass map. The default answer for any surface is
"no glass" unless it is floating navigation or controls. Record fallbacks.

## Phase 5 — Motion
Read `references/motion-principles.md`; then `references/animation-and-springs.md` and
`references/gestures-and-interactions.md` as needed. Produce the motion spec; each row has a job
and a reduced-motion version.

## Phase 6 — Security planning
Read `security/security-principles.md` and `security/threat-modeling.md`.
1. Size it: no accounts or data → one line and move on; otherwise fill the Security Plan.
2. Write one authorization sentence per collection/table/endpoint.
3. Choose authentication (`security/authentication.md`) and where secrets live
   (`security/secrets-management.md`).
4. Load the stack's file: `security/firebase-security.md` or `security/platform-security.md`.

**Gate:** for apps with user data, no data-access code before the authorization sentences exist.

## Phase 7 — Implementation
1. Build tokens first, then components, then screens.
2. Use the stack's idioms and system components; real content, not lorem ipsum.
3. Include empty, loading and error states for the key screen.
4. Build accessibility in as you go (labels, scaling, settings) — see
   `references/accessibility.md`.
5. Build security in as you go: rules/RLS/server checks from the authorization sentences,
   validation at every boundary (`security/input-validation.md`), no secrets in client code,
   safe sinks (`security/secure-coding.md`), API order of checks (`security/api-security.md`).

## Phase 8 — Testing
1. Run the build and the project's tests; add tests for core logic.
2. Security tests from the plan: allowed + denied cases for each authorization rule, using the
   emulator or a test database where available (`security/security-testing.md`).
3. Run the safe scanners that exist (dependency audit, secret scan). Record Passed / Failed /
   Not run.
4. Check responsiveness, performance basics and accessibility settings.

## Phase 9 — Visual validation
Follow "Inspecting rendered output" in `workflows/design-review.md`. Capture compact and regular
widths, light and dark, and the largest text size for the key screen. Fix in priority order:
accessibility → hierarchy → spacing/alignment → consistency → motion → polish. Re-capture after
fixes.

## Phase 10 — Final audit
Run the three independent engines (`checklists/release-gates.md`):
- **Design** — `checklists/design-quality.md`, plus `checklists/liquid-glass-audit.md`,
  `checklists/motion-audit.md`, `checklists/accessibility-audit.md` where in play.
- **Engineering** — `checklists/engineering-quality.md`.
- **Security** — `checklists/security-quality.md`, reviewing the code against the Security Plan
  as an independent reviewer would (`workflows/security-audit.md` steps 3–9, scaled down).

Design below 85 → return to Phase 9 (max three cycles). Any open CRITICAL or HIGH security
finding → fix it before anything else, or report the app as not production-ready. Deliver using
the Output contract in `SKILL.md`.

A worked example: `examples/fitness-app.md`.
