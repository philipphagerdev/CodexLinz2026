'use client';

import { BedDouble, Compass, Star, Utensils } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { PlaceCardItem } from '@/types/trip';
import { euro } from './BudgetBar';
import { Photo } from './Photo';

const CATEGORY_STYLE: Record<
  PlaceCardItem['category'],
  { label: string; badge: string }
> = {
  lodging: {
    label: 'Stay',
    badge: 'border-violet-300/40 bg-violet-500/25 text-violet-100',
  },
  food: {
    label: 'Food',
    badge: 'border-amber-300/40 bg-amber-500/25 text-amber-100',
  },
  activity: {
    label: 'Activity',
    badge: 'border-emerald-300/40 bg-emerald-500/25 text-emerald-100',
  },
};

export function PlaceCard({ item, index }: { item: PlaceCardItem; index: number }) {
  const reduced = useReducedMotion();
  const Icon =
    item.category === 'lodging'
      ? BedDouble
      : item.category === 'food'
        ? Utensils
        : Compass;
  const meta = CATEGORY_STYLE[item.category];

  return (
    <motion.article
      initial={reduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: reduced ? 0 : Math.min(index, 5) * 0.04 }}
      whileHover={reduced ? undefined : { y: -2 }}
      className="group overflow-hidden rounded-3xl border border-white/12 bg-white/[0.04] transition-colors hover:border-sky-300/35 hover:bg-white/[0.06]"
    >
      <Photo src={item.imageUrl} alt={item.name} fallback={<Icon size={42} />}>
        <div className="aspect-[16/10]" />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-slate-950/60 via-transparent to-slate-950/75"
          aria-hidden="true"
        />
        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2 text-[11px] font-semibold text-white">
          <span className="rounded-full border border-white/15 bg-slate-950/75 px-2.5 py-1 backdrop-blur-md">
            Day {item.dayNumber}
            {item.timeOfDay ? ` · ${item.timeOfDay}` : ''}
          </span>
          <span className="rounded-full border border-white/15 bg-slate-950/75 px-2.5 py-1 backdrop-blur-md">
            {item.estimatedCostEur === 0 ? 'Free' : euro(item.estimatedCostEur)}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide backdrop-blur-md ${meta.badge}`}
          >
            <Icon size={11} />
            {meta.label}
          </span>
          {item.rating != null && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300/30 bg-slate-950/80 px-2.5 py-0.5 text-xs font-semibold text-amber-300 backdrop-blur-md">
              <Star size={11} fill="currentColor" />
              {item.rating.toFixed(1)}
            </span>
          )}
        </div>
      </Photo>

      <div className="space-y-2 p-4">
        <h3 className="text-base font-semibold tracking-tight text-white">
          {item.name}
        </h3>
        <p className="text-sm font-medium text-sky-300">{item.tagline}</p>
        {item.description.trim() !== item.tagline.trim() && (
          <p className="text-xs leading-relaxed text-slate-300">{item.description}</p>
        )}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {item.vibeTags.map((tag, i) => (
            <span
              key={i}
              className="rounded-full border border-white/10 bg-white/[0.06] px-2.5 py-0.5 text-[11px] text-slate-300"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </motion.article>
  );
}
