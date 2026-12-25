# Typography

## Principles

- **System font first for controls, navigation and tools.** SF (via text styles on Apple platforms,
  `system-ui` on the web) carries optical sizes, tracking tables and legibility tuning.
- **Everything else is a decision, not a default.** See "Choosing the voice" below.
- **Hierarchy is a set**: size + weight + leading + color together. Emphasize with weight before
  size. Two or three weights are enough.
- **Tracking depends on size.** Large text gets tighter (negative) tracking; small text slightly
  looser. One fixed `letter-spacing` is wrong somewhere.
- **Leading runs inverse to size.** Tight on display text, comfortable on body.
- **Text scales with the user's setting**, and layout scales with it.

## Choosing the voice

| Surface | Start from | Change it when |
| --- | --- | --- |
| Tools, dense data, frequent tasks (Mode A) | System font everywhere | Codes that mix O and 0: a fixed-width face for those codes only |
| Native app, Mode B | System text styles | Words are the lead element: the system serif (`design: .serif`) for the content. Friendly subject: `.rounded`. These are system designs, not custom fonts, so any mode may use them |
| Native app, Mode C or D | System for UI | A brand owns a display face |
| Website people choose to visit (shop, restaurant, brand, publication) | A licensed web face for headings, picked from the subject | The site is really a tool, or load time forbids it. Then say so |

Both a shop and a dense tool, like a parts catalogue? Use a web face for headings and the system font
for controls and tables, unless the web face reads as well at small sizes. In Mode D, display type can be
art direction on narrative surfaces; controls stay in the system font in every mode.

On the web, `system-ui` is a different font on each platform, so it gives a site no voice of its own.
`ui-rounded` and `ui-serif` resolve only in some browsers, mainly on Apple devices: never let the
design depend on them, and look at the fallback people will really see. For a web face, use one or
two weights in WOFF2, `font-display: swap`, a fallback of similar width, and check its license and
language coverage. Two different clients with the same typeface need a reason.

## iOS text styles (default "Large" size)

Use the semantic styles, not hard-coded sizes — they scale with Dynamic Type.

| Style | Size / leading (pt) | Default weight | Typical use |
| --- | --- | --- | --- |
| Large Title | 34 / 41 | Regular | Top-level screen titles |
| Title 1 | 28 / 34 | Regular | Section heroes |
| Title 2 | 22 / 28 | Regular | Card or group titles |
| Title 3 | 20 / 25 | Regular | Sub-sections |
| Headline | 17 / 22 | Semibold | Row titles, emphasis |
| Body | 17 / 22 | Regular | Main text |
| Callout | 16 / 21 | Regular | Secondary text |
| Subheadline | 15 / 20 | Regular | Supporting labels |
| Footnote | 13 / 18 | Regular | Captions, metadata |
| Caption 1 | 12 / 16 | Regular | Small labels |
| Caption 2 | 11 / 13 | Regular | Smallest allowed |

macOS: body 13 pt, large title 26 pt, minimum 10 pt. Verify against the HIG Typography page
when exact values matter.

```swift
Text("Today").font(.largeTitle.bold())
Text(summary).font(.body).foregroundStyle(.secondary)
Text("128").font(.system(.title, design: .rounded, weight: .semibold)).monospacedDigit()
// Custom font that still scales:
Text("Headline").font(.custom("YourDisplayFace", size: 28, relativeTo: .title))
```

## Web scale (rem-based, fluid at the top end)

```css
:root {
  font-family: -apple-system, BlinkMacSystemFont, system-ui, "Segoe UI", Roboto, sans-serif;
  font-size: 100%;               /* respect the user's browser setting */
  line-height: 1.47;
  font-optical-sizing: auto;
  -webkit-font-smoothing: antialiased;
  --text-caption: 0.75rem;   /* 12 */
  --text-footnote: 0.8125rem;/* 13 */
  --text-subhead: 0.9375rem; /* 15 */
  --text-body: 1.0625rem;    /* 17 */
  --text-title3: 1.25rem;    /* 20 */
  --text-title2: 1.375rem;   /* 22 */
  --text-title1: 1.75rem;    /* 28 */
  --text-large: clamp(2.125rem, 1.6rem + 2vw, 3rem);
  --text-display: clamp(2.5rem, 1.5rem + 5vw, 5rem);  /* marketing / Mode C–D only */
}
.display { font-size: var(--text-display); line-height: 1.05; letter-spacing: -0.022em; font-weight: 600; }
.title1  { font-size: var(--text-title1); line-height: 1.2;  letter-spacing: -0.015em; font-weight: 600; }
.body    { font-size: var(--text-body);   line-height: 1.47; letter-spacing: -0.01em; }
.caption { font-size: var(--text-caption);line-height: 1.33; letter-spacing: 0; }
.numeric { font-variant-numeric: tabular-nums; }
```

Tracking values above are sensible approximations of SF's behavior, not Apple specifications.

## Rules of thumb

- Line length 45–75 characters for reading text; cap with `max-width: 65ch`.
- Left-align body text (start-align for RTL); center only short headings or empty states.
- Tabular/monospaced digits for numbers that change or align in columns.
- No light/thin weights below ~20 pt; no all-caps for more than a short label (add tracking if used).
- Secondary text uses the secondary label color, not a smaller size *and* lighter color *and*
  lighter weight at once.
- Truncation: prefer wrapping to two lines over truncating key information; test long
  translations.

## Dynamic Type / text scaling checks

- Test at the largest accessibility size (iOS AX5 ≈ 310% for body) and at 200% zoom on web.
- Rows switch from horizontal to vertical stacking when text is large
  (`ViewThatFits`, `dynamicTypeSize.isAccessibilitySize`, CSS wrap/container queries).
- Use `@ScaledMetric` for icon sizes and paddings that should follow text.
- Flutter: don't clamp `textScaler` below what users set; React Native: leave
  `allowFontScaling` on and test with `maxFontSizeMultiplier` only where layout truly breaks.
