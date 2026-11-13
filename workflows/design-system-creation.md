# Workflow: Design System Creation

Use when asked for tokens, a component library, a theme, or a style guide.

## 1. Scope
Brief and mode as usual. Establish what the system must serve: one app or several, which
platforms, existing brand constraints. If a codebase exists, inventory every color, font size,
radius and spacing value in use — the duplicates are the argument for tokens.

## 2. Foundations (tokens)
Read `references/typography.md`, `references/color-and-materials.md`,
`references/dark-and-light-modes.md`, `references/navigation-and-layout.md`.

Three tiers:
1. **Primitive** — raw values (`blue-600`, `space-4`). Never used in components directly.
2. **Semantic** — roles (`accent`, `label-secondary`, `surface-elevated`, `space-group`).
3. **Component** — only when a component needs its own knob (`button-height`).

Define: color roles (light / dark / high-contrast, with contrast ratios), type styles, spacing
scale, radius scale, elevation, materials (glass + opaque fallback), motion tokens, breakpoints.

## 3. Components
Read `references/component-design.md`. For each: purpose, anatomy, variants, sizes, all states,
accessibility notes, do/don't. Start with the smallest set that covers the product: button,
text field, list row, navigation bars, sheet/dialog, menu, toggle/segmented control, card (if
justified), toast, empty/loading/error.

## 4. Platform encoding

| Platform | Encoding |
| --- | --- |
| SwiftUI | Asset-catalog colors, `Font` text styles, `ButtonStyle`/`ViewModifier`s, an `enum Theme` namespace |
| Web | CSS custom properties (`:root`, `light-dark()`), optional Tailwind theme or JSON tokens |
| Flutter | `ThemeData` + `ThemeExtension` |
| React Native | Typed token object + `useColorScheme` |

One source of truth; generate the others when several platforms are involved.

## 5. Rules of use
Document the glass, motion and color budgets from the chosen mode
(`references/design-modes.md`), plus the anti-patterns from `references/design-philosophy.md`.
A system without usage rules produces the generic look this skill exists to prevent.

## 6. Prove it
Build one real screen using only system tokens and components. Any literal value you needed is a
missing token. Validate visually, then run `checklists/design-quality.md` and
`checklists/accessibility-audit.md`.
