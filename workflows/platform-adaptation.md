# Workflow: Platform Adaptation

Use when taking a design from one platform or framework to another: iOS → web/PWA, web →
SwiftUI, iPhone → iPad/Mac, iOS → Android through Flutter or React Native.

## 1. Separate intent from implementation
From the source design extract what is portable: hierarchy, information architecture, token
roles and scales, tone, the signature moment. Leave behind what is platform-bound: specific
components, gestures, materials, system fonts and icons.

## 2. Study the target
Read `references/platform-guidelines.md` (capability matrix) and
`references/responsive-design.md`. Decide each replacement:

| Source idiom (iOS) | Web / PWA | Android (Flutter / RN) | macOS |
| --- | --- | --- | --- |
| Tab bar | Bottom nav on compact, sidebar on wide | Material navigation bar / rail | Sidebar |
| Edge-swipe back | Visible back control + browser history | System back gesture | Toolbar back, ⌘[ |
| Sheet with detents | Bottom-sheet `<dialog>` on compact; dialog or side panel on wide | Material bottom sheet | Sheet, popover or inspector |
| Liquid Glass bars | Translucent adaptation with fallbacks | Opaque / tonal Material surfaces | Native glass, window materials |
| SF Symbols | Open icon set | Material Symbols | SF Symbols |
| 3D model (`references/three-d.md`) | `<model-viewer>` or three.js, with a poster | Check the renderer; still image if unsure | RealityKit |
| Haptics | None on iOS Safari; optional on Android | Platform haptics | None |
| Large title | Collapsing header | Large top app bar | Window title / toolbar |
| Long-press context menu | Right-click + visible "more" button | Long-press menu | Right-click |

## 3. Re-run the mode check
The mode can drop on the target (for example C on iOS → B on a PWA that must run on low-end
phones) because of performance or convention. State it and why
(`references/design-modes.md`).

## 4. Re-encode tokens
Same roles, platform-appropriate values and units. Body size follows the platform: 17 pt iOS,
13 pt macOS, 16–17 px web.

## 5. Implement with the target's idioms
Follow the stack's section in `references/platform-guidelines.md`. For PWAs apply the PWA section
of `references/responsive-design.md`: standalone back affordance, safe areas, offline state,
install hint, no imitation system UI.

Security does not port by copying: re-check secure storage, auth flow (system browser + PKCE on
mobile), what ends up in the new bundle, and the target's specifics in
`security/platform-security.md`.

## 6. Validate on the target
Validate at the target's real sizes and inputs (touch, and pointer + keyboard). Run
`checklists/design-quality.md`; platform consistency is judged against the **target**
platform's conventions, not the source's. State plainly what is approximated.

A worked example: `examples/ecommerce-app.md`.
