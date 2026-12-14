import { ComputedCountry, GlobalIndexKey, MapMetric } from '../types';

export type DiscoveryPresetId =
  | 'nuclearTriad'
  | 'nuclearPowers'
  | 'fastestGrowing'
  | 'topInnovation'
  | 'strongestPassports'
  | 'highTerrorismRisk';

export interface DiscoveryPresetDefinition {
  id: DiscoveryPresetId;
  label: string;
  shortDescription: string;
  mapMetric: MapMetric;
  globalIndexKey?: GlobalIndexKey;
  accentColor: string;
  badgeClasses: string;
  getMatches: (countries: ComputedCountry[]) => ComputedCountry[];
  formatHighlightMetric: (country: ComputedCountry) => string;
}

export const DISCOVERY_PRESETS: DiscoveryPresetDefinition[] = [
  {
    id: 'nuclearTriad',
    label: 'Nuclear Triad Powers',
    shortDescription:
      'Confirmed nations operating a full Land, Air & Sea nuclear triad (USA, Russia, China, India).',
    mapMetric: 'militaryScore',
    accentColor: '#E11D48',
    badgeClasses:
      'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-200 dark:border-rose-700',
    getMatches: (countries) =>
      countries
        .filter((c) => c.militaryBreakdown.nuclearTriad.isConfirmedTriad)
        .sort(
          (a, b) =>
            b.militaryBreakdown.nuclearWarheads - a.militaryBreakdown.nuclearWarheads ||
            b.militaryScore - a.militaryScore
        ),
    formatHighlightMetric: (c) =>
      `Land · Air · Sea (~${c.militaryBreakdown.nuclearWarheads.toLocaleString('en-US')})`,
  },
  {
    id: 'nuclearPowers',
    label: 'Nuclear Powers',
    shortDescription: 'Confirmed nuclear-armed states ranked by estimated warhead stockpiles.',
    mapMetric: 'militaryScore',
    accentColor: '#EA580C',
    badgeClasses:
      'bg-orange-50 text-orange-800 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800',
    getMatches: (countries) =>
      countries
        .filter((c) => c.militaryBreakdown.nuclearStatus === 'Confirmed')
        .sort(
          (a, b) =>
            b.militaryBreakdown.nuclearWarheads - a.militaryBreakdown.nuclearWarheads ||
            b.militaryScore - a.militaryScore
        ),
    formatHighlightMetric: (c) =>
      c.militaryBreakdown.nuclearWarheads > 0
        ? `~${c.militaryBreakdown.nuclearWarheads.toLocaleString('en-US')} warheads`
        : 'Confirmed Nuclear',
  },
  {
    id: 'fastestGrowing',
    label: 'Fastest-Growing Economies',
    shortDescription: 'Top 15 nations by annual real GDP growth rate across the globe.',
    mapMetric: 'gdpBillions',
    accentColor: '#059669',
    badgeClasses:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800',
    getMatches: (countries) =>
      [...countries]
        .sort((a, b) => b.gdpGrowth - a.gdpGrowth || b.gdpBillions - a.gdpBillions)
        .slice(0, 15),
    formatHighlightMetric: (c) => `+${c.gdpGrowth.toFixed(1)}% GDP/yr`,
  },
  {
    id: 'topInnovation',
    label: 'Top Innovation Leaders',
    shortDescription: 'Top 15 countries in the Global Innovation Index (WIPO GII benchmark).',
    mapMetric: 'globalIndex',
    globalIndexKey: 'gii',
    accentColor: '#7C3AED',
    badgeClasses:
      'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800',
    getMatches: (countries) =>
      [...countries]
        .sort((a, b) => a.globalIndexRanks.gii - b.globalIndexRanks.gii)
        .slice(0, 15),
    formatHighlightMetric: (c) =>
      `GII ${c.globalIndices.gii.rawDisplay} (#${c.globalIndexRanks.gii})`,
  },
  {
    id: 'strongestPassports',
    label: 'Strongest Passports',
    shortDescription: 'Top 15 nations by visa-free and visa-on-arrival travel mobility.',
    mapMetric: 'globalIndex',
    globalIndexKey: 'passportMobility',
    accentColor: '#0284C7',
    badgeClasses:
      'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800',
    getMatches: (countries) =>
      [...countries]
        .sort(
          (a, b) =>
            a.globalIndexRanks.passportMobility - b.globalIndexRanks.passportMobility
        )
        .slice(0, 15),
    formatHighlightMetric: (c) =>
      `${c.globalIndices.passportMobility.rawDisplay} (#${c.globalIndexRanks.passportMobility})`,
  },
  {
    id: 'highTerrorismRisk',
    label: 'High Terrorism Risk',
    shortDescription:
      'Top 18 nations ranked by Global Terrorism Index (GTI) severity and insurgency impact.',
    mapMetric: 'globalIndex',
    globalIndexKey: 'terrorismImpact',
    accentColor: '#DC2626',
    badgeClasses:
      'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
    getMatches: (countries) =>
      [...countries]
        .filter((c) => c.securityRisk.isHighTerrorismImpact || c.securityRisk.terrorismImpactScore >= 60)
        .sort(
          (a, b) =>
            b.securityRisk.terrorismImpactScore - a.securityRisk.terrorismImpactScore
        )
        .slice(0, 18),
    formatHighlightMetric: (c) =>
      `GTI ${c.securityRisk.gtiRawScore.toFixed(2)}/10 (#${c.globalIndexRanks.terrorismImpact})`,
  },
];

export const DISCOVERY_PRESET_MAP: Record<DiscoveryPresetId, DiscoveryPresetDefinition> =
  DISCOVERY_PRESETS.reduce(
    (acc, preset) => {
      acc[preset.id] = preset;
      return acc;
    },
    {} as Record<DiscoveryPresetId, DiscoveryPresetDefinition>
  );
