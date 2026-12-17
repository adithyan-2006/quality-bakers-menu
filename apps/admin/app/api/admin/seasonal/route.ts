import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { SeasonalEffectsConfig, SnowfallIntensity } from '@qbm/config';
import { requireAdminUser } from '@/lib/auth';
import { AuthenticationError, AuthorizationError } from '@/lib/errors';
import { getSeasonalEffectsConfig, setSeasonalEffectsConfig } from '@/lib/seasonal-store';
import { revalidateCustomerApp } from '@/lib/revalidate-customer';

export const dynamic = 'force-dynamic';

const VALID_INTENSITIES: ReadonlySet<SnowfallIntensity> = new Set(['minimal', 'gentle', 'festive']);

/**
 * GET /api/admin/seasonal
 * Returns the current seasonal effects configuration.
 */
export async function GET() {
  try {
    await requireAdminUser();
    const config = await getSeasonalEffectsConfig();
    return NextResponse.json(config);
  } catch (err) {
    if (err instanceof AuthenticationError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    console.error('[API /api/admin/seasonal] GET Error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * POST /api/admin/seasonal
 * Updates seasonal storefront effects (snowfall & footer snow accumulation).
 * Restricted to Owner and Manager roles.
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAdminUser(['Owner', 'Manager']);
    const body = await request.json().catch(() => null);

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
    }

    const patch: Partial<SeasonalEffectsConfig> = {};

    if ('snowfallEnabled' in body) {
      if (typeof body.snowfallEnabled !== 'boolean') {
        return NextResponse.json(
          { error: '"snowfallEnabled" must be a boolean.' },
          { status: 400 },
        );
      }
      patch.snowfallEnabled = body.snowfallEnabled;
    }

    if ('footerSnowEnabled' in body) {
      if (typeof body.footerSnowEnabled !== 'boolean') {
        return NextResponse.json(
          { error: '"footerSnowEnabled" must be a boolean.' },
          { status: 400 },
        );
      }
      patch.footerSnowEnabled = body.footerSnowEnabled;
    }

    if ('intensity' in body) {
      if (
        typeof body.intensity !== 'string' ||
        !VALID_INTENSITIES.has(body.intensity as SnowfallIntensity)
      ) {
        return NextResponse.json(
          { error: '"intensity" must be one of: minimal, gentle, festive.' },
          { status: 400 },
        );
      }
      patch.intensity = body.intensity as SnowfallIntensity;
    }

    if (Object.keys(patch).length === 0) {
      return NextResponse.json(
        { error: 'At least one seasonal setting field must be provided.' },
        { status: 400 },
      );
    }

    const updated = await setSeasonalEffectsConfig(patch, user.email);
    revalidatePath('/appearance');

    // Best-effort real-time sync to Customer App
    const revalSecret = process.env.REVALIDATION_SECRET || '';
    const syncTargets = Array.from(
      new Set(['http://localhost:3000', process.env.CUSTOMER_APP_URL].filter(Boolean)),
    ) as string[];

    for (const targetUrl of syncTargets) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 1500);

        fetch(`${targetUrl}/api/seasonal/sync`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-sync-secret': revalSecret,
          },
          body: JSON.stringify(updated),
          cache: 'no-store',
          signal: controller.signal,
        })
          .then(() => clearTimeout(timeoutId))
          .catch(() => clearTimeout(timeoutId));
      } catch {
        // Silently continue
      }
    }

    revalidateCustomerApp().catch((revalErr) => {
      console.warn('[Seasonal] Revalidate warning:', revalErr);
    });

    return NextResponse.json({
      success: true,
      config: updated,
    });
  } catch (err) {
    if (err instanceof AuthenticationError) {
      return NextResponse.json({ error: err.message }, { status: 401 });
    }
    if (err instanceof AuthorizationError) {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    console.error('[API /api/admin/seasonal] POST Error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
