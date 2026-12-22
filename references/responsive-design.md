# Responsive and Adaptive Design

Design for the space and input available, not for device names. The same functions exist at
every size; only arrangement changes.

## What adapts

| Dimension | Compact → Expanded |
| --- | --- |
| Navigation | Tab bar → sidebar; stack → split view |
| Columns | 1 → 2 → 3 (list / content / inspector) |
| Overlays | Full sheet → popover or side panel |
| Density | Touch sizes → slightly denser with pointer |
| Type | Fluid display sizes; body stays ≈ 17 px/pt (13 pt macOS) |
| Input | Touch (44 pt targets, no hover) → pointer + keyboard (hover, shortcuts, context menus) |
| Imagery | Cropped/art-directed per aspect ratio |

## Apple platforms

- Use `horizontalSizeClass`/`verticalSizeClass`, `NavigationSplitView`, `ViewThatFits`,
  `Grid`/`LazyVGrid(.adaptive)`, `containerRelativeFrame`, and `.tabViewStyle(.sidebarAdaptable)`.
- iPad windows are freely resizable, and so are iPhone apps built with the 27 SDK: test narrow,
  half and full widths. Never assume "iPad = regular" or "iPhone = portrait".
- Folding iPhone (iPhone Duo): `references/apple-platforms-27.md`.
- Support both orientations unless the task truly requires one.
- Landscape phone: compact height — collapse large titles, avoid tall fixed headers.
- Test Dynamic Type XS → AX5; at accessibility sizes switch horizontal stacks to vertical.

## Web

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
```

```css
/* Component-level adaptation */
.card-list { container-type: inline-size; }
@container (min-width: 520px) { .card { grid-template-columns: 120px 1fr; } }

/* Fluid spacing and safe areas */
.page { padding-inline: max(clamp(16px, 4vw, 40px), env(safe-area-inset-left));
        padding-bottom: calc(24px + env(safe-area-inset-bottom)); }

/* Dynamic viewport units: correct height with mobile browser chrome */
.app { min-height: 100dvh; }

/* Input-aware, not width-aware */
@media (hover: hover) and (pointer: fine) { .row:hover { background: var(--fill); } }
@media (pointer: coarse) { .icon-btn { min-width: 44px; min-height: 44px; } }
```

- Mobile-first CSS; add complexity as space grows.
- Never disable zoom (`user-scalable=no`, `maximum-scale=1`).
- Use `rem` for type and spacing so browser text-size settings work.
- Images: `srcset`/`sizes`, `aspect-ratio` to reserve space, lazy-load below the fold.
- Test widths: 320, 375, 430, 768, 1024, 1280, 1536+; and 200% zoom.

## Progressive Web Apps

A PWA should feel like an app without pretending to be a native one.

```json
{
  "name": "Example", "short_name": "Example", "display": "standalone",
  "start_url": "/", "scope": "/", "background_color": "#ffffff", "theme_color": "#ffffff",
  "icons": [
    { "src": "/icons/192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

```html
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#000000" media="(prefers-color-scheme: dark)">
<link rel="apple-touch-icon" href="/icons/apple-touch-icon-180.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
```

```css
@media (display-mode: standalone) {
  .install-banner { display: none; }
  .tabbar { padding-bottom: env(safe-area-inset-bottom); }   /* home indicator */
  body { overscroll-behavior-y: none; -webkit-tap-highlight-color: transparent; }
}
```

PWA realities to design around (verify current browser support before promising a feature):

- **In standalone mode there is no browser Back button** — every screen needs its own in-app
  back/close affordance.
- iOS installs via Share → Add to Home Screen; there is no install prompt event on iOS Safari.
  Offer a brief, dismissible hint, not a nag.
- No haptics on iOS Safari (`navigator.vibrate` unsupported). Web Push on iOS requires the app
  to be installed to the Home Screen (iOS 16.4+).
- `backdrop-filter` works but is costly on low-end Android; ship the opaque fallback.
- Offline: service worker with an app-shell cache, an explicit offline state, and queued actions
  with visible sync status.
- Avoid 300 ms tap delay and double-tap zoom on controls: `touch-action: manipulation`.
- Don't imitate the iOS status bar, Dynamic Island, or system dialogs.
- On Android the same PWA should not look like an iOS skin: keep your own brand system, respect
  the system back gesture, and avoid iOS-only idioms (e.g. edge-swipe-back emulation).

## Cross-platform frameworks

- **React Native**: `useWindowDimensions`, `useSafeAreaInsets`, `Platform.select` for
  convention differences; native navigation via `react-navigation` native stack / native tabs.
- **Flutter**: `LayoutBuilder`, `MediaQuery.sizeOf`, `SafeArea`, `NavigationBar` ↔
  `NavigationRail`; `.adaptive` constructors and `Theme.of(context).platform` for
  platform-specific behavior.

## Adaptive QA matrix

| Check | Compact | Medium | Expanded |
| --- | --- | --- | --- |
| Navigation reachable and current location visible | ☐ | ☐ | ☐ |
| No horizontal scroll, no clipped text | ☐ | ☐ | ☐ |
| Largest text size / 200% zoom | ☐ | ☐ | ☐ |
| Light and dark | ☐ | ☐ | ☐ |
| Touch and pointer/keyboard | ☐ | ☐ | ☐ |
| Safe areas / notches / home indicator | ☐ | ☐ | — |
