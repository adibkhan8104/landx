import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Database, Layers, TrendingUp } from 'lucide-react';
import { formatIndexValue, formatInr, formatSignedPercent } from '@/lib/formatters';
import {
  getLocalityProfiles,
  getMarketIndices,
  getRentalYieldComparisons,
} from '@/services/marketService';
import { searchDemoProperties } from '@/services/listingService';
import { DEFAULT_PROPERTY_FILTERS } from '@/types/property';
import type { LocalityProfile, PropertyCategory } from '@/types/market';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataTable,
  SectionHeader,
  StatTile,
  type DataTableColumn,
} from '@/components/common';
import { IndexTrendPreview } from '@/components/charts/IndexTrendPreview';
import { DemoNoticeBanner } from '@/components/investment/DemoNoticeBanner';

export function MarketDashboardPage() {
  const { data: indices } = getMarketIndices();
  const { data: localities } = getLocalityProfiles();
  const { data: rentalRows } = getRentalYieldComparisons();
  const { data: demoListings } = searchDemoProperties(DEFAULT_PROPERTY_FILTERS);

  const [selectedCategory, setSelectedCategory] = useState<PropertyCategory>('Residential');
  const activeIndex = indices.find((item) => item.category === selectedCategory) ?? indices[0]!;

  const resIndex = indices.find((i) => i.category === 'Residential');
  const comIndex = indices.find((i) => i.category === 'Commercial');
  const landIndex = indices.find((i) => i.category === 'Land');

  const resDelta = formatSignedPercent(resIndex?.changePct);
  const comDelta = formatSignedPercent(comIndex?.changePct);
  const landDelta = formatSignedPercent(landIndex?.changePct);

  const localityColumns: DataTableColumn<LocalityProfile>[] = [
    {
      key: 'locality',
      header: 'Locality',
      render: (row) => (
        <Link to={`/localities/${row.slug}`} className="font-medium text-text-primary hover:text-positive">
          <div>{row.name}</div>
          <div className="text-[11px] text-text-muted">{row.region}</div>
        </Link>
      ),
    },
    {
      key: 'index',
      header: `${selectedCategory} Index`,
      align: 'right',
      numeric: true,
      render: (row) => {
        const seg = row.segments[selectedCategory];
        return seg.indexValue !== null ? (
          <span>{formatIndexValue(seg.indexValue)}</span>
        ) : (
          <Badge variant="insufficient">Insufficient Data</Badge>
        );
      },
    },
    {
      key: 'change',
      header: '1Y Move',
      align: 'right',
      numeric: true,
      render: (row) => {
        const seg = row.segments[selectedCategory];
        const move = formatSignedPercent(seg.change1YPct);
        if (seg.change1YPct === null) {
          return <span className="text-text-muted">—</span>;
        }
        return (
          <Badge
            variant={
              move.direction === 'positive'
                ? 'positive'
                : move.direction === 'negative'
                  ? 'negative'
                  : 'neutral'
            }
          >
            {move.text}
          </Badge>
        );
      },
    },
    {
      key: 'medianRate',
      header: 'Median Rate',
      align: 'right',
      numeric: true,
      render: (row) => {
        const seg = row.segments[selectedCategory];
        return seg.medianRatePerSqftInr !== null
          ? `${formatInr(seg.medianRatePerSqftInr)}/sq ft`
          : '—';
      },
    },
    {
      key: 'confidence',
      header: 'Confidence / Tag',
      align: 'right',
      render: (row) => {
        const seg = row.segments[selectedCategory];
        return (
          <div className="inline-flex items-center gap-1.5">
            <Badge variant={seg.confidence === 'Insufficient' ? 'insufficient' : 'neutral'}>
              {seg.confidence}
            </Badge>
            {seg.isSyntheticDemo ? <Badge variant="demo">DEMO</Badge> : null}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="MMR Real Estate Market Terminal"
        subtitle="Kurla East & Kurla West locality pilot integrated with MMR Residential, Commercial, and Land segmentation."
        actions={
          <>
            <Link to="/market-overview">
              <Button variant="outline" size="sm">
                Kurla Comparison
              </Button>
            </Link>
            <Link to="/localities/kurla-east">
              <Button variant="outline" size="sm">
                Kurla East Profile
              </Button>
            </Link>
            <Link to="/marketplace">
              <Button
                variant="primary"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />}
              >
                Explore Listings
              </Button>
            </Link>
          </>
        }
      />

      <DemoNoticeBanner />

      <section aria-label="MMR benchmark summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatTile
          label="MMR Residential Index"
          value={formatIndexValue(resIndex?.currentIndex)}
          deltaText={resDelta.text}
          direction={resDelta.direction}
          badgeText="DEMO DATA"
          meta={`${resIndex?.observationPeriod} • Carpet area basis`}
          icon={<TrendingUp className="h-3.5 w-3.5 text-positive" aria-hidden="true" />}
        />
        <StatTile
          label="MMR Commercial Index"
          value={formatIndexValue(comIndex?.currentIndex)}
          deltaText={comDelta.text}
          direction={comDelta.direction}
          badgeText="DEMO DATA"
          meta={`${comIndex?.observationPeriod} • Carpet area basis`}
          icon={<Building2 className="h-3.5 w-3.5 text-info" aria-hidden="true" />}
        />
        <StatTile
          label="MMR Land Index"
          value={formatIndexValue(landIndex?.currentIndex)}
          deltaText={landDelta.text}
          direction={landDelta.direction}
          badgeText="DEMO DATA"
          meta={`${landIndex?.observationPeriod} • Plot area basis`}
          icon={<Layers className="h-3.5 w-3.5 text-warning" aria-hidden="true" />}
        />
        <StatTile
          label="Kurla Pilot Listings"
          value="0 Live"
          deltaText={`${demoListings.length} Demo`}
          direction="neutral"
          badgeText="CSV / AUTH"
          badgeVariant="info"
          meta="Import genuine observations via Admin Dashboard"
          icon={<Database className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />}
        />
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-text-primary">Historical Segment Series</h2>
            <div
              className="inline-flex rounded-lg border border-border bg-panel p-1 gap-1"
              role="group"
              aria-label="Category selector"
            >
              {(['Residential', 'Commercial', 'Land'] as PropertyCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                    selectedCategory === cat
                      ? 'bg-positive text-[#071310] font-semibold'
                      : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <IndexTrendPreview indexData={activeIndex} />
        </div>

        <Card>
          <CardHeader>
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Kurla Indicative Gross Yields</CardTitle>
                <Badge variant="demo">DEMO</Badge>
              </div>
              <CardDescription>
                Separated by property category and carpet area basis.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {rentalRows.map((row) => (
                <Link
                  key={row.id}
                  to={`/localities/${row.localitySlug}`}
                  className="flex items-center justify-between gap-2 rounded-lg border border-border bg-canvas/70 px-3 py-2.5 hover:border-border-strong transition-colors"
                >
                  <div>
                    <p className="text-xs font-semibold text-text-primary">
                      {row.localityName} • {row.category}
                    </p>
                    <p className="text-[11px] text-text-muted">
                      {row.region} • Confidence: {row.confidence}
                    </p>
                  </div>
                  <div className="text-right tabular-nums-strict">
                    <p className="text-sm font-semibold text-positive">
                      {row.grossYieldPct?.toFixed(2)}%
                    </p>
                    <p className="text-[10px] text-text-muted">Gross (Demo)</p>
                  </div>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-text-primary">
              MMR &amp; Kurla Pilot Watch ({selectedCategory})
            </h2>
            <p className="text-xs text-text-secondary">
              Click any locality to open its profile. Land segments without validated records display Insufficient Data.
            </p>
          </div>
          <Link to="/market-overview" className="text-xs font-medium text-info hover:underline">
            Kurla East vs West Overview →
          </Link>
        </div>

        <DataTable
          columns={localityColumns}
          data={localities}
          rowKey={(row) => row.slug}
          caption="MMR locality segment table"
        />
      </section>
    </div>
  );
}
