# Liquid Glass Audit

Background and fixes: `references/liquid-glass.md`.

## Placement
- [ ] Every glass surface is navigation or a floating control (bar, sidebar, sheet, popover,
      menu, floating button).
- [ ] **No** glass or backdrop blur on cards, list rows, sections, or the app background.
- [ ] No glass stacked on glass; neighboring glass shapes share one container.
- [ ] Count of custom glass surfaces per screen is within the mode budget (A 0 · B 1–2 ·
      C 2–4 grouped · D layered chrome).
- [ ] There is real content behind the glass (content extends under bars and sidebars).

## Variant and color
- [ ] Regular variant by default; clear only for small controls over rich media, with a dimming
      layer when the media is bright.
- [ ] Labels and symbols on glass are monochrome; at most one or two tinted primary actions.
- [ ] Brand color sits in the content layer, not on bars.
- [ ] No opaque or semi-opaque color painted behind system bars; scroll edge effect instead of
      hard dividers.

## Legibility
- [ ] Text and icons on glass checked over the lightest, darkest and busiest content that can
      scroll beneath — at rest and mid-scroll.
- [ ] Light and dark appearances both checked.
- [ ] No small or secondary-color text on clear or thin material.

## Native implementation (Apple platforms)
- [ ] System components used for bars, tabs, sheets, menus; code that overrides their materials
      removed (`toolbarBackground`, custom bar appearances, `presentationBackground`).
- [ ] Custom glass uses `glassEffect` / `UIGlassEffect` / `NSGlassEffectView`, applied after
      layout modifiers, grouped in a container.
- [ ] `.interactive()` only on touchable elements; hit area matches the glass shape.
- [ ] Morphs use `glassEffectID` + namespace + animation.
- [ ] `#available` gating with a material fallback if the app supports anything below 26.
- [ ] No reliance on `UIDesignRequiresCompatibility` (ignored when built for 27).
- [ ] No glass on lazily repeated content.

## Adaptation (web, PWA, Flutter, React Native)
- [ ] Described as Apple-inspired, not as Liquid Glass.
- [ ] One reusable material definition (fill, blur, saturation, edge highlight, shadow) — not
      blur alone.
- [ ] Fallback without `backdrop-filter`; opaque under reduced transparency; solid + border under
      increased contrast.
- [ ] Few and small blur regions; none inside scrolling lists; frame rate checked on a mid-range
      device or throttled profile.
- [ ] Labels on the material use the label color; selection is shown by fill and weight, not
      accent-colored text.
- [ ] Android builds use platform-appropriate surfaces instead of imitation iOS glass.

## Accessibility and motion
- [ ] Reduce Transparency, Increase Contrast and Reduce Motion each produce a good result.
- [ ] Targets are still ≥ 44 pt (touch) / 28 pt (macOS).
- [ ] Glass appearance and morph animations have a cross-fade alternative.

**Result:** pass · pass with notes · fail (any unchecked Placement or Legibility item is a fail).
