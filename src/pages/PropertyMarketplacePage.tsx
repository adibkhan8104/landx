import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GitCompareArrows } from 'lucide-react';
import { useDemoSession } from '@/hooks/useDemoSession';
import { searchDemoProperties } from '@/services/listingService';
import { DEFAULT_PROPERTY_FILTERS, type PropertyFilterState } from '@/types/property';
import { Button, EmptyState, SectionHeader } from '@/components/common';
import { DemoNoticeBanner } from '@/components/investment/DemoNoticeBanner';
import { MarketplaceFilters } from '@/components/marketplace/MarketplaceFilters';
import { PropertyCard } from '@/components/marketplace/PropertyCard';

export function PropertyMarketplacePage() {
  const [filters, setFilters] = useState<PropertyFilterState>(DEFAULT_PROPERTY_FILTERS);
  const { comparePropertyIds } = useDemoSession();
  const { data: properties } = searchDemoProperties(filters);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Property Marketplace"
        subtitle="Discover Kurla East, Kurla West, and MMR properties with explicit area basis and verification status."
        actions={
          <Link to="/compare">
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Compare ({comparePropertyIds.length}/3)
            </Button>
          </Link>
        }
      />

      <DemoNoticeBanner
        title="Showcase Marketplace — Demo Listings Only"
        message="Database listing queries, private owner documents, and verified publication states connect via Supabase RLS."
      />

      <MarketplaceFilters
        filters={filters}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_PROPERTY_FILTERS)}
      />

      <div className="flex items-center justify-between text-xs text-text-secondary">
        <span>
          Showing <strong className="text-text-primary">{properties.length}</strong> showcase listing(s)
        </span>
        <span>Exact owner street addresses remain private</span>
      </div>

      {properties.length === 0 ? (
        <EmptyState
          title="No listings match the current filters"
          description="Try clearing your search query or disabling the verified-only filter."
          action={
            <Button variant="primary" size="sm" onClick={() => setFilters(DEFAULT_PROPERTY_FILTERS)}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
}
