import {
  DEFAULT_SEASONAL_EFFECTS_CONFIG,
  SEASONAL_EFFECTS_SETTING_KEY,
  SeasonalEffectsConfig,
  normalizeSeasonalEffectsConfig,
} from '@qbm/config';
import { prisma } from '@qbm/database';

let cachedConfig: { config: SeasonalEffectsConfig; expiresAt: number } | null = null;
const CACHE_TTL_MS = 2000;

export async function getSeasonalEffectsConfig(): Promise<SeasonalEffectsConfig> {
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
    console.warn('[SeasonalStore] Failed to query SystemSetting:', err);
  }

  const fallback = { ...DEFAULT_SEASONAL_EFFECTS_CONFIG };
  cachedConfig = { config: fallback, expiresAt: now + CACHE_TTL_MS };
  return fallback;
}

export async function setSeasonalEffectsConfig(
  input: Partial<SeasonalEffectsConfig>,
  actorEmail?: string,
): Promise<SeasonalEffectsConfig> {
  const current = await getSeasonalEffectsConfig();
  const nowIso = new Date().toISOString();
  const updatedBy = actorEmail || input.updatedBy || current.updatedBy || 'Administrator';

  const updated = normalizeSeasonalEffectsConfig({
    ...current,
    ...input,
    updatedAt: nowIso,
    updatedBy,
  });

  cachedConfig = { config: updated, expiresAt: Date.now() + CACHE_TTL_MS };

  const valueJson = JSON.stringify(updated);
  await prisma.systemSetting.upsert({
    where: { key: SEASONAL_EFFECTS_SETTING_KEY },
    update: {
      value: valueJson,
      updatedAt: new Date(),
      updatedBy,
    },
    create: {
      key: SEASONAL_EFFECTS_SETTING_KEY,
      value: valueJson,
      updatedAt: new Date(),
      updatedBy,
    },
  });

  return updated;
}
