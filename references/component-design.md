# Component Design

## Order of preference

1. **System component, unmodified.**
2. System component, styled through its supported API (tint, style, shape, size).
3. Custom component that keeps system sizing, placement, behavior and accessibility.
4. Novel component — only for the product's signature moment, and only after 1–3 fail.

## Every component defines its states

Default · hover (pointer) · pressed · focused (keyboard) · selected · disabled · loading ·
error. A component without pressed and focus states is unfinished. Disabled = reduced opacity
(~40%) **and** non-interactive; never the only signal that something is wrong.

## Buttons

| Level | Look | Count |
| --- | --- | --- |
| Primary (prominent) | Filled accent / `.borderedProminent` / `.glassProminent` on floating chrome | One per view |
| Secondary | Tinted or gray fill (`.bordered`), or `.glass` on floating chrome | A few |
| Tertiary | Plain text / icon (`.borderless`) | As needed |
| Destructive | Red role; confirmation only if irreversible | Rare |

- Min height 44 pt on touch (50 pt reads well for full-width primary), 28–32 pt on macOS,
  ≥ 40 px on web for pointer, 44 px when touch is possible.
- Verb labels ("Add Workout"). Icon + text when space allows.
- Full-width primary buttons sit at the bottom on phones (thumb reach), inside the safe area.
- Loading: keep the button's size, swap the label for a spinner, disable repeat taps.

```swift
Button("Start Workout", systemImage: "play.fill") { start() }
    .buttonStyle(.borderedProminent).controlSize(.large).buttonBorderShape(.capsule)
```

```css
.btn { min-height: 44px; padding: 0 20px; border-radius: 999px; font: 600 var(--text-body)/1 inherit;
  background: var(--fill); color: var(--label); border: 0;
  transition: transform 120ms var(--ease-out), background-color 120ms; }
.btn--primary { background: var(--accent); color: white; }
.btn:active { transform: scale(0.97); }
.btn:focus-visible { outline: 3px solid color-mix(in srgb, var(--accent) 60%, transparent); outline-offset: 2px; }
.btn:disabled { opacity: 0.4; pointer-events: none; }
```

## Lists and rows

- Row anatomy: leading icon/thumbnail · title (+ subtitle) · trailing value/accessory (chevron
  for navigation, toggle, detail text).
- Min row height 44 pt; separators inset to align with text, none after the last row.
- Grouped inset sections with short headers and explanatory footers for settings/forms.
- Swipe actions, context menu, and edit mode for row operations.
- Web: rows are real `<a>`/`<button>` elements spanning the full width, hover fill, focus ring.

## Forms and inputs

- Label every field (visible label preferred over placeholder-only).
- Right keyboard and content type (`.keyboardType`, `.textContentType`, `inputmode`,
  `autocomplete`).
- Validate inline, explain how to fix; don't disable the submit button without saying why.
- Group related fields; one column on mobile; sensible defaults; pickers/menus over free text.
- Web inputs use ≥ 16px font to avoid iOS Safari zoom-on-focus.

## Bars

- **Navigation/toolbar**: title, back, ≤ 3 visible actions + More. Large title collapses on
  scroll. No opaque custom background; let the scroll edge effect work.
- **Bars never wrap.** On compact widths collapse actions to icon buttons (with accessible
  names) or a More menu; a toolbar that wraps to two rows doubles the chrome.
- **Tab bar**: 3–5 tabs, icon + short label, selected state by fill + accent. Don't add a center
  "+" as a tab; use a separate floating control or toolbar action.
- **Sidebar**: sections with headers, selection highlight, collapsible, icons at a consistent size.
- **Search**: one obvious entry; show recent/suggested before typing; results update as you type.

## Overlays

| Component | Use for | Notes |
| --- | --- | --- |
| Sheet | A focused sub-task or details | Detents, grabber, Cancel/Done; avoid stacking |
| Popover | Small contextual controls (iPad/Mac/web) | Anchored to trigger; becomes a sheet on compact |
| Menu | A list of actions/choices | Grows from the button; destructive items last, in red |
| Alert / confirmation dialog | Critical info or irreversible confirmation | Specific title, verb buttons, Cancel |
| Toast / banner | Non-blocking confirmation with Undo | Auto-dismiss ≥ 4 s, pausable, announced to screen readers |
| Tooltip | Label for icon-only controls on pointer devices | Never essential info |

Web overlays: native `<dialog>` and the Popover API give focus trapping, Esc, and top-layer
behavior without a library.

## Status and feedback components

- Progress: determinate where possible; text for long operations ("3 of 12 uploaded").
- Badges: counts only when actionable; cap at "99+".
- Empty states: one line on what belongs here + one primary action; optional quiet symbol.
- Error states: what happened, what to do, a retry.
- Skeletons match final layout; no spinner-only screens for content that has known structure.

## Data display (dashboards)

- Lead with the number and its meaning (label, unit, comparison, time range).
- Charts: Swift Charts / a lightweight web chart lib; direct labels over legends; ≤ 5 series;
  accessible summary (`.accessibilityChartDescriptor`, table alternative on web).
- Web charts: text inside an SVG scales with its `viewBox` and becomes unreadable on phones.
  Put axis labels in HTML (or keep the SVG at 1:1 scale) and use
  `vector-effect: non-scaling-stroke` when the plot stretches.
- Tables: right-align numbers with tabular digits, sticky header, sortable columns, row hover,
  adequate row height (36–44).
- Density is fine; clutter is not: align everything, limit borders, use whitespace and
  hairlines rather than boxes.

## Consistency rules

- One radius scale, one spacing scale, one icon family, one elevation scale, one motion token set.
- Same component, same behavior everywhere. If two things look alike they must act alike.
- Build components from tokens only — no one-off hex values or magic numbers in component code.

## Token sheet template (Phase 3 output)

```text
Color:   background, surface, surface-elevated, label(3), separator, fill, accent, success, warning, danger — light/dark + contrast
Type:    styles used (name → size/leading/weight/tracking)
Space:   4 8 12 16 20 24 32 40 48 64
Radius:  control 10 · card 18 · sheet 32 · pill 999
Shadow:  1 / 2 / 3
Material: glass-bar, glass-control (+ opaque fallbacks)
Motion:  spring.snappy / default / sheet, ease.out, dur fast/base/slow
```
