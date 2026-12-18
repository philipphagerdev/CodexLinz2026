import type { StartLocation, TripPlan } from '@/types/trip';

export const DEFAULT_ORIGIN: StartLocation = {
  name: 'Linz, Austria',
  country: 'Austria',
  lat: 48.3069,
  lng: 14.2858,
};

export const MOCK_TRIPS: TripPlan[] = [
  {
    id: 'mock-atlantic-cliffs',
    title: 'Atlantic Cliffs & Golden Coves',
    subtitle: '7-day coastal & culinary roundtrip from Linz',
    vibeSummary:
      'Matched to your love for dramatic beaches, secret coves, and relaxed evening dining — pairing Portugal’s limestone coast with sunlit Andalusian courtyards.',
    origin: DEFAULT_ORIGIN,
    isRoundtrip: true,
    returnTransport: {
      mode: 'flight',
      durationLabel: '2h 55m direct flight',
      estimatedCostEur: 125,
    },
    durationDays: 7,
    stops: [
      {
        id: 'stop-lagos',
        order: 1,
        city: 'Lagos',
        country: 'Portugal',
        regionLabel: 'Algarve Coast, Portugal',
        lat: 37.1028,
        lng: -8.673,
        nights: 3,
        dayRange: 'Days 1–3',
        summary:
          'Golden sea arches, secret turquoise grottoes, and whitewashed old-town alleys perfumed with grilled sardines.',
        heroImageQuery: 'Lagos Portugal Ponta da Piedade sea cliffs',
        heroImageUrl:
          'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1200&q=80',
        transportFromPrevious: {
          mode: 'flight',
          durationLabel: '3h 10m flight + coastal transfer',
          estimatedCostEur: 145,
        },
        lodging: [
          {
            id: 'lodging-lagos-1',
            name: 'Casa Mãe Boutique Retreat',
            category: 'lodging',
            tagline: 'Minimalist whitewashed sanctuary tucked inside Lagos’ historic walls.',
            description:
              'Sun-drenched courtyard suites with handmade Portuguese tiles and an organic farm-to-table pool deck. Walk to Praia Dona Ana in ten minutes.',
            estimatedCostEur: 285,
            dayNumber: 1,
            timeOfDay: 'Overnight',
            vibeTags: ['Boutique', 'Pool Courtyard', 'Old Town'],
            imageQuery: 'Mediterranean whitewashed boutique hotel pool',
            imageUrl:
              'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=900&q=80',
            rating: 4.9,
          },
        ],
        food: [
          {
            id: 'food-lagos-1',
            name: 'Tasca do Kiko',
            category: 'food',
            tagline: 'Modern petiscos and charred Atlantic octopus overlooking the marina.',
            description:
              'Order the razor clams with garlic-cilantro butter and pair with chilled Vinho Verde at sunset. Casual buzzing terrace loved by locals.',
            estimatedCostEur: 38,
            dayNumber: 1,
            timeOfDay: 'Evening',
            vibeTags: ['Seafood', 'Local Gem', 'Sunset'],
            imageQuery: 'Portuguese grilled seafood tapas dinner',
            imageUrl:
              'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=900&q=80',
            rating: 4.8,
          },
          {
            id: 'food-lagos-2',
            name: 'Padaria Central Pastéis',
            category: 'food',
            tagline: 'Warm flaky pastéis de nata straight from the brick oven.',
            description:
              'Grab a double espresso and caramelized custard tarts before heading down to the cliffs. Unbeatable value in a 1950s neighborhood bakery.',
            estimatedCostEur: 12,
            dayNumber: 2,
            timeOfDay: 'Morning',
            vibeTags: ['Bakery', 'Street Food', 'Coffee'],
            imageQuery: 'Pastel de nata Portuguese custard tart coffee',
            imageUrl:
              'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=900&q=80',
            rating: 4.7,
          },
        ],
        activities: [
          {
            id: 'act-lagos-1',
            name: 'Sunrise Sea-Kayak Through Ponta da Piedade',
            category: 'activity',
            tagline: 'Paddle straight through glowing sandstone sea caves before the crowds.',
            description:
              'A local guide leads you across glassy morning water into hidden grottoes and secluded pocket beaches reachable only by kayak.',
            estimatedCostEur: 45,
            dayNumber: 2,
            timeOfDay: 'Morning',
            vibeTags: ['Adventure', 'Ocean Caves', 'Guided'],
            imageQuery: 'Sea kayaking coastal rock arches turquoise water',
            imageUrl:
              'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80',
            rating: 4.9,
          },
          {
            id: 'act-lagos-2',
            name: 'Golden Hour Cliff Walk to Praia do Camilo',
            category: 'activity',
            tagline: 'Wooden boardwalks above dramatic ochre cliffs and Atlantic swells.',
            description:
              'Descend the iconic 200-step timber staircase into a sheltered cove and watch the sky turn amber over the horizon.',
            estimatedCostEur: 0,
            dayNumber: 2,
            timeOfDay: 'Afternoon',
            vibeTags: ['Scenic', 'Free', 'Sunset'],
            imageQuery: 'Algarve golden cliffside beach sunset staircase',
            imageUrl:
              'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
            rating: 4.9,
          },
        ],
      },
      {
        id: 'stop-seville',
        order: 2,
        city: 'Seville',
        country: 'Spain',
        regionLabel: 'Andalusia, Spain',
        lat: 37.3891,
        lng: -5.9845,
        nights: 2,
        dayRange: 'Days 4–5',
        summary:
          'Orange-blossom plazas, Mudéjar palaces, and late-night tapas bars humming with acoustic flamenco.',
        heroImageQuery: 'Seville Plaza de Espana golden hour architecture',
        heroImageUrl:
          'https://images.unsplash.com/photo-1558642084-fd07fae5282e?auto=format&fit=crop&w=1200&q=80',
        transportFromPrevious: {
          mode: 'car',
          durationLabel: '2h 45m scenic cross-border shuttle',
          estimatedCostEur: 42,
        },
        lodging: [
          {
            id: 'lodging-seville-1',
            name: 'Palacio Alcázar Loft Suites',
            category: 'lodging',
            tagline: 'Restored 19th-century townhouse with a rooftop plunge pool.',
            description:
              'Tucked inside quiet Barrio Santa Cruz with wrought-iron balconies overlooking tiled courtyards and direct views of La Giralda tower.',
            estimatedCostEur: 210,
            dayNumber: 4,
            timeOfDay: 'Overnight',
            vibeTags: ['Historic', 'Rooftop View', 'Central'],
            imageQuery: 'Andalusian courtyard boutique hotel Seville',
            imageUrl:
              'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80',
            rating: 4.8,
          },
        ],
        food: [
          {
            id: 'food-seville-1',
            name: 'El Rinconcillo Tapas Crawl',
            category: 'food',
            tagline: 'Seville’s oldest tapas tavern where bartenders chalk your tab on the wood.',
            description:
              'Stand shoulder-to-shoulder with locals over spinach with chickpeas, jamón ibérico, and chilled dry sherry.',
            estimatedCostEur: 32,
            dayNumber: 4,
            timeOfDay: 'Evening',
            vibeTags: ['Tapas', 'Historic', 'Authentic'],
            imageQuery: 'Spanish tapas plates jamon wine bar',
            imageUrl:
              'https://images.unsplash.com/photo-1515443961218-a51367888e4b?auto=format&fit=crop&w=900&q=80',
            rating: 4.7,
          },
          {
            id: 'food-seville-2',
            name: 'Mercado de Triana Riverside Lunch',
            category: 'food',
            tagline: 'Freshly fried pescaito and artisan cheeses above Roman ruins.',
            description:
              'Cross the Isabel II Bridge into lively Triana and sample small plates from three independent market stalls.',
            estimatedCostEur: 24,
            dayNumber: 5,
            timeOfDay: 'Afternoon',
            vibeTags: ['Market', 'Street Food', 'Riverside'],
            imageQuery: 'Spanish food market stalls vibrant tapas',
            imageUrl:
              'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80',
            rating: 4.8,
          },
        ],
        activities: [
          {
            id: 'act-seville-1',
            name: 'Real Alcázar Courtyard & Gardens',
            category: 'activity',
            tagline: 'Intricate Moorish tilework, peacock gardens, and echoing archways.',
            description:
              'Book the first morning entry to wander the Patio de las Doncellas in peaceful golden light.',
            estimatedCostEur: 19,
            dayNumber: 4,
            timeOfDay: 'Morning',
            vibeTags: ['Architecture', 'Iconic', 'Gardens'],
            imageQuery: 'Real Alcazar Seville Moorish arches courtyard',
            imageUrl:
              'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=900&q=80',
            rating: 4.9,
          },
          {
            id: 'act-seville-2',
            name: 'Intimate Triana Flamenco Tablao',
            category: 'activity',
            tagline: 'Raw unamplified acoustic guitar and footwork in a 40-seat cellar.',
            description:
              'Skip the tourist dinner shows for an authentic late-evening performance in flamenco’s historic birthplace.',
            estimatedCostEur: 28,
            dayNumber: 5,
            timeOfDay: 'Night',
            vibeTags: ['Culture', 'Live Music', 'Nightlife'],
            imageQuery: 'Flamenco acoustic guitar warm candlelit stage Spain',
            imageUrl:
              'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
            rating: 4.9,
          },
        ],
      },
      {
        id: 'stop-cadiz',
        order: 3,
        city: 'Cádiz',
        country: 'Spain',
        regionLabel: 'Costa de la Luz, Spain',
        lat: 36.5271,
        lng: -6.2886,
        nights: 1,
        dayRange: 'Days 6–7',
        summary:
          'An ancient peninsula wrapped in sea walls, Havana-style pastel facades, and breezy sunset promenades.',
        heroImageQuery: 'Cadiz Spain coastal cathedral ocean promenade sunset',
        heroImageUrl:
          'https://images.unsplash.com/photo-1559628233-100c798642d4?auto=format&fit=crop&w=1200&q=80',
        transportFromPrevious: {
          mode: 'train',
          durationLabel: '1h 35m Renfe coastal train',
          estimatedCostEur: 22,
        },
        lodging: [
          {
            id: 'lodging-cadiz-1',
            name: 'La Caleta Sea-Breeze Boutique',
            category: 'lodging',
            tagline: 'Airy Atlantic-facing rooms steps from Cádiz’s iconic crescent beach.',
            description:
              'Fall asleep to waves rolling against Castillo de San Sebastián and wake to a rooftop terrace breakfast.',
            estimatedCostEur: 115,
            dayNumber: 6,
            timeOfDay: 'Overnight',
            vibeTags: ['Beachfront', 'Quiet', 'Ocean Breeze'],
            imageQuery: 'Coastal boutique hotel bedroom sunlit balcony',
            imageUrl:
              'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=900&q=80',
            rating: 4.8,
          },
        ],
        food: [
          {
            id: 'food-cadiz-1',
            name: 'Freiduría Las Flores',
            category: 'food',
            tagline: 'Paper cones of crisp sea-salted shrimp fritters eaten on the plaza.',
            description:
              'Order tortillitas de camarones and stroll straight toward the ocean wall before sunset.',
            estimatedCostEur: 18,
            dayNumber: 6,
            timeOfDay: 'Evening',
            vibeTags: ['Street Food', 'Classic', 'Budget'],
            imageQuery: 'Crispy Mediterranean fried seafood lemon cone',
            imageUrl:
              'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=900&q=80',
            rating: 4.8,
          },
        ],
        activities: [
          {
            id: 'act-cadiz-1',
            name: 'Torre Tavira Camera Obscura & Rooftop Panorama',
            category: 'activity',
            tagline: '360° live optical projection of Cádiz’s watchtowers and turquoise bay.',
            description:
              'Climb the 18th-century merchant watchtower for sweeping Atlantic views before your final evening swim at Playa de la Caleta.',
            estimatedCostEur: 10,
            dayNumber: 6,
            timeOfDay: 'Afternoon',
            vibeTags: ['Hidden Gem', 'Views', 'History'],
            imageQuery: 'Mediterranean coastal rooftops golden cathedral dome',
            imageUrl:
              'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=900&q=80',
            rating: 4.8,
          },
        ],
      },
    ],
    budget: {
      transportEur: 334,
      lodgingEur: 610,
      foodEur: 124,
      activitiesEur: 102,
      totalEur: 1170,
      maxBudgetEur: 1500,
    },
    postcardPrompt:
      'Editorial travel postcard illustration of golden Atlantic sea cliffs in Lagos Portugal and glowing Moorish arches of Seville at twilight, midnight blue and amber luxury palette, crisp clean composition, no text',
    postcardImageUrl:
      'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1200&q=80',
    generatedAt: new Date().toISOString(),
    source: 'fallback',
  },
  {
    id: 'mock-alpine-emerald',
    title: 'Dolomite Spires & Emerald Lakes',
    subtitle: '5-day alpine adventure from Linz',
    vibeSummary:
      'Crafted for crisp mountain ridges, high-energy trail mornings, and hearty alpine huts — sweeping from Slovenia’s Julian Alps into Italy’s Dolomites.',
    origin: DEFAULT_ORIGIN,
    isRoundtrip: false,
    durationDays: 5,
    stops: [
      {
        id: 'stop-bled',
        order: 1,
        city: 'Lake Bled',
        country: 'Slovenia',
        regionLabel: 'Julian Alps, Slovenia',
        lat: 46.3683,
        lng: 14.1146,
        nights: 2,
        dayRange: 'Days 1–2',
        summary:
          'Glacial emerald water ringed by alpine peaks, dramatic limestone gorges, and candlelit lakeside pastries.',
        heroImageQuery: 'Lake Bled Slovenia mountains sunrise reflection',
        heroImageUrl:
          'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1200&q=80',
        transportFromPrevious: {
          mode: 'train',
          durationLabel: '3h 40m alpine scenic rail',
          estimatedCostEur: 48,
        },
        lodging: [
          {
            id: 'lodging-bled-1',
            name: 'Vila Alpina Timber Lodge',
            category: 'lodging',
            tagline: 'Warm cedar chalet with panoramic alpine balconies and private sauna.',
            description:
              'Wake up to mist drifting off the lake and unwind in a Finnish barrel sauna after your ridge hike.',
            estimatedCostEur: 220,
            dayNumber: 1,
            timeOfDay: 'Overnight',
            vibeTags: ['Alpine Chalet', 'Sauna', 'Mountain View'],
            imageQuery: 'Modern wooden alpine chalet hotel mountains',
            imageUrl:
              'https://images.unsplash.com/photo-1518733057094-95b53143d2a7?auto=format&fit=crop&w=900&q=80',
            rating: 4.9,
          },
        ],
        food: [
          {
            id: 'food-bled-1',
            name: 'Oštarija Peglez’n',
            category: 'food',
            tagline: 'Fresh Soča river trout and wild mushroom risotto by the shore.',
            description:
              'Rustic wooden beams, generous Slovenian mountain portions, and local Goriška Brda white wine.',
            estimatedCostEur: 34,
            dayNumber: 1,
            timeOfDay: 'Evening',
            vibeTags: ['Alpine', 'Local Wine', 'Cozy'],
            imageQuery: 'Grilled trout alpine restaurant rustic dish',
            imageUrl:
              'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80',
            rating: 4.8,
          },
        ],
        activities: [
          {
            id: 'act-bled-1',
            name: 'Ojstrica Sunrise Ridge Hike & Vintgar Gorge',
            category: 'activity',
            tagline: 'Two iconic alpine views in one crisp energetic morning.',
            description:
              'Catch sunrise from the wooden bench overlooking Lake Bled, then walk the cantilevered boardwalks above roaring turquoise rapids.',
            estimatedCostEur: 15,
            dayNumber: 2,
            timeOfDay: 'Morning',
            vibeTags: ['Hiking', 'Sunrise', 'Adventure'],
            imageQuery: 'Alpine mountain lake sunrise overlook trail',
            imageUrl:
              'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80',
            rating: 4.9,
          },
        ],
      },
      {
        id: 'stop-cortina',
        order: 2,
        city: 'Cortina d’Ampezzo',
        country: 'Italy',
        regionLabel: 'Dolomites, Italy',
        lat: 46.5405,
        lng: 12.1357,
        nights: 2,
        dayRange: 'Days 3–5',
        summary:
          'Jagged pale-pink limestone spires, high-altitude cable cars, and Ladin mountain rifugios.',
        heroImageQuery: 'Dolomites Italy jagged mountain peaks golden sunset',
        heroImageUrl:
          'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
        transportFromPrevious: {
          mode: 'car',
          durationLabel: '2h 30m mountain pass transfer',
          estimatedCostEur: 65,
        },
        lodging: [
          {
            id: 'lodging-cortina-1',
            name: 'Rifugio & Boutique Hotel Ampezzo',
            category: 'lodging',
            tagline: 'Design-forward Dolomite lodge glowing against the Tofane peaks.',
            description:
              'Wool throws, roaring hearth fires, and hearty South Tyrolean breakfasts to fuel full days on the ridge.',
            estimatedCostEur: 260,
            dayNumber: 3,
            timeOfDay: 'Overnight',
            vibeTags: ['Design Lodge', 'Peaks', 'Cozy'],
            imageQuery: 'Luxury mountain hotel fireplace alpine view',
            imageUrl:
              'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=80',
            rating: 4.8,
          },
        ],
        food: [
          {
            id: 'food-cortina-1',
            name: 'Rifugio Lagazuoi Sunset Polenta & Casunziei',
            category: 'food',
            tagline: 'Handmade beetroot ravioli served at 2,752 meters above sea level.',
            description:
              'Dine on the high-altitude panoramic terrace as alpenglow paints the surrounding peaks crimson.',
            estimatedCostEur: 36,
            dayNumber: 3,
            timeOfDay: 'Evening',
            vibeTags: ['Mountain Hut', 'Italian', 'Epic View'],
            imageQuery: 'Italian pasta mountain hut alpine dining view',
            imageUrl:
              'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=900&q=80',
            rating: 4.9,
          },
        ],
        activities: [
          {
            id: 'act-cortina-1',
            name: 'Tre Cime di Lavaredo Circuit Trail',
            category: 'activity',
            tagline: 'Circle the three towering monolithic spires of the Dolomites.',
            description:
              'An unforgettable 10km high-alpine loop passing dramatic scree slopes, alpine lakes, and sunlit rifugios.',
            estimatedCostEur: 30,
            dayNumber: 4,
            timeOfDay: 'Morning',
            vibeTags: ['Iconic Hike', 'Mountains', 'Photography'],
            imageQuery: 'Tre Cime di Lavaredo Dolomites hiking trail',
            imageUrl:
              'https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=900&q=80',
            rating: 5.0,
          },
        ],
      },
    ],
    budget: {
      transportEur: 113,
      lodgingEur: 480,
      foodEur: 120,
      activitiesEur: 85,
      totalEur: 798,
      maxBudgetEur: 1100,
    },
    postcardPrompt:
      'Cinematic travel poster of glowing Dolomite limestone spires and emerald Lake Bled at dusk, deep navy and warm gold tones, atmospheric luxury travel art, no text',
    postcardImageUrl:
      'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=80',
    generatedAt: new Date().toISOString(),
    source: 'fallback',
  },
];
