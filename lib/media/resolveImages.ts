import type { TripPlan, PlaceCardItem } from '@/types/trip';

type Category = PlaceCardItem['category'] | 'destination';
type Picture = { imageUrl: string; source: 'pexels' | 'wikimedia' | 'fallback' };
const cache = new Map<string, { expires: number; value: Promise<Picture> }>();

const USER_AGENT =
  'AtlasSpin/1.0 (https://github.com/philipphagerdev/CodexLinz2026)';

function local(q: string, category: Category): Picture {
  const name =
    category !== 'destination'
      ? category
      : /mountain|alpine|alps|lake|peak|trail|hallstatt|salzburg|bled|dolomit/i.test(q)
        ? 'mountain'
        : /coast|beach|cliff|ocean|lagoon|bay|seaside|cove|island|santorini|milos|lagos/i.test(q)
          ? 'beach'
          : 'city';
  return { imageUrl: '/images/fallbacks/' + name + '.jpg', source: 'fallback' };
}

async function pexels(q: string, signal: AbortSignal) {
  const params = new URLSearchParams({ query: q, per_page: '3', orientation: 'landscape' });
  const res = await fetch('https://api.pexels.com/v1/search?' + params, {
    headers: { Authorization: process.env.PEXELS_API_KEY! },
    signal,
  });
  if (!res.ok) return;
  const candidate = (await res.json()).photos?.[0]?.src?.medium as unknown;
  if (typeof candidate === 'string' && candidate.startsWith('https://images.pexels.com/')) {
    return candidate;
  }
}

async function wikipediaCityLead(q: string, signal: AbortSignal) {
  // Extract primary city/place name (first 2 words or before comma) for iconic Wikipedia lead photos
  const cleanTitle = q.split(',')[0].trim();
  if (!cleanTitle) return;
  const res = await fetch(
    'https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(cleanTitle),
    {
      signal,
      redirect: 'follow',
      headers: { 'User-Agent': USER_AGENT },
    }
  );
  if (!res.ok) return;
  const data = (await res.json()) as {
    thumbnail?: { source?: string };
    originalimage?: { source?: string };
  };
  const thumb = data.thumbnail?.source;
  if (
    typeof thumb === 'string' &&
    thumb.startsWith('https://upload.wikimedia.org/') &&
    !/flag|logo|map|coat_of_arms|locator|\.svg/i.test(thumb)
  ) {
    return thumb.replace(/\/\d+px-/, '/960px-');
  }
}

async function commons(q: string, signal: AbortSignal) {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: '6',
    gsrsearch: q,
    prop: 'imageinfo',
    iiprop: 'url|mime',
    iiurlwidth: '800',
    format: 'json',
    formatversion: '2',
    origin: '*',
  });
  const res = await fetch('https://commons.wikimedia.org/w/api.php?' + params, {
    signal,
    headers: { 'User-Agent': USER_AGENT },
  });
  if (!res.ok) return;
  const pages = ((await res.json()).query?.pages ?? []) as Array<{
    title?: string;
    imageinfo?: Array<{ mime?: string; thumburl?: string; url?: string }>;
  }>;
  for (const page of pages) {
    const info = page.imageinfo?.[0];
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(info?.mime ?? '') ||
      /flag|logo|map\b|coat of arms|diagram|locator|plan\b|chart/i.test(page.title ?? '')
    ) {
      continue;
    }
    const candidate = info?.thumburl ?? info?.url;
    if (typeof candidate === 'string' && candidate.startsWith('https://upload.wikimedia.org/')) {
      return candidate;
    }
  }
}

async function lookup(q: string, category: Category, timeout: number): Promise<Picture> {
  const signal = AbortSignal.timeout(timeout);
  if (process.env.PEXELS_API_KEY) {
    const url = await pexels(q, AbortSignal.any([signal, AbortSignal.timeout(1100)])).catch(
      () => undefined,
    );
    if (url) return { imageUrl: url, source: 'pexels' };
  }
  if (category === 'destination') {
    const wikiUrl = await wikipediaCityLead(
      q,
      AbortSignal.any([signal, AbortSignal.timeout(1100)])
    ).catch(() => undefined);
    if (wikiUrl) return { imageUrl: wikiUrl, source: 'wikimedia' };
  }
  const url = await commons(q, signal).catch(() => undefined);
  return url ? { imageUrl: url, source: 'wikimedia' } : local(q, category);
}

export function resolveImage(query: string, category: Category, timeout = 3200) {
  const q = query.trim().toLowerCase().replace(/\s+/g, ' ');
  const key = category + ':' + q;
  const hit = cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value;
  if (cache.size >= 512) cache.delete(cache.keys().next().value!);
  const entry = { expires: Date.now() + 3600000, value: lookup(q, category, timeout) };
  cache.set(key, entry);
  entry.value.then((p) => {
    if (p.source === 'fallback') entry.expires = Date.now() + 30000;
  });
  return entry.value;
}

export async function enrich(trip: TripPlan, timeout: number) {
  await Promise.all(
    trip.stops.map(async (stop) => {
      const heroQuery = stop.heroImageQuery || `${stop.city} ${stop.country}`;
      const hero = resolveImage(stop.city, 'destination', timeout).then((pic) =>
        pic.source === 'fallback' ? resolveImage(heroQuery, 'destination', timeout) : pic
      );
      const cards = [...stop.lodging, ...stop.food, ...stop.activities];
      await Promise.allSettled(
        cards.map(async (card) => {
          card.imageUrl = local(card.imageQuery, card.category).imageUrl;
          card.imageUrl = (await resolveImage(card.imageQuery, card.category, timeout)).imageUrl;
        }),
      );
      stop.heroImageUrl = (await hero).imageUrl;
    }),
  );
}
