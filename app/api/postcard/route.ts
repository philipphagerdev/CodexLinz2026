import { z } from 'zod';

const schema = z.object({
  tripId: z.string().trim().min(1).max(200),
  title: z.string().trim().min(1).max(200),
  postcardPrompt: z.string().trim().min(1).max(2000),
  fallbackUrl: z.string().max(4096).optional(),
});
const cache = new Map<string, Promise<string | undefined>>();

async function render(input: z.infer<typeof schema>) {
  const res = await fetch('https://api.openai.com/v1/images/generations', {
    method: 'POST',
    signal: AbortSignal.timeout(15000),
    headers: {
      Authorization: 'Bearer ' + process.env.OPENAI_API_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-image-1',
      size: '1024x1024',
      quality: 'low',
      prompt:
        'Illustrate a vintage travel postcard for ' + input.title + '. ' + input.postcardPrompt,
    }),
  });
  if (!res.ok) return;
  const image = (await res.json()).data?.[0];
  if (typeof image?.b64_json === 'string' && image.b64_json)
    return 'data:image/png;base64,' + image.b64_json;
  if (typeof image?.url === 'string' && image.url.startsWith('https://'))
    return image.url as string;
}

export async function POST(request: Request) {
  const result = schema.safeParse(await request.json().catch(() => null));
  if (!result.success) return Response.json({ error: 'Invalid postcard request' }, { status: 400 });
  const { tripId, fallbackUrl } = result.data;
  const fallback =
    fallbackUrl && /^(https:\/\/|\/images\/)/.test(fallbackUrl)
      ? fallbackUrl
      : '/images/fallbacks/city.jpg';
  let task = cache.get(tripId);
  if (!task && process.env.OPENAI_API_KEY) {
    if (cache.size >= 16) cache.delete(cache.keys().next().value!);
    task = render(result.data).catch(() => undefined);
    cache.set(tripId, task);
  }
  const url = await task;
  if (!url && cache.get(tripId) === task) cache.delete(tripId);
  return Response.json({ postcardImageUrl: url ?? fallback, generated: Boolean(url) });
}
