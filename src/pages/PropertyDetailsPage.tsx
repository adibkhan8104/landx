import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertTriangle, Lock, MapPin, Send, ShieldCheck } from 'lucide-react';
import { formatArea, formatAreaBasis, formatInr } from '@/lib/formatters';
import { getPropertyById, submitEnquiryAttempt } from '@/services/listingService';
import { useToast } from '@/hooks/useToast';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Modal,
  SectionHeader,
} from '@/components/common';
import { DemoNoticeBanner } from '@/components/investment/DemoNoticeBanner';

export function PropertyDetailsPage() {
  const { id } = useParams();
  const { data: property } = getPropertyById(id);
  const { pushToast } = useToast();
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);
  const [message, setMessage] = useState('');

  if (!property) {
    return (
      <div className="space-y-4">
        <SectionHeader title="Property Details" />
        <EmptyState
          title="Property record not found"
          description={`No demo listing matched ID "${id}".`}
          action={
            <Link to="/marketplace">
              <Button variant="primary">Back to Marketplace</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleEnquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = submitEnquiryAttempt(property.id);
    pushToast({
      title: res.ok ? 'Enquiry submitted' : 'Authenticated backend required',
      description: res.message,
      variant: res.ok ? 'success' : 'warning',
    });
    setEnquiryModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={property.title}
        subtitle={`${property.approxLocationLabel} • ${property.region} • Updated ${property.updatedAt}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Link to={`/localities/${property.localitySlug}`}>
              <Button variant="outline" size="sm">
                Locality Profile
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setEnquiryModalOpen(true)}
              leftIcon={<Send className="h-3.5 w-3.5" aria-hidden="true" />}
            >
              Enquire / Request Visit
            </Button>
          </div>
        }
      />

      <DemoNoticeBanner />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Asset Specifications &amp; Valuation Context</CardTitle>
              <CardDescription>{property.sourceLabel}</CardDescription>
            </div>
            <div className="flex items-center gap-1.5">
              <Badge variant="demo">DEMO DATA</Badge>
              <Badge variant={property.verificationStatus === 'verified' ? 'positive' : 'warning'}>
                {property.verificationStatus}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-lg border border-border bg-canvas/70 p-3">
                <p className="text-[11px] text-text-muted">Asking Price</p>
                <p className="mt-1 text-base font-semibold tabular-nums-strict">
                  {formatInr(property.askingPriceInr, true)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-canvas/70 p-3">
                <p className="text-[11px] text-text-muted">Rate / sq ft</p>
                <p className="mt-1 text-base font-semibold tabular-nums-strict">
                  {formatInr(property.pricePerSqftInr)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-canvas/70 p-3">
                <p className="text-[11px] text-text-muted">Area</p>
                <p className="mt-1 text-sm font-semibold tabular-nums-strict">
                  {formatArea(property.areaValue, property.areaUnit)}
                </p>
              </div>
              <div className="rounded-lg border border-border bg-canvas/70 p-3">
                <p className="text-[11px] text-text-muted">Area Basis</p>
                <p className="mt-1 text-sm font-semibold">
                  {formatAreaBasis(property.areaBasis)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
                  Key Attributes
                </h3>
                <ul className="space-y-1.5 text-xs text-text-secondary">
                  {property.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <ShieldCheck className="h-4 w-4 text-positive shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
                  Disclosed Risks &amp; Caveats
                </h3>
                <ul className="space-y-1.5 text-xs text-text-secondary">
                  {property.risks.map((risk) => (
                    <li key={risk} className="flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 text-warning shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Privacy &amp; Seller Boundary</CardTitle>
            <Lock className="h-4 w-4 text-info" aria-hidden="true" />
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-text-secondary">
            <div className="flex items-start gap-2 rounded-lg border border-border bg-canvas/70 p-3">
              <MapPin className="h-4 w-4 text-positive shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="font-medium text-text-primary">Approximate Public Location</p>
                <p className="mt-0.5">
                  Coords ({property.approximateCoords.lat.toFixed(3)},{' '}
                  {property.approximateCoords.lng.toFixed(3)}). Exact unit number and ownership documents remain isolated in <code className="text-text-primary">property_private_details</code>.
                </p>
              </div>
            </div>
            <p>
              Seller slot: <strong className="text-text-primary">{property.sellerDisplayName}</strong>
            </p>
            <p>
              Status: <strong className="text-text-primary capitalize">{property.listingStatus}</strong>
            </p>
            <p className="text-[11px] text-text-muted">
              LANDX is a discovery and intelligence terminal — enquiries do not create legally binding purchases or escrow payments.
            </p>
          </CardContent>
        </Card>
      </div>

      <Modal
        open={enquiryModalOpen}
        onClose={() => setEnquiryModalOpen(false)}
        title="Enquiry & Site Visit Request (Backend Gate)"
        description="Offline pilot mode blocks simulated submission instead of pretending an enquiry was persisted."
        footer={
          <>
            <Button variant="ghost" onClick={() => setEnquiryModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" form="enquiry-gate-form">
              Verify Backend Gate
            </Button>
          </>
        }
      >
        <form id="enquiry-gate-form" onSubmit={handleEnquirySubmit} className="space-y-3">
          <Input
            label="Message to Seller"
            placeholder="Interested in carpet area verification and site visit availability…"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </form>
      </Modal>
    </div>
  );
}
