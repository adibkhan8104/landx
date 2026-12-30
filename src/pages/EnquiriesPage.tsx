import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquareText, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { fetchScopedEnquiriesInDb, type DbEnquiryRecord } from '@/services/workspaceDbService';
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
  const { isConfigured, authUser } = useAuth();
  const [enquiries, setEnquiries] = useState<DbEnquiryRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isConfigured || !authUser) return;
    let mounted = true;
    setLoading(true);
    void fetchScopedEnquiriesInDb().then((rows) => {
      if (!mounted) return;
      setLoading(false);
      setEnquiries(rows);
    });
    return () => {
      mounted = false;
    };
  }, [authUser, isConfigured]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Enquiries & Site Visits"
        subtitle="Buyer-seller enquiry history and site visit scheduling protected by PostgreSQL RLS."
        actions={
          <Badge variant={isConfigured && authUser ? 'positive' : 'neutral'}>
            {isConfigured && authUser ? 'RLS Scoped Session' : 'Authenticated RLS Gate'}
          </Badge>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle>Enquiry Isolation &amp; Privacy Rules</CardTitle>
          <ShieldCheck className="h-4 w-4 text-positive" aria-hidden="true" />
        </CardHeader>
        <CardContent className="text-xs text-text-secondary space-y-1.5 leading-relaxed">
          <p>• Buyers read only enquiries they authored; sellers read only enquiries linked to their own listings.</p>
          <p>• Submitting an enquiry is not a property purchase, escrow deposit, or binding transfer.</p>
        </CardContent>
      </Card>

      {loading ? (
        <Card>
          <CardContent className="py-8 text-center text-xs text-text-secondary">
            Loading scoped enquiries…
          </CardContent>
        </Card>
      ) : enquiries.length === 0 ? (
        <EmptyState
          icon={<MessageSquareText className="h-5 w-5" aria-hidden="true" />}
          title="No persisted enquiries found"
          description={
            isConfigured && authUser
              ? 'Submit an enquiry on any published Marketplace listing to track it here.'
              : 'Connect Supabase and sign in to view or submit persisted enquiries.'
          }
          action={
            <Link to="/marketplace">
              <Button variant="primary" size="sm">Browse Marketplace</Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {enquiries.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-text-primary">{item.buyerName}</span>
                    <Badge variant="info">{item.status}</Badge>
                    {item.siteVisitRequested ? (
                      <Badge variant="warning">Site Visit: {item.preferredVisitDate || 'Requested'}</Badge>
                    ) : null}
                  </div>
                  <p className="text-text-secondary">{item.message}</p>
                  <p className="text-[11px] text-text-muted">
                    Contact ({item.preferredChannel}): {item.buyerContact} • {item.createdAt.slice(0, 10)}
                  </p>
                </div>
                <Link to={`/properties/${item.propertyId}`} className="text-info hover:underline shrink-0">
                  View Property →
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
