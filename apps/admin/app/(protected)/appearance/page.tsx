import { redirect } from 'next/navigation';
import { requireAdminUser } from '@/lib/auth';
import { AuthenticationError, AuthorizationError } from '@/lib/errors';
import { getSeasonalEffectsConfig } from '@/lib/seasonal-store';
import { SeasonalEffectsPanel } from '@/components/appearance/seasonal-effects-panel';

export const dynamic = 'force-dynamic';

export default async function AppearancePage() {
  try {
    await requireAdminUser(['Owner', 'Manager']);
  } catch (err) {
    if (err instanceof AuthenticationError) {
      redirect('/login?callbackUrl=/appearance');
    }
    if (err instanceof AuthorizationError) {
      redirect('/dashboard');
    }
    throw err;
  }

  const seasonalConfig = await getSeasonalEffectsConfig();

  return (
    <div className="max-w-5xl space-y-8">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-stone-900">Appearance</h2>
        <p className="text-sm text-stone-500">
          Manage visual storefront atmosphere and seasonal holiday overlays.
        </p>
      </div>

      {/* Seasonal & Holiday Effects Section */}
      <section className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-stone-900">Seasonal &amp; Holiday Effects</h3>
          <p className="text-xs text-stone-500">
            Control festive visual accents such as Christmas snowfall and footer snow accumulation
            on the customer website.
          </p>
        </div>

        <SeasonalEffectsPanel initialConfig={seasonalConfig} />
      </section>
    </div>
  );
}
