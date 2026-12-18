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
 * Computes an aesthetically pleasing 3D arc altitude based on leg distance.
 * Short European hops lift cleanly off the globe without looking like towering hoops;
 * long intercontinental flights sweep gracefully across orbit.
 */
export function computeArcAltitude(a: GeoPoint, b: GeoPoint): number {
  const deg = angularDistanceDeg(a, b);
  return Math.min(0.42, Math.max(0.08, deg * 0.0085 + 0.06));
}

/**
 * Computes a spherical-mean camera viewpoint framing all route points.
 */
export function computeRouteOverview(
  points: GeoPoint[],
  desktopOffset: boolean
): CameraTarget {
  if (points.length === 0) {
    return { lat: 36, lng: 12, altitude: 2.2 };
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

  const altitude = Math.min(2.45, Math.max(1.05, 0.72 + maxDist * 0.028));
  // Shift camera slightly east on desktop so route sits centered in the open left 60% beside Track 3's right drawer
  const lngOffset = desktopOffset ? Math.min(14, Math.max(4, altitude * 4.8)) : 0;

  return {
    lat: centerLat,
    lng: normalizeLng(centerLng + lngOffset),
    altitude,
  };
}

export function computeStopFocus(
  point: GeoPoint,
  desktopOffset: boolean
): CameraTarget {
  const altitude = 0.72;
  const lngOffset = desktopOffset ? 4.2 : 0;
  return {
    lat: point.lat - 0.6,
    lng: normalizeLng(point.lng + lngOffset),
    altitude,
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
 * Builds the sequence of route legs for a TripPlan (outbound legs + optional amber roundtrip return leg).
 */
export function buildTripArcs(trip: TripPlan, visibleCount: number): GlobeArcDatum[] {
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
      color: ['#38bdf8', '#818cf8'],
      altitude: computeArcAltitude(prevPoint, stop),
      stroke: 0.72,
      dashLength: 0.44,
      dashGap: 0.16,
      dashAnimateTime: 1650,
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
      color: ['#f59e0b', '#fbbf24'],
      altitude: Math.min(0.46, computeArcAltitude(lastStop, trip.origin) + 0.04),
      stroke: 0.68,
      dashLength: 0.36,
      dashGap: 0.2,
      dashAnimateTime: 1950,
      kind: 'return',
      label: `${lastStop.city} ↺ ${trip.origin.name.split(',')[0]} (${trip.returnTransport?.durationLabel ?? 'Return'})`,
    });
  }

  return legs.slice(0, Math.max(0, visibleCount));
}

const SCAN_ANCHORS: GeoPoint[] = [
  { lat: 37.1, lng: -8.67 },   // Algarve
  { lat: 64.14, lng: -21.94 }, // Reykjavik
  { lat: 35.68, lng: 139.69 }, // Tokyo
  { lat: -8.4, lng: 115.18 },  // Bali
  { lat: 46.54, lng: 12.14 },  // Dolomites
  { lat: 36.39, lng: 25.46 },  // Santorini
  { lat: 31.63, lng: -7.98 },  // Marrakech
  { lat: -33.92, lng: 18.42 }, // Cape Town
  { lat: 40.71, lng: -74.0 },  // New York
  { lat: -13.53, lng: -71.97 }, // Cusco
];

/**
 * Generates glowing global scanning arcs emanating from origin while the AI crafts the journey.
 */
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
    stroke: 0.42,
    dashLength: 0.25,
    dashGap: 0.55,
    dashAnimateTime: 950 + (idx % 4) * 220,
    kind: 'scan',
    label: 'Scanning destinations...',
  }));
}
