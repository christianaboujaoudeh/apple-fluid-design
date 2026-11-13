# Animation and Springs — values and code

## Thinking in springs

Use two designer-facing parameters:

- **Response / duration** — how fast it gets there (seconds). Not a hard duration.
- **Damping ratio** (or its inverse, **bounce**) — 1.0 = critically damped, no overshoot;
  lower = bouncier. `bounce ≈ 1 − dampingRatio`.

Springs are preferred for anything interactive because they start from the current value and
velocity, so they can be interrupted and retargeted without a seam.

## House presets

| Token | Use | Response | Damping (bounce) |
| --- | --- | --- | --- |
| `spring.snappy` | Press release, toggles, chips | 0.25 | 1.0 (0) |
| `spring.default` | Most UI: reposition, expand, popovers | 0.35 | 1.0 (0) |
| `spring.sheet` | Sheets and drawers after a gesture | 0.3–0.35 | 0.8–0.85 (0.15–0.2) |
| `spring.playful` | Mode C/D after a flick or as the signature moment | 0.4–0.5 | 0.7–0.75 (0.25–0.3) |
| `spring.gentle` | Large surfaces, hero transitions | 0.5–0.55 | 1.0 (0) |

Values Apple has cited in its fluid-interfaces material: move/reposition damping 1.0 response
0.4; rotation 0.8 / 0.4; drawer 0.8 / 0.3. The rest are this skill's presets.

Rule: **bounce requires momentum** (a flick, drag release, or throw) or an explicit signature
moment. Menus, fades and plain state changes never overshoot.

## Easing curves (when a spring is the wrong tool)

Use fixed curves for non-interactive, non-spatial changes: opacity, color, small hover effects.

| Token | Curve | Use |
| --- | --- | --- |
| `ease.out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entering elements, responses to input |
| `ease.in` | `cubic-bezier(0.64, 0, 0.78, 0)` | Exits that leave the screen |
| `ease.inOut` | `cubic-bezier(0.65, 0, 0.35, 1)` | On-screen moves from A to B |
| `linear` | — | Progress, scroll-linked, color cycling only |

Never ease-in something responding to a tap (it feels late). Avoid the browser default `ease`.

## SwiftUI

```swift
// Presets
extension Animation {
    static let afdSnappy  = Animation.spring(response: 0.25, dampingFraction: 1.0)
    static let afdDefault = Animation.spring(response: 0.35, dampingFraction: 1.0)
    static let afdSheet   = Animation.spring(response: 0.32, dampingFraction: 0.82)
}
// Built-ins (iOS 17+): .smooth (no bounce), .snappy (slight), .bouncy (more),
// or .spring(duration: 0.4, bounce: 0.2)

// State change
withAnimation(.afdDefault) { isExpanded.toggle() }

// Press feedback that starts on touch-down
struct PressableStyle: ButtonStyle {
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    func makeBody(configuration: Configuration) -> some View {
        configuration.label
            .scaleEffect(configuration.isPressed && !reduceMotion ? 0.97 : 1)
            .opacity(configuration.isPressed ? 0.85 : 1)
            .animation(.afdSnappy, value: configuration.isPressed)
    }
}

// Hero / zoom transition (iOS 18+)
@Namespace private var ns
NavigationLink(value: item) { Thumb(item).matchedTransitionSource(id: item.id, in: ns) }
// destination:
Detail(item).navigationTransition(.zoom(sourceID: item.id, in: ns))

// Same-screen shared element
Card().matchedGeometryEffect(id: "card", in: ns)

// Phase / keyframe animation for a single choreographed moment (iOS 17+)
Image(systemName: "checkmark.circle.fill")
    .phaseAnimator([0, 1], trigger: done) { v, p in v.scaleEffect(p == 1 ? 1 : 0.6).opacity(p) }
        animation: { _ in .spring(duration: 0.35, bounce: 0.25) }

// Symbols and numbers
Image(systemName: liked ? "heart.fill" : "heart").contentTransition(.symbolEffect(.replace))
Text(total, format: .number).contentTransition(.numericText()).monospacedDigit()

// Scroll-linked (iOS 17+)
.scrollTransition { v, phase in v.opacity(phase.isIdentity ? 1 : 0.4).scaleEffect(phase.isIdentity ? 1 : 0.96) }

// Haptics (iOS 17+)
.sensoryFeedback(.success, trigger: saved)
.sensoryFeedback(.selection, trigger: selectedTab)

// Reduced motion
@Environment(\.accessibilityReduceMotion) var reduceMotion
withAnimation(reduceMotion ? .easeOut(duration: 0.18) : .afdDefault) { … }
```

UIKit: `UIViewPropertyAnimator` with `UISpringTimingParameters` for interruptible, scrubbable
transitions; `UIView.animate(springDuration:bounce:)` (iOS 17+) for simple ones; read
`UIAccessibility.isReduceMotionEnabled`.

## Web

Prefer, in order: CSS transitions for simple state → CSS `linear()` springs or the View
Transitions API for no-dependency richness → a spring library (Motion) only for gesture-driven,
interruptible work. Do not add a library for a hover effect.

```css
:root {
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-fast: 120ms; --dur-base: 220ms; --dur-slow: 380ms;
  /* critically-damped-like spring approximated with linear(); generate precise ones with a tool */
  --spring-default: linear(0, 0.22 9%, 0.53 19%, 0.76 29%, 0.9 40%, 0.97 53%, 0.995 70%, 1);
}
.button { transition: transform var(--dur-fast) var(--ease-out), background-color var(--dur-fast); }
.button:active { transform: scale(0.97); }

.popover {                              /* originates from its trigger */
  transform-origin: var(--origin, top left);
  transition: opacity var(--dur-base) var(--ease-out), transform var(--dur-base) var(--ease-out),
              display var(--dur-base) allow-discrete, overlay var(--dur-base) allow-discrete;
}
.popover:not(:popover-open) { opacity: 0; transform: scale(0.96); }
@starting-style { .popover:popover-open { opacity: 0; transform: scale(0.96); } }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
    scroll-behavior: auto !important; }
  .popover, .sheet { transition: opacity 160ms ease; transform: none !important; }
}
```

Only animate `transform`, `opacity` (and `filter` sparingly). Animating `width`, `height`, `top`,
`left`, or `box-shadow` causes layout/paint jank; use FLIP or `scale` instead. Use `will-change`
briefly, not permanently.

```js
// Page / shared-element transitions without a library (progressively enhanced)
function navigate(update) {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return update();
  document.startViewTransition(update);
}
// CSS: .card.active { view-transition-name: hero; }  ::view-transition-group(hero) { animation-duration: 400ms; }
```

```jsx
// React + Motion (motion/react) — when interruption and velocity matter
import { motion, useReducedMotion } from "motion/react";
const spring = { type: "spring", duration: 0.4, bounce: 0 };          // default
const flick  = { type: "spring", duration: 0.4, bounce: 0.2 };        // after momentum only

function Card({ id, open }) {
  const reduce = useReducedMotion();
  return <motion.div layoutId={`card-${id}`} transition={reduce ? { duration: 0.15 } : spring} />;
}
```

Scroll-driven animation: CSS `animation-timeline: scroll()/view()` where supported (wrap in
`@supports`), otherwise `IntersectionObserver` for reveal-once effects. Never hijack scroll speed.

Vue: `<Transition>` / `<TransitionGroup>` with the same CSS tokens; `@vueuse/motion` or Motion
for springs. Next.js: View Transitions API or `layoutId`; keep animated components client-side
and small.

## React Native

Use `react-native-reanimated` (UI-thread worklets) + `react-native-gesture-handler`. The legacy
`Animated` API with `useNativeDriver` is acceptable only for simple opacity/transform.

```js
const y = useSharedValue(0);
const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
y.value = withSpring(0, { damping: 28, stiffness: 300, mass: 1, velocity: releaseVelocity });
// Reduced motion: useReducedMotion() from reanimated; haptics: expo-haptics
```

## Flutter

```dart
// Critically damped-ish spring driven by gesture velocity
final spring = SpringDescription.withDampingRatio(mass: 1, stiffness: 320, ratio: 1.0);
controller.animateWith(SpringSimulation(spring, controller.value, 1.0, velocity));
// Simple cases: AnimatedContainer / AnimatedSwitcher with Curves.easeOutCubic, 200–300 ms
// Shared element: Hero(tag: id, child: …)
// Reduced motion: MediaQuery.disableAnimationsOf(context); haptics: HapticFeedback.selectionClick()
```

On iOS use `CupertinoPageRoute` (keeps the interactive back swipe); on Android keep Material
transitions.

## Converting spring parameters

For `mass = 1`: `stiffness = (2π / response)²`, `damping = 4π · dampingRatio / response`.
Example: response 0.35, ratio 1.0 → stiffness ≈ 322, damping ≈ 35.9.

## Performance checklist

- 60 fps minimum, 120 fps on ProMotion; profile on a real mid-range device.
- No layout thrash inside animation frames; batch reads then writes.
- Blur, shadow and mask animations on large areas are the usual culprits — shrink or remove.
- Pause off-screen and background animations.
