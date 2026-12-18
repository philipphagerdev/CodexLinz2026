'use client';

import {
  Bookmark,
  Heart,
  Image as ImageIcon,
  RefreshCw,
  SlidersHorizontal,
} from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { JourneyExplorerProps } from '@/types/trip';
import { euro } from './BudgetBar';

export function TopActionBar({
  trip,
  isRegenerating,
  isCurrentTripLiked,
  savedTrips,
  onEditPreferences,
  onRegenerate,
  onToggleLike,
  onSaved,
  onPostcard,
}: Pick<
  JourneyExplorerProps,
  | 'trip'
  | 'isRegenerating'
  | 'isCurrentTripLiked'
  | 'savedTrips'
  | 'onEditPreferences'
  | 'onRegenerate'
  | 'onToggleLike'
> & { onSaved: () => void; onPostcard: () => void }) {
  const reduced = useReducedMotion();

  return (
    <header className="pointer-events-auto absolute left-4 right-4 top-4 flex items-center gap-2.5 rounded-full border border-white/15 bg-slate-950/80 px-3 py-2 text-slate-100 shadow-[0_16px_48px_rgba(0,0,0,0.55)] backdrop-blur-2xl sm:px-4">
      {/* Brand emblem + Edit Preferences */}
      <button
        type="button"
        onClick={onEditPreferences}
        aria-label="Edit trip preferences"
        className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/12 bg-white/[0.06] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-sky-300/40 hover:bg-white/12 hover:text-white"
      >
        <SlidersHorizontal size={15} className="text-sky-300" />
        <span className="hidden md:inline">Preferences</span>
      </button>

      {/* Active Trip Title & Guardrail Pills */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 px-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/globe/atlasspin-emblem.png"
          alt=""
          width={24}
          height={24}
          className="hidden h-6 w-6 shrink-0 object-contain drop-shadow-[0_0_10px_rgba(56,189,248,0.5)] sm:block"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight text-white sm:text-base">
            {trip.title}
          </p>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-400">
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                trip.isRoundtrip
                  ? 'bg-amber-400/15 text-amber-300'
                  : 'bg-sky-400/15 text-sky-300'
              }`}
            >
              {trip.isRoundtrip ? '↺ Roundtrip' : '→ One-Way'}
            </span>
            {trip.source === 'ai' && (
              <span className="hidden rounded-full bg-indigo-400/15 px-2 py-0.5 text-[10px] font-semibold text-indigo-200 md:inline">
                ✨ Live AI
              </span>
            )}
            <span>{trip.durationDays} days</span>
            <span className="hidden text-slate-500 sm:inline">·</span>
            <span className="hidden font-medium text-emerald-300 sm:inline">
              {euro(trip.budget.totalEur)}
            </span>
          </div>
        </div>
      </div>

      {/* Primary Action Pills */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={onRegenerate}
          aria-label="Regenerate a new surprise journey"
          disabled={isRegenerating}
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_24px_rgba(56,189,248,0.35)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60 sm:px-4"
        >
          <RefreshCw size={15} className={isRegenerating ? 'animate-spin' : ''} />
          <span className="hidden sm:inline">
            {isRegenerating ? 'Spinning…' : 'Spin Again'}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleLike(trip)}
          aria-label={isCurrentTripLiked ? 'Remove from saved trips' : 'Save trip'}
          aria-pressed={isCurrentTripLiked}
          className={`relative inline-flex items-center justify-center rounded-full border p-2.5 transition ${
            isCurrentTripLiked
              ? 'border-rose-400/60 bg-rose-500/20 text-rose-300 shadow-[0_0_20px_rgba(244,63,94,0.3)]'
              : 'border-white/12 bg-white/[0.06] text-slate-200 hover:border-rose-300/40 hover:bg-white/12'
          }`}
        >
          <motion.span
            key={String(isCurrentTripLiked)}
            animate={isCurrentTripLiked && !reduced ? { scale: [1, 1.4, 1] } : { scale: 1 }}
            className="block"
          >
            <Heart size={16} fill={isCurrentTripLiked ? 'currentColor' : 'none'} />
          </motion.span>
          {isCurrentTripLiked &&
            !reduced &&
            Array.from({ length: 6 }, (_, i) => (
              <motion.span
                key={i}
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full bg-rose-300"
                initial={{ opacity: 1, x: 0, y: 0 }}
                animate={{
                  opacity: 0,
                  x: Math.cos((i * Math.PI) / 3) * 26,
                  y: Math.sin((i * Math.PI) / 3) * 26,
                }}
                transition={{ duration: 0.55 }}
              />
            ))}
        </button>

        <button
          type="button"
          onClick={onSaved}
          aria-label={`Saved trips, ${savedTrips.length}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/12"
        >
          <Bookmark size={15} className="text-sky-300" />
          <span className="tabular-nums">{savedTrips.length}</span>
        </button>

        <button
          type="button"
          onClick={onPostcard}
          aria-label="View trip postcard"
          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/25 bg-amber-400/10 px-3 py-2 text-xs font-medium text-amber-200 transition hover:border-amber-300/50 hover:bg-amber-400/20"
        >
          <ImageIcon size={15} aria-hidden="true" />
          <span className="hidden lg:inline">Postcard</span>
        </button>
      </div>
    </header>
  );
}
