import { NextResponse } from 'next/server';

/**
 * Starter stub for Track 4 (track-4-ai-backend).
 * Replace with async AI postcard image generation (OpenAI gpt-image-1 / Gemini Nano Banana).
 */
export async function POST(request: Request) {
  let body: { fallbackUrl?: string } = {};
  try {
    body = await request.json();
  } catch {
    // ignore
  }

  return NextResponse.json({
    postcardImageUrl:
      body.fallbackUrl ??
      'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1200&q=80',
    generated: false,
  });
}
