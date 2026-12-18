import type { BudgetBreakdown } from '@/types/trip';

export const euro = (amount: number) => `€${amount.toLocaleString('en-IE', { maximumFractionDigits: 2 })}`;

export function BudgetBar({ budget }: { budget: BudgetBreakdown }) {
  const parts = [
    { name: 'Transport', value: budget.transportEur, color: 'bg-sky-400' },
    { name: 'Lodging', value: budget.lodgingEur, color: 'bg-violet-400' },
    { name: 'Food', value: budget.foodEur, color: 'bg-amber-400' },
    { name: 'Activities', value: budget.activitiesEur, color: 'bg-emerald-400' },
  ];
  const buffer = budget.maxBudgetEur - budget.totalEur;
  const scale = Math.max(1, budget.maxBudgetEur, parts.reduce((sum, p) => sum + Math.max(0, p.value), 0));
  return (
    <section className="rounded-3xl border border-white/12 bg-white/[0.04] p-4" aria-label="Budget breakdown">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-slate-400">Trip budget</p>
          <p className="mt-1 text-lg font-semibold text-white">{euro(budget.totalEur)} <span className="text-sm font-normal text-slate-400">/ {euro(budget.maxBudgetEur)}</span></p></div>
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${buffer < 0 ? 'bg-amber-400/15 text-amber-300' : 'bg-emerald-400/15 text-emerald-300'}`}>
          {buffer < 0 ? `Over budget · ${euro(-buffer)}` : `Within budget · ${euro(buffer)} left`}
        </span>
      </div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
        {parts.map(p => <div key={p.name} className={p.color} style={{ width: `${Math.max(0, p.value) / scale * 100}%` }} />)}
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
        {parts.map(p => <div key={p.name} className="flex items-center gap-2 text-slate-300"><span className={`h-2 w-2 rounded-full ${p.color}`} />{p.name}<span className="ml-auto font-medium text-white">{euro(p.value)}</span></div>)}
      </div>
    </section>
  );
}
