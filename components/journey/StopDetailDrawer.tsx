'use client';

import { useState } from 'react';
import {
  BedDouble,
  Car,
  Compass,
  Globe,
  PanelRightClose,
  PanelRightOpen,
  Plane,
  Ship,
  TrainFront,
  Utensils,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import type { JourneyExplorerProps } from '@/types/trip';
import { BudgetBar, euro } from './BudgetBar';
import { Photo } from './Photo';
import { PlaceCard } from './PlaceCard';

const tabs = [
  { key: 'lodging', label: 'Lodging', icon: BedDouble, color: 'text-violet-200', bg: 'bg-violet-400/20 border-violet-300/40' },
  { key: 'food', label: 'Food', icon: Utensils, color: 'text-amber-200', bg: 'bg-amber-400/20 border-amber-300/40' },
  { key: 'activities', label: 'Activities', icon: Compass, color: 'text-emerald-200', bg: 'bg-emerald-400/20 border-emerald-300/40' },
  { key: 'all', label: 'All', icon: Globe, color: 'text-sky-200', bg: 'bg-sky-400/20 border-sky-300/40' },
] as const;

function TransportIcon({ mode }: { mode: 'flight' | 'train' | 'ferry' | 'car' }) {
  if (mode === 'train') return <TrainFront size={14} />;
  if (mode === 'ferry') return <Ship size={14} />;
  if (mode === 'car') return <Car size={14} />;
  return <Plane size={14} />;
}

export function StopDetailDrawer({
  trip,
  activeStopIndex,
  onSelectStop,
}: Pick<JourneyExplorerProps, 'trip' | 'activeStopIndex' | 'onSelectStop'>) {
  const [collapsed, setCollapsed] = useState(false);
  const [tab, setTab] = useState<(typeof tabs)[number]['key']>('lodging');
  const stop = trip.stops[activeStopIndex];

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="pointer-events-auto absolute right-4 top-20 flex items-center gap-2 rounded-full border border-white/15 bg-slate-950/85 px-4 py-2.5 text-xs font-semibold text-white shadow-xl backdrop-blur-2xl transition hover:border-sky-300/40 hover:bg-slate-900"
      >
        <PanelRightOpen size={16} className="text-sky-300" />
        Journey Details
      </button>
    );
  }

  const counts = stop
    ? {
        lodging: stop.lodging.length,
        food: stop.food.length,
        activities: stop.activities.length,
        all: stop.lodging.length + stop.food.length + stop.activities.length,
      }
    : { lodging: 0, food: 0, activities: 0, all: 0 };

  const items = stop
    ? tab === 'all'
      ? [...stop.lodging, ...stop.food, ...stop.activities]
      : stop[tab]
    : [];

  return (
    <aside
      aria-label="Journey details"
      className="pointer-events-auto absolute bottom-24 right-4 top-20 flex w-[min(440px,calc(100%_-_2rem))] flex-col overflow-hidden rounded-[28px] border border-white/15 bg-slate-950/80 text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
    >
      <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-4 py-3">
        <button
          type="button"
          onClick={() => onSelectStop(-1)}
          className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-400/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-sky-200 transition hover:bg-sky-400/20"
        >
          <Globe size={14} />
          {stop ? '← Trip Overview' : 'Journey Overview'}
        </button>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Collapse journey details"
          className="rounded-full p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
        >
          <PanelRightClose size={18} />
        </button>
      </div>

      <div className="min-h-0 overflow-y-auto">
        {stop ? (
          <>
            <Photo src={stop.heroImageUrl} alt={stop.city} fallback={<Globe size={64} />}>
              <div className="relative flex min-h-52 flex-col justify-end bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent p-5 pt-16">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-sky-300/35 bg-sky-400/20 px-3 py-0.5 text-[11px] font-semibold text-sky-100 backdrop-blur-md">
                    Stop {activeStopIndex + 1} of {trip.stops.length}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/70 px-2.5 py-0.5 text-[11px] text-slate-200 backdrop-blur-md">
                    <TransportIcon mode={stop.transportFromPrevious.mode} />
                    {stop.transportFromPrevious.durationLabel} ·{' '}
                    {euro(stop.transportFromPrevious.estimatedCostEur)}
                  </span>
                </div>
                <h2 className="text-3xl font-semibold tracking-tight text-white">
                  {stop.city}, {stop.country}
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-300">
                  {stop.regionLabel} · {stop.dayRange} · {stop.nights}{' '}
                  {stop.nights === 1 ? 'night' : 'nights'}
                </p>
              </div>
            </Photo>

            <div className="space-y-4 p-4">
              <p className="text-sm leading-relaxed text-slate-300">{stop.summary}</p>
              <BudgetBar budget={trip.budget} />

              <div
                role="tablist"
                aria-label="Place categories"
                className="grid grid-cols-4 gap-1 rounded-full border border-white/10 bg-white/[0.03] p-1"
              >
                {tabs.map(({ key, label, icon: Icon, color, bg }) => {
                  const active = tab === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTab(key)}
                      className={`relative inline-flex items-center justify-center gap-1 rounded-full border px-2 py-2 text-[11px] font-semibold transition ${
                        active
                          ? `${bg} ${color}`
                          : 'border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <Icon size={13} className="shrink-0" />
                      <span className="truncate">{label}</span>
                      <span className="rounded-full bg-black/25 px-1.5 text-[10px] tabular-nums opacity-85">
                        {counts[key]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={`${stop.id}-${tab}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="space-y-3"
                >
                  {items.length ? (
                    items.map((item, index) => (
                      <PlaceCard key={item.id} item={item} index={index} />
                    ))
                  ) : (
                    <p className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm text-slate-400">
                      No places listed in this category.
                    </p>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </>
        ) : (
          <>
            <Photo
              src={trip.postcardImageUrl || trip.stops[0]?.heroImageUrl}
              alt={trip.title}
              fallback={<Globe size={64} />}
            >
              <div className="relative flex min-h-56 flex-col justify-end bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent p-5 pt-16">
                <span className="mb-2 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/65 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-sky-200 backdrop-blur-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/globe/atlasspin-emblem.png"
                    alt=""
                    width={14}
                    height={14}
                    className="h-3.5 w-3.5 object-contain"
                  />
                  AtlasSpin · Curated Journey
                </span>
                <h2 className="text-3xl font-semibold tracking-tight text-white">
                  {trip.title}
                </h2>
                <p className="mt-1 text-sm text-slate-200">{trip.subtitle}</p>
              </div>
            </Photo>

            <div className="space-y-4 p-4">
              <div className="rounded-3xl border border-sky-400/25 bg-gradient-to-br from-sky-400/10 via-indigo-500/5 to-transparent p-4">
                <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-300">
                  Why this trip fits your vibe
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {trip.vibeSummary}
                </p>
              </div>

              <BudgetBar budget={trip.budget} />

              <div className="space-y-2.5">
                <h3 className="px-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Route Stops · Click to fly there
                </h3>
                {trip.stops.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectStop(i)}
                    className="group flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5 text-left transition hover:border-sky-300/40 hover:bg-white/[0.08]"
                  >
                    <div className="shrink-0 overflow-hidden rounded-xl">
                      <Photo src={s.heroImageUrl} alt="" fallback={<Globe size={22} />}>
                        <div className="h-16 w-16" />
                      </Photo>
                    </div>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 font-semibold text-white group-hover:text-sky-200">
                        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-sky-400/20 text-[11px] font-bold text-sky-300">
                          {i + 1}
                        </span>
                        <span className="truncate">
                          {s.city}, {s.country}
                        </span>
                      </span>
                      <span className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                        <TransportIcon mode={s.transportFromPrevious.mode} />
                        <span className="truncate">
                          {s.nights}n · {s.transportFromPrevious.durationLabel} ·{' '}
                          {euro(s.transportFromPrevious.estimatedCostEur)}
                        </span>
                      </span>
                    </span>
                  </button>
                ))}
                {trip.isRoundtrip && (
                  <div className="rounded-2xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-xs text-amber-200">
                    <span className="font-semibold">
                      ↺ Return leg home to {trip.origin.name}
                    </span>
                    {trip.returnTransport && (
                      <span className="mt-0.5 block text-amber-300/80">
                        {trip.returnTransport.durationLabel} ·{' '}
                        {euro(trip.returnTransport.estimatedCostEur)}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
