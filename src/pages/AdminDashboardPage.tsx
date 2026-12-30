import { DatabaseZap, FileCheck2, Globe, ShieldCheck, Users } from 'lucide-react';
import { useMarketObservations } from '@/hooks/useMarketObservations';
import { DATA_SOURCES_CATALOG } from '@/services/dataSourcesCatalog';
import type { DataSourceSpec } from '@/types/kurla';
import {
  Badge,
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
import { AdminCsvImportPanel } from '@/components/forms/AdminCsvImportPanel';
import { RoleBoundaryBanner } from '@/components/investment/RoleBoundaryBanner';

export function AdminDashboardPage() {
  const { pendingObservations, verifiedObservations, importJobs } = useMarketObservations();

  const sourceColumns: DataTableColumn<DataSourceSpec>[] = [
    {
      key: 'name',
      header: 'Source & Coverage',
      render: (r) => (
        <div className="space-y-0.5 max-w-xs">
          <div className="font-semibold text-text-primary">{r.name}</div>
          <div className="text-[11px] text-text-muted">{r.geographicCoverage}</div>
        </div>
      ),
    },
    {
      key: 'api',
      header: 'Access & API Availability',
      render: (r) => (
        <div className="text-xs text-text-secondary max-w-xs space-y-0.5">
          <p>{r.apiAvailability}</p>
          <p className="text-[11px] text-text-muted">{r.accessMethod}</p>
        </div>
      ),
    },
    {
      key: 'license',
      header: 'Licence & Limitations',
      render: (r) => (
        <div className="text-xs text-text-secondary max-w-sm space-y-0.5">
          <p>{r.licenseRestrictions}</p>
          <p className="text-[11px] text-warning">{r.limitations}</p>
        </div>
      ),
    },
    {
      key: 'freq',
      header: 'Update Cadence',
      render: (r) => <span className="text-xs text-text-secondary">{r.updateFrequency}</span>,
    },
    {
      key: 'status',
      header: 'Integration',
      align: 'right',
      render: (r) => (
        <Badge
          variant={
            r.integrationStatus === 'Manual CSV Ready'
              ? 'positive'
              : r.integrationStatus === 'Commercial License Required'
                ? 'warning'
                : 'neutral'
          }
        >
          {r.integrationStatus}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Admin Dashboard — Data Ingestion & Governance"
        subtitle="Import CSV market observations, approve verification queues, and inspect real-world source availability."
      />

      <RoleBoundaryBanner
        requiredRole="Platform Admin (Server-Provisioned Only)"
        explanation="Admin permissions cannot be granted via registration or UI toggles. In live Supabase mode, market_observations writes require auth_has_role('admin') enforced by PostgreSQL RLS."
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatTile
          label="Pending Observations"
          value={String(pendingObservations.length)}
          badgeText="QUEUE"
          badgeVariant={pendingObservations.length > 0 ? 'warning' : 'neutral'}
          meta="Staged CSV & manual entries awaiting review"
          icon={<FileCheck2 className="h-3.5 w-3.5 text-warning" aria-hidden="true" />}
        />
        <StatTile
          label="Verified Observations"
          value={String(verifiedObservations.length)}
          badgeText="NON-SYNTHETIC"
          badgeVariant="positive"
          meta="Excluded from synthetic_demo showcase"
          icon={<ShieldCheck className="h-3.5 w-3.5 text-positive" aria-hidden="true" />}
        />
        <StatTile
          label="CSV Import Jobs"
          value={String(importJobs.length)}
          badgeText="PROVENANCE"
          badgeVariant="info"
          meta="Tracked with accepted/rejected row audit"
          icon={<DatabaseZap className="h-3.5 w-3.5 text-info" aria-hidden="true" />}
        />
        <StatTile
          label="Documented Data Sources"
          value={String(DATA_SOURCES_CATALOG.length)}
          badgeText="AUDITED"
          badgeVariant="neutral"
          meta="IGR, MahaRERA, RBI, NHB, BMC, OSM, Licensed"
          icon={<Users className="h-3.5 w-3.5 text-text-secondary" aria-hidden="true" />}
        />
      </div>

      {/* Interactive Admin CSV Import & Manual Verification Workflow */}
      <AdminCsvImportPanel />

      {/* Researched Source Availability Table */}
      <Card>
        <CardHeader>
          <div>
            <div className="flex items-center gap-2">
              <CardTitle>Real Estate Data Source Research &amp; Availability Audit</CardTitle>
              <Globe className="h-4 w-4 text-info" aria-hidden="true" />
            </div>
            <CardDescription>
              Honest assessment of official portals, API availability, licensing constraints, and why unavailable datasets require manual CSV entry.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={sourceColumns}
            data={DATA_SOURCES_CATALOG}
            rowKey={(r) => r.code}
            caption="Data source availability and licensing audit"
          />
        </CardContent>
      </Card>
    </div>
  );
}
