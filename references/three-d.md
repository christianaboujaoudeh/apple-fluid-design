# 3D — when to use it, how much, and how

3D is a way to show things that are three-dimensional. Read this when the technique ledger in
`design-direction.md` raises it, or when the user asks for 3D, depth, tilt, a model viewer or AR.
API facts were checked on Apple's documentation, npm and the model-viewer docs on 2026-12-25. The levels, budgets and
limits are this skill's judgment.

## The gate

Answer in order. Stop at the first **no**: use level 1 if a picture of the object helps people
recognize it, otherwise level 0.

1. **Is there a real object, space or structure?** A product, room, body, machine, building, terrain.
2. **Does seeing it from another side, at scale or opened up answer a question people have?** "What
   does the back look like?", "Will it fit?", "Which part do I replace?"
3. **Would photos, a short video or a flat diagram answer it less well?** If a photo does the job,
   use the photo.
4. **Is there an asset, or a shape simple enough to build in code?** Cards, boxes, bottles and
   cylinders can be coded. Shoes, cars, faces and furniture need a real model file. Say so before
   designing around one, and never present a rough stand-in as the finished product.
5. **Can the target devices run it, and is there a flat version for those that cannot?**

Refuse by default: 3D charts (tilt distorts comparison), 3D text or controls, floating shapes behind a
hero, endless spinning, tilt on every card in a list, a scene the user must cross to reach a task. If the client insists, follow the ledger rules in
`design-direction.md`.

**The model is promised but not here.** Build a plain stand-in from simple shapes, label it on the
page and in the report as a stand-in, keep one place to swap in the real file, and list what you
need from the client. Never invent real dimensions: mark them as samples.

**"Will it fit?" is a measuring question.** Use 3D to show the shape, then a flat drawing to scale
and the numbers to answer it. Perspective hides the last few centimeters.

## Choose the lowest level that answers the question

| Level | What it is | Fits | Cost |
| --- | --- | --- | --- |
| 0 None | Flat interface | Most screens | — |
| 1 Still | A rendered or photographed picture of the object | Lists, reports, thumbnails, email | An image |
| 2 Depth | A flat item that tilts or flips | A card, ticket or pass with two sides | CSS or one modifier |
| 3 Object | One model people can turn, recolor or open | Product page, device picker, part finder | A 3D runtime and a model |
| 4 Scene | A space people move through, or AR in the room | Room planning, training, Vision Pro | A dedicated build and its own testing |

| Mode | Ceiling | Condition |
| --- | --- | --- |
| A Native & Functional | 1; 3 when the object **is** the task (part finder, anatomy, floor plan) | System look around it, no showpiece motion |
| B Premium | 2; 3 on one surface | Moves only when the person moves it |
| C Expressive | 3 | One object per flow |
| D Flagship | 4 | Flat version is complete, not a fallback message |

The safety, money and health overrides in `design-modes.md` still apply: no 3D in checkout,
payment, consent, alarms or dosing.

## Same technique, different design

The object, light and stage come from the project's direction. Do not reuse one studio setup.

| Project | Object treatment | Around it |
| --- | --- | --- |
| Running-shoe shop | Bright side light, sole visible, quick to turn | Saturated brand field, short copy |
| Watch repair manual | Even light, no shadow drama, parts separate in order | Neutral page, numbered steps, part numbers |
| Ceramics studio | Soft window light, slow and heavy to turn | Off-black page, photographs lead, model second |
| Loyalty pass | Level 2 flip, no model | The rest is a normal list |
| Sales report | Level 1 product stills beside flat bars | A plain table and chart |

## Behavior

- **It answers the hand.** Turning tracks the pointer one to one and coasts to a stop. Nothing
  rotates by itself. A single short turn may explain a change, such as switching products.
- **Never drag only.** WCAG 2.2 criterion 2.5.7 asks for a way without dragging: add view buttons
  (Front, Side, Back) or a slider, and keep both keyboard operable.
- **Do not trap scrolling.** Horizontal drags turn the object, vertical ones scroll the page. No
  wheel zoom unless the viewer is full screen.
- **Text stays in the interface layer.** Labels, prices and buttons are real text beside or over the
  canvas, never baked into the model. Check contrast at the worst angle.
- **Give it a name.** The canvas has a text alternative that says what is shown and is updated when
  the color or part changes. Facts visible in the model also exist as text.
- **Reduce Motion:** no coasting, spins or camera moves; changes are instant or a short cross-fade.
  Turning by hand still works.

## Moving parts: fold, open, take apart

- One control owns the movement: a slider with named stops, so people can stop, go back and repeat.
  Do not tie it to page scroll. It must be reversible halfway.
- Show the state in text beside it: the step, what to do, the size now.
- Color only the parts people touch. Keep the camera distance fixed, so smaller looks smaller. Check
  that the part being moved is visible from the starting angle.
- Ask the model's author for separate, named nodes with origins on the joints, in meters, plus the
  real order and travel. Engineering CAD usually arrives as one lump or thousands of parts and needs
  reducing first: plan for it.

## Performance and failure

- Paint a still poster first, then load the runtime and model when the object nears the screen. The
  primary action must work before the 3D arrives.
- Draw only when something changes. No permanent animation loop; stop when hidden or off screen.
- Cap pixel ratio at 2. One live canvas per screen; use stills for the rest.
- Set a budget and report the real numbers. Starting point: model under 3 MB, textures 1K to 2K,
  compressed geometry.
- The runtime counts too. Measured gzipped on 2026-12-25: `<model-viewer>` 4.4.0 about 290 KB, three.js
  r188 about 200 KB before loaders. A CSS tilt costs nothing, which is why level 2 comes first.
- No WebGL, a failed download, data saver: keep the poster and every control that does not need 3D.
- **Graphics context loss is real.** Browsers drop WebGL contexts under memory pressure and leave a
  blank canvas. Redraw after `webglcontextrestored`, and rebuild anything rendered at start-up,
  such as a generated environment map. Test it with the `WEBGL_lose_context` extension.

## Building it

| Need | Use | Facts to respect |
| --- | --- | --- |
| Tilt or flip, web | CSS `perspective`, `rotateY`, `backface-visibility` | Hide the far side from assistive technology |
| One model, web | `<model-viewer>` | glTF/GLB. Built-in poster, camera control, AR. Pin the version |
| Custom object or scene, web | three.js (React: react-three-fiber) | Import only on the page that needs it. Color handling changed in r152; do not copy older snippets |
| Tilt or flip, SwiftUI | `rotation3DEffect(_:axis:anchor:anchorZ:perspective:)` | iOS 13+ |
| One model, iPhone, iPad, Mac | `RealityView` with `realityViewCameraControls(.orbit)` | iOS 18+, macOS 15+. The camera modifier is not on visionOS |
| One model, Vision Pro | `Model3D` | visionOS only; it is **not** available on iOS |
| "See it in your room" | AR Quick Look with USDZ | People place, move and scale it with system gestures |
| Android, Flutter, React Native | Look up the current renderer first | Do not assume an Apple API or a web package runs there |

**Avoid SceneKit for new work:** Apple's documentation ends its availability at OS 26.0. Keep it only
in existing code, and flag the move to RealityKit.

Web, one model. The buttons work without dragging:

```html
<model-viewer id="chair" src="chair.glb" poster="chair.webp" loading="lazy"
  alt="Oak lounge chair with a woven seat" camera-controls disable-zoom
  touch-action="pan-y" interaction-prompt="none" camera-orbit="30deg 75deg auto"></model-viewer>
<div role="group" aria-label="View">
  <button data-orbit="0deg 75deg auto">Front</button>
  <button data-orbit="90deg 75deg auto">Side</button>
  <button data-orbit="180deg 75deg auto">Back</button>
</div>
<script type="module">
  const viewer = document.getElementById('chair');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('[data-orbit]').forEach((button) => {
    button.addEventListener('click', () => {
      viewer.cameraOrbit = button.dataset.orbit;
      if (calm.matches) viewer.jumpCameraToGoal();
    });
  });
</script>
```

SwiftUI on iOS 18+ (a sketch from the documentation, not compiled here):

```swift
RealityView { content in
    if let chair = try? await ModelEntity(named: "Chair") {
        content.add(chair)
    }
} placeholder: {
    Image("ChairPoster").resizable().scaledToFit()
}
.realityViewCameraControls(.orbit)
.accessibilityLabel("Oak lounge chair with a woven seat")
```

## Before you call it done

- [ ] The gate's answers are written down, with the level and the surfaces that stay flat.
- [ ] The object is recognizable at first glance from its starting angle.
- [ ] Every view can be reached without dragging, and by keyboard.
- [ ] Reduce Motion, no WebGL and a lost context were each tried, not assumed.
- [ ] It was looked at in light and dark, on a phone width, with the slowest device in scope if you
      have it. If you do not, say so.
- [ ] Download size and any missing model file are in the report.
