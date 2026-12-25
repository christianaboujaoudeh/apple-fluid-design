# Design Quality Score (100 points)

Score after inspecting the result. Mark each category **V** (verified by inspection or
measurement) or **E** (estimated from code or description). The overall label is *Verified* only
if every category is V; otherwise *Partly estimated* or *Estimated*.

**Below 85 with implementation and inspection tools available → refine and re-score** (up to
three cycles; then report what remains and why).

**Caps:** any open Critical accessibility failure caps the total at 69. Glass on the content
layer caps Liquid Glass at 7/15. Calling a non-native build "native Liquid Glass" caps Platform
consistency at 5/10.

## 1. Visual hierarchy — 15

| Pts | Check |
| --- | --- |
| 4 | One clear focal point per screen; passes the squint test |
| 3 | Exactly one prominent action per view; others visibly secondary |
| 3 | Content dominates; chrome is quiet |
| 3 | Grouping by proximity and alignment; no unnecessary boxes or nested cards |
| 2 | Empty, loading and error states keep the hierarchy |

## 2. Typography and spacing — 10

| Pts | Check |
| --- | --- |
| 3 | Consistent type scale; hierarchy from size + weight + color, ≤ 3 weights |
| 2 | Size-appropriate tracking and leading; readable line length |
| 3 | Spacing from one scale; consistent margins; aligned edges and baselines |
| 2 | Text scaling works to the largest size without clipping |

## 3. Apple design principles — 15

| Pts | Check |
| --- | --- |
| 3 | Purpose and simplicity: every element earns its place; common path first |
| 3 | Familiarity: system patterns, consistent behavior, clear wayfinding |
| 3 | Agency: undo, cancel, exits, no forced flows |
| 3 | Craft: consistent radii, icons, alignment; nothing arbitrary |
| 3 | Right mode; every technique (glass, motion, 3D…) justified by the project; passes the swap test |

## 4. Liquid Glass implementation — 15

| Pts | Check |
| --- | --- |
| 5 | Layer discipline: glass only on floating navigation and controls |
| 3 | Restraint and correct variant; within the mode's budget; no glass on glass |
| 3 | Legible over lightest, darkest and busiest content; color budget kept |
| 2 | Native API where available; grouped in containers; honest adaptation elsewhere |
| 2 | Fallbacks: older OS / no backdrop-filter / reduced transparency / increased contrast |

*No glass in the design:* award 15 if omitting it was the right call for the mode and platform
and system materials are not being fought; deduct if opaque custom chrome replaced system bars
without reason.

## 5. Motion and interaction — 15

| Pts | Check |
| --- | --- |
| 4 | Every animation has a job; none on high-frequency actions without need |
| 3 | Immediate feedback on press; all states present (hover, pressed, focus, disabled) |
| 3 | Interruptible, spatially consistent transitions; springs with no unearned bounce |
| 3 | Reduced-motion path implemented |
| 2 | Smooth (no dropped frames or layout shift); haptics meaningful where supported |

*Motion not inspected in a running build → this category is E at best.*

## 6. Platform consistency — 10

| Pts | Check |
| --- | --- |
| 4 | Navigation and components follow the target platform's conventions |
| 3 | Stack idioms and system components used; no needless dependencies |
| 3 | Adapts across sizes and inputs; honest about native vs. approximated |

## 7. Accessibility — 10

| Pts | Check |
| --- | --- |
| 3 | Contrast: text ≥ 4.5:1 (3:1 large), non-text ≥ 3:1 — measured |
| 2 | Targets ≥ 44 pt touch; visible focus; keyboard operable |
| 2 | Accessible names, roles, reading order; gesture alternatives |
| 2 | Text scaling; reduce motion / transparency / contrast honored |
| 1 | Meaning never by color alone |

## 8. Overall polish and consistency — 10

| Pts | Check |
| --- | --- |
| 3 | Light and dark both finished |
| 3 | Tokens used throughout; no one-off values; components consistent across screens |
| 2 | Real content, good copy, no placeholder text or broken images |
| 2 | Edge cases: long text, small and large screens, slow network |

## Score sheet

```text
Category                      Score   V/E   Notes
1 Visual hierarchy            __/15
2 Typography & spacing        __/10
3 Apple design principles     __/15
4 Liquid Glass                __/15
5 Motion & interaction        __/15
6 Platform consistency        __/10
7 Accessibility               __/10
8 Polish & consistency        __/10
TOTAL                         __/100  (Verified | Partly estimated | Estimated)
Evidence: <screens, sizes, appearances, settings inspected; tools used>
Not checked: <list>
Decision: ship | refine (cycle n of 3)
```

| Total | Reading |
| --- | --- |
| 93–100 | Exceptional |
| 85–92 | Ready |
| 70–84 | Refine |
| < 70 | Rework structure or direction |
