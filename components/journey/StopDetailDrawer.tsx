'use client';

import { useState } from 'react';
import { BedDouble, Compass, Globe, PanelRightClose, PanelRightOpen, Plane, Utensils } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { JourneyExplorerProps } from '@/types/trip';
import { BudgetBar, euro } from './BudgetBar';
import { Photo } from './Photo';
import { PlaceCard } from './PlaceCard';

const tabs = [
  { key: 'lodging', label: 'Lodging', icon: BedDouble, color: 'text-violet-300' },
  { key: 'food', label: 'Food & Drinks', icon: Utensils, color: 'text-amber-300' },
  { key: 'activities', label: 'Activities', icon: Compass, color: 'text-emerald-300' },
  { key: 'all', label: 'All', icon: Globe, color: 'text-sky-300' },
] as const;

export function StopDetailDrawer({ trip, activeStopIndex, onSelectStop }: Pick<JourneyExplorerProps, 'trip' | 'activeStopIndex' | 'onSelectStop'>) {
  const [collapsed, setCollapsed] = useState(false);
  const [tab, setTab] = useState<(typeof tabs)[number]['key']>('lodging');
  const stop = trip.stops[activeStopIndex];
  if (collapsed) return <button type="button" onClick={() => setCollapsed(false)} className="pointer-events-auto absolute right-4 top-20 flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/85 px-4 py-3 text-sm text-white"><PanelRightOpen size={18} /> Journey details</button>;
  const items = stop ? tab === 'all' ? [...stop.lodging, ...stop.food, ...stop.activities] : stop[tab] : [];
  return <aside aria-label="Journey details" className="pointer-events-auto absolute right-4 top-20 bottom-24 flex w-[min(440px,calc(100%_-_2rem))] flex-col overflow-hidden rounded-3xl border border-white/15 bg-slate-950/85 text-slate-100 shadow-2xl shadow-black/50 backdrop-blur-xl">
    <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
      <button type="button" onClick={() => onSelectStop(-1)} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.18em] text-sky-300"><Globe size={16} /> {stop ? 'Trip overview' : 'Journey overview'}</button>
      <button type="button" onClick={() => setCollapsed(true)} aria-label="Collapse journey details" className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"><PanelRightClose size={18} /></button>
    </div>
    <div className="min-h-0 overflow-y-auto">
      {stop ? <>
        <Photo src={stop.heroImageUrl} alt={stop.city} fallback={<Globe size={64} />}>
          <div className="relative flex min-h-52 flex-col justify-end bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent p-5 pt-16">
            <span className="mb-2 w-fit rounded-full bg-sky-400/20 px-3 py-1 text-xs text-sky-200">Stop {activeStopIndex + 1} of {trip.stops.length}</span>
            <h2 className="text-3xl font-semibold tracking-tight text-white">{stop.city}, {stop.country}</h2>
            <p className="mt-1 text-sm text-slate-200">{stop.dayRange} · {stop.nights} nights</p>
          </div>
        </Photo>
        <div className="space-y-4 p-4">
          <p className="flex items-center gap-2 text-xs text-sky-300"><Plane size={14} /> {stop.transportFromPrevious.durationLabel} · {euro(stop.transportFromPrevious.estimatedCostEur)}</p>
          <p className="text-sm leading-relaxed text-slate-300">{stop.summary}</p>
          <BudgetBar budget={trip.budget} />
          <div role="tablist" aria-label="Place categories" className="flex flex-wrap gap-1 border-b border-white/10">
            {tabs.map(({ key, label, icon: Icon, color }) => <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)}
              className={`relative flex items-center gap-1.5 px-2 py-3 text-xs font-medium ${tab === key ? color : 'text-slate-400 hover:text-white'}`}>
              <Icon size={15} />{label}
              {tab === key && <motion.span layoutId="journey-tab-underline" className="absolute inset-x-1 bottom-0 h-0.5 rounded-full bg-current" />}
            </button>)}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={`${stop.id}-${tab}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .15 }} className="space-y-3">
              {items.length ? items.map((item, index) => <PlaceCard key={item.id} item={item} index={index} />) : <p className="text-sm text-slate-400">No places listed in this category.</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </> : <>
        <Photo src={trip.postcardImageUrl || trip.stops[0]?.heroImageUrl} alt={trip.title} fallback={<Globe size={64} />}>
          <div className="relative flex min-h-52 flex-col justify-end bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent p-5 pt-16">
            <p className="text-xs uppercase tracking-[.2em] text-sky-200">AtlasSpin · Field notes</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">{trip.title}</h2>
            <p className="mt-1 text-sm text-slate-200">{trip.subtitle}</p>
          </div>
        </Photo>
        <div className="space-y-4 p-4">
          <div className="rounded-2xl border border-sky-400/20 bg-sky-400/5 p-4"><h3 className="text-sm font-semibold text-sky-300">Why this trip fits you</h3><p className="mt-2 text-sm leading-relaxed text-slate-300">{trip.vibeSummary}</p></div>
          <BudgetBar budget={trip.budget} />
          <h3 className="text-xs font-semibold uppercase tracking-[.18em] text-slate-400">Route stops</h3>
          {trip.stops.map((s, i) => <button key={s.id} type="button" onClick={() => onSelectStop(i)} className="flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-2 text-left transition hover:bg-white/10">
            <div className="shrink-0 overflow-hidden rounded-xl"><Photo src={s.heroImageUrl} alt="" fallback={<Globe size={22} />}><div className="h-16 w-16" /></Photo></div>
            <span className="min-w-0"><span className="block font-semibold">{i + 1}. {s.city}</span><span className="block text-xs text-slate-400">{s.nights} nights · {s.transportFromPrevious.durationLabel} · {euro(s.transportFromPrevious.estimatedCostEur)}</span></span>
          </button>)}
          {trip.isRoundtrip && <div className="rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-sm text-amber-300">↺ Return to {trip.origin.name}{trip.returnTransport && <span className="block text-xs">{trip.returnTransport.durationLabel} · {euro(trip.returnTransport.estimatedCostEur)}</span>}</div>}
        </div>
      </>}
    </div>
  </aside>;
}
