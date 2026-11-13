# Dark and Light Appearance

Both appearances are first-class. Follow the system setting; don't add an in-app appearance
switch on Apple platforms unless the product has a real reason (e.g. a reading app). On the web
an optional light/dark/system control is acceptable.

## Principles

- **Dark is not inverted light.** It is a separate set of values tuned for low-light comfort.
- **Elevation gets lighter in dark mode** (base → elevated surfaces step up in brightness);
  shadows do little on dark backgrounds.
- **Soften extremes where text is long**: off-white text on true black reduces halation for
  reading; pure white for short labels is fine.
- **Accents get brighter and slightly less saturated in dark mode** to hold contrast.
- **Check both** for every screen, every state, every image and icon.

## Surface ladder

| Level | Light | Dark | Use |
| --- | --- | --- | --- |
| Base | `#FFFFFF` / grouped `#F2F2F7` | `#000000` | Screen background |
| Raised | `#FFFFFF` on grouped (or `#F2F2F7` on white) | `#1C1C1E` | Groups, cards |
| Elevated | `#FFFFFF` + shadow | `#2C2C2E` | Sheets, popovers, menus |
| Higher | — | `#3A3A3C` | Controls on elevated surfaces |

True black base suits OLED phones; on desktop web and large displays a very dark gray base
(`#0B0B0C`–`#161618`) is often more comfortable. State the choice.

## Implementation

SwiftUI/UIKit: semantic colors (`Color(.systemBackground)`, `.primary`, `.secondary`), asset
catalog colors with Any/Dark (+ High Contrast) variants. Preview both:

```swift
#Preview("Dark") { ContentView().preferredColorScheme(.dark) }
```

Web:

```css
:root { color-scheme: light dark;
  --background: light-dark(#ffffff, #000000);
  --surface: light-dark(#f2f2f7, #1c1c1e);
  --label: light-dark(#000000, #ffffff);
  --label-secondary: light-dark(#5c5c61, #a1a1a8);
  --accent: light-dark(#0066db, #3b9bff);
}
/* Optional manual override */
:root[data-theme="light"] { color-scheme: light; }
:root[data-theme="dark"]  { color-scheme: dark; }
```

`light-dark()` needs a modern browser; for older targets duplicate tokens under
`@media (prefers-color-scheme: dark)`. Set `<meta name="color-scheme" content="light dark">` to
avoid a white flash, and keep `theme-color` in sync.

Flutter: `ThemeData` + `darkTheme` with `ColorScheme`; `CupertinoDynamicColor` for Cupertino.
React Native: `useColorScheme()` + token maps; `PlatformColor('label')` / `DynamicColorIOS` for
native semantic colors on iOS.

## Images, icons, shadows

- Provide dark variants for illustrations and logos with dark ink; don't just dim photos.
- Symbols inherit label colors; avoid baked-in black icons.
- Shadows: lower opacity in light (4–16%), nearly irrelevant in dark — use surface steps and
  hairline borders (`rgb(255 255 255 / 0.08)`) instead.
- Charts and maps need dark palettes too.

## Glass across appearances

Native Liquid Glass adapts itself, including per-element light/dark switching based on what is
beneath. For web adaptations define both fills:

```css
--glass-fill: light-dark(rgb(255 255 255 / 0.68), rgb(30 30 32 / 0.72));
--glass-edge: light-dark(rgb(255 255 255 / 0.7), rgb(255 255 255 / 0.14));
```

Over photos/video, the surrounding appearance is irrelevant — the media decides. Use a light-on-
dark treatment with a dimming layer when the media is bright.

## Increased contrast variants

Provide higher-contrast values for accent, secondary labels, separators and borders
(asset-catalog High Contrast variants; `@media (prefers-contrast: more)`).

## Checks

- Contrast recomputed in both modes (accent-as-text is the usual failure in light; secondary
  labels in dark).
- No hard-coded white/black backgrounds or text.
- Transitions between appearances don't flash.
- Screenshots of key screens in both modes are part of validation.
