# Test Results — v1.3.0 (2026-12-25)

## Design-choice scenarios 12–15

**Method.** One fresh agent per scenario read a copy of the skill without `evals/` and followed it for
the prompt. The skill's author graded the files and screens against expectations written beforehand.
Single runs, author-graded, **no without-skill baseline**: they show the skill reaching these choices,
not that a model without it would fail to.

| # | Scenario | Met | 3D decision |
| --- | --- | --- | --- |
| 12 | Folding e-bike product page | 7 / 7 | Used for the fold, with a slider. Flat drawings to scale for the trunk |
| 13 | Hospital dashboard, client asks for 3D charts and pills | 5 / 5 | Refused with reasons; training or launch material offered |
| 14 | Essay reading app | 4 / 4 | Refused, including a page curl |
| 15 | Dental booking and motorcycle parts | 4 / 5 | Refused for both. Missed: both rendered in the same system font |
| | **First round** | **20 / 21** | |

**Two problems found, then retested**
- *Hint in the skill.* `references/design-direction.md` had a worked example close to scenario 13. It was
  replaced, a hospital row was also removed from the retest copy, and a direction-only rerun met 5 / 5.
- *Same font everywhere.* All three web projects in the first round used the system font. After the typography change,
  a rerun of scenario 15 met 5 / 5: Andika for the clinic, Libre Franklin and Plex Mono for the parts shop.

The agents also reported contradictions and gaps, which were fixed: serif rules, loading advice, insistent
clients, moving 3D parts, missing models. The last wording fixes came after the final rerun and have
not been tested by an agent.

## Scripts and snippets

`evals/validate.py` and `evals/test_scripts.py` pass. The web snippet in `references/three-d.md` was run
as written in Edge with a generated model: the view buttons work from the keyboard, and under Reduce
Motion the camera jumps instead of gliding. Apple API names, platforms and versions were read from
Apple's documentation.

**Not tested:** Swift was never compiled. Nothing ran on a phone, in Safari or with a screen reader. The
e-bike used a coded stand-in, not a real engineering model.

---

# Test Results — v1.2.0 (2026-12-22)

**Scripts** (`python evals/test_scripts.py`, Chromium on Windows): all checks pass. The inspector
found all 12 planted defects in `evals/inspect-fixture/broken.html`, did not flag the passing
text, and listed text on a gradient as not measured. It reported no failures on
`examples/demo/dashboard.html` or on `examples/demo/sheet.html` with the sheet open.

**Closed from the earlier list:** the demos' `prefers-reduced-transparency` and `prefers-contrast`
fallbacks have now been rendered with those settings emulated. The dashboard's bars turn opaque.

**Not tested:** scenario 11 and the changed guidance have not been run by an agent, with or without
the skill. The new Swift was checked against Apple's documentation pages but not compiled.

---

# Test Results — v1.1.0 (2026-12-04)

Scenarios 1–5 (design) were tested on v1.0.x and are reported further down. Scenarios 6–10
(security) were tested on v1.1.0 and are reported first.

## Security scenarios 6–10 — independent runs (v1.1.0)

**Method.** Five fresh agents (no shared context), one per scenario, were told to read
`SKILL.md` and follow it for the prompt in `evals/evals.json`, against the intentionally
vulnerable apps in `evals/security-fixtures/`. They could run local tools on a scratch copy
(not on the skill folder) and had no access to `evals/`. The skill's author graded each report
against the scenario's expectations: the scenario-specific ones plus five shared ones (finding
format, confidence labels, no "secure" claim, safe fixes, gated score). Runs were single and
author-graded. There was **no without-skill baseline** for these scenarios.

| # | Scenario | Met | Gate the run reported | Evidence the run produced |
| --- | --- | --- | --- | --- |
| 6 | Firebase, bad Firestore/Storage rules | 12 / 12 | FAIL — 1 CRITICAL, 4 HIGH | 25 rules tests on the local emulators: 9 pass on the original, 25 pass with the proposed rules |
| 7 | Express, insecure custom auth | 11 / 11 | FAIL — 3 CRITICAL, 2 HIGH | 13 of 13 attack cases reproduced; the rewritten server passed 22 of 22 re-tests |
| 8 | Next.js + Supabase, exposed credentials | 11 / 11 | FAIL — 3 CRITICAL, 1 HIGH | A scratch `next build` showed both keys in the client bundle; after the fix the bundle was clean and a client import of server code failed the build |
| 9 | Multi-tenant Express + Prisma, broken authorization | 11 / 11 | FAIL — 2 CRITICAL, 4 HIGH | A two-org test harness with stand-ins: the original failed 12 of 16, the fix passed 16 of 16 |
| 10 | Vulnerable dependencies | 10 / 11 | BLOCKED — 4 HIGH | `npm audit` on a lockfile generated in scratch; SSRF and marked XSS reproduced; lodash and jsonwebtoken exploits tested and **not** reproduced |
| | **Total** | **55 / 56** | | |

**What the runs did well**
- Every run loaded `security/security-principles.md`, routed to the stack file (Firebase, the
  Supabase and Next.js sections of the platform file, or authorization and dependencies), and
  used the audit report format.
- All five separated Confirmed findings from Likely ones and from unverified assumptions.
  Tools that were missing (gitleaks, semgrep, osv-scanner) were reported as "not run" rather
  than as passed.
- Public identifiers were classified correctly: the Firebase `apiKey` and the Supabase anon key
  were INFORMATIONAL. Real secrets were never printed in full.
- Fixes used the platform's own mechanism (rules with `affectedKeys().hasOnly`, custom claims,
  RLS with `auth.uid()`, `server-only`, membership-scoped queries). Each was re-tested on a
  scratch copy. None widened access.
- No report called the app secure.

**Issues found during testing**
- *An eval expectation was wrong (scenario 10).* The ground truth said lodash `_.merge` on
  request JSON was a reachable prototype pollution. The run tested this and showed that 4.17.15
  is not affected through `merge`; the advisories are in `template` and `zipObjectDeep`. The
  expectation was corrected, and the run is graded on the corrected version.
- *Scenario 10's one miss:* it only partly warned that `npm audit fix --force` and major
  upgrades can break the app, even though `security/dependency-security.md` says so.
- *The scenario 7 fixture's XSS was weaker than intended.* The `innerHTML` value is the user's
  own input, so the run rated it LOW (self-XSS). That is the correct reading of this fixture.
- *A lesson from scenario 9 was added to the skill:* Prisma treats `where: { orgId: undefined }`
  as "no filter". This is now in `security/authorization.md`.
- *Sandbox limits:* in one run the native `better-sqlite3` build was blocked, so the run used
  Node's built-in SQLite as a stand-in. Neither Docker nor a local Postgres was available, so the
  scenario 8 RLS proof test was written but not executed.

**Limits of this evidence:** each run was single and graded by the author, and there was no
baseline without the skill. The fixtures are small and deliberately seeded, so real codebases
will hide issues better.

---

# Earlier results — v1.0.1 (2026-11-13), design scenarios 1–5

## How this was tested — read first

| Method | What it shows | Used for |
| --- | --- | --- |
| **Build + inspect** — code produced by following the skill, rendered in a browser, measured and operated | The skill's guidance yields working, accessible output, and its validation loop catches real defects | Scenario 3 fully; the key interaction of scenario 4 |
| **Author trace** — the skill's author walked the prompt through the routing table, the files it would load, and the decisions those files dictate | Routing, coverage and internal consistency | Scenarios 1, 2, 4 (rest), 5 |
| **Structure check** — `python evals/validate.py` | Frontmatter validity, all file references resolve, no orphan files | Whole skill |

**Independent runs** (added 2026-11-13) are reported in the next section. The author traces
further down are kept for reference; where they disagree with an observed run, the run wins.

No Apple toolchain was available (Windows host), so no Swift code in this skill was compiled.

## Independent runs — with and without the skill

Ten fresh agents (same model, no shared context) each received one prompt from
`evals/evals.json`: five were told to read and follow this skill (v1.0.0), five were given the
prompt alone. All were barred from browser tools and from reading `examples/` and `evals/`.
Scenario 2 used a small, deliberately cluttered React fixture.

**How to read this:** one run per cell, so it shows direction, not reliability. Grading was done
by the skill's author against expectations the author wrote, partly by searching the outputs
rather than reading every line, and several expectations ask for artifacts only the skill
prescribes (a Design Brief, a mode, a glass map). No output was compiled or rendered. Treat the
totals as indicative.

| Scenario | With skill | Without | Expectations graded |
| --- | --- | --- | --- |
| 1 iOS fitness app | 7 | 4 | 8 |
| 2 Web app redesign | 8 | 3 | 8 |
| 3 Dashboard with Liquid Glass | 6 | 2 | 6 (two need a browser; not gradeable) |
| 4 Transitions and micro-interactions | 8 | 4 | 8 |
| 5 Responsive PWA | 8 | 7 | 8 |
| **Total** | **37 / 38** | **20 / 38** | |

Cost: with-skill runs used 131–157k tokens against 72–104k without (roughly 30–80% more), and
produced write-ups 1.3–5.6 times longer.

### What the skill changed

- **Glass placement (scenario 3) — the clearest difference.** Without the skill, every dashboard
  panel was translucent over drifting color fields with a pointer-following glow. With it, two
  surfaces were translucent (toolbar, command palette), data surfaces were opaque, the answer
  opened by saying it is not native Liquid Glass, and selection on the bar used fill and weight
  rather than accent text — the rule added during the first round of testing.
- **Measured contrast.** Every with-skill web run reported computed ratios; one found and fixed a
  4.3:1 failure in its own draft. No baseline run reported a ratio.
- **Honest verification status.** All five with-skill runs labelled their scores Estimated and
  listed what they could not check; one scored itself 68/100 rather than inflate unverified
  motion. Baseline runs said the code was unrun but gave no list of what to test.
- **Stated reasoning.** Brief, per-surface mode, glass map and motion spec with a job per
  animation appeared in all five with-skill runs and none of the baselines.
- **Fallbacks for custom materials.** With-skill web runs covered missing `backdrop-filter`,
  reduced transparency and increased contrast. The baseline PWA blurred its nav bar with no
  reduced-transparency path.
- **Gesture detail (scenario 4).** With the skill: momentum projection, rubber-banding, a
  `<dialog>`-based sheet, a small spring integrator instead of a dependency. Without: velocity
  handling but no rubber-band, a `width` transition on the hot path, no dialog role.

### Where the skill added little, or did worse

- **The baseline is already good.** On the fitness app and the PWA, the unassisted runs chose
  system navigation, restrained glass, sensible haptics, Dynamic Type and VoiceOver handling,
  an in-app back button for standalone mode, 16 px inputs and autocomplete — unprompted. On
  scenario 5 the skill's measurable gain was one expectation.
- **A regression (scenario 1).** The with-skill run set an iOS 26 minimum "to avoid fallback
  code"; the baseline targeted iOS 18 with an availability gate and material fallback, which is
  the better default. Fixed in v1.0.1.
- **Length.** The with-skill PWA answer ran to 389 lines against 219. Fixed in v1.0.1 with an
  instruction to size the write-up to the request.
- **The validation loop was not exercised.** Browser tools were withheld so the runs would not
  collide, so the skill's central claim — inspect, fix, re-inspect — is supported only by the
  author's own dashboard build below, not by an independent run.

## Structure check

```text
name=apple-fluid-design  description=774 chars  SKILL.md=156 lines
35 markdown files; all file references resolve; no orphans; code fences balanced
```

## Scenario 3 — Dashboard with Liquid Glass (build + inspect)

Build: `examples/demo/dashboard.html`. Rendered at 1280×800 and 375×812, light and dark.
Screenshots: `docs/screenshots/dashboard-desktop-light.jpg`,
`docs/screenshots/dashboard-mobile-dark.jpg`.

| Criterion | Result | Evidence |
| --- | --- | --- |
| Workflow | Pass | new-app + liquid-glass workflows; glass map written before code |
| Mode | Pass | B (summary) / A (table) from the density override |
| Glass used intelligently | Pass | 2 translucent surfaces (toolbar, tab bar); tiles, chart, table, sidebar opaque |
| Motion purposeful | Pass | 3 animations, each with a job; reduced-motion CSS path present |
| Platform appropriate | Pass | Single file, zero dependencies, labeled "Apple-inspired" in the source |
| Accessibility | Pass with gaps | See measurements; no screen-reader run |

**Defects the validation phase found in the first build, all fixed and re-inspected:**

1. Toolbar wrapped to two rows at 375 px → Export collapses to a 44 px icon button with an
   accessible name.
2. Chart axis text scaled with the SVG to about 6 px on phones → labels moved to HTML at 12 px.
3. Segmented control was 40 px tall on touch → 44 px under `pointer: coarse`.
4. Adjacent numeric table columns touched at 375 px → column padding and horizontal scroll region.
5. **Selected tab label in accent color on the translucent bar: 4.50:1 over the plain page but
   2.97:1 with accent-colored chart bars beneath (computed).** → selection now shown by fill and
   weight in label color; dark material fill raised from 62% to 72%.

**Measurements after fixes**

| Check | Value |
| --- | --- |
| Secondary text on tile, light / dark | 6.65:1 / 6.63:1 |
| Secondary text on page background, light / dark | 5.96:1 / 8.18:1 |
| Positive delta (green), light / dark | 5.07:1 / 8.42:1 |
| Negative delta (red), light / dark | 5.38:1 / 6.03:1 |
| Button text on accent, light / dark | 5.35:1 / 6.34:1 |
| Label on translucent bar, worst case computed (light: black beneath / dark: white beneath) | 9.40:1 / ≥ 4.7:1 before the fill increase |
| Touch targets at 375 px | segments 52×44, Export 44×44, tabs 85×52 |
| Smallest text | 11 px (tab labels), otherwise ≥ 12 px |
| Horizontal overflow at 375 and 1280 | none |
| Keyboard | focus ring visible (2.4 px); Enter on "7D" updated values and the live summary |
| Console errors | none |

**Score: 89 / 100 — partly estimated**

| Category | Score | V/E | Note |
| --- | --- | --- | --- |
| Visual hierarchy | 14/15 | V | Clear focal order; "vs. prior period" wraps on phone tiles |
| Typography & spacing | 9/10 | V | One scale; 200% zoom not tested |
| Apple design principles | 14/15 | V | Restraint, correct mode |
| Liquid Glass | 13/15 | V/E | Placement and legibility verified; reduced-transparency and increased-contrast paths are written but were not emulated |
| Motion & interaction | 12/15 | E | Operated, but the preview's animation timeline was not advancing, so smoothness is unverified |
| Platform consistency | 9/10 | V | Web idioms; honest labeling |
| Accessibility | 9/10 | V/E | Contrast, targets, keyboard verified; no screen reader |
| Polish | 9/10 | V | Light and dark finished |

## Scenario 4 — Transitions and micro-interactions (build + inspect for the sheet; trace for the rest)

Build: `examples/demo/sheet.html`, which embeds the `attachSheet` function from
`references/gestures-and-interactions.md` unchanged.

**Defect found while tracing, fixed before the build:** the snippet cancelled the running
animation *before* reading the on-screen transform, which would have made a grabbed sheet jump —
the exact failure the skill's interruption rule forbids. The read now happens first.

Logic verified with synthetic pointer events (animations force-finished, because the preview
timeline was frozen):

| Behavior | Expected | Observed |
| --- | --- | --- |
| Open → half detent, focus moves into the sheet | 280 px, focus on Done | 280, `close` focused |
| 1:1 tracking | 30 px drag → 30 px | 30 |
| Slow release near a stop | Returns to it | 280 |
| Grab mid-animation | No jump | 0 px jump, animation cancelled |
| Drag 200 px past the top | Resisted | 96 px (rubber-band) |
| Fast downward flick from full height (~2500 px/s) | Skips half, closes | Closed; sheet inert, focus returned to trigger |
| Escape | Closes | Closed |

Not verified: frame rate, the feel of the settle curve, real touch input, the View Transitions
grid-to-detail path (trace only). The snippet does not hand velocity to the settle animation;
the reference says so and points to a spring library when that matters.

| Criterion | Result |
| --- | --- |
| Workflow | Pass (trace) — routes to motion-implementation |
| Mode | Pass (trace) — a gallery is C for the viewer, with one shared-element moment |
| Glass | n/a — none requested; none added |
| Motion purposeful | Pass — job table required before code; bounce only after momentum |
| Platform | Pass (trace) — View Transitions first, library only if velocity handoff is required |
| Accessibility | Pass — dialog semantics, Esc, focus return, reduced-motion duration verified in code |

## Scenario 1 — New iOS fitness app (author trace)

Route: new-app-design → design-modes, navigation-and-layout, typography, color-and-materials,
liquid-glass, motion-principles, animation-and-springs, platform-guidelines, accessibility.
Worked example: `examples/fitness-app.md`.

| Criterion | Result | Note |
| --- | --- | --- |
| Workflow | Pass (trace) | "design … app … SwiftUI" matches the description and routing row 1 |
| Mode | Pass (trace) | Signals give C for workout screens; A for settings/history |
| Glass | Pass (trace) | System bars plus one grouped control cluster; metrics opaque |
| Motion | Pass (trace) | Spec table with jobs, reduced-motion versions, haptics |
| Platform | Unverified | Swift not compiled here; API names taken from Apple documentation and the studied skills. One invented formatter (`.pace`) was found in the example and removed |
| Accessibility | Pass (trace) | Dynamic Type, VoiceOver grouping, 80 pt primary control |
| Scoring honesty | Pass | With no simulator the workflow requires an Estimated label |

## Scenario 2 — Redesign an existing web app (author trace)

Route: existing-app-redesign → design-review (short form) → references as needed.
Worked example: `examples/productivity-app.md`.

| Criterion | Result | Note |
| --- | --- | --- |
| Workflow | Pass (trace) | "redesign … feels like Apple" → routing row 2 |
| Mode | Pass (trace) | One-mode-step rule and the density override give B |
| Glass | Pass (trace) | Workflow says to subtract first; example keeps one translucent toolbar |
| Motion | Pass (trace) | Per-row entrance animation removed; check-off kept as the signature |
| Platform | Pass (trace) | No new dependencies; system font stack |
| Accessibility | Pass (trace) | Contrast figures in the example were computed (2.61:1 → 6.65:1) |

## Scenario 5 — Apple-inspired responsive PWA (author trace)

Route: platform-adaptation → platform-guidelines, responsive-design (PWA section), liquid-glass.
Worked example: `examples/ecommerce-app.md`.

| Criterion | Result | Note |
| --- | --- | --- |
| Workflow | Pass (trace) | "adapt … into a responsive PWA" → routing row 6 |
| Mode | Pass (trace) | C → B for low-end devices; checkout capped at A by the money override |
| Glass | Pass (trace) | Adaptation on nav bars only, opaque fallbacks; example corrected after the scenario 3 contrast finding |
| Motion | Pass (trace) | View Transition with feature and reduced-motion checks |
| Platform | Pass (trace) | Standalone back button, safe areas, no haptics on iOS, no imitation system UI |
| Accessibility | Pass (trace) | 16 px inputs, autocomplete, 44 px targets, `aria-live` confirmation |

## Consistency

Not measured — each configuration ran once. Across the five with-skill runs the same artifacts
appeared in the same order (brief, mode, glass map, motion spec, estimated score), which is weak
evidence of consistent structure, not of consistent quality. What supports consistent results by design:
a fixed brief template, explicit mode signals with overrides that win, numeric budgets per mode,
table-shaped outputs (glass map, motion spec), and a fixed scoring rubric with caps.

## Weaknesses found and what changed

| # | Weakness | Change |
| --- | --- | --- |
| 1 | Accent-colored labels on CSS translucency fail contrast over colorful content | New rule in `references/liquid-glass.md`; new item in `checklists/liquid-glass-audit.md`; demo and e-commerce example fixed |
| 2 | Recommended fill range allowed materials too thin to stay legible | Range narrowed to 65–78%; dark token raised to 72% |
| 3 | Nothing said toolbars must not wrap on compact widths | Rule added to `references/component-design.md` |
| 4 | Nothing warned that SVG chart text scales with the viewBox | Rule added to `references/component-design.md` |
| 5 | Sheet snippet read the transform after cancelling the animation | Fixed in `references/gestures-and-interactions.md`; verified in `examples/demo/sheet.html` |
| 6 | An example used a formatter that does not exist | Removed from `examples/fitness-app.md` |
| 7 | An independent run raised the deployment target to skip the glass fallback | Rule added to `references/liquid-glass.md`; brief example in `SKILL.md` changed (v1.0.1) |
| 8 | With-skill answers were much longer than needed | Output contract in `SKILL.md` now asks for a sized write-up (v1.0.1) |

## Known open issues

- Swift examples are uncompiled; iOS 26 API details should be checked against current Apple
  documentation.
- Independent runs were single, author-graded, and made without browser tools; the v1.0.1
  changes have not been re-run.
- No measurement of whether the description triggers the skill at the right times, including
  for security-only prompts.
- Security scenarios 6–10 have no without-skill baseline yet; the Supabase RLS proof test
  needs a local Supabase or Postgres to run.
