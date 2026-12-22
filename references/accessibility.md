# Accessibility

Accessibility failures are **Critical** findings in every review and cap the accessibility score.
Targets: WCAG 2.2 AA on the web; Apple's accessibility guidance on Apple platforms.

## The baseline (always)

| Area | Requirement |
| --- | --- |
| Text contrast | ≥ 4.5:1; ≥ 3:1 for large text (≥ 18 pt regular / 14 pt bold) |
| Non-text contrast | ≥ 3:1 for control boundaries, icons, focus rings, chart marks |
| Targets | 44×44 pt touch (Apple); WCAG 2.2 minimum 24×24 CSS px; 28×28 pt macOS default |
| Text scaling | Works at the largest Dynamic Type size / 200% zoom without loss |
| Color | Never the only carrier of meaning |
| Labels | Every control has an accessible name; images have alt text or are hidden if decorative |
| Focus | Visible, logical order, never trapped (except modal, with Esc) |
| Motion | Reduce Motion honored; no flashing > 3/s; auto-motion > 5 s can be paused |
| Transparency & contrast | Reduce Transparency and Increase Contrast honored |
| Structure | Headings, landmarks, lists expressed semantically |

## User settings to honor

| Setting | SwiftUI | Web | Flutter | React Native |
| --- | --- | --- | --- | --- |
| Reduce Motion | `\.accessibilityReduceMotion` | `prefers-reduced-motion` | `MediaQuery.disableAnimationsOf` | `AccessibilityInfo.isReduceMotionEnabled` / reanimated `useReducedMotion` |
| Reduce Transparency | `\.accessibilityReduceTransparency` | `prefers-reduced-transparency` (limited support) | platform channel | `AccessibilityInfo.isReduceTransparencyEnabled` (iOS) |
| Increase Contrast | `\.colorSchemeContrast` | `prefers-contrast: more` | `MediaQuery.highContrastOf` | — (iOS: `isDarkerSystemColorsEnabled` via native) |
| Text size | Dynamic Type (`\.dynamicTypeSize`) | rem units, zoom | `MediaQuery.textScalerOf` | `PixelRatio.getFontScale()` |
| Bold Text | `\.legibilityWeight` | — | `MediaQuery.boldTextOf` | `AccessibilityInfo.isBoldTextEnabled` |
| Differentiate Without Color | `\.accessibilityDifferentiateWithoutColor` | — | — | — |
| Dark / light | `\.colorScheme` | `prefers-color-scheme` | `MediaQuery.platformBrightnessOf` | `useColorScheme` |

System components and native Liquid Glass handle most of these automatically — another reason to
prefer them. Custom materials must implement each one.

## Screen readers

SwiftUI:

```swift
Button { toggleFavorite() } label: { Image(systemName: isFav ? "heart.fill" : "heart") }
    .accessibilityLabel(isFav ? "Remove from Favorites" : "Add to Favorites")

HStack { Text("Heart Rate"); Spacer(); Text("128 BPM") }
    .accessibilityElement(children: .combine)          // read as one item

Image("hero-decoration").accessibilityHidden(true)
RingView(progress: 0.7).accessibilityLabel("Move").accessibilityValue("70 percent")
SwipeCard().accessibilityAction(named: "Archive") { archive() }   // gesture alternative
```

Web: semantic elements first (`button`, `a`, `nav`, `main`, `h1–h6`, `label`, `dialog`); ARIA
only to fill gaps (`aria-label` on icon buttons, `aria-current="page"`, `aria-expanded`,
`aria-live="polite"` for toasts/status). A `div` with a click handler is a defect.

- Reading order matches visual order.
- Announce dynamic changes (toasts, validation, loading complete).
- Group related text into one element; don't make users swipe through fragments.
- Custom gestures have accessible actions.

## Keyboard (macOS, iPad, web)

Everything reachable and operable; visible focus (`:focus-visible`, 3:1 contrast, ≥ 2 px);
Esc closes; focus moves into an opened overlay and returns to the trigger on close; skip link
on content-heavy web pages.

## Glass and materials — specific risks

- Text on translucent surfaces changes contrast as content scrolls. Test over the lightest,
  darkest and busiest content that can appear beneath.
- Custom/web glass: opaque fallback for reduced transparency; solid fill + visible border for
  increased contrast.
- Don't place small or secondary-color text on clear/thin materials.
- Glass shimmer and morphing are motion: tone down under Reduce Motion.

## Motion — specific risks

Vestibular triggers: large-area movement, parallax, zoom/scale of big surfaces, spinning,
scroll-jacking. Provide cross-fades instead. See `motion-principles.md`.

## Cognitive and content accessibility

- Plain language; consistent labels; one primary action.
- Errors are specific and recoverable; no time limits without extension.
- Don't require memory across screens; show context.
- Support right-to-left: use leading/trailing (logical properties on web), mirror directional
  icons.

## How to verify (and what counts as Verified)

| Check | Tool |
| --- | --- |
| Web page, first pass | `node scripts/inspect-web.mjs <url>`: contrast, targets, names, overflow, settings |
| Contrast | `python scripts/contrast.py <text> <background>`; DevTools; Xcode Accessibility Inspector |
| Screen reader | VoiceOver walk-through of the primary journey; Accessibility Inspector audit |
| Text size | Xcode Dynamic Type variants / Environment Overrides; browser zoom 200% |
| Reduced motion / transparency / contrast | Simulator Accessibility settings; DevTools Rendering → emulate CSS media features |
| Keyboard | Unplug the mouse: complete the primary journey |
| Automated web | axe / Lighthouse (catches roughly a third of issues; not sufficient alone) |

Contrast: `L = 0.2126R + 0.7152G + 0.0722B` with each channel linearized
(`c ≤ 0.04045 ? c/12.92 : ((c+0.055)/1.055)^2.4`); ratio `= (Llighter + 0.05) / (Ldarker + 0.05)`.
Compute it; don't eyeball it. A contrast claim from a screenshot alone is **Estimated**.
