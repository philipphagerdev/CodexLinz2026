'use client';

import { ChevronLeft, ChevronRight, Globe, Pause, Play } from 'lucide-react';
import type { JourneyExplorerProps } from '@/types/trip';

export function StopTimelineBar({ trip, activeStopIndex, isPlayingRoute, onSelectStop, onTogglePlayRoute }: Pick<JourneyExplorerProps, 'trip' | 'activeStopIndex' | 'isPlayingRoute' | 'onSelectStop' | 'onTogglePlayRoute'>) {
  const last = trip.stops.length - 1;
  return <nav aria-label="Route timeline" className="pointer-events-auto absolute bottom-4 left-4 right-4 mx-auto flex max-w-5xl items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/85 p-2 text-slate-100 shadow-2xl backdrop-blur-xl sm:p-3">
    <button type="button" onClick={onTogglePlayRoute} aria-label={isPlayingRoute ? 'Pause route' : 'Play route'} className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ${isPlayingRoute ? 'animate-pulse bg-sky-400 text-slate-950' : 'bg-sky-400 text-slate-950 hover:bg-sky-300'}`}>
      {isPlayingRoute ? <Pause size={17} /> : <Play size={17} fill="currentColor" />}<span className="hidden sm:inline">{isPlayingRoute ? 'Pause' : 'Play route'}</span>
    </button>
    <button type="button" onClick={() => onSelectStop(-1)} aria-label="Trip overview" aria-pressed={activeStopIndex === -1} className={`rounded-lg p-2 ${activeStopIndex === -1 ? 'bg-sky-400/20 text-sky-300' : 'text-slate-400 hover:bg-white/10'}`}><Globe size={19} /></button>
    <button type="button" aria-label="Previous stop" disabled={activeStopIndex < 0} onClick={() => onSelectStop(activeStopIndex - 1)} className="rounded-lg p-1 text-slate-400 hover:bg-white/10 disabled:opacity-30"><ChevronLeft size={18} /></button>
    <div className="flex min-w-0 flex-1 items-center gap-2 overflow-x-auto py-1 text-xs">
      <span className="shrink-0 text-slate-400">Home · {trip.origin.name.split(',')[0]}</span>
      {trip.stops.map((s, i) => <div key={s.id} className="flex shrink-0 items-center gap-2"><span className="h-px w-3 bg-sky-400/40" />
        <button type="button" aria-pressed={activeStopIndex === i} onClick={() => onSelectStop(i)} className={`rounded-full border px-3 py-2 font-medium ${activeStopIndex === i ? 'border-sky-300 bg-sky-400/20 text-sky-200' : 'border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'}`}>{i + 1}. {s.city}</button>
      </div>)}
      {trip.isRoundtrip && <span className="shrink-0 text-amber-300">— ↺ Home</span>}
    </div>
    <button type="button" aria-label="Next stop" disabled={activeStopIndex >= last} onClick={() => onSelectStop(activeStopIndex + 1)} className="rounded-lg p-1 text-slate-400 hover:bg-white/10 disabled:opacity-30"><ChevronRight size={18} /></button>
  </nav>;
}
