import { z } from 'zod';

const label = z.string().trim().min(1).max(160);
const prose = z.string().trim().min(1).max(800);
const coordinates = { lat: z.number().min(-90).max(90), lng: z.number().min(-180).max(180) };
const score = z.number().min(0).max(100);
export const requestSchema = z.object({
  origin: z.object({ name: label, country: label, ...coordinates }),
  budgetEur: z.number().positive().max(1e7),
  durationDays: z.int().min(2).max(365),
  isRoundtrip: z.boolean(),
  preferences: z.object({
    terrain: score,
    energy: score,
    dining: score,
    discovery: score,
    pace: score,
    customNote: z.string().max(1000).optional(),
  }),
  excludeDestinations: z.array(label).max(500).default([]),
  randomSeed: label.default(() => crypto.randomUUID()),
});

const cost = z.number().nonnegative().max(1e7);
const card = z.object({
  name: label,
  description: prose,
  estimatedCostEur: cost,
  imageQuery: label,
  vibeTags: z.array(label).min(2).max(3),
});
const stop = z.object({
  city: label,
  country: label,
  regionLabel: label,
  ...coordinates,
  summary: prose,
  heroImageQuery: label,
  lodging: z.array(card).min(1).max(2),
  food: z.array(card).min(2).max(3),
  activities: z.array(card).min(2).max(3),
});
export const draftSchema = z.object({
  title: label,
  vibeSummary: prose,
  postcardPrompt: prose,
  stops: z.array(stop).min(2).max(4),
});
export type Draft = z.infer<typeof draftSchema>;
export type Stop = Draft['stops'][number];

const fullCard = card.extend({
  id: label,
  tagline: prose,
  category: z.enum(['lodging', 'food', 'activity']),
  dayNumber: z.int().positive(),
  imageUrl: z.string().min(1),
  timeOfDay: z.enum(['Morning', 'Afternoon', 'Evening', 'Night', 'Overnight']),
});
const leg = z.object({
  mode: z.enum(['flight', 'train', 'car', 'ferry']),
  durationLabel: label,
  estimatedCostEur: cost,
});
export const planSchema = draftSchema.extend({
  id: label,
  subtitle: prose,
  source: z.enum(['ai', 'fallback']),
  generatedAt: z.iso.datetime(),
  origin: requestSchema.shape.origin,
  durationDays: requestSchema.shape.durationDays,
  isRoundtrip: z.boolean(),
  returnTransport: leg.optional(),
  stops: z
    .array(
      stop.extend({
        id: label,
        order: z.int().positive(),
        dayRange: label,
        nights: z.int().nonnegative(),
        heroImageUrl: z.string().min(1),
        transportFromPrevious: leg,
        lodging: z.array(fullCard).min(1).max(2),
        food: z.array(fullCard).min(2).max(3),
        activities: z.array(fullCard).min(2).max(3),
      }),
    )
    .min(2)
    .max(4),
  budget: z.object({
    transportEur: cost,
    lodgingEur: cost,
    foodEur: cost,
    activitiesEur: cost,
    maxBudgetEur: cost,
    totalEur: cost,
  }),
});
