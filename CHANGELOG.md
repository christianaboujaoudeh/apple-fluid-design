# Changelog

Format: [Keep a Changelog](https://keepachangelog.com). Versioning: [SemVer](https://semver.org).

## [1.3.0] — 2026-12-25

### Added
- `references/design-direction.md`: derives the look from evidence about the project, with a technique
  ledger (used, refused, why) and a swap test, so projects do not share a house style.
- `references/three-d.md`: a gate for 3D, five levels, a ceiling per design mode, behavior,
  accessibility, performance and failure rules, and which API fits which platform.
- Rules for moving 3D parts, a promised model that has not arrived, and "will it fit?" questions.
- A direction-only route for one or more clients.
- Eval scenarios 12–15: 3D that fits, 3D that should be refused, 3D nobody asked for, and two
  products that must not look alike.

### Changed
- Every technique starts at "no", including glass, motion and 3D. New-app and redesign workflows
  write the ledger, and the design score checks it.
- Typography: the system font is the default for controls and tools, not for every website. Choosing
  the voice is a decision per project.
- Everyday product pages are Mode B or C. Mode D is for launches.

### Fixed
- `scripts/inspect-web.mjs` failed readable text placed over a drawing. It now lists it as not measured.
- "Load 3–6 files" contradicted the workflows.

## [1.2.0] — 2026-12-22

### Added
- `references/apple-platforms-27.md`: iOS, iPadOS and macOS 27 requirements and APIs with the
  version each needs, iPhone Duo, touch on the Mac, and how to read Apple's docs as Markdown.
- `scripts/inspect-web.mjs`: renders a web page in nine configurations and measures it.
- `scripts/contrast.py`: WCAG contrast, including the worst case for translucent fills.
- `evals/test_scripts.py` with a page of planted defects; eval scenario 11 (iOS 27 migration).

### Fixed
- `UIDesignRequiresCompatibility` was described as a temporary migration crutch. The system ignores
  it when an app is built for 27 or later.
- Minimum-OS advice assumed iOS 26 was the newest release.

### Changed
- Web design reviews start with the inspector, then the screenshots.
- Custom bars use `safeAreaBar`; layouts must survive a resized iPhone app.

## [1.1.0] — 2026-12-04

### Added
- Security engine: `security/` with 16 files — principles hub (activation, routing, severity,
  confidence, standards map), threat modeling, authentication, authorization, database, API,
  input validation, secure coding, data protection, dependencies, secrets, infrastructure,
  deployment, testing, Firebase, and per-platform guidance (Supabase, Convex, Node/Express,
  React, Next.js, Vue, plain web, PWA, SwiftUI/UIKit, React Native, Flutter, Android).
- `workflows/security-audit.md` — the "Audit my application security" mode.
- Three independent quality gates: `checklists/engineering-quality.md`,
  `checklists/security-quality.md`, `checklists/release-gates.md` (alongside the existing
  design rubric).
- Five security eval scenarios (6–10) with intentionally vulnerable fixtures in
  `evals/security-fixtures/`.
- Promo video `docs/media/apple-fluid-design-promo.mp4` (86 s, 1080p30), thumbnail, storyboard,
  and the deterministic HTML source plus render script in `docs/media/video-assets/`.

### Changed
- The ten phases are now: discovery, product structure, design, Liquid Glass, motion, security
  planning, implementation, testing, visual validation, final audit. Direction and design
  system merged into Phase 3; refinement folded into visual validation. Phase references in
  references and workflows renumbered.
- `SKILL.md`: description, non-negotiable 9 (security), routing rows, Design Brief security
  line, output contract (security plan, release-gates header), calibration rows, three-gate
  scoring.
- `workflows/new-app-design.md`, `existing-app-redesign.md`, `platform-adaptation.md`: security
  steps. `evals/validate.py` checks the `security/` folder.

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
