import type { TripPlan } from '@/types/trip';

const STORAGE_KEY = 'atlasspin_saved_trips_v1';

export function loadSavedTrips(): TripPlan[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTripToStorage(trip: TripPlan): TripPlan[] {
  const existing = loadSavedTrips().filter((item) => item.id !== trip.id);
  const next = [trip, ...existing];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }
  return next;
}

export function removeTripFromStorage(tripId: string): TripPlan[] {
  const next = loadSavedTrips().filter((item) => item.id !== tripId);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}
