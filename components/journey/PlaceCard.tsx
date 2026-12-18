'use client';

import { BedDouble, Compass, Star, Utensils } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import type { PlaceCardItem } from '@/types/trip';
import { euro } from './BudgetBar';
import { Photo } from './Photo';

export function PlaceCard({ item, index }: { item: PlaceCardItem; index: number }) {
  const reduced = useReducedMotion();
  const Icon = item.category === 'lodging' ? BedDouble : item.category === 'food' ? Utensils : Compass;
  return <motion.article initial={reduced ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
    transition={{ duration: .22, delay: reduced ? 0 : Math.min(index, 5) * .035 }} whileHover={reduced ? undefined : { y: -2 }}
    className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
    <Photo src={item.imageUrl} alt={item.name} fallback={<Icon size={42} />}>
      <div className="aspect-[16/10]" />
      <div className="absolute left-3 right-3 top-3 flex justify-between gap-2 text-[11px] font-semibold text-white">
        <span className="rounded-full bg-slate-950/75 px-2.5 py-1">Day {item.dayNumber}{item.timeOfDay ? ` · ${item.timeOfDay}` : ''}</span>
        <span className="rounded-full bg-slate-950/75 px-2.5 py-1">{item.estimatedCostEur === 0 ? 'Free' : euro(item.estimatedCostEur)}</span>
      </div>
      {item.rating != null && <span className="absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-slate-950/80 px-2 py-1 text-xs text-amber-300"><Star size={12} fill="currentColor" />{item.rating}</span>}
    </Photo>
    <div className="space-y-2 p-4">
      <h3 className="text-base font-semibold text-white">{item.name}</h3>
      <p className="text-sm font-medium text-sky-300">{item.tagline}</p>
      <p className="text-sm leading-relaxed text-slate-300">{item.description}</p>
      <div className="flex flex-wrap gap-1.5">{item.vibeTags.map((tag, i) => <span key={i} className="rounded-full bg-white/10 px-2 py-1 text-[11px] text-slate-300">{tag}</span>)}</div>
    </div>
  </motion.article>;
}
