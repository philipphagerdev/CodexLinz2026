'use client';

import { ChevronLeft, ChevronRight, Globe, Pause, Play } from 'lucide-react';
import type { JourneyExplorerProps } from '@/types/trip';

export function StopTimelineBar({
  trip,
  activeStopIndex,
  isPlayingRoute,
  onSelectStop,
  onTogglePlayRoute,
}: Pick<
  JourneyExplorerProps,
  'trip' | 'activeStopIndex' | 'isPlayingRoute' | 'onSelectStop' | 'onTogglePlayRoute'
>) {
  const last = trip.stops.length - 1;
  const originCity = trip.origin.name.split(',')[0] ?? trip.origin.name;

  return (
    <nav
      aria-label="Route timeline"
      className="pointer-events-auto absolute bottom-4 left-4 right-4 mx-auto flex max-w-4xl items-center gap-2 rounded-full border border-white/15 bg-slate-950/80 px-2.5 py-2 text-slate-100 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:px-3"
    >
      <button
        type="button"
        onClick={onTogglePlayRoute}
        aria-label={isPlayingRoute ? 'Pause route playback' : 'Play route cinema tour'}
        className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition active:scale-[0.98] sm:px-4 ${
          isPlayingRoute
            ? 'bg-gradient-to-r from-amber-300 to-orange-400 text-slate-950 shadow-[0_0_24px_rgba(251,191,36,0.4)]'
            : 'bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.3)] hover:brightness-110'
        }`}
      >
        {isPlayingRoute ? (
          <Pause size={15} />
        ) : (
          <Play size={15} fill="currentColor" />
        )}
        <span className="hidden sm:inline">
          {isPlayingRoute ? 'Pause Tour' : 'Play Route'}
        </span>
      </button>

      <button
        type="button"
        onClick={() => onSelectStop(-1)}
        aria-label="Trip overview"
        aria-pressed={activeStopIndex === -1}
        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition ${
          activeStopIndex === -1
            ? 'border-sky-300/60 bg-sky-400/20 text-sky-100 shadow-[0_0_16px_rgba(56,189,248,0.25)]'
            : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Globe size={15} />
        <span className="hidden md:inline">Overview</span>
      </button>

      <button
        type="button"
        aria-label="Previous stop"
        disabled={activeStopIndex < 0}
        onClick={() => onSelectStop(activeStopIndex - 1)}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition hover:bg-white/12 hover:text-white disabled:opacity-30"
      >
        <ChevronLeft size={16} />
      </button>

      <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5 text-xs">
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-400/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-200">
          <span>★</span>
          <span>{originCity}</span>
        </span>

        {trip.stops.map((s, i) => {
          const active = activeStopIndex === i;
          return (
            <div key={s.id} className="flex shrink-0 items-center gap-1.5">
              <span className="h-0.5 w-3 rounded-full bg-gradient-to-r from-sky-400/60 to-indigo-400/60" />
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onSelectStop(i)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'border-sky-300 bg-sky-400/25 text-white shadow-[0_0_18px_rgba(56,189,248,0.35)]'
                    : 'border-white/12 bg-white/[0.05] text-slate-200 hover:border-white/25 hover:bg-white/12'
                }`}
              >
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                    active ? 'bg-sky-300 text-slate-950' : 'bg-white/15 text-slate-200'
                  }`}
                >
                  {i + 1}
                </span>
                <span>{s.city}</span>
              </button>
            </div>
          );
        })}

        {trip.isRoundtrip && (
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="h-0.5 w-3 rounded-full bg-amber-400/60" />
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/30 bg-amber-400/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-300">
              ↺ {originCity}
            </span>
          </div>
        )}
      </div>

      <button
        type="button"
        aria-label="Next stop"
        disabled={activeStopIndex >= last}
        onClick={() => onSelectStop(activeStopIndex + 1)}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-slate-300 transition hover:bg-white/12 hover:text-white disabled:opacity-30"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}
