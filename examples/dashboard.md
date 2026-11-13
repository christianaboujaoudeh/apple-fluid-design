# Example: Analytics Dashboard with Liquid Glass (web)

**Prompt:** "Create a sophisticated analytics dashboard with Liquid Glass."
**Workflows:** `workflows/new-app-design.md` + `workflows/liquid-glass-implementation.md`

A runnable version of this example is in `examples/demo/dashboard.html` (single file, no
dependencies). It is the build that was rendered and audited in `evals/TEST-RESULTS.md`.

## First line of the answer

> This is a web build, so the material is an Apple-inspired translucent adaptation, not native
> Liquid Glass. I'll use it where Apple uses glass — on floating navigation and controls — and
> keep the data surfaces opaque so the numbers stay sharp.

## Brief

```text
Purpose:        Give a team lead the state of the business in ten seconds, then let them drill in.
Audience:       Managers and analysts; desktop first, phone for glances.
Platform:       Web (HTML/CSS/JS). Apple-inspired.
Primary tasks:  1 Read headline metrics  2 Change time range  3 Open a metric's detail
Complexity:     High data density
Mode:           B Premium for the summary; A for tables. (Density override: not C/D.)
Signature:      The revenue chart as hero; chrome floats above it.
```

## Glass map

| Surface | Layer | Glass? | Why |
| --- | --- | --- | --- |
| Floating top toolbar (title, range control, actions) | Functional | Yes — regular-like | Content scrolls beneath it |
| Bottom tab bar (compact width) | Functional | Yes | Same |
| Sidebar (expanded width) | Functional | Opaque `--surface` | Text-heavy; nothing scrolls behind it |
| Detail sheet / popover | Functional | Elevated opaque + scrim | Dense text needs full contrast |
| KPI tiles, charts, tables | Content | **No** | Data must be crisp; blur here is the classic mistake |

Custom glass count: 2 (within Mode B's budget). Something worth seeing sits behind it: the page
has a quiet tinted backdrop and the charts themselves scroll under the toolbar.

## Layout

```text
Expanded (≥1024)                                 Compact (<600)
┌────────┬──────────────────────────────────┐    ┌──────────────────────┐
│Sidebar │ ⟨ floating toolbar: 7D 30D 90D ⟩ │    │ ⟨ toolbar ⟩          │
│        │ ┌KPI┐ ┌KPI┐ ┌KPI┐ ┌KPI┐           │    │ ┌KPI┐ ┌KPI┐          │
│        │ ┌── Revenue chart ───┐ ┌─Top──┐   │    │ ┌KPI┐ ┌KPI┐          │
│        │ │                    │ │ list │   │    │ ┌─ Revenue chart ──┐ │
│        │ └────────────────────┘ └──────┘   │    │ ┌─ Top list ───────┐ │
│        │ ┌── Table ─────────────────────┐  │    │ ⟨ tab bar ⟩          │
└────────┴──────────────────────────────────┘    └──────────────────────┘
```

12-column grid on expanded, 2-column on compact; tiles are opaque `--surface` with a hairline
border in dark mode instead of a shadow.

## Motion spec

| Element | Job | Spec | Reduced motion |
| --- | --- | --- | --- |
| Range segmented control | Feedback + state | Selection pill slides, 220 ms ease-out | Instant |
| KPI values on range change | State | Cross-fade 160 ms, tabular digits | Same (opacity only) |
| Toolbar scroll edge | Relationship | Edge shadow/fade appears once content is beneath | Same |
| Buttons | Feedback | Scale 0.97 on press, 120 ms | Opacity only |
| Chart draw-in | — | None on refresh (frequent); a single 400 ms draw on first load | None |

## Correct vs. incorrect here

| Incorrect | Correct |
| --- | --- |
| Every widget a frosted card on a purple gradient mesh | Opaque tiles; glass on the toolbar and tab bar only |
| White 12 px text at 60% opacity on blur | `--label` / `--label-secondary` on opaque surfaces, measured ≥ 4.5:1 |
| Count-up animation on every number at every refresh | Quick cross-fade; numbers are for reading |
| Rainbow KPI icons | One accent; green/red only for deltas, with ▲▼ and a sign |
| "Built with Liquid Glass" | "Apple-inspired translucent toolbar" |

## Audit

See `evals/TEST-RESULTS.md` for the measured contrast values, the screenshots taken, and the
verified score of the demo build.
