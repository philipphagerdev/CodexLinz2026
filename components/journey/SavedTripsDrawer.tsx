'use client';

import { Bookmark, Globe, Trash2, X } from 'lucide-react';
import type { JourneyExplorerProps } from '@/types/trip';
import { euro } from './BudgetBar';
import { Photo } from './Photo';

export function SavedTripsDrawer({ savedTrips, onSelectSavedTrip, onRemoveSavedTrip, onClose }: Pick<JourneyExplorerProps, 'savedTrips' | 'onSelectSavedTrip' | 'onRemoveSavedTrip'> & { onClose: () => void }) {
  return <div className="pointer-events-auto fixed inset-0 z-30 bg-black/50" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-label="Saved trips" onClick={e => e.stopPropagation()} className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/15 bg-slate-950/95 text-white shadow-2xl backdrop-blur-xl">
      <div className="flex items-center justify-between border-b border-white/10 p-5"><h2 className="flex items-center gap-2 text-xl font-semibold"><Bookmark size={20} /> Saved trips</h2><button type="button" onClick={onClose} aria-label="Close saved trips" className="rounded-lg p-2 hover:bg-white/10"><X size={20} /></button></div>
      <div className="min-h-0 space-y-3 overflow-y-auto p-4">
        {!savedTrips.length && <p className="rounded-xl bg-white/5 p-4 text-sm text-slate-300">Save a trip with the heart button to compare journeys here.</p>}
        {savedTrips.map(trip => <article key={trip.id} className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
          <button type="button" onClick={() => { onSelectSavedTrip(trip); onClose(); }} className="block w-full text-left">
            <Photo src={trip.postcardImageUrl || trip.stops[0]?.heroImageUrl} alt="" fallback={<Globe size={32} />}><div className="h-28" /></Photo>
            <div className="p-3"><h3 className="font-semibold">{trip.title}</h3><p className="mt-1 text-xs text-slate-400">{trip.stops.length} stops · {euro(trip.budget.totalEur)} · {trip.isRoundtrip ? 'Roundtrip' : 'One-Way'}</p></div>
          </button>
          <button type="button" onClick={() => onRemoveSavedTrip(trip.id)} className="mb-3 ml-3 flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-rose-300 hover:bg-rose-400/10"><Trash2 size={14} /> Remove</button>
        </article>)}
      </div>
    </section>
  </div>;
}
