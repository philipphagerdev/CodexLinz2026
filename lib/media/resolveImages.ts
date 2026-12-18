import type { TripPlan, PlaceCardItem } from '@/types/trip';

type Category = PlaceCardItem['category'] | 'destination';
type Picture = { imageUrl: string; source: 'pexels' | 'wikimedia' | 'fallback' };
const cache = new Map<string, { expires: number; value: Promise<Picture> }>();

function local(q: string, category: Category): Picture {
  const name =
    category !== 'destination'
      ? category
      : /mountain|alpine|alps|lake|peak|trail|hallstatt|salzburg|bled/i.test(q)
        ? 'mountain'
        : /coast|beach|cliff|ocean|lagoon|bay|seaside|cove|island/i.test(q)
          ? 'beach'
          : 'city';
  return { imageUrl: '/images/fallbacks/' + name + '.jpg', source: 'fallback' };
}

async function verified(url: unknown, host: string, signal: AbortSignal) {
  if (typeof url !== 'string' || !url.startsWith('https://' + host + '/')) return;
  const response = await fetch(url, { method: 'HEAD', signal, redirect: 'error' });
  if (response.ok && /^image\/(jpeg|png|webp)\b/i.test(response.headers.get('content-type') ?? ''))
    return url;
}

async function pexels(q: string, signal: AbortSignal) {
  const params = new URLSearchParams({ query: q, per_page: '3', orientation: 'landscape' });
  const res = await fetch('https://api.pexels.com/v1/search?' + params, {
    headers: { Authorization: process.env.PEXELS_API_KEY! },
    signal,
  });
  if (res.ok)
    return verified((await res.json()).photos?.[0]?.src?.medium, 'images.pexels.com', signal);
}

async function commons(q: string, signal: AbortSignal) {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrnamespace: '6',
    gsrlimit: '5',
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
    headers: { 'User-Agent': 'AtlasSpin/1.0 (https://github.com/philipphagerdev/CodexLinz2026)' },
  });
  if (!res.ok) return;
  for (const page of (await res.json()).query?.pages ?? []) {
    const info = page.imageinfo?.[0];
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(info?.mime) ||
      /flag|logo|map\b|coat of arms|diagram/i.test(page.title)
    )
      continue;
    const url = await verified(info.thumburl ?? info.url, 'upload.wikimedia.org', signal).catch(
      () => undefined,
    );
    if (url) return url;
  }
}

async function lookup(q: string, category: Category, timeout: number): Promise<Picture> {
  const signal = AbortSignal.timeout(timeout);
  if (process.env.PEXELS_API_KEY) {
    const url = await pexels(q, AbortSignal.any([signal, AbortSignal.timeout(850)])).catch(
      () => undefined,
    );
    if (url) return { imageUrl: url, source: 'pexels' };
  }
  const url = await commons(q, signal).catch(() => undefined);
  return url ? { imageUrl: url, source: 'wikimedia' } : local(q, category);
}

export function resolveImage(query: string, category: Category, timeout = 3500) {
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
      const hero = resolveImage(stop.heroImageQuery, 'destination', timeout);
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
