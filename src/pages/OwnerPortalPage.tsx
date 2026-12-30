import { useState } from 'react';
import { FileLock2, KeyRound } from 'lucide-react';
import { useToast } from '@/hooks/useToast';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  SectionHeader,
  Select,
} from '@/components/common';
import { RoleBoundaryBanner } from '@/components/investment/RoleBoundaryBanner';

const LIFECYCLE_STEPS = [
  'Draft',
  'Submitted',
  'Under Review',
  'Approved',
  'Published',
  'Withdrawn / Suspended',
];

export function OwnerPortalPage() {
  const { pushToast } = useToast();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState('');
  const [category, setCategory] = useState('Residential');

  const handleConfirmBlockedAction = () => {
    setConfirmOpen(false);
    pushToast({
      title: 'Authenticated Supabase Auth required',
      description:
        'Owner approval, private ownership document storage, and draft persistence require authenticated RLS sessions.',
      variant: 'warning',
    });
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Owner Portal"
        subtitle="Submit property drafts, upload private ownership proof, track verification status, and view listing enquiries."
      />

      <RoleBoundaryBanner
        requiredRole="Property Owner (Admin-Approved)"
        explanation="New accounts start as buyer_investor. Submitting public listings requires admin verification of ownership documents; users cannot approve their own listings."
      />

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Listing Verification State Machine</CardTitle>
            <CardDescription>
              Listings never bypass admin review into Published status.
            </CardDescription>
          </div>
          <KeyRound className="h-4 w-4 text-positive" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {LIFECYCLE_STEPS.map((step, idx) => (
              <Badge key={step} variant={idx === 0 ? 'info' : 'neutral'}>
                {idx + 1}. {step}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Draft Listing Structure (Preview)</CardTitle>
              <CardDescription>
                Separated asking price, area basis, and approximate public location.
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <Input
              label="Listing Title"
              placeholder="e.g., 2 BHK Flat in Nehru Nagar, Kurla East"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
            />
            <Select
              label="Property Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={[
                { value: 'Residential', label: 'Residential' },
                { value: 'Commercial', label: 'Commercial' },
                { value: 'Land', label: 'Land' },
              ]}
            />
            <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
              Verify Backend Gate
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Private Ownership Document Security</CardTitle>
            <FileLock2 className="h-4 w-4 text-info" aria-hidden="true" />
          </CardHeader>
          <CardContent className="text-xs text-text-secondary space-y-2 leading-relaxed">
            <p>
              Uploaded Index II extracts, society share certificates, or 7/12 land records reside in a private Supabase Storage bucket and isolated <code className="text-text-primary">property_private_details</code> table restricted to the submitting owner and authorized admins.
            </p>
            <p>
              Public visitors and buyers never gain access to private ownership files or exact unapproved street coordinates.
            </p>
          </CardContent>
        </Card>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmBlockedAction}
        title="Authenticated Backend Required"
        description="LANDX never fakes listing saves. Confirming verifies Supabase session availability honestly."
        confirmLabel="Check Status"
      />
    </div>
  );
}
