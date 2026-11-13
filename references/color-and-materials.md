# Color and Materials

## Color roles, not color values

Name colors by what they mean; give each a light, dark and increased-contrast value.

| Role | Purpose | Apple-platform equivalent |
| --- | --- | --- |
| `background` | Base canvas | `systemBackground` / `systemGroupedBackground` |
| `surface` | Grouped content, cards | `secondarySystemBackground` / `secondarySystemGroupedBackground` |
| `surface-elevated` | Sheets, popovers, opaque fallback for glass | `tertiarySystemBackground` |
| `label` | Primary text | `label` |
| `label-secondary` / `-tertiary` | Supporting text, placeholders | `secondaryLabel`, `tertiaryLabel` |
| `separator` | Hairlines | `separator` |
| `fill` | Control backgrounds (search fields, chips) | `systemFill` family |
| `accent` | Interactive emphasis, selection, the primary action | App tint / `AccentColor` |
| `success` / `warning` / `danger` | Status only | `systemGreen`, `systemOrange`/`Yellow`, `systemRed` |

On Apple platforms **use the semantic system colors directly** — they adapt to appearance,
contrast settings and materials. Don't hard-code their hex values.

## Starter palette for web and cross-platform

Neutral, system-like; replace the accent with the brand's. Contrast ratios are computed against
the same-mode `background`.

| Token | Light | Dark |
| --- | --- | --- |
| `--background` | `#FFFFFF` | `#000000` |
| `--background-grouped` | `#F2F2F7` | `#000000` |
| `--surface` | `#FFFFFF` on grouped / `#F2F2F7` on plain | `#1C1C1E` |
| `--surface-elevated` | `#FFFFFF` | `#2C2C2E` |
| `--label` | `#000000` (21:1) | `#FFFFFF` (21:1) |
| `--label-secondary` | `#5C5C61` (≈6.7:1) | `#A1A1A8` (≈8:1) |
| `--label-tertiary` | `#8A8A8F` (≈3.4:1 — non-essential text only) | `#6C6C72` (≈4.0:1) |
| `--separator` | `rgb(60 60 67 / 0.18)` | `rgb(84 84 88 / 0.6)` |
| `--fill` | `rgb(120 120 128 / 0.12)` | `rgb(120 120 128 / 0.24)` |
| `--accent` | `#0066DB` (≈5.4:1 as text) | `#3B9BFF` (≈7:1) |
| `--danger` | `#D70015` | `#FF6961` |
| `--success` | `#1E7F34` | `#30D158` |

These are author-chosen values tuned for AA contrast, in the spirit of the system palette —
not Apple's exact system colors (several of Apple's default system tints do not reach 4.5:1 as
small text on white). Always recompute contrast when you change a value.

## Using color

- **One accent, one meaning.** Accent = interactive/selected/primary. Don't also use it for
  decoration or headings.
- **Status colors are reserved** for status and always paired with an icon or text.
- **Roughly 80/15/5**: neutrals / secondary neutrals and fills / accent and status.
- **Brand color belongs mostly in the content layer** (imagery, illustrations, charts, a hero
  header). Controls stay neutral so glass and bars stay calm above it.
- **Gradients need a reason**: representing data, light, depth of real imagery, or a brand asset.
  Never as a default background filler.
- Charts: distinguishable by more than hue (shape, label, pattern); check color-blind safety.
- Wide gamut (Display P3) for vivid accents on capable displays with an sRGB fallback
  (`@media (color-gamut: p3)` / `color(display-p3 …)`).

## Elevation without glass

Content-layer depth comes from surface color steps, hairline separators, and soft shadow — not
blur.

```css
--shadow-1: 0 1px 2px rgb(0 0 0 / 0.04), 0 1px 1px rgb(0 0 0 / 0.03);   /* resting card */
--shadow-2: 0 4px 16px rgb(0 0 0 / 0.08);                               /* raised / hover */
--shadow-3: 0 16px 48px rgb(0 0 0 / 0.16);                              /* sheet / popover */
```

In dark mode, elevation is shown mainly by a **lighter surface**, not a darker shadow.

## Standard materials (content-layer translucency)

| Material | Character | Use |
| --- | --- | --- |
| Ultra-thin / thin | Most context visible, least contrast | Small overlays on imagery (captions, badges) |
| Regular | Balanced | Default for overlays below iOS 26; glass fallback |
| Thick | Most contrast | Text-heavy overlays |

- Choose by purpose, not by the tint they happen to show.
- Put **vibrant** foregrounds on materials (`.foregroundStyle(.secondary)` inside a material
  adapts automatically). Avoid the faintest label levels on thin materials.
- macOS adds purpose-named materials (sidebar, menu, popover, HUD…) through
  `NSVisualEffectView`; pick the semantic one.
- Liquid Glass (functional layer) is a separate system: see `liquid-glass.md`.

## Shape and radius

- Concentric corners: inner radius = outer radius − padding. Nested shapes share a center of
  curvature.
- Radius scales with size: small controls 8–12, cards 16–20, sheets 28–38, capsules for
  pill controls. Use continuous corners on Apple platforms (`RoundedRectangle(cornerRadius:,
  style: .continuous)`; SwiftUI's `.rect(cornerRadius:)` is continuous by default; iOS 26 adds
  `ConcentricRectangle`).
- One radius scale per product; don't mix sharp and very round without intent.

## Iconography

- One family, consistent stroke weight matching adjacent text weight, optical (not mathematical)
  centering, same visual size across different shapes.
- Icon + label for anything not universally understood. Icon-only buttons need an accessibility
  label and, on pointer devices, a tooltip.
