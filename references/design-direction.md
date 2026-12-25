# Design Direction — no house style

This skill has a method, not a look. Two different products must not come out looking like
siblings. The mode (`design-modes.md`) sets how much expression is allowed; this file decides
**which** expression, from facts about the project. The thresholds here are this skill's judgment,
not Apple guidance.

## Step 1 — collect the evidence

Direction comes from the project. Look before you choose:

| Source | What to take from it |
| --- | --- |
| Existing brand, tokens, screens | Colors, type, shapes, tone. An established identity wins over anything you would invent |
| The subject itself | Its materials, objects, places, vocabulary, light, pace |
| The people and the moment of use | One hand, outdoors, tired, expert, a first visit, the hundredth visit today |
| The content | Is it numbers, text, photos, maps, video, a physical thing? The dominant type leads the screen |
| What it must not be confused with | The two or three products people will compare it to |

With no brand and little information, say so, choose a quiet direction, and mark it as an assumption.

## Step 2 — derive the decisions

Write one line per row. The "because" must name a fact from Step 1. "Modern", "clean", "premium"
and "Apple-like" are not reasons.

```text
DIRECTION
Feeling (3 words):   …  because …
Lead element:        type | photography | data | map | illustration | object | video — because …
Color:               …  because …
Type:                …  because …
Shape and density:   …  because …
Signature moment:    …  because …   (or "none — utility")
```

## Step 3 — technique ledger

Every technique starts at **no**. It becomes **yes** only when the project passes its test. Record
the refusals too: they show the choice was made, not forgotten.

| Technique | Say yes when | Say no when | Details |
| --- | --- | --- | --- |
| Custom Liquid Glass | Controls float over content people need to keep seeing | The surface holds content, or the system bar already does the job | `liquid-glass.md` |
| Custom motion | It explains where something came from or went, or follows a finger | It only makes an entrance prettier | `motion-principles.md` |
| 3D | Form, scale, fit, position or inner structure is the information | It would be decoration, or it would carry numbers or text | `three-d.md` |
| Own typeface | A brand owns one, words are the lead element, or it is a website people choose to visit | The product is a dense tool | `typography.md` |
| Photography or video | Real things or people are the content, and real assets exist | It would be stock filler | — |
| Illustration | The idea cannot be photographed, or an empty state needs explaining | It pads a screen | — |
| Data graphics | People compare values or watch a change | There is only one number: show the number | — |
| Color fields or gradients | They come from the subject or the brand | They fill space behind working controls | `color-and-materials.md` |

```text
TECHNIQUES
Used:     map (lead), custom glass on 2 floating controls — the route must stay visible under them
Refused:  3D — the terrain adds nothing to pace or distance; display face — no brand owns one
```

Ledger rules:
- **The user asked for it by name.** A request is evidence, not proof. If it passes, build it. If it
  fails for that surface, say why in one or two sentences and offer the nearest place it does work.
  If they still want it, build it as they ask, and keep the flat, accessible version as the one the
  task depends on. Decline only where it would hide,
  distort or be mistaken for something people act on: tilted charts of real quantities, or a drawing of
  a medicine that could be read as a real one.
- **Decide per surface.** One product can use 3D on the product page and refuse it at checkout.
- **One lead technique per screen.** Two loud ones cancel each other out.
- **A refusal is not a downgrade.** A flat, fast screen can be the best design for the job.

## Step 4 — the swap test

Before building, put a different product's name on the design. If it still fits, the direction came
from habit. Change the lead element first; changing only the accent color does not count.

If you have designed other things in the same session or repository, compare with them. Matching
lead element, palette family, type and layout needs a reason, such as a shared brand. Compare what
the screen really renders: two font stacks that fall back to the same font are the same font.

## Worked directions

Same method, different answers:

| Project | Lead element | Used | Refused |
| --- | --- | --- | --- |
| Payroll run for accountants | A dense table with exceptions first | System components, status text with icons | Custom glass, display face, illustration |
| Furniture shop | The chair, photographed and turnable | 3D on the product page, matched transition from the list | 3D in the list and at checkout |
| Trail-running app | The map | Glass on floating controls, a sheet that follows the finger | 3D object, illustration |
| Poetry journal | The words | A display face, wide margins, slow cross-fades | Glass, 3D, data graphics |
| Anatomy course | A model of the body | 3D as the main content, labels in the interface layer | Decorative motion |
| Budget app | The balance and one trend | A clear chart, critically damped springs | 3D charts and 3D coins |
