# Apple Platforms 27 — what changed

Read this for any native Apple build. It covers the iOS, iPadOS and macOS 27 releases, iPhone Duo
and touch on the Mac. Checked against Apple's documentation on 2026-12-22. Swift here was not
compiled. Confirm a signature on its page before relying on it.

**Reading Apple's docs from an agent:** add `.md` to a documentation or HIG address to get plain
Markdown with availability data, for example
`https://developer.apple.com/documentation/swiftui/arrangementview.md`. Do this instead of
guessing an API name or version. "What's new" lives at `/documentation/updates/swiftui.md` and
`/documentation/updates/uikit.md`.

## Consequences of building with the 27 SDK

| Change | What to do |
| --- | --- |
| `UIDesignRequiresCompatibility` is **ignored** when you build for 27 | The old look is no longer available. Plan the Liquid Glass migration; never suggest the key as a way out |
| UIKit apps **must** use the scene-based life cycle or they fail to launch | Check for `UIApplicationSceneManifest` / a `UIWindowSceneDelegate` before anything visual |
| People can resize iPhone apps, for example in iPhone Mirroring on the Mac | Lay out from the container and size classes. Never from `UIScreen.main.bounds`, device idiom or orientation |
| `@State` is implemented as a macro | Mostly source compatible. If a migration breaks in an `init`, look here first |

## Choosing the minimum OS

1. An existing app keeps its deployment target. Raising it is the user's decision.
2. A new app with no stated minimum: assume the previous major version (26), say so, and gate
   27 APIs. Glass itself then needs no fallback; anything lower does
   (`references/liquid-glass.md`).
3. Put each gate in one shared modifier, not at every call site.

## New system behavior to use before building your own

| Need | API | From |
| --- | --- | --- |
| Keep key toolbar actions visible as space shrinks | `.visibilityPriority(.high)` on toolbar content | iOS 27, macOS 26.1 |
| Always-secondary actions | `ToolbarOverflowMenu { }` | iOS 27 |
| Item pinned to the trailing edge (overflows only while search is active and space runs out) | `ToolbarItem(placement: .topBarPinnedTrailing)` | iOS 27 |
| Navigation bar that recedes on scroll | `.toolbarMinimizationBehavior(.onScrollDown, for: .navigationBar)` | 27 |
| One emphasized tab, set apart at the trailing end | `Tab(role: .prominent)`; one per tab bar, still a destination and not an action | 27 |
| Reorder in any list, stack or grid | `.reorderable()` with `.reorderContainer(for:isEnabled:move:)` | 27 |
| Swipe actions outside `List` | `.swipeActions(…)` with `.swipeActionsContainer()` | 27 |
| Sheet that fades in instead of sliding | `.navigationTransition(.crossFade)` | iOS 27 |
| Custom bar with a correct scroll edge effect | `.safeAreaBar(edge:)`, instead of `safeAreaInset` plus a painted background | 26 |

The user can also pick a preferred look for Liquid Glass in system settings. System components
follow it. Test custom glass under each look, along with Reduce Transparency and Increase Contrast.

## iPhone Duo (folding iPhone)

Outer display: compact width, and wider and shorter than other iPhones. Inner display: regular
width. It is still an iPhone: iOS conventions apply, with no separate design per pose.

**Rules**

1. **Design two layouts, compact and regular.** Size classes cover the poses. Show one more level
   of hierarchy on the inner display (list, then list + detail), never different features.
2. **Let bars move to the side.** On the outer display, and on the inner one in landscape, the
   system stacks toolbar and tab bar vertically along an edge. This works only for bars supplied
   by `NavigationStack`, `NavigationSplitView`, `TabView` and `.toolbar`. A hand-built bottom bar
   does not move.
3. **Content is then asymmetric.** Respect safe areas on both edges. In Split View the bars sit on
   each app's outer edge.
4. **Every toolbar item gets a title and a symbol** (`Label`). Text-only items stay horizontal, and
   overflow menus use the title. Group with `ToolbarItemGroup`; do not add manual spacing.
5. **Keep the fold clear.** Nothing important or tappable on the center line when half open. Use an
   even number of grid columns. Move as little as possible when it folds.
6. **Never lay out from the hinge angle.** `onHingeChange` is for input, such as a game or an
   animation. Layout uses `ArrangementView` or reserved regions.

```swift
// Two related views: side by side or stacked, and split around the fold when half open.
// iOS 27.1+. Keep navigation outside it, and do not nest it in a scroll view or split view.
if #available(iOS 27.1, *) {
    ArrangementView { NowPlaying() } secondary: { Lyrics() }
        .arrangementViewStyle(.split)
} else {
    ViewThatFits(in: .horizontal) {
        HStack { NowPlaying(); Lyrics() }
        VStack { NowPlaying(); Lyrics() }
    }
}
```

- `.overlay` layers controls over media while flat and separates them when folded.
- `.split` hides the secondary view when the device is closed in landscape, so never put the only
  copy of a control there.
- Custom layouts: `GeometryProxy.reservedRegions(kind:)` with `.division` (the fold) or
  `.occlusion` (cameras, Dynamic Island).
- Cramped bars: `.toolbarVerticalCompressionBehavior(.prefersTabBar)` for browsing,
  `.prefersToolbarItems` for task screens.

**Check** in Xcode's Device Hub: closed, open and half open, in both orientations, and in Split
View on either side.

## Touch on the Mac

Some Macs now have a touch display. Touch there is a **secondary** input, used briefly.

- Keep Mac density and control sizes. Do not switch to 44 pt iPad sizing; enlarge the tappable
  area, not the drawing.
- Nothing may be touch-only, and nothing essential may be hover-only. Reveal essential hover
  controls on tap, and repeat them in a context menu (touch and hold).
- A tap on a hidden control's location reveals it first. Only a second tap activates it.
- The same principle on the web (this skill's judgment, not Apple's): test with `any-pointer: coarse`, not only `pointer: coarse`,
  because a laptop with a mouse may also have a touch screen.
