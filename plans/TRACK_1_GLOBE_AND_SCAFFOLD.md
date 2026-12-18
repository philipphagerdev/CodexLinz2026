# 🌍 TRACK 1 PLAN — Scaffold, 3D Globe Engine & Integration

**Owner:** Track 1 Lead (Claude Opus 5.5 + Neon 4 + Nano Banana 3 Pro)  
**Repo:** `https://github.com/philipphagerdev/CodexLinz2026`  
**Branches:** Push initial scaffold to `main` (min 0–10), then work on `track-1-globe`  
**Timebox:** 90 Minutes Total

---

## 1. Your Exact File Ownership

**ONLY you edit these files:**
- Project root config (`package.json`, `next.config.*`, `tsconfig.json`, `tailwind.config.*`, `.env.example`, `.gitignore`)
- `types/trip.ts` *(locked at minute 10 — do not break after teammates branch!)*
- `lib/mockTrips.ts` *(2 rich mock trips so Tracks 1, 2, and 3 can develop immediately)*
- `app/layout.tsx`, `app/globals.css`, `app/page.tsx`
- `components/globe/*` *(your core deliverable!)*
- Initial stub files at minute 8 for `components/onboarding/OnboardingWizard.tsx`, `components/journey/JourneyExplorer.tsx`, and `app/api/generate-trip/route.ts` *(after minute 10, hands off those files — Tracks 2, 3, and 4 take ownership!)*.

---

## 2. Phase 1 (Minutes 0–10): Starter Scaffold Push to `main`

Your first job is to unblock all 3 teammates within 10 minutes!

### Step 1.1: Clone & Initialize Next.js
```bash
git clone https://github.com/philipphagerdev/CodexLinz2026.git
cd CodexLinz2026
# Initialize Next.js App Router + TypeScript + Tailwind in current directory
npx create-next-app@latest . --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
```
*(If `create-next-app` complains about `README.md`/`LICENSE`, scaffold into a temp subfolder and move files up, keeping `.git`, `README.md`, and `LICENSE`.)*

### Step 1.2: Install All Shared Packages Upfront (So Teammates Don't Touch `package.json`)
```bash
npm install framer-motion lucide-react react-globe.gl three zod openai clsx tailwind-merge
npm install -D @types/three
```

### Step 1.3: Configure `next.config.ts` for External Images
Ensure `images: { unoptimized: true }` is set so external Wikimedia/Pexels/AI data URLs never throw Next.js image domain errors during the hackathon:
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
```

### Step 1.4: Commit the Locked Files to `main`
1. Create `types/trip.ts` verbatim from `MASTER_PLAN.md`.
2. Create `lib/mockTrips.ts` containing **2 complete, realistic `TripPlan` objects** starting from Linz, Austria (one 7-day Roundtrip Coastal Portugal/Spain escape, one 5-day One-Way Alpine/Dolomites & Venice adventure) with real lat/lng coordinates and working Unsplash/Wikimedia image URLs for every lodging, food, and activity card.
3. Create minimal compiling stubs for:
   - `components/globe/GlobeStage.tsx` (placeholder full-screen dark canvas)
   - `components/onboarding/OnboardingWizard.tsx` (simple button calling `onSubmit` with sample `TripRequest`)
   - `components/journey/JourneyExplorer.tsx` (simple stop switcher + Regenerate/Like buttons)
   - `app/api/generate-trip/route.ts` (returns a mock trip from `lib/mockTrips.ts` after a 1.2s delay so the spinning globe animation can be tested immediately!)
   - `app/api/postcard/route.ts` (returns `{ postcardImageUrl: fallbackUrl, generated: false }`)
4. Wire `app/page.tsx` cleanly to hold the top-level state (`phase`, `lastRequest`, `currentTrip`, `activeStopIndex`, `isPlayingRoute`, `excludeDestinations`, `savedTrips`) and connect `GlobeStage`, `OnboardingWizard`, and `JourneyExplorer`.
5. Push to `main` and tell teammates: **"Scaffold is live on `main`! Pull and cut your branches."**
6. Immediately cut your own branch:
   ```bash
   git checkout -b track-1-globe
   ```

---

## 3. Phase 2 (Minutes 12–65): Build the Showstopping 3D Globe Engine (`components/globe/*`)

This is the centerpiece judges will remember! Make it buttery smooth, dramatic, and deeply interactive.

### Architecture inside `components/globe/`
1. **`GlobeStage.tsx`** — Client wrapper that dynamically imports `GlobeCanvas.tsx` using `next/dynamic(..., { ssr: false })` (critical because `react-globe.gl` / Three.js accesses `window`), with a sleek starfield fallback while WebGL boots.
2. **`GlobeCanvas.tsx`** — The interactive `react-globe.gl` Three.js WebGL Earth.
3. **`GlobeHudOverlay.tsx`** — Subtle atmospheric UI overlays that belong to the globe itself:
   - During `phase === 'spinning'`: A futuristic pulsing HUD badge (*"Charting your secret route..."*, *"Matching budget & vibes..."*, *"Locking hidden gems..."* cycling smoothly with Framer Motion) + subtle orbital radar ring around the globe center.
   - During `phase === 'exploring'`: Minimal floating camera controls (e.g., **"Overview"** button to zoom back out to see the whole route, **"Auto-Orbit"** toggle, and a subtle active-stop coordinate HUD like `37.0194° N, 7.9304° W`).

### Key Visual & Animation Features to Nail
1. **High-Impact Earth Textures & Atmosphere:**
   - Use night-earth / blue-marble texture (bundled locally in `public/textures/` or reliable unpkg `three-globe` textures with fallback):
     - `globeImageUrl`: `//unpkg.com/three-globe/example/img/earth-night.jpg` (or `earth-blue-marble.jpg` — `earth-night.jpg` looks INSANE on the Midnight Atlas dark theme because city lights glow!)
     - `bumpImageUrl`: `//unpkg.com/three-globe/example/img/earth-topology.png`
     - `backgroundImageUrl`: `//unpkg.com/three-globe/example/img/night-sky.png` (or transparent background over CSS deep-space starfield gradient)
     - `showAtmosphere={true}`, `atmosphereColor="#38bdf8"`, `atmosphereAltitude={0.22}`
2. **4 Distinct Globe Modes driven by `phase` & props:**
   - **Mode A — `onboarding`:** Slow, dreamy auto-rotation (`controls.autoRotate = true`, `autoRotateSpeed = 0.5`). When the user picks a starting city (`origin`), smoothly rotate camera toward `origin.lat / origin.lng` at altitude `2.3` with a soft glowing home beacon!
   - **Mode B — `spinning` (Generating / Regenerating):** Crank up `autoRotateSpeed` to `6.0`, smoothly pull camera altitude out to `2.6`, and animate glowing randomized "scanning" arcs / pulsing radar rings across the globe so the user *feels* the AI exploring the world!
   - **Mode C — `exploring` (Trip Reveal & Stop Focus):**
     - Immediately upon receiving `trip`, launch **animated glowing route arcs** sequentially (staggered reveal!):
       - Outbound legs (`Origin → Stop 1 → Stop 2 → ...`): Cyan-to-Violet glowing dashed/animated arcs (`arcDashLength={0.4}`, `arcDashGap={0.2}`, `arcDashAnimateTime={1800}`, `arcAltitudeAutoScale={0.45}`).
       - Return leg (only if `trip.isRoundtrip === true`): Warm **Amber/Gold** (`#f59e0b`) arc curving cleanly back from the final stop to `trip.origin`!
     - Render **pulsing concentric rings** (`ringsData`) at the Origin and every Stop, with the currently focused stop pulsing brighter & larger.
     - Render **clickable HTML markers / floating pills** (`htmlElementsData`) at each stop showing its stop number + city name (e.g., `1 · Lagos`, `2 · Seville`) + home pin (`Home · Linz`). Clicking any marker calls `onSelectStop(index)`.
     - **Camera Fly-To (`pointOfView`):**
       - When `activeStopIndex === -1`: Fly smoothly (`1200ms`) to the geographic midpoint of all stops at an altitude scaled to the route's bounding box (`1.4`–`2.4`) so the entire journey arc is framed cleanly (slightly shifted left on desktop so the right-side Journey Drawer doesn't cover the route!).
       - When `activeStopIndex >= 0`: Fly smoothly (`1100ms`) right over `stops[activeStopIndex]` at `altitude: 0.75` (slightly offset longitude by `+4°` on wide screens so the stop sits centered in the open left 60% of the screen next to the drawer!).
   - **Mode D — `isPlayingRoute === true` (Cinema Tour):**
     - Automatically steps `activeStopIndex` from `0` through `stops.length - 1` every `3.8` seconds (then zooms out to overview `-1` and calls `onRoutePlaybackEnd()`), creating an unforgettable hands-free demo sequence!
3. **Resize Safety:** Measure container width/height with a `ResizeObserver` so the globe never overflows or stretches on projector screens (1920x1080 / 1280x720).

---

## 4. `app/page.tsx` Wiring & Orchestration Checklist

Keep `app/page.tsx` super clean and resilient:
- Holds state:
  - `phase: AppPhase` (`'onboarding' | 'spinning' | 'exploring'`)
  - `previewOrigin: StartLocation | null` (defaults to Linz, Austria `48.3069, 14.2858`)
  - `lastRequest: TripRequest | null`
  - `trip: TripPlan | null`
  - `activeStopIndex: number` (`-1` on initial reveal, then auto-selects `0` after 1.5s so the first stop opens smoothly)
  - `isPlayingRoute: boolean`
  - `isRegenerating: boolean`
  - `excludeDestinations: string[]` (appends every generated trip's cities on Regenerate so you never see the same route twice!)
  - `savedTrips: TripPlan[]` (synced via Track 3's `lib/savedTrips.ts` once merged, or clean localStorage helper)
- `handleGenerate(request: TripRequest)`:
  1. Sets `phase = 'spinning'`, `isPlayingRoute = false`, saves `lastRequest`.
  2. Runs `POST /api/generate-trip` in parallel with a **minimum 1600ms spin timer** (so even if the API or fallback is super fast, the globe reveal animation feels intentional and dramatic!).
  3. On success: sets `trip`, appends `trip.stops.map(s => s.city)` to `excludeDestinations`, sets `phase = 'exploring'`, sets `activeStopIndex = -1` (brief full-route arc view), then after `1400ms` transitions to `activeStopIndex = 0`.
  4. Fires async `POST /api/postcard` in the background; when it resolves, patches `trip.postcardImageUrl` seamlessly without blocking!
- `handleRegenerate()`:
  - Re-runs `handleGenerate` with `{ ...lastRequest, excludeDestinations, randomSeed: crypto.randomUUID() }`.

---

## 5. Phase 3 (Minutes 70–90): Merge, Smoke Test & Demo Polish

1. Merge branches into `main` in order:
   - `track-4-ai-backend` → `main`
   - `track-2-onboarding` → `main`
   - `track-3-journey` → `main`
   - `track-1-globe` → `main`
2. Run `npm run build` and fix any TypeScript/import edge cases.
3. Verify `.env.local` has `OPENAI_API_KEY` (and optional `GEMINI_API_KEY` / `PEXELS_API_KEY`).
4. **Demo Safety Check:**
   - Test 1 full Roundtrip generation from Linz → verify return amber arc + every hotel/food/activity card shows a real picture.
   - Test **"Play Route"** cinema fly-through.
   - Test **"Like"** → check Saved Trips drawer.
   - Test **"Regenerate"** → verify a completely different geographic destination appears!
   - Test toggling **One-Way** → verify no return arc.

---

## 6. Definition of Done (Track 1)
- [ ] Starter scaffold + `types/trip.ts` + `lib/mockTrips.ts` pushed to `main` by minute 10.
- [ ] Full-screen 3D `react-globe.gl` Earth renders smoothly with zero SSR errors.
- [ ] Animated outbound cyan arcs + conditional roundtrip amber arc + clickable numbered pins + pulsing rings.
- [ ] Smooth `pointOfView` camera fly-to synced with stop selection & "Play Route" cinema tour.
- [ ] Dramatic spinning animation during trip generation & regeneration.
- [ ] All 4 branches cleanly merged into `main` with passing `npm run build`.
