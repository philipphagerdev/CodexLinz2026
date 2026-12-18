'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Dices, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { VibePreferences } from '@/types/trip';

type VibeKey = 'terrain' | 'energy' | 'dining' | 'discovery' | 'pace';
type Question = {
  key: VibeKey;
  title: string;
  left: string;
  right: string;
  imageLeft: string;
  imageRight: string;
  gradients: [string, string];
};

const QUESTIONS: Question[] = [
  {
    key: 'terrain',
    title: 'What kind of landscape calls to you?',
    left: 'Beaches & Coast',
    right: 'Mountains & Peaks',
    imageLeft: '/images/vibes/beach.jpg',
    imageRight: '/images/vibes/mountains.jpg',
    gradients: ['from-cyan-900 via-teal-700 to-amber-500', 'from-indigo-950 via-slate-700 to-orange-400'],
  },
  {
    key: 'energy',
    title: 'How do you want to feel?',
    left: 'Pure Relaxation',
    right: 'Adrenaline & Adventure',
    imageLeft: '/images/vibes/relax.jpg',
    imageRight: '/images/vibes/adventure.jpg',
    gradients: ['from-blue-950 via-sky-800 to-amber-300', 'from-slate-950 via-emerald-900 to-orange-400'],
  },
  {
    key: 'dining',
    title: 'What’s on the table?',
    left: 'Street Food & Local',
    right: 'Fine Dining & Wine',
    imageLeft: '/images/vibes/streetfood.jpg',
    imageRight: '/images/vibes/finedining.jpg',
    gradients: ['from-rose-950 via-orange-800 to-amber-400', 'from-slate-950 via-rose-950 to-yellow-500'],
  },
  {
    key: 'discovery',
    title: 'Find the secret or see the icons?',
    left: 'Secret Hidden Gems',
    right: 'Iconic Landmarks',
    imageLeft: '/images/vibes/hiddengems.jpg',
    imageRight: '/images/vibes/landmarks.jpg',
    gradients: ['from-emerald-950 via-teal-800 to-pink-400', 'from-slate-950 via-blue-900 to-amber-400'],
  },
  {
    key: 'pace',
    title: 'Set the rhythm of your trip',
    left: 'Slow & Immersive',
    right: 'Packed & Dynamic',
    imageLeft: '/images/vibes/slowpace.jpg',
    imageRight: '/images/vibes/fastpace.jpg',
    gradients: ['from-sky-950 via-stone-700 to-amber-300', 'from-indigo-950 via-fuchsia-900 to-orange-400'],
  },
];

function describeMix(value: number, left: string, right: string): string {
  if (value <= 20) return `Pure ${left}`;
  if (value <= 42) return `Leaning ${left}`;
  if (value <= 58) return 'Balanced 50 / 50';
  if (value <= 80) return `Leaning ${right}`;
  return `Pure ${right}`;
}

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

function OptionCard({
  label,
  src,
  gradient,
  selected,
  onClick,
}: {
  label: string;
  src: string;
  gradient: string;
  selected: boolean;
  onClick: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <motion.button
      type="button"
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      aria-pressed={selected}
      className={`group relative min-h-40 overflow-hidden rounded-3xl border text-left transition sm:min-h-48 ${
        selected
          ? 'border-sky-300 ring-2 ring-sky-400/70 shadow-[0_0_32px_rgba(56,189,248,0.3)]'
          : 'border-white/15 hover:border-white/35'
      }`}
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient}`} />
      {!imageFailed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          onError={() => setImageFailed(true)}
          className="absolute inset-0 h-full w-full object-cover opacity-90 transition duration-500 group-hover:scale-105"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />
      <span className="absolute bottom-3.5 left-4 right-4 text-sm font-semibold text-white drop-shadow sm:text-base">
        {label}
      </span>
      {selected && (
        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-sky-200/50 bg-slate-950/75 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-sky-200 backdrop-blur-md">
          <Check className="h-3 w-3 text-sky-300" />
          Picked
        </span>
      )}
    </motion.button>
  );
}

export function VibeQuestionStep({
  index,
  preferences,
  isSubmitting,
  onChange,
  onBack,
  onNext,
  onRandomize,
  onDemo,
}: Props) {
  const question = QUESTIONS[index];
  const value = preferences[question.key];

  return (
    <div>
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-300">
            0{index + 2} · Vibe Card {index + 1} of 5
          </p>
          <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            {question.title}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Pick a card or slide to dial in your exact balance.
          </p>
        </div>
        <button
          type="button"
          onClick={onDemo}
          className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-medium text-slate-400 transition hover:border-white/25 hover:bg-white/10 hover:text-slate-200"
        >
          Quick fill
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
        <OptionCard
          label={question.left}
          src={question.imageLeft}
          gradient={question.gradients[0]}
          selected={value < 45}
          onClick={() => onChange(question.key, 15)}
        />
        <OptionCard
          label={question.right}
          src={question.imageRight}
          gradient={question.gradients[1]}
          selected={value > 55}
          onClick={() => onChange(question.key, 85)}
        />
      </div>

      <div className="mt-5 rounded-3xl border border-white/10 bg-white/[0.03] px-4 py-3.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-slate-400">{question.left}</span>
          <span className="rounded-full border border-sky-300/30 bg-sky-400/15 px-3 py-1 text-center text-[11px] font-semibold text-sky-100">
            {describeMix(value, question.left, question.right)}
          </span>
          <span className="text-right text-slate-400">{question.right}</span>
        </div>
        <input
          aria-label={`${question.left} to ${question.right}`}
          type="range"
          min={0}
          max={100}
          step={1}
          value={value}
          onChange={(event) => onChange(question.key, Number(event.target.value))}
          className="atlas-range mt-3 w-full"
        />
      </div>

      {index === 4 && (
        <div className="mt-5">
          <label
            htmlFor="custom-note"
            className="text-sm font-medium text-slate-200"
          >
            Wild Card Wish <span className="font-normal text-slate-400">· optional</span>
          </label>
          <textarea
            id="custom-note"
            rows={2}
            maxLength={240}
            value={preferences.customNote ?? ''}
            onChange={(event) => onChange('customNote', event.target.value)}
            placeholder="e.g., great sunset rooftops, scenic trains, surfing, no big crowds..."
            className="mt-2 w-full resize-none rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-sky-300/60 focus:ring-2 focus:ring-sky-300/20"
          />
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {index === 4 && (
          <button
            type="button"
            onClick={onRandomize}
            className="mr-auto inline-flex items-center gap-1.5 rounded-full border border-indigo-300/30 bg-indigo-400/10 px-4 py-2.5 text-xs font-semibold text-indigo-200 transition hover:bg-indigo-400/20"
          >
            <Dices className="h-3.5 w-3.5" />
            Surprise Me
          </button>
        )}

        <button
          type="button"
          disabled={isSubmitting}
          onClick={onNext}
          className={`ml-auto inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold transition active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50 ${
            index === 4
              ? 'bg-gradient-to-r from-cyan-300 via-sky-400 to-indigo-400 text-slate-950 shadow-[0_8px_30px_rgba(56,189,248,0.4)] hover:brightness-110'
              : 'border border-sky-300/40 bg-sky-400/15 text-sky-100 hover:bg-sky-400/25'
          }`}
        >
          {index === 4 ? (
            <>
              <Sparkles className="h-4 w-4" />
              {isSubmitting ? 'Launching…' : 'Spin the Globe'}
            </>
          ) : (
            <>
              Next
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
