import {
  AviationProfile,
  GlobalIndexCategory,
  GlobalIndexKey,
  GlobalIndicesProfile,
  LeadershipAndConflict,
  LivingStandards,
  Region,
  ResourceProfile,
  SecurityRiskProfile,
  SpaceTechProfile,
} from '../types';

export interface GlobalIndexCategoryMeta {
  id: GlobalIndexCategory;
  label: string;
  shortLabel: string;
  description: string;
  accentTextClass: string;
  accentBgClass: string;
  indices: GlobalIndexKey[];
}

export interface GlobalIndexMeta {
  key: GlobalIndexKey;
  category: GlobalIndexCategory;
  label: string;
  shortLabel: string;
  source: string;
  rawUnitLabel: string;
  guide: string;
  colorRampLight: string[];
  colorRampDark: string[];
  legendLabels: string[];
  barColorClass: string;
}

export const GLOBAL_INDEX_CATEGORIES: GlobalIndexCategoryMeta[] = [
  {
    id: 'humanSocial',
    label: 'Human & Social',
    shortLabel: 'Human & Social',
    description: 'Human development, life satisfaction, healthcare longevity, and literacy outcomes.',
    accentTextClass: 'text-sky-700 dark:text-sky-400',
    accentBgClass: 'bg-sky-50 dark:bg-sky-950/40',
    indices: ['hdi', 'happiness', 'healthcareLife', 'educationLiteracy'],
  },
  {
    id: 'governanceFreedom',
    label: 'Governance & Freedom',
    shortLabel: 'Governance',
    description:
      'Government stability, terrorism & security risk, democratic pluralism, public integrity, and rule of law.',
    accentTextClass: 'text-indigo-700 dark:text-indigo-400',
    accentBgClass: 'bg-indigo-50 dark:bg-indigo-950/40',
    indices: ['govStability', 'terrorismImpact', 'democracy', 'cpi', 'ruleOfLawPress'],
  },
  {
    id: 'innovationCyber',
    label: 'Innovation, Cyber & Connectivity',
    shortLabel: 'Innovation & Cyber',
    description: 'R&D ecosystems, national cyber resilience, AI readiness, and global passport mobility.',
    accentTextClass: 'text-violet-700 dark:text-violet-400',
    accentBgClass: 'bg-violet-50 dark:bg-violet-950/40',
    indices: ['gii', 'gci', 'aiDigitalReadiness', 'passportMobility'],
  },
  {
    id: 'climateSustainability',
    label: 'Climate, Energy & Sustainability',
    shortLabel: 'Climate & Energy',
    description: 'Ecosystem vitality, clean-energy transition pace, and carbon footprint & climate resilience.',
    accentTextClass: 'text-emerald-700 dark:text-emerald-400',
    accentBgClass: 'bg-emerald-50 dark:bg-emerald-950/40',
    indices: ['epi', 'cleanEnergy', 'climateRisk'],
  },
];

export const GLOBAL_INDEX_KEYS: GlobalIndexKey[] = GLOBAL_INDEX_CATEGORIES.flatMap(
  (c) => c.indices
);

export const GLOBAL_INDEX_META: Record<GlobalIndexKey, GlobalIndexMeta> = {
  hdi: {
    key: 'hdi',
    category: 'humanSocial',
    label: 'Human Development Index (HDI)',
    shortLabel: 'HDI',
    source: 'UNDP HDI Benchmark',
    rawUnitLabel: '0.000–1.000 scale',
    guide:
      'Darker blue = higher Human Development Index (combining life expectancy, schooling, and standard of living).',
    colorRampLight: ['#E2E8F0', '#BAE6FD', '#7DD3FC', '#0284C7', '#0369A1', '#0C4A6E'],
    colorRampDark: ['#1E293B', '#0C4A6E', '#0369A1', '#0284C7', '#38BDF8', '#7DD3FC'],
    legendLabels: ['<0.55', '0.65', '0.73', '0.80', '0.88', '0.94+'],
    barColorClass: 'bg-sky-600 dark:bg-sky-400',
  },
  happiness: {
    key: 'happiness',
    category: 'humanSocial',
    label: 'World Happiness Score',
    shortLabel: 'Happiness',
    source: 'World Happiness Report',
    rawUnitLabel: '0–10 Cantril ladder',
    guide:
      'Darker amber-gold = higher reported life satisfaction, social support, and personal well-being (0–10 scale).',
    colorRampLight: ['#E2E8F0', '#FEF3C7', '#FDE68A', '#F59E0B', '#D97706', '#92400E'],
    colorRampDark: ['#1E293B', '#451A03', '#78350F', '#B45309', '#F59E0B', '#FCD34D'],
    legendLabels: ['<4.0', '4.8', '5.5', '6.2', '6.9', '7.4+ / 10'],
    barColorClass: 'bg-amber-500 dark:bg-amber-400',
  },
  healthcareLife: {
    key: 'healthcareLife',
    category: 'humanSocial',
    label: 'Healthcare & Life Expectancy Index',
    shortLabel: 'Healthcare',
    source: 'WHO / Life Expectancy',
    rawUnitLabel: 'Life expectancy (yrs)',
    guide:
      'Darker teal = stronger healthcare access, medical outcomes, and longer average life expectancy.',
    colorRampLight: ['#E2E8F0', '#CCFBF1', '#5EEAD4', '#14B8A6', '#0F766E', '#134E4A'],
    colorRampDark: ['#1E293B', '#134E4A', '#0F766E', '#14B8A6', '#2DD4BF', '#99F6E4'],
    legendLabels: ['<62 yrs', '68 yrs', '73 yrs', '77 yrs', '81 yrs', '83+ yrs'],
    barColorClass: 'bg-teal-600 dark:bg-teal-400',
  },
  educationLiteracy: {
    key: 'educationLiteracy',
    category: 'humanSocial',
    label: 'Education & Literacy Index',
    shortLabel: 'Education',
    source: 'UNESCO / Education Index',
    rawUnitLabel: 'Adult literacy %',
    guide:
      'Darker blue = higher adult literacy, secondary & tertiary attainment, and educational quality.',
    colorRampLight: ['#E2E8F0', '#DBEAFE', '#93C5FD', '#3B82F6', '#1D4ED8', '#1E3A8A'],
    colorRampDark: ['#1E293B', '#1E3A5F', '#1D4ED8', '#3B82F6', '#60A5FA', '#93C5FD'],
    legendLabels: ['<65%', '78%', '88%', '94%', '98%', '99%+ lit.'],
    barColorClass: 'bg-blue-600 dark:bg-blue-400',
  },
  democracy: {
    key: 'democracy',
    category: 'governanceFreedom',
    label: 'Democracy & Civil Liberties Index',
    shortLabel: 'Democracy',
    source: 'EIU / V-Dem Benchmark',
    rawUnitLabel: '0–10 democracy score',
    guide:
      'Darker indigo = stronger electoral pluralism, civil liberties, and accountable democratic governance.',
    colorRampLight: ['#E2E8F0', '#E0E7FF', '#A5B4FC', '#6366F1', '#4338CA', '#312E81'],
    colorRampDark: ['#1E293B', '#312E81', '#3730A3', '#4F46E5', '#818CF8', '#C7D2FE'],
    legendLabels: ['<2.5', '4.0', '5.5', '6.8', '8.0', '9.0+ / 10'],
    barColorClass: 'bg-indigo-600 dark:bg-indigo-400',
  },
  cpi: {
    key: 'cpi',
    category: 'governanceFreedom',
    label: 'Corruption Perceptions Index (CPI)',
    shortLabel: 'CPI (Clean Gov)',
    source: 'Transparency Intl CPI',
    rawUnitLabel: '0–100 (higher = cleaner)',
    guide:
      'Darker slate-blue = cleaner public institutions with lower perceived corruption (0 = highly corrupt, 100 = very clean).',
    colorRampLight: ['#E2E8F0', '#CBD5E1', '#94A3B8', '#475569', '#1E40AF', '#1E3A8A'],
    colorRampDark: ['#1E293B', '#334155', '#475569', '#3B82F6', '#60A5FA', '#BFDBFE'],
    legendLabels: ['<25', '35', '48', '60', '74', '85+ / 100'],
    barColorClass: 'bg-blue-700 dark:bg-blue-400',
  },
  ruleOfLawPress: {
    key: 'ruleOfLawPress',
    category: 'governanceFreedom',
    label: 'Rule of Law & Press Freedom Index',
    shortLabel: 'Rule of Law',
    source: 'WJP & RSF Composite',
    rawUnitLabel: '0–100 composite',
    guide:
      'Darker cyan-indigo = stronger judicial independence, property rights, and independent press protections.',
    colorRampLight: ['#E2E8F0', '#CFFAFE', '#67E8F9', '#0891B2', '#0E7490', '#164E63'],
    colorRampDark: ['#1E293B', '#164E63', '#0E7490', '#06B6D4', '#22D3EE', '#A5F3FC'],
    legendLabels: ['<25', '40', '55', '68', '80', '88+ / 100'],
    barColorClass: 'bg-cyan-600 dark:bg-cyan-400',
  },
  govStability: {
    key: 'govStability',
    category: 'governanceFreedom',
    label: 'Government Stability & Political Resilience',
    shortLabel: 'Gov Stability',
    source: 'WGI / Institutional Resilience',
    rawUnitLabel: '0–100 stability score',
    guide:
      'Darker emerald-teal = stronger institutional continuity, policy predictability, internal security, and political resilience.',
    colorRampLight: ['#E2E8F0', '#FEF3C7', '#BFDBFE', '#38BDF8', '#0D9488', '#065F46'],
    colorRampDark: ['#1E293B', '#78350F', '#1E3A8A', '#0284C7', '#14B8A6', '#34D399'],
    legendLabels: ['<30', '48', '62', '74', '84', '90+ / 100'],
    barColorClass: 'bg-emerald-600 dark:bg-emerald-400',
  },
  terrorismImpact: {
    key: 'terrorismImpact',
    category: 'governanceFreedom',
    label: 'Terrorism Impact & Security Risk',
    shortLabel: 'Terrorism Impact',
    source: 'IEP GTI / FATF / UN Benchmarks',
    rawUnitLabel: 'GTI 0–10 severity',
    guide:
      'Darker crimson = higher Global Terrorism Index impact & insurgency risk. Use quick watchlist pills below to isolate FATF or sanctioned states.',
    colorRampLight: ['#E2E8F0', '#FEF3C7', '#FDBA74', '#F97316', '#DC2626', '#7F1D1D'],
    colorRampDark: ['#1E293B', '#422006', '#7C2D12', '#C2410C', '#EF4444', '#FCA5A5'],
    legendLabels: ['Low (0–15)', '25', '42', '58', '72', '82+ (Severe)'],
    barColorClass: 'bg-rose-600 dark:bg-rose-500',
  },
  gii: {
    key: 'gii',
    category: 'innovationCyber',
    label: 'Global Innovation Index (GII)',
    shortLabel: 'Innovation (GII)',
    source: 'WIPO GII Benchmark',
    rawUnitLabel: '0–100 WIPO score',
    guide:
      'Darker violet = stronger R&D intensity, patent filings, venture ecosystems, and knowledge output.',
    colorRampLight: ['#E2E8F0', '#EDE9FE', '#C4B5FD', '#8B5CF6', '#6D28D9', '#4C1D95'],
    colorRampDark: ['#1E293B', '#3B0764', '#5B21B6', '#7C3AED', '#A78BFA', '#DDD6FE'],
    legendLabels: ['<20', '28', '36', '45', '54', '62+ / 100'],
    barColorClass: 'bg-violet-600 dark:bg-violet-400',
  },
  gci: {
    key: 'gci',
    category: 'innovationCyber',
    label: 'Global Cybersecurity Index (GCI)',
    shortLabel: 'Cybersecurity (GCI)',
    source: 'ITU GCI Benchmark',
    rawUnitLabel: '0–100 ITU score',
    guide:
      'Darker fuchsia-purple = stronger legal, technical, organizational, and cooperative cybersecurity readiness.',
    colorRampLight: ['#E2E8F0', '#FAE8FF', '#F0ABFC', '#C026D3', '#86198F', '#4A044E'],
    colorRampDark: ['#1E293B', '#4A044E', '#701A75', '#A21CAF', '#E879F9', '#F5D0FE'],
    legendLabels: ['<30', '48', '65', '80', '90', '97+ / 100'],
    barColorClass: 'bg-fuchsia-600 dark:bg-fuchsia-400',
  },
  aiDigitalReadiness: {
    key: 'aiDigitalReadiness',
    category: 'innovationCyber',
    label: 'AI & Digital Readiness Index',
    shortLabel: 'AI & Digital',
    source: 'Oxford / Digital Readiness',
    rawUnitLabel: '0–100 readiness',
    guide:
      'Darker purple-indigo = stronger AI compute, talent density, digital public infrastructure, and cloud adoption.',
    colorRampLight: ['#E2E8F0', '#DDD6FE', '#A78BFA', '#7C3AED', '#4F46E5', '#312E81'],
    colorRampDark: ['#1E293B', '#312E81', '#4338CA', '#6366F1', '#818CF8', '#C7D2FE'],
    legendLabels: ['<25', '40', '55', '68', '80', '90+ / 100'],
    barColorClass: 'bg-purple-600 dark:bg-purple-400',
  },
  passportMobility: {
    key: 'passportMobility',
    category: 'innovationCyber',
    label: 'Passport Mobility Power (Visa-Free Score)',
    shortLabel: 'Passport Power',
    source: 'Visa-Free Access Index',
    rawUnitLabel: 'Visa-free destinations',
    guide:
      'Darker sky-blue = more global destinations reachable visa-free or with visa-on-arrival.',
    colorRampLight: ['#E2E8F0', '#E0F2FE', '#7DD3FC', '#0284C7', '#0369A1', '#0C4A6E'],
    colorRampDark: ['#1E293B', '#0C4A6E', '#075985', '#0284C7', '#38BDF8', '#BAE6FD'],
    legendLabels: ['<55', '80', '115', '150', '175', '188+ dest.'],
    barColorClass: 'bg-sky-600 dark:bg-sky-400',
  },
  epi: {
    key: 'epi',
    category: 'climateSustainability',
    label: 'Environmental Performance Index (EPI)',
    shortLabel: 'Environment (EPI)',
    source: 'Yale EPI Benchmark',
    rawUnitLabel: '0–100 EPI score',
    guide:
      'Darker emerald = cleaner air & water, stronger biodiversity protection, and lower environmental degradation.',
    colorRampLight: ['#E2E8F0', '#D1FAE5', '#6EE7B7', '#10B981', '#047857', '#064E3B'],
    colorRampDark: ['#1E293B', '#064E3B', '#047857', '#10B981', '#34D399', '#A7F3D0'],
    legendLabels: ['<32', '42', '50', '58', '65', '72+ / 100'],
    barColorClass: 'bg-emerald-600 dark:bg-emerald-400',
  },
  cleanEnergy: {
    key: 'cleanEnergy',
    category: 'climateSustainability',
    label: 'Renewable & Clean Energy Transition Index',
    shortLabel: 'Clean Energy',
    source: 'IRENA / Energy Transition',
    rawUnitLabel: 'Clean power share %',
    guide:
      'Darker green = higher share of renewables & zero-carbon power in electricity generation and grid transition.',
    colorRampLight: ['#E2E8F0', '#DCFCE7', '#86EFAC', '#22C55E', '#15803D', '#14532D'],
    colorRampDark: ['#1E293B', '#14532D', '#166534', '#16A34A', '#4ADE80', '#BBF7D0'],
    legendLabels: ['<12%', '25%', '42%', '60%', '78%', '90%+ clean'],
    barColorClass: 'bg-green-600 dark:bg-green-400',
  },
  climateRisk: {
    key: 'climateRisk',
    category: 'climateSustainability',
    label: 'Carbon Footprint & Climate Risk Score',
    shortLabel: 'Climate & Carbon',
    source: 'ND-GAIN & CO₂/Capita',
    rawUnitLabel: 'CO₂ tonnes/capita (raw)',
    guide:
      'Higher score (darker teal-emerald) = stronger climate resilience combined with a sustainable per-capita carbon profile.',
    colorRampLight: ['#E2E8F0', '#CCFBF1', '#99F6E4', '#14B8A6', '#0D9488', '#115E59'],
    colorRampDark: ['#1E293B', '#115E59', '#0F766E', '#14B8A6', '#2DD4BF', '#99F6E4'],
    legendLabels: ['<35 (High Risk)', '48', '58', '68', '78', '85+ (Resilient)'],
    barColorClass: 'bg-teal-600 dark:bg-teal-400',
  },
};

export function getGlobalIndexColor(
  score: number,
  key: GlobalIndexKey,
  isDark: boolean
): string {
  const meta = GLOBAL_INDEX_META[key];
  const ramp = isDark ? meta.colorRampDark : meta.colorRampLight;
  const ratio = Math.max(0, Math.min(1, score / 100));
  const idx = Math.min(ramp.length - 1, Math.floor(ratio * ramp.length));
  return ramp[idx];
}

export type GovStabilityTierId = 'veryStable' | 'stable' | 'moderate' | 'fragile';

export interface GovStabilityTierMeta {
  id: GovStabilityTierId;
  label: string;
  badgeClasses: string;
  barClasses: string;
}

export function getGovStabilityTier(score: number): GovStabilityTierMeta {
  if (score >= 82) {
    return {
      id: 'veryStable',
      label: 'Very Stable',
      badgeClasses:
        'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
      barClasses: 'bg-emerald-600 dark:bg-emerald-400',
    };
  }
  if (score >= 68) {
    return {
      id: 'stable',
      label: 'Stable',
      badgeClasses:
        'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800',
      barClasses: 'bg-sky-600 dark:bg-sky-400',
    };
  }
  if (score >= 50) {
    return {
      id: 'moderate',
      label: 'Moderate',
      badgeClasses:
        'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
      barClasses: 'bg-amber-500 dark:bg-amber-400',
    };
  }
  return {
    id: 'fragile',
    label: 'Fragile',
    badgeClasses:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    barClasses: 'bg-rose-600 dark:bg-rose-400',
  };
}

// Curated Government Stability & Political Resilience benchmarks (0-100)
const GOV_STABILITY_CALIBRATION: Record<string, number> = {
  CHE: 95.4,
  SGP: 95.1,
  LIE: 94.6,
  LUX: 94.2,
  NOR: 93.8,
  FIN: 93.4,
  DNK: 93.1,
  ISL: 92.7,
  NZL: 91.9,
  MCO: 91.5,
  AND: 91.2,
  SMR: 90.8,
  JPN: 90.5,
  CAN: 89.8,
  AUS: 89.5,
  SWE: 89.2,
  NLD: 88.9,
  AUT: 88.6,
  IRL: 88.3,
  DEU: 87.4,
  ARE: 86.9,
  KOR: 84.8,
  TWN: 84.3,
  GBR: 83.9,
  QAT: 83.6,
  URY: 83.4,
  PRT: 82.9,
  BEL: 82.6,
  CZE: 82.4,
  EST: 82.2,
  SVN: 82.0,
  CRI: 81.6,
  MLT: 81.4,
  LTU: 81.1,
  LVA: 80.8,
  FRA: 80.5,
  ESP: 80.2,
  USA: 79.8,
  OMN: 79.5,
  POL: 79.3,
  IND: 78.8,
  SVK: 77.6,
  HRV: 77.4,
  CHN: 76.6,
  SAU: 76.1,
  CYP: 75.8,
  MYS: 75.4,
  CHL: 75.0,
  BWA: 74.8,
  ITA: 74.6,
  VNM: 74.3,
  GRC: 74.1,
  IDN: 73.8,
  HUN: 73.2,
  ROU: 72.8,
  KWT: 72.5,
  BGR: 71.8,
  MAR: 71.4,
  PAN: 71.2,
  BHR: 70.4,
  BRA: 69.6,
  KAZ: 68.8,
  JOR: 68.4,
  UZB: 67.6,
  DOM: 67.2,
  GHA: 66.8,
  SEN: 66.2,
  THA: 64.5,
  PHL: 63.8,
  ZAF: 62.8,
  ISR: 62.4,
  TUR: 61.9,
  ARG: 61.2,
  COL: 60.6,
  PER: 59.8,
  MEX: 58.6,
  EGY: 57.8,
  KEN: 57.2,
  AZE: 56.8,
  DZA: 56.2,
  RUS: 54.6,
  BGD: 53.4,
  LKA: 54.2,
  NPL: 52.8,
  TUN: 51.6,
  ECU: 49.4,
  IRN: 43.2,
  NGA: 41.8,
  PAK: 39.6,
  UKR: 36.8,
  IRQ: 34.6,
  VEN: 34.0,
  ETH: 32.8,
  LBN: 29.5,
  PSE: 25.4,
  LBY: 24.8,
  NER: 24.2,
  MLI: 23.6,
  COD: 22.8,
  BFA: 22.4,
  TCD: 23.2,
  CAF: 20.6,
  AFG: 19.8,
  MMR: 19.2,
  SYR: 18.6,
  HTI: 18.2,
  YEM: 17.4,
  SOM: 16.8,
  SSD: 16.4,
  SDN: 15.6,
};

// Calibrated overrides for major & distinctive economies
// Fields: [hdi(0-1), happiness(0-10), literacyPct(0-100), democracy(0-10), cpi(0-100), ruleOfLawPress(0-100), gii(0-100), gci(0-100), epi(0-100), cleanEnergyPct(0-100), co2PerCapita(t), climateResilienceScore(0-100)]
type CalibratedTuple = [
  hdi: number,
  happiness: number,
  literacyPct: number,
  democracy: number,
  cpi: number,
  ruleOfLawPress: number,
  gii: number,
  gci: number,
  epi: number,
  cleanEnergyPct: number,
  co2PerCapita: number,
  climateScore: number,
];

const CALIBRATED_INDICES: Record<string, CalibratedTuple> = {
  // Nordics & Western Europe
  CHE: [0.967, 7.06, 99.4, 9.14, 82, 89, 67.5, 92.4, 68.0, 96, 4.0, 86],
  NOR: [0.966, 7.30, 99.6, 9.81, 84, 94, 49.1, 96.9, 69.9, 98, 7.5, 89],
  ISL: [0.959, 7.53, 99.5, 9.45, 77, 88, 49.5, 86.2, 64.5, 99, 9.4, 87],
  DNK: [0.952, 7.58, 99.5, 9.28, 90, 93, 57.1, 95.8, 67.9, 84, 4.7, 88],
  SWE: [0.952, 7.34, 99.5, 9.39, 82, 91, 64.5, 97.6, 70.5, 98, 3.6, 90],
  FIN: [0.942, 7.74, 99.6, 9.30, 87, 92, 59.4, 98.4, 73.7, 94, 6.2, 91],
  DEU: [0.950, 6.72, 99.4, 8.80, 78, 86, 58.1, 98.6, 74.6, 62, 7.7, 80],
  NLD: [0.946, 7.32, 99.4, 9.00, 79, 88, 58.8, 97.4, 67.2, 54, 7.3, 81],
  IRL: [0.950, 6.84, 99.3, 9.19, 77, 88, 50.3, 88.5, 65.8, 44, 7.1, 79],
  BEL: [0.942, 6.89, 99.3, 7.64, 73, 83, 47.7, 94.6, 66.8, 71, 7.8, 78],
  GBR: [0.940, 6.75, 99.3, 8.28, 71, 82, 61.0, 99.5, 72.7, 61, 4.6, 84],
  LUX: [0.927, 7.12, 99.4, 8.81, 78, 87, 49.1, 94.1, 75.0, 78, 11.4, 77],
  AUT: [0.926, 6.91, 99.3, 8.28, 71, 84, 52.9, 93.8, 69.0, 82, 6.8, 83],
  FRA: [0.910, 6.61, 99.2, 8.07, 71, 80, 55.4, 98.9, 67.1, 91, 4.3, 85],
  ESP: [0.911, 6.42, 98.8, 8.07, 60, 77, 44.9, 98.5, 64.2, 74, 4.9, 80],
  ITA: [0.906, 6.32, 99.2, 7.69, 56, 73, 45.3, 97.8, 60.3, 46, 5.4, 74],
  PRT: [0.874, 6.03, 96.8, 7.75, 61, 80, 43.7, 97.3, 61.9, 75, 3.8, 82],
  EST: [0.899, 6.45, 99.8, 7.96, 76, 87, 52.3, 99.5, 75.3, 56, 7.9, 83],
  CZE: [0.895, 6.82, 99.4, 7.97, 57, 81, 44.0, 90.4, 65.6, 54, 8.8, 75],
  POL: [0.881, 6.44, 99.6, 7.18, 54, 72, 37.0, 95.2, 64.2, 29, 8.1, 70],
  GRC: [0.893, 5.93, 97.9, 8.14, 49, 64, 36.2, 93.9, 67.3, 52, 5.2, 74],
  HUN: [0.851, 6.02, 99.1, 6.72, 42, 58, 39.6, 91.2, 59.8, 61, 4.6, 72],
  ROU: [0.827, 6.49, 98.9, 6.45, 46, 68, 33.4, 90.5, 59.1, 64, 3.9, 73],
  UKR: [0.734, 4.87, 99.7, 5.06, 36, 55, 29.5, 85.4, 54.6, 68, 3.3, 62],
  RUS: [0.821, 5.79, 99.7, 2.22, 26, 28, 29.7, 92.8, 46.2, 37, 11.4, 52],

  // North America & Caribbean
  USA: [0.927, 6.73, 99.0, 7.85, 69, 75, 62.4, 99.8, 57.6, 42, 14.4, 68],
  CAN: [0.935, 6.90, 99.2, 8.69, 76, 84, 52.9, 96.4, 61.1, 82, 14.2, 73],
  MEX: [0.781, 6.68, 95.4, 5.14, 31, 46, 30.4, 84.1, 44.2, 27, 3.7, 59],
  CRI: [0.806, 6.96, 98.0, 8.29, 55, 79, 28.9, 76.5, 55.5, 98, 1.5, 86],

  // South America
  CHL: [0.860, 6.36, 97.2, 7.98, 66, 75, 32.6, 86.2, 49.6, 64, 4.4, 76],
  URY: [0.830, 6.50, 98.8, 8.66, 73, 81, 30.7, 91.5, 54.0, 95, 2.1, 85],
  ARG: [0.849, 6.19, 99.0, 6.62, 37, 61, 26.4, 71.2, 47.0, 41, 4.1, 66],
  BRA: [0.760, 6.27, 94.7, 6.68, 36, 59, 32.7, 96.3, 53.0, 89, 2.2, 75],
  COL: [0.758, 5.70, 95.7, 6.55, 40, 52, 29.2, 81.0, 49.8, 72, 1.9, 71],
  PER: [0.762, 5.84, 94.5, 5.81, 33, 50, 26.7, 79.4, 46.8, 56, 1.7, 66],
  VEN: [0.699, 5.61, 97.1, 2.31, 13, 21, 14.8, 41.0, 48.0, 74, 2.8, 50],

  // Asia & Oceania
  SGP: [0.949, 6.52, 97.6, 6.18, 83, 74, 61.2, 99.9, 53.0, 5, 8.9, 74],
  JPN: [0.920, 6.06, 99.4, 8.40, 73, 79, 54.1, 97.8, 61.4, 32, 8.5, 76],
  KOR: [0.929, 6.06, 99.2, 8.09, 63, 76, 60.9, 98.5, 50.6, 39, 11.6, 72],
  TWN: [0.926, 6.50, 99.1, 8.92, 67, 81, 56.8, 94.5, 51.3, 18, 11.2, 71],
  AUS: [0.946, 7.06, 99.2, 8.66, 75, 83, 48.1, 97.5, 63.1, 39, 14.5, 74],
  NZL: [0.939, 7.03, 99.2, 9.61, 85, 89, 45.9, 91.2, 57.2, 87, 6.2, 86],
  CHN: [0.788, 5.97, 97.2, 2.12, 42, 34, 56.3, 97.4, 35.5, 36, 8.4, 58],
  IND: [0.644, 4.05, 77.7, 7.18, 39, 53, 38.3, 98.5, 27.6, 24, 2.0, 55],
  MYS: [0.807, 5.98, 95.7, 7.29, 50, 61, 40.5, 98.2, 41.1, 21, 8.1, 61],
  THA: [0.803, 5.98, 94.1, 6.35, 35, 54, 36.9, 96.0, 45.7, 19, 3.8, 61],
  IDN: [0.713, 5.57, 96.0, 6.53, 34, 53, 30.6, 96.8, 33.8, 15, 2.6, 56],
  VNM: [0.726, 6.04, 95.8, 2.62, 41, 39, 36.2, 99.7, 24.5, 42, 3.5, 57],
  PHL: [0.710, 6.05, 96.3, 6.66, 34, 50, 31.1, 93.5, 32.1, 23, 1.4, 54],
  PAK: [0.540, 4.66, 59.3, 3.25, 29, 38, 22.0, 91.2, 25.5, 39, 0.9, 44],
  BGD: [0.670, 3.89, 74.9, 5.87, 24, 39, 19.8, 86.4, 28.0, 3, 0.7, 45],
  LKA: [0.780, 3.90, 92.4, 6.17, 34, 51, 23.3, 76.0, 38.8, 49, 0.9, 62],
  NPL: [0.601, 5.16, 71.2, 4.60, 35, 53, 18.8, 56.0, 33.1, 97, 0.5, 62],
  BTN: [0.681, 5.60, 72.1, 5.54, 68, 64, 22.5, 62.0, 49.0, 99, 1.5, 76],
  KAZ: [0.802, 6.19, 99.8, 3.08, 39, 44, 25.7, 94.0, 46.8, 14, 13.8, 52],
  MMR: [0.608, 4.35, 89.1, 0.85, 20, 21, 15.2, 54.0, 26.9, 48, 0.6, 43],
  AFG: [0.462, 1.72, 37.3, 0.26, 20, 17, 12.1, 24.0, 31.0, 82, 0.3, 33],
  PRK: [0.560, 3.20, 99.0, 1.08, 17, 12, 13.5, 42.0, 34.0, 56, 2.2, 36],

  // Middle East & North Africa
  ISR: [0.915, 7.34, 97.8, 7.80, 62, 69, 52.7, 93.8, 48.0, 13, 6.1, 69],
  ARE: [0.937, 6.73, 98.1, 3.01, 68, 54, 42.8, 99.5, 51.6, 26, 20.6, 61],
  QAT: [0.875, 6.37, 93.5, 3.65, 58, 55, 32.9, 99.4, 46.6, 2, 35.6, 52],
  SAU: [0.875, 6.59, 97.6, 2.08, 52, 46, 33.9, 99.9, 41.9, 3, 18.2, 51],
  KWT: [0.847, 6.95, 96.5, 3.50, 46, 53, 28.1, 88.0, 46.4, 3, 24.1, 50],
  OMN: [0.819, 6.20, 95.7, 3.12, 43, 49, 27.1, 97.0, 51.9, 5, 16.5, 54],
  TUR: [0.855, 4.98, 96.7, 4.33, 34, 41, 39.0, 99.8, 37.6, 42, 5.1, 62],
  IRN: [0.780, 4.92, 89.0, 1.96, 24, 24, 28.9, 82.0, 41.8, 7, 7.8, 49],
  EGY: [0.728, 3.98, 74.5, 2.93, 35, 33, 23.7, 99.4, 43.7, 12, 2.3, 52],
  JOR: [0.736, 4.19, 98.4, 3.04, 46, 50, 27.5, 96.2, 46.6, 27, 2.1, 60],
  MAR: [0.698, 4.80, 75.9, 5.04, 38, 49, 28.8, 97.5, 40.9, 22, 1.9, 61],
  DZA: [0.745, 5.36, 81.4, 3.66, 36, 42, 16.2, 68.0, 41.7, 2, 3.9, 51],
  SYR: [0.557, 3.10, 86.4, 1.43, 13, 18, 13.0, 32.0, 37.5, 5, 1.2, 37],
  YEM: [0.424, 3.56, 70.1, 1.95, 16, 19, 12.2, 28.0, 33.4, 14, 0.3, 34],

  // Sub-Saharan Africa
  MUS: [0.796, 5.82, 92.2, 8.14, 51, 69, 30.6, 97.6, 47.2, 21, 3.3, 66],
  SYC: [0.802, 5.95, 95.9, 7.10, 71, 72, 26.8, 69.0, 56.6, 15, 5.9, 69],
  ZAF: [0.717, 5.42, 95.0, 7.05, 41, 62, 28.3, 91.5, 42.5, 14, 6.7, 55],
  BWA: [0.708, 3.38, 88.5, 7.73, 59, 64, 23.1, 78.0, 52.5, 4, 2.8, 61],
  KEN: [0.601, 4.47, 82.9, 5.05, 31, 50, 21.0, 96.4, 41.6, 88, 0.4, 63],
  GHA: [0.602, 4.29, 80.4, 6.30, 43, 60, 20.0, 99.3, 40.2, 34, 0.6, 58],
  RWA: [0.548, 3.60, 75.9, 3.30, 53, 51, 20.5, 94.0, 43.2, 56, 0.1, 62],
  NGA: [0.548, 4.88, 62.0, 4.23, 25, 41, 17.1, 91.6, 37.9, 22, 0.6, 46],
  ETH: [0.492, 3.86, 51.8, 3.37, 37, 37, 16.5, 69.0, 41.3, 98, 0.2, 57],
  TZA: [0.532, 3.78, 81.8, 5.35, 40, 46, 17.2, 99.2, 42.3, 35, 0.2, 55],
  COD: [0.481, 3.30, 80.0, 1.68, 20, 31, 13.8, 46.0, 41.6, 99, 0.1, 48],
  SOM: [0.380, 3.30, 41.0, 1.15, 11, 17, 12.0, 25.0, 35.0, 25, 0.1, 32],
  SSD: [0.381, 3.10, 34.5, 1.10, 13, 18, 12.0, 24.0, 36.0, 12, 0.2, 31],
  TCD: [0.394, 4.47, 27.3, 1.67, 20, 25, 12.4, 30.0, 37.5, 10, 0.1, 34],
};

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function isoHash(iso3: string): number {
  let h = 0;
  for (let i = 0; i < iso3.length; i++) {
    h = (h * 31 + iso3.charCodeAt(i)) % 997;
  }
  return (h / 997) - 0.5; // -0.5 to +0.5
}

function normalizeLinear(value: number, min: number, max: number): number {
  return clamp(Math.round(((value - min) / (max - min)) * 1000) / 10, 5, 100);
}

export function buildGlobalIndicesProfile(params: {
  iso3: string;
  region: Region;
  perCapitaUsd: number;
  gdpBillions: number;
  softPowerScore: number;
  educationPillar: number;
  living: Omit<LivingStandards, 'peaceSafetyRank'>;
  leadership: LeadershipAndConflict;
  aviation: AviationProfile;
  spaceTech: SpaceTechProfile;
  resources: ResourceProfile;
  securityRisk: SecurityRiskProfile;
}): GlobalIndicesProfile {
  const {
    iso3,
    region,
    perCapitaUsd,
    softPowerScore,
    educationPillar,
    living,
    leadership,
    aviation,
    spaceTech,
    resources,
    securityRisk,
  } = params;

  const cal = CALIBRATED_INDICES[iso3];
  const jitter = isoHash(iso3);

  const incomeLog = clamp(
    (Math.log10(Math.max(perCapitaUsd, 350)) - Math.log10(350)) /
      (Math.log10(110000) - Math.log10(350)),
    0,
    1
  );

  // Political system baseline for governance indices
  const polBase = (() => {
    switch (leadership.politicalSystem) {
      case 'Parliamentary Democracy':
      case 'Constitutional Monarchy':
        return 7.6;
      case 'Federal Republic':
        return 6.7;
      case 'Semi-Presidential Republic':
        return 5.8;
      case 'Presidential Republic':
        return 5.3;
      case 'Absolute Monarchy':
        return 3.0;
      case 'One-Party State':
        return 2.3;
      case 'Authoritarian Republic':
        return 2.1;
      case 'Military / Transitional':
        return 1.6;
    }
  })();

  const conflictPenalty =
    leadership.conflictStatus === 'Active Conflict'
      ? 1.5
      : leadership.conflictStatus === 'Proxy Involvement'
        ? 0.5
        : leadership.conflictStatus === 'Border Tension'
          ? 0.25
          : 0;

  // 1. HDI (raw 0.380–0.967)
  const hdiRaw = cal
    ? cal[0]
    : clamp(
        Number(
          (
            0.39 +
            incomeLog * 0.34 +
            ((living.lifeExpectancy - 52) / 34) * 0.14 +
            (living.educationIndex / 100) * 0.11 +
            jitter * 0.025
          ).toFixed(3)
        ),
        0.38,
        0.965
      );
  const hdiScore = normalizeLinear(hdiRaw, 0.35, 0.97);

  // 2. World Happiness Score (raw 1.72–7.74 / 10)
  const happinessRaw = cal
    ? cal[1]
    : clamp(
        Number(
          (
            3.35 +
            incomeLog * 2.55 +
            (living.peaceSafetyScore / 100) * 1.15 -
            conflictPenalty * 0.55 +
            (region === 'South America' || region === 'North America' ? 0.35 : 0) +
            jitter * 0.45
          ).toFixed(2)
        ),
        2.1,
        7.74
      );
  const happinessScore = normalizeLinear(happinessRaw, 1.5, 7.8);

  // 3. Healthcare & Life Expectancy Index (raw synced with livingStandards.lifeExpectancy)
  const lifeExpRaw = Number(living.lifeExpectancy.toFixed(1));
  const healthcareScore = clamp(
    Math.round((living.healthcareIndex * 0.58 + normalizeLinear(lifeExpRaw, 52, 86) * 0.42) * 10) /
      10,
    12,
    99.2
  );

  // 4. Education & Literacy Index (raw adult literacy %)
  const literacyRaw = cal
    ? cal[2]
    : clamp(
        Number(
          (
            42 +
            (living.educationIndex / 100) * 53 +
            (region === 'Europe' || region === 'North America' || region === 'Oceania' ? 5 : 0) +
            jitter * 4
          ).toFixed(1)
        ),
        28,
        99.8
      );
  const educationScore = clamp(
    Math.round((living.educationIndex * 0.52 + literacyRaw * 0.33 + educationPillar * 0.15) * 10) /
      10,
    15,
    99.4
  );

  // 5. Democracy & Civil Liberties Index (raw 0.26–9.81 / 10)
  const democracyRaw = cal
    ? cal[3]
    : clamp(
        Number(
          (
            polBase * 0.72 +
            incomeLog * 2.1 +
            (living.peaceSafetyScore / 100) * 1.1 -
            conflictPenalty * 0.75 +
            jitter * 0.65
          ).toFixed(2)
        ),
        0.5,
        9.75
      );
  const democracyScore = clamp(Math.round(democracyRaw * 100) / 10, 5, 98.5);

  // 6. Corruption Perceptions Index (CPI, raw 10–90 / 100)
  const cpiRaw = cal
    ? cal[4]
    : clamp(
        Math.round(
          14 +
            incomeLog * 44 +
            (democracyRaw / 10) * 20 +
            (living.peaceSafetyScore / 100) * 12 -
            conflictPenalty * 7 +
            jitter * 8
        ),
        11,
        90
      );
  const cpiScore = clamp(Math.round((cpiRaw / 92) * 1000) / 10, 10, 99);

  // 7. Rule of Law & Press Freedom Index (raw 0–100)
  const ruleOfLawRaw = cal
    ? cal[5]
    : clamp(
        Math.round(
          16 +
            (democracyRaw / 10) * 44 +
            (cpiRaw / 100) * 30 +
            (living.peaceSafetyScore / 100) * 10 -
            conflictPenalty * 8 +
            jitter * 6
        ),
        12,
        95
      );
  const ruleOfLawScore = clamp(Math.round((ruleOfLawRaw / 96) * 1000) / 10, 10, 99);

  // 7b. Government Stability & Political Resilience Index (0–100)
  const govStabilityCalibrated = GOV_STABILITY_CALIBRATION[iso3];
  const systemStabilityBonus =
    leadership.politicalSystem === 'Federal Republic' ||
    leadership.politicalSystem === 'Parliamentary Democracy' ||
    leadership.politicalSystem === 'Constitutional Monarchy'
      ? 6.5
      : leadership.politicalSystem === 'Absolute Monarchy'
        ? 4.0
        : leadership.politicalSystem === 'One-Party State'
          ? 2.0
          : leadership.politicalSystem === 'Presidential Republic' ||
              leadership.politicalSystem === 'Semi-Presidential Republic'
            ? 1.5
            : -4.0;
  const govStabilityConflictPenalty =
    leadership.conflictStatus === 'Active Conflict'
      ? 24
      : leadership.conflictStatus === 'Proxy Involvement'
        ? 11
        : leadership.conflictStatus === 'Border Tension'
          ? 6
          : 0;
  const govStabilityScore =
    govStabilityCalibrated !== undefined
      ? govStabilityCalibrated
      : clamp(
          Math.round(
            (
              18 +
              (living.peaceSafetyScore / 100) * 30 +
              (cpiRaw / 100) * 20 +
              (ruleOfLawRaw / 100) * 15 +
              incomeLog * 13 +
              systemStabilityBonus -
              govStabilityConflictPenalty +
              jitter * 4.5
            ) * 10
          ) / 10,
          14.5,
          94.5
        );

  // 8. Global Innovation Index (GII, raw 12–67.6 / 100 WIPO scale)
  const giiRaw = cal
    ? cal[6]
    : clamp(
        Number(
          (
            13 +
            incomeLog * 22 +
            (spaceTech.aiTechScore / 100) * 21 +
            (softPowerScore / 100) * 8 +
            jitter * 3.2
          ).toFixed(1)
        ),
        12,
        66.5
      );
  const giiScore = normalizeLinear(giiRaw, 10, 68);

  // 9. Global Cybersecurity Index (GCI, raw 15–100 ITU scale)
  const gciRaw = cal
    ? cal[7]
    : clamp(
        Number(
          (
            24 +
            (spaceTech.cyberCapabilityScore / 100) * 52 +
            incomeLog * 22 +
            jitter * 6
          ).toFixed(1)
        ),
        18,
        99.6
      );
  const gciScore = clamp(Math.round(gciRaw * 10) / 10, 18, 99.9);

  // 10. AI & Digital Readiness Index (0–100, synced cleanly with spaceTech.aiTechScore)
  const aiDigitalScore = clamp(
    Math.round(
      (spaceTech.aiTechScore * 0.78 + incomeLog * 16 + (educationPillar / 100) * 6) * 10
    ) / 10,
    12,
    99.4
  );

  // 11. Passport Mobility Power (raw synced directly with aviation.passportMobilityScore)
  const passportRaw = aviation.passportMobilityScore;
  const passportScore = normalizeLinear(passportRaw, 22, 195);

  // 12. Environmental Performance Index (EPI, raw 22–75.7 Yale scale)
  const epiRaw = cal
    ? cal[8]
    : clamp(
        Number(
          (
            28 +
            incomeLog * 26 +
            (region === 'Europe' ? 11 : region === 'Oceania' ? 7 : region === 'South America' ? 4 : 0) -
            (resources.oilBillionBarrels > 25 ? 4 : 0) +
            jitter * 5
          ).toFixed(1)
        ),
        24,
        75.5
      );
  const epiScore = normalizeLinear(epiRaw, 20, 76);

  // 13. Renewable & Clean Energy Transition Index (raw clean electricity share %)
  const cleanEnergyRaw = cal
    ? cal[9]
    : clamp(
        Math.round(
          (resources.oilBillionBarrels > 15 || resources.gasTrillionCubicM > 2
            ? 14
            : region === 'South America'
              ? 62
              : region === 'Europe'
                ? 54
                : region === 'Africa'
                  ? 44
                  : 32) +
            incomeLog * 16 +
            jitter * 22
        ),
        2,
        99
      );
  const cleanEnergyScore = clamp(
    Math.round((cleanEnergyRaw * 0.72 + epiScore * 0.28) * 10) / 10,
    8,
    98.5
  );

  // 14. Carbon Footprint & Climate Risk Score (raw = CO2 t/capita; score = 0-100 Climate Resilience & Low-Carbon Score)
  const co2Raw = cal
    ? cal[10]
    : clamp(
        Number(
          (
            0.3 +
            Math.pow(incomeLog, 1.8) * 9.5 +
            (resources.oilBillionBarrels > 15 ? 4.5 : 0) +
            (region === 'Middle East' ? 3.0 : 0) +
            jitter * 1.1
          ).toFixed(1)
        ),
        0.1,
        36.0
      );
  const climateScore = cal
    ? cal[11]
    : clamp(
        Math.round(
          (
            42 +
            incomeLog * 24 +
            (epiScore / 100) * 18 +
            (cleanEnergyRaw / 100) * 12 -
            Math.min(26, co2Raw * 1.45) -
            conflictPenalty * 5 +
            jitter * 5
          ) * 10
        ) / 10,
        25,
        92
      );

  return {
    hdi: {
      score: hdiScore,
      rawValue: hdiRaw,
      rawDisplay: hdiRaw.toFixed(3),
    },
    happiness: {
      score: happinessScore,
      rawValue: happinessRaw,
      rawDisplay: `${happinessRaw.toFixed(2)} / 10`,
    },
    healthcareLife: {
      score: healthcareScore,
      rawValue: lifeExpRaw,
      rawDisplay: `${lifeExpRaw.toFixed(1)} yrs`,
    },
    educationLiteracy: {
      score: educationScore,
      rawValue: literacyRaw,
      rawDisplay: `${literacyRaw.toFixed(1)}% lit.`,
    },
    democracy: {
      score: democracyScore,
      rawValue: democracyRaw,
      rawDisplay: `${democracyRaw.toFixed(2)} / 10`,
    },
    cpi: {
      score: cpiScore,
      rawValue: cpiRaw,
      rawDisplay: `${cpiRaw} / 100`,
    },
    ruleOfLawPress: {
      score: ruleOfLawScore,
      rawValue: ruleOfLawRaw,
      rawDisplay: `${ruleOfLawRaw} / 100`,
    },
    govStability: {
      score: govStabilityScore,
      rawValue: govStabilityScore,
      rawDisplay: `${govStabilityScore.toFixed(1)} / 100`,
    },
    terrorismImpact: {
      score: securityRisk.terrorismImpactScore,
      rawValue: securityRisk.gtiRawScore,
      rawDisplay: `GTI ${securityRisk.gtiRawScore.toFixed(2)} / 10`,
    },
    gii: {
      score: giiScore,
      rawValue: giiRaw,
      rawDisplay: `${giiRaw.toFixed(1)} / 100`,
    },
    gci: {
      score: gciScore,
      rawValue: gciRaw,
      rawDisplay: `${gciRaw.toFixed(1)} / 100`,
    },
    aiDigitalReadiness: {
      score: aiDigitalScore,
      rawValue: aiDigitalScore,
      rawDisplay: `${aiDigitalScore.toFixed(1)} / 100`,
    },
    passportMobility: {
      score: passportScore,
      rawValue: passportRaw,
      rawDisplay: `${passportRaw} dest.`,
    },
    epi: {
      score: epiScore,
      rawValue: epiRaw,
      rawDisplay: `${epiRaw.toFixed(1)} / 100`,
    },
    cleanEnergy: {
      score: cleanEnergyScore,
      rawValue: cleanEnergyRaw,
      rawDisplay: `${cleanEnergyRaw}% clean`,
    },
    climateRisk: {
      score: climateScore,
      rawValue: co2Raw,
      rawDisplay: `${co2Raw.toFixed(1)} t CO₂`,
    },
  };
}
