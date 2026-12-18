'use client';

import { motion } from 'framer-motion';
import {
  ArrowRight,
  Dices,
  MapPin,
  Minus,
  Plane,
  Plus,
  Repeat2,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { StartLocation } from '@/types/trip';
import { CITIES, QUICK_PICK_NAMES } from './cities';

type Props = {
  origin: StartLocation;
  budgetEur: number;
  durationDays: number;
  isRoundtrip: boolean;
  isSubmitting: boolean;
  onOriginChange: (origin: StartLocation) => void;
  onBudgetChange: (value: number) => void;
  onDurationChange: (value: number) => void;
  onRoundtripChange: (value: boolean) => void;
  onNext: () => void;
};

const CITY_FLAGS: Record<string, string> = {
  Linz: '🇦🇹',
  Vienna: '🇦🇹',
  Munich: '🇩🇪',
  Zurich: '🇨🇭',
  London: '🇬🇧',
  'New York': '🇺🇸',
};

function tierInfo(budget: number): { label: string; emoji: string } {
  if (budget < 900) return { label: 'Backpacker', emoji: '🎒' };
  if (budget < 1900) return { label: 'Smart Explorer', emoji: '🧭' };
  if (budget < 3400) return { label: 'Boutique Comfort', emoji: '✨' };
  return { label: 'Luxury Escape', emoji: '👑' };
}

export function GuardrailsStep(props: Props) {
  const [query, setQuery] = useState(props.origin.name);
  const filteredCities = useMemo(
    () =>
      CITIES.filter((city) =>
        city.name.toLowerCase().includes(query.trim().toLowerCase())
      ).slice(0, 6),
    [query]
  );

  const chooseCity = (city: StartLocation) => {
    setQuery(city.name);
    props.onOriginChange(city);
  };

  const rollRandomCity = () => {
    const others = CITIES.filter((c) => c.name !== props.origin.name);
    const pick = others[Math.floor(Math.random() * others.length)] ?? CITIES[0];
    chooseCity(pick);
  };

  const handleLocationInput = (value: string) => {
    setQuery(value);
    const normalized = value.trim().toLowerCase();
    const city = CITIES.find(
      (item) =>
        item.name.toLowerCase() === normalized ||
        item.name.split(',')[0].trim().toLowerCase() === normalized
    );
    if (city) {
      props.onOriginChange(city);
    } else if (value.trim()) {
      const [name, ...countryParts] = value.split(',');
      props.onOriginChange({
        name: value.includes(',') ? value.trim() : `${name.trim()}, Custom location`,
        country: countryParts.join(',').trim() || 'Custom location',
        lat: 48.3069,
        lng: 14.2858,
      });
    }
  };

  const budgetPct = ((props.budgetEur - 300) / (5000 - 300)) * 100;
  const durationPct = ((props.durationDays - 2) / (14 - 2)) * 100;
  const estStops = props.durationDays < 5 ? 2 : props.durationDays < 9 ? 3 : 4;
  const tier = tierInfo(props.budgetEur);
  const originCity = props.origin.name.split(',')[0] ?? props.origin.name;

  return (
    <div className="flex flex-1 flex-col justify-between pb-1">
      <div>
      {/* Crisp Title Row */}
      <div className="mb-3.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#0057FF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-[0.16em] text-white shadow-sm">
          <span>01 · Departure & Guardrails</span>
        </div>
        <h1 className="mt-2 text-2xl font-black tracking-tight text-[#050A1F] sm:text-3xl">
          Where should your adventure take off?
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-600">
          Pick your home base — watch the live 3D globe lock onto your coordinates.
        </p>
      </div>

      {/* Location Sharp Elevated Card */}
      <div className="rounded-3xl border-2 border-slate-200/90 bg-white p-4 shadow-[0_10px_30px_rgba(5,10,31,0.08)]">
        <div className="flex items-center justify-between gap-2">
          <label
            className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#050A1F]"
            htmlFor="origin-search"
          >
            <MapPin className="h-3.5 w-3.5 text-[#0057FF]" />
            Starting City
          </label>
          <button
            type="button"
            onClick={rollRandomCity}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#00B87C]/40 bg-[#E0FAF1] px-3 py-1 text-[11px] font-extrabold text-[#007A52] transition hover:bg-[#00B87C] hover:text-white active:scale-95"
          >
            <Dices className="h-3.5 w-3.5" />
            Spin Random Start
          </button>
        </div>

        <div className="relative mt-2.5">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0057FF]" />
          <input
            id="origin-search"
            value={query}
            onChange={(event) => handleLocationInput(event.target.value)}
            list="atlas-cities"
            placeholder="Search or type any city (e.g. Linz, Vienna, Tokyo)..."
            autoComplete="off"
            className="w-full rounded-full border-2 border-slate-200 bg-slate-50/80 py-2.5 pl-11 pr-5 text-sm font-bold text-[#050A1F] outline-none transition placeholder:font-medium placeholder:text-slate-400 focus:border-[#0057FF] focus:bg-white focus:ring-4 focus:ring-[#0057FF]/15"
          />
          <datalist id="atlas-cities">
            {CITIES.map((city) => (
              <option key={city.name} value={city.name} />
            ))}
          </datalist>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {QUICK_PICK_NAMES.map((name) => {
            const city = CITIES.find((item) => item.name.startsWith(name));
            if (!city) return null;
            const selected = props.origin.name === city.name;
            return (
              <motion.button
                key={city.name}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => chooseCity(city)}
                className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold transition ${
                  selected
                    ? 'border-[#0057FF] bg-[#0057FF] text-white shadow-[0_6px_16px_rgba(0,87,255,0.38)]'
                    : 'border-slate-200 bg-white text-[#050A1F] hover:border-[#0057FF] hover:text-[#0057FF]'
                }`}
              >
                <span aria-hidden="true">{CITY_FLAGS[name] ?? '🌍'}</span>
                <span>{name}</span>
              </motion.button>
            );
          })}
        </div>

        {query.trim() &&
          filteredCities.length > 0 &&
          !CITIES.some(
            (city) => city.name.toLowerCase() === query.trim().toLowerCase()
          ) && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {filteredCities.slice(0, 4).map((city) => (
                <button
                  key={city.name}
                  type="button"
                  onClick={() => chooseCity(city)}
                  className="rounded-full border border-[#0057FF]/40 bg-[#E8F0FF] px-3 py-1 text-xs font-bold text-[#0044CC] transition hover:bg-[#0057FF] hover:text-white"
                >
                  {city.name}
                </button>
              ))}
            </div>
          )}
      </div>

      {/* Budget & Duration Sharp Cards */}
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {/* Budget Card */}
        <div className="rounded-3xl border-2 border-slate-200/90 bg-white p-4 shadow-[0_10px_30px_rgba(5,10,31,0.08)]">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="budget"
              className="text-xs font-extrabold uppercase tracking-wider text-[#050A1F]"
            >
              Max Budget
            </label>
            <span className="inline-flex items-center gap-1 rounded-full bg-[#E0FAF1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#007A52]">
              <span>{tier.emoji}</span>
              <span>{tier.label}</span>
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="text-3xl font-black tabular-nums text-[#050A1F]">
              €{props.budgetEur.toLocaleString('en-IE')}
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Decrease budget by 100 euros"
                onClick={() => props.onBudgetChange(Math.max(300, props.budgetEur - 100))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-200 bg-white text-[#050A1F] transition hover:border-[#0057FF] hover:bg-[#0057FF] hover:text-white active:scale-90"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Increase budget by 100 euros"
                onClick={() => props.onBudgetChange(Math.min(5000, props.budgetEur + 100))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-200 bg-white text-[#050A1F] transition hover:border-[#0057FF] hover:bg-[#0057FF] hover:text-white active:scale-90"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative mt-3 flex items-center">
            <div className="pointer-events-none h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0057FF] to-[#00B87C] transition-all duration-150"
                style={{ width: `${budgetPct}%` }}
              />
            </div>
            <input
              id="budget"
              type="range"
              min={300}
              max={5000}
              step={100}
              value={props.budgetEur}
              onChange={(event) => props.onBudgetChange(Number(event.target.value))}
              className="atlas-range absolute inset-0 w-full"
            />
          </div>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {[600, 1500, 3000].map((value) => {
              const active = props.budgetEur === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => props.onBudgetChange(value)}
                  className={`rounded-full border-2 px-3 py-1 text-xs font-extrabold transition active:scale-95 ${
                    active
                      ? 'border-[#0057FF] bg-[#0057FF] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-[#050A1F] hover:border-[#0057FF] hover:text-[#0057FF]'
                  }`}
                >
                  €{value.toLocaleString('en-IE')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Duration Card */}
        <div className="rounded-3xl border-2 border-slate-200/90 bg-white p-4 shadow-[0_10px_30px_rgba(5,10,31,0.08)]">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="duration"
              className="text-xs font-extrabold uppercase tracking-wider text-[#050A1F]"
            >
              Duration
            </label>
            <span className="rounded-full bg-[#E8F0FF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#0044CC]">
              {estStops} stops planned
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="text-3xl font-black tabular-nums text-[#050A1F]">
              {props.durationDays}
              <span className="ml-1.5 text-sm font-bold text-slate-500">days</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Decrease duration by 1 day"
                onClick={() => props.onDurationChange(Math.max(2, props.durationDays - 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-200 bg-white text-[#050A1F] transition hover:border-[#0057FF] hover:bg-[#0057FF] hover:text-white active:scale-90"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                aria-label="Increase duration by 1 day"
                onClick={() => props.onDurationChange(Math.min(14, props.durationDays + 1))}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-200 bg-white text-[#050A1F] transition hover:border-[#0057FF] hover:bg-[#0057FF] hover:text-white active:scale-90"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative mt-3 flex items-center">
            <div className="pointer-events-none h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#0057FF] to-[#00B87C] transition-all duration-150"
                style={{ width: `${durationPct}%` }}
              />
            </div>
            <input
              id="duration"
              type="range"
              min={2}
              max={14}
              step={1}
              value={props.durationDays}
              onChange={(event) => props.onDurationChange(Number(event.target.value))}
              className="atlas-range absolute inset-0 w-full"
            />
          </div>

          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {[
              { d: 3, n: '3d' },
              { d: 5, n: '5d' },
              { d: 7, n: '7d' },
              { d: 10, n: '10d' },
              { d: 14, n: '14d' },
            ].map(({ d, n }) => {
              const active = props.durationDays === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => props.onDurationChange(d)}
                  className={`rounded-full border-2 px-2.5 py-1 text-xs font-extrabold transition active:scale-95 ${
                    active
                      ? 'border-[#0057FF] bg-[#0057FF] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-[#050A1F] hover:border-[#0057FF] hover:text-[#0057FF]'
                  }`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sliding Sharp Roundtrip vs One-Way Switch */}
      <div className="mt-3 rounded-3xl border-2 border-slate-200/90 bg-white p-2 shadow-[0_10px_30px_rgba(5,10,31,0.08)]">
        <div className="relative grid grid-cols-2 gap-1.5 rounded-full bg-slate-100 p-1">
          {[true, false].map((roundtrip) => {
            const active = props.isRoundtrip === roundtrip;
            return (
              <button
                key={String(roundtrip)}
                type="button"
                onClick={() => props.onRoundtripChange(roundtrip)}
                className={`relative z-10 flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold transition-colors ${
                  active ? 'text-white' : 'text-slate-600 hover:text-[#050A1F]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="roundtrip-pill-bg"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 -z-10 rounded-full shadow-md ${
                      roundtrip
                        ? 'bg-[#00B87C] shadow-[0_6px_18px_rgba(0,184,124,0.4)]'
                        : 'bg-[#0057FF] shadow-[0_6px_18px_rgba(0,87,255,0.4)]'
                    }`}
                  />
                )}
                {roundtrip ? (
                  <Repeat2 className="h-4 w-4" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                <span>{roundtrip ? 'Roundtrip Loop' : 'One-Way Escape'}</span>
              </button>
            );
          })}
        </div>

        {/* Live Mini Route Visualization */}
        <div className="mt-2.5 flex items-center justify-center gap-2 text-xs font-bold text-slate-600">
          <span className="rounded-full bg-[#E8F0FF] px-2.5 py-0.5 text-[#0044CC]">
            {originCity}
          </span>
          <Plane className="h-3.5 w-3.5 text-[#0057FF]" />
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[#050A1F]">
            {estStops} Mystery Stops
          </span>
          {props.isRoundtrip ? (
            <>
              <Repeat2 className="h-3.5 w-3.5 text-[#00B87C]" />
              <span className="rounded-full bg-[#E0FAF1] px-2.5 py-0.5 text-[#007A52]">
                Back to {originCity}
              </span>
            </>
          ) : (
            <>
              <ArrowRight className="h-3.5 w-3.5 text-[#0057FF]" />
              <span className="rounded-full bg-[#E8F0FF] px-2.5 py-0.5 text-[#0044CC]">
                New Horizon ✨
              </span>
            </>
          )}
        </div>
      </div>

      </div>

      {/* Sharp Tactile 3D Primary CTA */}
      <motion.button
        type="button"
        whileHover={{ y: -1 }}
        whileTap={{ y: 2 }}
        disabled={props.isSubmitting}
        onClick={props.onNext}
        className="mt-4 flex w-full shrink-0 items-center justify-center gap-2 rounded-full bg-[#0057FF] px-6 py-3.5 text-sm font-black tracking-wide text-white shadow-[0_6px_0_#003BB5,0_16px_34px_rgba(0,87,255,0.42)] transition hover:bg-[#004BE0] active:shadow-[0_2px_0_#003BB5] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span>Pick My Travel Vibe</span>
        <ArrowRight className="h-4 w-4" />
      </motion.button>
    </div>
  );
}
