import type { TripRequest } from '@/types/trip';
import { affinity, allowed, km, stopCount } from './promptBuilder';
import type { Draft, Stop } from './schema';

type Town = [string, string, number, number, string, string, string, string, string];
type Route = { title: string; theme: string; scores: number[]; towns: Town[] };
const routes: Route[] = [
  {
    title: 'Salt air and charcoal grills',
    theme: 'Atlantic beaches and market kitchens',
    scores: [5, 35, 15, 45, 35],
    towns: [
      [
        'Lagos',
        'Portugal',
        37.103,
        -8.673,
        'Old town guesthouse',
        'Grilled sardines',
        'Almond tart',
        'Ponta da Piedade cliffs',
        'Praia do Camilo beach',
      ],
      [
        'Faro',
        'Portugal',
        37.019,
        -7.93,
        'Marina inn',
        'Clam cataplana',
        'Fig cakes',
        'Ria Formosa lagoon',
        'Arco da Vila',
      ],
      [
        'Seville',
        'Spain',
        37.389,
        -5.984,
        'Triana courtyard rooms',
        'Spinach and chickpea tapas',
        'Salmorejo',
        'Triana market',
        'Real Alcázar gardens',
      ],
      [
        'Cádiz',
        'Spain',
        36.527,
        -6.289,
        'La Viña pension',
        'Shrimp fritters',
        'Fried anchovies',
        'La Caleta beach',
        'Tavira Tower',
      ],
    ],
  },
  {
    title: 'Limestone peaks and glacial lakes',
    theme: 'Alpine hikes and lake views',
    scores: [98, 90, 35, 55, 80],
    towns: [
      [
        'Salzburg',
        'Austria',
        47.81,
        13.055,
        'Altstadt inn',
        'Kasnocken',
        'Salzburger Nockerl',
        'Kapuzinerberg trail',
        'Hohensalzburg Fortress',
      ],
      [
        'Hallstatt',
        'Austria',
        47.562,
        13.649,
        'Lakeside chalet',
        'Lake trout',
        'Apple strudel',
        'Hallstatt lake shore',
        'Market Square',
      ],
      [
        'Villach',
        'Austria',
        46.615,
        13.85,
        'Drau riverside inn',
        'Carinthian cheese dumplings',
        'Reindling cake',
        'Drau cycle path',
        'Dobratsch nature park',
      ],
      [
        'Bled',
        'Slovenia',
        46.369,
        14.114,
        'Lakeside lodge',
        'Buckwheat žganci',
        'Bled cream cake',
        'Ojstrica viewpoint',
        'Bled Castle',
      ],
    ],
  },
  {
    title: 'Stone lanes and river crossings',
    theme: 'Quiet courtyards and Balkan heritage',
    scores: [55, 50, 25, 5, 50],
    towns: [
      [
        'Sarajevo',
        'Bosnia and Herzegovina',
        43.856,
        18.413,
        'Baščaršija guesthouse',
        'Burek',
        'Bosnian coffee',
        'Copper Street',
        'Yellow Fortress',
      ],
      [
        'Mostar',
        'Bosnia and Herzegovina',
        43.343,
        17.808,
        'Neretva stone house',
        'Ćevapi',
        'Hurmašice',
        'Stari Most bridge',
        'Old bazaar',
      ],
      [
        'Trebinje',
        'Bosnia and Herzegovina',
        42.711,
        18.343,
        'Old town pension',
        'Herzegovinian cheese',
        'Honey fritters',
        'Arslanagić Bridge',
        'Plane tree square',
      ],
      [
        'Kotor',
        'Montenegro',
        42.425,
        18.771,
        'Bay window rooms',
        'Black risotto',
        'Kotor cream pie',
        'Kotor city walls',
        'Maritime Museum',
      ],
    ],
  },
  {
    title: 'Marble terraces and lemon groves',
    theme: 'Italian landmarks and elegant dining',
    scores: [15, 20, 98, 95, 25],
    towns: [
      [
        'Naples',
        'Italy',
        40.852,
        14.268,
        'Chiaia boutique hotel',
        'Margherita pizza',
        'Sfogliatella',
        'Castel dell’Ovo waterfront',
        'Sansevero Chapel',
      ],
      [
        'Sorrento',
        'Italy',
        40.626,
        14.376,
        'Clifftop villa',
        'Gnocchi alla sorrentina',
        'Lemon delight',
        'Marina Grande',
        'Villa Comunale terrace',
      ],
      [
        'Positano',
        'Italy',
        40.629,
        14.485,
        'Seaview suite',
        'Seafood scialatielli',
        'Lemon sorbet',
        'Fornillo beach',
        'Santa Maria Assunta',
      ],
      [
        'Amalfi',
        'Italy',
        40.634,
        14.602,
        'Lemon garden retreat',
        'Anchovy spaghetti',
        'Chocolate aubergine',
        'Amalfi Cathedral',
        'Paper Museum',
      ],
    ],
  },
];

function makeStop(town: Town, route: Route, r: TripRequest): Stop {
  const [city, country, lat, lng, stay, lunch, dinner, first, second] = town;
  const { dining, energy, pace } = r.preferences;
  function card(name: string, cost: number, tag: string, detail: string) {
    return {
      name,
      estimatedCostEur: Math.round(cost),
      vibeTags: [city, tag],
      imageQuery: name + ' ' + city,
      description: name + ' in ' + city + '. ' + detail,
    };
  }
  return {
    city,
    country,
    lat,
    lng,
    regionLabel: city + ', ' + country,
    summary: `Start at ${first} and follow the local rhythm toward ${second}. Leave room for ${dinner}.`,
    heroImageQuery: city + ' ' + first + ' panorama',
    lodging: [card(stay, 55 + route.scores[2], 'Stay', `Use this area as a base for ${first}.`)],
    food: [
      card(
        lunch,
        8 + dining * 0.24,
        'Local',
        `Try it at a ${dining > 60 ? 'specialist restaurant' : 'neighborhood counter'} near ${first}.`,
      ),
      card(
        dinner,
        6 + dining * 0.15,
        'Regional',
        `Look for the local version after visiting ${second}.`,
      ),
    ],
    activities: [
      card(
        first,
        0,
        'Explore',
        energy > 60
          ? 'Walk the longer approach before the crowds arrive.'
          : 'Take a quiet morning here with a coffee break.',
      ),
      card(
        second,
        16,
        'Culture',
        pace > 60
          ? 'Pair this visit with a walk through the surrounding streets.'
          : 'Set aside an unhurried afternoon for this stop.',
      ),
    ],
  };
}

export function fallback(r: TripRequest): Draft | undefined {
  const count = stopCount(r.durationDays);
  const options = routes
    .map((route) => {
      const towns = route.towns.filter(([city, country]) => allowed(r, city, country));
      const distance = ([, , lat, lng]: Town) => km(r.origin, { lat, lng });
      if (towns.length && distance(towns[0]) > distance(towns[towns.length - 1])) towns.reverse();
      const score =
        affinity(r, route.title, route.scores) +
        (towns.length
          ? distance(towns[0]) / (r.durationDays <= 4 || r.budgetEur < 900 ? 5 : 40)
          : Infinity) +
        (towns.length < 4 ? 500 : 0);
      return { route, towns, score };
    })
    .filter((x) => x.towns.length >= 2)
    .sort((a, b) => a.score - b.score);
  if (!options.length) return;
  const { route, towns } = options.find((x) => x.towns.length >= count) ?? options[0];
  const stops = towns.slice(0, count).map((t) => makeStop(t, route, r));
  return {
    title: route.title,
    stops,
    vibeSummary: `${route.theme} at a ${r.preferences.pace > 60 ? 'brisk' : 'relaxed'} pace. Costs are illustrative estimates.`,
    postcardPrompt:
      'Vintage screen print, ' +
      route.theme +
      ', featuring ' +
      stops.map((s) => s.activities[0].name).join(' and '),
  };
}
