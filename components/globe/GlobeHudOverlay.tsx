'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  Sun,
} from 'lucide-react';
import type { AppPhase, StartLocation, TripPlan } from '@/types/trip';
import { formatCoordinates } from './geoUtils';
import type { GlobeThemeMode } from './GlobeCanvas';
import { FullscreenButton } from '@/components/FullscreenButton';

const SPINNING_MESSAGES = [
  'Charting unexpected routes across the globe…',
  'Matching your budget, pace & vibe guardrails…',
  'Curating boutique stays, local food & hidden gems…',
  'Locking flight & scenic rail connections…',
];

interface GlobeHudOverlayProps {
  phase: AppPhase;
  origin: StartLocation | null;
  trip: TripPlan | null;
  activeStopIndex: number;
  isAutoOrbitEnabled: boolean;
  themeMode: GlobeThemeMode;
  onToggleOrbit: () => void;
  onToggleTheme: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetOverview: () => void;
}

function SpinningStatusText() {
  const [messageIdx, setMessageIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMessageIdx((prev) => (prev + 1) % SPINNING_MESSAGES.length);
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-6 min-w-[280px] sm:min-w-[360px]">
      <AnimatePresence mode="wait">
        <motion.p
          key={messageIdx}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.25 }}
          className="text-sm font-medium text-slate-100"
        >
          {SPINNING_MESSAGES[messageIdx]}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

export function GlobeHudOverlay({
  phase,
  origin,
  trip,
  activeStopIndex,
  isAutoOrbitEnabled,
  themeMode,
  onToggleOrbit,
  onToggleTheme,
  onZoomIn,
  onZoomOut,
  onResetOverview,
}: GlobeHudOverlayProps) {

  const activeStop =
    trip && activeStopIndex >= 0 && activeStopIndex < trip.stops.length
      ? trip.stops[activeStopIndex]
      : null;

  const displayedCoords = activeStop
    ? formatCoordinates(activeStop.lat, activeStop.lng)
    : trip
      ? formatCoordinates(trip.origin.lat, trip.origin.lng)
      : origin
        ? formatCoordinates(origin.lat, origin.lng)
        : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
      {/* Subtle atmospheric edge vignette */}
      <div
        className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_48%,rgba(5,8,22,0.72)_100%)]"
        aria-hidden="true"
      />

      {/* Floating AtlasSpin Brand Emblem (onboarding only so exploring leaves top bar free for Track 3) */}
      <AnimatePresence>
        {phase === 'onboarding' && (
          <motion.div
            key="brand-badge"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="pointer-events-none fixed left-5 top-5 hidden items-center gap-2.5 rounded-2xl border border-white/10 bg-slate-950/60 px-3.5 py-2 shadow-lg backdrop-blur-xl xl:flex"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/globe/atlasspin-emblem.png"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 object-contain drop-shadow-[0_0_12px_rgba(56,189,248,0.55)]"
            />
            <div className="leading-tight">
              <p className="text-xs font-bold tracking-[0.18em] text-slate-100 uppercase">
                AtlasSpin
              </p>
              <p className="text-[10px] text-sky-300/80">AI Globe Discovery</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spinning State: Celestial astrolabe reticle + cycling AI discovery status */}
      <AnimatePresence>
        {phase === 'spinning' && (
          <motion.div
            key="spinning-hud"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 flex flex-col items-center justify-center p-6"
          >
            {/* Transparent glowing celestial astrolabe compass rose */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/globe/compass-rose.png"
              alt=""
              aria-hidden="true"
              className="globe-orbit-ring pointer-events-none absolute h-[340px] w-[340px] select-none object-contain opacity-55 mix-blend-screen sm:h-[460px] sm:w-[460px]"
            />
            <div
              className="globe-orbit-ring-reverse pointer-events-none absolute h-56 w-56 rounded-full border border-indigo-400/20 border-dashed sm:h-72 sm:w-72"
              aria-hidden="true"
            />

            {/* Floating status pill */}
            <div
              role="status"
              aria-live="polite"
              className="mt-64 flex flex-col items-center gap-2 rounded-2xl border border-sky-400/30 bg-slate-950/80 px-6 py-4 text-center shadow-[0_0_50px_rgba(56,189,248,0.22)] backdrop-blur-xl sm:mt-80"
            >
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-sky-400">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/globe/atlasspin-emblem.png"
                  alt=""
                  width={18}
                  height={18}
                  className="h-4.5 w-4.5 object-contain"
                />
                <span>Spinning the Atlas</span>
                {origin && (
                  <span className="text-slate-400">
                    · From {origin.name.split(',')[0]}
                  </span>
                )}
              </div>

              <SpinningStatusText />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-left Globe Controls & Telemetry HUD (clears Track 3's bottom timeline bar in exploring mode) */}
      <AnimatePresence>
        {phase !== 'spinning' && (
          <motion.div
            key="globe-controls"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.3 }}
            className={`pointer-events-auto fixed left-4 hidden flex-col gap-2 sm:flex ${
              phase === 'exploring' ? 'bottom-24' : 'bottom-4'
            }`}
          >
            {/* Coordinate & Route Legend Chip (exploring mode) */}
            {phase === 'exploring' && trip && (
              <div className="rounded-xl border border-white/10 bg-slate-950/70 px-3 py-2 text-[11px] text-slate-300 shadow-lg backdrop-blur-xl">
                <div className="flex items-center gap-2 font-mono text-sky-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  <span>
                    {activeStop
                      ? `${activeStop.city}, ${activeStop.country}`
                      : 'Full Route Overview'}
                  </span>
                </div>
                {displayedCoords && (
                  <p className="mt-0.5 font-mono text-[10px] text-slate-400">
                    {displayedCoords}
                  </p>
                )}
                <div className="mt-1.5 flex items-center gap-3 border-t border-white/10 pt-1.5 text-[10px] text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-1.5 w-3 rounded-full bg-gradient-to-r from-sky-400 to-indigo-400" />
                    Outbound
                  </span>
                  {trip.isRoundtrip && (
                    <span className="inline-flex items-center gap-1">
                      <span className="h-1.5 w-3 rounded-full bg-amber-400" />
                      Return
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Compact Camera & Accessibility Toolbar */}
            <div
              className="flex items-center gap-1 rounded-xl border border-white/10 bg-slate-950/70 p-1 text-slate-200 shadow-lg backdrop-blur-xl"
              role="toolbar"
              aria-label="Globe camera controls"
            >
              {phase === 'exploring' && (
                <button
                  type="button"
                  onClick={onResetOverview}
                  title="Frame full route"
                  aria-label="Frame full route"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-sky-300"
                >
                  <Compass className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onZoomIn}
                title="Zoom in"
                aria-label="Zoom in"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onZoomOut}
                title="Zoom out"
                aria-label="Zoom out"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-white"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onToggleTheme}
                title={themeMode === 'night' ? 'Switch to Day Earth' : 'Switch to Night Earth'}
                aria-label={
                  themeMode === 'night' ? 'Switch to Day Earth' : 'Switch to Night Earth'
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-amber-300"
              >
                {themeMode === 'night' ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={onToggleOrbit}
                title={isAutoOrbitEnabled ? 'Pause globe rotation' : 'Play globe rotation'}
                aria-label={
                  isAutoOrbitEnabled ? 'Pause globe rotation' : 'Play globe rotation'
                }
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 transition hover:bg-white/10 hover:text-sky-300"
              >
                {isAutoOrbitEnabled ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>
              <FullscreenButton compact />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default GlobeHudOverlay;
