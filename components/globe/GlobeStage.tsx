'use client';

import type { GlobeStageProps } from '@/types/trip';

export function GlobeStage({
  phase,
  origin,
  trip,
  activeStopIndex,
  isPlayingRoute,
  onSelectStop,
}: GlobeStageProps) {
  return (
    <div className="fixed inset-0 z-0 flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,rgba(56,189,248,0.16),#050816_68%)]">
      <div className="pointer-events-none flex flex-col items-center gap-3 text-center opacity-70">
        <div
          className={`h-72 w-72 rounded-full border border-sky-400/30 bg-gradient-to-br from-sky-500/20 via-indigo-900/40 to-slate-950 shadow-[0_0_90px_rgba(56,189,248,0.22)] transition-transform duration-700 ${
            phase === 'spinning' ? 'animate-spin' : ''
          }`}
        />
        <p className="text-xs uppercase tracking-[0.25em] text-sky-300/70">
          3D Globe Placeholder (Track 1) · {phase}
          {origin ? ` · ${origin.name}` : ''}
          {isPlayingRoute ? ' · Playing Route' : ''}
        </p>
        {trip && (
          <div className="pointer-events-auto flex flex-wrap justify-center gap-2">
            {trip.stops.map((stop, idx) => (
              <button
                key={stop.id}
                type="button"
                onClick={() => onSelectStop(idx)}
                className={`rounded-full px-3 py-1 text-xs transition ${
                  activeStopIndex === idx
                    ? 'bg-sky-400 font-semibold text-slate-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {stop.order}. {stop.city}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default GlobeStage;
