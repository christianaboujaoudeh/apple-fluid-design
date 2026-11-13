# Example: Productivity Web App (redesign, React)

**Prompt:** "Our task manager looks dated and cluttered. Redesign it — make it feel like Apple."
**Workflow:** `workflows/existing-app-redesign.md`

## Baseline audit (captured at 1280 and 375 px)

| Severity | Finding |
| --- | --- |
| Critical | Secondary text `#A0A0A0` on white = 2.6:1 (needs 4.5:1) |
| Critical | Icon-only row actions are `div`s: no keyboard access, no accessible name |
| High | Every task is a bordered, shadowed card inside a bordered column card |
| High | Four filled buttons in the header — no primary action |
| Medium | Six font sizes, five grays, three radii, none tokenized |
| Medium | Sidebar blur (`backdrop-filter`) over a flat white page: cost with nothing to show |
| Low | 300 ms `ease` fade-in on every task row at each render |

Baseline score: 58/100 (Verified from the rendered page and computed styles).

## Brief and decisions

```text
Purpose:        Capture and complete tasks quickly; plan the week.
Audience:       Knowledge workers, desktop-first, all-day use, keyboard-heavy.
Platform:       React + CSS Modules, existing codebase. Web — Apple-inspired, not native.
Mode:           B Premium (was an accidental C). Why: frequent, text-dense, speed matters.
Scope level:    Restructure visual hierarchy; keep information architecture and routes.
Kept:           Sidebar → list → detail layout, keyboard shortcuts, brand blue.
Signature:      The check-off: a crisp checkmark draw with the row settling out.
```

"Make it feel like Apple" is answered with clarity, type and restraint — not with glass.

## Changes, by reason

1. **Accessibility** — secondary text to `#5C5C61` (6.7:1); row actions become `<button>`s with
   `aria-label`, visible `:focus-visible` ring; 200% zoom reflow fixed.
2. **Hierarchy** — cards removed: tasks become list rows separated by inset hairlines; one
   primary button ("New Task"); other header actions move into a menu.
3. **System** — tokens for color roles, a 6-step type scale, 4-pt spacing, radii 10/18.
4. **Materials** — blur removed from the sidebar (opaque `--surface`). Translucent material
   kept on exactly one surface: the sticky list toolbar, because tasks scroll beneath it. The
   command palette uses an elevated opaque surface with a dimmed backdrop.
5. **Motion** — per-row fade-in deleted. Added: press states, check-off animation, View
   Transition between list and detail, all with reduced-motion paths.

## Key code

```css
.row { display: grid; grid-template-columns: 28px 1fr auto; align-items: center; gap: 12px;
  min-height: 44px; padding: 0 16px; border-radius: 10px; }
.row + .row { box-shadow: inset 0 0.5px 0 var(--separator); }
@media (hover: hover) { .row:hover { background: var(--fill); } }
.row:focus-visible { outline: 3px solid color-mix(in srgb, var(--accent) 60%, transparent); outline-offset: -3px; }

.check path { stroke-dasharray: 16; stroke-dashoffset: 16; transition: stroke-dashoffset 220ms var(--ease-out); }
.row[data-done="true"] .check path { stroke-dashoffset: 0; }
.row[data-done="true"] .title { color: var(--label-secondary); text-decoration: line-through;
  transition: color 220ms var(--ease-out); }

.toolbar { position: sticky; top: 0; background: var(--glass-fill);
  -webkit-backdrop-filter: blur(24px) saturate(170%); backdrop-filter: blur(24px) saturate(170%);
  box-shadow: inset 0 -0.5px 0 var(--separator); }
@media (prefers-reduced-transparency: reduce) { .toolbar { background: var(--surface-elevated); backdrop-filter: none; } }
@media (prefers-reduced-motion: reduce) { .check path, .row .title { transition: none; } }
```

```jsx
function TaskRow({ task, onToggle, onOpen }) {
  return (
    <li className={styles.row} data-done={task.done}>
      <button role="checkbox" aria-checked={task.done} aria-label={`Complete “${task.title}”`}
              className={styles.check} onClick={() => onToggle(task.id)}>
        <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
      </button>
      <button className={styles.title} onClick={() => onOpen(task.id)}>{task.title}</button>
      <time className={styles.due} dateTime={task.due}>{formatDue(task.due)}</time>
    </li>
  );
}
```

No new dependencies. The detail transition uses `document.startViewTransition` behind a feature
and reduced-motion check.

## Correct vs. incorrect here

| Incorrect | Correct |
| --- | --- |
| Frosted-glass task cards on a gradient | Plain rows on a quiet surface; one translucent toolbar |
| Animating every row on load | Animating only the row the user just changed |
| Switching to a self-hosted SF Pro | System font stack |
| Replacing the IA to look like Reminders | Keeping the product's own structure and shortcuts |

## Result

After: 91/100 — hierarchy 14, type/spacing 9, principles 14, glass 14, motion 13 (operated in
browser), platform 9, accessibility 9, polish 9. Verified at 375/768/1280, light and dark;
haptics n/a. Left alone on purpose: brand blue, sidebar structure, data model.
(Figures here illustrate the report format; a real run must measure its own.)
