import type { TripRequest, TripPlan, TripStop, PlaceCardItem } from '@/types/trip';
import { km } from './promptBuilder';
import type { Draft, Stop } from './schema';

function transport(a: Pick<Stop, 'lat' | 'lng'>, b: Stop): TripStop['transportFromPrevious'] {
  const distance = km(a, b);
  const mode = distance > 650 ? 'flight' : distance > 200 ? 'train' : 'car';
  const hours = mode === 'flight' ? 2 + distance / 750 : distance / (mode === 'train' ? 90 : 55);
  const minutes = Math.max(15, Math.ceil(hours * 4) * 15);
  return {
    mode,
    durationLabel: `${Math.floor(minutes / 60)}h ${minutes % 60}m ${mode}`,
    estimatedCostEur: Math.round(mode === 'flight' ? 55 + distance * 0.075 : 8 + distance * 0.14),
  };
}

type Cost = { estimatedCostEur: number };
function reconcile(stops: TripStop[], back: Cost | undefined, maxBudgetEur: number) {
  const transport: Cost[] = stops.map((s) => s.transportFromPrevious);
  if (back) transport.push(back);
  const lodging = stops.flatMap((s) => s.lodging);
  const food = stops.flatMap((s) => s.food);
  const activities = stops.flatMap((s) => s.activities);
  const sum = (items: Cost[]) => items.reduce((n, x) => n + x.estimatedCostEur, 0);
  const items = [...transport, ...lodging, ...food, ...activities];
  const scale = Math.min(1, Math.floor(maxBudgetEur) / (sum(items) || 1));
  // Round cumulative targets to retain the exact total after scaling.
  let target = 0,
    allocated = 0;
  for (const item of items) {
    target += item.estimatedCostEur * scale;
    item.estimatedCostEur = Math.round(target) - allocated;
    allocated += item.estimatedCostEur;
  }
  return {
    maxBudgetEur,
    totalEur: allocated,
    transportEur: sum(transport),
    lodgingEur: sum(lodging),
    foodEur: sum(food),
    activitiesEur: sum(activities),
  };
}

export function plan(r: TripRequest, draft: Draft, source: TripPlan['source']): TripPlan {
  const { durationDays, origin, isRoundtrip } = r;
  const count = draft.stops.length;
  let day = 1;
  const stops = draft.stops.map((s, i): TripStop => {
    const nights = Math.floor((durationDays - 1) / count) + Number(i < (durationDays - 1) % count);
    const start = day;
    day += nights;
    const cards = (items: Stop['food'], category: PlaceCardItem['category']) =>
      items.map((item, j): PlaceCardItem => ({
        ...item,
        id: `${i}-${category}-${j}`,
        category,
        tagline: item.description.split(/(?<=[.!?]) /)[0],
        estimatedCostEur: item.estimatedCostEur * (category === 'lodging' ? nights : 1),
        dayNumber: start + Math.min(j, Math.max(0, nights - 1)),
        timeOfDay:
          category === 'lodging'
            ? 'Overnight'
            : category === 'food'
              ? j
                ? 'Evening'
                : 'Afternoon'
              : j
                ? 'Afternoon'
                : 'Morning',
        imageUrl: '',
      }));
    return {
      ...s,
      id: 'stop-' + i,
      order: i + 1,
      nights,
      dayRange: nights ? `Days ${start}–${day}` : `Day ${start}`,
      transportFromPrevious: transport(draft.stops[i - 1] ?? origin, s),
      heroImageUrl: '',
      lodging: cards(s.lodging, 'lodging'),
      food: cards(s.food, 'food'),
      activities: cards(s.activities, 'activity'),
    };
  });
  const back = isRoundtrip ? transport(origin, stops[count - 1]) : undefined;
  return {
    ...draft,
    id: crypto.randomUUID(),
    source,
    generatedAt: new Date().toISOString(),
    subtitle: `${durationDays}-day ${isRoundtrip ? 'round trip' : 'one-way trip'} from ${origin.name}`,
    origin,
    isRoundtrip,
    durationDays,
    stops,
    ...(back ? { returnTransport: back } : {}),
    budget: reconcile(stops, back, r.budgetEur),
  };
}
