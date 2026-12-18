import { NextResponse } from 'next/server';
import { MOCK_TRIPS } from '@/lib/mockTrips';
import type { TripPlan, TripRequest } from '@/types/trip';

/**
 * Starter stub for Track 4 (track-4-ai-backend).
 * Replace with real LLM structured-JSON generation + parallel photo resolution + fallback engine!
 */
export async function POST(request: Request) {
  let body: Partial<TripRequest> = {};
  try {
    body = await request.json();
  } catch {
    // Use defaults
  }

  const excluded = new Set(
    (body.excludeDestinations ?? []).map((item) => item.toLowerCase().trim())
  );

  const candidate =
    MOCK_TRIPS.find(
      (trip) => !trip.stops.some((stop) => excluded.has(stop.city.toLowerCase()))
    ) ?? MOCK_TRIPS[Math.floor(Math.random() * MOCK_TRIPS.length)];

  const isRoundtrip = body.isRoundtrip ?? candidate.isRoundtrip;
  const maxBudgetEur = body.budgetEur ?? candidate.budget.maxBudgetEur;

  const responseTrip: TripPlan = {
    ...candidate,
    id: `${candidate.id}-${Date.now()}`,
    origin: body.origin ?? candidate.origin,
    durationDays: body.durationDays ?? candidate.durationDays,
    isRoundtrip,
    returnTransport: isRoundtrip
      ? candidate.returnTransport ?? {
          mode: 'flight',
          durationLabel: '2h 40m return flight',
          estimatedCostEur: 120,
        }
      : undefined,
    budget: {
      ...candidate.budget,
      maxBudgetEur,
      totalEur: Math.min(candidate.budget.totalEur, maxBudgetEur),
    },
    generatedAt: new Date().toISOString(),
    source: 'fallback',
  };

  return NextResponse.json(responseTrip);
}
