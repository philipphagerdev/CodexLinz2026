# 🧭 TRACK 3 PLAN — Journey Explorer, Timeline, Budget & Like/Save UI

**Owner:** Teammate 3 (Astra 6.3)  
**Repo:** `https://github.com/philipphagerdev/CodexLinz2026`  
**Branch:** `track-3-journey`  
**Timebox:** 90 Minutes Total

---

## 1. Mission Summary

You own the entire **post-reveal journey exploration experience** — everything the user interacts with once the 3D globe plots their trip!

Users will:
1. Step through their route via a sleek **Bottom Stop Timeline Bar** (or press **"Play Route"** for a hands-free cinematic globe fly-through).
2. Inspect every stop in a floating **Glassmorphic Journey Drawer** featuring rich **photo cards** for **Lodging (Hotels)**, **Food & Drinks**, and **Activities**, plus a **Live Budget Breakdown Bar** proving the trip stays within budget.
3. Click **Like ("Save Trip")** with a celebratory animation to store favorite journeys in `localStorage` and compare them in a **Saved Trips Drawer**, view a **Shareable Trip Postcard Modal**, or hit **Regenerate ("Spin Again")** to roll a completely new trip!

---

## 2. Strict File Ownership (ZERO Merge Conflicts)

**ONLY create or edit files in these paths:**
- `components/journey/*` (main export MUST be `components/journey/JourneyExplorer.tsx`)
- `lib/savedTrips.ts` (clean `localStorage` persistence helpers for liked trips)

**DO NOT EDIT:** `package.json`, `types/trip.ts`, `app/page.tsx`, `components/globe/*`, `components/onboarding/*`, `app/api/*`.

### Git Workflow
```bash
# Wait for Track 1 to announce "Scaffold is live on main!" (~minute 10)
git clone https://github.com/philipphagerdev/CodexLinz2026.git
cd CodexLinz2026
git pull origin main
npm install
git checkout -b track-3-journey
npm run dev
```
> **Zero Waiting:** Track 1's `lib/mockTrips.ts` and stub `/api/generate-trip` let you test the entire Journey Explorer immediately from minute 12 without waiting for Track 4!

---

## 3. Exact Contract You Must Implement (`types/trip.ts`)

Your main component **`components/journey/JourneyExplorer.tsx`** must export:

```ts
'use client';

import type { JourneyExplorerProps, PlaceCardItem, TripPlan } from '@/types/trip';

// Exact props from types/trip.ts (DO NOT change):
// export interface JourneyExplorerProps {
//   trip: TripPlan;
//   activeStopIndex: number;        // -1 = full route overview, 0..stops.length-1 = focused stop
//   isPlayingRoute: boolean;
//   isRegenerating: boolean;
//   savedTrips: TripPlan[];
//   isCurrentTripLiked: boolean;
//   onSelectStop: (index: number) => void;
//   onTogglePlayRoute: () => void;
//   onRegenerate: () => void;
//   onToggleLike: (trip: TripPlan) => void;
//   onSelectSavedTrip: (trip: TripPlan) => void;
//   onRemoveSavedTrip: (tripId: string) => void;
//   onEditPreferences: () => void;
// }

export function JourneyExplorer(props: JourneyExplorerProps) { ... }
```
*(Export both named `export function JourneyExplorer` AND `export default JourneyExplorer`.)*

And **`lib/savedTrips.ts`** must export:
```ts
import type { TripPlan } from '@/types/trip';

export function loadSavedTrips(): TripPlan[];
export function saveTripToStorage(trip: TripPlan): TripPlan[];
export function removeTripFromStorage(tripId: string): TripPlan[];
```

---

## 4. Detailed Component Architecture (`components/journey/`)

> **CRITICAL LAYOUT RULE:** The 3D Globe lives full-screen at `z-0`! Keep your root wrapper `pointer-events-none fixed inset-0 z-20` and apply `pointer-events-auto` ONLY on the actual floating bars/drawer panels so the user can freely drag, spin, and zoom the 3D globe in the open left 55–60% of the screen!

### 1. Floating Top Action Bar (`TopActionBar.tsx`)
Positioned top-left / top-center (`pointer-events-auto`):
- **Edit Preferences** button (`SlidersHorizontal` icon) → calls `onEditPreferences()`.
- **Trip Pill:** Shows `trip.title`, badge for **`Roundtrip`** (amber) or **`One-Way`** (cyan), and `trip.durationDays` days.
- **Action Buttons:**
  - **Regenerate ("Spin Again"):** Prominent glowing button with spinning `RefreshCw` / `Dices` icon when `isRegenerating` is true → calls `onRegenerate()`.
  - **Like ("Save Trip"):** Animated `Heart` button that fills bright rose/pink with a Framer Motion particle burst when `isCurrentTripLiked === true` → calls `onToggleLike(trip)`.
  - **Saved Trips (`savedTrips.length` badge):** Opens the `SavedTripsDrawer`.
  - **Postcard View:** Opens the `PostcardModal` showing the trip's AI-generated hero postcard + shareable summary.

### 2. Right-Side Glassmorphic Journey Drawer (`StopDetailDrawer.tsx`)
Anchored right (`w-full max-w-[440px] h-[calc(100vh-120px)] top-16 right-4`, collapsible on smaller screens!):
- **When `activeStopIndex === -1` (Trip Overview View):**
  - Displays the **Trip Hero Postcard** (`trip.postcardImageUrl || trip.stops[0]?.heroImageUrl`) with subtle shimmer while postcard loads, `trip.title`, `trip.subtitle`, and the AI's **"Why This Trip Fits You"** box (`trip.vibeSummary`).
  - Displays the **Budget Breakdown Bar** (`BudgetBar.tsx`).
  - Displays a clickable vertical list of all stops (`Stop 1`, `Stop 2`, … + Return leg card if `trip.isRoundtrip`) with thumbnail photo, nights, and transport badge (`✈️ 2h 15m flight · €140`). Clicking any stop calls `onSelectStop(idx)`.
- **When `activeStopIndex >= 0` (Focused Stop View):**
  - **Stop Hero Header:** Full-bleed stop photo (`stop.heroImageUrl`) with dark gradient scrim, stop number pill (`Stop 1 of 3`), `stop.city, stop.country`, `stop.dayRange`, `stop.nights nights`, and transport badge from previous leg (`stop.transportFromPrevious`).
  - Short atmospheric `stop.summary` + compact **Budget Bar**.
  - **Animated Category Tabs** (Framer Motion shared `layoutId` underline!):
    - **`Lodging`** (`BedDouble` violet accent) — renders `stop.lodging`
    - **`Food & Drinks`** (`Utensils` amber accent) — renders `stop.food`
    - **`Activities`** (`Compass` emerald accent) — renders `stop.activities`
    - **`All`** (optional quick view showing everything grouped)
  - Each tab displays rich **`PlaceCard.tsx`** items!

### 3. Rich Photo Card (`PlaceCard.tsx`)
Every single lodging, food, and activity card MUST look magazine-grade and **never show a broken image**:
- Crisp `16:10` image banner with smooth fade-in and **`onError` fallback** to a stylish category gradient + icon (or `/images/fallbacks/${item.category}.jpg`) so broken URLs are literally impossible!
- Floating top-left badge: `Day {item.dayNumber} · {item.timeOfDay}`
- Floating top-right price pill: `€{item.estimatedCostEur}` (or `Free` if `0`)
- Rating badge (if `item.rating` exists, e.g. `★ 4.8`)
- Title (`item.name`), punchy `item.tagline`, concise `item.description`, and colorful `item.vibeTags` pills.
- Subtle hover lift (`whileHover={{ y: -2 }}`) and staggered Framer Motion entrance when switching stops or tabs.

### 4. Live Budget Breakdown Bar (`BudgetBar.tsx`)
- Horizontal stacked progress bar showing **Transport** (sky), **Lodging** (violet), **Food** (amber), **Activities** (emerald) relative to `budget.maxBudgetEur`.
- Clear readout: **`€1,280 / €1,500`** with a green **"Within Budget (€220 buffer)"** badge (or amber warning if close).
- Clean 4-item legend underneath with exact euro totals per category.

### 5. Bottom Stop Timeline Bar (`StopTimelineBar.tsx`)
Anchored bottom-center (`pointer-events-auto`, leaving breathing room around the globe):
- **Play / Pause Route** button (`Play` / `Pause` icon) → calls `onTogglePlayRoute()`. Highlighted with glowing pulse while `isPlayingRoute === true`.
- **Overview** button (`Globe` icon) → calls `onSelectStop(-1)`.
- Horizontal connected route nodes:
  - `Home ({origin.name})` → `1. {stop.city}` → `2. {stop.city}` → … → *(if `trip.isRoundtrip`: amber `↺ Home` node)*.
  - Clicking any stop node calls `onSelectStop(idx)` (which simultaneously flies the 3D globe camera there AND updates your right drawer!).
  - Prev / Next arrow buttons for effortless keyboard/click stepping.

### 6. Saved Trips Drawer & Postcard Modal (`SavedTripsDrawer.tsx`, `PostcardModal.tsx`)
- **`SavedTripsDrawer.tsx`:** Slide-over panel listing all liked `savedTrips` with thumbnail, title, stops count, total cost, Roundtrip/One-Way badge, click-to-load (`onSelectSavedTrip(trip)`), and delete button (`onRemoveSavedTrip(trip.id)`).
- **`PostcardModal.tsx`:** Gorgeous modal displaying `trip.postcardImageUrl` (with fallback to first stop hero image) framed like a vintage-meets-futuristic travel postcard with route summary (`Linz → Lagos → Seville → Linz`), total budget, highlights, and a **"Copy Trip Summary"** button (`navigator.clipboard.writeText`).

---

## 5. 90-Minute Pacing Checklist

- **00–12 min:** Review `types/trip.ts` contract, plan component layout; once Track 1 pushes `main`, pull & cut `track-3-journey`.
- **12–25 min:** Build `lib/savedTrips.ts`, `BudgetBar.tsx`, and `PlaceCard.tsx` (with bulletproof `onError` image fallback).
- **25–45 min:** Build `StopDetailDrawer.tsx` (Overview + Stop Hero + animated Lodging/Food/Activities tabs) and `StopTimelineBar.tsx`.
- **45–60 min:** Build `TopActionBar.tsx`, `SavedTripsDrawer.tsx`, `PostcardModal.tsx`, and Like celebration animation.
- **60–68 min:** Polish scrollbars, `pointer-events-none` / `pointer-events-auto` globe click-through, responsive behavior on 1280x720 & 1920x1080 screens, and verify `npm run build` passes cleanly.
- **70 min:** Push `track-3-journey` and open PR into `main`!

---

## 6. Definition of Done (Track 3)
- [ ] `JourneyExplorer` matches exact `JourneyExplorerProps` contract in `types/trip.ts`.
- [ ] Globe stays freely draggable/clickable in the open space (`pointer-events-none` wrapper).
- [ ] Every Lodging, Food, and Activity card displays a crisp image with bulletproof fallback handling.
- [ ] Bottom Stop Timeline & Play Route toggle sync seamlessly with `activeStopIndex` and `isPlayingRoute`.
- [ ] Like saves to `localStorage`, opens in Saved Trips Drawer, and Regenerate triggers clean loading feedback.
- [ ] Only files under `components/journey/*` and `lib/savedTrips.ts` were modified.
