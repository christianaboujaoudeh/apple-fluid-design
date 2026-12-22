# Example: iOS Fitness App (new design, SwiftUI)

**Prompt:** "Design a running and strength-training app for iPhone in SwiftUI."
**Workflow:** `workflows/new-app-design.md`

## Design Brief

```text
Product / purpose:      Track runs and strength sessions; show progress that motivates.
Audience & context:     Recreational athletes; outdoors, one hand, sweaty, glancing mid-workout.
Platform & framework:   SwiftUI, iOS 26+ (assumed, and said so); iOS 27 APIs gated.
Primary tasks:          1 Start a workout  2 Read live metrics  3 Review progress
Content hierarchy:      Live metric > start action > weekly trend > history
Functional complexity:  Medium
Brand:                  None given — energetic but not loud; one warm accent.
Accessibility needs:    Outdoor glare ⇒ high contrast, very large numerals; VoiceOver for metrics.
Performance budget:     Map + live updates at 60 fps; battery-sensitive.
Design mode:            C Expressive (active workout, summary) · A Native (settings, history lists)
Signature moment:       The live pace numeral — huge, rounded, rolling digits.
```

Why C and not D: it is used several times a week under physical effort, so speed beats
spectacle. Why not B: motivation and energy are the product's value.

## Structure

`TabView`: **Summary** · **Workouts** · **Progress** · Search (role). Start Workout is a
prominent action on Summary and Workouts — not a tab.

```text
┌─────────────────────────────┐
│ Summary                     │  large title
│ This week          24.6 km  │  hero number (rounded, tabular)
│ ▁▃▅▂▇▄▁  M T W T F S S      │  Swift Charts bars
│ ─ Recent ─────────────────  │
│ Morning Run     5.2 km  ›   │  plain list rows, no cards
│ Upper Body      42 min  ›   │
│        [ ▶ Start Workout ]  │  one prominent button (glassProminent, accent tint)
│  Summary Workouts Progress 🔍│  system tab bar (glass, automatic)
└─────────────────────────────┘
```

## Glass map

| Surface | Layer | Glass | Notes |
| --- | --- | --- | --- |
| Tab bar, nav bar, sheets | Functional | System | No overrides |
| Start Workout button | Functional | `.glassProminent`, accent tint | The one tinted action |
| Live workout controls (pause / lock / end) over the map | Functional | Custom, grouped in `GlassEffectContainer`, interactive | Morph: pause → resume + end |
| Metric tiles, history rows, charts | Content | **None** | Opaque / plain |

## Motion spec

| Element | Job | Spec | Reduced motion | Haptic |
| --- | --- | --- | --- | --- |
| Start → live workout | Continuity | Zoom transition from the button, spring 0.4, no bounce | Cross-fade | Impact medium |
| Pace / distance numerals | State | `.contentTransition(.numericText())` | Instant | — |
| Pause ⇄ resume + end | Relationship | Glass morph via `glassEffectID`, `.smooth` | Cross-fade | Selection |
| Workout complete ring | State (signature) | Trim animation, spring bounce 0.25 — once | Static filled ring | Success |
| List rows | — | None (frequent) | — | — |

## Key code

```swift
struct LiveWorkoutView: View {
    @State private var model: WorkoutModel
    @Namespace private var glass
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    var body: some View {
        ZStack(alignment: .bottom) {
            RouteMap(route: model.route).ignoresSafeArea()          // content layer

            VStack(spacing: 4) {
                Text(model.paceText)                       // e.g. "5:12", formatted by the model
                    .font(.system(size: 88, weight: .bold, design: .rounded))
                    .monospacedDigit()
                    .contentTransition(.numericText())
                    .minimumScaleFactor(0.5)
                Text("PACE /KM").font(.footnote.weight(.semibold)).foregroundStyle(.secondary)
            }
            .frame(maxWidth: .infinity)
            .padding(.vertical, 20)
            .background(.background)                                  // opaque: metrics are content
            .accessibilityElement(children: .ignore)
            .accessibilityLabel("Pace")
            .accessibilityValue(model.paceSpoken)
            .frame(maxHeight: .infinity, alignment: .top)

            controls.padding(.bottom, 24)
        }
        .animation(reduceMotion ? .easeOut(duration: 0.18) : .smooth, value: model.isPaused)
        .sensoryFeedback(.selection, trigger: model.isPaused)
    }

    private var controls: some View {
        GlassEffectContainer(spacing: 16) {
            HStack(spacing: 16) {
                if model.isPaused {
                    Button("End", systemImage: "stop.fill", role: .destructive) { model.end() }
                        .labelStyle(.iconOnly).frame(width: 64, height: 64)
                        .glassEffect(.regular.interactive(), in: .circle)
                        .glassEffectID("end", in: glass)
                }
                Button(model.isPaused ? "Resume" : "Pause",
                       systemImage: model.isPaused ? "play.fill" : "pause.fill") { model.togglePause() }
                    .labelStyle(.iconOnly).font(.title2).frame(width: 80, height: 80)
                    .glassEffect(.regular.tint(model.isPaused ? .accentColor : nil).interactive(), in: .circle)
                    .glassEffectID("primary", in: glass)
            }
        }
    }
}
```

If the user needs a version below iOS 26, the controls use `.background(.regularMaterial, in: .circle)` behind
`if #available(iOS 26, *)` (pattern in `references/liquid-glass.md`).

## Correct vs. incorrect here

| Incorrect | Correct |
| --- | --- |
| Metric tiles as glass cards over the map | Opaque metric panel; glass only on the three controls |
| Custom gradient tab bar with a center "+" | System tab bar; Start is a button |
| Confetti on every lap | One completion animation per workout |
| 34 pt thin-weight pace numeral | 88 pt bold rounded, scales down only when needed |
| Pause requires precise small tap | 80 pt target, haptic confirmation |

## Audit notes

Accessibility: numerals verified at AX sizes via `minimumScaleFactor`; VoiceOver reads metrics as
one element; controls labeled. Score is **Estimated** unless built and captured in the simulator.
