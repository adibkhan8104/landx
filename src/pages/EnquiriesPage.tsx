import { Link } from 'react-router-dom';
import { MessageSquareText, ShieldCheck } from 'lucide-react';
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

export function EnquiriesPage() {
  return (
    <div className="space-y-6">
      <SectionHeader
        title="Enquiries & Site Visits"
        subtitle="Buyer-seller enquiry history and site visit scheduling with strict contact privacy."
        actions={<Badge variant="neutral">Authenticated RLS Gate</Badge>}
      />

      <Card>
        <CardHeader>
          <CardTitle>Enquiry Isolation &amp; Anti-Spam Rules</CardTitle>
          <ShieldCheck className="h-4 w-4 text-positive" aria-hidden="true" />
        </CardHeader>
        <CardContent className="text-xs text-text-secondary space-y-1.5 leading-relaxed">
          <p>• Buyers can view only enquiries they authored; sellers can view only enquiries linked to their own listings.</p>
          <p>• Submitting an enquiry is not a property purchase, escrow deposit, or binding transfer.</p>
        </CardContent>
      </Card>

      <EmptyState
        icon={<MessageSquareText className="h-5 w-5" aria-hidden="true" />}
        title="No persisted enquiries yet"
        description="Because the app is running without live authenticated Supabase persistence, LANDX does not store or fabricate enquiry records."
        action={
          <Link to="/marketplace">
            <Button variant="primary" size="sm">Inspect Demo Listings</Button>
          </Link>
        }
      />
    </div>
  );
}
