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
  leftEmoji: string;
  rightEmoji: string;
  imageLeft: string;
  imageRight: string;
};

const QUESTIONS: Question[] = [
  {
    key: 'terrain',
    title: 'Which horizon excites you more?',
    left: 'Beaches & Coast',
    right: 'Mountains & Peaks',
    leftEmoji: '🌊',
    rightEmoji: '🏔️',
    imageLeft: '/images/vibes/beach.jpg',
    imageRight: '/images/vibes/mountains.jpg',
  },
  {
    key: 'energy',
    title: 'What energy should your trip have?',
    left: 'Pure Relaxation',
    right: 'Adrenaline & Action',
    leftEmoji: '☀️',
    rightEmoji: '⚡',
    imageLeft: '/images/vibes/relax.jpg',
    imageRight: '/images/vibes/adventure.jpg',
  },
  {
    key: 'dining',
    title: 'How do you love to eat?',
    left: 'Street Food & Local',
    right: 'Fine Dining & Wine',
    leftEmoji: '🌮',
    rightEmoji: '🍷',
    imageLeft: '/images/vibes/streetfood.jpg',
    imageRight: '/images/vibes/finedining.jpg',
  },
  {
    key: 'discovery',
    title: 'Secret alleys or world icons?',
    left: 'Hidden Gems',
    right: 'Iconic Landmarks',
    leftEmoji: '🗝️',
    rightEmoji: '🏛️',
    imageLeft: '/images/vibes/hiddengems.jpg',
    imageRight: '/images/vibes/landmarks.jpg',
  },
  {
    key: 'pace',
    title: 'How fast should the days move?',
    left: 'Slow & Unhurried',
    right: 'Packed & Dynamic',
    leftEmoji: '☕',
    rightEmoji: '🚀',
    imageLeft: '/images/vibes/slowpace.jpg',
    imageRight: '/images/vibes/fastpace.jpg',
  },
];

const WISH_CHIPS = [
  '🌅 Epic sunsets',
  '🚆 Scenic trains',
  '🏄 Water sports',
  '🍷 Local wine',
  '📸 Photo spots',
  '🤫 Avoid crowds',
];

function describeMix(value: number, left: string, right: string): string {
  if (value <= 20) return `All-in ${left}`;
  if (value <= 42) return `Mostly ${left}`;
  if (value <= 58) return '50 / 50 Balanced Mix';
  if (value <= 80) return `Mostly ${right}`;
  return `All-in ${right}`;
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
  emoji,
  src,
  accent,
  selected,
  onClick,
}: {
  label: string;
  emoji: string;
  src: string;
  accent: 'azure' | 'coral';
  selected: boolean;
  onClick: () => void;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const ringClasses =
    accent === 'azure'
      ? 'border-[#0EA5E9] ring-4 ring-[#0EA5E9]/30 shadow-[0_18px_36px_rgba(14,165,233,0.32)]'
      : 'border-[#FF6B35] ring-4 ring-[#FF6B35]/30 shadow-[0_18px_36px_rgba(255,107,53,0.32)]';

  const badgeBg = accent === 'azure' ? 'bg-[#0EA5E9]' : 'bg-[#FF6B35]';

  return (
    <motion.button
      type="button"
      whileHover={{ y: -4, scale: selected ? 1.025 : 1.015 }}
      whileTap={{ scale: 0.97 }}
      animate={{ scale: selected ? 1.02 : 0.985, opacity: selected ? 1 : 0.9 }}
      transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      onClick={onClick}
      aria-pressed={selected}
      className={`group relative flex flex-col overflow-hidden rounded-3xl border-2 bg-white p-1.5 text-left transition-shadow ${
        selected
          ? ringClasses
          : 'border-sky-200/80 shadow-[0_8px_22px_rgba(15,23,42,0.1)] hover:border-sky-300'
      }`}
    >
      <div className="relative h-36 w-full overflow-hidden rounded-[20px] bg-gradient-to-br from-[#0EA5E9] to-[#0369A1] sm:h-44">
        {!imageFailed && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt=""
            onError={() => setImageFailed(true)}
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-108"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/75 via-transparent to-transparent" />

        {selected && (
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full ${badgeBg} px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white shadow-md`}
          >
            <Check className="h-3 w-3 stroke-[3]" />
            Locked
          </motion.span>
        )}

        <span className="absolute bottom-2.5 left-3 right-3 flex items-center gap-1.5 text-sm font-extrabold text-white drop-shadow sm:text-base">
          <span aria-hidden="true">{emoji}</span>
          <span>{label}</span>
        </span>
      </div>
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
  const leftPct = 100 - value;
  const rightPct = value;

  const toggleWishChip = (chip: string) => {
    const clean = chip.replace(/^[^\p{L}\p{N}]+/u, '').trim();
    const current = (preferences.customNote ?? '').trim();
    if (current.toLowerCase().includes(clean.toLowerCase())) {
      const updated = current
        .split(',')
        .map((part) => part.trim())
        .filter((part) => part && part.toLowerCase() !== clean.toLowerCase())
        .join(', ');
      onChange('customNote', updated);
    } else {
      onChange('customNote', current ? `${current}, ${clean}` : clean);
    }
  };

  return (
    <div>
      {/* Question Header */}
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center rounded-full bg-sky-100 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0284C7]">
            0{index + 2} · Vibe Card {index + 1} of 5
          </span>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0B132B] sm:text-3xl">
            {question.title}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Tap a postcard or drag the tug-of-war bar to dial in your exact mix.
          </p>
        </div>

        <button
          type="button"
          onClick={onDemo}
          className="shrink-0 rounded-full border border-sky-200 bg-white px-3 py-1.5 text-[11px] font-bold text-[#0369A1] shadow-xs transition hover:border-[#0EA5E9] hover:bg-sky-50 active:scale-95"
        >
          ⚡ Quick Fill
        </button>
      </div>

      {/* Polaroid-Depth Visual Battle Cards */}
      <div className="grid grid-cols-2 gap-3.5 sm:gap-4">
        <OptionCard
          label={question.left}
          emoji={question.leftEmoji}
          src={question.imageLeft}
          accent="azure"
          selected={value < 45}
          onClick={() => onChange(question.key, 15)}
        />
        <OptionCard
          label={question.right}
          emoji={question.rightEmoji}
          src={question.imageRight}
          accent="coral"
          selected={value > 55}
          onClick={() => onChange(question.key, 85)}
        />
      </div>

      {/* Interactive Dual-Color Azure vs Coral Tug-of-War Meter */}
      <div className="mt-4 rounded-3xl border border-sky-200/90 bg-white px-4 py-3.5 shadow-[0_10px_28px_rgba(14,165,233,0.1)]">
        <div className="flex items-center justify-between gap-2 text-xs font-bold">
          <span className="tabular-nums text-[#0284C7]">
            {leftPct}% {question.left.split('&')[0].trim()}
          </span>
          <span className="rounded-full bg-[#0B132B] px-3 py-1 text-center text-[11px] font-bold text-white shadow-sm">
            {describeMix(value, question.left, question.right)}
          </span>
          <span className="text-right tabular-nums text-[#E65522]">
            {rightPct}% {question.right.split('&')[0].trim()}
          </span>
        </div>

        <div className="relative mt-3 flex items-center">
          <div className="pointer-events-none relative h-3 w-full overflow-hidden rounded-full bg-sky-100 shadow-inner">
            {/* Center balance marker */}
            <span
              aria-hidden="true"
              className="absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2 bg-slate-300"
            />
            {/* Center-outward tug-of-war fill anchored directly to the slider thumb */}
            {value < 50 ? (
              <div
                className="absolute top-0 h-full rounded-l-full bg-gradient-to-l from-[#38BDF8] to-[#0284C7] transition-all duration-100"
                style={{ left: `${value}%`, width: `${50 - value}%` }}
              />
            ) : (
              <div
                className="absolute top-0 h-full rounded-r-full bg-gradient-to-r from-[#FF8547] to-[#FF6B35] transition-all duration-100"
                style={{ left: '50%', width: `${value - 50}%` }}
              />
            )}
          </div>
          <input
            aria-label={`${question.left} to ${question.right}`}
            type="range"
            min={0}
            max={100}
            step={1}
            value={value}
            onChange={(event) => onChange(question.key, Number(event.target.value))}
            className="atlas-range absolute inset-0 w-full"
          />
        </div>
      </div>

      {/* Step 5 Bonus: Clickable Interactive Wild Card Wish Chips + Note */}
      {index === 4 && (
        <div className="mt-4 rounded-3xl border border-sky-200/90 bg-white p-4 shadow-[0_10px_28px_rgba(14,165,233,0.1)]">
          <label
            htmlFor="custom-note"
            className="text-xs font-bold uppercase tracking-wider text-[#0369A1]"
          >
            Wild Card Wish <span className="font-medium text-slate-400">· tap tags or type</span>
          </label>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {WISH_CHIPS.map((chip) => {
              const clean = chip.replace(/^[^\p{L}\p{N}]+/u, '').trim().toLowerCase();
              const active = (preferences.customNote ?? '').toLowerCase().includes(clean);
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => toggleWishChip(chip)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-bold transition active:scale-95 ${
                    active
                      ? 'border-[#FF6B35] bg-[#FF6B35] text-white shadow-sm'
                      : 'border-sky-200 bg-sky-50/70 text-[#0B132B] hover:border-[#0EA5E9] hover:bg-sky-100'
                  }`}
                >
                  {chip}
                </button>
              );
            })}
          </div>
          <textarea
            id="custom-note"
            rows={2}
            maxLength={240}
            value={preferences.customNote ?? ''}
            onChange={(event) => onChange('customNote', event.target.value)}
            placeholder="Anything else? e.g., sunset rooftops, cliff jumping, specialty coffee..."
            className="mt-2.5 w-full resize-none rounded-2xl border-2 border-sky-100 bg-[#F4FAFF] px-3.5 py-2.5 text-sm font-medium text-[#0B132B] outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-[#0EA5E9] focus:bg-white"
          />
        </div>
      )}

      {/* Tactile Footer Action Pills */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-sky-200 bg-white px-4 py-2.5 text-sm font-bold text-[#0369A1] transition hover:border-[#0EA5E9] hover:bg-sky-50 active:scale-95"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        {index === 4 && (
          <button
            type="button"
            onClick={onRandomize}
            className="mr-auto inline-flex items-center gap-1.5 rounded-full border-2 border-[#FFD2BF] bg-[#FFF1EB] px-4 py-2.5 text-xs font-extrabold text-[#E65522] transition hover:bg-[#FFE4D6] active:scale-95"
          >
            <Dices className="h-4 w-4" />
            Surprise Vibes
          </button>
        )}

        <motion.button
          type="button"
          whileHover={{ y: -1 }}
          whileTap={{ y: 2 }}
          disabled={isSubmitting}
          onClick={onNext}
          className={`ml-auto inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-sm font-extrabold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
            index === 4
              ? 'bg-gradient-to-r from-[#FF6B35] to-[#FF8547] shadow-[0_5px_0_#C84616,0_12px_28px_rgba(255,107,53,0.42)] hover:brightness-105 active:shadow-[0_2px_0_#C84616]'
              : 'bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] shadow-[0_5px_0_#0369A1,0_12px_24px_rgba(14,165,233,0.32)] hover:brightness-105 active:shadow-[0_2px_0_#0369A1]'
          }`}
        >
          {index === 4 ? (
            <>
              <Sparkles className="h-4 w-4" />
              {isSubmitting ? 'Launching…' : 'Spin the Globe'}
            </>
          ) : (
            <>
              Next Card
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}
