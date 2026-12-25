# Attribution and Sources

All text in this skill was written for this project. No files were copied from the projects
below. They were studied (November 2026) for structure, emphasis and technique; where a specific
formula, parameter or idea was learned from one of them, it is credited here.

## Community skills studied

| Project | Author | License (as found) | What was learned | What was not taken |
| --- | --- | --- | --- | --- |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) — `skills/apple-design` | Emil Kowalski | MIT (LICENSE file, © 2026 Emil Kowalski) | The framing of fluid motion for the web: response on pointer-down, interruptibility, velocity handoff, momentum projection, rubber-banding, damping/response thinking, size-specific tracking | Its text and structure; its "translucent nav everywhere" default (narrowed here to the functional layer with a budget) |
| [Dimillian/Skills](https://github.com/Dimillian/Skills) — `swiftui-liquid-glass` | Thomas Ricouard | MIT (LICENSE file, © 2026 Thomas Ricouard) | SwiftUI Liquid Glass API usage patterns: container grouping, modifier order, `glassEffectID` morphing, availability gating | Its text and snippets; its listing of cards as glass targets (contradicts the layer rule adopted here) |
| [haider-nawaz/liquid-glass-skill](https://github.com/haider-nawaz/liquid-glass-skill) | Haider Nawaz | README states MIT; no LICENSE file in the repository | Migration order (remove what fights system materials first), practical pitfalls: hit-testing with `contentShape`, grouping for performance, sheet backgrounds | Its text, snippets and reference files; platform claims that could not be confirmed were left out |
| [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill) | dickwu | **No license file.** The README says the bundled guideline text belongs to Apple; the repository's own material is offered "as is" | Review method: lenses in priority order, severity levels, "numbers not adjectives", the craft/anti-template lens, cross-platform vocabulary mapping, the two-layer Liquid Glass rule set | Everything verbatim. Its 120+ bundled HIG pages are Apple's copyrighted text and are **not** redistributed here |

Because two of these repositories carry no license file, nothing from them is reproduced;
only ideas and facts — which are not copyrightable — informed this skill's independent wording.
The MIT notices of the two MIT-licensed projects are acknowledged here although no substantial
portion of either was copied. If you are an author of one of these projects and believe
something here is too close to your work, please open an issue.

Formulas credited to their origin: the momentum-projection function and the rubber-band function
in `references/gestures-and-interactions.md` come from Apple's *Designing Fluid Interfaces*
(WWDC 2018) material, as popularized for the web by Emil Kowalski's skill.

## Apple sources

Facts, terminology and guidance were summarized in original wording from public Apple material:

- Human Interface Guidelines — <https://developer.apple.com/design/human-interface-guidelines/>
  (Materials, Color, Typography, Layout, Motion, Accessibility, Dark Mode, Branding, and
  component pages)
- Developer documentation — *Applying Liquid Glass to custom views*; *Landmarks: Building an app
  with Liquid Glass*; `glassEffect(_:in:)`, `GlassEffectContainer`, `GlassButtonStyle`
- WWDC sessions — *Designing Fluid Interfaces* (2018), *The Details of UI Typography* (2020),
  *Designing Audio-Haptic Experiences* (2019), *Meet Liquid Glass*, *Get to know the new design
  system*, *Build a SwiftUI app with the new design* (2025)

- Checked 2026-12-25 for 3D: `Model3D`, `RealityView`, `realityViewCameraControls(_:)`, `CameraControls`,
  `rotation3DEffect`, SceneKit availability, *Previewing a Model with AR Quick Look*. Also the npm and
  documentation pages of `@google/model-viewer` (Google) and three.js, and WCAG 2.2 criterion 2.5.7
- Checked 2026-12-22 for the 27 releases: *Designing for iPhone Duo*, *Designing for macOS*,
  *Gestures*, *Pointing devices*, *Layout*, *Tab bars*, *Toolbars* (HIG); *Preparing your app for
  iPhone Duo*, *Adopting Liquid Glass*, `UIDesignRequiresCompatibility`, *Transitioning to the UIKit
  scene-based life cycle*, SwiftUI and UIKit updates, iOS 27 release notes

Apple's documentation is © Apple Inc. This skill does not reproduce it. Apple, Liquid Glass,
SF Pro, SF Symbols, SwiftUI, UIKit, AppKit, iOS, iPadOS, macOS and Apple Pay are trademarks of
Apple Inc. This project is not affiliated with or endorsed by Apple.

## Security standards (OWASP)

The `security/` folder and the security checklists are original text. They cite category and
chapter names so readers can find the source; they do not reproduce OWASP text. Checked
December 2026:

| Project | Version used | License (as found) | Used for |
| --- | --- | --- | --- |
| [OWASP Top 10](https://top10.owasp.org/2025) | 2025 | CC BY 3.0 (page footer) | Category names A01–A10 used to tag findings |
| [OWASP ASVS](https://github.com/OWASP/ASVS) | 5.0.0 (May 2025) | CC BY-SA 4.0 | Chapter names V1–V17; structure of verification topics |
| [OWASP MASVS](https://github.com/OWASP/masvs) | 2.1.0 | CC BY-SA 4.0 | Mobile control-group names |
| [OWASP MASTG](https://github.com/OWASP/mastg) | 2.0.0 | CC BY-SA 4.0 | Referenced as the mobile testing procedure source |
| [OWASP Cheat Sheet Series](https://cheatsheetseries.owasp.org) | current | CC BY-SA 4.0 | Password-hashing parameters, session and header guidance (facts, restated) |

OWASP is a trademark of the OWASP Foundation. This project is not affiliated with or endorsed
by OWASP. Nothing here is a certification or a compliance claim.

Platform security facts were summarized from vendor documentation: Firebase (Security Rules,
App Check, Cloud Functions, Authentication), Supabase (Row Level Security, API keys), Convex
(authentication, internal functions, validation), Next.js (Server Actions, data security,
environment variables), Apple (Keychain Services, App Transport Security, App Attest,
AuthenticationServices), Android, Expo and Flutter, and NIST SP 800-63B for password guidance.

## Other standards

- Web Content Accessibility Guidelines (WCAG) 2.2 — W3C
- Agent Skills specification — <https://agentskills.io>

## Requirements for redistributors

- Keep `LICENSE` and this file with any copy or fork.
- Do not add Apple's guideline text, Apple fonts, SF Symbols artwork, or Apple logos.
- Do not present the skill, or interfaces produced with it, as official Apple work.
