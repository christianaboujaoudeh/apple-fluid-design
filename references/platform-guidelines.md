# Platform Guidelines

Identify the target stack first (from the request, then from the repository: `*.xcodeproj`,
`Package.swift`, `package.json` dependencies, `pubspec.yaml`, `app.json`). Then design within
what that stack can honestly do.

## Capability matrix

| Stack | Liquid Glass | Springs / gestures | Haptics | System a11y settings | Claim you may make |
| --- | --- | --- | --- | --- | --- |
| SwiftUI (iOS/iPadOS/macOS 26+) | Native | Native, interruptible | Yes (iOS) | Automatic | "Native Liquid Glass" |
| UIKit / AppKit 26+ | Native (`UIGlassEffect`, `NSGlassEffectView`) | Native | Yes (iOS) | Automatic | "Native Liquid Glass" |
| SwiftUI/UIKit < 26 | Materials only | Native | Yes | Automatic | "System materials" |
| Web / React / Next.js / Vue | CSS approximation | CSS, WAAPI, optional library | Android only (`vibrate`) | Media queries, partial | "Apple-inspired" |
| PWA | CSS approximation | Same as web | None on iOS | Media queries, partial | "Apple-inspired, installable" |
| React Native | Blur views; native glass only through a native module on iOS 26 | Reanimated + Gesture Handler | Yes via module | `AccessibilityInfo` | "Native components, Apple-inspired materials" unless a real glass module is used |
| Flutter | `BackdropFilter` approximation (Flutter draws its own UI) | Physics simulations | Basic (`HapticFeedback`) | `MediaQuery`, partial | "Apple-inspired (Cupertino-style)" |
| Electron / Tauri | Window vibrancy (real material) + CSS inside | Web | No | Mixed | "System window material + Apple-inspired UI" |

## SwiftUI (preferred for new Apple apps)

- Read `references/apple-platforms-27.md` first: SDK requirements, minimum OS, new toolbar and
  layout APIs, iPhone Duo, touch on the Mac.
- Structure: `TabView` / `NavigationSplitView` root, `NavigationStack` per tab, `.toolbar`,
  `.sheet`, `.searchable`, `List`/`Form`. These adopt the current system design for free.
- State: `@Observable` models, `@State`/`@Binding`/`@Environment`. Small views, extracted
  subviews; view modifiers for shared styling; a `Theme`/token namespace instead of literals.
- Availability: set the deployment target deliberately; wrap newer API in `if #available` with
  a real fallback. Tell the user which OS version a feature needs.
- Use SF Symbols, text styles, semantic colors, `@ScaledMetric`.
- Previews for light/dark, large text, and compact/regular widths.
- macOS: add `.commands` for menus/shortcuts, `Settings` scene, sidebar, window sizing; don't
  ship an iPhone layout stretched.

## UIKit / AppKit

- The scene-based life cycle is required when building with the 27 SDK.
- Use when the codebase is UIKit or you need control SwiftUI lacks (complex collection layouts,
  custom interruptible transitions, text systems).
- `UICollectionView` compositional layout + diffable data sources; `UISheetPresentationController`
  detents; `UIButton.Configuration`; `UIViewPropertyAnimator`; Auto Layout with layout margins
  and safe areas; `UIFontMetrics` for Dynamic Type; trait-based adaptivity.
- Mix with SwiftUI via `UIHostingController` / `UIViewRepresentable` rather than rewriting.

## Web (HTML/CSS/JS)

- Semantic HTML, CSS custom properties as the token layer, modern CSS first (grid, container
  queries, `:has`, `light-dark()`, View Transitions, Popover, `<dialog>`), each behind a
  sensible fallback when the browser target requires it.
- System font stack; never self-host Apple fonts or use SF Symbols assets.
- Dependencies: none for styling/transitions by default. Add a spring/gesture library only when
  interruption and velocity matter.
- Performance budget: LCP < 2.5 s, INP < 200 ms, CLS < 0.1; limit `backdrop-filter` surfaces.

### React

- Tokens as CSS variables consumed by CSS Modules / Tailwind theme / vanilla-extract — follow
  what the project already uses.
- Accessible primitives (Radix, React Aria, Base UI) when you need menus, dialogs, comboboxes;
  style them with your tokens. Don't hand-roll focus management.
- Motion: CSS first; `motion/react` for layout/shared-element/gesture work.

### Next.js

- Server Components for content, small Client Components for interaction/animation.
- `next/font` for any custom display face; `next/image` with sizes; `metadata`/`viewport`
  exports for `themeColor` and `colorScheme`; `app/manifest.ts` for PWA manifest.
- Avoid theme flash: set the theme attribute before paint (inline script or cookie).
- Route transitions: View Transitions API where available; don't block navigation on animation.

### Vue

- Tokens in CSS variables; `<Transition>`/`<TransitionGroup>`; composables for
  `prefers-reduced-motion` and color scheme (`@vueuse/core`: `usePreferredReducedMotion`,
  `usePreferredDark`); accessible primitives (Reka UI / Headless UI).

## React Native

- Use **native** navigation (React Navigation native stack; native bottom tabs) so transitions,
  back-swipe, large titles and — on iOS 26 — system bar materials are real.
- `react-native-reanimated` + `react-native-gesture-handler` for motion; `expo-haptics`;
  `react-native-safe-area-context`; `expo-blur` for translucent overlays; `expo-symbols` /
  `sf-symbols` packages render SF Symbols on iOS only — provide an Android icon set.
- Platform-aware: `Platform.OS`, `Platform.select`, `.ios.tsx` / `.android.tsx`. On Android
  follow Material conventions (system back, ripple, no iOS-style blur bars).
- Limitations to state: custom JS-drawn bars don't get system glass; blur on Android is costly;
  some iOS 26 APIs require specific Expo SDK / RN versions — check before promising.

## Flutter

- Flutter renders its own widgets: nothing is the real system component. Use `Cupertino*`
  widgets and `.adaptive` constructors on iOS, Material 3 on Android, with shared tokens via
  `ThemeExtension`.
- `CupertinoPageRoute` for iOS back-swipe; `CupertinoSliverNavigationBar` for large titles;
  `showCupertinoModalPopup` / `showModalBottomSheet` (with `showDragHandle`).
- Glass approximation with `BackdropFilter` on bars only; avoid in scrolling lists; check
  Impeller performance on older devices.
- Text scaling via `MediaQuery.textScalerOf`; semantics via `Semantics`; reduced motion via
  `MediaQuery.disableAnimationsOf`.
- State the limitation: Cupertino widgets may lag behind the newest iOS look.

## Dependency policy

Before adding a package ask: does the platform already do this? Is it maintained? What is its
size/perf cost? Would 30 lines of code do? Prefer what the project already has. List every
dependency you add and why.

## Honest-claims checklist

- [ ] Stated which parts are native system materials and which are approximations.
- [ ] No "identical to iOS" / "real Liquid Glass" for web, PWA, Flutter, or JS-drawn RN UI.
- [ ] No Apple fonts, SF Symbols, Apple logos, or recreated system UI (status bar, Dynamic
      Island, Apple Pay buttons) in non-Apple-platform builds.
- [ ] Minimum OS / browser versions for each advanced feature are named, with fallbacks.
