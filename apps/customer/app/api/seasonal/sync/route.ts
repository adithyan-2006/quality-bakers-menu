import { revalidatePath } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { updateCachedSeasonalEffectsConfig } from '@/lib/seasonal-store';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const expectedSecret = process.env.REVALIDATION_SECRET;
    if (expectedSecret) {
      const providedSecret = request.headers.get('x-sync-secret');
      if (providedSecret !== expectedSecret) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid payload' }, { status: 400 });
    }

    const updated = updateCachedSeasonalEffectsConfig(body);
    revalidatePath('/', 'layout');

    return NextResponse.json({ success: true, config: updated });
  } catch (err) {
    console.error('[API /api/seasonal/sync] Error:', err);
    return NextResponse.json({ error: 'Failed to sync' }, { status: 500 });
  }
}
