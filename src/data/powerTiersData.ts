import { ComputedCountry } from '../types';
import { GlobalImpactFootprint } from './globalImpactData';

export type PowerTierId =
  | 'superpower'
  | 'greatPower'
  | 'middleRegional'
  | 'emergingDeveloping';

export interface PowerTierMeta {
  id: PowerTierId;
  rankOrder: number;
  label: string;
  shortLabel: string;
  tagline: string;
  description: string;
  badgeClasses: string;
  activePillClasses: string;
  cardBorderActiveClasses: string;
  accentTextClasses: string;
  barClasses: string;
}

export const POWER_TIERS: PowerTierMeta[] = [
  {
    id: 'superpower',
    rankOrder: 1,
    label: 'Global Superpowers',
    shortLabel: 'Superpower',
    tagline: 'System-shaping military, economic, tech & diplomatic reach',
    description:
      'Nations capable of projecting full-spectrum economic, technological, military, and diplomatic power across every global theater.',
    badgeClasses:
      'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    activePillClasses:
      'bg-amber-700 dark:bg-amber-600 text-white border-amber-700 dark:border-amber-600',
    cardBorderActiveClasses:
      'border-amber-500 dark:border-amber-400 ring-1 ring-amber-500/30 dark:ring-amber-400/30',
    accentTextClasses: 'text-amber-800 dark:text-amber-300',
    barClasses: 'bg-amber-600 dark:bg-amber-400',
  },
  {
    id: 'greatPower',
    rankOrder: 2,
    label: 'Major Powers',
    shortLabel: 'Major Power',
    tagline: 'Multi-regional strategic weight, industrial & defense leadership',
    description:
      'Top-tier economies and nuclear or industrial anchors that shape global governance, multilateral alliances, and strategic supply chains.',
    badgeClasses:
      'bg-blue-50 text-blue-900 border-blue-300 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800',
    activePillClasses:
      'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600',
    cardBorderActiveClasses:
      'border-blue-600 dark:border-blue-400 ring-1 ring-blue-600/30 dark:ring-blue-400/30',
    accentTextClasses: 'text-blue-800 dark:text-blue-300',
    barClasses: 'bg-blue-600 dark:bg-blue-400',
  },
  {
    id: 'middleRegional',
    rankOrder: 3,
    label: 'Middle & Regional Powers',
    shortLabel: 'Middle & Regional',
    tagline: 'Regional anchors, tech hubs, energy pivots & alliance pillars',
    description:
      'Influential nations with decisive regional clout, specialized global industries (semiconductors, energy, maritime trade), or strong defense posture.',
    badgeClasses:
      'bg-teal-50 text-teal-900 border-teal-300 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-800',
    activePillClasses:
      'bg-teal-700 dark:bg-teal-600 text-white border-teal-700 dark:border-teal-600',
    cardBorderActiveClasses:
      'border-teal-600 dark:border-teal-400 ring-1 ring-teal-600/30 dark:ring-teal-400/30',
    accentTextClasses: 'text-teal-800 dark:text-teal-300',
    barClasses: 'bg-teal-600 dark:bg-teal-400',
  },
  {
    id: 'emergingDeveloping',
    rankOrder: 4,
    label: 'Emerging & Developing Nations',
    shortLabel: 'Emerging & Developing',
    tagline: 'Growth markets, resource corridors & sovereign states',
    description:
      'Fast-evolving economies, maritime and agricultural exporters, and sovereign states building regional connectivity and human capital.',
    badgeClasses:
      'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700',
    activePillClasses:
      'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900 border-slate-800 dark:border-slate-200',
    cardBorderActiveClasses:
      'border-slate-700 dark:border-slate-400 ring-1 ring-slate-700/20 dark:ring-slate-400/30',
    accentTextClasses: 'text-slate-700 dark:text-slate-300',
    barClasses: 'bg-slate-500 dark:bg-slate-400',
  },
];

export const POWER_TIER_MAP: Record<PowerTierId, PowerTierMeta> = POWER_TIERS.reduce(
  (acc, tier) => {
    acc[tier.id] = tier;
    return acc;
  },
  {} as Record<PowerTierId, PowerTierMeta>
);

const SUPERPOWER_ISOS = new Set<string>(['USA', 'CHN']);

const GREAT_POWER_ISOS = new Set<string>(['IND', 'RUS', 'GBR', 'FRA', 'DEU', 'JPN']);

const MIDDLE_REGIONAL_ISOS = new Set<string>([
  'KOR',
  'BRA',
  'SAU',
  'TUR',
  'AUS',
  'ITA',
  'CAN',
  'ISR',
  'IDN',
  'ESP',
  'POL',
  'ARE',
  'NLD',
  'CHE',
  'MEX',
  'SGP',
  'SWE',
  'NOR',
  'TWN',
  'IRN',
  'ZAF',
  'NGA',
  'EGY',
  'PAK',
  'UKR',
  'VNM',
  'ARG',
  'THA',
  'MYS',
  'QAT',
  'BEL',
  'AUT',
  'DNK',
  'FIN',
  'IRL',
  'CHL',
  'COL',
  'PHL',
  'NZL',
  'KAZ',
  'DZA',
  'MAR',
  'GRC',
  'CZE',
  'PRT',
]);

export function classifyPowerTier(country: ComputedCountry): PowerTierId {
  if (SUPERPOWER_ISOS.has(country.iso3)) return 'superpower';
  if (GREAT_POWER_ISOS.has(country.iso3)) return 'greatPower';
  if (
    MIDDLE_REGIONAL_ISOS.has(country.iso3) ||
    country.overallStrength >= 50 ||
    country.gdpBillions >= 350
  ) {
    return 'middleRegional';
  }
  return 'emergingDeveloping';
}

/**
 * Strategic Scale Power Score (0–100) for Power Tiers hierarchy ranking.
 * Weights national strategic scale — Nominal GDP (28%), Military Strength (24%),
 * Global Impact (18%), Demographic / Population Scale (15%), Soft Power (8%),
 * and Government Stability & Political Resilience (7%) — so large Major Powers
 * are ranked accurately by geopolitical weight and institutional resilience.
 */
export function computeStrategicPowerScore(
  country: ComputedCountry,
  globalImpactScore: number
): number {
  const gdpNorm = Math.max(
    0,
    Math.min(100, (Math.log10(Math.max(country.gdpBillions, 0.05) + 1) / Math.log10(30001)) * 100)
  );
  const popNorm = Math.max(
    0,
    Math.min(100, (Math.log10(Math.max(country.populationM, 0.01) + 1) / Math.log10(1501)) * 100)
  );
  const govStability = country.globalIndices.govStability.score;

  const score =
    gdpNorm * 0.28 +
    country.militaryScore * 0.24 +
    globalImpactScore * 0.18 +
    popNorm * 0.15 +
    country.softPowerScore * 0.08 +
    govStability * 0.07;

  return Number(Math.max(0, Math.min(100, score)).toFixed(1));
}

const CURATED_STRATEGIC_PILLARS: Record<string, string> = {
  // Global Superpowers
  USA: 'Full-Spectrum Superpower',
  CHN: 'Manufacturing & Indo-Pacific Superpower',

  // Major / Great Powers
  IND: 'Indo-Pacific & Demographic Power',
  RUS: 'Nuclear & Eurasian Energy Power',
  GBR: 'Global Finance, Defense & Soft Power',
  FRA: 'Nuclear, Aerospace & Diplomatic Power',
  DEU: 'Tech & Industrial Hub',
  JPN: 'Precision Tech & Maritime Power',

  // Middle & Regional Powers
  KOR: 'Semiconductor, Defense & Cultural Hub',
  BRA: 'Agri-Resource & South American Anchor',
  SAU: 'Energy & Resource Anchor',
  TUR: 'Cross-Regional Defense & Transit Hub',
  AUS: 'Critical Minerals & Indo-Pacific Pillar',
  ITA: 'Mediterranean Industrial & Cultural Hub',
  CAN: 'Energy, Minerals & G7 Trade Pillar',
  ISR: 'Cyber, Defense & Deep-Tech Hub',
  IDN: 'ASEAN & Critical Nickel Anchor',
  ESP: 'Atlantic-Mediterranean Trade & Tourism Hub',
  POL: 'Eastern Flank Defense & EU Manufacturing',
  ARE: 'Aviation, Capital & Energy Hub',
  NLD: 'EUV Lithography & European Port Gateway',
  CHE: 'Global Finance, Pharma & Neutral Diplomacy',
  MEX: 'North American Nearshoring & Auto Hub',
  SGP: 'Maritime Trade & Financial Crossroads',
  SWE: 'Clean Tech, Defense & Nordic Innovation',
  NOR: 'European Energy & Sovereign Capital',
  TWN: 'Leading-Edge Semiconductor Hub',
  IRN: 'Gulf Energy & Regional Asymmetric Power',
  ZAF: 'African Finance, Mining & Diplomatic Anchor',
  NGA: 'West African Demographic & Energy Hub',
  EGY: 'Suez Corridor & Arab-African Bridge',
  PAK: 'Nuclear Deterrence & South-Central Corridor',
  UKR: 'European Defense & Global Grain Basket',
  VNM: 'ASEAN Electronics & Supply-Chain Hub',
  ARG: 'Lithium, Agri-Export & Southern Cone Power',
  THA: 'ASEAN Auto, Electronics & Tourism Hub',
  MYS: 'Semiconductor Packaging & Malacca Anchor',
  QAT: 'Global LNG & Diplomatic Mediation Hub',
  BEL: 'EU Institutional & Chemical-Port Core',
  AUT: 'Central European Industry & Diplomacy',
  DNK: 'Maritime Shipping, Wind & Pharma Leader',
  FIN: 'Nordic Defense, Telecom & Clean Energy',
  IRL: 'European Tech, Pharma & Capital Gateway',
  CHL: 'Global Copper & Lithium Supply Pillar',
  COL: 'Andean-Caribbean Energy & Trade Hub',
  PHL: 'Indo-Pacific Maritime & Services Hub',
  NZL: 'Pacific Security, Agri-Tech & Diplomacy',
  KAZ: 'Central Asian Uranium & Energy Corridor',
  DZA: 'Mediterranean Gas & North African Anchor',
  MAR: 'Phosphate, Auto & Euro-African Gateway',
  GRC: 'Global Merchant Shipping & Aegean Hub',
  CZE: 'Central European Auto & Precision Hub',
  PRT: 'Atlantic Renewable Energy & Maritime Bridge',

  // Notable Emerging & Specialized Strategic Nodes
  BGD: 'South Asian Apparel & Demographic Growth',
  KWT: 'Gulf Hydrocarbon & Sovereign Wealth Hub',
  OMN: 'Strait of Hormuz Maritime & Energy Pivot',
  IRQ: 'OPEC Crude & Mesopotamian Transit',
  PER: 'Andean Copper, Minerals & Pacific Trade',
  COD: 'Global Cobalt & Critical Battery Anchor',
  ETH: 'Horn of Africa Aviation & Demographic Hub',
  KEN: 'East African Fintech & Diplomatic Hub',
  PAN: 'Interoceanic Canal & Maritime Registry',
  LUX: 'European Asset Management & Space Finance',
  ISL: 'Geothermal Energy & North Atlantic Pivot',
  EST: 'Digital Governance & Baltic Cyber Hub',
  ROU: 'Black Sea Energy & EU Manufacturing Base',
  HUN: 'Central European EV & Battery Corridor',
  BHR: 'Gulf Financial & Naval Coalition Hub',
  JOR: 'Levantine Stability & Phosphate Exporter',
  AZE: 'Caspian Energy & East-West Transit Hub',
  UZB: 'Central Asian Gold, Cotton & Growth Hub',
  VEN: 'Heavy Crude Reserves & Caribbean Basin',
  MMR: 'Bay of Bengal & Rare-Earth Corridor',
  LKA: 'Indian Ocean Transshipment & Tourism Hub',
  CRI: 'Biodiversity, Med-Tech & Clean Energy',
  URY: 'Southern Cone Governance & Clean Grid',
  GHA: 'West African Gold, Cocoa & Stability Hub',
  AGO: 'Atlantic Oil & Southern African Corridor',
  TZA: 'East African Port & Mineral Gateway',
  CIV: 'Global Cocoa & Francophone Growth Anchor',
  SEN: 'West African Diplomatic & Atlantic Hub',
};

export function getPrimaryStrategicPillar(
  country: ComputedCountry,
  tier: PowerTierId,
  impactFootprint: GlobalImpactFootprint
): string {
  const curated = CURATED_STRATEGIC_PILLARS[country.iso3];
  if (curated) return curated;

  const { resources, globalIndices, perCapitaUsd, gdpBillions, militaryScore, softPowerScore, region } =
    country;

  // High-value resource specialization
  if (resources.oilBillionBarrels >= 8 || resources.gasTrillionCubicM >= 0.8) {
    return 'Energy & Hydrocarbon Exporter';
  }
  if (
    resources.rareEarthsMt >= 0.2 ||
    resources.lithiumMt >= 0.1 ||
    resources.goldTonnes >= 300 ||
    resources.uraniumThousandTonnes >= 50
  ) {
    return 'Critical Minerals & Resource Base';
  }

  // Tech, Finance & Innovation niches
  if (
    globalIndices.gii.score >= 55 &&
    globalIndices.aiDigitalReadiness.score >= 62 &&
    perCapitaUsd >= 25000
  ) {
    return 'Tech & Knowledge Economy Hub';
  }
  if (perCapitaUsd >= 35000 && gdpBillions < 250) {
    return 'High-Income Finance & Services Hub';
  }

  // Military / Strategic transit
  if (militaryScore >= 40) {
    return 'Regional Security & Defense Pivot';
  }

  // Cultural / Tourism / Soft Power reach
  if (softPowerScore >= 42 || globalIndices.passportMobility.score >= 75) {
    return 'Tourism, Culture & Mobility Hub';
  }

  // Impact footprint fallback
  if (impactFootprint.primarySphere === 'Resource Anchor') {
    return 'Energy & Resource Anchor';
  }
  if (impactFootprint.primarySphere === 'Tech & Trade Hub') {
    return 'Regional Trade & Industrial Hub';
  }

  // Regional emerging specializations
  if (tier === 'middleRegional') {
    return `${region} Regional Anchor`;
  }

  switch (region) {
    case 'Europe':
      return 'European Single-Market & Services Base';
    case 'Asia':
      return 'Asian Manufacturing & Growth Market';
    case 'Middle East':
      return 'Strategic Transit & Energy Market';
    case 'Africa':
      return 'Emerging Resource & Demographic Market';
    case 'North America':
      return 'Caribbean-Americas Trade & Tourism Node';
    case 'South America':
      return 'Agri-Export & Andean-Atlantic Economy';
    case 'Oceania':
      return 'Pacific Maritime & Blue-Economy State';
    default:
      return 'Emerging Regional Trade Partner';
  }
}
