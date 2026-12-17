import { NextResponse } from 'next/server';
import { getSeasonalEffectsConfig } from '@/lib/seasonal-store';

export const dynamic = 'force-dynamic';

export async function GET() {
  const config = await getSeasonalEffectsConfig();
  return NextResponse.json(config, {
    headers: {
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    },
  });
}
