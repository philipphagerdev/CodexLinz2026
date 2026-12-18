import { requestSchema, planSchema } from '@/lib/ai/schema';
import { generate } from '@/lib/ai/promptBuilder';
import { fallback } from '@/lib/ai/fallbackTrips';
import { plan } from '@/lib/ai/plan';
import { enrich } from '@/lib/media/resolveImages';

export async function POST(request: Request) {
  const start = Date.now();
  const input = requestSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: 'Invalid trip request' }, { status: 400 });
  const r = input.data;
  const ai = await generate(r).catch(() => undefined);
  const draft = ai ?? fallback(r);
  if (!draft)
    return Response.json(
      { error: 'No unused routes remain. Reset exclusions to spin again.' },
      { status: 422 },
    );
  const trip = plan(r, draft, ai ? 'ai' : 'fallback');
  await enrich(trip, Math.max(100, Math.min(3500, 7700 - (Date.now() - start))));
  return Response.json(planSchema.parse(trip));
}
