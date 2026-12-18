# 🧠 TRACK 4 PLAN — AI Trip Engine, Guardrails & Media/Postcard Pipeline

**Owner:** Teammate 4 (Astra 6.3 + OpenAI / Gemini API)  
**Repo:** `https://github.com/philipphagerdev/CodexLinz2026`  
**Branch:** `track-4-ai-backend`  
**Timebox:** 90 Minutes Total

---

## 1. Mission Summary

You are the **brains and media engine** of AtlasSpin! You build the Next.js Route Handlers that:
1. **`POST /api/generate-trip`** — Uses an LLM with strict Zod schema validation to invent a **genuinely surprising, randomized, geographically realistic multi-stop itinerary** that strictly obeys the user's **Start Location**, **Budget (€)**, **Duration (days)**, **Roundtrip vs. One-Way**, and **5 Vibe preferences**, while never repeating cities in `excludeDestinations[]`.
2. **Guaranteed Picture Pipeline (`lib/media/resolveImages.ts` + `GET /api/media`)** — Resolves **real, working photography in parallel** for every stop hero, lodging, food spot, and activity in ~1–2 seconds using free no-key **Wikimedia Commons / Wikipedia API** (plus optional Pexels API if key is set) with deterministic local fallback imagery so **zero cards ever have a broken or missing picture**.
3. **`POST /api/postcard`** — Generates a bespoke **AI Travel Postcard Cover Image** (via OpenAI `gpt-image-1` or Gemini image gen) asynchronously so the globe reveals instantly while the custom cover art fades in!
4. **Bulletproof Offline Fallbacks (`lib/ai/fallbackTrips.ts`)** — 4 rich, diverse pre-built itineraries so the live hackathon demo *cannot* crash even if Wi-Fi drops or an API key hits rate limits.

---

## 2. Strict File Ownership (ZERO Merge Conflicts)

**ONLY create or edit files in these paths:**
- `app/api/generate-trip/route.ts`
- `app/api/postcard/route.ts`
- `app/api/media/route.ts`
- `lib/ai/*` (prompt builder, Zod schema, OpenAI/Gemini caller, budget validator, `fallbackTrips.ts`)
- `lib/media/*` (`resolveImages.ts` parallel photo resolver + in-memory cache)
- `public/images/fallbacks/*` (6–8 clean fallback images for lodging/food/activity/coastal/mountain/city generated with GPT Image!)

**DO NOT EDIT:** `package.json`, `types/trip.ts`, `app/page.tsx`, `components/*`.

### Git Workflow
```bash
# Wait for Track 1 to announce "Scaffold is live on main!" (~minute 10)
git clone https://github.com/philipphagerdev/CodexLinz2026.git
cd CodexLinz2026
git pull origin main
npm install
git checkout -b track-4-ai-backend
npm run dev
```
> **Pro tip (Minutes 0–10 while waiting for scaffold):** Generate 6 crisp fallback images (`lodging.jpg`, `food.jpg`, `activity.jpg`, `beach.jpg`, `mountain.jpg`, `city.jpg`) via GPT Image and confirm your `OPENAI_API_KEY` works in `.env.local`!

---

## 3. Exact API Contracts (Must Match `types/trip.ts`)

### Endpoint 1: `POST /api/generate-trip`
- **Request Body (`TripRequest`):**
  ```ts
  {
    origin: { name: string; country: string; lat: number; lng: number };
    budgetEur: number;
    durationDays: number;
    isRoundtrip: boolean;
    preferences: {
      terrain: number;    // 0 = Beaches -> 100 = Mountains
      energy: number;     // 0 = Relaxing -> 100 = Adrenaline
      dining: number;     // 0 = Street Food -> 100 = Fine Dining
      discovery: number;  // 0 = Hidden Gems -> 100 = Iconic Landmarks
      pace: number;       // 0 = Slow -> 100 = Packed
      customNote?: string;
    };
    excludeDestinations: string[];
    randomSeed: string;
  }
  ```
- **Response (`200 OK`):** Full `TripPlan` JSON with:
  - Accurate `lat`/`lng` for every stop (verified numeric ranges: `-90..90`, `-180..180`).
  - `stops.length` between `2` and `4` (e.g., 3–4 days → 2 stops; 5–8 days → 3 stops; 9–14 days → 4 stops).
  - Sum of `stop.nights` equals `durationDays - 1` (or `durationDays` for full itinerary alignment).
  - If `isRoundtrip === true`, `returnTransport` MUST be populated; if `false`, `returnTransport` is `undefined`.
  - Every stop has:
    - `lodging`: 1–2 items
    - `food`: 2–3 items
    - `activities`: 2–3 items
  - **Every `stop.heroImageUrl` AND every `PlaceCardItem.imageUrl` MUST already be populated with a valid working URL** before returning!
  - `budget` math reconciled accurately on the server (recompute `transportEur`, `lodgingEur`, `foodEur`, `activitiesEur`, `totalEur` cleanly from the items, scaling if needed so `totalEur <= budgetEur`!).

### Endpoint 2: `POST /api/postcard`
- **Request Body:** `{ tripId: string; title: string; postcardPrompt: string; fallbackUrl?: string }`
- **Response (`200 OK`):** `{ postcardImageUrl: string; generated: boolean }`
- Implementation:
  - Cache results in an in-memory `Map<string, string>` keyed by `tripId`.
  - If `OPENAI_API_KEY` is set, call `openai.images.generate({ model: 'gpt-image-1', prompt: ..., size: '1024x1024', quality: 'low' })` (fast & cheap for hackathon!) and return `data:image/png;base64,...` (or `url`).
  - If key missing or call exceeds `15s` timeout, gracefully return `{ postcardImageUrl: fallbackUrl || '/images/fallbacks/city.jpg', generated: false }` with status `200`.

### Endpoint 3: `GET /api/media?q=<query>&category=<lodging|food|activity|destination>`
- **Response (`200 OK`):** `{ imageUrl: string; source: 'pexels' | 'wikimedia' | 'fallback' }`

---

## 4. Secret Sauce: Randomness + Strict Guardrails Engine (`lib/ai/promptBuilder.ts`)

Hackathon judges WILL click **"Regenerate"** 2–3 times to see if it truly invents fresh, non-repetitive trips! Don't rely on `temperature` alone (LLMs love repeating Lisbon, Barcelona, and Rome).

Build a **Server-Side Exploration Nudge**:
1. Create a pool of **18 diverse travel regions/archetypes** tagged by terrain/vibe/budget-tier (e.g., *Azores Volcanic Coast*, *Slovenian Julian Alps & Piran*, *Kotor Bay & Dubrovnik*, *Sicily & Aeolian Islands*, *Scottish Highlands & Skye*, *Basque Country & Rioja*, *Andalusia White Villages*, *Crete & Milos*, *Norwegian Fjords*, *Swiss Engadin & Lake Como*, *Madeira & Porto*, *Mallorca Tramuntana*, *Istria & Plitvice*, *Corsica*, *Lofoten*, *Japan Kansai* [high budget/long duration], *Morocco Atlas & Essaouira*, *Iceland South Coast*).
2. Filter the pool by:
   - Budget & duration feasibility from `origin` (e.g., if budget < €900 or duration ≤ 4 days from Central Europe, prioritize reachable European rail/short-haul destinations; if budget ≥ €2,200 and duration ≥ 8 days, allow long-haul global gems!).
   - Vibe affinity (`terrain` Beach vs Mountain, `discovery` Hidden Gems vs Iconic).
   - **Exclude** any region/city mentioned in `excludeDestinations[]`.
3. Pick **1 random inspiration nudge** from the filtered candidates using `randomSeed` and inject it into the system prompt as:
   > *"To maximize surprise and variety, consider routing this trip through a fresh region like **[Selected Nudge]** (or an equally unexpected match for these exact vibes). STRICTLY DO NOT include any of these previously seen cities/countries: `[excludeDestinations]`."*
4. Set LLM `temperature: 0.95` and use OpenAI Structured Outputs / `response_format: { type: 'json_object' }` with `gpt-4.1-mini` or `gpt-4o-mini` (super fast: ~4–7 seconds for a complete 3-stop JSON trip!).

---

## 5. Fast Parallel Real-Photo Pipeline (`lib/media/resolveImages.ts`)

Every trip has ~20–24 images (`3 stops × (1 hero + 1 lodging + 2 food + 2 activities) = ~18–21 images`). Resolving them sequentially would take 20s; resolving them **in parallel with caching** takes **~1.2 seconds**!

### Resolution Waterfall (per item, executed via `Promise.allSettled` with 3.5s per-request timeout):
1. **In-Memory Cache (`Map<string, string>`):** Normalize `query.toLowerCase().trim()`. Instant hit on repeat queries!
2. **Optional Pexels API (if `PEXELS_API_KEY` is in `.env.local`):**
   - `GET https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=3&orientation=landscape`
   - Pick `photos[0].src.medium` (gorgeous food/hotel/activity photography!).
3. **Free Zero-Key Wikimedia Commons / Wikipedia Image Search (Always works without any API key!):**
   - Query Wikimedia Commons API (`action=query&generator=search&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url|mime&iiurlwidth=800&format=json&origin=*`) with `imageQuery`.
   - Filter strictly for `mime` in `['image/jpeg', 'image/png', 'image/webp']` (skip `.svg`, `.pdf`, `.ogg`, maps, flags, logos!).
   - Return `thumburl` (800px wide, fast loading!).
   - *Tip for prompts:* Tell the LLM to write **visual, photo-friendly `imageQuery` strings** (e.g., `"Amalfi Coast cliffside hotel terrace"` or `"Neapolitan margherita pizza wood fired"` instead of obscure restaurant street addresses!).
4. **Guaranteed Category Fallback:**
   - If neither Pexels nor Wikimedia returns a valid photo within 3.5s, return a deterministic local fallback from `public/images/fallbacks/` (`/images/fallbacks/lodging.jpg`, `/images/fallbacks/food.jpg`, `/images/fallbacks/activity.jpg`, `/images/fallbacks/beach.jpg`, `/images/fallbacks/mountain.jpg`, `/images/fallbacks/city.jpg`).
   - **Result:** 100% of cards ALWAYS have a crisp, fast-loading image!

---

## 6. Bulletproof Fallback Trips (`lib/ai/fallbackTrips.ts`)

Write **4 completely distinct, deeply detailed fallback `TripPlan` objects** so that if the LLM API fails or no key is configured, even clicking **Regenerate** cycles through 4 genuinely different journeys (filtering out `excludeDestinations`!):
1. **Coastal Beach & Food** (e.g., Algarve → Seville → Cadiz)
2. **Alpine Mountains & Adventure** (e.g., Cortina d'Ampezzo → Lake Bled → Hallstatt)
3. **Hidden Gems & Culture** (e.g., Kotor → Mostar → Split)
4. **Iconic Mediterranean Luxury** (e.g., Amalfi → Taormina → Valletta)

Dynamically patch each fallback trip's `origin`, `isRoundtrip`, `returnTransport`, `durationDays`, and scaled `budget` to match the user's `TripRequest`!

---

## 7. 90-Minute Pacing Checklist

- **00–12 min:** Generate the 6 fallback images into `public/images/fallbacks/`; test `OPENAI_API_KEY`; pull `main` when Track 1 pushes & cut `track-4-ai-backend`.
- **12–30 min:** Build `lib/ai/schema.ts` (Zod validation matching `types/trip.ts`), `lib/ai/promptBuilder.ts` (with randomness nudge & guardrails), and `lib/ai/fallbackTrips.ts`.
- **30–48 min:** Build `lib/media/resolveImages.ts` (parallel Wikimedia + optional Pexels + cache + local fallbacks) and `app/api/media/route.ts`.
- **48–60 min:** Wire `app/api/generate-trip/route.ts` (LLM → Zod parse → budget guardrails check → parallel image enrichment → fallback safety) and `app/api/postcard/route.ts`.
- **60–68 min:** Test `POST /api/generate-trip` via `curl` / browser DevTools 3 times in a row (Roundtrip, Regenerate with `excludeDestinations`, One-Way) and verify every single `imageUrl` loads `200 OK` and `totalEur <= budgetEur`!
- **70 min:** Push `track-4-ai-backend` and open PR into `main` (Track 4 merges FIRST!).

---

## 8. Definition of Done (Track 4)
- [ ] `POST /api/generate-trip` returns a Zod-validated `TripPlan` in under ~8 seconds.
- [ ] Passing `excludeDestinations` reliably produces a different destination/route on Regenerate.
- [ ] `isRoundtrip: true` includes `returnTransport`; `false` omits it; `budget.totalEur <= request.budgetEur`.
- [ ] Every stop hero, lodging, food, and activity item has a verified, working `imageUrl` (zero empty or broken URLs).
- [ ] `POST /api/postcard` generates AI cover art asynchronously with clean fallback.
- [ ] Works seamlessly even with no API key (cycles 4 rich fallback trips).
- [ ] Only files under `app/api/*`, `lib/ai/*`, `lib/media/*`, and `public/images/fallbacks/*` were modified.
