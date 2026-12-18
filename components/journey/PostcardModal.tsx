'use client';

import { useState } from 'react';
import { Check, Copy, Globe, X } from 'lucide-react';
import { motion } from 'framer-motion';
import type { TripPlan } from '@/types/trip';
import { euro } from './BudgetBar';
import { Photo } from './Photo';

export function PostcardModal({
  trip,
  onClose,
}: {
  trip: TripPlan;
  onClose: () => void;
}) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const originCity = trip.origin.name.split(',')[0] ?? trip.origin.name;
  const route = [
    originCity,
    ...trip.stops.map((s) => s.city),
    ...(trip.isRoundtrip ? [originCity] : []),
  ].join(' → ');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${trip.title}\n${route}\n${trip.durationDays} days · ${euro(trip.budget.totalEur)}\n${trip.vibeSummary}`
      );
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  };

  return (
    <div
      className="pointer-events-auto fixed inset-0 z-30 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <motion.section
        role="dialog"
        aria-modal="true"
        aria-label="Trip postcard"
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: 'easeOut' }}
        onClick={(e) => e.stopPropagation()}
        className="max-h-full w-full max-w-lg overflow-y-auto rounded-[32px] border border-white/20 bg-slate-950/95 text-white shadow-[0_30px_90px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center justify-between px-5 py-3.5">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/globe/atlasspin-emblem.png"
              alt=""
              width={18}
              height={18}
              className="h-4.5 w-4.5 object-contain"
            />
            AtlasSpin Airmail Postcard
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close postcard"
            className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <Photo
          src={trip.postcardImageUrl || trip.stops[0]?.heroImageUrl}
          alt={trip.title}
          fallback={<Globe size={64} />}
        >
          <div className="aspect-[16/10]" />
          <div className="pointer-events-none absolute right-4 top-4 flex h-14 w-14 flex-col items-center justify-center rounded-2xl border border-amber-300/45 bg-slate-950/75 p-1.5 text-center backdrop-blur-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/globe/atlasspin-emblem.png"
              alt=""
              width={26}
              height={26}
              className="h-6.5 w-6.5 object-contain"
            />
            <span className="text-[7px] font-bold uppercase tracking-widest text-amber-200">
              {trip.durationDays}D PASS
            </span>
          </div>
        </Photo>

        <div className="space-y-3.5 border-t-2 border-dashed border-amber-300/35 p-5">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">{trip.title}</h2>
            <p className="mt-1 text-sm font-medium text-sky-300">{route}</p>
          </div>
          <p className="text-sm leading-relaxed text-slate-300">{trip.vibeSummary}</p>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="rounded-full border border-amber-300/30 bg-amber-400/10 px-3.5 py-1.5 text-xs font-semibold text-amber-200">
              {trip.durationDays} days · {euro(trip.budget.totalEur)}
            </span>
            <button
              type="button"
              onClick={() => void copy()}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 px-5 py-2.5 text-xs font-semibold text-slate-950 shadow-lg transition hover:brightness-110"
            >
              {copyState === 'copied' ? <Check size={15} /> : <Copy size={15} />}
              {copyState === 'copied' ? 'Copied to Clipboard' : 'Copy Trip Summary'}
            </button>
          </div>
          {copyState === 'failed' && (
            <p role="status" className="text-xs text-amber-300">
              Clipboard unavailable. Select and copy the route above.
            </p>
          )}
        </div>
      </motion.section>
    </div>
  );
}
