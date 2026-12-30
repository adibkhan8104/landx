import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatArea, formatAreaBasis, formatInr } from '@/lib/formatters';
import { useDemoSession } from '@/hooks/useDemoSession';
import { DEMO_LISTINGS } from '@/services/demoData';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  SectionHeader,
} from '@/components/common';
import { DemoNoticeBanner } from '@/components/investment/DemoNoticeBanner';

export function PropertyComparisonPage() {
  const { comparePropertyIds, toggleCompareProperty } = useDemoSession();
  const compared = DEMO_LISTINGS.filter((item) => comparePropertyIds.includes(item.id));

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Property Comparison"
        subtitle="Compare up to three properties across normalized area basis, indicative yield, verification, and risks."
        actions={
          <Link to="/marketplace">
            <Button variant="outline" size="sm">
              Select Listings
            </Button>
          </Link>
        }
      />

      <DemoNoticeBanner />

      {compared.length === 0 ? (
        <EmptyState
          title="No properties in comparison tray"
          description="Select up to three properties from the Marketplace to compare pricing, area basis, and risk factors."
          action={
            <Link to="/marketplace">
              <Button variant="primary">Browse Marketplace</Button>
            </Link>
          }
        />
      ) : (
        <Card padding="none" className="overflow-x-auto">
          <CardHeader className="px-5 pt-5 pb-3 mb-0 border-b border-border">
            <CardTitle>Side-by-Side Comparison ({compared.length}/3)</CardTitle>
            <Badge variant="neutral">No misleading winner badge shown</Badge>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-border bg-panel-elevated/60">
                  <th className="p-3.5 text-text-muted font-semibold w-48">Metric</th>
                  {compared.map((prop) => (
                    <th key={prop.id} className="p-3.5 text-text-primary font-semibold min-w-52">
                      <div className="flex items-start justify-between gap-2">
                        <Link to={`/properties/${prop.id}`} className="hover:text-positive">
                          {prop.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleCompareProperty(prop.id)}
                          aria-label={`Remove ${prop.title} from comparison`}
                          className="rounded p-1 text-text-muted hover:bg-panel hover:text-text-primary"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="p-3.5 text-text-secondary">Category / Locality</td>
                  {compared.map((p) => (
                    <td key={p.id} className="p-3.5">
                      {p.category} • {p.localityName} ({p.region})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 text-text-secondary">Asking Price</td>
                  {compared.map((p) => (
                    <td key={p.id} className="p-3.5 font-semibold tabular-nums-strict">
                      {formatInr(p.askingPriceInr, true)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 text-text-secondary">Rate per sq ft</td>
                  {compared.map((p) => (
                    <td key={p.id} className="p-3.5 tabular-nums-strict">
                      {formatInr(p.pricePerSqftInr)}/sq ft
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 text-text-secondary">Area &amp; Basis</td>
                  {compared.map((p) => (
                    <td key={p.id} className="p-3.5">
                      {formatArea(p.areaValue, p.areaUnit)} • {formatAreaBasis(p.areaBasis)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-3.5 text-text-secondary">Indicative Gross Yield</td>
                  {compared.map((p) => {
                    const grossYield =
                      p.monthlyRentAskingInr && p.askingPriceInr > 0
                        ? ((p.monthlyRentAskingInr * 12) / p.askingPriceInr) * 100
                        : null;
                    return (
                      <td key={p.id} className="p-3.5 tabular-nums-strict">
                        {grossYield !== null ? (
                          `${grossYield.toFixed(2)}% (Demo)`
                        ) : (
                          <Badge variant="insufficient">Insufficient Data</Badge>
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-3.5 text-text-secondary">Verification / Data Tag</td>
                  {compared.map((p) => (
                    <td key={p.id} className="p-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant={p.verificationStatus === 'verified' ? 'positive' : 'warning'}>
                          {p.verificationStatus}
                        </Badge>
                        <Badge variant="demo">DEMO</Badge>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
