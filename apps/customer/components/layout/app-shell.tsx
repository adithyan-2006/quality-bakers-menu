import * as React from 'react';
import { PageContainer } from './page-container';
import { MenuViewport } from './menu-viewport';
import { Header } from '../header';
import { Footer } from '../footer';
import { ScrollManager } from './scroll-manager';
import { getSeasonalEffectsConfig } from '../../lib/seasonal-store';
import { SeasonalEffectsProvider } from '../seasonal/seasonal-provider';
import { SnowfallOverlay } from '../seasonal/snowfall-overlay';

export async function AppShell({ children }: { children: React.ReactNode }) {
  const seasonalConfig = await getSeasonalEffectsConfig();

  return (
    <SeasonalEffectsProvider initialConfig={seasonalConfig}>
      <PageContainer>
        <ScrollManager />
        <SnowfallOverlay />
        <Header />
        <MenuViewport>{children}</MenuViewport>
        <Footer />
      </PageContainer>
    </SeasonalEffectsProvider>
  );
}
