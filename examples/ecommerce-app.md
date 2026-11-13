# Example: E-commerce — iOS design adapted to a responsive PWA (Next.js)

**Prompt:** "We have an iOS shopping app. Build the same experience as a responsive PWA."
**Workflow:** `workflows/platform-adaptation.md`

## Portable intent vs. platform-bound

| Portable (keep) | Platform-bound (replace) |
| --- | --- |
| Photography-led browsing; quiet chrome | `TabView`, `NavigationStack`, system sheets |
| Token roles, type scale ratios, 4-pt spacing | SF Pro / SF Symbols → system font stack + open icon set |
| Product zoom from grid to detail (signature) | `navigationTransition(.zoom)` → View Transitions API |
| Bottom-reachable Add to Bag | Liquid Glass bars → translucent adaptation with fallbacks |
| Calm, fast checkout | Haptics → none (unsupported on iOS Safari) |
| | Edge-swipe back → visible back button + real URLs |
| | Apple Pay button → official Apple Pay JS button element, never a drawn one |

## Brief

```text
Purpose:        Browse and buy a small catalog of home goods.
Audience:       Shoppers on phones (70%), mixed iOS/Android, variable networks.
Platform:       Next.js (App Router) PWA. Apple-inspired, installable; not native.
Primary tasks:  1 Find a product  2 Add to bag  3 Check out
Mode:           B Premium for browse/detail (was C on iOS — lowered for low-end Android and
                network cost) · A Native & Functional for checkout (money override).
Signature:      Product image expands from the grid into the detail page.
```

## Structure

| iOS | PWA compact | PWA expanded |
| --- | --- | --- |
| Tab bar: Shop · Search · Saved · Bag | Bottom nav, same four | Top bar with links + bag; no bottom nav |
| Push to product detail | Route `/p/[slug]`, in-app back button | Same route, two-column detail |
| Sheet: size picker | Bottom-sheet `<dialog>` | Popover anchored to the size button |
| Checkout stack | One column, step per screen | Centered 560 px column + order summary |

## Glass map

| Surface | Decision |
| --- | --- |
| Bottom nav / top bar | Translucent adaptation — product photos scroll beneath |
| Sticky Add to Bag bar on product page | Translucent adaptation, one accent-filled button |
| Product cards, bag rows, checkout form | Opaque. Checkout has **no** translucency at all |
| Low-end / no `backdrop-filter` / reduced transparency | Opaque `--surface-elevated` |

## Key code

```tsx
// app/layout.tsx
export const viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" },
               { media: "(prefers-color-scheme: dark)", color: "#000000" }],
};
```

```css
.shell { min-height: 100dvh; padding-bottom: calc(64px + env(safe-area-inset-bottom)); }
.nav { position: fixed; inset: auto 0 0; display: grid; grid-auto-flow: column;
  padding-bottom: env(safe-area-inset-bottom); background: var(--glass-fill);
  -webkit-backdrop-filter: blur(24px) saturate(170%); backdrop-filter: blur(24px) saturate(170%);
  border-top: 0.5px solid var(--separator); }
.nav a { min-height: 49px; display: grid; place-items: center; font-size: 0.6875rem; touch-action: manipulation; }
.nav a[aria-current="page"] { font-weight: 700; background: var(--fill); border-radius: 12px; } /* not accent text: it fails contrast when colorful photos scroll beneath */
@media (min-width: 1024px) { .nav { display: none; } .shell { padding-bottom: 0; } }
@media (prefers-reduced-transparency: reduce) { .nav { background: var(--surface-elevated); backdrop-filter: none; } }
@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { .nav { background: var(--surface-elevated); } }

.grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); }
.card img { aspect-ratio: 4 / 5; object-fit: cover; border-radius: 16px; background: var(--fill); }

/* In standalone mode there is no browser chrome: the in-app back button is the only way back */
.back { display: none; }
@media (display-mode: standalone) { .back { display: inline-grid; min-width: 44px; min-height: 44px; } }
```

```tsx
"use client";
// Shared-element product zoom, progressively enhanced
export function ProductLink({ slug, children }: { slug: string; children: React.ReactNode }) {
  const router = useRouter();
  return (
    <a href={`/p/${slug}`} onClick={(e) => {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || reduce) return;        // normal navigation
      e.preventDefault();
      (e.currentTarget.querySelector("img") as HTMLElement).style.viewTransitionName = "product";
      document.startViewTransition(() => router.push(`/p/${slug}`));
    }}>{children}</a>
  );
}
```

On desktop the back button stays hidden only when the browser's own Back is available; many
teams show it everywhere for consistency — either is acceptable if stated.

## PWA specifics applied

- Manifest with maskable icons; `apple-touch-icon`; light/dark `theme-color`.
- Service worker: app-shell + image cache, explicit offline page, bag persisted locally.
- Install: Android uses the browser prompt; iOS gets a one-time dismissible hint ("Share → Add to
  Home Screen"). No nagging.
- Inputs at 16 px+ (no zoom on focus), `autocomplete` on every checkout field, `inputmode` set.
- No imitation status bar or iOS alerts; Android users get the same brand system, and the system
  back gesture works because every screen is a real route.

## Correct vs. incorrect here

| Incorrect | Correct |
| --- | --- |
| "Native iOS experience on the web" | "Apple-inspired, installable web app" |
| Emulating edge-swipe-back with a JS gesture | Real routes + a back button in standalone mode |
| Drawing an Apple Pay button in CSS | Apple's official button element via Apple Pay JS |
| Glass checkout form | Plain, high-contrast, boring-on-purpose checkout |
| Relying on a vibration for "added to bag" | Visible confirmation (button morphs to ✓, bag badge updates, `aria-live` announcement) |
