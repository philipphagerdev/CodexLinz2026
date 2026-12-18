# 🌍 AtlasSpin — CodexLinz2026 Hackathon Project

An interactive 3D-globe AI travel discovery web app built in **90 minutes across 4 parallel tracks**.

## Quick Start for Teammates

```bash
git pull origin main
npm install
cp .env.example .env.local   # Add OPENAI_API_KEY (Track 4)
npm run dev
```

## Track Plans (Open Your Track File!)

- **[plans/MASTER_PLAN.md](./plans/MASTER_PLAN.md)** — Shared architecture, locked `types/trip.ts` contract, 90-minute timeline, and merge order (`Track 4 → Track 2 → Track 3 → Track 1`).
- **[plans/TRACK_1_GLOBE_AND_SCAFFOLD.md](./plans/TRACK_1_GLOBE_AND_SCAFFOLD.md)** — Branch `track-1-globe` · Owns `components/globe/*`, `app/page.tsx`
- **[plans/TRACK_2_ONBOARDING_VIBE_DECK.md](./plans/TRACK_2_ONBOARDING_VIBE_DECK.md)** — Branch `track-2-onboarding` · Owns `components/onboarding/*`, `public/images/vibes/*`
- **[plans/TRACK_3_JOURNEY_EXPLORER.md](./plans/TRACK_3_JOURNEY_EXPLORER.md)** — Branch `track-3-journey` · Owns `components/journey/*`, `lib/savedTrips.ts`
- **[plans/TRACK_4_AI_ENGINE_AND_MEDIA.md](./plans/TRACK_4_AI_ENGINE_AND_MEDIA.md)** — Branch `track-4-ai-backend` · Owns `app/api/*`, `lib/ai/*`, `lib/media/*`, `public/images/fallbacks/*`

> **Zero-Conflict Rule:** Only edit files inside your track's owned directories! Do not edit `types/trip.ts` or `package.json` without syncing with the team.
