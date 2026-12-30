import { useMemo, useState } from 'react';
import { Calculator } from 'lucide-react';
import { formatInr } from '@/lib/formatters';
import {
  Badge,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  SectionHeader,
  StatTile,
} from '@/components/common';

export function InvestmentCalculatorPage() {
  const [purchasePrice, setPurchasePrice] = useState('12000000');
  const [stampAndReg, setStampAndReg] = useState('840000');
  const [otherAcquisition, setOtherAcquisition] = useState('160000');
  const [monthlyRent, setMonthlyRent] = useState('36000');
  const [vacancyPct, setVacancyPct] = useState('5');
  const [annualOpEx, setAnnualOpEx] = useState('48000');

  const metrics = useMemo(() => {
    const price = Math.max(0, Number(purchasePrice) || 0);
    const stamp = Math.max(0, Number(stampAndReg) || 0);
    const other = Math.max(0, Number(otherAcquisition) || 0);
    const rent = Math.max(0, Number(monthlyRent) || 0);
    const vacancy = Math.min(100, Math.max(0, Number(vacancyPct) || 0));
    const opEx = Math.max(0, Number(annualOpEx) || 0);

    const totalAcquisitionCost = price + stamp + other;
    const grossAnnualRent = rent * 12;
    const effectiveAnnualRent = grossAnnualRent * (1 - vacancy / 100);
    const noi = effectiveAnnualRent - opEx;

    const grossYieldPct = price > 0 ? (grossAnnualRent / price) * 100 : null;
    const netYieldPct = totalAcquisitionCost > 0 ? (noi / totalAcquisitionCost) * 100 : null;

    return {
      totalAcquisitionCost,
      grossAnnualRent,
      effectiveAnnualRent,
      noi,
      grossYieldPct,
      netYieldPct,
    };
  }, [purchasePrice, stampAndReg, otherAcquisition, monthlyRent, vacancyPct, annualOpEx]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Investment Calculator"
        subtitle="Transparent acquisition cost and rental yield model. No guaranteed returns or hidden appreciation assumptions."
        actions={<Badge variant="info">Live Client Calculation Engine</Badge>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Editable Inputs &amp; Assumptions</CardTitle>
              <CardDescription>
                Enter your applicable stamp duty, registration, rent, vacancy, and expense figures.
              </CardDescription>
            </div>
            <Calculator className="h-4 w-4 text-positive" aria-hidden="true" />
          </CardHeader>

          <CardContent className="space-y-3.5">
            <Input
              label="Purchase Price"
              type="number"
              min={0}
              prefixNode="₹"
              value={purchasePrice}
              onChange={(e) => setPurchasePrice(e.target.value)}
            />
            <Input
              label="Stamp Duty & Registration (User-Entered)"
              type="number"
              min={0}
              prefixNode="₹"
              value={stampAndReg}
              onChange={(e) => setStampAndReg(e.target.value)}
              hint="Not hardcoded — adjust for Maharashtra locality & buyer rebates."
            />
            <Input
              label="Brokerage, Renovation & Other Costs"
              type="number"
              min={0}
              prefixNode="₹"
              value={otherAcquisition}
              onChange={(e) => setOtherAcquisition(e.target.value)}
            />
            <Input
              label="Expected Monthly Rent"
              type="number"
              min={0}
              prefixNode="₹"
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Vacancy Rate"
                type="number"
                min={0}
                max={100}
                suffixNode="%"
                value={vacancyPct}
                onChange={(e) => setVacancyPct(e.target.value)}
              />
              <Input
                label="Annual OpEx"
                type="number"
                min={0}
                prefixNode="₹"
                value={annualOpEx}
                onChange={(e) => setAnnualOpEx(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-3 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <StatTile
              label="Total Acquisition Cost"
              value={formatInr(metrics.totalAcquisitionCost, true)}
              meta={formatInr(metrics.totalAcquisitionCost)}
              badgeText="LIVE CALC"
              badgeVariant="info"
            />
            <StatTile
              label="Net Annual Operating Income"
              value={formatInr(metrics.noi)}
              direction={metrics.noi > 0 ? 'positive' : metrics.noi < 0 ? 'negative' : 'neutral'}
              deltaText={metrics.noi >= 0 ? 'Positive NOI' : 'Negative NOI'}
              meta={`Effective rent ${formatInr(metrics.effectiveAnnualRent)} − OpEx`}
            />
            <StatTile
              label="Gross Rental Yield (on Price)"
              value={metrics.grossYieldPct !== null ? `${metrics.grossYieldPct.toFixed(2)}%` : 'N/A'}
              meta="Gross annual rent / Purchase price"
              badgeText="FORMULA"
              badgeVariant="neutral"
            />
            <StatTile
              label="Net Rental Yield (on Total Cost)"
              value={metrics.netYieldPct !== null ? `${metrics.netYieldPct.toFixed(2)}%` : 'N/A'}
              direction={
                metrics.netYieldPct === null
                  ? 'neutral'
                  : metrics.netYieldPct >= 0
                    ? 'positive'
                    : 'negative'
              }
              meta="Net operating income / Total acquisition cost"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Formula Transparency</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-text-secondary space-y-2 leading-relaxed">
              <p>
                <strong className="text-text-primary">Rental Yield Model:</strong> Gross Rent = Monthly Rent × 12; Effective Rent = Gross Rent × (1 − Vacancy); NOI = Effective Rent − Annual OpEx; Net Yield = NOI / Total Acquisition Cost × 100.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
