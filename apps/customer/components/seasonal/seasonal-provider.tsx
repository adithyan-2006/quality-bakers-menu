'use client';

import * as React from 'react';
import {
  DEFAULT_SEASONAL_EFFECTS_CONFIG,
  SeasonalEffectsConfig,
  normalizeSeasonalEffectsConfig,
} from '@qbm/config';

const SeasonalEffectsContext = React.createContext<SeasonalEffectsConfig>(
  DEFAULT_SEASONAL_EFFECTS_CONFIG,
);

export function useSeasonalEffects(): SeasonalEffectsConfig {
  return React.useContext(SeasonalEffectsContext);
}

interface SeasonalEffectsProviderProps {
  initialConfig: SeasonalEffectsConfig;
  children: React.ReactNode;
}

export function SeasonalEffectsProvider({ initialConfig, children }: SeasonalEffectsProviderProps) {
  const [config, setConfig] = React.useState<SeasonalEffectsConfig>(initialConfig);
  const [prevInitial, setPrevInitial] = React.useState<SeasonalEffectsConfig>(initialConfig);

  if (
    initialConfig.snowfallEnabled !== prevInitial.snowfallEnabled ||
    initialConfig.footerSnowEnabled !== prevInitial.footerSnowEnabled ||
    initialConfig.intensity !== prevInitial.intensity ||
    initialConfig.updatedAt !== prevInitial.updatedAt
  ) {
    setPrevInitial(initialConfig);
    setConfig(initialConfig);
  }

  React.useEffect(() => {
    let cancelled = false;

    const refreshConfig = async () => {
      try {
        const res = await fetch('/api/seasonal', { cache: 'no-store' });
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (!cancelled) {
          setConfig(normalizeSeasonalEffectsConfig(data));
        }
      } catch {
        // Keep current config if network is offline or unavailable
      }
    };

    refreshConfig();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshConfig();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  return (
    <SeasonalEffectsContext.Provider value={config}>{children}</SeasonalEffectsContext.Provider>
  );
}
