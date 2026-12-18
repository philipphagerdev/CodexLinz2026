import { z } from 'zod';
import { resolveImage } from '@/lib/media/resolveImages';

const params = z.object({
  q: z.string().trim().min(1).max(200),
  category: z.enum(['destination', 'food', 'activity', 'lodging']).default('destination'),
});

export async function GET(request: Request) {
  const result = params.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!result.success)
    return Response.json({ error: 'Invalid image query or category' }, { status: 400 });
  return Response.json(await resolveImage(result.data.q, result.data.category));
}
