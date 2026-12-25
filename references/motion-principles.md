# Motion Principles

The *why* and *when* of motion. For values and code see `animation-and-springs.md`; for touch and
drag behavior see `gestures-and-interactions.md`.

## Every animation needs a job

| Job | Meaning | Example |
| --- | --- | --- |
| Feedback | "I received your input" | Press state, toggle snap, haptic tick |
| Continuity | "This is the same thing, moved" | Card expands into detail; list reorders |
| Relationship | "This came from there / belongs to that" | Menu grows from its button; sheet from its trigger |
| State | "Something changed" | Loading → loaded, error shake, number roll |
| Orientation | "You moved in this direction" | Push right for deeper, slide down to dismiss |

No job → no animation. "It looks nice" is not a job outside one deliberate signature moment in
Modes C/D.

## The fluid-interface rules

Distilled from Apple's *Designing Fluid Interfaces* (WWDC 2018) and related talks.

1. **Respond instantly.** Feedback begins on touch-down / pointer-down, not on release. Remove
   delays from the input path.
2. **Track 1:1.** While a finger drags, the element stays under it, offset from where it was
   grabbed.
3. **Be interruptible.** Any transition can be grabbed, reversed or redirected mid-flight. Never
   block input while animating.
4. **Start from the current on-screen value** and carry velocity through; no jumps on interrupt.
5. **Hand off velocity.** At release, the animation continues at the finger's speed.
6. **Project momentum.** Decide the destination from where the gesture is *going*, not where it
   was released.
7. **Keep space consistent.** Things leave the way they came; overlays originate from their
   trigger.
8. **Soft boundaries.** Rubber-band at limits instead of stopping dead.
9. **Bounce only when momentum earned it.** Default to no overshoot; a little after a flick.

## Timing budget

Springs have no fixed duration, but the perceived settle time should stay inside these ranges
(author's working ranges, consistent with common platform behavior):

| Kind | Perceived time | Notes |
| --- | --- | --- |
| Press / hover / toggle feedback | 80–150 ms | Must feel instant |
| Small state change (chip, checkbox, icon swap) | 150–250 ms | |
| Popover, menu, tooltip | 200–300 ms in, faster out | Exit ≈ 70–80% of entry |
| Sheet, drawer, page push | 300–450 ms | Interruptible |
| Shared-element / hero transition | 400–600 ms | Mode C/D; one per flow |
| Scroll-linked | Bound to scroll position, no duration | |

Frequency rule: the more often something happens, the shorter and plainer it must be. Actions
performed dozens of times a day (keyboard shortcuts, list navigation, typing) get no animation
or the barest one.

## Choreography

- **One thing leads.** In a transition, the main element moves; supporting elements follow by
  30–60 ms or simply cross-fade.
- **Stagger sparingly**: ≤ 5 items, ≤ 40 ms apart, total ≤ 250 ms; never on re-visits or long lists.
- **Exits are quieter than entrances.**
- **Don't animate layout the user is reading.** Reserve space for late content; avoid shifts.

## Loading and waiting

- < 100 ms: show nothing. 100 ms–1 s: subtle inline indicator. > 1 s: skeleton or progress with
  context. > 10 s: determinate progress and the ability to leave.
- Skeletons mirror the real layout; a slow shimmer is optional and off under Reduce Motion.
- Optimistic UI for cheap, reversible actions (like, reorder, toggle); reconcile on failure with
  an inline message.

## Multimodal feedback (haptics and sound)

- **Causality**: fire on the causal event (the snap, the commit), not at an arbitrary time.
- **Harmony**: visual, haptic and sound land in the same frame.
- **Utility**: only meaningful moments — selection change, success, warning, error, snap to
  detent, threshold crossed. Over-use trains people to ignore it.

## Reduced motion

Reduced motion is a gentler equivalent, not a broken experience.

| Normal | Reduced |
| --- | --- |
| Slide / push / zoom transitions | Short cross-fade (≈150–200 ms) |
| Springs with overshoot | No overshoot, or instant |
| Parallax, scroll-linked transforms | Static |
| Morphing shapes | Cross-fade between states |
| Auto-playing or looping motion | Paused, with a play control |
| Press feedback (opacity/color) | **Keep** |

Also avoid for everyone: full-screen moving backgrounds, slow large oscillations, flashing
(> 3 per second), abrupt brightness jumps.

## Motion by mode

| Mode | Budget |
| --- | --- |
| A | System transitions and instant feedback only |
| B | + matched/zoom transition where it explains hierarchy; critically damped springs |
| C | + gesture-driven sheets/cards with momentum; one choreographed moment per flow; meaningful haptics |
| D | + shared-element sequences, scroll storytelling, depth/parallax (3D: `three-d.md`); mandatory static alternative |

## Motion spec template (Phase 5 output)

| Element | Trigger | Job | Curve / spring | Interruptible | Reduced-motion version | Haptic |
| --- | --- | --- | --- | --- | --- | --- |
| Workout card → detail | Tap | Continuity | Zoom transition, spring response 0.4, no bounce | Yes (drag back) | Cross-fade 180 ms | — |
| Start button | Press | Feedback | Scale 0.97 on down, 100 ms; spring back | Yes | Opacity only | Impact (medium) on commit |
