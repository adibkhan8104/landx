import { useState } from 'react';
import { KurlaMapExplorer } from '@/components/maps/KurlaMapExplorer';
import { SectionHeader } from '@/components/common';
import { DemoNoticeBanner } from '@/components/investment/DemoNoticeBanner';

export function MapExplorerPage() {
  const [selectedDivision, setSelectedDivision] = useState<'all' | 'kurla-east' | 'kurla-west'>(
    'all'
  );

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Map Explorer — Kurla East & West Pilot"
        subtitle="Interactive 2D Kurla & BMC L Ward spatial explorer displaying verified public landmarks, roads, projects, and approximate listing zones."
      />

      <DemoNoticeBanner
        title="Spatial Reference + Demo Listings"
        message="Geographic markers use verified public OpenStreetMap ODbL / BMC L Ward coordinates; exact residential unit addresses are masked."
      />

      <KurlaMapExplorer
        selectedDivision={selectedDivision}
        onSelectDivision={setSelectedDivision}
      />
    </div>
  );
}
