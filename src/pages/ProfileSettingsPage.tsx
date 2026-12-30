import { useState } from 'react';
import { CheckCircle2, Database, Lock, ShieldCheck } from 'lucide-react';
import { getEnvConfigStatus } from '@/lib/env';
import { getBackendAvailability } from '@/lib/supabase';
import { ROLE_DEFINITIONS } from '@/types/auth';
import { useToast } from '@/hooks/useToast';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ErrorState,
  SectionHeader,
  Select,
  SkeletonCard,
} from '@/components/common';

export function ProfileSettingsPage() {
  const env = getEnvConfigStatus();
  const backend = getBackendAvailability();
  const { pushToast } = useToast();

  const [areaDisplayUnit, setAreaDisplayUnit] = useState<'sqft' | 'sqm'>('sqft');
  const [previewStates, setPreviewStates] = useState<'normal' | 'skeleton' | 'error'>('normal');

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Profile & Settings"
        subtitle="Role permission boundaries, display preferences, and environment-driven Supabase diagnostics."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Supabase &amp; PostGIS Diagnostics</CardTitle>
              <CardDescription>
                Reads only public VITE_* variables; service-role keys are blocked from frontend access.
              </CardDescription>
            </div>
            <Database className="h-4 w-4 text-info" aria-hidden="true" />
          </CardHeader>

          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-border bg-canvas/70 px-3 py-2.5">
              <span className="text-text-secondary">Client Configuration</span>
              <Badge variant={env.isSupabaseConfigured ? 'positive' : 'warning'}>
                {env.isSupabaseConfigured ? 'Configured' : 'Unconfigured (Local Pilot)'}
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-canvas/70 px-3 py-2.5">
              <span className="text-text-secondary">Supabase Host</span>
              <span className="font-mono text-text-primary">
                {backend.hostPreview ?? 'Not set (.env.local)'}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border bg-canvas/70 px-3 py-2.5">
              <span className="text-text-secondary">SQL Migrations</span>
              <Badge variant="positive">0001–0005 Ready</Badge>
            </div>
            <p className="text-text-secondary leading-relaxed">{backend.statusMessage}</p>
            {backend.warnings.length > 0 ? (
              <div className="rounded-lg border border-negative/40 bg-negative/10 p-3 text-negative space-y-1">
                {backend.warnings.map((w) => (
                  <p key={w}>{w}</p>
                ))}
              </div>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Display Preferences &amp; UI State Check</CardTitle>
              <CardDescription>Verify toast, skeleton loading, and error states.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select
              label="Preferred Display Area Unit"
              value={areaDisplayUnit}
              onChange={(e) => setAreaDisplayUnit(e.target.value as 'sqft' | 'sqm')}
              options={[
                { value: 'sqft', label: 'Square Feet (sq ft) — MMR Standard' },
                { value: 'sqm', label: 'Square Metres (sq m) — RERA Metric' },
              ]}
            />

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  pushToast({
                    title: 'Preference updated in session',
                    description: `Display unit set to ${areaDisplayUnit}.`,
                    variant: 'success',
                  })
                }
              >
                Test Toast
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setPreviewStates((s) => (s === 'skeleton' ? 'normal' : 'skeleton'))
                }
              >
                {previewStates === 'skeleton' ? 'Hide Skeleton' : 'Preview Skeleton'}
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setPreviewStates((s) => (s === 'error' ? 'normal' : 'error'))}
              >
                {previewStates === 'error' ? 'Hide Error' : 'Preview ErrorState'}
              </Button>
            </div>

            {previewStates === 'skeleton' ? <SkeletonCard /> : null}
            {previewStates === 'error' ? (
              <ErrorState
                message="Sample recoverable error state — never exposes internal stack traces or keys."
                onRetry={() => setPreviewStates('normal')}
              />
            ) : null}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>LANDX Role Architecture &amp; Escalation Protections</CardTitle>
            <CardDescription>
              Users default to buyer_investor. Elevated roles are never self-assigned via client UI.
            </CardDescription>
          </div>
          <ShieldCheck className="h-4 w-4 text-positive" aria-hidden="true" />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.values(ROLE_DEFINITIONS).map((def) => (
              <div
                key={def.role}
                className="rounded-lg border border-border bg-canvas/70 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-text-primary">{def.label}</span>
                  <Badge variant={def.role === 'admin' ? 'negative' : def.role === 'buyer_investor' ? 'positive' : 'warning'}>
                    {def.role === 'admin' ? (
                      <span className="inline-flex items-center gap-1">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Server-only
                      </span>
                    ) : (
                      def.role
                    )}
                  </Badge>
                </div>
                <p className="text-xs text-text-secondary">{def.summary}</p>
                <p className="text-[11px] font-medium text-info">{def.approvalRule}</p>
                <ul className="space-y-1 text-[11px] text-text-muted pt-1">
                  {def.capabilities.map((cap) => (
                    <li key={cap} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-positive shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{cap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
