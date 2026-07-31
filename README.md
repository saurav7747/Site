# APEX 450R — scroll-driven 3D product site

A single-page, scroll-driven 3D product experience for a KTM-style
performance motorcycle. Next.js 14 (App Router) + TypeScript + Tailwind,
`@react-three/fiber` + `@react-three/drei` for the 3D layer, GSAP +
ScrollTrigger + Lenis for the scroll choreography.

## Quick start

```bash
npm install
npm run dev
```

Open http://localhost:3000. Without any assets added, the site runs against
a procedural placeholder bike (see below) — everything is fully functional
out of the box.

## Add your own bike model (optional)

1. Draco-compress your `.glb` and drop it at `public/models/bike.glb`.
2. Copy the Draco decoder files into `public/draco/` .
3. Name the top-level nodes for engine / front wheel / rear wheel /
   bodywork so the explode + colourway behaviour can find them.

Full details in `public/models/README.md` and `public/draco/README.md`.
Until you do this, `ModelErrorBoundary` catches the failed load and renders
`PlaceholderBike.tsx` automatically — a stylised bike built from primitives
with the same part-based explode/spin/colour behaviour a real model would
have.

## How the scroll experience is wired

- **`lib/gsapSetup.ts`** — registers ScrollTrigger once; every other module
  imports `gsap`/`ScrollTrigger` from here.
- **`components/providers/LenisProvider.tsx`** — creates the Lenis instance,
  drives `lenis.raf` from `gsap.ticker`, sets `lagSmoothing(0)`, and calls
  `ScrollTrigger.update` on every Lenis `scroll` event. Skipped entirely
  under `prefers-reduced-motion`.
- **`lib/scrollProgressStore.ts`** — the single master `ScrollTrigger`
  (`scrub: 1`) spanning the whole document (`top top` → `bottom bottom`).
  Everything else reads progress (0→1) from here instead of creating more
  triggers.
- **`hooks/useScrollProgress.ts`** — the public hook: reactive 0..1 progress
  for React UI (telemetry rail, sticky CTA). Inside the r3f render loop,
  code reads `getProgress()` directly (no React re-render per frame).
- **`lib/cameraKeyframes.ts`** — one keyframe per section (camera position,
  look-at, bike Y-rotation, explode amount, FOV). `sampleKeyframes()`
  interpolates continuously between them from scroll progress.
- **`components/canvas/CameraRig.tsx`** — every `useFrame`, samples the
  keyframe path and *damps* the camera/bike/explode state toward it
  (`THREE.MathUtils.damp`), so motion is always easing toward a target and
  never snaps, even though the underlying scroll is a scrubbed timeline.
- **`components/canvas/BikeModel.tsx`** / **`PlaceholderBike.tsx`** — own
  the actual part transforms (explode offsets, wheel spin) driven by a
  shared `motionRef` written by `CameraRig`.
- **`components/ui/SplitHeadline.tsx`** — the word-by-word reveal
  (`yPercent: 110`, `stagger: 0.05`, `power4.out`), with its own
  ScrollTrigger per instance — independent of the master pinned timeline.

## Performance & responsiveness

- Canvas is lazy-loaded client-only via `next/dynamic({ ssr: false })`.
- `dpr` is clamped to `[1, 2]` on desktop, forced to `1` on mobile.
- `hooks/useIsMobile.ts` feeds a `motionScale` into `sampleKeyframes()` that
  tightens the camera's orbit range and shrinks the explode distance on
  small screens.
- `hooks/useReducedMotion.ts` swaps the entire 3D scene for a static CSS
  `PosterFallback` and disables Lenis smoothing.
- The GLB is expected Draco-compressed with a self-hosted decoder (see
  `public/draco/`).

## Project structure

```
app/                     layout, page, globals.css
components/canvas/       Scene, CameraRig, BikeModel, PlaceholderBike, Loader
components/providers/    LenisProvider
components/sections/     Hero, Engine, Chassis, Wheels, Configurator, Specs
components/ui/           SplitHeadline, Counter, LeaderCallout, ScrollProgressIndicator,
                          StickyCTA, PosterFallback, Section
hooks/                   useScrollProgress, useLenis, useReducedMotion, useIsMobile
lib/                     gsapSetup, scrollProgressStore, cameraKeyframes,
                          bikeMaterialsStore, constants, utils
public/models/           bike.glb goes here
public/draco/            Draco decoder files go here
```

## Known simplifications (documented, not hidden)

- `LeaderCallout` positions are hand-authored CSS percentages rather than
  projected from real 3D anchor points via `camera.project()` — swap in a
  projected version if you want the callouts to track a moving/rotating
  model precisely.
- `BikeModel`'s part detection is name-pattern-based (see
  `public/models/README.md`) since the real asset's node names aren't
  known in advance.
