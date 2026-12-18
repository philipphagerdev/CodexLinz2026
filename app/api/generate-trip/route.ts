import { requestSchema, planSchema } from '@/lib/ai/schema';
import { generate } from '@/lib/ai/promptBuilder';
import { fallback } from '@/lib/ai/fallbackTrips';
import { plan } from '@/lib/ai/plan';
import { enrich } from '@/lib/media/resolveImages';

export async function POST(request: Request) {
  const input = requestSchema.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: 'Invalid trip request' }, { status: 400 });
  const r = input.data;
  const ai = await generate(r).catch(() => undefined);
  const draft =
    ai ??
    fallback(r) ??
    fallback({ ...r, excludeDestinations: [] });
  if (!draft) {
    return Response.json(
      { error: 'Unable to plan a trip for these constraints.' },
      { status: 422 },
    );
  }
  const trip = plan(r, draft, ai ? 'ai' : 'fallback');
  // Dedicated parallel media resolution window so real photos always resolve even after a full LLM call
  await enrich(trip, 3200);
  return Response.json(planSchema.parse(trip));
}
