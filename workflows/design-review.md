# Workflow: Design Review

Use for design audits and critiques, and for the design side of Phases 9–10 of every build workflow. Security audits use `workflows/security-audit.md`.

## 1. Establish what you can verify

| Evidence you have | You can verify | You can only estimate |
| --- | --- | --- |
| Running app + screenshots you took | Layout, hierarchy, spacing, both appearances, responsive behavior | — |
| + DOM / computed styles / source colors | Contrast ratios, target sizes, type sizes | — |
| + you operated the UI | Motion feel, interruption, focus order | Haptics, real-device performance |
| Source code only | Structure, tokens, API usage, accessibility attributes | Everything visual |
| A screenshot someone supplied | Layout, hierarchy, copy | Exact contrast, sizes, motion |
| A description only | Nothing | Everything |

State the evidence level at the top of the report. Never present an estimate as verified.

## 2. Inspecting rendered output

Use whatever the environment offers; do not skip this when a tool exists.

**Web / PWA**
1. Start the dev server (or use the file) and run the inspector from the project folder:
   `node <skill folder>/scripts/inspect-web.mjs <url> --out <temp folder>`. It screenshots 375, 768
   and 1280 px in light and dark, and measures contrast, targets, names, overflow, translucent
   surfaces, and reduced motion / reduced transparency / increased contrast.
   Add `--click '<selector>'` to inspect an opened sheet, menu or dialog.
2. **Open the screenshots.** The script measures; it cannot judge hierarchy, spacing or taste.
3. Triage each finding. A FAIL is a measurement; a WARN is a question. Cover by hand what the
   report lists under "Not measured".
4. Zoom to 200%; tab through the primary journey with the keyboard.
5. Operate each animated interaction; interrupt and reverse it.
6. After fixes, run it again and report the before and after counts.

It needs Node, `playwright-core` and a Chromium-based browser. If they are missing, ask before
installing anything, or do the same checks with the browser tool you have: the three widths, both
appearances, computed colors through `scripts/contrast.py`, emulated settings.

**Apple platforms**
1. Build: `xcodebuild -scheme <Scheme> -destination 'platform=iOS Simulator,name=<Device>' build`.
2. Boot and capture: `xcrun simctl boot <Device>`; `xcrun simctl io booted screenshot out.png`.
3. Toggle appearance: `xcrun simctl ui booted appearance dark`.
4. Text size: `xcrun simctl ui booted content_size accessibility-extra-extra-extra-large`.
5. If no Mac toolchain is available (for example on Windows or Linux), say so: review the code,
   mark every visual category Estimated, and list what the user should check in Xcode previews
   and the Accessibility Inspector.
6. iPhone app on the 27 SDK: also check resized windows and iPhone Duo poses in Xcode's Device Hub.

**Flutter / React Native**: run on a simulator, emulator or web target when available and capture
as above; otherwise review code and mark as Estimated.

## 3. Review lenses, in order

1. **Accessibility** (`checklists/accessibility-audit.md`) — failures are Critical.
2. **Platform conventions** (`references/human-interface-guidelines.md`,
   `references/platform-guidelines.md`) — usually High.
3. **Hierarchy, typography, spacing, color** (`references/navigation-and-layout.md`,
   `references/typography.md`, `references/color-and-materials.md`).
4. **Liquid Glass / materials** (`checklists/liquid-glass-audit.md`) when present.
5. **Motion and interaction** (`checklists/motion-audit.md`) when present. For 3D, add the closing
   checklist in `references/three-d.md`, and ask whether it should be there at all.
6. **Craft and point of view** (`references/design-philosophy.md`): is it specific to this
   product, or a template? Is the mode right for the product (`references/design-modes.md`)?

Load only the references a lens needs.

## 4. Severity

| Level | Meaning |
| --- | --- |
| Critical | Accessibility failure, unusable at some size or setting, misleading or unsafe |
| High | Real friction, breaks platform convention, illegible material, wrong mode for the product |
| Medium | Inconsistency, missed system component, weak hierarchy |
| Low | Polish |

## 5. Score

Use `checklists/design-quality.md`. Mark each category **V** (verified) or **E** (estimated).
Categories that do not apply (no glass, no motion) are scored on whether leaving them out was the
right decision.

## 6. Report format

```text
## Design review: <name>
Evidence: <what was inspected and how>            Mode: <current> → <recommended>

### Summary
Two or three sentences. The design's thesis, and its single biggest problem.

### Score: NN / 100  (Verified | Partly estimated | Estimated)
| Category | Score | V/E | Note |

### Critical
- What (with numbers) · Why (principle or guideline) · Fix (concrete, in the user's stack)

### Improvements   (each tagged High / Medium / Low)

### What works     (specific, so it survives the next iteration)

### Not verified   (what could not be checked and how to check it)
```

## 7. Rules

- Numbers, not adjectives: "13 px #9A9A9A on white = 2.8:1, needs 4.5:1".
- Cite Apple's guideline or WCAG criterion when one applies; otherwise label it as judgment.
- Speak the user's framework.
- A strong design gets a short review. Don't manufacture findings.
- Don't flatten personality: fixes must not turn a distinctive product into a template.
- When implementation tools are available and the score is below 85, fix and re-inspect (up to
  three cycles) instead of only reporting.
