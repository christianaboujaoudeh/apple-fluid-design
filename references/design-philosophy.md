# Design Philosophy

The reasoning behind every other file. Read this when setting direction (Phase 3) or when two
rules seem to conflict.

## Eight principles to reason with

Apple's HIG describes eight design principles. Use them as a filter in this order — a screen that
fails an early one has a bigger problem than any detail.

| Principle | Question to ask | Typical failure |
| --- | --- | --- |
| Purpose | What is this screen for? What did we decide not to build? | Feature pile-up, no primary action |
| Agency | Can people explore, skip, undo, and leave? | Forced flows, confirmation dialogs instead of undo |
| Responsibility | Are permissions, data use and AI output handled honestly? | Permission prompt on launch, dark patterns |
| Familiarity | Does it behave the way the platform taught people? | Custom navigation, controls that look alike but act differently |
| Flexibility | Does it work across sizes, inputs, text sizes, abilities? | Fixed layouts, pointer-only or touch-only assumptions |
| Simplicity | Has every element earned its place? Is the common path first? | Minimal-looking but hides everything; jargon |
| Craft | Is every spacing, timing and alignment value deliberate? | Misaligned icons, jittery scroll, inconsistent radii |
| Delight | What should people feel, and does every decision support it? | Confetti on top of a frustrating flow |

Simplicity is not minimalism: sometimes adding context (a label, time remaining) simplifies.
Delight is the result of the other seven, not decoration.

## Three working ideas

1. **Hierarchy** — one clear focus per screen. Order, size, weight, contrast and space say what
   matters. Controls defer to content.
2. **Harmony** — shapes, radii, materials and motion feel related to each other and to the
   hardware and system (concentric corners, consistent curvature, one icon language).
3. **Consistency** — same look ⇒ same behavior ⇒ same place, across screens and window sizes.

## Content first

- Start from real content and the primary task, not from a component library.
- Chrome (bars, controls) should take the least attention that still makes it findable.
- Empty, loading and error states are content: design them with the same care.
- Write labels that say what happens ("Save Changes", not "Submit"); name tabs for their contents.

## Wayfinding test

Every screen answers: Where am I? Where can I go? What is here? How do I get back?

## Restraint: avoiding the generated look

Remove on sight unless the brief justifies it:

- Decorative gradients, glow orbs, mesh backgrounds behind functional UI.
- Every section wrapped in a rounded card; cards inside cards.
- Glass or blur on content.
- A big number over a tiny label with a gradient accent as the default "hero".
- Emoji as icons; mixed icon families; icons whose weight ignores adjacent text.
- Identical three-column feature grids; 01/02/03 markers on non-sequential content.
- Uniform large radii on everything regardless of size.
- Entrance animations on every element.

Replace with: a clear type hierarchy, grouped lists, generous but systematic spacing, one accent
used for meaning, real imagery or data as the visual interest.

## Identity without breaking the platform

Navigation and controls stay familiar (system components, standard placement and behavior).
Identity lives in color, typography of display text, imagery, tone of voice, iconography and one
signature moment. If your changes would make the app indistinguishable from a template, you have
flattened it; if they make standard controls unrecognizable, you have gone too far the other way.

## Resolving conflicts

Priority order: accessibility → platform convention → task speed → brand expression → novelty.
When a guideline collides with a business need, name the trade-off and recommend.

## Process

- Prototype interactively; motion and feel cannot be judged in a static mock.
- Design interaction and visuals together.
- Critique your own plan: "Would I have produced this same design for a different product?" If
  yes, it is a default — revise.
- Remove one thing before shipping. If nothing can go, say the design is already lean.
