import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Database, GitCompare, MapPin, ShieldCheck } from 'lucide-react';
import { formatInr, formatSignedPercent } from '@/lib/formatters';
import { PRICE_TYPE_LABELS } from '@/lib/marketGuards';
import { buildSegregatedSeries } from '@/lib/timeSeries';
import { useMarketObservations } from '@/hooks/useMarketObservations';
import { DATA_SOURCES_CATALOG } from '@/services/dataSourcesCatalog';
import { KURLA_GEO_HIERARCHY, KURLA_VERIFIED_ROADS } from '@/services/kurlaData';
import type { PriceType, PropertyCategory } from '@/types/market';
import type { TimeRangeKey } from '@/types/kurla';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataTable,
  Input,
  SectionHeader,
  Select,
  type DataTableColumn,
} from '@/components/common';
import { ComparisonHistoryChart } from '@/components/charts/ComparisonHistoryChart';
import { DemoNoticeBanner } from '@/components/investment/DemoNoticeBanner';
import { ProjectDirectoryPanel } from '@/components/marketplace/ProjectDirectoryPanel';

export function MarketOverviewPage() {
  const {
    verifiedObservations,
    demoObservations,
    showDemoShowcase,
    setShowDemoShowcase,
  } = useMarketObservations();

  const [hierarchySearch, setHierarchySearch] = useState('');
  const [category, setCategory] = useState<PropertyCategory>('Residential');
  const [priceType, setPriceType] = useState<PriceType>('transaction');
  const [metric, setMetric] = useState<'price' | 'rent'>('price');
  const [timeRange, setTimeRange] = useState<TimeRangeKey>('5Y');

  // Strict enforcement: when user toggles Demo Showcase on, isolate exclusively to synthetic_demo; otherwise read verifiedObservations only.
  const activePriceType: PriceType = showDemoShowcase ? 'synthetic_demo' : priceType;
  const activePool = showDemoShowcase ? demoObservations : verifiedObservations;

  const kurlaEastSeries = useMemo(
    () =>
      buildSegregatedSeries(activePool, {
        geoSlug: 'kurla-east',
        geoName: 'Kurla East',
        category,
        priceType: activePriceType,
        metric,
        timeRange,
        allowSyntheticShowcase: showDemoShowcase,
      }),
    [activePool, activePriceType, category, metric, showDemoShowcase, timeRange]
  );

  const kurlaWestSeries = useMemo(
    () =>
      buildSegregatedSeries(activePool, {
        geoSlug: 'kurla-west',
        geoName: 'Kurla West',
        category,
        priceType: activePriceType,
        metric,
        timeRange,
        allowSyntheticShowcase: showDemoShowcase,
      }),
    [activePool, activePriceType, category, metric, showDemoShowcase, timeRange]
  );

  const filteredGeoNodes = useMemo(() => {
    const q = hierarchySearch.trim().toLowerCase();
    return KURLA_GEO_HIERARCHY.filter((node) => {
      if (!q) return true;
      return (
        node.name.toLowerCase().includes(q) ||
        node.level.toLowerCase().includes(q) ||
        node.overview.toLowerCase().includes(q)
      );
    });
  }, [hierarchySearch]);

  const comparisonRows = [
    {
      division: 'Kurla East',
      slug: 'kurla-east',
      series: kurlaEastSeries,
      neighbourhoods: 'Nehru Nagar, Kamgar Nagar, Qureshi Nagar, Tilak Nagar border',
    },
    {
      division: 'Kurla West',
      slug: 'kurla-west',
      series: kurlaWestSeries,
      neighbourhoods: 'Bail Bazar, Kalina / Vidyanagari Border, Kirol / Vidyavihar West',
    },
  ];

  const comparisonColumns: DataTableColumn<(typeof comparisonRows)[number]>[] = [
    {
      key: 'division',
      header: 'Sub-Locality',
      render: (r) => (
        <Link to={`/localities/${r.slug}`} className="font-semibold text-text-primary hover:text-positive">
          <div>{r.division}</div>
          <div className="text-[11px] font-normal text-text-muted">{r.neighbourhoods}</div>
        </Link>
      ),
    },
    {
      key: 'latest',
      header: metric === 'rent' ? `Latest Rent (${category})` : `Latest Rate (${category})`,
      align: 'right',
      numeric: true,
      render: (r) =>
        r.series.latestValue !== null ? (
          <span>
            {formatInr(r.series.latestValue)}/sq ft{metric === 'rent' ? '/mo' : ''}
          </span>
        ) : (
          <Badge variant="insufficient">Insufficient Data</Badge>
        ),
    },
    {
      key: 'move',
      header: `${timeRange} Change`,
      align: 'right',
      numeric: true,
      render: (r) => {
        const move = formatSignedPercent(r.series.periodChangePct);
        if (r.series.periodChangePct === null) return <span className="text-text-muted">—</span>;
        return (
          <Badge variant={move.direction === 'positive' ? 'positive' : move.direction === 'negative' ? 'negative' : 'neutral'}>
            {move.text}
          </Badge>
        );
      },
    },
    {
      key: 'type',
      header: 'Price Type & Mode',
      align: 'right',
      render: (r) => (
        <div className="inline-flex items-center gap-1.5">
          <Badge variant={r.series.isSyntheticDemo ? 'demo' : 'info'}>
            {PRICE_TYPE_LABELS[r.series.priceType]}
          </Badge>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Profile',
      align: 'right',
      render: (r) => (
        <Link to={`/localities/${r.slug}`} className="text-xs font-medium text-info hover:underline">
          Open Profile →
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Market Overview — Kurla Pilot & MMR"
        subtitle="Searchable Mumbai → BMC L Ward → Kurla East & Kurla West geographical hierarchy, segregated historical comparisons, and project directory."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant={showDemoShowcase ? 'primary' : 'outline'}
              onClick={() => setShowDemoShowcase(!showDemoShowcase)}
              leftIcon={<Database className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              {showDemoShowcase ? 'Viewing DEMO DATA (Click for Live Only)' : 'Preview Segregated DEMO DATA'}
            </Button>
            <Link to="/admin">
              <Button size="sm" variant="secondary">
                Import CSV Data
              </Button>
            </Link>
          </div>
        }
      />

      {/* Breadcrumb Strip */}
      <nav aria-label="Geographical hierarchy breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-text-secondary rounded-lg border border-border bg-panel px-3.5 py-2">
        <span>MMR</span>
        <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        <span>Mumbai</span>
        <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        <span>BMC L Ward</span>
        <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        <span className="text-text-primary font-medium">Kurla</span>
        <ChevronRight className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
        <Link to="/localities/kurla-east" className="text-positive hover:underline font-medium">
          Kurla East
        </Link>
        <span className="text-text-muted">/</span>
        <Link to="/localities/kurla-west" className="text-info hover:underline font-medium">
          Kurla West
        </Link>
      </nav>

      {showDemoShowcase ? (
        <DemoNoticeBanner
          title="DEMO DATA Showcase Active — Synthetic Kurla Comparison Series"
          message="Synthetic demo points are currently displayed for UI chart testing. Toggle back to Live Only at any time; genuine and synthetic records never mix."
        />
      ) : (
        <Card className="border-info/35 bg-info/10">
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-info shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-semibold text-text-primary">
                  Verified Observation Mode ({verifiedObservations.length} approved genuine records)
                </p>
                <p className="text-text-secondary">
                  Missing real-world observations report <strong>Insufficient Data</strong> honestly. Use Admin CSV Import to ingest real observations or toggle Preview Segregated DEMO DATA above.
                </p>
              </div>
            </div>
            <Badge variant="info">No Synthetic Mixing</Badge>
          </CardContent>
        </Card>
      )}

      {/* Historical Kurla East vs Kurla West Comparison Controls & Chart */}
      <Card>
        <CardHeader>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>Kurla East vs Kurla West Filter Controls</CardTitle>
              <GitCompare className="h-4 w-4 text-positive" aria-hidden="true" />
            </div>
            <CardDescription>
              Keep registered transactions, asking prices, rental observations, and government reference values strictly separated.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Property Category"
              value={category}
              onChange={(e) => setCategory(e.target.value as PropertyCategory)}
              options={[
                { value: 'Residential', label: 'Residential (Carpet Area)' },
                { value: 'Commercial', label: 'Commercial (Carpet Area)' },
                { value: 'Land', label: 'Land (Plot Area)' },
              ]}
            />
            <Select
              label="Price / Observation Type"
              disabled={showDemoShowcase}
              value={activePriceType}
              onChange={(e) => setPriceType(e.target.value as PriceType)}
              options={[
                { value: 'transaction', label: 'Registered Transaction' },
                { value: 'asking', label: 'Asking Price' },
                { value: 'rental', label: 'Rental Observation' },
                { value: 'government_reference', label: 'Govt Reference (e-ASR)' },
                ...(showDemoShowcase ? [{ value: 'synthetic_demo', label: 'DEMO DATA (Synthetic)' }] : []),
              ]}
            />
            <Select
              label="Chart Metric"
              value={metric}
              onChange={(e) => setMetric(e.target.value as 'price' | 'rent')}
              options={[
                { value: 'price', label: 'Capital Rate (₹ / sq ft)' },
                { value: 'rent', label: 'Monthly Rent (₹ / sq ft / mo)' },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      <ComparisonHistoryChart
        title={`Kurla East vs Kurla West — ${category} (${metric === 'rent' ? 'Rental' : PRICE_TYPE_LABELS[activePriceType]})`}
        subtitle="Compare historical movements across 1Y, 3Y, 5Y, or MAX available observation periods."
        seriesList={[kurlaEastSeries, kurlaWestSeries]}
        timeRange={timeRange}
        onTimeRangeChange={setTimeRange}
        metricUnit={metric}
      />

      <DataTable
        columns={comparisonColumns}
        data={comparisonRows}
        rowKey={(r) => r.slug}
        caption="Kurla East vs Kurla West summary"
      />

      {/* Searchable Geographical Hierarchy */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Searchable Geographical Hierarchy &amp; Verified Streets</CardTitle>
            <CardDescription>
              MMR → Mumbai → BMC L Ward → Kurla → Kurla East / Kurla West → Verified Neighbourhoods &amp; Arterials.
            </CardDescription>
          </div>
          <div className="w-full sm:w-64">
            <Input
              aria-label="Filter Kurla hierarchy"
              placeholder="Search Nehru Nagar, LBS Marg, Bail Bazar…"
              value={hierarchySearch}
              onChange={(e) => setHierarchySearch(e.target.value)}
            />
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredGeoNodes.map((node) => {
              const targetRoute =
                node.slug === 'kurla-east' || node.parentSlug === 'kurla-east'
                  ? '/localities/kurla-east'
                  : node.slug === 'kurla-west' || node.parentSlug === 'kurla-west'
                    ? '/localities/kurla-west'
                    : '/map';

              return (
                <Link
                  key={node.slug}
                  to={targetRoute}
                  className="rounded-lg border border-border bg-canvas/70 p-3.5 hover:border-border-strong transition-colors space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-text-primary inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-positive shrink-0" aria-hidden="true" />
                      {node.name}
                    </span>
                    <Badge variant="neutral">{node.level.replace('_', ' ')}</Badge>
                  </div>
                  <p className="text-[11px] text-text-secondary line-clamp-2">{node.overview}</p>
                  <p className="text-[10px] text-text-muted">
                    Source: {node.sourceAttribution} • ({node.coordinates.lat.toFixed(4)},{' '}
                    {node.coordinates.lng.toFixed(4)})
                  </p>
                </Link>
              );
            })}
          </div>

          <div className="pt-2 border-t border-border">
            <p className="text-xs font-semibold text-text-primary mb-2">
              Verified Arterial &amp; Connector Roads (Kurla Pilot)
            </p>
            <div className="flex flex-wrap gap-2">
              {KURLA_VERIFIED_ROADS.map((road) => (
                <Badge key={road.slug} variant="info">
                  {road.name} ({road.subLocalitySlug === 'kurla-east' ? 'East' : 'West'})
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Building & Project Directory */}
      <ProjectDirectoryPanel />

      {/* Data Provenance Summary */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Researched Data Source Provenance &amp; Confidence Matrix</CardTitle>
            <CardDescription>
              Full licensing, API availability, and limitations audit (inspect or import CSV via Admin Dashboard).
            </CardDescription>
          </div>
          <Link to="/admin">
            <Button size="sm" variant="outline">
              Open Admin Importer
            </Button>
          </Link>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {DATA_SOURCES_CATALOG.slice(0, 6).map((src) => (
              <div
                key={src.code}
                className="rounded-lg border border-border bg-canvas/70 p-3 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-text-primary">{src.name}</span>
                  <Badge variant={src.integrationStatus === 'Manual CSV Ready' ? 'positive' : 'neutral'}>
                    {src.integrationStatus}
                  </Badge>
                </div>
                <p className="text-[11px] text-text-secondary">{src.availableData}</p>
                <p className="text-[10px] text-text-muted">Limitation: {src.limitations}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
