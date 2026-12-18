// Run with the dev server running and provider keys unset: node lib/ai/smoke.mjs
import assert from 'node:assert/strict';
const base = process.env.TEST_BASE_URL ?? 'http://127.0.0.1:3000';
const post = (path, body) =>
  fetch(base + '/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
const excludeDestinations = [];
const images = new Set();
for (const durationDays of [7, 7, 9, 2]) {
  const isRoundtrip = excludeDestinations.length % 2 === 0;
  const response = await post('generate-trip', {
    durationDays,
    isRoundtrip,
    origin: { name: 'Linz, Austria', country: 'Austria', lat: 48.31, lng: 14.29 },
    budgetEur: 300,
    preferences: { terrain: 70, energy: 50, dining: 40, discovery: 10, pace: 30 },
    randomSeed: 'demo',
    excludeDestinations,
  });
  assert.equal(response.status, 200);
  const trip = await response.json();
  assert.equal(trip.source, 'fallback');
  assert.equal(Boolean(trip.returnTransport), isRoundtrip);
  assert.equal(trip.stops.length, durationDays < 5 ? 2 : durationDays < 9 ? 3 : 4);
  assert.equal(
    trip.stops.reduce((n, s) => n + s.nights, 0),
    durationDays - 1,
  );
  let cost = trip.returnTransport?.estimatedCostEur ?? 0;
  for (const s of trip.stops) {
    assert(!excludeDestinations.includes(s.city));
    excludeDestinations.push(s.city);
    images.add(s.heroImageUrl);
    cost += s.transportFromPrevious.estimatedCostEur;
    for (const card of [...s.lodging, ...s.food, ...s.activities]) {
      assert(card.dayNumber >= 1 && card.dayNumber <= durationDays);
      images.add(card.imageUrl);
      cost += card.estimatedCostEur;
    }
  }
  assert.equal(cost, trip.budget.totalEur);
  assert(cost <= 300);
  console.log(trip.title, cost, isRoundtrip);
}
const postcard = await post('postcard', {
  tripId: 'demo',
  title: 'Demo',
  postcardPrompt: 'A lake',
});
assert.deepEqual(await postcard.json(), {
  generated: false,
  postcardImageUrl: '/images/fallbacks/city.jpg',
});
assert.equal((await post('generate-trip', {})).status, 400);
assert.equal((await fetch(base + '/api/media?category=bad&q=test')).status, 400);
images.add((await (await fetch(base + '/api/media?q=mountains')).json()).imageUrl);
for (const name of ['lodging', 'food', 'activity', 'beach', 'mountain', 'city'])
  images.add('/images/fallbacks/' + name + '.jpg');
for (const url of images) {
  const image = await fetch(new URL(url, base));
  assert.equal(image.status, 200);
  assert.match(image.headers.get('content-type'), /^image\//);
  assert((await image.arrayBuffer()).byteLength > 0);
}
console.log('Verified images', images.size);
