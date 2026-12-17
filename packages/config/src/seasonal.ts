export type SnowfallIntensity = 'minimal' | 'gentle' | 'festive';

export interface SeasonalEffectsConfig {
  snowfallEnabled: boolean;
  footerSnowEnabled: boolean;
  intensity: SnowfallIntensity;
  updatedAt?: string | null;
  updatedBy?: string | null;
}

export const SEASONAL_EFFECTS_SETTING_KEY = 'seasonal_effects';

export const DEFAULT_SEASONAL_EFFECTS_CONFIG: SeasonalEffectsConfig = {
  snowfallEnabled: true,
  footerSnowEnabled: true,
  intensity: 'minimal',
  updatedAt: null,
  updatedBy: null,
};

const VALID_INTENSITIES: ReadonlySet<SnowfallIntensity> = new Set(['minimal', 'gentle', 'festive']);

/**
 * Normalizes an arbitrary JSON payload into a safe SeasonalEffectsConfig.
 */
export function normalizeSeasonalEffectsConfig(raw: unknown): SeasonalEffectsConfig {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SEASONAL_EFFECTS_CONFIG };
  }

  const record = raw as Record<string, unknown>;
  const intensity =
    typeof record.intensity === 'string' &&
    VALID_INTENSITIES.has(record.intensity as SnowfallIntensity)
      ? (record.intensity as SnowfallIntensity)
      : DEFAULT_SEASONAL_EFFECTS_CONFIG.intensity;

  return {
    snowfallEnabled:
      typeof record.snowfallEnabled === 'boolean'
        ? record.snowfallEnabled
        : DEFAULT_SEASONAL_EFFECTS_CONFIG.snowfallEnabled,
    footerSnowEnabled:
      typeof record.footerSnowEnabled === 'boolean'
        ? record.footerSnowEnabled
        : DEFAULT_SEASONAL_EFFECTS_CONFIG.footerSnowEnabled,
    intensity,
    updatedAt: typeof record.updatedAt === 'string' ? record.updatedAt : null,
    updatedBy: typeof record.updatedBy === 'string' ? record.updatedBy : null,
  };
}
