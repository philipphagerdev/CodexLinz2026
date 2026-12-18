'use client';

import { useCallback, useEffect, useState } from 'react';
import { GlobeStage } from '@/components/globe/GlobeStage';
import { OnboardingWizard } from '@/components/onboarding/OnboardingWizard';
import { JourneyExplorer } from '@/components/journey/JourneyExplorer';
import { FullscreenButton } from '@/components/FullscreenButton';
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

  useEffect(() => {
    const syncTimer = setTimeout(() => {
      setSavedTrips(loadSavedTrips());
    }, 0);
    return () => clearTimeout(syncTimer);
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
        const excluded = new Set(
          request.excludeDestinations.map((item) => item.toLowerCase().trim())
        );
        const fallback =
          MOCK_TRIPS.find(
            (candidate) =>
              !candidate.stops.some((stop) => excluded.has(stop.city.toLowerCase()))
          ) ?? MOCK_TRIPS[Math.floor(Math.random() * MOCK_TRIPS.length)];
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
    if (isRegenerating) return;
    const baseRequest: TripRequest | null =
      lastRequest ??
      (trip
        ? {
            origin: trip.origin,
            budgetEur: trip.budget.maxBudgetEur,
            durationDays: trip.durationDays,
            isRoundtrip: trip.isRoundtrip,
            preferences: {
              terrain: 50,
              energy: 50,
              dining: 50,
              discovery: 50,
              pace: 50,
            },
            excludeDestinations,
            randomSeed: String(Date.now()),
          }
        : null);
    if (!baseRequest) return;

    void runTripGeneration(
      {
        ...baseRequest,
        excludeDestinations,
        randomSeed:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : String(Date.now()),
      },
      true
    );
  }, [excludeDestinations, isRegenerating, lastRequest, runTripGeneration, trip]);

  const handleToggleLike = useCallback((targetTrip: TripPlan) => {
    setSavedTrips((current) => {
      const exists = current.some((item) => item.id === targetTrip.id);
      return exists
        ? removeTripFromStorage(targetTrip.id)
        : saveTripToStorage(targetTrip);
    });
  }, []);

  const handleSelectSavedTrip = useCallback((saved: TripPlan) => {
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
    setIsPlayingRoute(false);
    setPhase('onboarding');
  }, []);

  const handleGlobeSelectStop = useCallback((idx: number) => {
    setActiveStopIndex(idx);
  }, []);

  const handleRoutePlaybackEnd = useCallback(() => {
    setIsPlayingRoute(false);
  }, []);

  const handleExplorerSelectStop = useCallback((idx: number) => {
    setIsPlayingRoute(false);
    setActiveStopIndex(idx);
  }, []);

  const handleTogglePlayRoute = useCallback(() => {
    setIsPlayingRoute((prev) => {
      const next = !prev;
      return next;
    });
    setActiveStopIndex((currentIdx) => {
      if (!isPlayingRoute && currentIdx < 0 && trip && trip.stops.length > 0) {
        return 0;
      }
      return currentIdx;
    });
  }, [isPlayingRoute, trip]);

  // Stage-ready keyboard navigation while exploring the 3D globe (ArrowLeft / ArrowRight / Space)
  useEffect(() => {
    if (phase !== 'exploring' || !trip) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'BUTTON' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        setIsPlayingRoute(false);
        setActiveStopIndex((prev) =>
          prev < trip.stops.length - 1 ? prev + 1 : -1
        );
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setIsPlayingRoute(false);
        setActiveStopIndex((prev) =>
          prev > -1 ? prev - 1 : trip.stops.length - 1
        );
      } else if (event.key === ' ') {
        event.preventDefault();
        handleTogglePlayRoute();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, trip, handleTogglePlayRoute]);

  const isCurrentTripLiked = Boolean(
    trip && savedTrips.some((saved) => saved.id === trip.id)
  );

  const activeGlobeOrigin =
    phase === 'onboarding' ? previewOrigin : (trip?.origin ?? previewOrigin);

  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#050816] text-slate-100">
      {/* Layer 0: Full-screen interactive 3D Globe (Track 1) */}
      <GlobeStage
        phase={phase}
        origin={activeGlobeOrigin}
        trip={trip}
        activeStopIndex={activeStopIndex}
        isPlayingRoute={isPlayingRoute}
        onSelectStop={handleGlobeSelectStop}
        onRoutePlaybackEnd={handleRoutePlaybackEnd}
      />

      {/* Layer 20: Onboarding Vibe Deck Wizard (Track 2) */}
      {phase === 'onboarding' && (
        <section className="pointer-events-none relative z-20 flex min-h-screen w-full items-center justify-center p-4 sm:p-6">
          <FullscreenButton />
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
          onSelectStop={handleExplorerSelectStop}
          onTogglePlayRoute={handleTogglePlayRoute}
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
