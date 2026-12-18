'use client';

import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { VibePreferences } from '@/types/trip';

type VibeKey = 'terrain' | 'energy' | 'dining' | 'discovery' | 'pace';
type Question = { key: VibeKey; title: string; left: string; right: string; imageLeft: string; imageRight: string; gradients: [string, string] };

const QUESTIONS: Question[] = [
  { key: 'terrain', title: 'What kind of landscape calls to you?', left: 'Beaches & Coast', right: 'Mountains & Peaks', imageLeft: '/images/vibes/beach.jpg', imageRight: '/images/vibes/mountains.jpg', gradients: ['from-cyan-900 via-teal-700 to-amber-500', 'from-indigo-950 via-slate-700 to-orange-400'] },
  { key: 'energy', title: 'How do you want to feel?', left: 'Pure Relaxation', right: 'Adrenaline & Adventure', imageLeft: '/images/vibes/relax.jpg', imageRight: '/images/vibes/adventure.jpg', gradients: ['from-blue-950 via-sky-800 to-amber-300', 'from-slate-950 via-emerald-900 to-orange-400'] },
  { key: 'dining', title: 'What’s on the table?', left: 'Street Food & Local', right: 'Fine Dining & Wine', imageLeft: '/images/vibes/streetfood.jpg', imageRight: '/images/vibes/finedining.jpg', gradients: ['from-rose-950 via-orange-800 to-amber-400', 'from-slate-950 via-rose-950 to-yellow-500'] },
  { key: 'discovery', title: 'Find the secret or see the icons?', left: 'Secret Hidden Gems', right: 'Iconic Landmarks', imageLeft: '/images/vibes/hiddengems.jpg', imageRight: '/images/vibes/landmarks.jpg', gradients: ['from-emerald-950 via-teal-800 to-pink-400', 'from-slate-950 via-blue-900 to-amber-400'] },
  { key: 'pace', title: 'Set the rhythm of your trip', left: 'Slow & Immersive', right: 'Packed & Dynamic', imageLeft: '/images/vibes/slowpace.jpg', imageRight: '/images/vibes/fastpace.jpg', gradients: ['from-sky-950 via-stone-700 to-amber-300', 'from-indigo-950 via-fuchsia-900 to-orange-400'] },
];

type Props = {
  index: number;
  preferences: VibePreferences;
  isSubmitting: boolean;
  onChange: (key: keyof VibePreferences, value: number | string) => void;
  onBack: () => void;
  onNext: () => void;
  onRandomize: () => void;
  onDemo: () => void;
};

function OptionCard({ label, src, gradient, selected, onClick }: { label: string; src: string; gradient: string; selected: boolean; onClick: () => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  return (
    <motion.button type="button" whileHover={{ y: -3 }} whileTap={{ scale: 0.97 }} onClick={onClick} aria-pressed={selected}
      className={`group relative min-h-36 overflow-hidden rounded-2xl border text-left transition sm:min-h-44 ${selected ? 'border-cyan-200 ring-2 ring-cyan-300/70 shadow-[0_0_26px_rgba(34,211,238,0.18)]' : 'border-white/10 hover:border-white/30'}`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient}`} />
      {!imageFailed && <img src={src} alt="" onError={() => setImageFailed(true)} className="absolute inset-0 h-full w-full object-cover opacity-70 transition duration-500 group-hover:scale-105" />}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/15 to-transparent" />
      <span className="absolute bottom-3 left-3 right-3 text-sm font-semibold text-white drop-shadow sm:text-base">{label}</span>
      {selected && <span className="absolute right-3 top-3 rounded-full border border-cyan-100/40 bg-slate-950/50 px-2 py-1 text-[10px] font-medium uppercase tracking-wide text-cyan-100">Your pick</span>}
    </motion.button>
  );
}

export function VibeQuestionStep({ index, preferences, isSubmitting, onChange, onBack, onNext, onRandomize, onDemo }: Props) {
  const question = QUESTIONS[index];
  const value = preferences[question.key];
  return (
    <div>
      <div className="mb-6 flex items-start justify-between gap-4">
        <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">0{index + 2} · Vibe card {index + 1} of 5</p><h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{question.title}</h2><p className="mt-2 text-sm text-slate-400">Choose a side, then fine-tune your mix.</p></div>
        <button type="button" onClick={onDemo} className="shrink-0 pt-1 text-xs text-slate-500 underline decoration-slate-600 underline-offset-4 hover:text-slate-300">Quick demo fill</button>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <OptionCard label={question.left} src={question.imageLeft} gradient={question.gradients[0]} selected={value < 50} onClick={() => onChange(question.key, 15)} />
        <OptionCard label={question.right} src={question.imageRight} gradient={question.gradients[1]} selected={value > 50} onClick={() => onChange(question.key, 85)} />
      </div>
      <div className="mt-5 flex items-center justify-between text-xs text-slate-400"><span>{question.left}</span><span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-slate-200">{value === 50 ? 'Balanced' : `${value}% right`}</span><span>{question.right}</span></div>
      <input aria-label={`${question.left} to ${question.right}`} type="range" min={0} max={100} step={1} value={value} onChange={(event) => onChange(question.key, Number(event.target.value))} className="mt-2 w-full accent-cyan-300" />
      {index === 4 && <div className="mt-5"><label htmlFor="custom-note" className="text-sm font-medium text-slate-200">Wild Card Wish <span className="font-normal text-slate-500">· optional</span></label><textarea id="custom-note" rows={2} maxLength={240} value={preferences.customNote ?? ''} onChange={(event) => onChange('customNote', event.target.value)} placeholder="e.g., great sunset rooftops, scenic trains, surfing, no big crowds..." className="mt-2 w-full resize-none rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-300/50" /></div>}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onBack} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-white/10">← Back</button>
        {index === 4 && <button type="button" onClick={onRandomize} className="mr-auto inline-flex items-center gap-1.5 px-2 py-2 text-xs text-cyan-200 transition hover:text-white"><Sparkles className="h-3.5 w-3.5" /> Surprise Me</button>}
        <button type="button" disabled={isSubmitting} onClick={onNext} className={`ml-auto rounded-xl px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${index === 4 ? 'bg-gradient-to-r from-cyan-300 to-sky-400 text-slate-950 shadow-lg shadow-cyan-950/30 hover:brightness-110' : 'border border-cyan-200/30 bg-cyan-200/10 text-cyan-100 hover:bg-cyan-200/20'}`}>{index === 4 ? (isSubmitting ? 'Launching…' : 'Spin the Globe ✨') : 'Next →'}</button>
      </div>
    </div>
  );
}
