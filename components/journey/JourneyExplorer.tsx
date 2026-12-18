'use client';

import type { JourneyExplorerProps } from '@/types/trip';

/**
 * Starter stub for Track 3 (track-3-journey).
 * Replace this entire folder (components/journey/*) with the full Stop Detail Drawer,
 * Stop Timeline Bar, Budget Bar, Saved Trips Drawer, and Postcard Modal!
 */
export function JourneyExplorer({
  trip,
  activeStopIndex,
  isPlayingRoute,
  isRegenerating,
  savedTrips,
  isCurrentTripLiked,
  onSelectStop,
  onTogglePlayRoute,
  onRegenerate,
  onToggleLike,
  onEditPreferences,
}: JourneyExplorerProps) {
  const activeStop = activeStopIndex >= 0 ? trip.stops[activeStopIndex] : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4">
      {/* Top Action Bar Stub */}
      <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-slate-950/75 px-4 py-3 text-slate-100 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onEditPreferences}
            className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs hover:bg-white/10"
          >
            ← Preferences
          </button>
          <div>
            <p className="text-sm font-semibold">{trip.title}</p>
            <p className="text-xs text-slate-400">
              {trip.isRoundtrip ? 'Roundtrip' : 'One-Way'} · {trip.durationDays}d · €
              {trip.budget.totalEur}/€{trip.budget.maxBudgetEur}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isRegenerating}
            onClick={onRegenerate}
            className="rounded-lg bg-sky-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:brightness-110 disabled:opacity-50"
          >
            {isRegenerating ? 'Spinning...' : 'Spin Again'}
          </button>
          <button
            type="button"
            onClick={() => onToggleLike(trip)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              isCurrentTripLiked
                ? 'border-rose-400/50 bg-rose-500/20 text-rose-200'
                : 'border-white/15 bg-white/5 text-slate-100 hover:bg-white/10'
            }`}
          >
            {isCurrentTripLiked ? '♥ Liked' : '♡ Like'} ({savedTrips.length})
          </button>
        </div>
      </div>

      {/* Right Drawer Stub */}
      <div className="pointer-events-auto ml-auto my-auto max-h-[65vh] w-full max-w-md overflow-y-auto rounded-2xl border border-white/10 bg-slate-950/80 p-5 text-slate-100 backdrop-blur-xl">
        <p className="text-[11px] uppercase tracking-widest text-sky-400">
          Journey Explorer Stub (Track 3)
        </p>
        {activeStop ? (
          <div className="mt-2 space-y-3">
            <h2 className="text-xl font-bold">
              {activeStop.order}. {activeStop.city}, {activeStop.country}
            </h2>
            <p className="text-xs text-slate-300">{activeStop.summary}</p>
            <div className="text-xs text-slate-400">
              Lodging: {activeStop.lodging.length} · Food: {activeStop.food.length} · Activities:{' '}
              {activeStop.activities.length}
            </div>
          </div>
        ) : (
          <div className="mt-2 space-y-2">
            <h2 className="text-xl font-bold">{trip.title}</h2>
            <p className="text-xs text-slate-300">{trip.vibeSummary}</p>
          </div>
        )}
      </div>

      {/* Bottom Stop Timeline Stub */}
      <div className="pointer-events-auto mx-auto flex flex-wrap items-center gap-2 rounded-2xl border border-white/10 bg-slate-950/80 px-4 py-2.5 text-xs text-slate-100 backdrop-blur-xl">
        <button
          type="button"
          onClick={onTogglePlayRoute}
          className="rounded-lg bg-white/10 px-3 py-1.5 font-semibold hover:bg-white/20"
        >
          {isPlayingRoute ? '⏸ Pause' : '▶ Play Route'}
        </button>
        <button
          type="button"
          onClick={() => onSelectStop(-1)}
          className={`rounded-lg px-3 py-1.5 ${
            activeStopIndex === -1 ? 'bg-sky-400 font-semibold text-slate-950' : 'bg-white/5'
          }`}
        >
          Overview
        </button>
        {trip.stops.map((stop, idx) => (
          <button
            key={stop.id}
            type="button"
            onClick={() => onSelectStop(idx)}
            className={`rounded-lg px-3 py-1.5 ${
              activeStopIndex === idx ? 'bg-sky-400 font-semibold text-slate-950' : 'bg-white/5'
            }`}
          >
            {stop.order}. {stop.city}
          </button>
        ))}
      </div>
    </div>
  );
}

export default JourneyExplorer;
