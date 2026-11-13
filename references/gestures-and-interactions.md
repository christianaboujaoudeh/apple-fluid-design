# Gestures and Interactions

## Standard gestures — don't reassign them

| Gesture | Expected meaning (touch) |
| --- | --- |
| Tap | Activate / select |
| Long press | Context menu / preview |
| Swipe on row | Row actions (trailing destructive, leading positive) |
| Edge swipe from leading edge | Back |
| Swipe down on sheet | Dismiss / lower detent |
| Pull down at top of list | Refresh |
| Pinch / double-tap | Zoom |
| Drag | Move / reorder |

Custom gestures are shortcuts, never the only way: every gesture action also has a visible
control and an accessible alternative (VoiceOver custom actions, keyboard, buttons).

## Feel checklist

- **Touch-down feedback** immediately; commit on touch-up inside; allow cancel by dragging away.
- **Hysteresis**: ~10 pt of movement before a drag direction locks; then 1:1 tracking.
- **Respect the grab offset** — don't snap the element's center to the finger.
- **Recognize competing gestures in parallel**, cancel the losers once intent is clear; avoid
  delays (don't add double-tap where single-tap must be instant).
- **Velocity, not just position, decides the outcome** at release (a fast small flick commits).
- **Rubber-band** past limits.
- **Never block** the system back-swipe or scroll with a custom recognizer.

## Core math

```js
// Momentum projection: where would this land if it kept decelerating like a scroll view?
const project = (velocity /* px/s */, rate = 0.998) => (velocity / 1000) * rate / (1 - rate);

// Rubber band: resistance grows with overshoot
const rubberband = (overshoot, dimension, c = 0.55) =>
  (overshoot * dimension * c) / (dimension + c * Math.abs(overshoot));

// Choose a snap point from the projected position, then spring there with the release velocity
const target = nearest(snapPoints, position + project(velocity));
```

## Web: a draggable bottom sheet (no dependency)

Runnable version, with dialog semantics and focus handling: `examples/demo/sheet.html`.

```js
function attachSheet(sheet, snaps /* translateY px, ascending: open … closed */, onClose) {
  let startY = 0, y = snaps[0], samples = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const set = v => { y = v; sheet.style.transform = `translate3d(0,${v}px,0)`; };

  sheet.querySelector('[data-grabber]').addEventListener('pointerdown', e => {
    sheet.setPointerCapture(e.pointerId);
    const live = new DOMMatrix(getComputedStyle(sheet).transform).m42; // on-screen value, read BEFORE cancelling
    sheet.getAnimations().forEach(a => a.cancel());            // interruptible
    set(live);                                                 // continue from where it visibly is
    startY = e.clientY - y; samples = [[e.clientY, e.timeStamp]];
    const move = e => {
      let next = e.clientY - startY;
      if (next < snaps[0]) next = snaps[0] - rubberband(snaps[0] - next, innerHeight);
      set(next); samples.push([e.clientY, e.timeStamp]); if (samples.length > 5) samples.shift();
    };
    const up = () => {
      sheet.removeEventListener('pointermove', move);
      const [y0, t0] = samples[0], [y1, t1] = samples.at(-1);
      const v = t1 > t0 ? ((y1 - y0) / (t1 - t0)) * 1000 : 0;  // px/s
      const target = snaps.reduce((a, b) => Math.abs(b - (y + project(v))) < Math.abs(a - (y + project(v))) ? b : a);
      const anim = sheet.animate(
        [{ transform: `translate3d(0,${y}px,0)` }, { transform: `translate3d(0,${target}px,0)` }],
        { duration: reduce.matches ? 150 : 380, easing: 'cubic-bezier(0.22,1,0.36,1)', fill: 'forwards' });
      anim.finished.then(() => { set(target); anim.cancel(); if (target === snaps.at(-1)) onClose?.(); }).catch(() => {});
    };
    sheet.addEventListener('pointermove', move);
    sheet.addEventListener('pointerup', up, { once: true });
    sheet.addEventListener('pointercancel', up, { once: true });
  });
}
```

This uses an ease-out curve for the settle, which is honest about its limits: it does not carry
velocity. When exact velocity handoff matters (Mode C/D), use a spring library (Motion's
`animate(el, {y}, {type:'spring', velocity})`) or a small spring integrator. Also set
`touch-action: none` on the grabber, `overscroll-behavior: contain` on the sheet's scroll area,
make the sheet a `<dialog>` or `role="dialog"` with focus management, and provide a Close button.

## SwiftUI

Prefer system behavior: `.sheet` with `.presentationDetents`, `List` swipe actions,
`.contextMenu`, `.refreshable`, `NavigationStack` back swipe, `ScrollView` with
`.scrollTargetBehavior(.viewAligned)` for paging/snap. Build a custom drag only when none fits:

```swift
struct SwipeCard: View {
    @State private var offset: CGSize = .zero
    var onCommit: (Bool) -> Void
    var body: some View {
        CardContent()
            .offset(offset)
            .rotationEffect(.degrees(offset.width / 20))
            .gesture(DragGesture()
                .onChanged { offset = $0.translation }                 // 1:1 tracking
                .onEnded { g in
                    let projected = g.predictedEndTranslation.width     // momentum projection
                    if abs(projected) > 180 { onCommit(projected > 0) }
                    withAnimation(.interpolatingSpring(stiffness: 300, damping: 30,
                        initialVelocity: g.velocity.width / max(abs(offset.width), 1))) {
                        offset = abs(projected) > 180 ? CGSize(width: projected.sign * 600, height: 0) : .zero
                    }
                })
            .accessibilityAction(named: "Keep") { onCommit(true) }
            .accessibilityAction(named: "Discard") { onCommit(false) }
    }
}
private extension CGFloat { var sign: CGFloat { self < 0 ? -1 : 1 } }
```

UIKit: `UIPanGestureRecognizer` + `UIViewPropertyAnimator` (pause, scrub with
`fractionComplete`, `continueAnimation` with velocity).

## Pointer, keyboard and hover (macOS, iPad with trackpad, web)

- Hover states on everything interactive (subtle fill change, not movement). On iPadOS use
  `.hoverEffect()`.
- Visible focus ring for keyboard focus (`:focus-visible`), never removed without replacement.
- Keyboard: Tab order follows reading order; Esc closes overlays; Enter/Space activate; arrow
  keys move within composite controls; provide shortcuts for frequent actions.
- Right-click / secondary click opens the context menu.
- Don't rely on hover for essential information — touch has none.

## Micro-interactions worth having

| Moment | Treatment |
| --- | --- |
| Button press | Instant pressed state (scale 0.97 or dimming), spring back |
| Toggle / checkbox | Knob spring, selection haptic |
| Like / favorite | Symbol replace with slight bounce, light haptic |
| Add to cart / save | Brief confirmation in place (checkmark morph), success haptic |
| Pull to refresh | Progress tied to pull distance, haptic at threshold |
| Delete | Row collapses, Undo offered |
| Form error | Inline message; gentle horizontal shake ≤ 2 cycles (omit under Reduce Motion), error haptic |
| Number change | Numeric roll transition with tabular digits |
| Reorder | Lifted item scales ~1.03 with shadow, neighbors make room with springs |

## Haptics

| Type | Use | iOS API |
| --- | --- | --- |
| Selection | Picker tick, segment change, snap to detent | `.sensoryFeedback(.selection, …)` / `UISelectionFeedbackGenerator` |
| Impact (light/medium/heavy/soft/rigid) | Collision, commit, threshold crossed | `.sensoryFeedback(.impact, …)` / `UIImpactFeedbackGenerator` |
| Notification (success/warning/error) | Task outcome | `.sensoryFeedback(.success, …)` / `UINotificationFeedbackGenerator` |

Web: `navigator.vibrate` exists on Android Chrome only and is not supported in iOS Safari —
treat haptics as unavailable in PWAs on iPhone and never rely on them. React Native:
`expo-haptics`. Flutter: `HapticFeedback`.
