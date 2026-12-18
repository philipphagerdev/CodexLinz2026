'use client';

import { ArrowRight, MapPin, Repeat2, Search } from 'lucide-react';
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

const tierFor = (budget: number) =>
  budget < 900
    ? 'Backpacker'
    : budget < 1900
      ? 'Smart Explorer'
      : budget < 3400
        ? 'Boutique Comfort'
        : 'Luxury Escape';

export function GuardrailsStep(props: Props) {
  const [query, setQuery] = useState(props.origin.name);
  const filteredCities = useMemo(
    () =>
      CITIES.filter((city) =>
        city.name.toLowerCase().includes(query.trim().toLowerCase())
      ).slice(0, 7),
    [query]
  );

  const chooseCity = (city: StartLocation) => {
    setQuery(city.name);
    props.onOriginChange(city);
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

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
          01 · Trip Guardrails
        </p>
        <h1 className="mt-1.5 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
          Where should your story begin?
        </h1>
        <p className="mt-1.5 text-sm text-slate-300">
          Set your essentials — we’ll spin the globe and craft a surprise route around them.
        </p>
      </div>

      <label
        className="flex items-center gap-1.5 text-sm font-medium text-slate-200"
        htmlFor="origin-search"
      >
        <MapPin className="h-4 w-4 text-sky-300" />
        Starting location
      </label>
      <div className="relative mt-2">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          id="origin-search"
          value={query}
          onChange={(event) => handleLocationInput(event.target.value)}
          list="atlas-cities"
          placeholder="Search or type any city"
          autoComplete="off"
          className="w-full rounded-full border border-white/15 bg-white/[0.06] py-3 pl-11 pr-5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-300/60 focus:ring-2 focus:ring-sky-300/20"
        />
        <datalist id="atlas-cities">
          {CITIES.map((city) => (
            <option key={city.name} value={city.name} />
          ))}
        </datalist>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK_PICK_NAMES.map((name) => {
          const city = CITIES.find((item) => item.name.startsWith(name));
          if (!city) return null;
          const selected = props.origin.name === city.name;
          return (
            <button
              key={city.name}
              type="button"
              onClick={() => chooseCity(city)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                selected
                  ? 'border-sky-300/70 bg-sky-400/20 text-sky-100 shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                  : 'border-white/12 bg-white/[0.05] text-slate-300 hover:border-white/25 hover:bg-white/10'
              }`}
            >
              {name}
            </button>
          );
        })}
      </div>

      {query.trim() &&
        filteredCities.length > 0 &&
        !CITIES.some((city) => city.name.toLowerCase() === query.trim().toLowerCase()) && (
          <div className="mt-2.5 flex flex-wrap gap-2">
            {filteredCities.slice(0, 4).map((city) => (
              <button
                key={city.name}
                type="button"
                onClick={() => chooseCity(city)}
                className="rounded-full border border-sky-300/25 bg-sky-400/10 px-3 py-1 text-xs text-sky-200 transition hover:bg-sky-400/20"
              >
                {city.name}
              </button>
            ))}
          </div>
        )}

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="budget" className="text-sm font-medium text-slate-200">
              Your budget
            </label>
            <span className="rounded-full border border-sky-300/30 bg-sky-400/15 px-2.5 py-0.5 text-[11px] font-medium text-sky-200">
              {tierFor(props.budgetEur)}
            </span>
          </div>
          <div className="mt-2 text-3xl font-bold tabular-nums text-white">
            €{props.budgetEur.toLocaleString('en-IE')}
          </div>
          <input
            id="budget"
            type="range"
            min={300}
            max={5000}
            step={100}
            value={props.budgetEur}
            onChange={(event) => props.onBudgetChange(Number(event.target.value))}
            className="atlas-range mt-3 w-full"
          />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[600, 1500, 3000].map((value) => {
              const active = props.budgetEur === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => props.onBudgetChange(value)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                    active
                      ? 'border-sky-300/60 bg-sky-400/20 text-sky-100'
                      : 'border-white/12 bg-white/[0.04] text-slate-300 hover:bg-white/10'
                  }`}
                >
                  €{value.toLocaleString('en-IE')}
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-4">
          <div className="flex items-center justify-between">
            <label htmlFor="duration" className="text-sm font-medium text-slate-200">
              Trip duration
            </label>
            <span className="text-xs text-slate-400">2–14 days</span>
          </div>
          <div className="mt-2 text-3xl font-bold tabular-nums text-white">
            {props.durationDays}
            <span className="ml-1.5 text-base font-normal text-slate-400">days</span>
          </div>
          <input
            id="duration"
            type="range"
            min={2}
            max={14}
            step={1}
            value={props.durationDays}
            onChange={(event) => props.onDurationChange(Number(event.target.value))}
            className="atlas-range mt-3 w-full"
          />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {[
              { d: 3, n: 'Weekend' },
              { d: 5, n: 'Getaway' },
              { d: 7, n: 'Classic' },
              { d: 10, n: 'Epic' },
              { d: 14, n: 'Grand' },
            ].map(({ d, n }) => {
              const active = props.durationDays === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => props.onDurationChange(d)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                    active
                      ? 'border-sky-300/60 bg-sky-400/20 text-sky-100'
                      : 'border-white/12 bg-white/[0.04] text-slate-400 hover:bg-white/10 hover:text-slate-200'
                  }`}
                >
                  {n} {d}d
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-3xl border border-white/10 bg-white/[0.035] p-2">
        <div className="grid grid-cols-2 gap-1.5">
          {[true, false].map((roundtrip) => {
            const active = props.isRoundtrip === roundtrip;
            return (
              <button
                key={String(roundtrip)}
                type="button"
                onClick={() => props.onRoundtripChange(roundtrip)}
                className={`flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${
                  active
                    ? roundtrip
                      ? 'border border-amber-300/40 bg-amber-400/15 text-amber-100 shadow-inner'
                      : 'border border-sky-300/40 bg-sky-400/15 text-sky-100 shadow-inner'
                    : 'border border-transparent text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                {roundtrip ? (
                  <Repeat2 className="h-4 w-4 text-amber-300" />
                ) : (
                  <ArrowRight className="h-4 w-4 text-sky-300" />
                )}
                {roundtrip ? 'Roundtrip' : 'One-Way'}
              </button>
            );
          })}
        </div>
        <p className="pb-1 pt-2 text-center text-xs text-slate-400">
          {props.isRoundtrip
            ? `Loop back home to ${props.origin.name.split(',')[0]}`
            : 'End your journey in a brand-new destination'}
        </p>
      </div>

      <button
        type="button"
        disabled={props.isSubmitting}
        onClick={props.onNext}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_8px_30px_rgba(56,189,248,0.35)] transition hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
      >
        Personalize My Vibe <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
