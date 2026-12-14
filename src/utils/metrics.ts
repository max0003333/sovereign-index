import {
  ComputedCountry,
  CountryRecord,
  GlobalIndexKey,
  InfluenceType,
  StrengthWeights,
} from '../types';
import { GLOBAL_INDEX_KEYS, GLOBAL_INDEX_META } from '../data/globalIndicesData';

export const DEFAULT_WEIGHTS: StrengthWeights = {
  gdp: 30,
  military: 25,
  perCapita: 20,
  softPower: 25,
};

export const INFLUENCE_COLORS: Record<InfluenceType, string> = {
  'Global Superpower': '#1D4ED8',     // Deep Cobalt
  'Economic Powerhouse': '#0F766E',   // Deep Teal
  'Cultural & Diplomatic': '#6D28D9', // Royal Indigo-Violet
  'Regional Power': '#B45309',        // Warm Ochre
  'Hard Power Specialist': '#BE123C', // Crimson Slate
  'High-Income Niche': '#0284C7',     // Ocean Blue
  'Emerging Growth Hub': '#15803D',   // Forest Emerald
  'Developing Economy': '#64748B',    // Neutral Slate
};

export const INFLUENCE_DESCRIPTIONS: Record<InfluenceType, string> = {
  'Global Superpower': 'Full-spectrum reach across global GDP, military projection, diplomacy, and culture.',
  'Economic Powerhouse': 'Outsized industrial, technological, and trade scale driving global supply chains.',
  'Cultural & Diplomatic': 'Disproportionate global influence via arts, media, education, tourism, and multilateralism.',
  'Regional Power': 'Key demographic, economic, and security anchor within its continental sphere.',
  'Hard Power Specialist': 'Strategic weight anchored primarily in military capacity, deterrence, or defense posture.',
  'High-Income Niche': 'Exceptional per-capita prosperity, institutional trust, finance, or specialized exports.',
  'Emerging Growth Hub': 'Fast-expanding manufacturing, digital services, or commodity growth economy.',
  'Developing Economy': 'Early-stage industrial and institutional capacity with localized influence.',
};

// Convert ISO2 code to regional indicator flag emoji
export function iso2ToFlag(iso2: string): string {
  if (!iso2 || iso2.length !== 2) return '';
  const codePoints = iso2
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

// Log-scaled normalization for heavily skewed economic metrics (GDP & Per Capita)
function normalizeGdpScore(gdpBillions: number): number {
  const maxLog = Math.log10(30000 + 1);
  const valLog = Math.log10(Math.max(gdpBillions, 0.05) + 1);
  return Math.max(0, Math.min(100, (valLog / maxLog) * 100));
}

function normalizePerCapitaScore(perCapitaUsd: number): number {
  const maxLog = Math.log10(140000 + 1);
  const minLog = Math.log10(250 + 1);
  const valLog = Math.log10(Math.max(perCapitaUsd, 250) + 1);
  return Math.max(0, Math.min(100, ((valLog - minLog) / (maxLog - minLog)) * 100));
}

export function computeCountryMetrics(
  records: CountryRecord[],
  weights: StrengthWeights
): ComputedCountry[] {
  const totalWeight = weights.gdp + weights.military + weights.perCapita + weights.softPower || 100;
  const wGdp = weights.gdp / totalWeight;
  const wMil = weights.military / totalWeight;
  const wPc = weights.perCapita / totalWeight;
  const wSoft = weights.softPower / totalWeight;

  const base = records.map((c) => {
    const gdpNorm = normalizeGdpScore(c.gdpBillions);
    const pcNorm = normalizePerCapitaScore(c.perCapitaUsd);
    const overallStrength = Number(
      (gdpNorm * wGdp + c.militaryScore * wMil + pcNorm * wPc + c.softPowerScore * wSoft).toFixed(1)
    );
    const hardPowerScore = Number((c.militaryScore * 0.55 + gdpNorm * 0.45).toFixed(1));
    return {
      ...c,
      overallStrength,
      hardPowerScore,
      ranks: { overall: 0, gdp: 0, perCapita: 0, military: 0, softPower: 0 },
      globalIndexRanks: {
        hdi: 0,
        happiness: 0,
        healthcareLife: 0,
        educationLiteracy: 0,
        democracy: 0,
        cpi: 0,
        ruleOfLawPress: 0,
        govStability: 0,
        terrorismImpact: 0,
        gii: 0,
        gci: 0,
        aiDigitalReadiness: 0,
        passportMobility: 0,
        epi: 0,
        cleanEnergy: 0,
        climateRisk: 0,
      },
    };
  });

  const assignRank = (
    list: ComputedCountry[],
    getter: (c: ComputedCountry) => number,
    key: keyof ComputedCountry['ranks']
  ) => {
    const sorted = [...list].sort((a, b) => getter(b) - getter(a));
    sorted.forEach((item, idx) => {
      item.ranks[key] = idx + 1;
    });
  };

  assignRank(base, (c) => c.overallStrength, 'overall');
  assignRank(base, (c) => c.gdpBillions, 'gdp');
  assignRank(base, (c) => c.perCapitaUsd, 'perCapita');
  assignRank(base, (c) => c.militaryScore, 'military');
  assignRank(base, (c) => c.softPowerScore, 'softPower');

  GLOBAL_INDEX_KEYS.forEach((idxKey: GlobalIndexKey) => {
    const sorted = [...base].sort(
      (a, b) =>
        b.globalIndices[idxKey].score - a.globalIndices[idxKey].score ||
        (idxKey === 'climateRisk'
          ? a.globalIndices[idxKey].rawValue - b.globalIndices[idxKey].rawValue
          : b.globalIndices[idxKey].rawValue - a.globalIndices[idxKey].rawValue) ||
        b.overallStrength - a.overallStrength
    );
    sorted.forEach((item, idx) => {
      item.globalIndexRanks[idxKey] = idx + 1;
    });
  });

  return base;
}

export function formatGdp(billions: number): string {
  if (billions >= 1000) {
    return `$${(billions / 1000).toFixed(2)}T`;
  }
  if (billions >= 10) {
    return `$${billions.toFixed(0)}B`;
  }
  return `$${billions.toFixed(2)}B`;
}

export function formatPerCapita(usd: number): string {
  return `$${Math.round(usd).toLocaleString('en-US')}`;
}

export function formatPopulation(millions: number): string {
  if (millions >= 1000) {
    return `${(millions / 1000).toFixed(2)}B`;
  }
  if (millions >= 1) {
    return `${millions.toFixed(1)}M`;
  }
  return `${Math.round(millions * 1000).toLocaleString('en-US')}K`;
}

export function formatBudget(billions: number): string {
  if (billions >= 1) {
    return `$${billions.toFixed(1)}B`;
  }
  if (billions === 0) {
    return '$0';
  }
  return `$${Math.round(billions * 1000)}M`;
}

export function formatCount(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

export function formatPersonnel(thousands: number): string {
  if (thousands <= 0) return '0';
  if (thousands >= 1000) {
    return `${(thousands / 1000).toFixed(2)}M`;
  }
  return Math.round(thousands * 1000).toLocaleString('en-US');
}

export function getConflictBadgeClasses(
  status: ComputedCountry['leadership']['conflictStatus']
): string {
  switch (status) {
    case 'Peaceful':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70';
    case 'Border Tension':
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70';
    case 'Proxy Involvement':
      return 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800/70';
    case 'Active Conflict':
      return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70';
  }
}

export function formatSignedTrade(billions: number): string {
  const abs = Math.abs(billions);
  const formatted =
    abs >= 1000
      ? `$${(abs / 1000).toFixed(2)}T`
      : abs >= 10
        ? `$${abs.toFixed(0)}B`
        : `$${abs.toFixed(2)}B`;
  return `${billions >= 0 ? '+' : '-'}${formatted}`;
}

export function exportCountriesToCsv(countries: ComputedCountry[]): void {
  const headers = [
    'Overall Rank',
    'Country',
    'ISO3',
    'Region',
    'Capital',
    'Leader',
    'Title',
    'Political System',
    'Conflict Status',
    'Population (M)',
    'Nominal GDP ($B)',
    'GDP Growth (%)',
    'GDP Per Capita ($)',
    'Total Exports ($B)',
    'Total Imports ($B)',
    'Trade Balance ($B)',
    'Military Score (0-100)',
    'Defense Budget ($B)',
    'Active Personnel (K)',
    'Total Tanks',
    'Total Aircraft',
    'Fighters',
    'Helicopters',
    'Transport Aircraft',
    'Naval Fleet Vessels',
    'Nuclear Weapons Status',
    'Estimated Warheads',
    'Life Expectancy (Yrs)',
    'Healthcare Index',
    'Education Index',
    'Peace & Safety Rank',
    'Cost of Living Index',
    'Soft Power Score (0-100)',
    'Diplomacy',
    'Culture',
    'Education',
    'Trade',
    'Overall Strength (0-100)',
    'Influence Type',
    'Security Watchlist Status',
    'FATF AML/CFT Status',
    'UN/Intl Sanctions Watchlist',
    ...GLOBAL_INDEX_KEYS.flatMap((key) => [
      `${GLOBAL_INDEX_META[key].label} (Raw)`,
      `${GLOBAL_INDEX_META[key].shortLabel} Score (0-100)`,
      `${GLOBAL_INDEX_META[key].shortLabel} Rank`,
    ]),
  ];

  const rows = countries.map((c) => [
    c.ranks.overall,
    `"${c.name.replace(/"/g, '""')}"`,
    c.iso3,
    `"${c.region}"`,
    `"${c.capital.replace(/"/g, '""')}"`,
    `"${c.leadership.leaderName.replace(/"/g, '""')}"`,
    `"${c.leadership.leaderTitle.replace(/"/g, '""')}"`,
    `"${c.leadership.politicalSystem}"`,
    `"${c.leadership.conflictStatus}"`,
    c.populationM,
    c.gdpBillions,
    c.gdpGrowth,
    c.perCapitaUsd,
    c.trade.exportsBillions,
    c.trade.importsBillions,
    c.trade.tradeBalanceBillions,
    c.militaryScore,
    c.defenseBudgetB,
    c.activePersonnelK,
    c.militaryBreakdown.tanks,
    c.militaryBreakdown.aircraft.total,
    c.militaryBreakdown.aircraft.fighters,
    c.militaryBreakdown.aircraft.helicopters,
    c.militaryBreakdown.aircraft.transport,
    c.militaryBreakdown.navalFleet,
    `"${c.militaryBreakdown.nuclearStatus}"`,
    c.militaryBreakdown.nuclearWarheads,
    c.livingStandards.lifeExpectancy,
    c.livingStandards.healthcareIndex,
    c.livingStandards.educationIndex,
    c.livingStandards.peaceSafetyRank,
    c.livingStandards.costOfLivingIndex,
    c.softPowerScore,
    c.softPowerPillars.diplomacy,
    c.softPowerPillars.culture,
    c.softPowerPillars.education,
    c.softPowerPillars.trade,
    c.overallStrength,
    `"${c.influenceType}"`,
    `"${c.securityRisk.watchlistStatus}"`,
    `"${c.securityRisk.fatfStatus}"`,
    c.securityRisk.isSanctionedWatchlist ? 'Yes' : 'No',
    ...GLOBAL_INDEX_KEYS.flatMap((key) => [
      c.globalIndices[key].rawValue,
      c.globalIndices[key].score,
      c.globalIndexRanks[key],
    ]),
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'sovereign-index-global-data.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
