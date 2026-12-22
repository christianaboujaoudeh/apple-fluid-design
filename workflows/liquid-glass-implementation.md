# Workflow: Liquid Glass Implementation

Use when the request mentions Liquid Glass, glass, frosted, blur, translucency, or the iOS 26/27
design. Read `references/liquid-glass.md` first, plus `references/apple-platforms-27.md` for native.

## 1. Classify the platform
- **Native, iOS/iPadOS/macOS 26+ SDK** → real Liquid Glass.
- **Native, older deployment target** → Liquid Glass behind `#available`, materials fallback.
- **Web / PWA / Flutter / React Native / Electron** → Apple-inspired adaptation. Say so in the
  first lines of your answer.

## 2. Map the layers
List every surface on the affected screens and tag it Functional or Content. Produce the glass
map. Content-layer surfaces get **no glass**. If the user asked for "glass cards", explain the
rule in a sentence and offer the alternative: opaque elevated surfaces under glass chrome, or
rich content beneath floating controls. If they still want it, comply minimally, keep contrast
safe, and record the deviation in the audit.

## 3. Check the budget
Mode budget from `references/design-modes.md` (A: 0 custom · B: 1–2 · C: 2–4 grouped ·
D: layered chrome). Make sure something worth seeing is actually *behind* the glass; glass over a
flat background adds cost and no value.

## 4. Native path
1. Adopt system components; remove code that overrides system materials.
2. Extend content under bars and sidebars (`backgroundExtensionEffect`, safe-area handling).
3. Add custom glass only to the mapped controls: `glassEffect`, grouped in a
   `GlassEffectContainer`, `.interactive()` for touchable ones, `glassEffectID` for morphs.
4. Tint only the primary action.
5. Availability fallback for older OS versions.
6. Verify API names against current Apple documentation when unsure, and state the OS version
   each one needs.

## 5. Adaptation path
1. Build the material once as a reusable token set or component (fill, blur, saturation, edge,
   shadow).
2. Put the fallbacks inside it: no `backdrop-filter` support, reduced transparency, increased
   contrast, a low-end performance switch.
3. Apply to the mapped surfaces only. Add the scroll edge treatment.
4. Light and dark fills (`references/dark-and-light-modes.md`); dimming layer over bright media.

## 6. Validate
Render over the lightest, darkest and busiest content that can scroll beneath. Check text
contrast in each case (`scripts/contrast.py` gives the worst case for a translucent fill), both
appearances, the accessibility settings, and scrolling frame rate.
Run `checklists/liquid-glass-audit.md`.

A worked example: `examples/dashboard.md`.
