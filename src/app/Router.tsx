import { Route, Routes } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { BuilderPortalPage } from '@/pages/BuilderPortalPage';
import { EnquiriesPage } from '@/pages/EnquiriesPage';
import { InvestmentCalculatorPage } from '@/pages/InvestmentCalculatorPage';
import { InvestmentIntelligencePage } from '@/pages/InvestmentIntelligencePage';
import { InvestorDashboardPage } from '@/pages/InvestorDashboardPage';
import { LocalityIntelligencePage } from '@/pages/LocalityIntelligencePage';
import { MapExplorerPage } from '@/pages/MapExplorerPage';
import { MarketDashboardPage } from '@/pages/MarketDashboardPage';
import { MarketOverviewPage } from '@/pages/MarketOverviewPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { OwnerPortalPage } from '@/pages/OwnerPortalPage';
import { ProfileSettingsPage } from '@/pages/ProfileSettingsPage';
import { PropertyComparisonPage } from '@/pages/PropertyComparisonPage';
import { PropertyDetailsPage } from '@/pages/PropertyDetailsPage';
import { PropertyMarketplacePage } from '@/pages/PropertyMarketplacePage';
import { WatchlistPage } from '@/pages/WatchlistPage';

export function AppRouter() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<MarketDashboardPage />} />
        <Route path="/market-overview" element={<MarketOverviewPage />} />
        <Route path="/localities" element={<LocalityIntelligencePage />} />
        <Route path="/localities/:slug" element={<LocalityIntelligencePage />} />
        <Route path="/marketplace" element={<PropertyMarketplacePage />} />
        <Route path="/properties" element={<PropertyDetailsPage />} />
        <Route path="/properties/:id" element={<PropertyDetailsPage />} />
        <Route path="/calculator" element={<InvestmentCalculatorPage />} />
        <Route path="/compare" element={<PropertyComparisonPage />} />
        <Route path="/intelligence" element={<InvestmentIntelligencePage />} />
        <Route path="/map" element={<MapExplorerPage />} />
        <Route path="/owner" element={<OwnerPortalPage />} />
        <Route path="/builder" element={<BuilderPortalPage />} />
        <Route path="/investor" element={<InvestorDashboardPage />} />
        <Route path="/watchlist" element={<WatchlistPage />} />
        <Route path="/enquiries" element={<EnquiriesPage />} />
        <Route path="/settings" element={<ProfileSettingsPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AppShell>
  );
}

