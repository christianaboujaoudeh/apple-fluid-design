# Human Interface Guidelines — working digest

An original summary of the conventions that matter most in practice. It is not a copy of
Apple's text and it ages: for anything release-specific, read the live page at
<https://developer.apple.com/design/human-interface-guidelines/> and cite it. If you state a rule
that is not here or on Apple's site, label it as judgment.

## Numbers worth memorizing

| Item | iOS / iPadOS | macOS |
| --- | --- | --- |
| Default body text | 17 pt | 13 pt |
| Minimum text | 11 pt | 10 pt |
| Hit target | 44×44 pt (minimum 28×28) | 28×28 pt (minimum 20×20) |
| Text contrast (WCAG AA) | 4.5:1; 3:1 for ≥18 pt or bold ≥14 pt | same |
| Non-text contrast | 3:1 for controls and meaningful graphics | same |

## iOS / iPadOS conventions

- **Tab bar** for top-level sections (about 3–5). Tabs navigate; they never trigger actions.
  Don't hide or disable tabs. On iPad the tab bar can adapt to a sidebar
  (`.tabViewStyle(.sidebarAdaptable)`).
- **Navigation stack** for hierarchy: push right, back at top-leading, edge-swipe back always works.
- **Toolbars** hold actions for the current view. One prominent action at most (Done, Save);
  overflow goes into the system overflow menu. Give every item a title as well as a symbol. Prefer symbols with clear meaning; use text when a symbol is
  ambiguous.
- **Search** gets a primary position when it matters: a search tab or a bottom-reachable field.
- **Sheets** for a single focused task. One at a time, grabber if resizable, swipe-to-dismiss plus
  an explicit close/cancel. Use detents (medium/large) for progressive disclosure.
- **Alerts** are rare and only for things people must know now. Destructive actions get a
  confirmation with Cancel; everything else gets Undo.
- **Lists**: grouped inset lists for settings and forms; swipe actions for row operations;
  context menus (long-press) duplicate, never solely hold, important actions.
- **Reach**: frequent controls in the lower half; respect safe areas, Dynamic Island and home
  indicator.
- **Launch**: instant, no splash ads, no permission prompts before context; delay sign-in.

## macOS conventions

- Every command lives in the **menu bar**, with standard shortcuts (⌘N, ⌘W, ⌘, for Settings…).
- **Sidebar + content (+ inspector)** via split views; sidebars are collapsible, at most two
  levels deep.
- Windows resize fluidly, remember size, support multiple windows and full screen.
- Some Macs have a touch display: no hover-only essentials (`references/apple-platforms-27.md`).
- Pointer feedback on everything interactive; right-click context menus; full keyboard access.
- Denser layout than iOS: 13 pt body, smaller controls, more visible at once.
- Settings open in a dedicated Settings window from the app menu.

## Components — choose the system one

| Need | Use | Avoid |
| --- | --- | --- |
| Choose 1 of 2–5 views | Segmented control | Custom pill tabs with different behavior |
| On/off | Toggle (iOS), checkbox (macOS) | Toggle that triggers navigation |
| Pick from a list | Menu / picker | Full-screen custom pickers for 4 options |
| Secondary actions | Pull-down or context menu | Row of six icon buttons |
| Progress | Determinate bar when measurable; spinner when not | Blocking full-screen spinners |
| Status | Inline text/badge near the thing | Alert |

## Patterns

- **Feedback** in place: status, completion, warning, error. Validate inline as people type or
  on blur, not only on submit.
- **Loading**: show structure immediately (placeholders/skeleton), keep the interface usable,
  never block for decorative reasons.
- **Onboarding**: teach through use; ask permissions in context with a clear reason.
- **Data entry**: choices over typing, correct keyboard type, sensible defaults, autofill.
- **Writing**: title-style capitalization for buttons and titles on Apple platforms; plain
  language; errors say what happened and what to do next.
- **Generative AI features**: disclose, set expectations, allow refine/revert, ask before
  irreversible actions.

## Icons and symbols

- On Apple platforms use SF Symbols: they match text weight and scale with Dynamic Type.
- One icon family, one weight, optically aligned. Filled variants for selected tabs.
- Outside Apple platforms, SF Symbols are **not licensed** for use; choose an open set (e.g.
  Lucide, Phosphor) and match stroke weight to the text.

## Branding and legal care

- Don't recreate Apple marks or system-provided buttons (Apple Pay, Sign in with Apple): use
  the official APIs/assets.
- SF Pro and other Apple fonts are licensed for Apple-platform app UI only. On the web use the
  system font stack (`-apple-system, system-ui, …`) which resolves to the user's own installed
  system font; do not self-host SF.
