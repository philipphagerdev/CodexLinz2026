'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_ORIGIN } from '@/lib/mockTrips';
import type { OnboardingWizardProps, StartLocation, TripRequest, VibePreferences } from '@/types/trip';
import { GuardrailsStep } from './GuardrailsStep';
import { VibeQuestionStep } from './VibeQuestionStep';

const DEFAULT_VIBES: VibePreferences = { terrain: 25, energy: 55, dining: 40, discovery: 30, pace: 45, customNote: '' };

export function OnboardingWizard({ initialRequest, isSubmitting, onSubmit, onOriginPreviewChange }: OnboardingWizardProps) {
  const [step, setStep] = useState(0);
  const [origin, setOrigin] = useState<StartLocation>(initialRequest?.origin ?? DEFAULT_ORIGIN);
  const [budgetEur, setBudgetEur] = useState(initialRequest?.budgetEur ?? 1400);
  const [durationDays, setDurationDays] = useState(initialRequest?.durationDays ?? 6);
  const [isRoundtrip, setIsRoundtrip] = useState(initialRequest?.isRoundtrip ?? true);
  const [preferences, setPreferences] = useState<VibePreferences>({ ...DEFAULT_VIBES, ...initialRequest?.preferences });
  const [shuffleKey, setShuffleKey] = useState(0);

  useEffect(() => { onOriginPreviewChange?.(origin); }, [onOriginPreviewChange, origin]);

  const updateOrigin = useCallback((value: StartLocation) => {
    setOrigin(value);
    onOriginPreviewChange?.(value);
  }, [onOriginPreviewChange]);

  const updatePreference = (key: keyof VibePreferences, value: number | string) => {
    setPreferences((current) => ({ ...current, [key]: value }));
  };

  const submit = () => {
    const request: TripRequest = {
      origin,
      budgetEur,
      durationDays,
      isRoundtrip,
      preferences,
      excludeDestinations: [],
      randomSeed: typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : String(Date.now()),
    };
    onSubmit(request);
  };

  const advance = () => {
    if (isSubmitting) return;
    if (step < 5) setStep((current) => current + 1);
    else submit();
  };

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
    const vienna = { name: 'Vienna, Austria', country: 'Austria', lat: 48.2082, lng: 16.3738 };
    updateOrigin(vienna);
    setBudgetEur(1800);
    setDurationDays(7);
    setIsRoundtrip(true);
    setPreferences({ terrain: 18, energy: 38, dining: 28, discovery: 24, pace: 35, customNote: 'Scenic train rides and a quiet rooftop for sunset' });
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
  }, [advance, isSubmitting, step]);

  const progress = step === 0 ? 1 : step + 1;

  return (
    <div className="pointer-events-auto mx-auto w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-950/75 p-5 text-slate-100 shadow-2xl shadow-black/60 backdrop-blur-xl sm:p-8">
      <header className="mb-7">
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-200/[0.07] px-3 py-1.5 text-xs font-semibold tracking-wide text-cyan-100"><Sparkles className="h-3.5 w-3.5" /> AtlasSpin</div>
          <span className="text-xs tabular-nums text-slate-400">Step {progress} of 6</span>
        </div>
        <div className="mt-4 flex gap-1.5" aria-label={`Step ${progress} of 6`}>
          {Array.from({ length: 6 }, (_, index) => <span key={index} className={`h-1 flex-1 overflow-hidden rounded-full bg-white/10 ${index < progress ? 'bg-gradient-to-r from-cyan-300 to-sky-400' : ''}`} />)}
        </div>
      </header>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} initial={{ opacity: 0, x: 18, scale: 0.99 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: -18, scale: 0.99 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
          {step === 0 ? <GuardrailsStep origin={origin} budgetEur={budgetEur} durationDays={durationDays} isRoundtrip={isRoundtrip} isSubmitting={isSubmitting} onOriginChange={updateOrigin} onBudgetChange={setBudgetEur} onDurationChange={setDurationDays} onRoundtripChange={setIsRoundtrip} onNext={() => setStep(1)} /> : (
            <div className="relative">
              <button type="button" onClick={() => setStep((current) => Math.max(0, current - 1))} className="mb-3 inline-flex items-center gap-1 text-xs text-slate-400 transition hover:text-white"><ArrowLeft className="h-3.5 w-3.5" /> Back to {step === 1 ? 'guardrails' : 'previous vibe'}</button>
              <motion.div key={shuffleKey} animate={shuffleKey ? { rotate: [0, -1.5, 1.5, 0], scale: [1, 1.01, 1] } : {}} transition={{ duration: 0.35 }}>
                <VibeQuestionStep index={step - 1} preferences={preferences} isSubmitting={isSubmitting} onChange={updatePreference} onBack={() => setStep((current) => Math.max(0, current - 1))} onNext={advance} onRandomize={randomize} onDemo={demo} />
              </motion.div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default OnboardingWizard;
