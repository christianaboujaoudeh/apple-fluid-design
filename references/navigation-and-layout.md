# Navigation and Layout

## Choosing a navigation model (Phase 2)

| Product shape | Compact width (phone) | Regular width (tablet / desktop / wide web) |
| --- | --- | --- |
| 3–5 peer sections | Tab bar | Sidebar, or top tab bar on iPad |
| Deep hierarchy / many collections | Tab bar + stacks, or a list root | Sidebar + content (+ detail) split view |
| Single focused task (camera, timer, canvas) | Full-screen content + floating controls | Same, with inspector/panels |
| Document-based | Browser → document | Windows / tabs per document |
| Dashboard / data tool | Stacked summary → drill-down | Sidebar + grid + inspector |
| Linear flow (checkout, onboarding) | Stack with progress, one decision per step | Centered narrow column, same steps |

Rules:

- Flat beats deep: key destinations within one tap; most content within three.
- Tabs are destinations, not actions; a creation action is a toolbar or floating control.
- Modality (sheets, dialogs) is for self-contained tasks and always has an exit.
- State is preserved per tab and when the layout adapts between widths.
- Deep links and back behave predictably (web: real URLs, working browser Back).

## Information architecture steps

1. List user tasks by frequency and importance; the top three shape the root.
2. Group content by the user's mental model (objects they recognize), not the database.
3. Name sections for their contents ("Activity", "Library"), avoid vague "Home"/"More" where a
   specific name exists.
4. Write the screen list as a tree; mark each screen's single primary action.
5. Walk the three primary journeys and count taps; cut steps.

## Layout foundations

**Spacing scale (pt / px), 4-based:** 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.

- Related items sit closer than unrelated ones (8 within a group, 16–24 between groups, 32+
  between sections). Space, not boxes, is the first grouping tool.
- Standard margins: 16 pt on compact widths, 20–24 pt on larger phones/tablets, fluid on web
  (`clamp(16px, 4vw, 40px)`).
- Align to a small number of vertical edges; align text baselines across columns.
- Readable width: cap text columns (~65ch / ~672 pt) even on huge screens.

**Size classes / breakpoints** — key layout on available space, not device names:

| Class | Width | Typical layout |
| --- | --- | --- |
| Compact | < 600 | One column, tab bar |
| Medium | 600–1024 | Two columns or adaptive grid; sidebar may overlay |
| Expanded | > 1024 | Sidebar + content + optional inspector |

(Breakpoint numbers are conventions, not Apple values. SwiftUI: `horizontalSizeClass`,
`NavigationSplitView`, `ViewThatFits`; web: container queries first, media queries second.)

**Safe areas:** backgrounds and scrolling content extend edge to edge under bars; text and
controls stay inside safe areas. Web: `viewport-fit=cover` + `env(safe-area-inset-*)`.

**Edge-to-edge with floating chrome:** content scrolls beneath translucent bars; add content
insets so the last item can scroll clear of the tab bar or floating button.

## Visual hierarchy checklist

1. One dominant element per screen (title, hero number, primary image).
2. A clear second level (section headers or key actions).
3. Everything else quiet: secondary label color, regular weight.
4. One prominent button per view; other actions are plain/secondary.
5. Squint test: blur the screen — the order of importance should still be visible.

## Lists, grids and cards

- **Lists** for scannable homogeneous items, settings, anything with text. Default choice.
- **Grids** for visual items (photos, products, covers). Adaptive columns:
  `LazyVGrid(columns: [GridItem(.adaptive(minimum: 160), spacing: 16)])` /
  `grid-template-columns: repeat(auto-fill, minmax(160px, 1fr))`.
- **Cards** only when an item is a self-contained object with mixed content or its own actions.
  No cards inside cards; don't wrap whole page sections in cards on mobile — use grouped
  sections and spacing.
- Dashboards: a 12-column (expanded) / 4-column (compact) grid; widgets span whole columns;
  consistent heights per row; most important metric top-leading.

## Platform navigation code

```swift
// iPhone + iPad adaptive root
TabView(selection: $tab) {
    Tab("Summary", systemImage: "heart.text.square", value: .summary) { SummaryStack() }
    Tab("Workouts", systemImage: "figure.run", value: .workouts) { WorkoutsStack() }
    Tab(value: .search, role: .search) { SearchStack() }
}
.tabViewStyle(.sidebarAdaptable)

// macOS / iPad three-column
NavigationSplitView { Sidebar() } content: { ItemList() } detail: { Detail() }
```

```css
/* Web app shell: tab bar on compact, sidebar on expanded */
.app { display: grid; min-height: 100dvh; grid-template: "main" 1fr "tabs" auto / 1fr; }
@media (min-width: 1024px) {
  .app { grid-template: "side main" 1fr / 260px 1fr; }
  .tabs { display: none; } .sidebar { display: block; }
}
.tabs { position: sticky; bottom: 0; padding-bottom: env(safe-area-inset-bottom); }
```
