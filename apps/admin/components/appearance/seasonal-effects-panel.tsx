'use client';

import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Check, Loader2, Snowflake, Sparkles } from 'lucide-react';
import { SeasonalEffectsConfig, SnowfallIntensity } from '@qbm/config';
import { cn } from '@qbm/ui';

interface SeasonalEffectsPanelProps {
  initialConfig: SeasonalEffectsConfig;
}

const INTENSITY_OPTIONS: {
  value: SnowfallIntensity;
  label: string;
  description: string;
}[] = [
  {
    value: 'minimal',
    label: 'Minimal',
    description: 'Airy, sparse flakes for an understated editorial feel',
  },
  {
    value: 'gentle',
    label: 'Gentle',
    description: 'Balanced winter drift with soft ambient movement',
  },
  {
    value: 'festive',
    label: 'Festive',
    description: 'Livelier holiday snowfall across the storefront',
  },
];

const PREVIEW_FLAKES = [
  { left: '8%', top: '18%', size: 3, opacity: 0.7 },
  { left: '19%', top: '46%', size: 2, opacity: 0.45 },
  { left: '31%', top: '26%', size: 3.5, opacity: 0.8 },
  { left: '44%', top: '52%', size: 2.5, opacity: 0.5 },
  { left: '57%', top: '20%', size: 2, opacity: 0.65 },
  { left: '68%', top: '42%', size: 3, opacity: 0.75 },
  { left: '79%', top: '24%', size: 2.2, opacity: 0.5 },
  { left: '91%', top: '48%', size: 3.2, opacity: 0.7 },
];

export function SeasonalEffectsPanel({ initialConfig }: SeasonalEffectsPanelProps) {
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: config } = useQuery<SeasonalEffectsConfig>({
    queryKey: ['admin-seasonal-effects'],
    queryFn: async () => {
      const res = await fetch('/api/admin/seasonal', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error('Failed to load seasonal settings');
      }
      return res.json();
    },
    initialData: initialConfig,
    staleTime: 30 * 1000,
  });

  const updateConfig = async (patch: Partial<SeasonalEffectsConfig>, notice: string) => {
    if (saving) return;

    const previous = config;
    const optimistic: SeasonalEffectsConfig = {
      ...config,
      ...patch,
    };

    setErrorMsg(null);
    setSavedNotice(null);
    setSaving(true);
    queryClient.setQueryData(['admin-seasonal-effects'], optimistic);

    try {
      const res = await fetch('/api/admin/seasonal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to update seasonal effects');
      }

      const result = await res.json();
      queryClient.setQueryData(['admin-seasonal-effects'], result.config);
      setSavedNotice(notice);
    } catch (err: unknown) {
      queryClient.setQueryData(['admin-seasonal-effects'], previous);
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save changes');
    } finally {
      setSaving(false);
    }
  };

  const isSnowfallOn = Boolean(config.snowfallEnabled);
  const isFooterSnowOn = isSnowfallOn && Boolean(config.footerSnowEnabled);

  return (
    <div className="bg-white/85 backdrop-blur-md border border-black/[0.08] rounded-2xl p-6 md:p-8 shadow-glass space-y-6">
      {/* Header & Master Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-black/[0.06]">
        <div className="space-y-1.5">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-black/[0.04] border border-black/[0.07] flex items-center justify-center text-stone-900 shrink-0">
              <Snowflake className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h3 className="text-lg font-semibold text-stone-900">Christmas Snowfall</h3>
              {isSnowfallOn ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-black text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Active
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-600 border border-black/[0.06]">
                  Off
                </span>
              )}
            </div>
          </div>
          <p className="text-sm text-stone-500 max-w-xl">
            Enable structured crystalline snowfall across the customer storefront with snow
            accumulation, Christmas trees, and snow structures along the cream footer.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="text-xs font-semibold text-stone-600">
            {isSnowfallOn ? 'Snowfall On' : 'Snowfall Off'}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={isSnowfallOn}
            aria-label="Toggle Christmas snowfall effect"
            disabled={saving}
            onClick={() =>
              updateConfig(
                { snowfallEnabled: !isSnowfallOn },
                !isSnowfallOn ? 'Snowfall enabled on storefront' : 'Snowfall turned off',
              )
            }
            className={cn(
              'relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
              isSnowfallOn ? 'bg-black' : 'bg-stone-300 hover:bg-stone-400',
              saving && 'opacity-60 cursor-not-allowed',
            )}
          >
            <span
              className={cn(
                'pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out',
                isSnowfallOn ? 'translate-x-5' : 'translate-x-0',
              )}
            />
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2 border border-rose-200">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {savedNotice && !errorMsg && (
        <div className="p-3 rounded-xl bg-emerald-50/80 text-emerald-800 text-xs flex items-center gap-2 border border-emerald-200/80">
          <Check className="w-4 h-4 shrink-0" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Sub-Controls Grid */}
      <div
        className={cn(
          'grid grid-cols-1 lg:grid-cols-2 gap-6 transition-opacity duration-200',
          !isSnowfallOn && 'opacity-50',
        )}
      >
        {/* Left: Footer Snow Accumulation & Intensity */}
        <div className="space-y-5">
          {/* Footer Snow Accumulation Toggle */}
          <div className="p-4 rounded-xl bg-black/[0.02] border border-black/[0.06] flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-stone-900">
                Footer Snow &amp; Holiday Scene
              </p>
              <p className="text-xs text-stone-500">
                Sculpted snow drift with Christmas trees and snow structures nestled along the
                footer.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={config.footerSnowEnabled}
              aria-label="Toggle footer snow accumulation"
              disabled={saving || !isSnowfallOn}
              onClick={() =>
                updateConfig(
                  { footerSnowEnabled: !config.footerSnowEnabled },
                  !config.footerSnowEnabled
                    ? 'Footer snow accumulation enabled'
                    : 'Footer snow accumulation hidden',
                )
              }
              className={cn(
                'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2',
                config.footerSnowEnabled ? 'bg-black' : 'bg-stone-300',
                (saving || !isSnowfallOn) && 'cursor-not-allowed',
              )}
            >
              <span
                className={cn(
                  'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out',
                  config.footerSnowEnabled ? 'translate-x-5' : 'translate-x-0',
                )}
              />
            </button>
          </div>

          {/* Density Selector */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-stone-900">Snowfall Density</p>
              <span className="text-[11px] font-medium text-stone-400">
                Respects reduced motion
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {INTENSITY_OPTIONS.map((opt) => {
                const selected = config.intensity === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={saving || !isSnowfallOn}
                    onClick={() =>
                      updateConfig({ intensity: opt.value }, `Snowfall density set to ${opt.label}`)
                    }
                    className={cn(
                      'px-3 py-2.5 rounded-xl border text-left transition-all',
                      selected
                        ? 'bg-black text-white border-black shadow-sm'
                        : 'bg-white/70 text-stone-700 border-black/[0.08] hover:border-black/20 hover:bg-white',
                      (saving || !isSnowfallOn) && 'cursor-not-allowed',
                    )}
                  >
                    <span className="block text-xs font-semibold">{opt.label}</span>
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-stone-500">
              {INTENSITY_OPTIONS.find((o) => o.value === config.intensity)?.description}
            </p>
          </div>
        </div>

        {/* Right: Minimal Storefront Preview Card */}
        <div className="rounded-xl border border-black/[0.08] overflow-hidden bg-[#BC1D1A] relative min-h-[188px] flex flex-col justify-between select-none">
          <div className="p-4 flex items-center justify-between relative z-10">
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#FDFADB]/85">
              Storefront Preview
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-black/25 text-[#FDFADB] backdrop-blur-xs">
              <Sparkles className="w-2.5 h-2.5" />
              {isSnowfallOn ? `${config.intensity}` : 'off'}
            </span>
          </div>

          {/* Static Minimal Snow Motes Preview */}
          {isSnowfallOn && (
            <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
              {PREVIEW_FLAKES.slice(
                0,
                config.intensity === 'minimal' ? 5 : config.intensity === 'gentle' ? 7 : 8,
              ).map((flake, idx) => (
                <span
                  key={idx}
                  className="absolute rounded-full bg-white"
                  style={{
                    left: flake.left,
                    top: flake.top,
                    width: `${flake.size}px`,
                    height: `${flake.size}px`,
                    opacity: flake.opacity,
                    boxShadow: '0 0 6px rgba(255,255,255,0.65)',
                  }}
                />
              ))}
            </div>
          )}

          {/* Miniature Cream Footer + Snow Drift Preview */}
          <div className="relative h-16 w-full mt-auto">
            <svg
              viewBox="0 0 400 64"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              {/* Cream footer wave */}
              <path
                d="M 0,64 L 400,64 L 400,22 C 360,22 340,34 300,34 C 250,34 230,18 180,18 C 130,18 110,32 60,32 C 30,32 15,22 0,24 Z"
                fill="#FAF1E1"
              />
              {/* Snow drift on top */}
              {isFooterSnowOn && (
                <>
                  <path d="M 38 22 L 45 8 L 52 22 Z" fill="#133D2E" />
                  <path d="M 45 8 L 48 14 Q45 15 42 14 Z" fill="#FFFFFF" />
                  <path d="M 332 20 L 340 4 L 348 20 Z" fill="#133D2E" />
                  <path d="M 340 4 L 343.5 11 Q340 12 336.5 11 Z" fill="#FFFFFF" />
                  <path
                    d="M 0,18 C 18,16 32,22 60,22 C 108,22 132,12 180,12 C 228,12 252,22 300,22 C 338,22 362,15 400,16 L 400,23 C 360,23 340,35 300,35 C 250,35 230,19 180,19 C 130,19 110,33 60,33 C 30,33 15,23 0,25 Z"
                    fill="#FFFFFF"
                  />
                </>
              )}
            </svg>
            <div className="relative z-10 h-full flex items-end justify-center pb-2.5">
              <span className="text-[11px] font-serif font-semibold text-[#BC1D1A]">
                Quality Bakers Footer
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Metadata Bar */}
      <div className="pt-4 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs text-stone-500">
        <div className="flex items-center gap-2">
          {saving ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin text-stone-700" />
              <span>Saving and syncing to customer storefront...</span>
            </>
          ) : (
            <span>Changes apply immediately across all customer pages.</span>
          )}
        </div>
        {config.updatedAt && (
          <span className="text-stone-400">
            Last updated {new Date(config.updatedAt).toLocaleString()}
            {config.updatedBy ? ` by ${config.updatedBy}` : ''}
          </span>
        )}
      </div>
    </div>
  );
}
