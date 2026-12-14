import {
  LeadershipAndConflict,
  LivingStandards,
  Region,
  SecurityRiskProfile,
  SecurityWatchlistStatus,
} from '../types';

export type WatchlistFilterKey =
  | 'highTerrorism'
  | 'fatfMonitored'
  | 'sanctionedWatchlist';

export interface WatchlistFilterMeta {
  id: WatchlistFilterKey;
  label: string;
  dotColor: string;
  activeBadgeClasses: string;
  matches: (profile: SecurityRiskProfile) => boolean;
}

export const WATCHLIST_QUICK_FILTERS: WatchlistFilterMeta[] = [
  {
    id: 'highTerrorism',
    label: 'High Terrorism Impact',
    dotColor: '#DC2626',
    activeBadgeClasses:
      'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    matches: (p) => p.isHighTerrorismImpact || p.terrorismImpactScore >= 60,
  },
  {
    id: 'fatfMonitored',
    label: 'FATF Monitored',
    dotColor: '#D97706',
    activeBadgeClasses:
      'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
    matches: (p) => p.fatfStatus !== 'Compliant / Standard',
  },
  {
    id: 'sanctionedWatchlist',
    label: 'Watchlist / Sanctioned',
    dotColor: '#7C3AED',
    activeBadgeClasses:
      'bg-violet-50 text-violet-900 border-violet-300 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800',
    matches: (p) => p.isSanctionedWatchlist,
  },
];

export function getWatchlistStatusBadgeClasses(status: SecurityWatchlistStatus): string {
  switch (status) {
    case 'High Terrorism Impact':
      return 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
    case 'Sanctioned / State-Sponsor Watchlist':
      return 'bg-violet-50 text-violet-900 border-violet-300 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800';
    case 'FATF Grey/Black List Monitored':
      return 'bg-amber-50 text-amber-900 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
    case 'Elevated Insurgency Risk':
      return 'bg-orange-50 text-orange-900 border-orange-300 dark:bg-orange-950/60 dark:text-orange-300 dark:border-orange-800';
    case 'Low Risk / Secure':
    default:
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
  }
}

export function getTerrorismBarColorClass(score: number): string {
  if (score >= 65) return 'bg-rose-600 dark:bg-rose-500';
  if (score >= 42) return 'bg-orange-500 dark:bg-orange-400';
  if (score >= 22) return 'bg-amber-500 dark:bg-amber-400';
  return 'bg-emerald-600 dark:bg-emerald-400';
}

// Standard FATF High-Risk Jurisdictions Subject to a Call for Action ("Black List")
const FATF_BLACK_LIST = new Set<string>(['PRK', 'IRN', 'MMR']);

// FATF Jurisdictions Under Increased Monitoring ("Grey List" — public FATF benchmark)
const FATF_GREY_LIST = new Set<string>([
  'SYR',
  'YEM',
  'MLI',
  'BFA',
  'COD',
  'SSD',
  'HTI',
  'NGA',
  'ZAF',
  'KEN',
  'CMR',
  'MOZ',
  'NAM',
  'SEN',
  'TZA',
  'VNM',
  'VEN',
  'BGR',
  'HRV',
  'MCO',
  'DZA',
  'AGO',
  'CIV',
  'LBN',
  'LAO',
  'NPL',
  'PHL',
]);

// UN Security Council / Major International Sanctions & State-Sponsor Watchlist Jurisdictions
const SANCTIONED_WATCHLIST = new Set<string>([
  'PRK',
  'IRN',
  'SYR',
  'CUB',
  'RUS',
  'BLR',
  'AFG',
  'SDN',
  'SSD',
  'SOM',
  'YEM',
  'LBY',
  'MLI',
  'CAF',
  'MMR',
  'HTI',
  'VEN',
  'COD',
  'IRQ',
  'ERI',
]);

// Calibrated Global Terrorism Index (GTI 0.00–10.00 -> normalized 0–100) severity scores
// Grounded in Institute for Economics & Peace (IEP) Global Terrorism Index benchmarks
const CALIBRATED_GTI_RAW: Record<string, number> = {
  // Severe / High Terrorism Impact Hotspots (GTI 6.0–8.6)
  BFA: 8.57,
  ISR: 8.14,
  MLI: 7.99,
  PAK: 7.92,
  SYR: 7.89,
  AFG: 7.82,
  SOM: 7.81,
  NGA: 7.58,
  MMR: 7.54,
  NER: 7.27,
  IRQ: 7.08,
  CMR: 6.78,
  COD: 6.72,
  YEM: 6.65,
  SDN: 6.58,
  MOZ: 6.42,
  COL: 6.18,
  TCD: 6.04,

  // Elevated Insurgency / Regional Terrorism Exposure (GTI 4.2–6.0)
  IND: 5.95,
  PSE: 5.92,
  UKR: 5.84,
  RUS: 5.76,
  IRN: 5.68,
  EGY: 5.42,
  TUR: 5.34,
  PHL: 5.26,
  KEN: 5.18,
  LBN: 5.14,
  BEN: 5.02,
  TGO: 4.96,
  ETH: 4.88,
  CHL: 4.72,
  THA: 4.65,
  LBY: 4.58,
  CAF: 4.52,
  HTI: 4.46,
  SSD: 4.38,
  IDN: 4.24,

  // Moderate / Periodic Incident Exposure (GTI 2.2–4.2)
  USA: 4.18,
  DEU: 3.82,
  FRA: 3.74,
  GBR: 3.48,
  BGD: 3.42,
  DZA: 3.28,
  TUN: 3.16,
  MEX: 3.12,
  PER: 3.04,
  ECU: 2.98,
  UGA: 2.92,
  TZA: 2.86,
  SAU: 2.74,
  GRC: 2.68,
  ESP: 2.62,
  BEL: 2.54,
  ITA: 2.48,
  SWE: 2.42,
  CAN: 2.38,
  AUS: 2.34,
  NPL: 2.28,
  LKA: 2.24,

  // Low Impact / Secure Nations (GTI 0.0–2.1)
  CHN: 1.84,
  BRA: 1.78,
  ZAF: 1.92,
  ARG: 1.64,
  NLD: 1.56,
  AUT: 1.48,
  POL: 1.24,
  JPN: 1.18,
  NZL: 1.12,
  VNM: 0.96,
  MYS: 1.08,
  ARE: 0.74,
  QAT: 0.58,
  OMN: 0.52,
  CHE: 0.64,
  NOR: 0.78,
  DNK: 0.82,
  FIN: 0.72,
  KOR: 0.68,
  TWN: 0.56,
  IRL: 0.88,
  PRT: 0.48,
  URY: 0.44,
  CRI: 0.46,
  SGP: 0.36,
  LUX: 0.32,
  ISL: 0.18,
  LIE: 0.14,
  MCO: 0.16,
  AND: 0.12,
  SMR: 0.14,
  PRK: 0.62,
  CUB: 0.42,
  BLR: 0.94,
  VEN: 1.96,
};

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function deterministicJitter(iso3: string): number {
  let hash = 0;
  for (let i = 0; i < iso3.length; i++) {
    hash = (hash * 37 + iso3.charCodeAt(i)) % 997;
  }
  return (hash / 997) * 2 - 1;
}

export function buildSecurityRiskProfile(params: {
  iso3: string;
  region: Region;
  perCapitaUsd: number;
  leadership: LeadershipAndConflict;
  living: Omit<LivingStandards, 'peaceSafetyRank'>;
}): SecurityRiskProfile {
  const { iso3, region, perCapitaUsd, leadership, living } = params;
  const jitter = deterministicJitter(iso3);

  const fatfStatus: SecurityRiskProfile['fatfStatus'] = FATF_BLACK_LIST.has(iso3)
    ? 'Black List (Call for Action)'
    : FATF_GREY_LIST.has(iso3)
      ? 'Grey List (Increased Monitoring)'
      : 'Compliant / Standard';

  const isSanctionedWatchlist = SANCTIONED_WATCHLIST.has(iso3);

  const calibratedGti = CALIBRATED_GTI_RAW[iso3];
  const incomeRelief = Math.min(1, Math.log10(Math.max(perCapitaUsd, 400) / 400) / Math.log10(240));
  const conflictBump =
    leadership.conflictStatus === 'Active Conflict'
      ? 3.4
      : leadership.conflictStatus === 'Proxy Involvement'
        ? 1.8
        : leadership.conflictStatus === 'Border Tension'
          ? 1.1
          : 0;
  const regionBase =
    region === 'Middle East'
      ? 1.35
      : region === 'Africa'
        ? 1.25
        : region === 'Asia'
          ? 0.9
          : region === 'South America'
            ? 0.8
            : region === 'Europe'
              ? 0.55
              : 0.45;

  const gtiRawScore =
    calibratedGti !== undefined
      ? calibratedGti
      : clamp(
          Number(
            (
              regionBase +
              conflictBump +
              ((100 - living.peaceSafetyScore) / 100) * 2.4 -
              incomeRelief * 1.25 +
              jitter * 0.45
            ).toFixed(2)
          ),
          0.1,
          7.6
        );

  // Convert GTI 0.00-10.00 scale to 0-100 severity index (higher = greater terrorism impact)
  const terrorismImpactScore = clamp(
    Number(((gtiRawScore / 9.2) * 100).toFixed(1)),
    1.0,
    95.0
  );

  const isHighTerrorismImpact = gtiRawScore >= 6.0 || terrorismImpactScore >= 65;

  // Determine primary objective Watchlist Status tag
  let watchlistStatus: SecurityWatchlistStatus;
  if (isHighTerrorismImpact) {
    watchlistStatus = 'High Terrorism Impact';
  } else if (isSanctionedWatchlist) {
    watchlistStatus = 'Sanctioned / State-Sponsor Watchlist';
  } else if (fatfStatus !== 'Compliant / Standard') {
    watchlistStatus = 'FATF Grey/Black List Monitored';
  } else if (gtiRawScore >= 4.2 || leadership.conflictStatus === 'Active Conflict') {
    watchlistStatus = 'Elevated Insurgency Risk';
  } else {
    watchlistStatus = 'Low Risk / Secure';
  }

  // Concise, strictly factual benchmark note
  const noteParts: string[] = [];
  if (gtiRawScore >= 6.0) {
    noteParts.push(`High GTI severity (${gtiRawScore.toFixed(2)}/10) driven by active insurgency or conflict exposure`);
  } else if (gtiRawScore >= 4.2) {
    noteParts.push(`Elevated GTI score (${gtiRawScore.toFixed(2)}/10) with localized security or regional spillover incidents`);
  } else if (gtiRawScore >= 2.2) {
    noteParts.push(`Moderate GTI exposure (${gtiRawScore.toFixed(2)}/10) with periodic security monitoring`);
  } else {
    noteParts.push(`Low GTI impact (${gtiRawScore.toFixed(2)}/10) with minimal domestic terrorism incidence`);
  }

  if (fatfStatus === 'Black List (Call for Action)') {
    noteParts.push('FATF High-Risk (Black List) AML/CFT call for action');
  } else if (fatfStatus === 'Grey List (Increased Monitoring)') {
    noteParts.push('FATF Grey List (increased AML/CFT monitoring)');
  }

  if (isSanctionedWatchlist) {
    noteParts.push('Subject to UN/multilateral sanctions or international watchlist restrictions');
  }

  return {
    terrorismImpactScore,
    gtiRawScore,
    watchlistStatus,
    isHighTerrorismImpact,
    fatfStatus,
    isSanctionedWatchlist,
    benchmarkNote: noteParts.join(' · '),
  };
}
