import { useState } from 'react';
import { HardHat, Layers } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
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
    dataScope: 'seller_role_requests + projects_buildings + rera_registration_no',
    accessRule: 'Private corporate docs restricted to company owner & admin',
    status: 'RLS Enforced',
  },
  {
    module: 'Project Inventory & Unit Matrix',
    dataScope: 'properties linked via project_id (carpet area normalized)',
    accessRule: 'Public visibility only after admin verification approval',
    status: 'RLS Enforced',
  },
  {
    module: 'Kurla Pilot Public Project Directory',
    dataScope: 'Kurla East & Kurla West verified landmark registry',
    accessRule: 'Unverified without MahaRERA certificate proof',
    status: 'Live Directory',
  },
];

export function BuilderPortalPage() {
  const { isConfigured, authUser, hasRole, builderRequestStatus, requestSellerRole } = useAuth();
  const { pushToast } = useToast();

  const isVerifiedBuilder = hasRole('builder') || hasRole('admin');
  const [companyName, setCompanyName] = useState('');
  const [reraNo, setReraNo] = useState('');
  const [evidenceNotes, setEvidenceNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleRequestBuilder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await requestSellerRole({
      requestedRole: 'builder',
      organizationName: companyName,
      reraRegistrationNo: reraNo,
      evidenceNotes,
    });
    setSubmitting(false);
    pushToast({
      title: res.ok ? 'Builder verification submitted' : 'Submission failed',
      description: res.message,
      variant: res.ok ? 'success' : 'error',
    });
  };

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
        currentRole={isVerifiedBuilder ? 'builder' : 'buyer_investor'}
        explanation="Developer entities must submit company registration and MahaRERA compliance documents for admin verification before project units appear on the public marketplace."
      />

      {!isVerifiedBuilder ? (
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Request Builder / Developer Verification</CardTitle>
              <CardDescription>
                Current status: <Badge variant="warning">{builderRequestStatus}</Badge>
              </CardDescription>
            </div>
            <HardHat className="h-4 w-4 text-warning" aria-hidden="true" />
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRequestBuilder} className="space-y-3 max-w-xl">
              <Input
                label="Developer Legal Entity Name"
                placeholder="e.g., Kurla Urban Developers Pvt. Ltd."
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                required
              />
              <Input
                label="MahaRERA Registration Number (Optional at intake)"
                placeholder="e.g., P518000..."
                value={reraNo}
                onChange={(e) => setReraNo(e.target.value)}
              />
              <Input
                label="Compliance & Authorized Signatory Notes"
                value={evidenceNotes}
                onChange={(e) => setEvidenceNotes(e.target.value)}
                required
              />
              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                disabled={!isConfigured || !authUser || builderRequestStatus === 'pending'}
              >
                {builderRequestStatus === 'pending'
                  ? 'Builder Verification Pending Admin Review'
                  : 'Submit Builder Verification Request'}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Company Verification Checklist</CardTitle>
            <HardHat className="h-4 w-4 text-warning" aria-hidden="true" />
          </CardHeader>
          <CardContent className="text-xs text-text-secondary space-y-1.5">
            <p>• Legal entity registration &amp; authorized signatory verification</p>
            <p>• Project-level MahaRERA P518 identifier validation</p>
            <p>• Private compliance document storage (`property-documents` bucket)</p>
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
            <CardDescription>Relational PostgreSQL migrations &amp; RLS active in supabase/migrations/0003..0009.</CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={BUILDER_WORKFLOW_ROWS}
            rowKey={(r) => r.module}
            caption="Builder portal architecture"
          />
        </CardContent>
      </Card>
    </div>
  );
}
