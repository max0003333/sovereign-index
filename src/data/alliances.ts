import { AllianceDefinition, AllianceId, ComputedCountry } from '../types';

export const ALLIANCES: AllianceDefinition[] = [
  {
    id: 'NATO',
    name: 'North Atlantic Treaty Organization',
    shortName: 'NATO',
    category: 'Military Alliance',
    founded: 1949,
    headquarters: 'Brussels, Belgium',
    description: 'Transatlantic collective defense pact uniting North American and European armed forces under Article 5 mutual security.',
    color: '#1D4ED8',
    members: [
      'USA', 'CAN', 'GBR', 'FRA', 'DEU', 'ITA', 'ESP', 'POL',
      'NLD', 'BEL', 'PRT', 'GRC', 'TUR', 'NOR', 'DNK', 'ISL',
      'CZE', 'HUN', 'SVK', 'BGR', 'ROU', 'EST', 'LVA', 'LTU',
      'SVN', 'HRV', 'ALB', 'MNE', 'MKD', 'FIN', 'SWE', 'LUX',
    ],
  },
  {
    id: 'BRICS+',
    name: 'BRICS+ Expanded Bloc',
    shortName: 'BRICS+',
    category: 'Economic & Geopolitical',
    founded: 2009,
    headquarters: 'Shanghai (NDB)',
    description: 'Major emerging-market coalition advocating multipolar trade, local-currency settlement, and Global South development finance.',
    color: '#B45309',
    members: [
      'BRA', 'RUS', 'IND', 'CHN', 'ZAF',
      'EGY', 'ETH', 'IRN', 'ARE', 'IDN',
    ],
  },
  {
    id: 'EU',
    name: 'European Union',
    shortName: 'EU',
    category: 'Political & Economic Union',
    founded: 1993,
    headquarters: 'Brussels, Belgium',
    description: 'Single-market supranational union with harmonized trade policy, regulatory standard-setting, and shared monetary institutions.',
    color: '#0369A1',
    members: [
      'AUT', 'BEL', 'BGR', 'HRV', 'CYP', 'CZE', 'DNK', 'EST', 'FIN',
      'FRA', 'DEU', 'GRC', 'HUN', 'IRL', 'ITA', 'LVA', 'LTU', 'LUX',
      'MLT', 'NLD', 'POL', 'PRT', 'ROU', 'SVK', 'SVN', 'ESP', 'SWE',
    ],
  },
  {
    id: 'G7',
    name: 'Group of Seven',
    shortName: 'G7',
    category: 'Economic & Geopolitical',
    founded: 1975,
    headquarters: 'Rotating Presidency',
    description: 'Forum of the world’s largest advanced industrial democracies coordinating macroeconomic policy, security, and global finance.',
    color: '#4338CA',
    members: ['USA', 'CAN', 'GBR', 'FRA', 'DEU', 'ITA', 'JPN'],
  },
  {
    id: 'G20',
    name: 'Group of Twenty',
    shortName: 'G20',
    category: 'Economic & Geopolitical',
    founded: 1999,
    headquarters: 'Rotating Presidency',
    description: 'Premier intergovernmental forum of major developed and emerging economies representing over 80% of global GDP.',
    color: '#0F766E',
    members: [
      'ARG', 'AUS', 'BRA', 'CAN', 'CHN', 'FRA', 'DEU', 'IND', 'IDN', 'ITA',
      'JPN', 'MEX', 'RUS', 'SAU', 'ZAF', 'KOR', 'TUR', 'GBR', 'USA',
    ],
  },
  {
    id: 'QUAD',
    name: 'Quadrilateral Security Dialogue',
    shortName: 'QUAD',
    category: 'Strategic Dialogue',
    founded: 2007,
    headquarters: 'Indo-Pacific Dialogue',
    description: 'Strategic Indo-Pacific partnership focused on maritime security, resilient tech supply chains, and regional infrastructure.',
    color: '#6D28D9',
    members: ['USA', 'IND', 'JPN', 'AUS'],
  },
  {
    id: 'ASEAN',
    name: 'Association of Southeast Asian Nations',
    shortName: 'ASEAN',
    category: 'Regional Bloc',
    founded: 1967,
    headquarters: 'Jakarta, Indonesia',
    description: 'Fast-growing Southeast Asian trade and diplomatic bloc anchoring Indo-Pacific manufacturing and maritime transit.',
    color: '#15803D',
    members: ['BRN', 'KHM', 'IDN', 'LAO', 'MYS', 'MMR', 'PHL', 'SGP', 'THA', 'VNM'],
  },
  {
    id: 'Arab League',
    name: 'League of Arab States',
    shortName: 'Arab League',
    category: 'Regional Bloc',
    founded: 1945,
    headquarters: 'Cairo, Egypt',
    description: 'Pan-Arab regional organization spanning North Africa and the Middle East coordinating trade, energy, and cultural ties.',
    color: '#BE123C',
    members: [
      'DZA', 'BHR', 'COM', 'DJI', 'EGY', 'IRQ', 'JOR', 'KWT', 'LBN', 'LBY', 'MRT',
      'MAR', 'OMN', 'PSE', 'QAT', 'SAU', 'SOM', 'SDN', 'SYR', 'TUN', 'ARE', 'YEM',
    ],
  },
];

export const ALLIANCE_MAP: Record<AllianceId, AllianceDefinition> = ALLIANCES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<AllianceId, AllianceDefinition>
);

export function getCountryAlliances(iso3: string): AllianceDefinition[] {
  return ALLIANCES.filter((a) => a.members.includes(iso3));
}

export interface AllianceAggregateStats {
  alliance: AllianceDefinition;
  members: ComputedCountry[];
  totalGdpBillions: number;
  worldGdpSharePct: number;
  totalPopulationM: number;
  worldPopSharePct: number;
  weightedPerCapita: number;
  totalDefenseBudgetB: number;
  worldDefenseSharePct: number;
  totalActivePersonnelK: number;
  totalTanks: number;
  totalAircraft: number;
  totalFighters: number;
  totalHelicopters: number;
  totalTransport: number;
  totalNavalFleet: number;
  nuclearMemberCount: number;
  avgSoftPower: number;
  avgStrength: number;
}

export function computeAllianceStats(
  alliance: AllianceDefinition,
  allCountries: ComputedCountry[]
): AllianceAggregateStats {
  const memberSet = new Set(alliance.members);
  const members = allCountries
    .filter((c) => memberSet.has(c.iso3))
    .sort((a, b) => b.overallStrength - a.overallStrength);

  const worldGdp = allCountries.reduce((sum, c) => sum + c.gdpBillions, 0) || 1;
  const worldPop = allCountries.reduce((sum, c) => sum + c.populationM, 0) || 1;
  const worldDef = allCountries.reduce((sum, c) => sum + c.defenseBudgetB, 0) || 1;

  const totalGdpBillions = members.reduce((sum, c) => sum + c.gdpBillions, 0);
  const totalPopulationM = members.reduce((sum, c) => sum + c.populationM, 0);
  const totalDefenseBudgetB = members.reduce((sum, c) => sum + c.defenseBudgetB, 0);
  const totalActivePersonnelK = members.reduce(
    (sum, c) => sum + c.militaryBreakdown.activePersonnelK,
    0
  );
  const totalTanks = members.reduce((sum, c) => sum + c.militaryBreakdown.tanks, 0);
  const totalAircraft = members.reduce((sum, c) => sum + c.militaryBreakdown.aircraft.total, 0);
  const totalFighters = members.reduce((sum, c) => sum + c.militaryBreakdown.aircraft.fighters, 0);
  const totalHelicopters = members.reduce(
    (sum, c) => sum + c.militaryBreakdown.aircraft.helicopters,
    0
  );
  const totalTransport = members.reduce((sum, c) => sum + c.militaryBreakdown.aircraft.transport, 0);
  const totalNavalFleet = members.reduce((sum, c) => sum + c.militaryBreakdown.navalFleet, 0);
  const nuclearMemberCount = members.filter(
    (c) => c.militaryBreakdown.nuclearStatus === 'Confirmed'
  ).length;
  const avgSoftPower = members.length
    ? members.reduce((sum, c) => sum + c.softPowerScore, 0) / members.length
    : 0;
  const avgStrength = members.length
    ? members.reduce((sum, c) => sum + c.overallStrength, 0) / members.length
    : 0;

  return {
    alliance,
    members,
    totalGdpBillions,
    worldGdpSharePct: (totalGdpBillions / worldGdp) * 100,
    totalPopulationM,
    worldPopSharePct: (totalPopulationM / worldPop) * 100,
    weightedPerCapita: totalPopulationM > 0 ? (totalGdpBillions * 1000) / totalPopulationM : 0,
    totalDefenseBudgetB,
    worldDefenseSharePct: (totalDefenseBudgetB / worldDef) * 100,
    totalActivePersonnelK,
    totalTanks,
    totalAircraft,
    totalFighters,
    totalHelicopters,
    totalTransport,
    totalNavalFleet,
    nuclearMemberCount,
    avgSoftPower,
    avgStrength,
  };
}
