'use client';

import { Bookmark, Globe, Trash2, X } from 'lucide-react';
import { motion } from 'framer-motion';
import type { JourneyExplorerProps } from '@/types/trip';
import { euro } from './BudgetBar';
import { Photo } from './Photo';

export function SavedTripsDrawer({
  savedTrips,
  onSelectSavedTrip,
  onRemoveSavedTrip,
  onClose,
}: Pick<
  JourneyExplorerProps,
  'savedTrips' | 'onSelectSavedTrip' | 'onRemoveSavedTrip'
> & { onClose: () => void }) {
  return (
    <div
      className="pointer-events-auto fixed inset-0 z-30 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label="Saved trips"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ duration: 0.24, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-white/15 bg-slate-950/95 text-white shadow-2xl backdrop-blur-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 p-5">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Bookmark size={18} className="text-sky-300" /> Saved Journeys
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close saved trips"
            className="rounded-full p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>
        <div className="min-h-0 space-y-3 overflow-y-auto p-4">
          {!savedTrips.length && (
            <p className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 text-sm text-slate-300">
              Tap the heart icon on any journey you love to bookmark and compare trips here.
            </p>
          )}
          {savedTrips.map((trip) => (
            <article
              key={trip.id}
              className="overflow-hidden rounded-3xl border border-white/12 bg-white/[0.04] transition hover:border-sky-300/35"
            >
              <button
                type="button"
                onClick={() => {
                  onSelectSavedTrip(trip);
                  onClose();
                }}
                className="block w-full text-left"
              >
                <Photo
                  src={trip.postcardImageUrl || trip.stops[0]?.heroImageUrl}
                  alt=""
                  fallback={<Globe size={32} />}
                >
                  <div className="h-28" />
                </Photo>
                <div className="p-3.5">
                  <h3 className="font-semibold text-white">{trip.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {trip.stops.length} stops · {euro(trip.budget.totalEur)} ·{' '}
                    {trip.isRoundtrip ? 'Roundtrip' : 'One-Way'}
                  </p>
                </div>
              </button>
              <div className="px-3.5 pb-3">
                <button
                  type="button"
                  onClick={() => onRemoveSavedTrip(trip.id)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/20 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
                >
                  <Trash2 size={13} /> Remove
                </button>
              </div>
            </article>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
