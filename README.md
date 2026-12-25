# Apple Fluid Design

An agent skill that makes Claude design, architect, build, animate, secure, test and review apps
the way a careful Apple-platform product team would: decide what the product needs first, keep
content in charge, use Liquid Glass only where it belongs, make motion earn its place, plan
security before writing code, and look at the rendered result before calling it done.

**DESIGN → ARCHITECT → BUILD → ANIMATE → SECURE → TEST → REVIEW**

> **Independent project.** Not affiliated with, sponsored by, or endorsed by Apple Inc. or the
> OWASP Foundation. Apple,
> Liquid Glass, SF Symbols, SwiftUI, iOS, iPadOS and macOS are trademarks of Apple Inc. On
> non-Apple platforms this skill produces *Apple-inspired* interfaces and says so.

[![Watch the 86-second tour of Apple Fluid Design](docs/media/thumbnail.png)](docs/media/apple-fluid-design-promo.mp4)

*86-second tour (1080p, no audio): design modes, Liquid Glass, motion, engineering, a real
security audit and the three quality gates. Click the image to open the video. How it was
made, and which data it shows: [docs/media/storyboard.md](docs/media/storyboard.md).*

| Desktop, light | Phone width, dark |
| --- | --- |
| ![Dashboard demo at 1280 px, light appearance](docs/screenshots/dashboard-desktop-light.jpg) | ![Dashboard demo at 375 px, dark appearance](docs/screenshots/dashboard-mobile-dark.jpg) |

*`examples/demo/dashboard.html`, built by following this skill: opaque data tiles, translucent
material on the floating toolbar and tab bar only.*

## What it does

- **Design intelligence, not a style sheet.** Every task starts with a Design Brief and one of
  four design modes chosen from the product — *Native & Functional*, *Premium*, *Expressive*,
  *Flagship* — each with an explicit budget for glass, motion, color and type.
- **No house style.** The look is derived from each project. Glass, motion, 3D, display type and
  illustration all start at "no" and are used only when the project gives a reason. The skill tells
  you what it used, what it refused, and why.
- **3D when it helps**: a gate and five levels, from a still image to a full scene. Products people
  turn or look inside can get a model; charts, forms and checkout stay flat.
- **Ten-phase workflow**: discovery → product structure → design → Liquid Glass → motion →
  security planning → implementation → testing → visual validation → final audit.
- **Liquid Glass done properly**: the two-layer model, variants, native SwiftUI/UIKit/AppKit
  APIs with fallbacks, and honest translucent adaptations for web, Flutter and React Native.
- **Motion with a job**: spring presets, velocity handoff, momentum projection, interruption,
  haptics, and a reduced-motion version of everything.
- **Platform-aware code**: SwiftUI, UIKit, iOS/iPadOS, macOS, web, PWA, React, Next.js, Vue,
  React Native, Flutter — each within what the platform can really do.
- **Current with the 27 releases**: iOS, iPadOS and macOS 27 requirements, iPhone Duo (the folding
  iPhone), resizable iPhone apps and touch on the Mac, checked against Apple's documentation in
  December 2026.
- **Accessibility as a gate**: contrast is computed, targets measured, system settings honored.
- **Measured, not guessed**: `scripts/inspect-web.mjs` renders a page at three widths in light and
  dark and measures contrast, targets, names, overflow, glass misuse and accessibility settings;
  `scripts/contrast.py` gives the worst-case ratio for text on translucent surfaces.
- **Secure development built in**: a lightweight threat model (STRIDE) before code, authorization
  written as rules before data access, and stack-specific guidance for Firebase (Firestore,
  Auth, Storage, Functions), Supabase, Convex, Node/Express, React, Next.js, Vue, plain web,
  PWAs, SwiftUI/UIKit, React Native and Flutter — grounded in OWASP Top 10:2025, ASVS 5.0,
  MASVS 2.1 and MASTG.
- **Security Audit mode**: "Audit my application security" maps the architecture, inspects auth,
  authorization, database rules, APIs, secrets, dependencies and deployment, runs safe local
  checks, and reports CRITICAL→INFORMATIONAL findings with evidence, confidence and
  verification status. It never declares an app "secure".
- **Three independent quality gates** — Design (100-point rubric), Engineering and Security —
  scored separately. A great design score never offsets a security hole; an open CRITICAL
  finding blocks "production-ready"; unassessed areas are reported as such, not guessed.

## Install

### Claude Code

Personal (all projects):

```bash
git clone https://github.com/christianaboujaoudeh/apple-fluid-design ~/.claude/skills/apple-fluid-design
```

One project only:

```bash
git clone https://github.com/christianaboujaoudeh/apple-fluid-design .claude/skills/apple-fluid-design
```

Windows (PowerShell):

```powershell
git clone https://github.com/christianaboujaoudeh/apple-fluid-design "$env:USERPROFILE\.claude\skills\apple-fluid-design"
```

Start a new session; the skill loads when a request matches its description, or invoke it with
`/apple-fluid-design`.

### Claude apps (claude.ai / desktop)

Zip the `apple-fluid-design` folder (the folder itself must be the top level of the archive) and
upload it under **Settings → Capabilities → Skills**.

### Other Agent Skills–compatible tools

The skill follows the open [Agent Skills](https://agentskills.io) format: a folder containing
`SKILL.md` with `name` and `description` frontmatter plus plain Markdown references. Copy the
folder into whatever skills directory your agent reads (check its documentation for the path).
For tools without skills support, point the agent at `SKILL.md` as its instructions and keep the
folder structure intact so the relative links resolve.

## Example prompts

```text
Design a running app for iPhone in SwiftUI.
Our React task manager feels dated — redesign it so it feels like Apple.
Build an analytics dashboard with Liquid Glass.
Add a product-to-detail zoom transition and a draggable bottom sheet to this page.
Adapt our iOS shopping app design into a responsive PWA with Next.js.
Create a design system (tokens + components) for our Flutter app.
Review this screen and score it.
Design a product page for our ceramic lamps. Would 3D help?
Audit my application security.
Check my Firestore rules before we launch.
Build a team task app with Supabase — set up auth and row-level security properly.
```

## Structure

```text
apple-fluid-design/
├── SKILL.md                 Entry point: rules, routing, the ten phases, output contract
├── references/              Loaded on demand, one topic each
│   ├── design-modes.md          The mode-selection engine and per-mode budgets
│   ├── design-direction.md      Deriving a look from the project; the technique ledger
│   ├── design-philosophy.md     Principles, restraint, resolving conflicts
│   ├── human-interface-guidelines.md   Working digest of platform conventions
│   ├── typography.md · color-and-materials.md · dark-and-light-modes.md
│   ├── navigation-and-layout.md · component-design.md · responsive-design.md
│   ├── liquid-glass.md          Layer model, native APIs, honest adaptations
│   ├── three-d.md               When 3D is worth it, how much, and how to build it
│   ├── motion-principles.md · animation-and-springs.md · gestures-and-interactions.md
│   ├── accessibility.md
│   ├── platform-guidelines.md   Capability matrix and per-stack guidance
│   └── apple-platforms-27.md    iOS/macOS 27, iPhone Duo, touch on the Mac, API versions
├── security/                Security engine, loaded on demand
│   ├── security-principles.md   Hub: when to activate, routing, severity, confidence, standards
│   ├── threat-modeling.md       Proportional Security Plan + STRIDE
│   ├── authentication.md · authorization.md · database-security.md · api-security.md
│   ├── input-validation.md · secure-coding.md · data-protection.md
│   ├── dependency-security.md · secrets-management.md
│   ├── infrastructure-security.md · deployment-security.md · security-testing.md
│   ├── firebase-security.md     Firestore/Storage rules, Functions, App Check, 10-point inspection
│   └── platform-security.md     Supabase, Convex, Node, React, Next.js, Vue, web, PWA, Apple, RN, Flutter
├── workflows/               Step-by-step procedures, including security-audit.md
├── checklists/              Design rubric + glass, motion, accessibility audits;
│                            engineering-quality, security-quality and release-gates
├── examples/                Four worked examples; runnable demos in examples/demo/
├── scripts/                 contrast.py (Python) and inspect-web.mjs (Node + playwright-core)
├── evals/                   Fifteen scenarios, fixtures, script tests, results
├── docs/screenshots/        Captures of the demo
├── docs/media/              Promo video, thumbnail, storyboard and the source that renders them
├── ATTRIBUTION.md · CHANGELOG.md · CONTRIBUTING.md · LICENSE
```

`design-modes.md` is an addition to the originally proposed layout: mode selection is the core
of the skill and too large for `SKILL.md`.

## How it compares with using separate skills

This skill was written after studying three kinds of community skill — an HIG design reviewer, a
fluid-motion skill and Liquid Glass implementation skills (credited in
[ATTRIBUTION.md](ATTRIBUTION.md)). Each is good at its own job; used together they leave gaps:

| Gap when used separately | What this skill does |
| --- | --- |
| No shared decision about *how much* design a product should get | Design modes set one budget that glass, motion and type all obey |
| Conflicting defaults (e.g. translucent bars everywhere vs. glass only on the functional layer; bounce guidance; cards as glass targets) | One rule set, with the conflicts resolved explicitly |
| Review-only, motion-only (web), or SwiftUI-only coverage | One workflow from brief to audited code across native, web and cross-platform |
| Native and imitation glass blurred together | Explicit capability matrix and an honest-claims checklist |
| Scores or verdicts without stating what was actually inspected | Verified vs. estimated scoring tied to evidence |
| Large always-loaded context (one bundles 120+ guideline pages) | ~200-line entry file; references loaded per phase |

## Limitations

- Platform APIs change. API names in the references were checked against public documentation
  and community sources at the time of writing; verify against current Apple documentation
  before shipping, especially anything introduced in iOS 26 or later.
- The HIG digest is a summary. For authoritative wording use
  <https://developer.apple.com/design/human-interface-guidelines/>.
- Visual validation needs tools: a browser for web builds, Xcode and a simulator for Apple
  builds. Without them the skill reports estimated scores and tells you what to check.
- `scripts/inspect-web.mjs` needs Node, `playwright-core` and a Chromium-based browser. It covers
  measurable defects only; hierarchy, taste and motion feel still need eyes.
- In a single-run comparison (v1.0.0) the skill met 37 of 38 graded expectations against 20 without it,
  at 30–80% more tokens; the unassisted model was already strong on two of five scenarios.
- The security engine is guidance plus a review method, not a scanner or a penetration test. It
  reads code and runs safe local tools; it cannot see deployed rules, dashboards or cloud IAM
  unless you show them. It does not certify compliance with any standard or law. Have
  high-risk apps (health, finance, children's data) reviewed by a security professional.
- Test status and known weaknesses are recorded in [evals/TEST-RESULTS.md](evals/TEST-RESULTS.md).

## Versioning

[Semantic Versioning](https://semver.org). See [CHANGELOG.md](CHANGELOG.md). The current version
is also in `SKILL.md` frontmatter (`metadata.version`).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[MIT](LICENSE) for this skill's original text and code. Third-party sources and their terms are
listed in [ATTRIBUTION.md](ATTRIBUTION.md).
