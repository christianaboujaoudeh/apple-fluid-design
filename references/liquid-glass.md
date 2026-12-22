# Liquid Glass

Liquid Glass is the adaptive material Apple introduced in 2025 (iOS/iPadOS/macOS 26) for the
**functional layer** — the controls and navigation that float above an app's content. It blurs
and lenses what is behind it, picks up color and light from it, adapts between light and dark
depending on the content beneath, and responds to touch. This file covers where it belongs, how to
implement it natively, and how to approximate it honestly elsewhere.

Primary sources to check for current details: Apple HIG *Materials*, *Color*, *Layout*; Apple
docs *Applying Liquid Glass to custom views*, *Landmarks: Building an app with Liquid Glass*;
WWDC25 *Meet Liquid Glass*, *Get to know the new design system*, *Build a SwiftUI app with the
new design*. For iOS/macOS 27, iPhone Duo and API versions: `references/apple-platforms-27.md`.

## 1. The two-layer model

```text
┌───────────────────────────────────────────┐
│ FUNCTIONAL LAYER — glass                   │ tab bar · toolbar · sidebar · sheet ·
│ floats, adapts, never holds primary content│ popover · menu · floating action
├───────────────────────────────────────────┤
│ CONTENT LAYER — never glass                │ text · images · lists · cards · media ·
│ opaque surfaces or standard materials      │ charts · app background
└───────────────────────────────────────────┘
```

- Content scrolls beneath the functional layer and stays visually dominant.
- If the content layer needs depth, use standard materials (ultra-thin … thick) or opaque
  elevated surfaces, not Liquid Glass.
- The one in-content exception Apple describes: a control (slider, toggle) may take on a glass
  look **only while being manipulated**. System controls do this for you.

## 2. Material hierarchy

| Level | Surface | Treatment |
| --- | --- | --- |
| 1 Floating controls | Toolbar buttons, tab bar, floating action, segmented control over media | Regular glass, interactive, small; groups merge in a container |
| 2 Navigation panes | Sidebar, inspector | Glass that becomes more opaque at large sizes so text on it stays legible; content extends under it |
| 3 Transient overlays | Sheets (partial height), popovers, menus, alerts | System-provided glass; full-height sheets become more opaque |
| 4 Content | Everything else | No Liquid Glass |

**Glass cannot sample glass.** Stacking glass on glass destroys the lensing and the hierarchy.
Neighboring glass shapes belong in one container (SwiftUI `GlassEffectContainer`, UIKit
`UIGlassContainerEffect`) so they share sampling and can merge and morph.

## 3. Variants

| Variant | Behavior | Use |
| --- | --- | --- |
| Regular | Blur + luminosity adjustment; adapts light/dark to background | Default for nearly everything, anything text-heavy, any busy background |
| Clear | Much more transparent, keeps the background prominent | Only small controls over rich media (photos, video, maps). Consider a dark dimming layer (Apple cites ~35%) when media is bright |
| Identity (`Glass.identity`) | No glass | Conditionally turning glass off, e.g. for a custom accessibility path |

## 4. Optical properties (what the material does — and what imitations must approximate)

- **Background sampling & blur** — content beneath is blurred and its luminosity adjusted so
  symbols on top stay legible.
- **Lensing / refraction** — light bends at the edges of the shape; the edges read thicker than
  the center. This is what separates Liquid Glass from a frosted blur.
- **Specular highlights** — a bright rim that responds to motion and interaction.
- **Adaptive tint** — no inherent color; it takes color from content. Small elements flip between
  light and dark appearance based on what is under them.
- **Interactivity** — on touch, interactive glass scales and illuminates from the touch point.
- **Fluid morphing** — grouped shapes merge, split and morph between states.

## 5. Strict rules

1. **Glass is for controls and navigation.** Glass on cards, list rows, page sections, or the
   app background is a defect.
2. **Use it sparingly.** System components already adopt it. Add custom glass only to the most
   important floating controls (mode budget: A=0, B=1–2, C=2–4 grouped, D layered chrome).
3. **Content stays dominant.** Extend rich content beneath bars and sidebars
   (`backgroundExtensionEffect()`) so the glass has something to reflect, rather than painting a
   solid bar background.
4. **Use scroll edge effects, not hard dividers or opaque bar backgrounds.** Content should fade
   and blur where it meets a bar.
5. **Color budget.** Labels and symbols on glass are monochrome by default. Tint the *background*
   of at most one or two primary actions per view (e.g. Done). Keep brand color in the content
   layer, where glass picks it up.
6. **Legibility at rest.** Check the resting scroll position *and* the worst case when colorful
   content scrolls underneath.
7. **Don't simulate it with blur alone.** On non-Apple platforms a blur is an *adaptation*. Call
   it "Apple-inspired translucent material" and keep it to the same few surfaces.
8. **Prefer native APIs** whenever the deployment target supports them, with an explicit fallback
   below it.
9. **Hit targets do not shrink** because a control is glass: 44×44 pt on touch, 28×28 pt default
   on macOS.
10. **Accessibility states read well**: Reduce Transparency (frostier/opaque), Increase Contrast
    (stronger fills and borders), Reduce Motion (less morphing and elastic motion). System glass
    handles these; custom imitations must implement them.

## 6. Native implementation (SwiftUI, iOS/iPadOS/macOS 26+)

Standard bars, tab views, sheets, popovers, menus and toolbars adopt the material automatically
when built with the iOS 26 SDK or later. **Start by removing code that fights it**: opaque
`toolbarBackground`, custom `UIBarAppearance` backgrounds, `presentationBackground` on partial
sheets, hand-built bottom bars.

```swift
// A floating control group over a map — grouped so the shapes share sampling and can morph.
struct MapControls: View {
    @Namespace private var glass
    @State private var showLayers = false

    var body: some View {
        GlassEffectContainer(spacing: 12) {
            VStack(spacing: 12) {
                Button { withAnimation(.smooth) { showLayers.toggle() } } label: {
                    Image(systemName: "square.3.layers.3d")
                        .frame(width: 44, height: 44)
                }
                .glassEffect(.regular.interactive(), in: .circle)
                .glassEffectID("layers", in: glass)

                if showLayers {
                    LayerPicker()
                        .padding(12)
                        .glassEffect(.regular, in: .rect(cornerRadius: 20))
                        .glassEffectID("picker", in: glass)
                }
            }
        }
        .accessibilityElement(children: .contain)
    }
}
```

Key APIs (verify against current docs; signatures evolve between OS releases):

| Need | SwiftUI | UIKit | AppKit |
| --- | --- | --- | --- |
| Glass on a custom view | `.glassEffect(_:in:)` with `.regular` / `.clear`, `.tint(_:)`, `.interactive()` | `UIGlassEffect` in `UIVisualEffectView` | `NSGlassEffectView` |
| Group / merge shapes | `GlassEffectContainer(spacing:)`, `.glassEffectUnion(id:namespace:)` | `UIGlassContainerEffect` | `NSGlassEffectContainerView` |
| Morph between states | `.glassEffectID(_:in:)` + `@Namespace` + animation | — | — |
| Glass buttons | `.buttonStyle(.glass)`, `.buttonStyle(.glassProminent)` | `UIButton.Configuration.glass()`, `.prominentGlass()` | — |
| Content under chrome | `.backgroundExtensionEffect()` | — | — |
| Tab bar behaviors | `.tabBarMinimizeBehavior(.onScrollDown)`, `.tabViewBottomAccessory { }`, `Tab(role: .search)` | `UITabBarController` (automatic) | — |
| Toolbar grouping | `ToolbarSpacer(.fixed / .flexible)`, `ToolbarItemGroup` | `UIBarButtonItem` groups | `NSToolbar` |

Implementation rules:

- Apply `.glassEffect` **after** layout and appearance modifiers (padding, frame, font).
- Use `.interactive()` only on things people touch.
- Morphing requires: same container, `glassEffectID` on each shape, a hierarchy change inside
  `withAnimation`.
- Give glass buttons a `.contentShape(...)` matching the glass so the whole shape is tappable.
- Many separate glass views each create their own backdrop pass. Group them, and never put glass
  on lazily repeated list content.
- Gate custom glass with `if #available(iOS 26, *)` and fall back to `.background(.regularMaterial,
  in: shape)` (or `.thinMaterial`) below it.
- **Do not raise an existing deployment target to avoid writing the fallback.** That is the user's
  decision. If the app supports anything below 26, put the gate in one shared modifier, as below.
  How to pick a minimum for a new app: `references/apple-platforms-27.md`.
- `UIDesignRequiresCompatibility` is not a way out: the system ignores it when you build for
  iOS/macOS 27 or later. Migrate instead.
- For a custom bar over scrolling content use `.safeAreaBar(edge:)`, which adds the scroll edge
  effect, rather than painting a background.

```swift
// Fallback-aware modifier for custom floating controls
extension View {
    @ViewBuilder func floatingGlass<S: Shape>(in shape: S) -> some View {
        if #available(iOS 26, macOS 26, *) {
            self.glassEffect(.regular.interactive(), in: shape)
        } else {
            self.background(.regularMaterial, in: shape)
                .overlay(shape.stroke(.white.opacity(0.2), lineWidth: 0.5))
        }
    }
}
```

## 7. Apple-inspired adaptation on other platforms

**Label it truthfully**: an approximation of the *idea* (translucent functional layer), not
Liquid Glass. Keep the same placement rules and budget. All numbers below are practical starting
points (author's judgment), except Apple's ~35% dimming layer.

| Property | Regular-like | Clear-like |
| --- | --- | --- |
| Backdrop blur | 20–32 px | 8–14 px |
| Fill | 65–78% of the surface color | 15–35% |
| Saturation | 1.4–1.8× | 1.2–1.5× |
| Edge | 0.5–1 px inner highlight (light top/left), hairline outer border | same, fainter |
| Shadow | soft, large radius, low opacity (separation, not elevation drama) | lighter |

### Web (CSS)

```css
:root {
  --glass-fill: color-mix(in srgb, var(--surface) 68%, transparent);
  --glass-edge: color-mix(in srgb, white 45%, transparent);
  --glass-border: color-mix(in srgb, var(--label) 10%, transparent);
}
.glass-bar {
  background: var(--glass-fill);
  -webkit-backdrop-filter: blur(24px) saturate(170%);
  backdrop-filter: blur(24px) saturate(170%);
  border: 0.5px solid var(--glass-border);
  box-shadow: inset 0 1px 0 var(--glass-edge), 0 8px 32px rgb(0 0 0 / 0.08);
}
/* Fallbacks are part of the component, not an afterthought */
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .glass-bar { background: var(--surface-elevated); }
}
@media (prefers-reduced-transparency: reduce) {   /* Chromium-based browsers only today */
  .glass-bar { background: var(--surface-elevated); backdrop-filter: none; -webkit-backdrop-filter: none; }
}
@media (prefers-contrast: more) {
  .glass-bar { background: var(--surface-elevated); border-color: var(--label); }
}
```

Scroll edge effect on the web — a soft mask where content meets a sticky bar, only when content
is actually underneath:

```css
.scroll-edge::after {
  content: ""; position: absolute; inset: 100% 0 auto; height: 24px; pointer-events: none;
  background: linear-gradient(var(--glass-fill), transparent);
  opacity: var(--scrolled, 0); transition: opacity 200ms ease;
}
```

**Selection on translucent bars.** Unlike native glass, a CSS material does not re-tint its
labels as content changes beneath it. Keep every label on it in the `label` color and show the
selected item with a fill and heavier weight — not accent-colored text. Check any pair with
`python scripts/contrast.py <text> <translucent fill>`. Measured on this skill's demo: accent text on a 68% white material is 4.5:1 over a plain page but 2.97:1 when accent-
colored chart marks scroll under it. For the same reason keep the dark fill at ≥ 70% opacity.

Performance: `backdrop-filter` re-blurs every frame anything behind it changes. Keep glass
regions few and small, avoid animating the blur radius on large areas, never put it on repeated
list items, and test on a mid-range Android phone. Lensing/refraction can be suggested with an
inner highlight gradient; true refraction via SVG displacement filters is expensive and
inconsistent across engines — reserve it for Mode D hero moments with a fallback.

### Flutter

`ClipRRect` → `BackdropFilter(filter: ImageFilter.blur(sigmaX: 20, sigmaY: 20))` → translucent
`DecoratedBox` with a hairline border. Use `MediaQuery.highContrastOf(context)` to switch to
opaque. Flutter has no reduce-transparency signal; read it natively through a platform channel
on iOS (`UIAccessibility.isReduceTransparencyEnabled`) or offer an in-app setting. On Android
prefer Material surfaces over imitation glass.

### React Native

`expo-blur` `BlurView` (or `@react-native-community/blur`) plus a translucent overlay. On
iOS 26 there are native-bridging packages (e.g. Expo's `expo-glass-effect`) that render the real
material — check availability and version before depending on them, and keep a `BlurView`
fallback. Read `AccessibilityInfo.isReduceTransparencyEnabled()`. Avoid blur on Android lists.

### Electron / Tauri (desktop web shells)

Prefer real window materials (Electron `vibrancy` on macOS, `backgroundMaterial` on Windows;
Tauri `window-vibrancy`) over CSS imitation; they respect system accessibility settings.

## 8. Glass transitions

- **Materialize, don't fade**: when a glass surface appears, animate scale (≈0.96→1) and opacity
  together, plus blur where cheap. Natively, morph with `glassEffectID`.
- Sheets grow out of their source control (`matchedTransitionSource` +
  `.navigationTransition(.zoom(sourceID:in:))`), so the relationship is visible.
- Reduce Motion: replace morphing with a cross-fade.

## 9. Light and dark

- In light mode, glass reads as a brighter lens with a defined bottom shadow; in dark mode, as a
  slightly lifted, dimmer lens with a stronger top highlight.
- Small native glass flips light/dark automatically with the content under it. Web imitations
  should at least follow `prefers-color-scheme`; for media-heavy screens, sample luminance (or
  assume dark over photos) and use a dimming layer.

## 10. Glass map template (Phase 4 output)

| Surface | Layer | Glass? | Variant | Tint | Fallback (old OS / reduced transparency / web) |
| --- | --- | --- | --- | --- | --- |
| Tab bar | Functional | System | Regular | None | System |
| Floating "Start" button | Functional | Custom | Regular, interactive | Accent (the one prominent action) | `.regularMaterial` / opaque accent |
| Workout cards | Content | **No** | — | — | Opaque elevated surface |
