import React, { useMemo, useState } from 'react';
import {
  Anchor,
  Atom,
  Compass,
  Film,
  Gamepad2,
  Layers,
  MapPin,
  Music,
  Plane,
  Plus,
  Shield,
  Trophy,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
} from 'lucide-react';
import { ComputedCountry } from '../types';
import { formatVisitors } from '../data/softPowerData';
import {
  GLOBAL_INDEX_CATEGORIES,
  GLOBAL_INDEX_KEYS,
  GLOBAL_INDEX_META,
} from '../data/globalIndicesData';
import {
  formatBudget,
  formatCount,
  formatGdp,
  formatPerCapita,
  formatPersonnel,
  formatPopulation,
  iso2ToFlag,
} from '../utils/metrics';

interface NationComparatorProps {
  allCountries: ComputedCountry[];
  compareIsos: string[];
  onSetCompareIsos: (isos: string[]) => void;
  onSelectCountry: (country: ComputedCountry) => void;
  visitorIso3: string;
  onApplyMyCountryPreset: () => void;
  isDark: boolean;
}

type TableFilter = 'all' | 'globalIndices' | 'softPower' | 'military' | 'economy';

const SERIES_COLORS = ['#1D4ED8', '#0F766E', '#BE123C', '#7C3AED'];

const PRESET_MATCHUPS: { label: string; isos: string[] }[] = [
  { label: 'Major Powers', isos: ['USA', 'CHN', 'IND', 'RUS'] },
  { label: 'Cultural Powerhouses', isos: ['USA', 'JPN', 'KOR', 'IND'] },
  { label: 'Europe Core', isos: ['DEU', 'GBR', 'FRA', 'ITA'] },
  { label: 'High-Income Hubs', isos: ['CHE', 'SGP', 'NOR', 'ARE'] },
];

function normLogGdp(gdpBillions: number): number {
  return Math.min(100, (Math.log10(Math.max(gdpBillions, 0.5) + 1) / Math.log10(30000)) * 100);
}

function normLogPerCapita(pc: number): number {
  const minL = Math.log10(300);
  const maxL = Math.log10(130000);
  return Math.max(0, Math.min(100, ((Math.log10(Math.max(pc, 300)) - minL) / (maxL - minL)) * 100));
}

function formatNuclearCell(c: ComputedCountry): string {
  const { nuclearStatus, nuclearWarheads, nuclearTriad } = c.militaryBreakdown;
  if (nuclearTriad.isConfirmedTriad) {
    return nuclearWarheads > 0
      ? `Triad (~${formatCount(nuclearWarheads)})`
      : 'Full Nuclear Triad';
  }
  if (nuclearStatus === 'Confirmed') {
    return nuclearWarheads > 0 ? `Confirmed (~${formatCount(nuclearWarheads)})` : 'Confirmed';
  }
  if (nuclearStatus === 'NATO Sharing') return 'NATO Sharing';
  return 'None';
}

export const NationComparator: React.FC<NationComparatorProps> = ({
  allCountries,
  compareIsos,
  onSetCompareIsos,
  onSelectCountry,
  visitorIso3,
  onApplyMyCountryPreset,
  isDark,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [tableFilter, setTableFilter] = useState<TableFilter>('all');

  const visitorCountry = useMemo(
    () => allCountries.find((c) => c.iso3 === visitorIso3) ?? null,
    [allCountries, visitorIso3]
  );

  const selectedCountries = useMemo(() => {
    const byIso = new Map(allCountries.map((c) => [c.iso3, c]));
    return compareIsos
      .map((iso) => byIso.get(iso))
      .filter((c): c is ComputedCountry => Boolean(c));
  }, [allCountries, compareIsos]);

  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return allCountries
      .filter(
        (c) =>
          !compareIsos.includes(c.iso3) &&
          (c.name.toLowerCase().includes(q) || c.iso3.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [allCountries, compareIsos, searchTerm]);

  const addCountry = (iso3: string) => {
    if (compareIsos.includes(iso3) || compareIsos.length >= 4) return;
    onSetCompareIsos([...compareIsos, iso3]);
    setSearchTerm('');
  };

  const removeCountry = (iso3: string) => {
    onSetCompareIsos(compareIsos.filter((id) => id !== iso3));
  };

  // 5-Axis Radar Geometry
  const radarSize = 360;
  const cx = radarSize / 2;
  const cy = radarSize / 2;
  const maxR = 122;
  const axes = [
    { key: 'gdp', label: 'Economic Scale', getVal: (c: ComputedCountry) => normLogGdp(c.gdpBillions) },
    { key: 'pc', label: 'Per Capita', getVal: (c: ComputedCountry) => normLogPerCapita(c.perCapitaUsd) },
    { key: 'mil', label: 'Military Power', getVal: (c: ComputedCountry) => c.militaryScore },
    { key: 'soft', label: 'Soft Power', getVal: (c: ComputedCountry) => c.softPowerScore },
    { key: 'dip', label: 'Diplomacy', getVal: (c: ComputedCountry) => c.softPowerPillars.diplomacy },
  ];

  const getPoint = (axisIdx: number, score: number) => {
    const angle = (Math.PI * 2 * axisIdx) / axes.length - Math.PI / 2;
    const r = (Math.max(0, Math.min(100, score)) / 100) * maxR;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
  };

  interface ComparisonRow {
    label: string;
    group: 'economy' | 'softPower' | 'military' | 'globalIndices';
    format: (c: ComputedCountry) => string;
    numeric?: (c: ComputedCountry) => number;
    icon?: React.ReactNode;
  }

  const comparisonRows: ComparisonRow[] = [
    // Economy
    { label: 'Overall Strength', group: 'economy', format: (c) => `${c.overallStrength.toFixed(1)} (#${c.ranks.overall})`, numeric: (c) => c.overallStrength },
    { label: 'Influence Type', group: 'economy', format: (c) => c.influenceType },
    { label: 'Nominal GDP', group: 'economy', format: (c) => `${formatGdp(c.gdpBillions)} (#${c.ranks.gdp})`, numeric: (c) => c.gdpBillions },
    { label: 'Annual GDP Growth', group: 'economy', format: (c) => `${c.gdpGrowth >= 0 ? '+' : ''}${c.gdpGrowth.toFixed(1)}%`, numeric: (c) => c.gdpGrowth },
    { label: 'GDP Per Capita', group: 'economy', format: (c) => `${formatPerCapita(c.perCapitaUsd)} (#${c.ranks.perCapita})`, numeric: (c) => c.perCapitaUsd },
    { label: 'Population', group: 'economy', format: (c) => formatPopulation(c.populationM), numeric: (c) => c.populationM },

    // Soft Power & Culture Pillars
    { label: 'Soft Power Score', group: 'softPower', format: (c) => `${c.softPowerScore.toFixed(1)} (#${c.ranks.softPower})`, numeric: (c) => c.softPowerScore },
    {
      label: 'Cultural & Cinema Hub',
      group: 'softPower',
      icon: <Film className="w-3.5 h-3.5 text-violet-500 shrink-0" />,
      format: (c) => (c.softPowerBreakdown.isCulturalCinemaHub ? 'Global Hub' : 'Regional'),
    },
    {
      label: 'Cinema & Entertainment',
      group: 'softPower',
      icon: <Film className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => `${c.softPowerBreakdown.cinemaEntertainment.score} / 100`,
      numeric: (c) => c.softPowerBreakdown.cinemaEntertainment.score,
    },
    {
      label: 'Music & Pop Culture',
      group: 'softPower',
      icon: <Music className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => `${c.softPowerBreakdown.musicPopCulture.score} / 100`,
      numeric: (c) => c.softPowerBreakdown.musicPopCulture.score,
    },
    {
      label: 'Global Sports Influence',
      group: 'softPower',
      icon: <Trophy className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => `${c.softPowerBreakdown.globalSports.score} / 100`,
      numeric: (c) => c.softPowerBreakdown.globalSports.score,
    },
    {
      label: 'Tourism & Global Appeal',
      group: 'softPower',
      icon: <Compass className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => `${c.softPowerBreakdown.tourismAppeal.score} / 100`,
      numeric: (c) => c.softPowerBreakdown.tourismAppeal.score,
    },
    {
      label: 'Annual Int’l Visitors',
      group: 'softPower',
      format: (c) => formatVisitors(c.softPowerBreakdown.tourismAppeal.annualVisitorsM),
      numeric: (c) => c.softPowerBreakdown.tourismAppeal.annualVisitorsM,
    },
    {
      label: 'Cuisine, Language & Edu',
      group: 'softPower',
      icon: <UtensilsCrossed className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => `${c.softPowerBreakdown.cuisineLanguageEdu.score} / 100`,
      numeric: (c) => c.softPowerBreakdown.cuisineLanguageEdu.score,
    },
    {
      label: 'Digital, Gaming & Brands',
      group: 'softPower',
      icon: <Gamepad2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => `${c.softPowerBreakdown.digitalGamingBrands.score} / 100`,
      numeric: (c) => c.softPowerBreakdown.digitalGamingBrands.score,
    },

    // Detailed Military & Force Breakdown
    { label: 'Military Power Score', group: 'military', format: (c) => `${c.militaryScore.toFixed(1)} (#${c.ranks.military})`, numeric: (c) => c.militaryScore },
    {
      label: 'Defense Budget',
      group: 'military',
      icon: <Wallet className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => formatBudget(c.militaryBreakdown.defenseBudgetB),
      numeric: (c) => c.militaryBreakdown.defenseBudgetB,
    },
    {
      label: 'Active Personnel',
      group: 'military',
      icon: <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => formatPersonnel(c.militaryBreakdown.activePersonnelK),
      numeric: (c) => c.militaryBreakdown.activePersonnelK,
    },
    {
      label: 'Total Tanks',
      group: 'military',
      icon: <Shield className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => formatCount(c.militaryBreakdown.tanks),
      numeric: (c) => c.militaryBreakdown.tanks,
    },
    {
      label: 'Total Aircraft',
      group: 'military',
      icon: <Plane className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => formatCount(c.militaryBreakdown.aircraft.total),
      numeric: (c) => c.militaryBreakdown.aircraft.total,
    },
    {
      label: 'Fighter Aircraft',
      group: 'military',
      format: (c) => formatCount(c.militaryBreakdown.aircraft.fighters),
      numeric: (c) => c.militaryBreakdown.aircraft.fighters,
    },
    {
      label: 'Helicopters',
      group: 'military',
      format: (c) => formatCount(c.militaryBreakdown.aircraft.helicopters),
      numeric: (c) => c.militaryBreakdown.aircraft.helicopters,
    },
    {
      label: 'Transport Aircraft',
      group: 'military',
      format: (c) => formatCount(c.militaryBreakdown.aircraft.transport),
      numeric: (c) => c.militaryBreakdown.aircraft.transport,
    },
    {
      label: 'Naval Fleet',
      group: 'military',
      icon: <Anchor className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => `${formatCount(c.militaryBreakdown.navalFleet)} vessels`,
      numeric: (c) => c.militaryBreakdown.navalFleet,
    },
    {
      label: 'Nuclear Weapons',
      group: 'military',
      icon: <Atom className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => formatNuclearCell(c),
    },
    {
      label: 'Security Watchlist Status',
      group: 'globalIndices',
      icon: <Shield className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c) => c.securityRisk.watchlistStatus,
    },

    // Global Indices (All 16 across 4 domains)
    ...GLOBAL_INDEX_KEYS.map((idxKey) => ({
      label: GLOBAL_INDEX_META[idxKey].label,
      group: 'globalIndices' as const,
      icon: <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />,
      format: (c: ComputedCountry) =>
        `${c.globalIndices[idxKey].rawDisplay} (#${c.globalIndexRanks[idxKey]})`,
      numeric: (c: ComputedCountry) =>
        idxKey === 'terrorismImpact'
          ? 100 - c.globalIndices[idxKey].score
          : c.globalIndices[idxKey].score,
    })),
  ];

  const visibleRows = useMemo(() => {
    if (tableFilter === 'all') return comparisonRows;
    return comparisonRows.filter((r) => r.group === tableFilter);
  }, [tableFilter]);

  const softPowerBarDimensions = [
    {
      key: 'cinema',
      label: 'Cinema & Entertainment',
      icon: <Film className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.softPowerBreakdown.cinemaEntertainment.score,
      formatValue: (c: ComputedCountry) => `${c.softPowerBreakdown.cinemaEntertainment.score} / 100`,
      getHighlight: (c: ComputedCountry) => c.softPowerBreakdown.cinemaEntertainment.highlights,
    },
    {
      key: 'music',
      label: 'Music & Pop Culture',
      icon: <Music className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.softPowerBreakdown.musicPopCulture.score,
      formatValue: (c: ComputedCountry) => `${c.softPowerBreakdown.musicPopCulture.score} / 100`,
      getHighlight: (c: ComputedCountry) => c.softPowerBreakdown.musicPopCulture.highlights,
    },
    {
      key: 'sports',
      label: 'Global Sports Influence',
      icon: <Trophy className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.softPowerBreakdown.globalSports.score,
      formatValue: (c: ComputedCountry) => `${c.softPowerBreakdown.globalSports.score} / 100`,
      getHighlight: (c: ComputedCountry) => c.softPowerBreakdown.globalSports.highlights,
    },
    {
      key: 'tourism',
      label: 'Tourism & Global Appeal',
      icon: <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.softPowerBreakdown.tourismAppeal.score,
      formatValue: (c: ComputedCountry) =>
        `${c.softPowerBreakdown.tourismAppeal.score} · ${formatVisitors(
          c.softPowerBreakdown.tourismAppeal.annualVisitorsM
        ).replace(' / yr', '')}`,
      getHighlight: (c: ComputedCountry) => c.softPowerBreakdown.tourismAppeal.highlights,
    },
    {
      key: 'cuisine',
      label: 'Cuisine, Language & Education',
      icon: <UtensilsCrossed className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.softPowerBreakdown.cuisineLanguageEdu.score,
      formatValue: (c: ComputedCountry) => `${c.softPowerBreakdown.cuisineLanguageEdu.score} / 100`,
      getHighlight: (c: ComputedCountry) => c.softPowerBreakdown.cuisineLanguageEdu.highlights,
    },
    {
      key: 'digital',
      label: 'Digital, Gaming & Global Brands',
      icon: <Gamepad2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.softPowerBreakdown.digitalGamingBrands.score,
      formatValue: (c: ComputedCountry) => `${c.softPowerBreakdown.digitalGamingBrands.score} / 100`,
      getHighlight: (c: ComputedCountry) => c.softPowerBreakdown.digitalGamingBrands.highlights,
    },
  ];

  const militaryBarDimensions = [
    {
      key: 'budget',
      label: 'Defense Budget',
      icon: <Wallet className="w-4 h-4 text-slate-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.militaryBreakdown.defenseBudgetB,
      formatValue: (c: ComputedCountry) => formatBudget(c.militaryBreakdown.defenseBudgetB),
    },
    {
      key: 'personnel',
      label: 'Active Personnel',
      icon: <Users className="w-4 h-4 text-slate-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.militaryBreakdown.activePersonnelK,
      formatValue: (c: ComputedCountry) => formatPersonnel(c.militaryBreakdown.activePersonnelK),
    },
    {
      key: 'tanks',
      label: 'Total Tanks',
      icon: <Shield className="w-4 h-4 text-slate-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.militaryBreakdown.tanks,
      formatValue: (c: ComputedCountry) => formatCount(c.militaryBreakdown.tanks),
    },
    {
      key: 'aircraft',
      label: 'Total Aircraft',
      icon: <Plane className="w-4 h-4 text-slate-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.militaryBreakdown.aircraft.total,
      formatValue: (c: ComputedCountry) =>
        `${formatCount(c.militaryBreakdown.aircraft.total)} (${formatCount(c.militaryBreakdown.aircraft.fighters)}F · ${formatCount(c.militaryBreakdown.aircraft.helicopters)}H · ${formatCount(c.militaryBreakdown.aircraft.transport)}T)`,
    },
    {
      key: 'naval',
      label: 'Naval Fleet',
      icon: <Anchor className="w-4 h-4 text-slate-400 shrink-0" />,
      getValue: (c: ComputedCountry) => c.militaryBreakdown.navalFleet,
      formatValue: (c: ComputedCountry) => `${formatCount(c.militaryBreakdown.navalFleet)} vessels`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Selection Bar */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Head-to-Head Nation Comparator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Compare up to 4 countries across economic scale, per capita wealth, detailed military assets, and soft power.
            </p>
          </div>

          {/* Preset Matchups */}
          <div className="flex flex-wrap items-center gap-1.5">
            {visitorCountry && (
              <button
                type="button"
                onClick={onApplyMyCountryPreset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:border-blue-500 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <MapPin className="w-3 h-3 shrink-0" />
                <span aria-hidden="true">{iso2ToFlag(visitorCountry.iso2)}</span>
                <span>Your Country vs. Top 2</span>
              </button>
            )}
            {PRESET_MATCHUPS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => onSetCompareIsos(preset.isos)}
                className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Active Selected Countries + Search Add */}
        <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
          {selectedCountries.map((c, idx) => {
            const isVisitor = c.iso3 === visitorIso3;
            return (
              <div
                key={c.iso3}
                className={`inline-flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-lg text-xs border ${
                  isVisitor
                    ? 'bg-blue-50/70 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800'
                    : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                />
                <span aria-hidden="true">{iso2ToFlag(c.iso2)}</span>
                <button
                  type="button"
                  onClick={() => onSelectCountry(c)}
                  className="font-medium text-slate-900 dark:text-slate-100 hover:underline cursor-pointer"
                >
                  {c.name}
                </button>
                {isVisitor && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-semibold rounded border bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/60 dark:text-blue-200 dark:border-blue-700 whitespace-nowrap">
                    <MapPin className="w-2.5 h-2.5 shrink-0" />
                    Your Country
                  </span>
                )}
                {c.softPowerBreakdown.isCulturalCinemaHub && (
                  <span
                    title={c.softPowerBreakdown.hubLabel ?? 'Cultural & Cinema Hub'}
                    className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-medium rounded border bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800 whitespace-nowrap"
                  >
                    <Film className="w-2.5 h-2.5 shrink-0" />
                    Cultural &amp; Cinema Hub
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => removeCountry(c.iso3)}
                  aria-label={`Remove ${c.name} from comparison`}
                  className="p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}

          {compareIsos.length < 4 && (
            <div className="relative w-56">
              <Plus className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Add country to compare..."
                aria-label="Add country to comparison"
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg overflow-hidden">
                  {searchResults.map((c) => (
                    <button
                      key={c.iso3}
                      type="button"
                      onClick={() => addCountry(c.iso3)}
                      className="w-full px-3 py-2 text-left text-xs hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 text-slate-900 dark:text-slate-100 truncate">
                        <span aria-hidden="true">{iso2ToFlag(c.iso2)}</span>
                        <span className="truncate">{c.name}</span>
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">{c.iso3}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {selectedCountries.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            Select nations to start comparing
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Use the search input above or pick one of the preset geopolitical matchups.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Radar Chart */}
            <section className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Five-Dimension Power Profile
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Normalized 0–100 index across economic scale, prosperity, defense, and soft power.
              </p>

              <div className="mt-4 flex justify-center">
                <svg
                  viewBox={`0 0 ${radarSize} ${radarSize}`}
                  className="w-full max-w-[340px] h-auto"
                  role="img"
                  aria-label="Radar chart comparing selected nations across five dimensions"
                >
                  {/* Concentric pentagons */}
                  {[25, 50, 75, 100].map((level) => {
                    const pts = axes
                      .map((_, i) => {
                        const p = getPoint(i, level);
                        return `${p.x},${p.y}`;
                      })
                      .join(' ');
                    return (
                      <polygon
                        key={`ring-${level}`}
                        points={pts}
                        fill="none"
                        stroke={isDark ? '#1E293B' : '#E2E8F0'}
                        strokeWidth={1}
                      />
                    );
                  })}

                  {/* Axis spokes & labels */}
                  {axes.map((axis, i) => {
                    const outer = getPoint(i, 100);
                    const labelPt = getPoint(i, 120);
                    return (
                      <g key={axis.key}>
                        <line
                          x1={cx}
                          y1={cy}
                          x2={outer.x}
                          y2={outer.y}
                          stroke={isDark ? '#334155' : '#CBD5E1'}
                          strokeWidth={1}
                        />
                        <text
                          x={labelPt.x}
                          y={labelPt.y}
                          textAnchor="middle"
                          dominantBaseline="middle"
                          className="fill-slate-600 dark:fill-slate-300 text-[11px] font-medium"
                        >
                          {axis.label}
                        </text>
                      </g>
                    );
                  })}

                  {/* Country Polygons */}
                  {selectedCountries.map((c, idx) => {
                    const color = SERIES_COLORS[idx % SERIES_COLORS.length];
                    const pts = axes
                      .map((axis, i) => {
                        const p = getPoint(i, axis.getVal(c));
                        return `${p.x},${p.y}`;
                      })
                      .join(' ');
                    return (
                      <g key={c.iso3}>
                        <polygon
                          points={pts}
                          fill={color}
                          fillOpacity={0.14}
                          stroke={color}
                          strokeWidth={2}
                        />
                        {axes.map((axis, i) => {
                          const p = getPoint(i, axis.getVal(c));
                          return <circle key={`${c.iso3}-${axis.key}`} cx={p.x} cy={p.y} r={3} fill={color} />;
                        })}
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs">
                {selectedCountries.map((c, idx) => (
                  <div key={c.iso3} className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                    />
                    <span className="font-medium text-slate-800 dark:text-slate-200">{c.name}</span>
                    {c.iso3 === visitorIso3 && (
                      <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-400">
                        · Your Country
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Side-by-Side Metric Ledger */}
            <section className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Side-by-Side Indicator Ledger
                </h3>
                <div
                  role="tablist"
                  aria-label="Filter comparison indicators"
                  className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg overflow-x-auto max-w-full"
                >
                  {(
                    [
                      { id: 'all', label: 'All Metrics' },
                      { id: 'globalIndices', label: `Global Indices (${GLOBAL_INDEX_KEYS.length})` },
                      { id: 'softPower', label: 'Soft Power' },
                      { id: 'military', label: 'Military' },
                      { id: 'economy', label: 'Economy' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      role="tab"
                      aria-selected={tableFilter === tab.id}
                      type="button"
                      onClick={() => setTableFilter(tab.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        tableFilter === tab.id
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                      <th className="py-3 pl-5 pr-3">Indicator</th>
                      {selectedCountries.map((c, idx) => (
                        <th key={c.iso3} className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex flex-col items-end">
                            <span className="inline-flex items-center gap-1.5 text-slate-900 dark:text-slate-100 font-semibold">
                              <span
                                className="w-2 h-2 rounded-xs shrink-0"
                                style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                              />
                              {c.iso3}
                            </span>
                            {c.iso3 === visitorIso3 && (
                              <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-400">
                                Your Country
                              </span>
                            )}
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {visibleRows.map((row) => {
                      const maxVal =
                        row.numeric && selectedCountries.length > 1
                          ? Math.max(...selectedCountries.map((c) => row.numeric!(c)))
                          : null;

                      const isSubRow =
                        row.label === 'Fighter Aircraft' ||
                        row.label === 'Helicopters' ||
                        row.label === 'Transport Aircraft';

                      return (
                        <tr key={row.label} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                          <td
                            className={`py-2.5 pr-3 whitespace-nowrap ${
                              isSubRow
                                ? 'pl-9 text-slate-500 dark:text-slate-400'
                                : 'pl-5 text-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <span className="inline-flex items-center gap-2">
                              {row.icon}
                              <span>{row.label}</span>
                            </span>
                          </td>
                          {selectedCountries.map((c) => {
                            const isLeader =
                              maxVal !== null &&
                              maxVal > 0 &&
                              row.numeric !== undefined &&
                              row.numeric(c) === maxVal;
                            const isNuclearConfirmed =
                              row.label === 'Nuclear Weapons' &&
                              c.militaryBreakdown.nuclearStatus === 'Confirmed';
                            const isCulturalHubRow =
                              row.label === 'Cultural & Cinema Hub' &&
                              c.softPowerBreakdown.isCulturalCinemaHub;

                            return (
                              <td
                                key={`${row.label}-${c.iso3}`}
                                className={`py-2.5 px-3 text-right whitespace-nowrap ${
                                  row.numeric || row.label === 'Nuclear Weapons'
                                    ? 'font-mono tabular-nums'
                                    : ''
                                } ${
                                  isNuclearConfirmed
                                    ? 'font-semibold text-rose-700 dark:text-rose-400'
                                    : isCulturalHubRow
                                      ? 'font-semibold text-violet-700 dark:text-violet-400'
                                      : isLeader
                                        ? 'font-semibold text-blue-700 dark:text-blue-400'
                                        : 'text-slate-800 dark:text-slate-200'
                                }`}
                              >
                                {row.format(c)}
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Direct Soft Power & Cultural Influence Visual Comparison */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Side-by-Side Soft Power &amp; Cultural Influence Comparison
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Head-to-head breakdown across Cinema, Music, Global Sports, Tourism, Cuisine &amp; Education, and Digital &amp; Global Brands (0–100 scale).
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                {selectedCountries.map((c, idx) => (
                  <span
                    key={`soft-legend-${c.iso3}`}
                    className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300"
                  >
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                    />
                    <span className="font-medium">{c.name}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-200 dark:bg-slate-800">
              {softPowerBarDimensions.map((dim) => (
                <div key={dim.key} className="bg-white dark:bg-slate-900 p-5">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {dim.icon}
                    <span>{dim.label}</span>
                  </div>

                  <div className="mt-4 space-y-3.5">
                    {selectedCountries.map((c, idx) => {
                      const val = dim.getValue(c);
                      const color = SERIES_COLORS[idx % SERIES_COLORS.length];

                      return (
                        <div key={`${dim.key}-${c.iso3}`}>
                          <div className="flex items-center justify-between gap-2 text-xs mb-1">
                            <span className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200 truncate">
                              <span aria-hidden="true">{iso2ToFlag(c.iso2)}</span>
                              <span>{c.iso3}</span>
                            </span>
                            <span className="font-mono text-[11px] font-semibold tabular-nums text-slate-900 dark:text-slate-100 shrink-0">
                              {dim.formatValue(c)}
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{ width: `${Math.max(4, val)}%`, backgroundColor: color }}
                            />
                          </div>
                          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2">
                            {dim.getHighlight(c)}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Direct Military Assets Visual Comparison */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Side-by-Side Military Force Comparison
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Proportional comparison of defense budgets, active personnel, armor, air fleets (Fighters · Helicopters · Transport), naval vessels, and nuclear status.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                {selectedCountries.map((c, idx) => (
                  <span key={c.iso3} className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                    />
                    <span className="font-medium">{c.name}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-slate-200 dark:bg-slate-800">
              {militaryBarDimensions.map((dim) => {
                const maxDim = Math.max(...selectedCountries.map((c) => dim.getValue(c)), 1);
                return (
                  <div key={dim.key} className="bg-white dark:bg-slate-900 p-5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {dim.icon}
                      <span>{dim.label}</span>
                    </div>

                    <div className="mt-4 space-y-3">
                      {selectedCountries.map((c, idx) => {
                        const val = dim.getValue(c);
                        const pct = maxDim > 0 ? Math.max(val > 0 ? 3 : 0, (val / maxDim) * 100) : 0;
                        const color = SERIES_COLORS[idx % SERIES_COLORS.length];

                        return (
                          <div key={`${dim.key}-${c.iso3}`}>
                            <div className="flex items-center justify-between gap-2 text-xs mb-1">
                              <span className="text-slate-700 dark:text-slate-300 truncate">
                                {c.iso3}
                              </span>
                              <span className="font-mono text-[11px] tabular-nums text-slate-900 dark:text-slate-100 shrink-0">
                                {dim.formatValue(c)}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{ width: `${pct}%`, backgroundColor: color }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Nuclear Weapons Deterrence Tile */}
              <div className="bg-white dark:bg-slate-900 p-5">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <Atom className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Nuclear Weapons Status</span>
                </div>

                <div className="mt-4 space-y-3">
                  {selectedCountries.map((c, idx) => {
                    const status = c.militaryBreakdown.nuclearStatus;
                    const color = SERIES_COLORS[idx % SERIES_COLORS.length];
                    return (
                      <div
                        key={`nuc-${c.iso3}`}
                        className="flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0"
                      >
                        <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
                          <span
                            className="w-2 h-2 rounded-xs shrink-0"
                            style={{ backgroundColor: color }}
                          />
                          <span>{c.name}</span>
                        </span>
                        <span
                          className={`font-mono text-[11px] tabular-nums shrink-0 ${
                            status === 'Confirmed'
                              ? 'font-semibold text-rose-700 dark:text-rose-400'
                              : status === 'NATO Sharing'
                                ? 'text-amber-700 dark:text-amber-400'
                                : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {formatNuclearCell(c)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Direct Global Indices Scorecard Side-by-Side Comparison */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Side-by-Side Global Indices Comparison (14 Benchmarks)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Normalized 0–100 comparison with native raw scores and global ranks across Human &amp; Social, Governance, Innovation &amp; Cyber, and Climate &amp; Sustainability.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs">
                {selectedCountries.map((c, idx) => (
                  <span
                    key={`idx-legend-${c.iso3}`}
                    className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300"
                  >
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length] }}
                    />
                    <span className="font-medium">{c.name}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-slate-200 dark:bg-slate-800">
              {GLOBAL_INDEX_CATEGORIES.map((category) => (
                <div key={category.id} className="bg-white dark:bg-slate-900 p-5 space-y-4">
                  <div>
                    <div className={`text-xs font-semibold ${category.accentTextClass}`}>
                      {category.label}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {category.description}
                    </p>
                  </div>

                  <div className="space-y-4">
                    {category.indices.map((idxKey) => {
                      const meta = GLOBAL_INDEX_META[idxKey];
                      const isRiskMetric = idxKey === 'terrorismImpact';
                      const bestScore = isRiskMetric
                        ? Math.min(...selectedCountries.map((c) => c.globalIndices[idxKey].score))
                        : Math.max(...selectedCountries.map((c) => c.globalIndices[idxKey].score));
                      return (
                        <div key={idxKey} className="space-y-2">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-medium text-slate-900 dark:text-slate-100">
                              {meta.label}
                            </span>
                            <span className="text-[10px] text-slate-400 shrink-0">
                              {meta.source}
                            </span>
                          </div>

                          <div className="space-y-1.5">
                            {selectedCountries.map((c, idx) => {
                              const val = c.globalIndices[idxKey];
                              const rank = c.globalIndexRanks[idxKey];
                              const color = SERIES_COLORS[idx % SERIES_COLORS.length];
                              const isLead =
                                selectedCountries.length > 1 && val.score === bestScore;
                              return (
                                <div key={`${idxKey}-${c.iso3}`}>
                                  <div className="flex items-center justify-between gap-2 text-[11px] mb-0.5">
                                    <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                                      <span aria-hidden="true">{iso2ToFlag(c.iso2)}</span>
                                      <span className={isLead ? 'font-semibold text-slate-900 dark:text-slate-100' : ''}>
                                        {c.iso3}
                                      </span>
                                      {isRiskMetric && (
                                        <span className="text-[10px] text-slate-400 hidden sm:inline">
                                          · {c.securityRisk.watchlistStatus}
                                        </span>
                                      )}
                                    </span>
                                    <span
                                      className={`font-mono tabular-nums ${
                                        isLead
                                          ? 'font-semibold text-blue-700 dark:text-blue-400'
                                          : 'text-slate-600 dark:text-slate-300'
                                      }`}
                                    >
                                      {val.rawDisplay} · {val.score.toFixed(0)}/100 (#{rank})
                                    </span>
                                  </div>
                                  <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                      className="h-full rounded-full"
                                      style={{
                                        width: `${Math.max(4, Math.min(100, val.score))}%`,
                                        backgroundColor: color,
                                      }}
                                    />
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
