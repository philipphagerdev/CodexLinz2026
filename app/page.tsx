'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { GlobeStage } from '@/components/globe/GlobeStage';
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';
import { JourneyExplorer } from '@/components/journey/JourneyExplorer';
import { DEFAULT_ORIGIN, MOCK_TRIPS } from '@/lib/mockTrips';
import {
  loadSavedTrips,
  removeTripFromStorage,
  saveTripToStorage,
} from '@/lib/savedTrips';
import type { AppPhase, StartLocation, TripPlan, TripRequest } from '@/types/trip';

const MIN_SPIN_MS = 1600;

export default function HomePage() {
  const [phase, setPhase] = useState<AppPhase>('onboarding');
  const [previewOrigin, setPreviewOrigin] = useState<StartLocation | null>(DEFAULT_ORIGIN);
  const [lastRequest, setLastRequest] = useState<TripRequest | null>(null);
  const [trip, setTrip] = useState<TripPlan | null>(null);
  const [activeStopIndex, setActiveStopIndex] = useState<number>(-1);
  const [isPlayingRoute, setIsPlayingRoute] = useState<boolean>(false);
  const [isRegenerating, setIsRegenerating] = useState<boolean>(false);
  const [excludeDestinations, setExcludeDestinations] = useState<string[]>([]);
  const [savedTrips, setSavedTrips] = useState<TripPlan[]>([]);

  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const syncTimer = setTimeout(() => {
      setSavedTrips(loadSavedTrips());
    }, 0);
    return () => {
      clearTimeout(syncTimer);
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    };
  }, []);

  const fetchPostcardAsync = useCallback(async (plan: TripPlan) => {
    try {
      const res = await fetch('/api/postcard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tripId: plan.id,
          title: plan.title,
          postcardPrompt: plan.postcardPrompt,
          fallbackUrl: plan.postcardImageUrl ?? plan.stops[0]?.heroImageUrl,
        }),
      });
      if (!res.ok) return;
      const data = (await res.json()) as { postcardImageUrl?: string };
      if (!data.postcardImageUrl) return;
      setTrip((current) =>
        current && current.id === plan.id
          ? { ...current, postcardImageUrl: data.postcardImageUrl }
          : current
      );
    } catch {
      // Keep fallback cover image silently
    }
  }, []);

  const runTripGeneration = useCallback(
    async (request: TripRequest, regenerating = false) => {
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
      setLastRequest(request);
      setPreviewOrigin(request.origin);
      setIsPlayingRoute(false);
      setIsRegenerating(regenerating);
      setPhase('spinning');

      const startedAt = Date.now();
      let nextTrip: TripPlan | null = null;

      try {
        const res = await fetch('/api/generate-trip', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(request),
        });
        if (res.ok) {
          nextTrip = (await res.json()) as TripPlan;
        }
      } catch {
        // Fall back to local mock trip below
      }

      if (!nextTrip) {
        const fallback = MOCK_TRIPS[0];
        nextTrip = {
          ...fallback,
          id: `${fallback.id}-${Date.now()}`,
          origin: request.origin,
          isRoundtrip: request.isRoundtrip,
          durationDays: request.durationDays,
          generatedAt: new Date().toISOString(),
        };
      }

      const elapsed = Date.now() - startedAt;
      if (elapsed < MIN_SPIN_MS) {
        await new Promise((resolve) => setTimeout(resolve, MIN_SPIN_MS - elapsed));
      }

      setTrip(nextTrip);
      setExcludeDestinations((prev) => {
        const nextSet = new Set(prev);
        for (const stop of nextTrip.stops) {
          nextSet.add(stop.city);
        }
        return Array.from(nextSet);
      });
      setActiveStopIndex(-1);
      setIsRegenerating(false);
      setPhase('exploring');

      void fetchPostcardAsync(nextTrip);

      // Briefly show the full route arcs on the globe, then fly into Stop 1
      revealTimerRef.current = setTimeout(() => {
        setActiveStopIndex(0);
      }, 1400);
    },
    [fetchPostcardAsync]
  );

  const handleOnboardingSubmit = useCallback(
    (request: TripRequest) => {
      void runTripGeneration(
        {
          ...request,
          excludeDestinations: [],
          randomSeed:
            request.randomSeed ||
            (typeof crypto !== 'undefined' && 'randomUUID' in crypto
              ? crypto.randomUUID()
              : String(Date.now())),
        },
        false
      );
    },
    [runTripGeneration]
  );

  const handleRegenerate = useCallback(() => {
    if (!lastRequest || isRegenerating) return;
    void runTripGeneration(
      {
        ...lastRequest,
        excludeDestinations,
        randomSeed:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : String(Date.now()),
      },
      true
    );
  }, [excludeDestinations, isRegenerating, lastRequest, runTripGeneration]);

  const handleToggleLike = useCallback((targetTrip: TripPlan) => {
    setSavedTrips((current) => {
      const exists = current.some((item) => item.id === targetTrip.id);
      return exists
        ? removeTripFromStorage(targetTrip.id)
        : saveTripToStorage(targetTrip);
    });
  }, []);

  const handleSelectSavedTrip = useCallback((saved: TripPlan) => {
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    setTrip(saved);
    setPreviewOrigin(saved.origin);
    setIsPlayingRoute(false);
    setActiveStopIndex(-1);
    setPhase('exploring');
  }, []);

  const handleRemoveSavedTrip = useCallback((tripId: string) => {
    setSavedTrips(removeTripFromStorage(tripId));
  }, []);

  const handleEditPreferences = useCallback(() => {
    if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
    setIsPlayingRoute(false);
    setPhase('onboarding');
  }, []);

  const isCurrentTripLiked = Boolean(
    trip && savedTrips.some((saved) => saved.id === trip.id)
  );

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#050816] text-slate-100">
      {/* Layer 0: Full-screen interactive 3D Globe (Track 1) */}
      <GlobeStage
        phase={phase}
        origin={trip?.origin ?? previewOrigin}
        trip={trip}
        activeStopIndex={activeStopIndex}
        isPlayingRoute={isPlayingRoute}
        onSelectStop={(idx) => setActiveStopIndex(idx)}
        onRoutePlaybackEnd={() => setIsPlayingRoute(false)}
      />

      {/* Layer 20: Onboarding Vibe Deck Wizard (Track 2) */}
      {phase === 'onboarding' && (
        <section className="pointer-events-none relative z-20 flex min-h-screen w-full items-center justify-center p-4 sm:p-6">
          <OnboardingWizard
            initialRequest={lastRequest ?? undefined}
            isSubmitting={false}
            onSubmit={handleOnboardingSubmit}
            onOriginPreviewChange={setPreviewOrigin}
          />
        </section>
      )}

      {/* Layer 20: Journey Explorer, Timeline, Budget & Like/Save UI (Track 3) */}
      {phase === 'exploring' && trip && (
        <JourneyExplorer
          trip={trip}
          activeStopIndex={activeStopIndex}
          isPlayingRoute={isPlayingRoute}
          isRegenerating={isRegenerating}
          savedTrips={savedTrips}
          isCurrentTripLiked={isCurrentTripLiked}
          onSelectStop={(idx) => {
            setIsPlayingRoute(false);
            setActiveStopIndex(idx);
          }}
          onTogglePlayRoute={() => {
            if (!isPlayingRoute && activeStopIndex < 0 && trip.stops.length > 0) {
              setActiveStopIndex(0);
            }
            setIsPlayingRoute((prev) => !prev);
          }}
          onRegenerate={handleRegenerate}
          onToggleLike={handleToggleLike}
          onSelectSavedTrip={handleSelectSavedTrip}
          onRemoveSavedTrip={handleRemoveSavedTrip}
          onEditPreferences={handleEditPreferences}
        />
      )}
    </main>
  );
}
