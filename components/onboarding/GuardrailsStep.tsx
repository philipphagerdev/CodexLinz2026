'use client';

import { ArrowRight, Repeat2, Search } from 'lucide-react';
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
  budget < 900 ? 'Backpacker' : budget < 1900 ? 'Smart Explorer' : budget < 3400 ? 'Boutique Comfort' : 'Luxury Escape';

export function GuardrailsStep(props: Props) {
  const [query, setQuery] = useState(props.origin.name);
  const filteredCities = useMemo(
    () => CITIES.filter((city) => city.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 7),
    [query],
  );

  const chooseCity = (city: StartLocation) => {
    setQuery(city.name);
    props.onOriginChange(city);
  };

  const handleLocationInput = (value: string) => {
    setQuery(value);
    const city = CITIES.find((item) => item.name.toLowerCase() === value.trim().toLowerCase());
    if (city) chooseCity(city);
    else if (value.trim()) {
      const [name, ...countryParts] = value.split(',');
      props.onOriginChange({
        name: value.includes(',') ? value.trim() : `${name.trim()}, Custom location`,
        country: countryParts.join(',').trim() || 'Custom location',
        // Custom places remain submittable when no curated coordinates are available.
        lat: 48.3069,
        lng: 14.2858,
      });
    }
  };

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">01 · Trip guardrails</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">Where should your story begin?</h1>
        <p className="mt-2 text-sm text-slate-300">Set the essentials. We’ll shape the journey around you.</p>
      </div>

      <label className="block text-sm font-medium text-slate-200" htmlFor="origin-search">Starting location</label>
      <div className="relative mt-2">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input id="origin-search" value={query} onChange={(event) => handleLocationInput(event.target.value)} list="atlas-cities"
          placeholder="Search or type any city" autoComplete="off"
          className="w-full rounded-2xl border border-white/10 bg-white/[0.06] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-300/15" />
        <datalist id="atlas-cities">{CITIES.map((city) => <option key={city.name} value={city.name} />)}</datalist>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {QUICK_PICK_NAMES.map((name) => {
          const city = CITIES.find((item) => item.name.startsWith(name));
          if (!city) return null;
          const selected = props.origin.name === city.name;
          return <button key={city.name} type="button" onClick={() => chooseCity(city)} className={`rounded-full border px-3 py-1.5 text-xs transition ${selected ? 'border-cyan-300/50 bg-cyan-300/15 text-cyan-100' : 'border-white/10 bg-white/[0.04] text-slate-300 hover:bg-white/10'}`}>{name}</button>;
        })}
      </div>
      {query.trim() && filteredCities.length > 0 && !CITIES.some((city) => city.name.toLowerCase() === query.trim().toLowerCase()) && (
        <div className="mt-2 flex flex-wrap gap-2">{filteredCities.slice(0, 4).map((city) => <button key={city.name} type="button" onClick={() => chooseCity(city)} className="text-xs text-cyan-200 underline decoration-cyan-200/30 underline-offset-4">{city.name}</button>)}</div>
      )}

      <div className="mt-7 grid gap-6 sm:grid-cols-2">
        <div>
          <div className="flex items-end justify-between"><label htmlFor="budget" className="text-sm font-medium text-slate-200">Your budget</label><span className="rounded-full border border-cyan-200/20 bg-cyan-200/10 px-2.5 py-1 text-[11px] text-cyan-100">{tierFor(props.budgetEur)}</span></div>
          <div className="mt-2 text-3xl font-semibold tabular-nums text-white">€{props.budgetEur.toLocaleString('en-IE')}</div>
          <input id="budget" type="range" min={300} max={5000} step={100} value={props.budgetEur} onChange={(event) => props.onBudgetChange(Number(event.target.value))} className="mt-3 w-full accent-cyan-300" />
          <div className="mt-2 flex gap-2">{[600, 1500, 3000].map((value) => <button key={value} type="button" onClick={() => props.onBudgetChange(value)} className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-slate-300 hover:bg-white/10">€{value.toLocaleString('en-IE')}</button>)}</div>
        </div>
        <div>
          <div className="flex items-center justify-between"><label htmlFor="duration" className="text-sm font-medium text-slate-200">Trip duration</label><span className="text-xs text-slate-400">days</span></div>
          <div className="mt-2 text-3xl font-semibold tabular-nums text-white">{props.durationDays}<span className="ml-2 text-base font-normal text-slate-400">days</span></div>
          <input id="duration" type="range" min={3} max={14} step={1} value={props.durationDays} onChange={(event) => props.onDurationChange(Number(event.target.value))} className="mt-3 w-full accent-cyan-300" />
          <div className="mt-2 flex flex-wrap gap-2">{[{ d: 3, n: 'Weekend' }, { d: 5, n: 'Getaway' }, { d: 7, n: 'Classic' }, { d: 10, n: 'Epic' }, { d: 14, n: 'Grand' }].map(({ d, n }) => <button key={d} type="button" onClick={() => props.onDurationChange(d)} className={`rounded-lg border px-2 py-1 text-[11px] transition ${props.durationDays === d ? 'border-cyan-300/40 bg-cyan-300/10 text-cyan-100' : 'border-white/10 text-slate-400 hover:bg-white/10'}`}>{n} {d}d</button>)}</div>
        </div>
      </div>

      <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.035] p-1.5">
        <div className="grid grid-cols-2 gap-1">
          {[true, false].map((roundtrip) => <button key={String(roundtrip)} type="button" onClick={() => props.onRoundtripChange(roundtrip)} className={`flex items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm transition ${props.isRoundtrip === roundtrip ? 'bg-white/10 text-white shadow-inner' : 'text-slate-400 hover:text-white'}`}>{roundtrip ? <Repeat2 className="h-4 w-4 text-cyan-200" /> : <ArrowRight className="h-4 w-4 text-cyan-200" />}{roundtrip ? 'Roundtrip' : 'One-way'}</button>)}
        </div>
        <p className="px-3 pb-2 pt-1 text-center text-xs text-slate-400">{props.isRoundtrip ? `Loop back home to ${props.origin.name.split(',')[0]}` : 'End somewhere new'}</p>
      </div>

      <button type="button" disabled={props.isSubmitting} onClick={props.onNext} className="mt-7 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-300 to-sky-400 px-5 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-950/30 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">Personalize My Vibe <ArrowRight className="h-4 w-4" /></button>
    </div>
  );
}
