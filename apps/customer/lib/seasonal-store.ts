import { cache } from 'react';
import {
  DEFAULT_SEASONAL_EFFECTS_CONFIG,
  SEASONAL_EFFECTS_SETTING_KEY,
  SeasonalEffectsConfig,
  normalizeSeasonalEffectsConfig,
} from '@qbm/config';
import { prisma } from '@qbm/database';

let cachedConfig: { config: SeasonalEffectsConfig; expiresAt: number } | null = null;
const CACHE_TTL_MS = 2000;

export const getSeasonalEffectsConfig = cache(async (): Promise<SeasonalEffectsConfig> => {
  const now = Date.now();
  if (cachedConfig && now < cachedConfig.expiresAt) {
    return cachedConfig.config;
  }

  try {
    const record = await prisma.systemSetting.findUnique({
      where: { key: SEASONAL_EFFECTS_SETTING_KEY },
    });

    if (record?.value) {
      const parsed = JSON.parse(record.value);
      const config = normalizeSeasonalEffectsConfig({
        ...parsed,
        updatedAt: parsed.updatedAt || record.updatedAt?.toISOString() || null,
        updatedBy: parsed.updatedBy || record.updatedBy || null,
      });
      cachedConfig = { config, expiresAt: now + CACHE_TTL_MS };
      return config;
    }
  } catch (err) {
    console.warn('[Customer SeasonalStore] Failed to query SystemSetting:', err);
  }

  const fallback = { ...DEFAULT_SEASONAL_EFFECTS_CONFIG };
  cachedConfig = { config: fallback, expiresAt: now + CACHE_TTL_MS };
  return fallback;
});

export function updateCachedSeasonalEffectsConfig(raw: unknown): SeasonalEffectsConfig {
  const normalized = normalizeSeasonalEffectsConfig(raw);
  cachedConfig = { config: normalized, expiresAt: Date.now() + CACHE_TTL_MS };
  return normalized;
}
