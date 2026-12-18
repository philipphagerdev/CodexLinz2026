'use client';

import { Heart, Image as ImageIcon, RefreshCw, SlidersHorizontal, Bookmark } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { JourneyExplorerProps } from '@/types/trip';

export function TopActionBar({ trip, isRegenerating, isCurrentTripLiked, savedTrips, onEditPreferences, onRegenerate, onToggleLike, onSaved, onPostcard }: Pick<JourneyExplorerProps, 'trip' | 'isRegenerating' | 'isCurrentTripLiked' | 'savedTrips' | 'onEditPreferences' | 'onRegenerate' | 'onToggleLike'> & { onSaved: () => void; onPostcard: () => void }) {
  const reduced = useReducedMotion();
  return <header className="pointer-events-auto absolute left-4 right-4 top-4 flex items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/85 px-3 py-2 text-slate-100 shadow-xl backdrop-blur-xl">
    <button type="button" onClick={onEditPreferences} aria-label="Edit preferences" className="rounded-xl border border-white/10 bg-white/5 p-2.5 hover:bg-white/10"><SlidersHorizontal size={18} /></button>
    <div className="min-w-0 flex-1 px-1">
      <p className="truncate text-sm font-semibold sm:text-base">{trip.title}</p>
      <p className="text-[11px] text-slate-400"><span className={trip.isRoundtrip ? 'text-amber-300' : 'text-cyan-300'}>{trip.isRoundtrip ? 'Roundtrip' : 'One-Way'}</span> · {trip.durationDays} days</p>
    </div>
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={onRegenerate} aria-label="Spin again" disabled={isRegenerating} className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-cyan-300 px-3 py-2.5 text-xs font-semibold text-slate-950 hover:brightness-110 disabled:opacity-60">
        <RefreshCw size={16} className={isRegenerating ? 'animate-spin' : ''} /><span className="hidden sm:inline">{isRegenerating ? 'Spinning…' : 'Spin Again'}</span>
      </button>
      <button type="button" onClick={() => onToggleLike(trip)} aria-label={isCurrentTripLiked ? 'Remove from saved trips' : 'Save trip'} aria-pressed={isCurrentTripLiked}
        className={`relative rounded-xl border p-2.5 ${isCurrentTripLiked ? 'border-rose-400/50 bg-rose-500/20 text-rose-300' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}>
        <motion.span key={String(isCurrentTripLiked)} animate={isCurrentTripLiked && !reduced ? { scale: [1, 1.4, 1] } : { scale: 1 }} className="block"><Heart size={18} fill={isCurrentTripLiked ? 'currentColor' : 'none'} /></motion.span>
        {isCurrentTripLiked && !reduced && Array.from({ length: 6 }, (_, i) => <motion.span key={i} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 h-1 w-1 rounded-full bg-rose-300"
          initial={{ opacity: 1, x: 0, y: 0 }} animate={{ opacity: 0, x: Math.cos(i * Math.PI / 3) * 25, y: Math.sin(i * Math.PI / 3) * 25 }} transition={{ duration: .55 }} />)}
      </button>
      <button type="button" onClick={onSaved} aria-label={`Saved trips, ${savedTrips.length}`} className="flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-2.5 hover:bg-white/10"><Bookmark size={18} /><span className="text-xs">{savedTrips.length}</span></button>
      <button type="button" onClick={onPostcard} aria-label="View postcard" className="rounded-xl border border-white/10 bg-white/5 p-2.5 hover:bg-white/10"><ImageIcon size={18} aria-hidden="true" /></button>
    </div>
  </header>;
}
