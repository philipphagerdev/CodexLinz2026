'use client';

import { useState } from 'react';
import { Check, Copy, Globe, X } from 'lucide-react';
import type { TripPlan } from '@/types/trip';
import { euro } from './BudgetBar';
import { Photo } from './Photo';

export function PostcardModal({ trip, onClose }: { trip: TripPlan; onClose: () => void }) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const route = [trip.origin.name.split(',')[0], ...trip.stops.map(s => s.city), ...(trip.isRoundtrip ? [trip.origin.name.split(',')[0]] : [])].join(' → ');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${trip.title}\n${route}\n${trip.durationDays} days · ${euro(trip.budget.totalEur)}\n${trip.vibeSummary}`);
      setCopyState('copied');
    } catch { setCopyState('failed'); }
  };
  return <div className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/65 p-4" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-label="Trip postcard" onClick={e => e.stopPropagation()} className="max-h-full w-full max-w-lg overflow-y-auto rounded-3xl border border-white/20 bg-slate-950 text-white shadow-2xl">
      <div className="flex items-center justify-between px-5 py-3"><span className="text-xs font-semibold uppercase tracking-[.2em] text-sky-300">AtlasSpin postcard</span><button type="button" onClick={onClose} aria-label="Close postcard" className="rounded-lg p-1.5 hover:bg-white/10"><X size={20} /></button></div>
      <Photo src={trip.postcardImageUrl || trip.stops[0]?.heroImageUrl} alt={trip.title} fallback={<Globe size={64} />}><div className="aspect-[16/10]" /></Photo>
      <div className="space-y-3 border-t-4 border-double border-amber-300/50 p-5">
        <h2 className="text-2xl font-semibold">{trip.title}</h2><p className="text-sm text-sky-300">{route}</p>
        <p className="text-sm leading-relaxed text-slate-300">{trip.vibeSummary}</p>
        <p className="text-sm text-amber-300">{trip.durationDays} days · {euro(trip.budget.totalEur)}</p>
        <button type="button" onClick={() => void copy()} className="flex items-center gap-2 rounded-xl bg-sky-400 px-4 py-2 text-sm font-semibold text-slate-950">{copyState === 'copied' ? <Check size={16} /> : <Copy size={16} />} {copyState === 'copied' ? 'Copied' : 'Copy trip summary'}</button>
        {copyState === 'failed' && <p role="status" className="text-xs text-amber-300">Clipboard unavailable. Select and copy the route above.</p>}
      </div>
    </section>
  </div>;
}
