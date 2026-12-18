# ✨ TRACK 2 PLAN — Onboarding "Vibe Deck" Wizard & Visual Art

**Owner:** Teammate 2 (Astra 6.3 + GPT Image Generation)  
**Repo:** `https://github.com/philipphagerdev/CodexLinz2026`  
**Branch:** `track-2-onboarding`  
**Timebox:** 90 Minutes Total

---

## 1. Mission Summary

You own the **first 20 seconds of the user experience**: a jaw-dropping, tactile, animated onboarding flow floating as frosted glass over the live spinning 3D globe!

Users will:
1. **Stage 1 (Trip Guardrails):** Pick their **Start Location**, **Budget (€)**, **Duration (days)**, and toggle **Roundtrip vs. One-Way**.
2. **Stage 2 (5 Snappy Visual Vibe Questions):** Answer interactive, image-rich preference cards (Beaches ↔ Mountains, Relaxing ↔ Adrenaline, Street Food ↔ Fine Dining, Hidden Gems ↔ Iconic Landmarks, Slow ↔ Packed + optional wild-card wish).
3. Click **"Spin the Globe"** to launch the AI trip generator and globe reveal!

---

## 2. Strict File Ownership (ZERO Merge Conflicts)

**ONLY create or edit files in these paths:**
- `components/onboarding/*` (main export MUST be `components/onboarding/OnboardingWizard.tsx`)
- `public/images/vibes/*` (bespoke vibe card artwork generated with GPT Image!)

**DO NOT EDIT:** `package.json`, `types/trip.ts`, `app/page.tsx`, `components/globe/*`, `components/journey/*`, `app/api/*`.

### Git Workflow
```bash
# Wait for Track 1 to announce "Scaffold is live on main!" (~minute 10)
git clone https://github.com/philipphagerdev/CodexLinz2026.git
cd CodexLinz2026
git pull origin main
npm install
git checkout -b track-2-onboarding
npm run dev
```
> **Pro tip (Minutes 0–10 while waiting for scaffold):** Generate your 10 vibe card images with GPT Image right away so you can drop them straight into `public/images/vibes/` the second you pull!

---

## 3. Exact Contract You Must Implement (`types/trip.ts`)

Your main component **`components/onboarding/OnboardingWizard.tsx`** must export:

```ts
'use client';

import type {
  OnboardingWizardProps,
  StartLocation,
  TripRequest,
  VibePreferences,
} from '@/types/trip';

// Exact interfaces from types/trip.ts (DO NOT change):
// export interface StartLocation {
//   name: string;        // e.g. "Linz, Austria"
//   country: string;     // e.g. "Austria"
//   lat: number;
//   lng: number;
// }
//
// export interface VibePreferences {
//   terrain: number;     // 0 (Beaches & Coast) -> 100 (Mountains & Peaks)
//   energy: number;      // 0 (Pure Relaxation) -> 100 (High Adrenaline & Adventure)
//   dining: number;      // 0 (Street Food & Local) -> 100 (Fine Dining & Culinary)
//   discovery: number;   // 0 (Hidden Gems) -> 100 (Iconic Landmarks)
//   pace: number;        // 0 (Slow & Chill) -> 100 (Packed & Fast)
//   customNote?: string;
// }
//
// export interface TripRequest {
//   origin: StartLocation;
//   budgetEur: number;
//   durationDays: number;
//   isRoundtrip: boolean;
//   preferences: VibePreferences;
//   excludeDestinations: string[];
//   randomSeed: string;
// }
//
// export interface OnboardingWizardProps {
//   initialRequest?: Partial<TripRequest>;
//   isSubmitting: boolean;
//   onSubmit: (request: TripRequest) => void;
//   onOriginPreviewChange?: (origin: StartLocation) => void;
// }

export function OnboardingWizard({
  initialRequest,
  isSubmitting,
  onSubmit,
  onOriginPreviewChange,
}: OnboardingWizardProps) { ... }
```
*(Export both named `export function OnboardingWizard` AND `export default OnboardingWizard` just to be extra safe!)*

---

## 4. Detailed Feature Spec

### Layout & Visual Style ("Midnight Atlas")
- Centered floating glassmorphic card (`max-w-2xl w-full mx-auto`), leaving the live 3D Earth visible around it!
- Card style: `bg-slate-950/70 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/60 rounded-3xl p-6 sm:p-8`
- Top brand badge: **AtlasSpin** + sleek animated step progress bar (`Step 1 of 6` … `Step 6 of 6`, or `Guardrails` → `5 Vibe Cards`).
- Smooth Framer Motion `AnimatePresence mode="wait"` slide/scale transitions between steps!

### Stage 1: Trip Guardrails (`components/onboarding/GuardrailsStep.tsx`)
1. **Starting Location Picker:**
   - Include a curated lookup dictionary (`components/onboarding/cities.ts`) of **25+ popular cities** with exact `lat`/`lng` (put **Linz, Austria** first as default, plus Vienna, Munich, Zurich, Berlin, Prague, London, Paris, Milan, New York, Tokyo, Sydney, etc.).
   - Show **quick-pick chips** (e.g., `Linz`, `Vienna`, `Munich`, `Zurich`, `London`, `New York`) PLUS a **searchable autocomplete input** that filters the city list AND lets users type any custom city (for unknown custom city names, gracefully default to OpenStreetMap Nominatim lookup or fallback coordinates so it never blocks submission!).
   - Whenever the user selects a city, call `onOriginPreviewChange?.(selectedOrigin)` — the 3D globe behind your card will immediately spin to their hometown!
2. **Budget Slider (€):**
   - Range: `€300` to `€5,000` (step `€100`), default `€1,400`.
   - Big animated numeric readout + fun tier pill (`Backpacker`, `Smart Explorer`, `Boutique Comfort`, `Luxury Escape`) + quick preset buttons (`€600`, `€1,500`, `€3,000`).
3. **Duration Picker (Days):**
   - Range: `3` to `14` days, default `6` days.
   - Clean slider or pill selector (`Weekend 3d`, `Getaway 5d`, `Classic 7d`, `Epic 10d`, `Grand 14d`).
4. **Roundtrip vs. One-Way Toggle:**
   - Crisp animated segmented switch with Lucide icons (`Repeat` vs `ArrowRight`):
     - **Roundtrip** (`isRoundtrip: true`): *"Loop back home to {city}"*
     - **One-Way** (`isRoundtrip: false`): *"End somewhere new"*
5. Primary CTA: **"Personalize My Vibe →"**

### Stage 2: The 5 Interactive Vibe Cards (`components/onboarding/VibeQuestionStep.tsx`)
Instead of boring radio buttons, make each of the 5 vibe questions a **visual side-by-side "This or That" battle card** with a **fine-tune slider underneath** (clicking Left sets value to `15`, clicking Right sets value to `85`, or dragging the slider sets anywhere `0–100` including `50` Balanced!):

| Step | Preference Key | Left Option (`0`) — Image Path | Right Option (`100`) — Image Path |
| :--- | :--- | :--- | :--- |
| 1 | `terrain` | **Beaches & Coast** (`/images/vibes/beach.jpg`) | **Mountains & Peaks** (`/images/vibes/mountains.jpg`) |
| 2 | `energy` | **Pure Relaxation** (`/images/vibes/relax.jpg`) | **Adrenaline & Adventure** (`/images/vibes/adventure.jpg`) |
| 3 | `dining` | **Street Food & Local** (`/images/vibes/streetfood.jpg`) | **Fine Dining & Wine** (`/images/vibes/finedining.jpg`) |
| 4 | `discovery` | **Secret Hidden Gems** (`/images/vibes/hiddengems.jpg`) | **Iconic Landmarks** (`/images/vibes/landmarks.jpg`) |
| 5 | `pace` | **Slow & Immersive** (`/images/vibes/slowpace.jpg`) | **Packed & Dynamic** (`/images/vibes/fastpace.jpg`) |

- On **Step 5** (or a quick final review strip), include an optional **"Wild Card Wish"** text input (placeholder: *"e.g., great sunset rooftops, scenic trains, surfing, no big crowds..."*) mapped to `preferences.customNote`, plus a **"Surprise Me (Randomize Vibes)"** dice button that randomly rolls all 5 sliders with a playful animation!
- Include **Back** / **Next** navigation + keyboard support (`Enter` to advance).
- Clicking either visual card highlights it with a glowing cyan ring + subtle Framer Motion spring scale, and optionally auto-advances or makes **"Next"** super clear.
- Final CTA Button: Glowing animated **"Spin the Globe ✨"** button that calls:
  ```ts
  onSubmit({
    origin,
    budgetEur,
    durationDays,
    isRoundtrip,
    preferences,
    excludeDestinations: [],
    randomSeed: crypto.randomUUID(),
  });
  ```
- Also include a **"Quick Demo Fill"** subtle link in the corner (fills realistic answers in 1 click) for lightning-fast testing during judging!

---

## 5. GPT Image Prompts for `public/images/vibes/` (Generate First!)

Generate these 10 cohesive moody cinematic travel images (landscape `16:9` or `4:3`, saved as `.jpg`/`.webp` under `public/images/vibes/`). Always add a CSS gradient fallback behind every `<img>` in case an image is missing!

1. `beach.jpg` — *"Aerial twilight view of a turquoise Mediterranean cove with glowing sunset water, cinematic luxury travel photography, rich contrast, no text"*
2. `mountains.jpg` — *"Dramatic alpine mountain peaks at golden hour with mist in the valleys and warm glowing light, cinematic travel photography, no text"*
3. `relax.jpg` — *"Serene infinity pool overlooking the ocean at dusk with warm lanterns and soft twilight sky, luxury spa vibe, cinematic photography, no text"*
4. `adventure.jpg` — *"Kayaker paddling through dramatic dramatic fjord cliffs at sunset with glowing golden mist, adventurous cinematic travel photo, no text"*
5. `streetfood.jpg` — *"Vibrant evening night market alley with warm glowing lanterns and sizzling local street food stalls, atmospheric depth of field, no text"*
6. `finedining.jpg` — *"Intimate candlelit rooftop fine dining table overlooking a glowing European city skyline at dusk, warm luxury photography, no text"*
7. `hiddengems.jpg` — *"Secret cobblestone alleyway in a quiet coastal village draped in bougainvillea at sunset, warm golden light, cinematic travel photography, no text"*
8. `landmarks.jpg` — *"Iconic illuminated historic European plaza and monument at blue hour twilight with warm streetlights, dramatic architectural travel photo, no text"*
9. `slowpace.jpg` — *"Cozy sunlit terrace cafe with espresso overlooking calm seaside rooftops in morning light, peaceful slow travel aesthetic, no text"*
10. `fastpace.jpg` — *"Dynamic long-exposure twilight view of a vibrant cosmopolitan harbor city with glowing ferries and bustling waterfront lights, cinematic travel photo, no text"*

---

## 6. 90-Minute Pacing Checklist

- **00–12 min:** Generate the 10 vibe images with GPT Image; wait for Track 1's scaffold push, then `git pull` & cut `track-2-onboarding`.
- **12–35 min:** Build `cities.ts` + `GuardrailsStep.tsx` (Location picker with `onOriginPreviewChange`, Budget slider, Duration, Roundtrip toggle).
- **35–55 min:** Build `VibeQuestionStep.tsx` (5 visual battle cards + sliders + wild-card wish + Randomize Vibes button + Framer Motion transitions).
- **55–68 min:** Polish responsive layout (laptop + 1080p projector), keyboard navigation, disabled/loading state when `isSubmitting === true`, and verify zero console/TS errors with `npm run build`.
- **70 min:** Push `track-2-onboarding` and open PR into `main`!

---

## 7. Definition of Done (Track 2)
- [ ] `OnboardingWizard` matches exact `OnboardingWizardProps` contract in `types/trip.ts`.
- [ ] All 10 vibe card images live in `public/images/vibes/` and render crisply (with safe CSS fallback).
- [ ] Start location, budget (€), duration (days), roundtrip toggle, and all 5 vibe spectra + customNote pass clean values into `onSubmit(request)`.
- [ ] Selecting a start city immediately fires `onOriginPreviewChange(origin)`.
- [ ] Only files under `components/onboarding/*` and `public/images/vibes/*` were modified.
