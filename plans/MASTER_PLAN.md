# 🌍 AtlasSpin — Master Hackathon Plan (90-Minute, 4-Track Build)

**Repo:** `https://github.com/philipphagerdev/CodexLinz2026`  
**Stack:** Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion + `react-globe.gl`  
**Theme:** **"Midnight Atlas"** — Deep space dark backdrop (`#050816`), floating frosted glass panels (`bg-slate-950/70 backdrop-blur-xl border-white/10`), glowing cyan/amber/violet accents (`#38bdf8`, `#f59e0b`, `#a855f7`).

---

## 1. Product Vision (What We Are Demoing)

An interactive AI travel discovery web app that feels like spinning a glowing 3D globe into your next spontaneous journey:
1. **Onboarding ("Vibe Deck"):** Floating over a slowly rotating 3D Earth, the user enters their **Start Location**, **Budget (€)**, **Duration (days)**, and **Roundtrip vs. One-Way**, then answers **5 snappy visual vibe questions** (Beaches ↔ Mountains, Relaxing ↔ Adrenaline, Street Food ↔ Fine Dining, Hidden Gems ↔ Iconic Landmarks, Slow ↔ Packed + optional wild-card wish).
2. **Cinematic Globe Reveal:** Hitting **"Spin the Globe"** triggers a dramatic spinning/scanning globe animation while the AI invents a **randomized, unexpected multi-stop itinerary** that strictly obeys all guardrails (budget, duration, start point, roundtrip, vibes).
3. **Interactive Exploration:** Glowing 3D arcs animate stop-by-stop across the globe with pulsing beacons. Users can hit **"Play Route"** for a cinematic camera fly-through or click any stop on the globe/timeline to open rich photo cards for **Lodging (Hotels)**, **Food & Drinks**, and **Activities**, alongside a live **Budget Breakdown bar**.
4. **Like or Regenerate Loop:**
   - **Regenerate ("Spin Again"):** Passes previous destinations into `excludeDestinations[]` + fresh seed so the AI creates a *brand-new* journey under the same guardrails with a fresh globe spin.
   - **Like ("Save Trip"):** Celebratory animation + saves the trip to `localStorage` so users can compare liked journeys in the **Saved Trips Drawer** and view a shareable **AI Trip Postcard**.

---

## 2. The 4 Tracks & Zero-Conflict Ownership Matrix

> **GOLDEN RULE:** Never edit files outside your track's owned directories. All 4 tracks communicate strictly through `types/trip.ts`, the component prop contracts, and `/api/*` endpoints.

| Track | Owner / Tooling | Git Branch | Owned Paths (ONLY edit these) | Core Responsibility |
| :--- | :--- | :--- | :--- | :--- |
| **Track 1** | Lead (Claude Opus 5.5 + Neon 4 + Nano Banana 3 Pro) | `main` (init) → `track-1-globe` | `types/trip.ts`, `lib/mockTrips.ts`, `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, `components/globe/*` | 8-min starter scaffold on `main`, `react-globe.gl` 3D Earth, animated arcs/beacons, camera fly-to, spinning animation, final merge |
| **Track 2** | Teammate 2 (Astra 6.3 + GPT Image) | `track-2-onboarding` | `components/onboarding/*`, `public/images/vibes/*` | 2-stage animated "Vibe Deck" wizard, start city picker, budget/days/roundtrip controls, 10 generated vibe card images |
| **Track 3** | Teammate 3 (Astra 6.3) | `track-3-journey` | `components/journey/*`, `lib/savedTrips.ts` | Floating Stop Detail Drawer (Hotels/Food/Activities photo cards), Stop Timeline Bar, Budget Bar, Like/Save/Postcard UI |
| **Track 4** | Teammate 4 (Astra 6.3 + OpenAI/Gemini API) | `track-4-ai-backend` | `app/api/*`, `lib/ai/*`, `lib/media/*`, `public/images/fallbacks/*` | `/api/generate-trip` (LLM JSON + strict guardrails + randomness), `/api/media` (fast real photo resolver), `/api/postcard` (AI cover art), 4 offline fallback trips |

---

## 3. 90-Minute Timeline & Sync Checkpoints

| Time | Milestone | Everyone's Action |
| :--- | :--- | :--- |
| **00–10 min** | **Scaffold Push** | **Track 1** creates Next.js app, installs deps, writes `types/trip.ts`, `lib/mockTrips.ts`, stub components, and pushes to `main`. Tracks 2–4 read their track `.md`, prepare `.env.local` keys, and generate visual assets. |
| **10–12 min** | **Branch Cut** | Tracks 2, 3, 4 run `git pull origin main`, `npm install`, and cut their track branches (`git checkout -b track-X-...`). |
| **12–45 min** | **Core Build Sprint** | All 4 tracks build independently in parallel. Tracks 1, 2, 3 use `lib/mockTrips.ts` so nobody is blocked waiting on Track 4! |
| **45–50 min** | **Checkpoint 1 (Mid-Sprint Sync)** | Quick 2-minute verbal check: verify `types/trip.ts` hasn't drifted, verify Track 4's `/api/generate-trip` returns valid `TripPlan` JSON with working `imageUrl`s. |
| **50–70 min** | **Polish & Edge Cases** | Add animations, photo fallback safety, Play Route camera polish, loading states, roundtrip return arc, and Like/Saved Trips drawer. |
| **70–80 min** | **Merge Window** | Open PRs / merge into `main` in order: **Track 4 → Track 2 → Track 3 → Track 1**. Track 1 verifies end-to-end flow (`npm run build`). |
| **80–90 min** | **Demo Rehearsal** | Run 2 full flows live (Roundtrip + Regenerate + Play Route + Like/Save + One-Way), verify fallback mode works offline, prep 2-minute pitch. |

---

## 4. Shared TypeScript Contract (`types/trip.ts`)

> **DO NOT MODIFY** without telling all 4 teammates. This exact file is committed to `main` by Track 1 at minute 10.

```ts
export interface StartLocation {
  name: string;        // e.g. "Linz, Austria"
  country: string;     // e.g. "Austria"
  lat: number;         // e.g. 48.3069
  lng: number;         // e.g. 14.2858
}

export interface VibePreferences {
  terrain: number;     // 0 (Beaches & Coast) -> 100 (Mountains & Peaks)
  energy: number;      // 0 (Pure Relaxation) -> 100 (High Adrenaline & Adventure)
  dining: number;      // 0 (Street Food & Local) -> 100 (Fine Dining & Culinary)
  discovery: number;   // 0 (Hidden Gems) -> 100 (Iconic Landmarks)
  pace: number;        // 0 (Slow & Chill) -> 100 (Packed & Fast)
  customNote?: string; // Optional wild-card wish e.g. "great sunset spots"
}

export interface TripRequest {
  origin: StartLocation;
  budgetEur: number;             // e.g. 1500
  durationDays: number;          // e.g. 7
  isRoundtrip: boolean;          // true = returns to origin, false = one-way
  preferences: VibePreferences;
  excludeDestinations: string[]; // Previously generated cities/countries to avoid on Regenerate
  randomSeed: string;            // Fresh random seed per spin
}

export interface PlaceCardItem {
  id: string;
  name: string;
  category: 'lodging' | 'food' | 'activity';
  tagline: string;               // 1 punchy sentence
  description: string;           // 2 concise sentences
  estimatedCostEur: number;
  dayNumber: number;             // 1..durationDays
  timeOfDay?: 'Morning' | 'Afternoon' | 'Evening' | 'Night' | 'Overnight';
  vibeTags: string[];            // 2-3 short tags e.g. ["Ocean View", "Boutique"]
  imageQuery: string;            // Clean English search query for /api/media
  imageUrl: string;              // Guaranteed non-empty image URL (real photo or fallback)
  rating?: number;               // e.g. 4.8
}

export interface TripStop {
  id: string;
  order: number;                 // 1, 2, 3...
  city: string;
  country: string;
  regionLabel: string;           // e.g. "Algarve Coast, Portugal"
  lat: number;
  lng: number;
  nights: number;
  dayRange: string;              // e.g. "Days 1–3"
  summary: string;               // 2-sentence atmospheric intro
  heroImageQuery: string;
  heroImageUrl: string;
  transportFromPrevious: {
    mode: 'flight' | 'train' | 'ferry' | 'car';
    durationLabel: string;       // e.g. "2h 30m flight"
    estimatedCostEur: number;
  };
  lodging: PlaceCardItem[];      // 1-2 stays per stop
  food: PlaceCardItem[];         // 2-3 food/drink spots per stop
  activities: PlaceCardItem[];   // 2-3 activities per stop
}

export interface BudgetBreakdown {
  transportEur: number;
  lodgingEur: number;
  foodEur: number;
  activitiesEur: number;
  totalEur: number;
  maxBudgetEur: number;
}

export interface TripPlan {
  id: string;
  title: string;                 // e.g. "Atlantic Cliffs & Hidden Taverns"
  subtitle: string;              // e.g. "7-day coastal escape from Linz"
  vibeSummary: string;           // 1-2 sentences explaining how this matches their answers
  origin: StartLocation;
  isRoundtrip: boolean;
  returnTransport?: {
    mode: 'flight' | 'train' | 'ferry' | 'car';
    durationLabel: string;
    estimatedCostEur: number;
  };
  durationDays: number;
  stops: TripStop[];             // 2 to 4 stops
  budget: BudgetBreakdown;
  postcardPrompt: string;        // Prompt for /api/postcard AI cover art
  postcardImageUrl?: string;     // Populated async by /api/postcard or fallback
  generatedAt: string;           // ISO timestamp
  source: 'ai' | 'fallback';
}

export type AppPhase = 'onboarding' | 'spinning' | 'exploring';

export interface GlobeStageProps {
  phase: AppPhase;
  origin: StartLocation | null;
  trip: TripPlan | null;
  activeStopIndex: number;       // -1 = overview, 0..stops.length-1 = focused stop
  isPlayingRoute: boolean;
  onSelectStop: (index: number) => void;
  onRoutePlaybackEnd?: () => void;
}

export interface OnboardingWizardProps {
  initialRequest?: Partial<TripRequest>;
  isSubmitting: boolean;
  onSubmit: (request: TripRequest) => void;
  onOriginPreviewChange?: (origin: StartLocation) => void;
}

export interface JourneyExplorerProps {
  trip: TripPlan;
  activeStopIndex: number;
  isPlayingRoute: boolean;
  isRegenerating: boolean;
  savedTrips: TripPlan[];
  isCurrentTripLiked: boolean;
  onSelectStop: (index: number) => void;
  onTogglePlayRoute: () => void;
  onRegenerate: () => void;
  onToggleLike: (trip: TripPlan) => void;
  onSelectSavedTrip: (trip: TripPlan) => void;
  onRemoveSavedTrip: (tripId: string) => void;
  onEditPreferences: () => void;
}
```

---

## 5. Shared API Contracts (Track 4 → Track 1)

1. **`POST /api/generate-trip`**
   - **Body:** `TripRequest`
   - **Response (`200 OK`):** `TripPlan` (with `heroImageUrl` and every `PlaceCardItem.imageUrl` **already resolved** via the fast media pipeline!)
   - **Guarantee:** Always returns a valid `TripPlan` (falls back seamlessly to a curated offline trip matching origin/roundtrip/budget if API key is missing or LLM times out).

2. **`POST /api/postcard`**
   - **Body:** `{ tripId: string; title: string; postcardPrompt: string; fallbackUrl?: string }`
   - **Response (`200 OK`):** `{ postcardImageUrl: string; generated: boolean }`
   - **Usage:** Called *asynchronously* by `app/page.tsx` right after a trip loads so the globe animation starts immediately while the bespoke AI cover art fades in a few seconds later.

3. **`GET /api/media?q=<query>&category=<lodging|food|activity|destination>`**
   - **Response (`200 OK`):** `{ imageUrl: string; source: 'wikimedia' | 'pexels' | 'fallback' }`
   - **Usage:** Optional single-image lookup helper / fallback endpoint.

---

## 6. Shared Visual Design System ("Midnight Atlas")

- **Background:** `#050816` with subtle radial glow (`from-sky-950/30 via-[#050816] to-slate-950`).
- **Glass Card:** `bg-slate-950/70 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/50 rounded-2xl`
- **Primary CTA Button:** `bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-500 text-slate-950 font-semibold hover:brightness-110 transition`
- **Secondary / Ghost Button:** `bg-white/5 hover:bg-white/10 border border-white/15 text-slate-100`
- **Accent Colors:**
  - Outbound route / active pin: Cyan (`#38bdf8`)
  - Return leg (Roundtrip): Amber/Gold (`#f59e0b`)
  - Lodging badge: Violet (`#a855f7`)
  - Food badge: Amber (`#f59e0b`)
  - Activity badge: Emerald (`#10b981`)
- **Z-Index Layers:**
  - `z-0`: Full-screen 3D Globe (`GlobeStage`)
  - `z-10`: Subtle vignette / top header bar
  - `z-20`: Onboarding Wizard (`phase === 'onboarding'`) OR Journey Explorer overlays (`phase === 'exploring'`)
  - `z-30`: Modals (Saved Trips Drawer, Postcard Modal, Spinning Status Pill)

---

## 7. Environment Variables (`.env.local` — never commit!)

```bash
# Primary LLM & Postcard Image Generation (Track 4)
OPENAI_API_KEY=sk-...

# Optional: Gemini / Nano Banana 3 Pro fallback or primary
GEMINI_API_KEY=...

# Optional: Higher-res stock photography (Wikimedia Commons works with ZERO key!)
PEXELS_API_KEY=...
```
