export type Region =
  | 'Asia'
  | 'Europe'
  | 'North America'
  | 'South America'
  | 'Middle East'
  | 'Africa'
  | 'Oceania';

export type InfluenceType =
  | 'Global Superpower'
  | 'Economic Powerhouse'
  | 'Cultural & Diplomatic'
  | 'Hard Power Specialist'
  | 'Regional Power'
  | 'High-Income Niche'
  | 'Emerging Growth Hub'
  | 'Developing Economy';

export interface SoftPowerPillars {
  diplomacy: number; // 0-100
  culture: number;   // 0-100
  education: number; // 0-100
  trade: number;     // 0-100
}

export interface SoftPowerDimension {
  score: number;      // 0-100
  highlights: string; // Concise plain-English examples
}

export interface SoftPowerCultureBreakdown {
  cinemaEntertainment: SoftPowerDimension;
  musicPopCulture: SoftPowerDimension;
  globalSports: SoftPowerDimension;
  tourismAppeal: SoftPowerDimension & { annualVisitorsM: number };
  cuisineLanguageEdu: SoftPowerDimension;
  digitalGamingBrands: SoftPowerDimension;
  isCulturalCinemaHub: boolean;
  hubLabel?: string;
}

export type NuclearStatus = 'Confirmed' | 'NATO Sharing' | 'None';

export interface AircraftBreakdown {
  total: number;
  fighters: number;
  helicopters: number;
  transport: number;
}

export type NuclearTriadStatus =
  | 'Full Nuclear Triad'
  | 'Assessed / Undeclared Triad'
  | 'Nuclear Dyad (Air & Sea)'
  | 'Nuclear Dyad (Land & Air)'
  | 'Sea-Based Deterrent'
  | 'Land-Based / Developing Sea'
  | 'NATO Nuclear Sharing'
  | 'None';

export interface NuclearTriadProfile {
  status: NuclearTriadStatus;
  isConfirmedTriad: boolean;
  hasLandLeg: boolean;
  hasAirLeg: boolean;
  hasSeaLeg: boolean;
  landSystems: string;
  airSystems: string;
  seaSystems: string;
  summary: string;
}

export interface MilitaryBreakdown {
  activePersonnelK: number;
  tanks: number;
  aircraft: AircraftBreakdown;
  navalFleet: number;
  defenseBudgetB: number;
  nuclearStatus: NuclearStatus;
  nuclearWarheads: number;
  nuclearTriad: NuclearTriadProfile;
}

export type ConflictStatus =
  | 'Peaceful'
  | 'Border Tension'
  | 'Proxy Involvement'
  | 'Active Conflict';

export type PoliticalSystem =
  | 'Parliamentary Democracy'
  | 'Presidential Republic'
  | 'Semi-Presidential Republic'
  | 'Federal Republic'
  | 'Constitutional Monarchy'
  | 'Absolute Monarchy'
  | 'One-Party State'
  | 'Authoritarian Republic'
  | 'Military / Transitional';

export interface LeadershipAndConflict {
  leaderName: string;
  leaderTitle: string;
  politicalSystem: PoliticalSystem;
  conflictStatus: ConflictStatus;
  conflictSummary: string;
}

export interface LivingStandards {
  lifeExpectancy: number;    // Years
  healthcareIndex: number;   // 0-100
  educationIndex: number;    // 0-100
  peaceSafetyRank: number;   // 1..197 (1 = safest)
  peaceSafetyScore: number;  // 0-100
  costOfLivingIndex: number; // 0-110 (NYC = 100 baseline)
}

export interface TradeProfile {
  exportsBillions: number;
  importsBillions: number;
  tradeBalanceBillions: number;
  topExports: string[];
  topImports: string[];
  topPartners: string[]; // ISO3 codes
}

export interface MaritimeRoute {
  id: string;
  name: string;
  corridor: string;
  annualValue: string;
  primaryCargo: string;
  coordinates: [number, number][]; // [lon, lat]
}

export interface TradeChokepoint {
  id: string;
  name: string;
  region: string;
  coordinates: [number, number]; // [lon, lat]
  dailyTradeVolume: string;
  globalShare: string;
  riskLevel: 'Moderate' | 'Elevated' | 'High';
  strategicImportance: string;
  keyCommodities: string[];
  adjacentIsos: string[];
}

export interface AviationHub {
  iata: string;
  name: string;
  city: string;
  iso3: string;
  coordinates: [number, number]; // [lon, lat]
  annualPassengersM: number;
  globalRank: number;
  flagCarriers: string[];
  directDestinations: number;
  strategicRole: string;
}

export interface FlightCorridor {
  id: string;
  fromIata: string;
  toIata: string;
  corridorName: string;
  annualPassengersM: number;
  flightTimeHrs: string;
  fromCoords: [number, number];
  toCoords: [number, number];
}

export interface AviationProfile {
  primaryHubName: string;
  primaryHubIata: string;
  annualPassengersM: number;     // Total national annual air passengers (millions)
  majorAirlines: string[];       // Flag carrier & major national airlines
  passportMobilityScore: number; // Visa-free / VOA destinations (out of 197)
  connectivityScore: number;     // 0-100 direct global aviation connectivity index
  connectivityRank: number;      // 1..197 global rank (1 = most connected)
  isMegaHubNation: boolean;
}

export type LandCorridorMode =
  | 'High-Speed Rail'
  | 'Transcontinental Rail'
  | 'Continental Highway'
  | 'Rail & Highway Corridor';

export interface LandCorridor {
  id: string;
  name: string;
  shortName: string;
  mode: LandCorridorMode;
  region: string;
  lengthKm: number;
  maxSpeedKmh?: number;
  endpoints: string;
  focusCoords: [number, number]; // [lon, lat] for 3D globe centering
  coordinates: [number, number][]; // Array of [lon, lat] waypoints
  connectedIsos: string[];
  strategicImportance: string;
}

export interface LandTransportProfile {
  railNetworkKm: number;           // Total national railway network length (km)
  highSpeedRailKm: number;         // Operational high-speed rail length (km, >=200 km/h)
  hsrTopSpeedKmh: number;          // Operational top speed (km/h), 0 if no HSR
  hsrStatusNote?: string;          // Optional context (e.g., "Under Construction" or flagship line)
  pavedRoadNetworkKm: number;      // Total paved road & highway network length (km)
  evMetroTransitScore: number;     // 0-100 EV adoption & urban metro transit score
  transitHighlights: string;       // Concise highlight of EV, metro, and highway systems
  infrastructureQualityScore: number; // 0-100 WEF/World Bank LPI-calibrated score
  infrastructureQualityRank: number;  // 1..197 unique global rank (1 = highest quality)
}

export type LgbtqLegalStatus =
  | 'Marriage Equality Recognized'
  | 'Civil Unions Recognized'
  | 'Legal Protections'
  | 'No Recognition / Limited'
  | 'Criminalized / Restricted';

export type DemographicSubMetric =
  | 'singleAdultPct'
  | 'medianAge'
  | 'urbanPct'
  | 'lgbtqEquality';

export interface DemographicsProfile {
  populationGrowthPct: number;       // Annual population growth %
  malePct: number;                   // Male share % (0-100)
  femalePct: number;                 // Female share % (100 - malePct)
  sexRatioMalePer100Female: number;  // Males per 100 females
  medianAge: number;                 // Median age in years
  urbanPct: number;                  // Urban population share %
  ruralPct: number;                  // Rural population share %
  singleAdultPct: number;            // Estimated adult single / unmarried population %
  avgAgeFirstMarriage: number;       // Average age at first marriage (years)
  avgHouseholdSize: number;          // Average persons per household
  householdProfileLabel: 'High Single-Adult Share' | 'Balanced Households' | 'Family-Centric Society';
  lgbtqLegalStatus: LgbtqLegalStatus;
  lgbtqAdultSharePct: number | null; // Public survey estimate %, or null if unreported/no census
  lgbtqSurveySource?: string;        // Public survey attribution when available
  lgbtqEqualityScore: number;        // 0-100 factual legal & social equality index
  lgbtqEqualityRank: number;         // 1..197 global equality rank
}

export type SpaceCapabilityTier =
  | 'Human Spaceflight & Deep Space'
  | 'Lunar & Planetary Missions'
  | 'Orbital Launch Capable'
  | 'Satellite Operator'
  | 'Emerging / Partner';

export type CyberCapabilityTier =
  | 'Tier 1 Cyber Superpower'
  | 'Tier 2 Advanced Operations'
  | 'Tier 3 Regional Capability'
  | 'Defensive / Developing';

export type SpaceTechSubMetric =
  | 'aiTechScore'
  | 'spaceStatus'
  | 'activeSatellites'
  | 'semiconductorHubs'
  | 'cyberWarfare';

export interface SpaceTechProfile {
  spaceAgency: string;
  spaceStatus: SpaceCapabilityTier;
  hasHumanSpaceflight: boolean;
  hasLunarMarsMissions: boolean;
  spaceHighlights: string;
  activeSatellites: number;
  aiTechScore: number;           // 0-100 AI & Tech Innovation Score
  aiTechRank: number;            // 1..197 global rank
  aiTechHighlights: string;
  isSemiconductorHub: boolean;
  semiconductorRole: string;
  semiconductorScore: number;    // 0-100 global supply-chain weight
  cyberCapabilityScore: number;  // 0-100 Cyber Warfare & Defense score
  cyberTier: CyberCapabilityTier;
  cyberHighlights: string;
}

export type ResourceKey = 'oil' | 'gas' | 'gold' | 'uranium' | 'lithiumRareEarths';

export type EnergyIndependence =
  | 'Net Exporter'
  | 'Self-Sufficient'
  | 'Partial Importer'
  | 'Heavy Importer';

export interface ResourceProfile {
  oilBillionBarrels: number;
  gasTrillionCubicM: number;
  goldTonnes: number;
  uraniumThousandTonnes: number;
  lithiumRareEarthsScore: number; // 0-100 strategic critical mineral index
  lithiumMt: number;
  rareEarthsMt: number;
  energyIndependence: EnergyIndependence;
  primaryResources: string[];
}

export interface HistoricalPoint {
  year: number;
  gdpBillions: number;
  populationM: number;
  isProjected?: boolean;
}

export interface ProjectionsProfile {
  series: HistoricalPoint[]; // 2000, 2005, 2010, 2015, 2020, 2026, 2030, 2040, 2050
  gdp2030Billions: number;
  gdp2050Billions: number;
  rank2026: number;
  rank2030: number;
  rank2050: number;
  cagr2000to2026: number;
  cagr2026to2050: number;
}

export type GlobalIndexCategory =
  | 'humanSocial'
  | 'governanceFreedom'
  | 'innovationCyber'
  | 'climateSustainability';

export type GlobalIndexKey =
  | 'hdi'
  | 'happiness'
  | 'healthcareLife'
  | 'educationLiteracy'
  | 'democracy'
  | 'cpi'
  | 'ruleOfLawPress'
  | 'govStability'
  | 'terrorismImpact'
  | 'gii'
  | 'gci'
  | 'aiDigitalReadiness'
  | 'passportMobility'
  | 'epi'
  | 'cleanEnergy'
  | 'climateRisk';

export type SecurityWatchlistStatus =
  | 'High Terrorism Impact'
  | 'FATF Grey/Black List Monitored'
  | 'Sanctioned / State-Sponsor Watchlist'
  | 'Elevated Insurgency Risk'
  | 'Low Risk / Secure';

export interface SecurityRiskProfile {
  terrorismImpactScore: number; // 0-100 GTI severity index (higher = greater impact)
  gtiRawScore: number;          // 0.00-10.00 Global Terrorism Index raw scale
  watchlistStatus: SecurityWatchlistStatus;
  isHighTerrorismImpact: boolean;
  fatfStatus:
    | 'Black List (Call for Action)'
    | 'Grey List (Increased Monitoring)'
    | 'Compliant / Standard';
  isSanctionedWatchlist: boolean;
  benchmarkNote: string;
}

export interface GlobalIndexValue {
  score: number;      // 0-100 normalized score (higher = stronger / better, or higher impact for risk indices)
  rawValue: number;   // Native scale raw metric (e.g. HDI 0.967, Happiness 7.74, GTI 7.82)
  rawDisplay: string; // Human-readable formatted raw score
}

export type GlobalIndicesProfile = Record<GlobalIndexKey, GlobalIndexValue>;

export interface CountryRecord {
  iso3: string;
  iso2: string;
  numericId: string; // ISO 3166-1 numeric 3-digit string matching world-atlas
  name: string;
  region: Region;
  capital: string;
  populationM: number;         // Population in millions
  gdpBillions: number;         // Nominal GDP in USD Billions
  gdpGrowth: number;           // Annual real GDP growth %
  perCapitaUsd: number;        // Nominal GDP per capita in USD
  militaryScore: number;       // 0-100 normalized Military Strength score
  defenseBudgetB: number;      // Annual defense budget in USD Billions
  activePersonnelK: number;    // Active military personnel in thousands
  nuclearCapable: boolean;
  militaryBreakdown: MilitaryBreakdown;
  leadership: LeadershipAndConflict;
  livingStandards: LivingStandards;
  demographics: DemographicsProfile;
  trade: TradeProfile;
  aviation: AviationProfile;
  landTransport: LandTransportProfile;
  spaceTech: SpaceTechProfile;
  resources: ResourceProfile;
  projections: ProjectionsProfile;
  globalIndices: GlobalIndicesProfile;
  securityRisk: SecurityRiskProfile;
  softPowerScore: number;      // 0-100 Global Soft Power score
  softPowerPillars: SoftPowerPillars;
  softPowerBreakdown: SoftPowerCultureBreakdown;
  influenceType: InfluenceType;
  influenceDrivers: string[];  // Key soft power / geopolitical drivers
}

export interface StrengthWeights {
  gdp: number;
  military: number;
  perCapita: number;
  softPower: number;
}

export interface ComputedCountry extends CountryRecord {
  overallStrength: number; // 0-100 weighted composite score
  hardPowerScore: number;  // 0-100 combined military + economic scale score
  ranks: {
    overall: number;
    gdp: number;
    perCapita: number;
    military: number;
    softPower: number;
  };
  globalIndexRanks: Record<GlobalIndexKey, number>;
}

export type AllianceId =
  | 'NATO'
  | 'BRICS+'
  | 'EU'
  | 'G7'
  | 'G20'
  | 'QUAD'
  | 'ASEAN'
  | 'Arab League';

export interface AllianceDefinition {
  id: AllianceId;
  name: string;
  shortName: string;
  category: 'Military Alliance' | 'Economic & Geopolitical' | 'Political & Economic Union' | 'Strategic Dialogue' | 'Regional Bloc';
  founded: number;
  headquarters: string;
  description: string;
  color: string;
  members: string[]; // ISO3 codes
}

export type MapMetric =
  | 'overallStrength'
  | 'gdpBillions'
  | 'militaryScore'
  | 'perCapitaUsd'
  | 'softPowerScore'
  | 'influenceType'
  | 'conflictStatus'
  | 'resources'
  | 'demographics'
  | 'spaceTech'
  | 'globalIndex';

export type ActiveView = 'atlas' | 'rankings' | 'alliances' | 'matrix' | 'tiers' | 'compare';
