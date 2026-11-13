# Accessibility Audit

Background and fixes: `references/accessibility.md`. Any unchecked item in **Perceive** or
**Operate** is a Critical finding.

## Perceive
- [ ] Body and label text contrast ≥ 4.5:1; large text ≥ 3:1 — computed from real values, in
      light and dark.
- [ ] Control boundaries, icons, focus rings, chart marks ≥ 3:1.
- [ ] Text over images, materials or glass passes over the worst-case background.
- [ ] Nothing communicated by color alone (status has icon or text; charts have labels/shapes).
- [ ] Text scales to the largest Dynamic Type size / 200% zoom with no clipping, overlap or
      lost function; rows reflow vertically at accessibility sizes.
- [ ] Minimum text size respected (11 pt iOS, 10 pt macOS, ~12 px web).
- [ ] Images have alternative text or are hidden when decorative; media has captions.

## Operate
- [ ] Touch targets ≥ 44×44 pt with spacing (web minimum 24×24 CSS px; 44 when touch is likely).
- [ ] Every control has an accessible name that says what it does; state is exposed
      (selected, expanded, value).
- [ ] Screen-reader order matches visual order; related fragments are grouped.
- [ ] All functions work from the keyboard on macOS, iPad with keyboard, and web; focus is
      visible; no traps; Esc closes overlays; focus returns to the trigger.
- [ ] Custom gestures, drag-and-drop and swipe actions have alternatives (buttons, accessibility
      actions).
- [ ] No time limits without a way to extend; toasts stay long enough and are announced.

## Understand
- [ ] Plain-language labels; consistent naming for the same action.
- [ ] Form fields have visible labels; errors are specific, inline, and announced.
- [ ] Headings and landmarks structure the page (web) / navigation titles and section headers
      (native).
- [ ] Language set; right-to-left layouts mirror correctly.

## Adapt to settings
- [ ] Reduce Motion → cross-fades or instant changes; no parallax or auto-play.
- [ ] Reduce Transparency → opaque surfaces for any custom material.
- [ ] Increase Contrast → stronger text, borders and fills.
- [ ] Bold Text and Differentiate Without Color respected on Apple platforms.
- [ ] Dark and light appearances both pass the contrast checks.

## Evidence
```text
Contrast pairs measured:   <fg> on <bg> = N.N:1  (pass/fail)  …
Screen reader walk-through: done on <journey> | not possible here
Keyboard walk-through:      done | n/a | not possible here
Text-size test:             <size / zoom> — result
Settings emulated:          reduced motion ☐  reduced transparency ☐  increased contrast ☐
Automated scan:             <tool, result> | none
```

Automated tools find only a portion of issues; a clean scan is not a pass on its own.
