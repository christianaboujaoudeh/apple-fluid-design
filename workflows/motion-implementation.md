# Workflow: Motion Implementation

Use for transitions, animations, gestures and micro-interactions.

## 1. Understand the interaction
Short-form brief: platform and stack, screens involved, mode, performance constraints. Read
existing animation code and note the library already in use — keep it unless it cannot do the job.

## 2. Inventory and assign jobs
Read `references/motion-principles.md`. List every proposed animation and give each a job
(feedback, continuity, relationship, state, orientation). Delete rows without one. Apply the
frequency rule: frequent actions get the least motion. Confirm the total fits the mode's budget
(`references/design-modes.md`).

## 3. Specify
Fill the motion spec table (element, trigger, job, spring/curve, interruptible, reduced-motion
version, haptic). Use tokens from `references/animation-and-springs.md`. Bounce only with
momentum.

## 4. Choose the technique — the least powerful that works

| Need | Apple platforms | Web |
| --- | --- | --- |
| Simple state change | `withAnimation`, `.animation(_:value:)` | CSS transition |
| Enter / exit | `.transition`, `contentTransition` | `@starting-style`, `<dialog>` / Popover transitions |
| Shared element | `navigationTransition(.zoom)`, `matchedGeometryEffect` | View Transitions API; `layoutId` (Motion) |
| Gesture-driven, interruptible | System components first; `DragGesture` + spring; `UIViewPropertyAnimator` | Pointer Events + spring library |
| Scroll-linked | `scrollTransition`, `onScrollGeometryChange` | `animation-timeline`, IntersectionObserver |
| Glass morph | `glassEffectID` inside a `GlassEffectContainer` | Scale + opacity "materialize" |

For gestures read `references/gestures-and-interactions.md`. For React Native and Flutter see
their sections in `references/animation-and-springs.md`.

## 5. Implement
- Transform and opacity only, where possible.
- Start from the current value; never block input; exits mirror entrances.
- Implement the reduced-motion path in the same change, not later.
- Fire haptics on the causal frame, only on platforms that support them.

## 6. Verify in motion
Static screenshots cannot verify motion. Where tools allow: run the app, trigger each
interaction, interrupt it mid-flight, reverse it, repeat it rapidly, and repeat with reduced
motion emulated. Capture start / mid / end frames or a recording. On the web, check for dropped
frames and layout thrash in the Performance panel. If you cannot run it, mark motion
**unverified** and list exactly what the user should test.

## 7. Audit
Run `checklists/motion-audit.md`.
