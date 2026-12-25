# Design Modes — the Design Intelligence Engine

The mode is the single most consequential decision in this skill. It sets the budget for
everything else: how much custom glass, how much motion, how much typographic personality.
Choose it from the Design Brief, write down why, and hold every later decision to it.

## Step 1 — score the signals

Score each signal from the brief. The column with the most marks is the starting mode; then
apply the overrides in Step 2.

| Signal | A Native & Functional | B Premium | C Expressive | D Flagship |
| --- | --- | --- | --- | --- |
| Session pattern | Many short, task-driven visits | Daily, moderate length | Engaged, lean-in sessions | Occasional, showcase or first-run |
| Primary value | Getting a job done fast | Trust, calm, quality | Emotion, identity, motivation | Persuasion, wonder, storytelling |
| Data density | High (tables, forms, settings) | Medium | Low–medium, media-rich | Low, curated |
| Audience | Professionals, enterprise, broad public | Paying consumers | Enthusiasts, brand fans | Prospects, launch audiences |
| Brand strength | None or corporate | Quiet, refined | Strong, distinctive | Hero brand / product launch |
| Device / perf | Low-end devices must be fine | Mid–high | Mid–high | High-end, with degraded path |
| Examples | Admin tools, utilities, settings, POS, health records | Banking, notes, calendar, wellness, email | Fitness, music, creative tools, games-adjacent, kids | Launch pages, onboarding films, event apps, spatial showcases |

## Step 2 — overrides (they win over the score)

- **Safety, health, money, or legal consequences** in the primary task → no higher than **B**
  for the task screens, even if marketing surfaces go higher.
- **Older, low-vision, or accessibility-first audience** → at most **B**; double-check contrast
  and motion.
- **High data density** (dashboards, spreadsheets, admin) → **A or B** for the working surfaces.
  Expressive treatments may live on summary or empty states only.
- **Low-end Android / old browsers in scope** → reduce the glass budget by one step and test the
  fallback first.
- **Existing app with established users** → stay within one mode of today's design unless the
  user explicitly asks for a reinvention. Familiarity is a feature.
- **Mixed products** are normal: one app can be **A** for settings, **B** for daily screens and
  **D** for onboarding. Assign a mode per surface and say so.

## Step 3 — apply the mode's budget

| Dimension | A Native & Functional | B Premium | C Expressive | D Flagship |
| --- | --- | --- | --- | --- |
| Navigation | System tab bar / sidebar / toolbar, unchanged | System, light customization (tint, symbols) | System structure, custom floating actions | May use custom immersive navigation for a narrative surface; core app keeps system navigation |
| Liquid Glass (custom) | 0 — only what system components provide | 1–2 floating controls per screen | 2–4 grouped controls, glass morphing between states | Layered glass chrome over rich media; still never on content |
| Color | Semantic system colors + one accent | Refined neutral palette, one accent, tinted primary action | Brand palette lives in the content layer; controls stay monochrome | Art-directed per scene; imagery carries color |
| Typography (`typography.md`) | System font, standard text styles | System for UI; system serif or rounded, or a web face for headings, when the subject calls for it | System for UI + display face for headlines | Display typography as a design element; system for controls |
| Motion | System transitions, instant feedback; no decorative motion | Gentle critically damped springs, matched transitions | Gesture-driven springs with momentum, one choreographed moment per flow | Shared-element and scroll-linked sequences, spatial depth |
| 3D (`three-d.md`) | Stills; a model only if it is the task | Card flip; one model on one surface | One model per flow | Scenes, with a complete flat version |
| Haptics | System defaults | Selection + success | Rich but meaningful (snap, commit, milestone) | Choreographed with motion, still sparse |
| Density | High, compact | Comfortable | Spacious, content-forward | Cinematic |
| Risk to watch | Feeling bland — fix with craft, not decoration | Over-polish slows tasks | Brand noise, motion fatigue | Performance, motion sickness, style over substance |

## Step 4 — write the decision

```text
Mode: B Premium (daily screens), D Flagship (onboarding only)
Why: personal-finance app used daily; trust > excitement; money ⇒ cap task screens at B.
Glass budget: system bars + the floating "Add" control. No glass on account cards.
Motion budget: critically damped springs ≤ 0.4 s response; one matched transition card → detail.
Signature: the balance header whose numerals roll on update.
```

## Anti-patterns this engine exists to prevent

- Choosing **D** because the user said "make it beautiful". Beauty in a utility is craft:
  alignment, type, rhythm, speed.
- **Trend-driven glass**: translucent cards because Liquid Glass is new.
- **Template looks** that could belong to any product: gradient-mesh hero, glowing orbs, big
  number over small label with gradient accent, every section in a rounded card, cream + serif +
  terracotta, near-black + acid-green. If the palette or layout has no reason rooted in the
  product, it is a default — replace it.
- **One look for every project**: the mode is a budget, not a style. Two Mode B apps should not
  resemble each other. Derive the look with `design-direction.md`.
- **Uniform intensity**: every screen at the same level of expression. Spend boldness in one
  place per flow; keep the rest quiet.

## Worked decisions

| Product | Mode | One-line reason |
| --- | --- | --- |
| Hospital shift-scheduling tool | A | Dense, high-stakes, frequent; speed and clarity only |
| Meditation app | B | Calm and trust; motion slow and soft, very little of it |
| Running app with live map | C | Motivation and energy; glass controls over map, momentum gestures |
| Product launch microsite | D | Persuasion; scroll storytelling with a static reduced-motion version |
| Analytics dashboard for execs | B (summary) / A (tables) | Glanceable story on top, precise data underneath |
| E-commerce app | B (browse) / A (checkout) | Product imagery leads; checkout must be boring and fast |
| Everyday product page | B, or C with a strong brand | People arrive with questions; D is for a launch, not for every product |
| Savings app for children | B | The audience suggests C, but the money override caps it |
