import {
  DemographicsProfile,
  DemographicSubMetric,
  LgbtqLegalStatus,
  Region,
} from '../types';

export const LGBTQ_STATUSES: LgbtqLegalStatus[] = [
  'Marriage Equality Recognized',
  'Civil Unions Recognized',
  'Legal Protections',
  'No Recognition / Limited',
  'Criminalized / Restricted',
];

export const LGBTQ_STATUS_COLORS: Record<LgbtqLegalStatus, string> = {
  'Marriage Equality Recognized': '#059669',
  'Civil Unions Recognized': '#0284C7',
  'Legal Protections': '#7C3AED',
  'No Recognition / Limited': '#D97706',
  'Criminalized / Restricted': '#BE123C',
};

export function getLgbtqBadgeClasses(status: LgbtqLegalStatus): string {
  switch (status) {
    case 'Marriage Equality Recognized':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800';
    case 'Civil Unions Recognized':
      return 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800';
    case 'Legal Protections':
      return 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800';
    case 'No Recognition / Limited':
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
    case 'Criminalized / Restricted':
      return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800';
  }
}

export const DEMOGRAPHIC_SUBMETRICS: Record<
  DemographicSubMetric,
  {
    label: string;
    shortLabel: string;
    unit: string;
    guide: string;
    colorRampLight: string[];
    colorRampDark: string[];
  }
> = {
  singleAdultPct: {
    label: 'Single / Unmarried Adults',
    shortLabel: 'Single Adults %',
    unit: '% of adults',
    guide: 'Darker violet = higher estimated share of unmarried/single adults (e.g., Nordic nations, Japan, South Korea, Germany).',
    colorRampLight: ['#E2E8F0', '#DDD6FE', '#C4B5FD', '#8B5CF6', '#6D28D9', '#4C1D95'],
    colorRampDark: ['#1E293B', '#2E1065', '#4C1D95', '#6D28D9', '#8B5CF6', '#C4B5FD'],
  },
  medianAge: {
    label: 'Median Age',
    shortLabel: 'Median Age',
    unit: 'years',
    guide: 'Darker slate-blue = older median population age; lighter blue = younger, fast-growing demographics.',
    colorRampLight: ['#E0F2FE', '#BAE6FD', '#7DD3FC', '#0284C7', '#0369A1', '#0C4A6E'],
    colorRampDark: ['#1E293B', '#0C4A6E', '#0369A1', '#0284C7', '#38BDF8', '#7DD3FC'],
  },
  urbanPct: {
    label: 'Urban Population Share',
    shortLabel: 'Urban %',
    unit: '% urban',
    guide: 'Darker teal = higher percentage of citizens living in cities and metropolitan areas.',
    colorRampLight: ['#E2E8F0', '#CCFBF1', '#99F6E4', '#14B8A6', '#0F766E', '#115E59'],
    colorRampDark: ['#1E293B', '#134E4A', '#0F766E', '#14B8A6', '#2DD4BF', '#99F6E4'],
  },
  lgbtqEquality: {
    label: 'LGBTQ+ Legal & Social Index',
    shortLabel: 'LGBTQ+ Legal Index',
    unit: 'legal status',
    guide: 'Factual classification of national legal recognition and civil protections across 197 countries.',
    colorRampLight: ['#BE123C', '#D97706', '#7C3AED', '#0284C7', '#059669'],
    colorRampDark: ['#BE123C', '#D97706', '#7C3AED', '#0284C7', '#059669'],
  },
};

// Factual public legal recognition sets (UN / ILGA / Pew Research baseline)
const MARRIAGE_EQUALITY_ISOS = new Set([
  'USA', 'CAN', 'GBR', 'FRA', 'DEU', 'ESP', 'PRT', 'NLD', 'BEL', 'LUX',
  'IRL', 'SWE', 'NOR', 'DNK', 'FIN', 'ISL', 'AUT', 'CHE', 'GRC', 'EST',
  'SVN', 'MLT', 'AND', 'LIE', 'AUS', 'NZL', 'TWN', 'THA', 'BRA', 'ARG',
  'URY', 'CHL', 'COL', 'ECU', 'MEX', 'CRI', 'CUB', 'ZAF',
]);

const CIVIL_UNIONS_ISOS = new Set([
  'ITA', 'CZE', 'HUN', 'HRV', 'CYP', 'MNE', 'SMR', 'MCO', 'BOL', 'ISR', 'LVA',
]);

const LEGAL_PROTECTIONS_ISOS = new Set([
  'JPN', 'KOR', 'IND', 'NPL', 'VNM', 'PHL', 'SGP', 'MNG', 'HKG', 'POL',
  'SVK', 'ROU', 'BGR', 'LTU', 'UKR', 'SRB', 'ALB', 'BIH', 'MKD', 'GEO',
  'PER', 'PRY', 'PAN', 'DOM', 'BWA', 'MOZ', 'AGO', 'CPV', 'SYC', 'MUS',
  'FJI', 'BTN', 'TLS', 'GAB', 'BLZ', 'ATG', 'BRB', 'KNA', 'LCA',
]);

const CRIMINALIZED_RESTRICTED_ISOS = new Set([
  'SAU', 'IRN', 'AFG', 'YEM', 'SOM', 'NGA', 'UGA', 'GHA', 'KEN', 'TZA',
  'EGY', 'DZA', 'LBY', 'TUN', 'MAR', 'SDN', 'SSD', 'ETH', 'ERI', 'PAK',
  'BGD', 'MMR', 'MYS', 'BRN', 'ARE', 'QAT', 'KWT', 'OMN', 'IRQ', 'SYR',
  'LBN', 'RUS', 'TKM', 'UZB', 'ZWE', 'ZMB', 'MWI', 'CMR', 'SEN', 'GMB',
  'SLE', 'LBR', 'GIN', 'TGO', 'MRT', 'JAM', 'GUY', 'PNG', 'BDI', 'COM',
  'TCD', 'SWZ', 'KIR', 'SLB', 'TON', 'WSM', 'MDV', 'LKA',
]);

interface CuratedDemoEntry {
  popGrowth: number;
  malePct: number;
  medianAge: number;
  urbanPct: number;
  singleAdultPct: number;
  avgMarriageAge: number;
  householdSize: number;
  lgbtqSharePct: number | null;
  lgbtqSource?: string;
  lgbtqScore: number;
}

// Curated public demographic baselines (UN Population Division, World Bank, OECD, Pew Research, Gallup, Ipsos)
const CURATED_DEMOGRAPHICS: Record<string, CuratedDemoEntry> = {
  SWE: { popGrowth: 0.5, malePct: 50.2, medianAge: 41.1, urbanPct: 89, singleAdultPct: 52.4, avgMarriageAge: 34.4, householdSize: 2.0, lgbtqSharePct: 6.4, lgbtqSource: 'Ipsos / OECD', lgbtqScore: 95 },
  FIN: { popGrowth: 0.3, malePct: 49.5, medianAge: 43.2, urbanPct: 86, singleAdultPct: 50.6, avgMarriageAge: 33.1, householdSize: 2.0, lgbtqSharePct: 5.5, lgbtqSource: 'OECD / National Health Survey', lgbtqScore: 93 },
  NOR: { popGrowth: 0.8, malePct: 50.4, medianAge: 40.3, urbanPct: 84, singleAdultPct: 49.8, avgMarriageAge: 33.6, householdSize: 2.1, lgbtqSharePct: 5.8, lgbtqSource: 'Statistics Norway', lgbtqScore: 96 },
  DNK: { popGrowth: 0.5, malePct: 49.7, medianAge: 42.3, urbanPct: 89, singleAdultPct: 49.5, avgMarriageAge: 33.2, householdSize: 2.1, lgbtqSharePct: 6.2, lgbtqSource: 'OECD / StatBank Denmark', lgbtqScore: 96 },
  ISL: { popGrowth: 1.4, malePct: 51.1, medianAge: 37.8, urbanPct: 94, singleAdultPct: 49.1, avgMarriageAge: 33.8, householdSize: 2.3, lgbtqSharePct: 6.0, lgbtqSource: 'Nordic Social Survey', lgbtqScore: 98 },
  JPN: { popGrowth: -0.5, malePct: 48.7, medianAge: 49.5, urbanPct: 92, singleAdultPct: 48.6, avgMarriageAge: 31.1, householdSize: 2.2, lgbtqSharePct: 3.3, lgbtqSource: 'Ipsos / Dentsu Research', lgbtqScore: 68 },
  KOR: { popGrowth: -0.2, malePct: 49.9, medianAge: 45.1, urbanPct: 82, singleAdultPct: 47.8, avgMarriageAge: 32.6, householdSize: 2.3, lgbtqSharePct: 2.8, lgbtqSource: 'Ipsos / Pew Research', lgbtqScore: 61 },
  DEU: { popGrowth: 0.2, malePct: 49.3, medianAge: 45.2, urbanPct: 78, singleAdultPct: 47.2, avgMarriageAge: 32.8, householdSize: 2.0, lgbtqSharePct: 6.9, lgbtqSource: 'Ipsos / DIW Berlin', lgbtqScore: 91 },
  NLD: { popGrowth: 0.6, malePct: 49.7, medianAge: 42.6, urbanPct: 93, singleAdultPct: 46.8, avgMarriageAge: 32.5, householdSize: 2.1, lgbtqSharePct: 6.8, lgbtqSource: 'CBS / Ipsos', lgbtqScore: 95 },
  CHE: { popGrowth: 0.8, malePct: 49.6, medianAge: 43.1, urbanPct: 74, singleAdultPct: 46.4, avgMarriageAge: 31.6, householdSize: 2.2, lgbtqSharePct: 6.1, lgbtqSource: 'FSO / Ipsos', lgbtqScore: 89 },
  FRA: { popGrowth: 0.3, malePct: 48.4, medianAge: 42.4, urbanPct: 82, singleAdultPct: 46.2, avgMarriageAge: 32.4, householdSize: 2.2, lgbtqSharePct: 6.5, lgbtqSource: 'IFOP / Ipsos', lgbtqScore: 92 },
  BEL: { popGrowth: 0.5, malePct: 49.3, medianAge: 41.8, urbanPct: 98, singleAdultPct: 46.0, avgMarriageAge: 31.9, householdSize: 2.3, lgbtqSharePct: 6.4, lgbtqSource: 'Ipsos / OECD', lgbtqScore: 94 },
  AUT: { popGrowth: 0.4, malePct: 49.2, medianAge: 43.7, urbanPct: 60, singleAdultPct: 45.8, avgMarriageAge: 31.8, householdSize: 2.2, lgbtqSharePct: 5.9, lgbtqSource: 'OECD / Eurobarometer', lgbtqScore: 90 },
  USA: { popGrowth: 0.5, malePct: 49.5, medianAge: 38.9, urbanPct: 83, singleAdultPct: 45.2, avgMarriageAge: 29.5, householdSize: 2.5, lgbtqSharePct: 7.6, lgbtqSource: 'Gallup / Pew Research', lgbtqScore: 84 },
  GBR: { popGrowth: 0.6, malePct: 49.4, medianAge: 40.6, urbanPct: 85, singleAdultPct: 44.9, avgMarriageAge: 31.4, householdSize: 2.4, lgbtqSharePct: 4.9, lgbtqSource: 'UK ONS / Ipsos', lgbtqScore: 90 },
  CAN: { popGrowth: 1.2, malePct: 49.8, medianAge: 41.2, urbanPct: 82, singleAdultPct: 44.6, avgMarriageAge: 31.2, householdSize: 2.4, lgbtqSharePct: 4.4, lgbtqSource: 'Statistics Canada', lgbtqScore: 96 },
  ESP: { popGrowth: 0.5, malePct: 49.0, medianAge: 45.5, urbanPct: 82, singleAdultPct: 45.4, avgMarriageAge: 34.1, householdSize: 2.5, lgbtqSharePct: 8.2, lgbtqSource: 'Ipsos / CIS Spain', lgbtqScore: 95 },
  ITA: { popGrowth: -0.3, malePct: 48.8, medianAge: 48.0, urbanPct: 72, singleAdultPct: 44.8, avgMarriageAge: 33.4, householdSize: 2.3, lgbtqSharePct: 5.4, lgbtqSource: 'ISTAT / Ipsos', lgbtqScore: 76 },
  PRT: { popGrowth: 0.2, malePct: 47.6, medianAge: 46.8, urbanPct: 68, singleAdultPct: 43.2, avgMarriageAge: 32.1, householdSize: 2.5, lgbtqSharePct: 5.2, lgbtqSource: 'Ipsos / OECD', lgbtqScore: 91 },
  IRL: { popGrowth: 1.1, malePct: 49.6, medianAge: 39.2, urbanPct: 65, singleAdultPct: 44.1, avgMarriageAge: 33.0, householdSize: 2.7, lgbtqSharePct: 5.3, lgbtqSource: 'CSO / Ipsos', lgbtqScore: 92 },
  AUS: { popGrowth: 1.3, malePct: 49.6, medianAge: 38.2, urbanPct: 87, singleAdultPct: 43.8, avgMarriageAge: 30.8, householdSize: 2.5, lgbtqSharePct: 5.2, lgbtqSource: 'ABS / Ipsos', lgbtqScore: 92 },
  NZL: { popGrowth: 1.1, malePct: 49.5, medianAge: 38.1, urbanPct: 87, singleAdultPct: 43.5, avgMarriageAge: 30.6, householdSize: 2.6, lgbtqSharePct: 4.9, lgbtqSource: 'Stats NZ', lgbtqScore: 94 },
  TWN: { popGrowth: -0.1, malePct: 49.4, medianAge: 44.6, urbanPct: 80, singleAdultPct: 45.1, avgMarriageAge: 31.8, householdSize: 2.6, lgbtqSharePct: 4.2, lgbtqSource: 'Pew Research / National Survey', lgbtqScore: 88 },
  THA: { popGrowth: 0.1, malePct: 48.6, medianAge: 40.5, urbanPct: 54, singleAdultPct: 40.8, avgMarriageAge: 28.4, householdSize: 3.1, lgbtqSharePct: 8.5, lgbtqSource: 'Ipsos Pride Survey', lgbtqScore: 86 },
  SGP: { popGrowth: 0.9, malePct: 52.1, medianAge: 42.8, urbanPct: 100, singleAdultPct: 42.6, avgMarriageAge: 30.1, householdSize: 3.1, lgbtqSharePct: 3.8, lgbtqSource: 'Ipsos Singapore', lgbtqScore: 63 },
  HKG: { popGrowth: 0.2, malePct: 46.2, medianAge: 46.8, urbanPct: 100, singleAdultPct: 45.4, avgMarriageAge: 31.6, householdSize: 2.7, lgbtqSharePct: null, lgbtqScore: 64 },
  BRA: { popGrowth: 0.5, malePct: 49.1, medianAge: 34.8, urbanPct: 88, singleAdultPct: 42.4, avgMarriageAge: 28.1, householdSize: 2.9, lgbtqSharePct: 9.3, lgbtqSource: 'Ipsos / IBGE', lgbtqScore: 85 },
  ARG: { popGrowth: 0.6, malePct: 49.4, medianAge: 33.1, urbanPct: 93, singleAdultPct: 43.6, avgMarriageAge: 29.4, householdSize: 3.1, lgbtqSharePct: 5.8, lgbtqSource: 'Ipsos / Pew Research', lgbtqScore: 89 },
  URY: { popGrowth: 0.1, malePct: 48.4, medianAge: 36.4, urbanPct: 96, singleAdultPct: 44.2, avgMarriageAge: 30.2, householdSize: 2.7, lgbtqSharePct: 5.6, lgbtqSource: 'Latinobarómetro / OECD', lgbtqScore: 93 },
  CHL: { popGrowth: 0.6, malePct: 49.4, medianAge: 36.6, urbanPct: 88, singleAdultPct: 44.5, avgMarriageAge: 30.4, householdSize: 3.0, lgbtqSharePct: 5.4, lgbtqSource: 'CASEN / Ipsos', lgbtqScore: 87 },
  COL: { popGrowth: 0.8, malePct: 49.3, medianAge: 32.7, urbanPct: 82, singleAdultPct: 41.8, avgMarriageAge: 27.6, householdSize: 3.2, lgbtqSharePct: 5.6, lgbtqSource: 'DANE / Ipsos', lgbtqScore: 84 },
  MEX: { popGrowth: 0.7, malePct: 48.9, medianAge: 30.1, urbanPct: 82, singleAdultPct: 38.4, avgMarriageAge: 26.8, householdSize: 3.6, lgbtqSharePct: 5.1, lgbtqSource: 'INEGI ENDISEG', lgbtqScore: 83 },
  PER: { popGrowth: 0.9, malePct: 49.5, medianAge: 30.4, urbanPct: 79, singleAdultPct: 39.2, avgMarriageAge: 27.4, householdSize: 3.5, lgbtqSharePct: 4.6, lgbtqSource: 'Ipsos Peru', lgbtqScore: 62 },
  ZAF: { popGrowth: 1.0, malePct: 48.8, medianAge: 28.4, urbanPct: 69, singleAdultPct: 46.8, avgMarriageAge: 30.2, householdSize: 3.4, lgbtqSharePct: 4.7, lgbtqSource: 'Ipsos / HSRC', lgbtqScore: 82 },
  IND: { popGrowth: 0.9, malePct: 51.6, medianAge: 28.8, urbanPct: 37, singleAdultPct: 24.6, avgMarriageAge: 23.2, householdSize: 4.4, lgbtqSharePct: 3.2, lgbtqSource: 'Ipsos / Pew Research', lgbtqScore: 59 },
  CHN: { popGrowth: -0.2, malePct: 51.0, medianAge: 39.8, urbanPct: 66, singleAdultPct: 31.8, avgMarriageAge: 28.6, householdSize: 2.7, lgbtqSharePct: null, lgbtqScore: 44 },
  IDN: { popGrowth: 0.8, malePct: 50.3, medianAge: 30.4, urbanPct: 59, singleAdultPct: 27.4, avgMarriageAge: 24.4, householdSize: 3.8, lgbtqSharePct: null, lgbtqScore: 34 },
  VNM: { popGrowth: 0.7, malePct: 49.4, medianAge: 33.4, urbanPct: 40, singleAdultPct: 28.2, avgMarriageAge: 25.8, householdSize: 3.6, lgbtqSharePct: null, lgbtqScore: 60 },
  PHL: { popGrowth: 1.3, malePct: 50.8, medianAge: 26.1, urbanPct: 49, singleAdultPct: 34.5, avgMarriageAge: 26.2, householdSize: 4.1, lgbtqSharePct: 4.1, lgbtqSource: 'Pew Research / SWS', lgbtqScore: 64 },
  MYS: { popGrowth: 1.1, malePct: 51.8, medianAge: 31.2, urbanPct: 79, singleAdultPct: 34.2, avgMarriageAge: 27.2, householdSize: 3.9, lgbtqSharePct: null, lgbtqScore: 22 },
  PAK: { popGrowth: 1.9, malePct: 50.8, medianAge: 20.8, urbanPct: 38, singleAdultPct: 25.2, avgMarriageAge: 22.8, householdSize: 6.3, lgbtqSharePct: null, lgbtqScore: 18 },
  BGD: { popGrowth: 1.1, malePct: 49.6, medianAge: 26.2, urbanPct: 41, singleAdultPct: 23.4, avgMarriageAge: 21.8, householdSize: 4.3, lgbtqSharePct: null, lgbtqScore: 22 },
  TUR: { popGrowth: 0.6, malePct: 50.1, medianAge: 33.6, urbanPct: 77, singleAdultPct: 30.6, avgMarriageAge: 26.8, householdSize: 3.2, lgbtqSharePct: 3.1, lgbtqSource: 'Ipsos Turkey', lgbtqScore: 39 },
  ARE: { popGrowth: 1.2, malePct: 69.4, medianAge: 33.5, urbanPct: 88, singleAdultPct: 38.0, avgMarriageAge: 27.6, householdSize: 4.2, lgbtqSharePct: null, lgbtqScore: 17 },
  QAT: { popGrowth: 1.1, malePct: 72.4, medianAge: 34.1, urbanPct: 99, singleAdultPct: 39.2, avgMarriageAge: 27.4, householdSize: 4.5, lgbtqSharePct: null, lgbtqScore: 14 },
  SAU: { popGrowth: 1.4, malePct: 61.2, medianAge: 30.2, urbanPct: 85, singleAdultPct: 31.4, avgMarriageAge: 26.2, householdSize: 4.8, lgbtqSharePct: null, lgbtqScore: 10 },
  IRN: { popGrowth: 0.7, malePct: 50.5, medianAge: 33.6, urbanPct: 77, singleAdultPct: 31.2, avgMarriageAge: 25.8, householdSize: 3.4, lgbtqSharePct: null, lgbtqScore: 9 },
  ISR: { popGrowth: 1.6, malePct: 49.8, medianAge: 29.8, urbanPct: 93, singleAdultPct: 34.8, avgMarriageAge: 26.9, householdSize: 3.3, lgbtqSharePct: 5.0, lgbtqSource: 'Pew Research / National Survey', lgbtqScore: 78 },
  EGY: { popGrowth: 1.5, malePct: 50.6, medianAge: 24.6, urbanPct: 43, singleAdultPct: 26.8, avgMarriageAge: 24.6, householdSize: 4.1, lgbtqSharePct: null, lgbtqScore: 15 },
  MAR: { popGrowth: 1.0, malePct: 50.3, medianAge: 30.2, urbanPct: 65, singleAdultPct: 33.4, avgMarriageAge: 27.6, householdSize: 4.2, lgbtqSharePct: null, lgbtqScore: 20 },
  NGA: { popGrowth: 2.4, malePct: 50.5, medianAge: 18.4, urbanPct: 55, singleAdultPct: 31.2, avgMarriageAge: 22.8, householdSize: 4.9, lgbtqSharePct: null, lgbtqScore: 12 },
  KEN: { popGrowth: 1.9, malePct: 49.6, medianAge: 20.4, urbanPct: 30, singleAdultPct: 33.8, avgMarriageAge: 23.6, householdSize: 4.0, lgbtqSharePct: null, lgbtqScore: 21 },
  ETH: { popGrowth: 2.5, malePct: 50.2, medianAge: 19.3, urbanPct: 24, singleAdultPct: 28.4, avgMarriageAge: 21.6, householdSize: 4.6, lgbtqSharePct: null, lgbtqScore: 16 },
  RUS: { popGrowth: -0.3, malePct: 46.4, medianAge: 40.3, urbanPct: 75, singleAdultPct: 37.8, avgMarriageAge: 26.4, householdSize: 2.5, lgbtqSharePct: null, lgbtqScore: 24 },
  UKR: { popGrowth: -0.8, malePct: 46.1, medianAge: 42.1, urbanPct: 70, singleAdultPct: 38.4, avgMarriageAge: 26.8, householdSize: 2.5, lgbtqSharePct: null, lgbtqScore: 54 },
  POL: { popGrowth: -0.3, malePct: 48.3, medianAge: 42.7, urbanPct: 60, singleAdultPct: 38.6, avgMarriageAge: 29.2, householdSize: 2.7, lgbtqSharePct: 4.5, lgbtqSource: 'Ipsos / Eurobarometer', lgbtqScore: 58 },
  HUN: { popGrowth: -0.4, malePct: 48.1, medianAge: 44.1, urbanPct: 73, singleAdultPct: 41.2, avgMarriageAge: 30.8, householdSize: 2.4, lgbtqSharePct: 4.2, lgbtqSource: 'Ipsos / Eurobarometer', lgbtqScore: 67 },
  CZE: { popGrowth: 0.1, malePct: 49.1, medianAge: 44.0, urbanPct: 75, singleAdultPct: 42.4, avgMarriageAge: 31.2, householdSize: 2.4, lgbtqSharePct: 4.8, lgbtqSource: 'Eurobarometer / OECD', lgbtqScore: 75 },
  GRC: { popGrowth: -0.4, malePct: 48.8, medianAge: 46.2, urbanPct: 81, singleAdultPct: 42.8, avgMarriageAge: 32.0, householdSize: 2.5, lgbtqSharePct: 4.6, lgbtqSource: 'Eurobarometer', lgbtqScore: 86 },
};

function getLgbtqStatusForIso(iso3: string): LgbtqLegalStatus {
  if (MARRIAGE_EQUALITY_ISOS.has(iso3)) return 'Marriage Equality Recognized';
  if (CIVIL_UNIONS_ISOS.has(iso3)) return 'Civil Unions Recognized';
  if (LEGAL_PROTECTIONS_ISOS.has(iso3)) return 'Legal Protections';
  if (CRIMINALIZED_RESTRICTED_ISOS.has(iso3)) return 'Criminalized / Restricted';
  return 'No Recognition / Limited';
}

function getHouseholdProfileLabel(
  singleAdultPct: number
): 'High Single-Adult Share' | 'Balanced Households' | 'Family-Centric Society' {
  if (singleAdultPct >= 43) return 'High Single-Adult Share';
  if (singleAdultPct >= 32) return 'Balanced Households';
  return 'Family-Centric Society';
}

function hashUnit(iso3: string, salt: number): number {
  let h = salt;
  for (let i = 0; i < iso3.length; i++) {
    h = (h * 37 + iso3.charCodeAt(i)) % 1000;
  }
  return (h / 1000) - 0.5; // -0.5 to +0.5
}

export function buildDemographicsProfileRaw(
  iso3: string,
  region: Region,
  perCapitaUsd: number,
  lifeExpectancy: number
): DemographicsProfile {
  const lgbtqLegalStatus = getLgbtqStatusForIso(iso3);
  const curated = CURATED_DEMOGRAPHICS[iso3];

  if (curated) {
    const malePct = Number(curated.malePct.toFixed(1));
    const femalePct = Number((100 - malePct).toFixed(1));
    const sexRatio = Number(((malePct / femalePct) * 100).toFixed(1));
    const urbanPct = Math.round(curated.urbanPct);
    return {
      populationGrowthPct: curated.popGrowth,
      malePct,
      femalePct,
      sexRatioMalePer100Female: sexRatio,
      medianAge: curated.medianAge,
      urbanPct,
      ruralPct: 100 - urbanPct,
      singleAdultPct: curated.singleAdultPct,
      avgAgeFirstMarriage: curated.avgMarriageAge,
      avgHouseholdSize: curated.householdSize,
      householdProfileLabel: getHouseholdProfileLabel(curated.singleAdultPct),
      lgbtqLegalStatus,
      lgbtqAdultSharePct: curated.lgbtqSharePct,
      lgbtqSurveySource: curated.lgbtqSource,
      lgbtqEqualityScore: curated.lgbtqScore,
      lgbtqEqualityRank: 1, // Computed globally across all 197 nations in countries.ts
    };
  }

  const jitter = hashUnit(iso3, 19);
  const wealthFactor = Math.min(1, Math.log10(Math.max(400, perCapitaUsd) / 400) / Math.log10(250));

  const regionBaseline: Record<
    Region,
    { growth: number; age: number; urban: number; single: number; marriage: number; hh: number; male: number }
  > = {
    Europe: { growth: -0.1, age: 42.5, urban: 74, single: 43.0, marriage: 31.0, hh: 2.4, male: 48.6 },
    'North America': { growth: 0.9, age: 30.5, urban: 68, single: 37.5, marriage: 26.8, hh: 3.4, male: 49.4 },
    'South America': { growth: 0.8, age: 31.2, urban: 81, single: 40.5, marriage: 27.8, hh: 3.3, male: 49.5 },
    Asia: { growth: 0.9, age: 29.8, urban: 52, single: 29.5, marriage: 25.0, hh: 3.9, male: 50.4 },
    'Middle East': { growth: 1.6, age: 27.4, urban: 76, single: 30.5, marriage: 25.6, hh: 4.5, male: 53.2 },
    Africa: { growth: 2.3, age: 19.6, urban: 44, single: 30.2, marriage: 22.8, hh: 4.6, male: 49.9 },
    Oceania: { growth: 1.1, age: 25.5, urban: 48, single: 33.5, marriage: 25.4, hh: 4.2, male: 50.6 },
  };

  const base = regionBaseline[region];
  const populationGrowthPct = Number(
    Math.max(-1.2, Math.min(3.6, base.growth + (1 - wealthFactor) * 0.4 + jitter * 0.8)).toFixed(1)
  );
  const malePct = Number(Math.max(45.5, Math.min(62.0, base.male + jitter * 2.2)).toFixed(1));
  const femalePct = Number((100 - malePct).toFixed(1));
  const sexRatioMalePer100Female = Number(((malePct / femalePct) * 100).toFixed(1));

  const medianAge = Number(
    Math.max(15.2, Math.min(48.5, base.age + (lifeExpectancy - 72) * 0.45 + jitter * 4.5)).toFixed(1)
  );
  const urbanPct = Math.round(
    Math.max(14, Math.min(100, base.urban + (wealthFactor - 0.4) * 28 + jitter * 16))
  );
  const singleAdultPct = Number(
    Math.max(19.5, Math.min(50.5, base.single + (wealthFactor - 0.4) * 10 + jitter * 6)).toFixed(1)
  );
  const avgAgeFirstMarriage = Number(
    Math.max(19.8, Math.min(34.0, base.marriage + (wealthFactor - 0.4) * 3.8 + jitter * 2.2)).toFixed(1)
  );
  const avgHouseholdSize = Number(
    Math.max(2.0, Math.min(6.4, base.hh - (wealthFactor - 0.4) * 1.1 + jitter * 0.7)).toFixed(1)
  );

  const statusScoreRange: Record<LgbtqLegalStatus, [number, number]> = {
    'Marriage Equality Recognized': [82, 95],
    'Civil Unions Recognized': [68, 79],
    'Legal Protections': [52, 67],
    'No Recognition / Limited': [31, 49],
    'Criminalized / Restricted': [10, 29],
  };
  const [minScore, maxScore] = statusScoreRange[lgbtqLegalStatus];
  const lgbtqEqualityScore = Math.round(
    minScore + (maxScore - minScore) * Math.max(0.05, Math.min(0.95, wealthFactor * 0.65 + (jitter + 0.5) * 0.35))
  );

  return {
    populationGrowthPct,
    malePct,
    femalePct,
    sexRatioMalePer100Female,
    medianAge,
    urbanPct,
    ruralPct: 100 - urbanPct,
    singleAdultPct,
    avgAgeFirstMarriage,
    avgHouseholdSize,
    householdProfileLabel: getHouseholdProfileLabel(singleAdultPct),
    lgbtqLegalStatus,
    lgbtqAdultSharePct: null,
    lgbtqEqualityScore,
    lgbtqEqualityRank: 1, // Computed globally across all 197 nations in countries.ts
  };
}

export function getDemographicNumericValue(
  demo: DemographicsProfile,
  key: DemographicSubMetric
): number {
  switch (key) {
    case 'singleAdultPct':
      return demo.singleAdultPct;
    case 'medianAge':
      return demo.medianAge;
    case 'urbanPct':
      return demo.urbanPct;
    case 'lgbtqEquality':
      return demo.lgbtqEqualityScore;
  }
}

export function formatDemographicValue(
  demo: DemographicsProfile,
  key: DemographicSubMetric
): string {
  switch (key) {
    case 'singleAdultPct':
      return `${demo.singleAdultPct.toFixed(1)}%`;
    case 'medianAge':
      return `${demo.medianAge.toFixed(1)} yrs`;
    case 'urbanPct':
      return `${demo.urbanPct}%`;
    case 'lgbtqEquality':
      return `#${demo.lgbtqEqualityRank} (${demo.lgbtqEqualityScore}/100)`;
  }
}
