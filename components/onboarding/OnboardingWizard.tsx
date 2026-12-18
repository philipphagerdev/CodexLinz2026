'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Coins, Compass, Repeat2, ArrowRight } from 'lucide-react';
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

  return (
    <div className="pointer-events-auto relative mx-auto w-full max-w-[680px]">
      {/* Physical 3D stacked boarding-card depth layers behind the main card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-3 -bottom-3 top-5 -rotate-1 rounded-[34px] border border-sky-300/40 bg-gradient-to-br from-[#0EA5E9]/35 via-white/25 to-[#FF6B35]/30 blur-[1px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-1.5 -bottom-1.5 top-2.5 rotate-[0.6deg] rounded-[34px] border border-white/60 bg-white/45 shadow-xl backdrop-blur-md"
      />

      {/* Main Sunlit Pearl-Glass Onboarding Card (Primary 1: Azure #0EA5E9, Primary 2: Crisp Pearl White, Complement: Sunset Coral #FF6B35) */}
      <div className="relative overflow-hidden rounded-[32px] border-2 border-white bg-[#F8FCFF]/94 p-5 text-[#0B132B] shadow-[0_32px_90px_rgba(2,12,27,0.6),0_0_0_1px_rgba(14,165,233,0.18)] backdrop-blur-2xl sm:p-7">
        {/* Bright sunlit top specular accent ribbon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-[#0EA5E9] via-[#38BDF8] to-[#FF6B35]"
        />

        {/* Interactive Live Boarding-Pass Header */}
        <header className="mb-5">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#0369A1] shadow-sm">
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

            {/* Live updating boarding-pass chips */}
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-1 text-[#0369A1]">
                <Compass className="h-3 w-3" />
                {originShort}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-1 tabular-nums text-[#0369A1]">
                <Coins className="h-3 w-3" />€{budgetEur.toLocaleString('en-IE')}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2.5 py-1 tabular-nums text-[#0369A1]">
                <Calendar className="h-3 w-3" />
                {durationDays}d
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1EB] px-2.5 py-1 text-[#D94E1F]">
                {isRoundtrip ? (
                  <Repeat2 className="h-3 w-3" />
                ) : (
                  <ArrowRight className="h-3 w-3" />
                )}
                {isRoundtrip ? 'Roundtrip' : 'One-Way'}
              </span>
            </div>
          </div>

          {/* Clickable Interactive Step Pills */}
          <nav
            aria-label="Onboarding steps"
            className="mt-4 grid grid-cols-6 gap-1.5"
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
                        ? 'bg-[#FF6B35] shadow-[0_0_12px_rgba(255,107,53,0.55)]'
                        : completed
                          ? 'bg-[#0EA5E9]'
                          : 'bg-sky-200/80 group-hover:bg-sky-300'
                    }`}
                  />
                  <span
                    className={`hidden text-[10px] font-bold uppercase tracking-wider transition sm:block ${
                      active
                        ? 'text-[#FF6B35]'
                        : completed
                          ? 'text-[#0284C7]'
                          : 'text-slate-400 group-hover:text-slate-600'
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
  );
}

export default OnboardingWizard;
