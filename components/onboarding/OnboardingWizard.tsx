'use client';

import { useState } from 'react';
import { DEFAULT_ORIGIN } from '@/lib/mockTrips';
import type { OnboardingWizardProps, TripRequest } from '@/types/trip';

/**
 * Starter stub for Track 2 (track-2-onboarding).
 * Replace this entire folder (components/onboarding/*) with the full 2-stage Vibe Deck Wizard!
 */
export function OnboardingWizard({
  initialRequest,
  isSubmitting,
  onSubmit,
  onOriginPreviewChange,
}: OnboardingWizardProps) {
  const [budgetEur, setBudgetEur] = useState(initialRequest?.budgetEur ?? 1500);
  const [durationDays, setDurationDays] = useState(initialRequest?.durationDays ?? 7);
  const [isRoundtrip, setIsRoundtrip] = useState(initialRequest?.isRoundtrip ?? true);

  const handleLaunch = () => {
    const origin = initialRequest?.origin ?? DEFAULT_ORIGIN;
    onOriginPreviewChange?.(origin);
    const req: TripRequest = {
      origin,
      budgetEur,
      durationDays,
      isRoundtrip,
      preferences: initialRequest?.preferences ?? {
        terrain: 25,
        energy: 55,
        dining: 40,
        discovery: 30,
        pace: 45,
        customNote: '',
      },
      excludeDestinations: [],
      randomSeed:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : String(Date.now()),
    };
    onSubmit(req);
  };

  return (
    <div className="pointer-events-auto mx-auto w-full max-w-xl rounded-3xl border border-white/10 bg-slate-950/75 p-8 text-slate-100 shadow-2xl backdrop-blur-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-400">
        AtlasSpin · Onboarding Stub (Track 2)
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">
        Spin the globe for your next escape
      </h1>
      <p className="mt-2 text-sm text-slate-300">
        Starter stub so Tracks 1, 3, and 4 can test end-to-end immediately.
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Budget (€{budgetEur})</span>
          <input
            type="range"
            min={300}
            max={5000}
            step={100}
            value={budgetEur}
            onChange={(e) => setBudgetEur(Number(e.target.value))}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-slate-400">Duration ({durationDays} days)</span>
          <input
            type="range"
            min={3}
            max={14}
            step={1}
            value={durationDays}
            onChange={(e) => setDurationDays(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsRoundtrip((v) => !v)}
          className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm hover:bg-white/10"
        >
          Mode: {isRoundtrip ? 'Roundtrip ↺' : 'One-Way →'}
        </button>

        <button
          type="button"
          disabled={isSubmitting}
          onClick={handleLaunch}
          className="rounded-xl bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-500 px-6 py-2.5 text-sm font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-50"
        >
          {isSubmitting ? 'Spinning...' : 'Spin the Globe ✨'}
        </button>
      </div>
    </div>
  );
}

export default OnboardingWizard;
