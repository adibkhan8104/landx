import { HardHat, Layers } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DataTable,
  SectionHeader,
  type DataTableColumn,
} from '@/components/common';
import { RoleBoundaryBanner } from '@/components/investment/RoleBoundaryBanner';
import { ProjectDirectoryPanel } from '@/components/marketplace/ProjectDirectoryPanel';

interface BuilderModuleRow {
  module: string;
  dataScope: string;
  accessRule: string;
  status: string;
}

const BUILDER_WORKFLOW_ROWS: BuilderModuleRow[] = [
  {
    module: 'Company Registration & MahaRERA Profile',
    dataScope: 'projects_buildings + verification_status + rera_registration_no',
    accessRule: 'Private corporate docs restricted to company owner & admin',
    status: 'SQL Schema Ready',
  },
  {
    module: 'Project Inventory & Unit Matrix',
    dataScope: 'properties linked via project_id (carpet area normalized)',
    accessRule: 'Public visibility only after admin verification approval',
    status: 'SQL Schema Ready',
  },
  {
    module: 'Kurla Pilot Public Project Directory',
    dataScope: 'Kurla East & Kurla West verified landmark registry',
    accessRule: 'Unverified without MahaRERA certificate proof',
    status: 'Live Pilot Directory',
  },
];

export function BuilderPortalPage() {
  const columns: DataTableColumn<BuilderModuleRow>[] = [
    { key: 'module', header: 'Builder Module', render: (r) => <span className="font-medium">{r.module}</span> },
    { key: 'scope', header: 'Relational Scope', render: (r) => <code className="text-xs text-info">{r.dataScope}</code> },
    { key: 'access', header: 'Security Boundary', render: (r) => <span className="text-text-secondary">{r.accessRule}</span> },
    { key: 'status', header: 'Readiness', align: 'right', render: (r) => <Badge variant="neutral">{r.status}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Builder Portal"
        subtitle="Developer company verification, MahaRERA project registration, unit inventory, and Kurla pilot directory."
      />

      <RoleBoundaryBanner
        requiredRole="Builder / Developer (Admin-Verified)"
        explanation="Developer entities must submit company registration and MahaRERA compliance documents for admin verification before project units appear on the public marketplace."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Company Verification Checklist</CardTitle>
            <HardHat className="h-4 w-4 text-warning" aria-hidden="true" />
          </CardHeader>
          <CardContent className="text-xs text-text-secondary space-y-1.5">
            <p>• Legal entity registration &amp; authorized signatory verification</p>
            <p>• Project-level MahaRERA P518 identifier validation</p>
            <p>• Private compliance document storage (`builder-documents` bucket)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Unit Inventory Standardization</CardTitle>
            <Layers className="h-4 w-4 text-positive" aria-hidden="true" />
          </CardHeader>
          <CardContent className="text-xs text-text-secondary space-y-1.5">
            <p>• RERA Carpet Area tracked separately from super built-up claims</p>
            <p>• Base asking price isolated from verified IGR transaction indices</p>
            <p>• Dedicated project enquiry routing to verified developer accounts</p>
          </CardContent>
        </Card>
      </div>

      <ProjectDirectoryPanel />

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Builder Portal Module Architecture</CardTitle>
            <CardDescription>Relational PostgreSQL migrations prepared in supabase/migrations/0003.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={BUILDER_WORKFLOW_ROWS}
            rowKey={(r) => r.module}
            caption="Builder portal architecture roadmap"
          />
        </CardContent>
      </Card>
    </div>
  );
}
