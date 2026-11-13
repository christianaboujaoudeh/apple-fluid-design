# Changelog

Format: [Keep a Changelog](https://keepachangelog.com). Versioning: [SemVer](https://semver.org).

## [1.0.1] — 2026-11-13

### Changed
- After independent runs: custom glass must keep an availability fallback unless the user sets an
  iOS 26-only target (`references/liquid-glass.md`, Design Brief example in `SKILL.md`).
- Output contract now asks for a write-up sized to the request (about 150 lines of prose or fewer).
- `evals/TEST-RESULTS.md` now reports ten independent runs (five scenarios, with and without
  the skill).

## [1.0.0] — 2026-11-12

### Added
- `SKILL.md` with routing, the ten-phase workflow, Design Brief, and output contract.
- Design-mode engine (`references/design-modes.md`): Native & Functional, Premium, Expressive,
  Flagship, with signals, overrides and per-mode budgets.
- Fifteen references covering philosophy, HIG conventions, typography, color and materials,
  Liquid Glass, motion, springs, gestures, navigation and layout, components, responsive design
  and PWAs, accessibility, appearances, and platform guidance.
- Seven workflows and four checklists, including the 100-point quality rubric with
  verified/estimated scoring.
- Four worked examples and a runnable dashboard demo with screenshots.
- Evals: five scenario prompts with expectations and recorded results.

### Changed during testing (before release)
- Translucent bars on the web: selected items now use fill + weight instead of accent-colored
  text, after measuring 2.97:1 contrast with colorful content beneath; dark material fill raised
  to 72%; recommended fill range narrowed to 65–78%.
- Component guidance: bars must not wrap on compact widths; chart labels must not scale with the
  SVG viewBox.
- Liquid Glass audit: added a check for label color on adapted materials.
