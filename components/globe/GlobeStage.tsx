'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';
import type { GlobeStageProps } from '@/types/trip';
import type { GlobeCanvasHandle, GlobeThemeMode } from './GlobeCanvas';
import { GlobeHudOverlay } from './GlobeHudOverlay';

const DynamicGlobeCanvas = dynamic(() => import('./GlobeCanvas'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <div className="relative flex items-center justify-center">
        <div className="h-64 w-64 rounded-full border border-sky-400/25 bg-[radial-gradient(circle_at_35%_30%,rgba(56,189,248,0.22),rgba(15,23,42,0.92)_68%)] shadow-[0_0_110px_rgba(56,189,248,0.2)] sm:h-80 sm:w-80" />
        <span className="absolute text-[11px] font-medium uppercase tracking-[0.26em] text-sky-300/75">
          Initializing Atlas…
        </span>
      </div>
    </div>
  ),
});

export function GlobeStage({
  phase,
  origin,
  trip,
  activeStopIndex,
  isPlayingRoute,
  onSelectStop,
  onRoutePlaybackEnd,
}: GlobeStageProps) {
  const canvasRef = useRef<GlobeCanvasHandle | null>(null);
  const [themeMode, setThemeMode] = useState<GlobeThemeMode>('night');
  const [isAutoOrbitEnabled, setIsAutoOrbitEnabled] = useState<boolean>(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setPrefersReducedMotion(media.matches);
      if (media.matches) setIsAutoOrbitEnabled(false);
    };
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-[#050816]">
      {/* Deep Space Cosmic Starfield Backdrop */}
      <div
        className="globe-starfield pointer-events-none absolute inset-0"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(56,189,248,0.14),rgba(30,27,75,0.14)_40%,rgba(5,8,22,0.92)_78%)]"
        aria-hidden="true"
      />

      {/* Interactive 3D WebGL Globe */}
      <div className="relative z-0 h-full w-full">
        <DynamicGlobeCanvas
          controlsRef={canvasRef}
          phase={phase}
          origin={origin}
          trip={trip}
          activeStopIndex={activeStopIndex}
          isPlayingRoute={isPlayingRoute}
          isAutoOrbitEnabled={isAutoOrbitEnabled}
          themeMode={themeMode}
          prefersReducedMotion={prefersReducedMotion}
          onSelectStop={onSelectStop}
          onRoutePlaybackEnd={onRoutePlaybackEnd}
        />
      </div>

      {/* Atmospheric HUD & Camera Controls */}
      <GlobeHudOverlay
        phase={phase}
        origin={origin}
        trip={trip}
        activeStopIndex={activeStopIndex}
        isAutoOrbitEnabled={isAutoOrbitEnabled}
        themeMode={themeMode}
        onToggleOrbit={() => setIsAutoOrbitEnabled((prev) => !prev)}
        onToggleTheme={() =>
          setThemeMode((prev) => (prev === 'night' ? 'day' : 'night'))
        }
        onZoomIn={() => canvasRef.current?.zoomBy(0.75)}
        onZoomOut={() => canvasRef.current?.zoomBy(1.32)}
        onResetOverview={() => {
          onSelectStop(-1);
          canvasRef.current?.focusOverview();
        }}
      />
    </div>
  );
}

export default GlobeStage;
