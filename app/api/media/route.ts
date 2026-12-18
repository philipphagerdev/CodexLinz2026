import { NextResponse } from 'next/server';

/**
 * Starter stub for Track 4 (track-4-ai-backend).
 * Replace with Wikimedia Commons + optional Pexels parallel resolver + local fallbacks.
 */
export async function GET() {
  return NextResponse.json({
    imageUrl:
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80',
    source: 'fallback',
  });
}
