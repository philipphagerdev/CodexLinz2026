'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calendar, Coins, Compass, Repeat2 } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_ORIGIN } from '@/lib/mockTrips';
import type {
  OnboardingWizardProps,
  StartLocation,
  TripRequest,
  VibePreferences,
} from '@/types/trip';
import { GuardrailsStep } from './GuardrailsStep';
import { VibeQuestionStep } from './VibeQuestionStep';

const DEFAULT_VIBES: VibePreferences = {
  terrain: 25,
  energy: 55,
  dining: 40,
  discovery: 30,
  pace: 45,
  customNote: '',
};

const STEP_LABELS = ['Basics', 'Landscape', 'Energy', 'Dining', 'Style', 'Rhythm'];

export function OnboardingWizard({
  initialRequest,
  isSubmitting,
  onSubmit,
  onOriginPreviewChange,
}: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [origin, setOrigin] = useState<StartLocation>(
    initialRequest?.origin ?? DEFAULT_ORIGIN
  );
  const [budgetEur, setBudgetEur] = useState(initialRequest?.budgetEur ?? 1400);
  const [durationDays, setDurationDays] = useState(initialRequest?.durationDays ?? 6);
  const [isRoundtrip, setIsRoundtrip] = useState(initialRequest?.isRoundtrip ?? true);
  const [preferences, setPreferences] = useState<VibePreferences>({
    ...DEFAULT_VIBES,
    ...initialRequest?.preferences,
  });
  const [shuffleKey, setShuffleKey] = useState(0);

  useEffect(() => {
    onOriginPreviewChange?.(origin);
  }, [onOriginPreviewChange, origin]);

  const updateOrigin = useCallback(
    (value: StartLocation) => {
      setOrigin(value);
      onOriginPreviewChange?.(value);
    },
    [onOriginPreviewChange]
  );

  const updatePreference = (key: keyof VibePreferences, value: number | string) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  };

  const goToStep = useCallback(
    (target: number) => {
      if (target === step || target < 0 || target > 5) return;
      setDirection(target > step ? 1 : -1);
      setStep(target);
    },
    [step]
  );

  const submit = useCallback(() => {
    const request: TripRequest = {
      origin,
      budgetEur,
      durationDays,
      isRoundtrip,
      preferences,
      excludeDestinations: [],
      randomSeed:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : String(Date.now()),
    };
    onSubmit(request);
  }, [budgetEur, durationDays, isRoundtrip, onSubmit, origin, preferences]);

  const advance = useCallback(() => {
    if (isSubmitting) return;
    if (step < 5) {
      setDirection(1);
      setStep((current) => current + 1);
    } else {
      submit();
    }
  }, [isSubmitting, step, submit]);

  const goBack = useCallback(() => {
    setDirection(-1);
    setStep((current) => Math.max(0, current - 1));
  }, []);

  const randomize = () => {
    setPreferences((current) => ({
      ...current,
      terrain: Math.floor(Math.random() * 101),
      energy: Math.floor(Math.random() * 101),
      dining: Math.floor(Math.random() * 101),
      discovery: Math.floor(Math.random() * 101),
      pace: Math.floor(Math.random() * 101),
    }));
    setShuffleKey((current) => current + 1);
  };

  const demo = () => {
    const vienna = {
      name: 'Vienna, Austria',
      country: 'Austria',
      lat: 48.2082,
      lng: 16.3738,
    };
    updateOrigin(vienna);
    setBudgetEur(1800);
    setDurationDays(7);
    setIsRoundtrip(true);
    setPreferences({
      terrain: 18,
      energy: 38,
      dining: 28,
      discovery: 24,
      pace: 35,
      customNote: 'Scenic train rides and a quiet rooftop for sunset',
    });
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Enter' || event.shiftKey || isSubmitting) return;
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'TEXTAREA' || target?.tagName === 'BUTTON') return;
      event.preventDefault();
      advance();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [advance, isSubmitting]);

  const originShort = origin.name.split(',')[0] ?? origin.name;

  const isFirstSlide = step === 0;

  return (
    <div className="pointer-events-auto fixed inset-0 z-20 flex min-h-screen w-full items-center justify-center overflow-y-auto px-4 py-6 sm:px-8">
      {/* Shared full-bleed papercraft diorama background across all onboarding steps (1–6) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/onboarding-bg.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 transition-opacity duration-300 ${
          isFirstSlide
            ? 'bg-[radial-gradient(ellipse_62%_78%_at_50%_52%,rgba(255,255,255,0.72)_0%,rgba(255,255,255,0.34)_62%,rgba(255,255,255,0.04)_100%)]'
            : 'bg-[radial-gradient(ellipse_70%_80%_at_50%_50%,rgba(255,255,255,0.22)_0%,rgba(5,10,31,0.16)_100%)]'
        }`}
      />

      {isFirstSlide ? (
        /* Step 1: Full-screen integrated landing slide — diorama IS the slide canvas, no outer card box */
        <div className="relative z-10 mx-auto w-full max-w-[660px] text-[#050A1F]">
            {/* Interactive Live Boarding-Pass Header */}
            <header className="mb-5">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#0057FF]/20 bg-[#050A1F] px-3.5 py-1.5 text-xs font-extrabold tracking-wider text-white shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/globe/atlasspin-emblem.png"
                    alt=""
                    width={18}
                    height={18}
                    className="h-4.5 w-4.5 object-contain"
                  />
                  <span>ATLASSPIN</span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 text-[#0044CC] shadow-xs backdrop-blur-md">
                    <Compass className="h-3 w-3 text-[#0057FF]" />
                    {originShort}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 tabular-nums text-[#0044CC] shadow-xs backdrop-blur-md">
                    <Coins className="h-3 w-3 text-[#0057FF]" />€
                    {budgetEur.toLocaleString('en-IE')}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-2.5 py-1 tabular-nums text-[#0044CC] shadow-xs backdrop-blur-md">
                    <Calendar className="h-3 w-3 text-[#0057FF]" />
                    {durationDays}d
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E0FAF1]/95 px-2.5 py-1 text-[#007A52] shadow-xs backdrop-blur-md">
                    {isRoundtrip ? (
                      <Repeat2 className="h-3 w-3 text-[#00A870]" />
                    ) : (
                      <ArrowRight className="h-3 w-3 text-[#00A870]" />
                    )}
                    {isRoundtrip ? 'Roundtrip' : 'One-Way'}
                  </span>
                </div>
              </div>

              <nav
                aria-label="Onboarding steps"
                className="mt-4 grid grid-cols-6 gap-2"
              >
                {STEP_LABELS.map((label, index) => {
                  const active = index === step;
                  const completed = index < step;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => goToStep(index)}
                      className="group flex flex-col items-center gap-1.5 text-center focus:outline-none"
                    >
                      <span
                        className={`h-2 w-full rounded-full transition-all duration-300 ${
                          active
                            ? 'bg-[#00B87C] shadow-[0_0_14px_rgba(0,184,124,0.65)]'
                            : completed
                              ? 'bg-[#0057FF]'
                              : 'bg-white/75 shadow-inner group-hover:bg-[#0057FF]/40'
                        }`}
                      />
                      <span
                        className={`hidden text-[10px] font-extrabold uppercase tracking-wider transition sm:block ${
                          active
                            ? 'text-[#007A52]'
                            : completed
                              ? 'text-[#0057FF]'
                              : 'text-slate-600 group-hover:text-[#050A1F]'
                        }`}
                      >
                        {label}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </header>

            <motion.div
              key="step-0"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              <GuardrailsStep
                origin={origin}
                budgetEur={budgetEur}
                durationDays={durationDays}
                isRoundtrip={isRoundtrip}
                isSubmitting={isSubmitting}
                onOriginChange={updateOrigin}
                onBudgetChange={setBudgetEur}
                onDurationChange={setDurationDays}
                onRoundtripChange={setIsRoundtrip}
                onNext={() => goToStep(1)}
              />
            </motion.div>
          </div>
      ) : (
        <div className="pointer-events-auto relative z-10 mx-auto w-full max-w-[680px]">
      {/* High-contrast 3D stacked boarding-card depth layers (Royal Blue #0057FF + Electric Emerald #00B87C) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-3 -bottom-3.5 top-5 -rotate-[1.1deg] rounded-[34px] bg-gradient-to-br from-[#0057FF]/80 via-[#0057FF]/35 to-[#00B87C]/80 shadow-[0_24px_70px_rgba(0,87,255,0.45)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-1.5 -bottom-1.5 top-2.5 rotate-[0.6deg] rounded-[34px] border border-white/80 bg-white/80 shadow-xl backdrop-blur-md"
      />

      {/* Main Razor-Sharp Pure White Onboarding Card (Primary 1: #0057FF Royal Blue, Primary 2: #FFFFFF Crisp White, Complement: #00B87C Electric Emerald) */}
      <div className="relative overflow-hidden rounded-[32px] border-2 border-white bg-white/97 p-5 text-[#050A1F] shadow-[0_32px_90px_rgba(2,10,30,0.65),0_0_0_1px_rgba(0,87,255,0.2)] backdrop-blur-2xl sm:p-7">
        {/* Sharp dual-power top accent bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-[#0057FF] via-[#007BFF] to-[#00B87C]"
        />

        {/* Interactive Live Boarding-Pass Header */}
        <header className="mb-5 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-[#0057FF]/20 bg-[#050A1F] px-3.5 py-1.5 text-xs font-extrabold tracking-wider text-white shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/globe/atlasspin-emblem.png"
                alt=""
                width={18}
                height={18}
                className="h-4.5 w-4.5 object-contain"
              />
              <span>ATLASSPIN</span>
            </div>

            {/* Crisp high-contrast live summary chips */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F0FF] px-2.5 py-1 text-[#0044CC]">
                <Compass className="h-3 w-3 text-[#0057FF]" />
                {originShort}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F0FF] px-2.5 py-1 tabular-nums text-[#0044CC]">
                <Coins className="h-3 w-3 text-[#0057FF]" />€
                {budgetEur.toLocaleString('en-IE')}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F0FF] px-2.5 py-1 tabular-nums text-[#0044CC]">
                <Calendar className="h-3 w-3 text-[#0057FF]" />
                {durationDays}d
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E0FAF1] px-2.5 py-1 text-[#007A52]">
                {isRoundtrip ? (
                  <Repeat2 className="h-3 w-3 text-[#00A870]" />
                ) : (
                  <ArrowRight className="h-3 w-3 text-[#00A870]" />
                )}
                {isRoundtrip ? 'Roundtrip' : 'One-Way'}
              </span>
            </div>
          </div>

          {/* Clickable Interactive Step Pills */}
          <nav
            aria-label="Onboarding steps"
            className="mt-4 grid grid-cols-6 gap-2"
          >
            {STEP_LABELS.map((label, index) => {
              const active = index === step;
              const completed = index < step;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => goToStep(index)}
                  className="group flex flex-col items-center gap-1.5 text-center focus:outline-none"
                >
                  <span
                    className={`h-2 w-full rounded-full transition-all duration-300 ${
                      active
                        ? 'bg-[#00B87C] shadow-[0_0_14px_rgba(0,184,124,0.65)]'
                        : completed
                          ? 'bg-[#0057FF]'
                          : 'bg-slate-200 group-hover:bg-[#0057FF]/40'
                    }`}
                  />
                  <span
                    className={`hidden text-[10px] font-extrabold uppercase tracking-wider transition sm:block ${
                      active
                        ? 'text-[#009966]'
                        : completed
                          ? 'text-[#0057FF]'
                          : 'text-slate-400 group-hover:text-[#050A1F]'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </nav>
        </header>

        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={step}
            initial={{ opacity: 0, x: direction * 24, scale: 0.985 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: direction * -24, scale: 0.985 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {step === 0 ? (
              <GuardrailsStep
                origin={origin}
                budgetEur={budgetEur}
                durationDays={durationDays}
                isRoundtrip={isRoundtrip}
                isSubmitting={isSubmitting}
                onOriginChange={updateOrigin}
                onBudgetChange={setBudgetEur}
                onDurationChange={setDurationDays}
                onRoundtripChange={setIsRoundtrip}
                onNext={() => goToStep(1)}
              />
            ) : (
              <motion.div
                key={shuffleKey}
                animate={
                  shuffleKey
                    ? { rotate: [0, -1.2, 1.2, 0], scale: [1, 1.015, 1] }
                    : {}
                }
                transition={{ duration: 0.32 }}
              >
                <VibeQuestionStep
                  index={step - 1}
                  preferences={preferences}
                  isSubmitting={isSubmitting}
                  onChange={updatePreference}
                  onBack={goBack}
                  onNext={advance}
                  onRandomize={randomize}
                  onDemo={demo}
                />
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
      </div>
      )}
    </div>
  );
}

export default OnboardingWizard;
