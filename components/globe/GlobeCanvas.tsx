'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from 'react';
import Globe, { type GlobeMethods } from 'react-globe.gl';
import type { AppPhase, StartLocation, TripPlan } from '@/types/trip';
import {
  buildScanningArcs,
  buildTripArcs,
  computeRouteOverview,
  computeStopFocus,
  type GlobeArcDatum,
  type GlobePinDatum,
  type GlobeRingDatum,
} from './geoUtils';

export type GlobeThemeMode = 'night' | 'day';

export interface GlobeCanvasHandle {
  zoomBy: (factor: number) => void;
  focusOverview: () => void;
}

interface GlobeCanvasProps {
  controlsRef?: MutableRefObject<GlobeCanvasHandle | null>;
  phase: AppPhase;
  origin: StartLocation | null;
  trip: TripPlan | null;
  activeStopIndex: number;
  isPlayingRoute: boolean;
  isAutoOrbitEnabled: boolean;
  themeMode: GlobeThemeMode;
  prefersReducedMotion: boolean;
  onSelectStop: (index: number) => void;
  onRoutePlaybackEnd?: () => void;
}

const ROUTE_PLAYBACK_STEP_MS = 3800;

export function GlobeCanvas({
  controlsRef,
  phase,
  origin,
  trip,
  activeStopIndex,
  isPlayingRoute,
  isAutoOrbitEnabled,
  themeMode,
  prefersReducedMotion,
  onSelectStop,
  onRoutePlaybackEnd,
}: GlobeCanvasProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const globeRef = useRef<GlobeMethods | undefined>(undefined);
    const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
      width: typeof window !== 'undefined' ? window.innerWidth : 1280,
      height: typeof window !== 'undefined' ? window.innerHeight : 800,
    });
    const [globeReady, setGlobeReady] = useState(false);
    const [revealState, setRevealState] = useState<{ tripId: string; count: number }>({
      tripId: '',
      count: 0,
    });

    const onSelectStopRef = useRef(onSelectStop);
    const onRoutePlaybackEndRef = useRef(onRoutePlaybackEnd);
    useEffect(() => {
      onSelectStopRef.current = onSelectStop;
      onRoutePlaybackEndRef.current = onRoutePlaybackEnd;
    }, [onSelectStop, onRoutePlaybackEnd]);

    const isDesktop = dimensions.width >= 1024;
    const transitionMs = prefersReducedMotion ? 250 : 1150;

    // Responsive canvas sizing via ResizeObserver
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const updateSize = () => {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setDimensions({
            width: Math.round(rect.width),
            height: Math.round(rect.height),
          });
        }
      };

      updateSize();
      const observer = new ResizeObserver(updateSize);
      observer.observe(el);
      return () => observer.disconnect();
    }, []);

    const focusOverview = useCallback(() => {
      const globe = globeRef.current;
      if (!globe || !trip) return;
      const pts = [trip.origin, ...trip.stops];
      const target = computeRouteOverview(pts, isDesktop);
      globe.pointOfView(target, transitionMs);
    }, [isDesktop, transitionMs, trip]);

    useEffect(() => {
      if (!controlsRef) return;
      controlsRef.current = {
        zoomBy(factor: number) {
          const globe = globeRef.current;
          if (!globe) return;
          const pov = globe.pointOfView();
          const nextAlt = Math.min(3.2, Math.max(0.42, (pov.altitude ?? 1.8) * factor));
          globe.pointOfView(
            { lat: pov.lat, lng: pov.lng, altitude: nextAlt },
            prefersReducedMotion ? 120 : 420
          );
        },
        focusOverview,
      };
      return () => {
        controlsRef.current = null;
      };
    }, [controlsRef, focusOverview, prefersReducedMotion]);

    // Configure OrbitControls once WebGL globe is ready
    const handleGlobeReady = useCallback(() => {
      setGlobeReady(true);
      const globe = globeRef.current;
      if (!globe) return;

      const controls = globe.controls();
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
      controls.enablePan = false;
      controls.minDistance = 140;
      controls.maxDistance = 480;

      const startPoint = origin ?? { lat: 48.3069, lng: 14.2858 };
      globe.pointOfView({ lat: startPoint.lat, lng: startPoint.lng, altitude: 2.25 }, 0);
    }, [origin]);

    // Staggered leg-by-leg route arc reveal whenever a new trip lands
    useEffect(() => {
      if (phase !== 'exploring' || !trip || prefersReducedMotion) {
        return;
      }

      const totalLegs = trip.stops.length + (trip.isRoundtrip ? 1 : 0);
      const timers: ReturnType<typeof setTimeout>[] = [];
      for (let i = 1; i <= totalLegs; i++) {
        timers.push(
          setTimeout(() => {
            setRevealState({ tripId: trip.id, count: i });
          }, i * 360)
        );
      }

      return () => {
        timers.forEach((t) => clearTimeout(t));
      };
    }, [phase, trip, prefersReducedMotion]);

    const visibleLegCount = useMemo(() => {
      if (phase !== 'exploring' || !trip) return 0;
      const totalLegs = trip.stops.length + (trip.isRoundtrip ? 1 : 0);
      if (prefersReducedMotion) return totalLegs;
      return revealState.tripId === trip.id ? revealState.count : 0;
    }, [phase, trip, prefersReducedMotion, revealState]);

    // Sync OrbitControls autoRotate speed with phase + user pause preference
    useEffect(() => {
      if (!globeReady || !globeRef.current) return;
      const controls = globeRef.current.controls();

      if (prefersReducedMotion) {
        controls.autoRotate = false;
        controls.autoRotateSpeed = 0;
        return;
      }

      if (phase === 'spinning') {
        controls.autoRotate = true;
        controls.autoRotateSpeed = 5.4;
      } else if (phase === 'onboarding') {
        controls.autoRotate = isAutoOrbitEnabled;
        controls.autoRotateSpeed = 0.45;
      } else {
        // Exploring: gently orbit only if user enabled it AND we're not focused on a stop or playing
        const shouldOrbit =
          isAutoOrbitEnabled && !isPlayingRoute && activeStopIndex === -1;
        controls.autoRotate = shouldOrbit;
        controls.autoRotateSpeed = 0.35;
      }
    }, [
      globeReady,
      phase,
      isAutoOrbitEnabled,
      isPlayingRoute,
      activeStopIndex,
      prefersReducedMotion,
    ]);

    // Camera choreography across phases & stop changes
    useEffect(() => {
      if (!globeReady || !globeRef.current) return;
      const globe = globeRef.current;

      if (phase === 'onboarding' && origin) {
        globe.pointOfView(
          { lat: origin.lat, lng: origin.lng, altitude: 2.2 },
          transitionMs
        );
        return;
      }

      if (phase === 'spinning') {
        const current = globe.pointOfView();
        globe.pointOfView(
          {
            lat: origin?.lat ? origin.lat * 0.45 : current.lat ?? 24,
            lng: current.lng ?? origin?.lng ?? 14,
            altitude: 2.55,
          },
          prefersReducedMotion ? 250 : 900
        );
        return;
      }

      if (phase === 'exploring' && trip) {
        if (activeStopIndex >= 0 && activeStopIndex < trip.stops.length) {
          const stop = trip.stops[activeStopIndex];
          globe.pointOfView(computeStopFocus(stop, isDesktop), transitionMs);
        } else {
          const pts = [trip.origin, ...trip.stops];
          globe.pointOfView(computeRouteOverview(pts, isDesktop), transitionMs);
        }
      }
    }, [
      globeReady,
      phase,
      origin,
      trip,
      activeStopIndex,
      isDesktop,
      transitionMs,
      prefersReducedMotion,
    ]);

    // Cinema Tour Mode ("Play Route"): auto-flies stop by stop then zooms back out
    useEffect(() => {
      if (phase !== 'exploring' || !isPlayingRoute || !trip || trip.stops.length === 0) {
        return;
      }

      let currentStep = activeStopIndex >= 0 ? activeStopIndex : 0;
      if (activeStopIndex < 0) {
        onSelectStopRef.current(0);
      }

      const interval = setInterval(() => {
        currentStep += 1;
        if (currentStep < trip.stops.length) {
          onSelectStopRef.current(currentStep);
        } else {
          clearInterval(interval);
          onSelectStopRef.current(-1);
          onRoutePlaybackEndRef.current?.();
        }
      }, ROUTE_PLAYBACK_STEP_MS);

      return () => clearInterval(interval);
      // Intentionally triggered when playback toggles or trip changes, not on every stop index tick
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase, isPlayingRoute, trip?.id]);

    // Layer 1: Arcs data
    const arcsData = useMemo<GlobeArcDatum[]>(() => {
      if (phase === 'spinning') {
        return buildScanningArcs(origin);
      }
      if (phase === 'exploring' && trip) {
        return buildTripArcs(trip, visibleLegCount);
      }
      return [];
    }, [phase, origin, trip, visibleLegCount]);

    // Layer 2: Pulsing beacon rings
    const ringsData = useMemo<GlobeRingDatum[]>(() => {
      if (phase === 'onboarding' && origin) {
        return [
          {
            id: 'origin-onboarding',
            lat: origin.lat,
            lng: origin.lng,
            maxRadius: 3.4,
            propagationSpeed: 1.6,
            repeatPeriod: 1500,
            color: 'rgba(56, 189, 248, 0.75)',
          },
        ];
      }

      if (phase === 'spinning') {
        const src = origin ?? { lat: 48.3069, lng: 14.2858 };
        return [
          {
            id: 'scan-origin-1',
            lat: src.lat,
            lng: src.lng,
            maxRadius: 9,
            propagationSpeed: 5.5,
            repeatPeriod: 750,
            color: 'rgba(56, 189, 248, 0.9)',
          },
          {
            id: 'scan-origin-2',
            lat: src.lat,
            lng: src.lng,
            maxRadius: 6,
            propagationSpeed: 4,
            repeatPeriod: 1100,
            color: 'rgba(168, 85, 247, 0.75)',
          },
        ];
      }

      if (phase === 'exploring' && trip) {
        const rings: GlobeRingDatum[] = [
          {
            id: `origin-ring-${trip.id}`,
            lat: trip.origin.lat,
            lng: trip.origin.lng,
            maxRadius: 2.6,
            propagationSpeed: 1.3,
            repeatPeriod: 1800,
            color: trip.isRoundtrip
              ? 'rgba(251, 191, 36, 0.85)'
              : 'rgba(226, 232, 240, 0.65)',
          },
        ];

        trip.stops.forEach((stop, idx) => {
          const isActive = idx === activeStopIndex;
          rings.push({
            id: `stop-ring-${stop.id}`,
            lat: stop.lat,
            lng: stop.lng,
            maxRadius: isActive ? 5.2 : 2.8,
            propagationSpeed: isActive ? 3.2 : 1.5,
            repeatPeriod: isActive ? 900 : 1700,
            color: isActive
              ? 'rgba(56, 189, 248, 0.95)'
              : 'rgba(129, 140, 248, 0.65)',
          });
        });

        return rings;
      }

      return [];
    }, [phase, origin, trip, activeStopIndex]);

    // Layer 3: Interactive floating glass HTML markers
    const htmlPins = useMemo<GlobePinDatum[]>(() => {
      if (phase === 'onboarding' && origin) {
        return [
          {
            id: 'pin-origin-preview',
            lat: origin.lat,
            lng: origin.lng,
            label: origin.name.split(',')[0] ?? origin.name,
            sublabel: 'Departure',
            kind: 'origin',
            stopIndex: -1,
            isActive: false,
          },
        ];
      }

      if (phase === 'exploring' && trip) {
        const pins: GlobePinDatum[] = [
          {
            id: `pin-origin-${trip.id}`,
            lat: trip.origin.lat,
            lng: trip.origin.lng,
            label: trip.origin.name.split(',')[0] ?? trip.origin.name,
            sublabel: trip.isRoundtrip ? 'Start & Return' : 'Start',
            kind: 'origin',
            stopIndex: -1,
            isActive: activeStopIndex === -1,
          },
        ];

        trip.stops.forEach((stop, idx) => {
          pins.push({
            id: `pin-stop-${stop.id}`,
            lat: stop.lat,
            lng: stop.lng,
            label: stop.city,
            sublabel: stop.dayRange,
            order: stop.order,
            kind: 'stop',
            stopIndex: idx,
            isActive: idx === activeStopIndex,
          });
        });

        return pins;
      }

      return [];
    }, [phase, origin, trip, activeStopIndex]);

    // Layer 4: Subtle vertical glowing pin columns anchoring markers to the surface
    const pointsData = useMemo(() => {
      return htmlPins.map((pin) => ({
        lat: pin.lat,
        lng: pin.lng,
        altitude: pin.isActive ? 0.075 : 0.032,
        radius: pin.isActive ? 0.42 : 0.26,
        color:
          pin.kind === 'origin'
            ? '#fbbf24'
            : pin.isActive
              ? '#38bdf8'
              : '#818cf8',
      }));
    }, [htmlPins]);

    const buildHtmlElement = useCallback((rawDatum: object) => {
      const datum = rawDatum as GlobePinDatum;
      const wrapper = document.createElement('div');
      wrapper.style.pointerEvents = 'none';
      wrapper.style.transform = 'translate(-50%, -115%)';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.style.pointerEvents = 'auto';
      btn.style.cursor = 'pointer';
      btn.style.display = 'inline-flex';
      btn.style.alignItems = 'center';
      btn.style.gap = '6px';
      btn.style.padding = datum.isActive ? '6px 11px' : '4px 9px';
      btn.style.borderRadius = '9999px';
      btn.style.whiteSpace = 'nowrap';
      btn.style.backdropFilter = 'blur(12px)';
      btn.style.transition = 'transform 180ms ease, border-color 180ms ease, box-shadow 180ms ease';
      btn.style.fontFamily = 'var(--font-geist-sans), system-ui, sans-serif';

      if (datum.kind === 'origin') {
        btn.style.background = 'rgba(15, 23, 42, 0.84)';
        btn.style.border = '1px solid rgba(251, 191, 36, 0.55)';
        btn.style.color = '#fef3c7';
        btn.style.boxShadow = '0 6px 20px rgba(0, 0, 0, 0.45)';
      } else if (datum.isActive) {
        btn.style.background = 'rgba(7, 16, 38, 0.92)';
        btn.style.border = '1.5px solid rgba(56, 189, 248, 0.95)';
        btn.style.color = '#f8fafc';
        btn.style.boxShadow =
          '0 0 24px rgba(56, 189, 248, 0.5), 0 10px 24px rgba(0, 0, 0, 0.55)';
        btn.style.transform = 'scale(1.08)';
      } else {
        btn.style.background = 'rgba(15, 23, 42, 0.76)';
        btn.style.border = '1px solid rgba(255, 255, 255, 0.18)';
        btn.style.color = '#e2e8f0';
        btn.style.boxShadow = '0 6px 18px rgba(0, 0, 0, 0.45)';
      }

      const badge = document.createElement('span');
      badge.style.display = 'inline-flex';
      badge.style.alignItems = 'center';
      badge.style.justifyContent = 'center';
      badge.style.width = '18px';
      badge.style.height = '18px';
      badge.style.borderRadius = '9999px';
      badge.style.fontSize = '10px';
      badge.style.fontWeight = '700';
      if (datum.kind === 'origin') {
        badge.style.background = 'rgba(251, 191, 36, 0.22)';
        badge.style.color = '#fbbf24';
        badge.textContent = '★';
      } else {
        badge.style.background = datum.isActive
          ? '#38bdf8'
          : 'rgba(129, 140, 248, 0.28)';
        badge.style.color = datum.isActive ? '#020617' : '#e0e7ff';
        badge.textContent = String(datum.order ?? '');
      }
      btn.appendChild(badge);

      const textCol = document.createElement('span');
      textCol.style.display = 'inline-flex';
      textCol.style.flexDirection = 'column';
      textCol.style.alignItems = 'flex-start';
      textCol.style.lineHeight = '1.15';

      const title = document.createElement('span');
      title.style.fontSize = datum.isActive ? '12px' : '11px';
      title.style.fontWeight = '600';
      title.textContent = datum.label;
      textCol.appendChild(title);

      if (datum.sublabel && (datum.isActive || datum.kind === 'origin')) {
        const sub = document.createElement('span');
        sub.style.fontSize = '9.5px';
        sub.style.opacity = '0.78';
        sub.textContent = datum.sublabel;
        textCol.appendChild(sub);
      }

      btn.appendChild(textCol);

      btn.addEventListener('click', (event) => {
        event.stopPropagation();
        onRoutePlaybackEndRef.current?.();
        onSelectStopRef.current(datum.stopIndex);
      });

      wrapper.appendChild(btn);
      return wrapper;
    }, []);

    const globeTextureUrl =
      themeMode === 'night'
        ? '/textures/earth-night.jpg'
        : '/textures/earth-blue-marble.jpg';

    return (
      <div
        ref={containerRef}
        className="relative h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D travel globe"
      >
        <Globe
          ref={globeRef}
          width={dimensions.width}
          height={dimensions.height}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl={globeTextureUrl}
          bumpImageUrl="/textures/earth-topology.png"
          showAtmosphere={true}
          atmosphereColor={themeMode === 'night' ? '#38bdf8' : '#60a5fa'}
          atmosphereAltitude={0.22}
          showGraticules={phase === 'spinning'}
          onGlobeReady={handleGlobeReady}
          arcsData={arcsData}
          arcStartLat={(d) => (d as GlobeArcDatum).startLat}
          arcStartLng={(d) => (d as GlobeArcDatum).startLng}
          arcEndLat={(d) => (d as GlobeArcDatum).endLat}
          arcEndLng={(d) => (d as GlobeArcDatum).endLng}
          arcColor={(d: object) => (d as GlobeArcDatum).color}
          arcAltitude={(d) => (d as GlobeArcDatum).altitude}
          arcStroke={(d) => (d as GlobeArcDatum).stroke}
          arcDashLength={(d) => (d as GlobeArcDatum).dashLength}
          arcDashGap={(d) => (d as GlobeArcDatum).dashGap}
          arcDashAnimateTime={(d) =>
            prefersReducedMotion ? 0 : (d as GlobeArcDatum).dashAnimateTime
          }
          arcsTransitionDuration={prefersReducedMotion ? 0 : 750}
          arcLabel={(d) => (d as GlobeArcDatum).label}
          ringsData={ringsData}
          ringLat={(d) => (d as GlobeRingDatum).lat}
          ringLng={(d) => (d as GlobeRingDatum).lng}
          ringColor={(d: object) => (d as GlobeRingDatum).color}
          ringMaxRadius={(d) => (d as GlobeRingDatum).maxRadius}
          ringPropagationSpeed={(d) =>
            prefersReducedMotion ? 0.2 : (d as GlobeRingDatum).propagationSpeed
          }
          ringRepeatPeriod={(d) => (d as GlobeRingDatum).repeatPeriod}
          pointsData={pointsData}
          pointLat={(d) => (d as { lat: number }).lat}
          pointLng={(d) => (d as { lng: number }).lng}
          pointAltitude={(d) => (d as { altitude: number }).altitude}
          pointRadius={(d) => (d as { radius: number }).radius}
          pointColor={(d) => (d as { color: string }).color}
          pointsTransitionDuration={prefersReducedMotion ? 0 : 500}
          htmlElementsData={htmlPins}
          htmlLat={(d) => (d as GlobePinDatum).lat}
          htmlLng={(d) => (d as GlobePinDatum).lng}
          htmlAltitude={0.055}
          htmlElement={buildHtmlElement}
          htmlTransitionDuration={prefersReducedMotion ? 0 : 500}
        />
      </div>
    );
}

export default GlobeCanvas;
