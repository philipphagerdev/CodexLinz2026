import type { StartLocation, TripPlan } from '@/types/trip';

export interface GeoPoint {
  lat: number;
  lng: number;
}

export interface CameraTarget {
  lat: number;
  lng: number;
  altitude: number;
}

export interface GlobeArcDatum {
  id: string;
  startLat: number;
  startLng: number;
  endLat: number;
  endLng: number;
  color: [string, string];
  altitude: number;
  stroke: number;
  dashLength: number;
  dashGap: number;
  dashInitialGap: number;
  dashAnimateTime: number;
  kind: 'outbound' | 'return' | 'scan';
  label: string;
}

export interface GlobeRingDatum {
  id: string;
  lat: number;
  lng: number;
  maxRadius: number;
  propagationSpeed: number;
  repeatPeriod: number;
  color: string;
}

export interface GlobePinDatum {
  id: string;
  lat: number;
  lng: number;
  label: string;
  sublabel?: string;
  order?: number;
  kind: 'origin' | 'stop';
  stopIndex: number;
  isActive: boolean;
}

const DEG_TO_RAD = Math.PI / 180;

/**
 * Great-circle angular distance in degrees (0..180).
 */
export function angularDistanceDeg(a: GeoPoint, b: GeoPoint): number {
  const lat1 = a.lat * DEG_TO_RAD;
  const lat2 = b.lat * DEG_TO_RAD;
  const dLat = (b.lat - a.lat) * DEG_TO_RAD;
  const dLng = (b.lng - a.lng) * DEG_TO_RAD;

  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat + Math.cos(lat1) * Math.cos(lat2) * sinLng * sinLng;
  const clamped = Math.min(1, Math.max(0, h));
  return (2 * Math.atan2(Math.sqrt(clamped), Math.sqrt(1 - clamped))) / DEG_TO_RAD;
}

/**
 * Computes a well-proportioned 3D arc altitude based on leg distance.
 */
export function computeArcAltitude(a: GeoPoint, b: GeoPoint): number {
  const deg = angularDistanceDeg(a, b);
  return Math.min(0.42, Math.max(0.09, deg * 0.009 + 0.06));
}

/**
 * Computes a spherical-mean camera viewpoint framing all route points cleanly.
 * Uses native globeOffset in GlobeCanvas for desktop drawer clearance so longitude is never distorted.
 */
export function computeRouteOverview(points: GeoPoint[]): CameraTarget {
  if (points.length === 0) {
    return { lat: 42, lng: 10, altitude: 2.1 };
  }

  let x = 0;
  let y = 0;
  let z = 0;
  for (const pt of points) {
    const latRad = pt.lat * DEG_TO_RAD;
    const lngRad = pt.lng * DEG_TO_RAD;
    x += Math.cos(latRad) * Math.cos(lngRad);
    y += Math.cos(latRad) * Math.sin(lngRad);
    z += Math.sin(latRad);
  }

  const centerLng = Math.atan2(y, x) / DEG_TO_RAD;
  const hyp = Math.sqrt(x * x + y * y);
  const centerLat = Math.atan2(z, hyp) / DEG_TO_RAD;

  let maxDist = 0;
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      maxDist = Math.max(maxDist, angularDistanceDeg(points[i], points[j]));
    }
  }

  const altitude = Math.min(2.35, Math.max(1.15, 0.82 + maxDist * 0.032));

  return {
    lat: centerLat,
    lng: normalizeLng(centerLng),
    altitude,
  };
}

/**
 * Frames a focused stop closely while keeping neighboring route arcs clearly in view.
 */
export function computeStopFocus(point: GeoPoint): CameraTarget {
  return {
    lat: point.lat,
    lng: normalizeLng(point.lng),
    altitude: 0.68,
  };
}

export function normalizeLng(lng: number): number {
  let normalized = lng;
  while (normalized > 180) normalized -= 360;
  while (normalized < -180) normalized += 360;
  return normalized;
}

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}° ${latDir} · ${Math.abs(lng).toFixed(2)}° ${lngDir}`;
}

/**
 * Builds the complete, stable set of route arcs for a TripPlan (outbound + optional amber return leg).
 * Uses dashInitialGap staggering so legs animate sequentially without thrashing arcsData.
 */
export function buildTripArcs(trip: TripPlan): GlobeArcDatum[] {
  const legs: GlobeArcDatum[] = [];
  let prevPoint: GeoPoint = trip.origin;
  let prevName = trip.origin.name.split(',')[0] ?? trip.origin.name;

  trip.stops.forEach((stop, idx) => {
    legs.push({
      id: `outbound-${trip.id}-${idx}`,
      startLat: prevPoint.lat,
      startLng: prevPoint.lng,
      endLat: stop.lat,
      endLng: stop.lng,
      color: ['#38bdf8', '#a855f7'],
      altitude: computeArcAltitude(prevPoint, stop),
      stroke: 0.85,
      dashLength: 0.78,
      dashGap: 0.14,
      dashInitialGap: idx * 0.25,
      dashAnimateTime: 2200,
      kind: 'outbound',
      label: `${prevName} → ${stop.city} (${stop.transportFromPrevious.durationLabel})`,
    });
    prevPoint = stop;
    prevName = stop.city;
  });

  if (trip.isRoundtrip && trip.stops.length > 0) {
    const lastStop = trip.stops[trip.stops.length - 1];
    legs.push({
      id: `return-${trip.id}`,
      startLat: lastStop.lat,
      startLng: lastStop.lng,
      endLat: trip.origin.lat,
      endLng: trip.origin.lng,
      color: ['#f59e0b', '#fde047'],
      altitude: Math.min(0.46, computeArcAltitude(lastStop, trip.origin) + 0.05),
      stroke: 0.8,
      dashLength: 0.65,
      dashGap: 0.18,
      dashInitialGap: trip.stops.length * 0.25,
      dashAnimateTime: 2500,
      kind: 'return',
      label: `${lastStop.city} ↺ ${trip.origin.name.split(',')[0]} (${trip.returnTransport?.durationLabel ?? 'Return'})`,
    });
  }

  return legs;
}

const SCAN_ANCHORS: GeoPoint[] = [
  { lat: 37.1, lng: -8.67 },
  { lat: 64.14, lng: -21.94 },
  { lat: 35.68, lng: 139.69 },
  { lat: -8.4, lng: 115.18 },
  { lat: 46.54, lng: 12.14 },
  { lat: 36.39, lng: 25.46 },
  { lat: 31.63, lng: -7.98 },
  { lat: -33.92, lng: 18.42 },
  { lat: 40.71, lng: -74.0 },
  { lat: -13.53, lng: -71.97 },
];

export function buildScanningArcs(origin: StartLocation | null): GlobeArcDatum[] {
  const source: GeoPoint = origin ?? { lat: 48.3069, lng: 14.2858 };
  return SCAN_ANCHORS.map((target, idx) => ({
    id: `scan-${idx}`,
    startLat: source.lat,
    startLng: source.lng,
    endLat: target.lat,
    endLng: target.lng,
    color: idx % 2 === 0 ? ['#38bdf8', '#a855f7'] : ['#22d3ee', '#f59e0b'],
    altitude: computeArcAltitude(source, target),
    stroke: 0.48,
    dashLength: 0.28,
    dashGap: 0.5,
    dashInitialGap: idx * 0.15,
    dashAnimateTime: 950 + (idx % 4) * 200,
    kind: 'scan',
    label: 'Scanning destinations...',
  }));
}
