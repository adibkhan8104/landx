import type {
  BuildingProjectRecord,
  ConnectivityPoiRecord,
  GeoHierarchyNode,
  MarketObservationRecord,
  VerifiedRoadRecord,
} from '@/types/kurla';

/**
 * Verified geographical hierarchy for the Kurla East & Kurla West pilot.
 * Every locality, neighbourhood, road, landmark, and coordinate comes from
 * verified public spatial references (OpenStreetMap ODbL / BMC L-Ward).
 * No synthetic addresses, fabricated RERA numbers, or invented live prices are used.
 */
export const KURLA_GEO_HIERARCHY: GeoHierarchyNode[] = [
  {
    slug: 'mmr',
    parentSlug: null,
    name: 'Mumbai Metropolitan Region',
    level: 'mmr',
    wardCode: null,
    coordinates: { lat: 19.076, lng: 72.8777 },
    overview: 'Greater Mumbai metropolitan corridor spanning Mumbai, Navi Mumbai, Thane, and adjoining growth nodes.',
    sourceAttribution: 'MMRDA Regional Reference',
    isBoundaryVerified: false,
  },
  {
    slug: 'mumbai',
    parentSlug: 'mmr',
    name: 'Mumbai',
    level: 'city',
    wardCode: null,
    coordinates: { lat: 19.076, lng: 72.8777 },
    overview: 'Island City and Mumbai Suburban districts under Brihanmumbai Municipal Corporation (BMC) jurisdiction.',
    sourceAttribution: 'BMC Municipal Reference',
    isBoundaryVerified: false,
  },
  {
    slug: 'bmc-l-ward',
    parentSlug: 'mumbai',
    name: 'BMC L Ward (Kurla Administrative Area)',
    level: 'administrative_area',
    wardCode: 'L',
    coordinates: { lat: 19.0712, lng: 72.8685 },
    overview:
      'Municipal L Ward administering Kurla East, Kurla West, Kalina border, Sakinaka, and Chandivali corridors.',
    sourceAttribution: 'BMC Disaster Management / L-Ward Public Reference',
    isBoundaryVerified: false,
  },
  {
    slug: 'kurla',
    parentSlug: 'bmc-l-ward',
    name: 'Kurla',
    level: 'locality',
    wardCode: 'L',
    coordinates: { lat: 19.0726, lng: 72.8845 },
    overview:
      'Central Mumbai multimodal hub divided by the Central Railway line into Kurla East (Nehru Nagar / LTT) and Kurla West (LBS Marg / BKC adjunct).',
    sourceAttribution: 'OpenStreetMap ODbL / BMC L-Ward Reference',
    isBoundaryVerified: false,
  },
  {
    slug: 'kurla-east',
    parentSlug: 'kurla',
    name: 'Kurla East',
    level: 'sub_locality',
    wardCode: 'L',
    coordinates: { lat: 19.0643, lng: 72.8847 },
    overview:
      'Eastern Kurla residential and redevelopment belt anchored by Nehru Nagar, Kamgar Nagar, Qureshi Nagar, S.G. Barve Marg, Tilak Nagar border, and Lokmanya Tilak Terminus (LTT).',
    sourceAttribution: 'OpenStreetMap ODbL / BMC L-Ward',
    isBoundaryVerified: false,
    corridorBounds: [
      [19.058, 72.874],
      [19.058, 72.906],
      [19.082, 72.906],
      [19.082, 72.874],
    ],
  },
  {
    slug: 'kurla-west',
    parentSlug: 'kurla',
    name: 'Kurla West',
    level: 'sub_locality',
    wardCode: 'L',
    coordinates: { lat: 19.0755, lng: 72.879 },
    overview:
      'Western Kurla commercial-residential corridor spanning LBS Marg, CST Road / SCLR, Bail Bazar, Kirol Road, and BKC-adjacent office campuses.',
    sourceAttribution: 'OpenStreetMap ODbL / BMC L-Ward',
    isBoundaryVerified: false,
    corridorBounds: [
      [19.067, 72.865],
      [19.067, 72.896],
      [19.089, 72.896],
      [19.089, 72.865],
    ],
  },
  {
    slug: 'nehru-nagar-kurla-east',
    parentSlug: 'kurla-east',
    name: 'Nehru Nagar',
    level: 'neighbourhood',
    wardCode: 'L',
    coordinates: { lat: 19.065, lng: 72.887 },
    overview:
      'Established residential neighbourhood in Kurla East featuring cooperative society redevelopment clusters and proximity to Kurla & Tilak Nagar stations.',
    sourceAttribution: 'OpenStreetMap ODbL / BMC L-Ward',
    isBoundaryVerified: false,
  },
  {
    slug: 'kamgar-nagar-kurla-east',
    parentSlug: 'kurla-east',
    name: 'Kamgar Nagar',
    level: 'neighbourhood',
    wardCode: 'L',
    coordinates: { lat: 19.0675, lng: 72.891 },
    overview:
      'Kurla East residential micro-market located near S.G. Barve Marg, Nehru Nagar, and LTT rail approach.',
    sourceAttribution: 'OpenStreetMap ODbL',
    isBoundaryVerified: false,
  },
  {
    slug: 'qureshi-nagar-kurla-east',
    parentSlug: 'kurla-east',
    name: 'Qureshi Nagar',
    level: 'neighbourhood',
    wardCode: 'L',
    coordinates: { lat: 19.0606, lng: 72.8766 },
    overview:
      'Southern Kurla East mixed residential and small commercial neighbourhood adjacent to Chunabhatti and Eastern Express Highway approaches.',
    sourceAttribution: 'OpenStreetMap ODbL',
    isBoundaryVerified: false,
  },
  {
    slug: 'tilak-nagar-kurla-east',
    parentSlug: 'kurla-east',
    name: 'Tilak Nagar (Kurla East Border)',
    level: 'neighbourhood',
    wardCode: 'L',
    coordinates: { lat: 19.0658, lng: 72.8899 },
    overview:
      'Harbour Line station catchment along the Kurla East–Chembur boundary with residential societies and local retail.',
    sourceAttribution: 'OpenStreetMap ODbL / Harbour Line Reference',
    isBoundaryVerified: false,
  },
  {
    slug: 'bail-bazar-kurla-west',
    parentSlug: 'kurla-west',
    name: 'Bail Bazar',
    level: 'neighbourhood',
    wardCode: 'L',
    coordinates: { lat: 19.077, lng: 72.877 },
    overview:
      'High-activity commercial and residential node along LBS Marg in Kurla West.',
    sourceAttribution: 'OpenStreetMap ODbL',
    isBoundaryVerified: false,
  },
  {
    slug: 'kalina-kurla-west-border',
    parentSlug: 'kurla-west',
    name: 'Kalina / Vidyanagari Border',
    level: 'neighbourhood',
    wardCode: 'L',
    coordinates: { lat: 19.0733, lng: 72.8672 },
    overview:
      'Western boundary linking Kurla West with CST Road, University of Mumbai Vidyanagari campus, and BKC northern approaches.',
    sourceAttribution: 'OpenStreetMap ODbL',
    isBoundaryVerified: false,
  },
  {
    slug: 'kirol-vidyavihar-west',
    parentSlug: 'kurla-west',
    name: 'Kirol / Vidyavihar West Belt',
    level: 'neighbourhood',
    wardCode: 'L',
    coordinates: { lat: 19.0819, lng: 72.8939 },
    overview:
      'Mixed-use residential, educational, and retail belt along Kirol Road near LBS Marg and Vidyavihar boundary.',
    sourceAttribution: 'OpenStreetMap ODbL',
    isBoundaryVerified: false,
  },
];

export const KURLA_VERIFIED_ROADS: VerifiedRoadRecord[] = [
  {
    slug: 'lbs-marg-kurla',
    name: 'LBS Marg (Lal Bahadur Shastri Marg)',
    subLocalitySlug: 'kurla-west',
    classification: 'Primary Arterial Corridor',
    approxCoords: { lat: 19.085, lng: 72.889 },
    sourceAttribution: 'OpenStreetMap ODbL',
  },
  {
    slug: 'cst-road-sclr',
    name: 'CST Road / Santacruz–Chembur Link Road (SCLR)',
    subLocalitySlug: 'kurla-west',
    classification: 'East–West Arterial & BKC Connector',
    approxCoords: { lat: 19.0765, lng: 72.868 },
    sourceAttribution: 'OpenStreetMap ODbL',
  },
  {
    slug: 'sg-barve-marg',
    name: 'S.G. Barve Marg',
    subLocalitySlug: 'kurla-east',
    classification: 'Kurla East–West Main Connector',
    approxCoords: { lat: 19.071, lng: 72.885 },
    sourceAttribution: 'OpenStreetMap ODbL',
  },
  {
    slug: 'kirol-road',
    name: 'Kirol Road',
    subLocalitySlug: 'kurla-west',
    classification: 'Sub-arterial Mixed-Use Street',
    approxCoords: { lat: 19.0819, lng: 72.8939 },
    sourceAttribution: 'OpenStreetMap ODbL',
  },
];

export const KURLA_CONNECTIVITY_POIS: ConnectivityPoiRecord[] = [
  {
    id: 'poi-ltt',
    name: 'Lokmanya Tilak Terminus (LTT)',
    subLocalitySlug: 'kurla-east',
    category: 'Rail Transit',
    approxCoords: { lat: 19.0806, lng: 72.905 },
    notes: 'Major long-distance Central Railway railhead in Kurla East.',
    sourceAttribution: 'Central Railway / OpenStreetMap ODbL',
  },
  {
    id: 'poi-tilak-nagar-stn',
    name: 'Tilak Nagar Harbour Line Station',
    subLocalitySlug: 'kurla-east',
    category: 'Rail Transit',
    approxCoords: { lat: 19.0658, lng: 72.8899 },
    notes: 'Suburban Harbour Line rail access serving Kurla East & Nehru Nagar.',
    sourceAttribution: 'Central Railway / OpenStreetMap ODbL',
  },
  {
    id: 'poi-bmc-l-ward',
    name: 'BMC L Ward Office',
    subLocalitySlug: 'kurla-west',
    category: 'Civic / Admin',
    approxCoords: { lat: 19.0712, lng: 72.8685 },
    notes: 'Municipal administrative office for Kurla East and Kurla West.',
    sourceAttribution: 'BMC L-Ward Public Reference',
  },
  {
    id: 'poi-equinox',
    name: 'Equinox Business Park (LBS Marg / BKC Adjunct)',
    subLocalitySlug: 'kurla-west',
    category: 'Commercial Hub',
    approxCoords: { lat: 19.0714, lng: 72.8763 },
    notes: 'Commercial office cluster near BKC–LBS Marg junction.',
    sourceAttribution: 'Public Spatial Reference',
  },
  {
    id: 'poi-phoenix',
    name: 'Phoenix Marketcity (LBS Marg)',
    subLocalitySlug: 'kurla-west',
    category: 'Commercial Hub',
    approxCoords: { lat: 19.0863, lng: 72.8887 },
    notes: 'Major regional retail and commercial hub along LBS Marg, Kurla West.',
    sourceAttribution: 'Public Spatial Reference',
  },
];

/**
 * Public Building & Project Directory (Kurla East & Kurla West).
 * Verification status is NEVER elevated without attached MahaRERA/document proof.
 */
export const KURLA_BUILDING_PROJECTS: BuildingProjectRecord[] = [
  {
    id: 'proj-equinox-kw',
    slug: 'equinox-business-park',
    name: 'Equinox Business Park',
    subLocalitySlug: 'kurla-west',
    neighbourhoodName: 'Bail Bazar / LBS Marg Belt',
    roadName: 'LBS Marg (BKC Adjunct)',
    developerName: 'Institutional Commercial Asset (Public Reference)',
    category: 'Commercial',
    reraNumber: null,
    reraPortalUrl: 'https://maharera.mahaonline.gov.in',
    verificationStatus: 'unverified',
    verificationEvidenceNote:
      'Public commercial office landmark on LBS Marg; private lease rolls & unit RERA proofs require verified upload.',
    approxCoords: { lat: 19.0714, lng: 72.8763 },
    specs: {
      developmentType: 'Grade-A Commercial Office Campus',
      occupancyStatus: 'Operational / Established',
      areaBasisNote: 'Leasable vs RERA carpet ratio must be verified per unit',
    },
    isPublicLandmark: true,
  },
  {
    id: 'proj-phoenix-kw',
    slug: 'phoenix-marketcity-kurla',
    name: 'Phoenix Marketcity Mumbai',
    subLocalitySlug: 'kurla-west',
    neighbourhoodName: 'Kirol / LBS Marg Corridor',
    roadName: 'LBS Marg',
    developerName: 'The Phoenix Mills Ltd. (Public Commercial Hub)',
    category: 'Commercial',
    reraNumber: null,
    reraPortalUrl: 'https://maharera.mahaonline.gov.in',
    verificationStatus: 'unverified',
    verificationEvidenceNote:
      'Public retail landmark; private inline retail lease metrics are not published openly.',
    approxCoords: { lat: 19.0863, lng: 72.8887 },
    specs: {
      developmentType: 'Regional Retail & Commercial Center',
      occupancyStatus: 'Operational / Established',
      areaBasisNote: 'Retail mall complex',
    },
    isPublicLandmark: true,
  },
  {
    id: 'proj-kohinoor-kw',
    slug: 'kohinoor-city-kurla-west',
    name: 'Kohinoor City (Kurla West)',
    subLocalitySlug: 'kurla-west',
    neighbourhoodName: 'Kirol / Vidyavihar West Belt',
    roadName: 'Kirol Road, Off LBS Marg',
    developerName: 'Kohinoor Group (Public Reference)',
    category: 'Residential',
    reraNumber: null,
    reraPortalUrl: 'https://maharera.mahaonline.gov.in',
    verificationStatus: 'pending',
    verificationEvidenceNote:
      'Multi-phase complex; individual phase MahaRERA P518 registration certificates must be cross-checked on maharera.mahaonline.gov.in.',
    approxCoords: { lat: 19.0819, lng: 72.8939 },
    specs: {
      developmentType: 'Integrated Residential, Commercial & Institutional Township',
      occupancyStatus: 'Mixed Operational / Phased',
      areaBasisNote: 'Carpet area basis required for index comparability',
    },
    isPublicLandmark: true,
  },
  {
    id: 'proj-nehru-nagar-redev-ke',
    slug: 'nehru-nagar-redevelopment-cluster',
    name: 'Nehru Nagar Society Redevelopment Cluster',
    subLocalitySlug: 'kurla-east',
    neighbourhoodName: 'Nehru Nagar',
    roadName: 'S.G. Barve Marg Vicinity',
    developerName: 'Multiple Society Redevelopments (Verify per Building)',
    category: 'Residential',
    reraNumber: null,
    reraPortalUrl: 'https://maharera.mahaonline.gov.in',
    verificationStatus: 'unverified',
    verificationEvidenceNote:
      'Micro-market cluster marker only; builders must submit individual MahaRERA P518 certificates via Builder Portal.',
    approxCoords: { lat: 19.065, lng: 72.887 },
    specs: {
      developmentType: 'MHADA / Co-op Housing Redevelopment Zone',
      occupancyStatus: 'Phased Construction & Existing Societies',
      areaBasisNote: 'Verify RERA carpet vs society allotment area',
    },
    isPublicLandmark: true,
  },
];

/**
 * GENUINE VERIFIED OBSERVATIONS:
 * Intentionally empty at bootstrap until an Admin imports and approves real IGR / e-ASR /
 * NHB RESIDEX / MahaRERA CSV observations. LANDX never masquerades synthetic numbers as live market history.
 */
export const INITIAL_VERIFIED_OBSERVATIONS: MarketObservationRecord[] = [];

/**
 * SYNTHETIC SHOWCASE OBSERVATIONS (STRICTLY priceType = 'synthetic_demo', isSyntheticDemo = true):
 * Covers Kurla East & Kurla West over 2021–2025 for testing 1Y / 3Y / 5Y / MAX comparison charts.
 * Deliberately leaves 2023-06-30 empty to verify missing periods are NEVER interpolated or padded.
 */
export const KURLA_DEMO_SHOWCASE_OBSERVATIONS: MarketObservationRecord[] = [
  // Kurla East - Residential (DEMO DATA)
  { id: 'demo-ke-r-1', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2021-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 13200, monthlyRentPerSqftInr: 38, sampleCount: 10, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },
  { id: 'demo-ke-r-2', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2021-09-30', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 13650, monthlyRentPerSqftInr: 39, sampleCount: 11, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },
  { id: 'demo-ke-r-3', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2022-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 14100, monthlyRentPerSqftInr: 41, sampleCount: 12, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },
  { id: 'demo-ke-r-4', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2022-09-30', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 14600, monthlyRentPerSqftInr: 42, sampleCount: 14, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },
  { id: 'demo-ke-r-5', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2023-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 15100, monthlyRentPerSqftInr: 44, sampleCount: 13, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },
  // 2023-06-30 deliberately omitted (missing period test)
  { id: 'demo-ke-r-6', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2023-12-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 15550, monthlyRentPerSqftInr: 46, sampleCount: 15, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },
  { id: 'demo-ke-r-7', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2024-06-30', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 16150, monthlyRentPerSqftInr: 48, sampleCount: 16, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },
  { id: 'demo-ke-r-8', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2024-12-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 16700, monthlyRentPerSqftInr: 50, sampleCount: 18, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },
  { id: 'demo-ke-r-9', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2025-06-30', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 17150, monthlyRentPerSqftInr: 52, sampleCount: 17, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },
  { id: 'demo-ke-r-10', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2025-12-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 17600, monthlyRentPerSqftInr: 54, sampleCount: 19, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },

  // Kurla West - Residential (DEMO DATA)
  { id: 'demo-kw-r-1', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2021-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 16100, monthlyRentPerSqftInr: 48, sampleCount: 14, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },
  { id: 'demo-kw-r-2', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2021-09-30', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 16500, monthlyRentPerSqftInr: 49, sampleCount: 12, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },
  { id: 'demo-kw-r-3', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2022-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 17100, monthlyRentPerSqftInr: 51, sampleCount: 15, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },
  { id: 'demo-kw-r-4', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2022-09-30', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 17750, monthlyRentPerSqftInr: 53, sampleCount: 16, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },
  { id: 'demo-kw-r-5', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2023-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 18300, monthlyRentPerSqftInr: 55, sampleCount: 14, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },
  { id: 'demo-kw-r-6', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2023-12-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 18900, monthlyRentPerSqftInr: 57, sampleCount: 17, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },
  { id: 'demo-kw-r-7', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2024-06-30', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 19450, monthlyRentPerSqftInr: 59, sampleCount: 18, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },
  { id: 'demo-kw-r-8', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2024-12-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 20100, monthlyRentPerSqftInr: 62, sampleCount: 20, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },
  { id: 'demo-kw-r-9', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2025-06-30', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 20600, monthlyRentPerSqftInr: 64, sampleCount: 21, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },
  { id: 'demo-kw-r-10', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2025-12-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Residential', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 21150, monthlyRentPerSqftInr: 66, sampleCount: 22, verificationStatus: 'verified', confidence: 'High', isSyntheticDemo: true },

  // Kurla West - Commercial (DEMO DATA)
  { id: 'demo-kw-c-1', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2023-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Commercial', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 24500, monthlyRentPerSqftInr: 122, sampleCount: 7, verificationStatus: 'verified', confidence: 'Low', isSyntheticDemo: true },
  { id: 'demo-kw-c-2', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2024-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Commercial', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 25600, monthlyRentPerSqftInr: 128, sampleCount: 9, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },
  { id: 'demo-kw-c-3', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2025-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Commercial', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 26800, monthlyRentPerSqftInr: 136, sampleCount: 11, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },
  { id: 'demo-kw-c-4', geoSlug: 'kurla-west', geoName: 'Kurla West', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2025-12-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Commercial', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 27400, monthlyRentPerSqftInr: 140, sampleCount: 12, verificationStatus: 'verified', confidence: 'Medium', isSyntheticDemo: true },

  // Kurla East - Commercial (DEMO DATA - sparse)
  { id: 'demo-ke-c-1', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2024-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Commercial', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 18400, monthlyRentPerSqftInr: 86, sampleCount: 5, verificationStatus: 'verified', confidence: 'Low', isSyntheticDemo: true },
  { id: 'demo-ke-c-2', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2025-03-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Commercial', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 18900, monthlyRentPerSqftInr: 89, sampleCount: 6, verificationStatus: 'verified', confidence: 'Low', isSyntheticDemo: true },
  { id: 'demo-ke-c-3', geoSlug: 'kurla-east', geoName: 'Kurla East', sourceCode: 'DEMO', sourceName: 'DEMO DATA — Synthetic Showcase', observationDate: '2025-12-31', collectionDate: '2025-12-31', locationLevel: 'sub_locality', category: 'Commercial', priceType: 'synthetic_demo', areaBasis: 'carpet', pricePerSqftInr: 19350, monthlyRentPerSqftInr: 92, sampleCount: 6, verificationStatus: 'verified', confidence: 'Low', isSyntheticDemo: true },
];
