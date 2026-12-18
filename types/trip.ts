export interface StartLocation {
  name: string;        // e.g. "Linz, Austria"
  country: string;     // e.g. "Austria"
  lat: number;         // e.g. 48.3069
  lng: number;         // e.g. 14.2858
}

export interface VibePreferences {
  terrain: number;     // 0 (Beaches & Coast) -> 100 (Mountains & Peaks)
  energy: number;      // 0 (Pure Relaxation) -> 100 (High Adrenaline & Adventure)
  dining: number;      // 0 (Street Food & Local) -> 100 (Fine Dining & Culinary)
  discovery: number;   // 0 (Hidden Gems) -> 100 (Iconic Landmarks)
  pace: number;        // 0 (Slow & Chill) -> 100 (Packed & Fast)
  customNote?: string; // Optional wild-card wish e.g. "great sunset spots"
}

export interface TripRequest {
  origin: StartLocation;
  budgetEur: number;             // e.g. 1500
  durationDays: number;          // e.g. 7
  isRoundtrip: boolean;          // true = returns to origin, false = one-way
  preferences: VibePreferences;
  excludeDestinations: string[]; // Previously generated cities/countries to avoid on Regenerate
  randomSeed: string;            // Fresh random seed per spin
}

export interface PlaceCardItem {
  id: string;
  name: string;
  category: 'lodging' | 'food' | 'activity';
  tagline: string;               // 1 punchy sentence
  description: string;           // 2 concise sentences
  estimatedCostEur: number;
  dayNumber: number;             // 1..durationDays
  timeOfDay?: 'Morning' | 'Afternoon' | 'Evening' | 'Night' | 'Overnight';
  vibeTags: string[];            // 2-3 short tags e.g. ["Ocean View", "Boutique"]
  imageQuery: string;            // Clean English search query for /api/media
  imageUrl: string;              // Guaranteed non-empty image URL (real photo or fallback)
  rating?: number;               // e.g. 4.8
}

export interface TripStop {
  id: string;
  order: number;                 // 1, 2, 3...
  city: string;
  country: string;
  regionLabel: string;           // e.g. "Algarve Coast, Portugal"
  lat: number;
  lng: number;
  nights: number;
  dayRange: string;              // e.g. "Days 1–3"
  summary: string;               // 2-sentence atmospheric intro
  heroImageQuery: string;
  heroImageUrl: string;
  transportFromPrevious: {
    mode: 'flight' | 'train' | 'ferry' | 'car';
    durationLabel: string;       // e.g. "2h 30m flight"
    estimatedCostEur: number;
  };
  lodging: PlaceCardItem[];      // 1-2 stays per stop
  food: PlaceCardItem[];         // 2-3 food/drink spots per stop
  activities: PlaceCardItem[];   // 2-3 activities per stop
}

export interface BudgetBreakdown {
  transportEur: number;
  lodgingEur: number;
  foodEur: number;
  activitiesEur: number;
  totalEur: number;
  maxBudgetEur: number;
}

export interface TripPlan {
  id: string;
  title: string;                 // e.g. "Atlantic Cliffs & Hidden Taverns"
  subtitle: string;              // e.g. "7-day coastal escape from Linz"
  vibeSummary: string;           // 1-2 sentences explaining how this matches their answers
  origin: StartLocation;
  isRoundtrip: boolean;
  returnTransport?: {
    mode: 'flight' | 'train' | 'ferry' | 'car';
    durationLabel: string;
    estimatedCostEur: number;
  };
  durationDays: number;
  stops: TripStop[];             // 2 to 4 stops
  budget: BudgetBreakdown;
  postcardPrompt: string;        // Prompt for /api/postcard AI cover art
  postcardImageUrl?: string;     // Populated async by /api/postcard or fallback
  generatedAt: string;           // ISO timestamp
  source: 'ai' | 'fallback';
}

export type AppPhase = 'onboarding' | 'spinning' | 'exploring';

export interface GlobeStageProps {
  phase: AppPhase;
  origin: StartLocation | null;
  trip: TripPlan | null;
  activeStopIndex: number;       // -1 = overview, 0..stops.length-1 = focused stop
  isPlayingRoute: boolean;
  onSelectStop: (index: number) => void;
  onRoutePlaybackEnd?: () => void;
}

export interface OnboardingWizardProps {
  initialRequest?: Partial<TripRequest>;
  isSubmitting: boolean;
  onSubmit: (request: TripRequest) => void;
  onOriginPreviewChange?: (origin: StartLocation) => void;
}

export interface JourneyExplorerProps {
  trip: TripPlan;
  activeStopIndex: number;
  isPlayingRoute: boolean;
  isRegenerating: boolean;
  savedTrips: TripPlan[];
  isCurrentTripLiked: boolean;
  onSelectStop: (index: number) => void;
  onTogglePlayRoute: () => void;
  onRegenerate: () => void;
  onToggleLike: (trip: TripPlan) => void;
  onSelectSavedTrip: (trip: TripPlan) => void;
  onRemoveSavedTrip: (tripId: string) => void;
  onEditPreferences: () => void;
}
