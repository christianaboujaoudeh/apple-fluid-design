# Motion Audit

Background and fixes: `references/motion-principles.md`, `references/animation-and-springs.md`,
`references/gestures-and-interactions.md`.

## Purpose
- [ ] Every animation has a named job (feedback, continuity, relationship, state, orientation).
- [ ] High-frequency actions have little or no animation.
- [ ] Total motion fits the design mode's budget; at most one choreographed moment per flow.
- [ ] No entrance animation on every element; no looping decoration.

## Response
- [ ] Press feedback begins on touch-down / pointer-down, within ~100 ms.
- [ ] No artificial delays, debounces or animation waits on the input path.
- [ ] Loading feedback appears by ~100 ms–1 s; skeletons match the final layout; no layout shift.

## Physics
- [ ] Springs for interactive and spatial motion; fixed curves only for opacity/color.
- [ ] No overshoot unless the gesture carried momentum (or it is the single signature moment).
- [ ] Perceived durations inside the timing budget; exits faster than entrances.
- [ ] No `ease-in` on responses to input; no default `ease`/`linear` on spatial motion.

## Continuity
- [ ] Transitions are interruptible and reversible; input is never blocked.
- [ ] Interrupted animations continue from the on-screen value without a jump.
- [ ] Elements exit along the path they entered; overlays originate from their trigger.
- [ ] Shared-element transitions connect the same object, not merely similar ones.

## Gestures
- [ ] Drags track 1:1 from the grab point, with ~10 pt hysteresis.
- [ ] Release uses velocity (projection) to choose the destination, and hands velocity to the
      animation where the tooling allows.
- [ ] Rubber-banding at limits.
- [ ] System gestures (back swipe, scroll, pull-to-refresh) are not overridden.
- [ ] Every gesture has a visible and accessible alternative.

## Accessibility
- [ ] Reduced-motion path exists for every non-trivial animation (cross-fade or instant).
- [ ] No parallax, large zooms, or scroll-linked transforms under Reduce Motion.
- [ ] Nothing flashes more than three times per second; auto-playing motion can be paused.
- [ ] Focus moves correctly through animated overlays.

## Performance
- [ ] Only transform/opacity animated on the hot path; no layout thrash.
- [ ] 60 fps (120 on ProMotion) on a mid-range device or throttled profile.
- [ ] Off-screen and background animations paused.

## Haptics (where supported)
- [ ] Fired on the causal event, same frame as the visual.
- [ ] Reserved for selection, commit, success/warning/error, threshold or snap.
- [ ] The design does not depend on haptics (none on iOS Safari / PWA).

## Verification level
- [ ] Operated in a running build, including interrupt, reverse and rapid repeat → **Verified**.
- [ ] Reviewed in code only → **Estimated**; list what to test by hand.
