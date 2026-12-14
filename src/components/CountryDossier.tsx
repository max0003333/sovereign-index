import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  ArrowUpRight,
  BarChart3,
  Check,
  Compass,
  Cpu,
  HeartPulse,
  Leaf,
  Orbit,
  Plus,
  Scale,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  AllianceId,
  ComputedCountry,
  GlobalIndexCategory,
  GlobalIndexKey,
  ResourceKey,
} from '../types';
import { getCountryAlliances } from '../data/alliances';
import { getResourceNumericValue } from '../data/resourcesAndTrends';
import {
  GLOBAL_INDEX_CATEGORIES,
  GLOBAL_INDEX_KEYS,
  GLOBAL_INDEX_META,
} from '../data/globalIndicesData';
import { getWatchlistStatusBadgeClasses } from '../data/securityWatchlistData';
import {
  computeGlobalImpactFootprint,
  IMPACT_PILLAR_MAP,
  IMPACT_PILLARS,
  ImpactPillar,
} from '../data/globalImpactData';
import {
  formatBudget,
  formatGdp,
  formatPerCapita,
  formatPopulation,
  formatSignedTrade,
  getConflictBadgeClasses,
  iso2ToFlag,
} from '../utils/metrics';
import { formatVisitors } from '../data/softPowerData';
import {
  buildWhyCountryMatters,
  DeepDiveAccordion,
  DossierTrendsTab,
  getCostOfLivingLabel,
  getPercentileStanding,
} from './dossier/DossierHelpers';
import {
  CultureSoftPowerDeepDive,
  DemographicsDeepDive,
  EconomyBasicsDeepDive,
  LeadershipDeepDive,
  LivingStandardsDeepDive,
  MilitaryDeepDive,
  TechAndResourcesDeepDive,
  TradeDeepDive,
  TransportDeepDive,
} from './dossier/DossierDeepDives';

interface CountryDossierProps {
  country: ComputedCountry | null;
  allCountries: ComputedCountry[];
  onClose: () => void;
  onSelectCountry: (country: ComputedCountry) => void;
  onSelectAlliance: (allianceId: AllianceId) => void;
  isCompared: boolean;
  canAddCompare: boolean;
  onToggleCompare: (iso3: string) => void;
  onOpenCompareView: () => void;
  onInspectGlobalImpact?: (country: ComputedCountry, pillar?: ImpactPillar | 'all') => void;
}

type ProfileTab = 'overview' | 'indices' | 'impact' | 'trends';

const PROFILE_TABS: {
  id: ProfileTab;
  label: string;
  shortLabel: string;
  Icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', Icon: Compass },
  { id: 'indices', label: 'Global Indices', shortLabel: 'Indices', Icon: BarChart3 },
  { id: 'impact', label: 'Global Impact', shortLabel: 'Impact', Icon: Orbit },
  { id: 'trends', label: '2000–2050 Trends', shortLabel: 'Trends', Icon: TrendingUp },
];

export const CountryDossier: React.FC<CountryDossierProps> = ({
  country,
  allCountries,
  onClose,
  onSelectCountry,
  onSelectAlliance,
  isCompared,
  canAddCompare,
  onToggleCompare,
  onOpenCompareView,
  onInspectGlobalImpact,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [indexCategoryFilter, setIndexCategoryFilter] = useState<'all' | GlobalIndexCategory>('all');
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Close on Escape key
  useEffect(() => {
    if (!country) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [country, onClose]);

  // Reset scroll to top and collapse accordions when switching to another country
  useEffect(() => {
    if (!country) return;
    setOpenAccordions({});
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [country?.iso3]);

  const toggleAccordion = (id: string) => {
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const countryByIso = useMemo(
    () => new Map(allCountries.map((c) => [c.iso3, c])),
    [allCountries]
  );

  const regionalPeers = useMemo(() => {
    if (!country) return [];
    return allCountries
      .filter((c) => c.region === country.region && c.iso3 !== country.iso3)
      .sort(
        (a, b) =>
          Math.abs(a.overallStrength - country.overallStrength) -
          Math.abs(b.overallStrength - country.overallStrength)
      )
      .slice(0, 4);
  }, [country, allCountries]);

  const partnerCountries = useMemo(() => {
    if (!country) return [];
    return country.trade.topPartners
      .map((iso) => countryByIso.get(iso))
      .filter((c): c is ComputedCountry => Boolean(c));
  }, [country, countryByIso]);

  const resourceRanks = useMemo(() => {
    const keys: ResourceKey[] = ['oil', 'gas', 'gold', 'uranium', 'lithiumRareEarths'];
    const result: Record<ResourceKey, number | null> = {
      oil: null,
      gas: null,
      gold: null,
      uranium: null,
      lithiumRareEarths: null,
    };
    if (!country) return result;
    keys.forEach((key) => {
      const val = getResourceNumericValue(country.resources, key);
      if (val <= 0) {
        result[key] = null;
        return;
      }
      const higherCount = allCountries.filter(
        (c) => getResourceNumericValue(c.resources, key) > val
      ).length;
      result[key] = higherCount + 1;
    });
    return result;
  }, [country, allCountries]);

  const impactFootprint = useMemo(
    () => (country ? computeGlobalImpactFootprint(country, allCountries) : null),
    [country, allCountries]
  );

  if (!country || !impactFootprint) return null;

  const totalNations = allCountries.length;
  const alliances = getCountryAlliances(country.iso3);
  const whyItMatters = buildWhyCountryMatters(country, impactFootprint, totalNations);

  const avgGlobalIndexScore =
    GLOBAL_INDEX_KEYS.reduce((sum, key) => {
      const rawScore = country.globalIndices[key].score;
      return sum + (key === 'terrorismImpact' ? 100 - rawScore : rawScore);
    }, 0) / GLOBAL_INDEX_KEYS.length;

  const top3Indices = GLOBAL_INDEX_KEYS.filter((k) => k !== 'terrorismImpact')
    .sort((a, b) => country.globalIndexRanks[a] - country.globalIndexRanks[b])
    .slice(0, 3);

  const visibleIndexCategories =
    indexCategoryFilter === 'all'
      ? GLOBAL_INDEX_CATEGORIES
      : GLOBAL_INDEX_CATEGORIES.filter((cat) => cat.id === indexCategoryFilter);

  const handleCompareButtonClick = () => {
    if (isCompared) {
      onClose();
      onOpenCompareView();
      return;
    }
    if (canAddCompare) {
      onToggleCompare(country.iso3);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center sm:p-4 md:p-6 bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${country.name} country profile`}
    >
      <div
        className="w-full max-w-2xl h-full sm:h-auto sm:max-h-[90vh] bg-white dark:bg-slate-900 sm:rounded-2xl border-0 sm:border sm:border-slate-200 dark:sm:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Action Bar Only: Back to Map + Compare This Country + Close */}
        <div className="shrink-0 px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/95 dark:bg-slate-950/90 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-500 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>Back to Map</span>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCompareButtonClick}
              disabled={!isCompared && !canAddCompare}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                isCompared
                  ? 'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-slate-200 text-white dark:text-slate-900'
              }`}
            >
              {isCompared ? (
                <>
                  <ArrowLeftRight className="w-3.5 h-3.5 shrink-0" />
                  <span>Open Compare</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 shrink-0" />
                  <span>Compare This Country</span>
                </>
              )}
            </button>

            {isCompared && (
              <button
                type="button"
                onClick={() => onToggleCompare(country.iso3)}
                title="Remove from comparison"
                aria-label={`Remove ${country.name} from comparison`}
                className="inline-flex items-center gap-1 px-2 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 hover:border-emerald-400 rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <Check className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Added</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close country profile"
              className="p-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content Area (Hero Header + Sticky 4-Tab Switcher + Active Tab Body) */}
        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
          {/* Clean Hero Header */}
          <div className="px-5 sm:px-6 pt-5 pb-4 bg-white dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <span
                  className="text-4xl leading-none select-none shrink-0 mt-0.5"
                  aria-hidden="true"
                >
                  {iso2ToFlag(country.iso2)}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
                      {country.name}
                    </h2>
                    <span
                      className={`px-2 py-0.5 text-[11px] font-medium rounded border whitespace-nowrap ${getConflictBadgeClasses(
                        country.leadership.conflictStatus
                      )}`}
                    >
                      {country.leadership.conflictStatus}
                    </span>
                  </div>

                  {/* Unboxed Plain-English Metadata Line */}
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                    <span>{country.region}</span>
                    <span aria-hidden="true">·</span>
                    <span>Capital: {country.capital}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatPopulation(country.populationM)} people
                    </span>
                  </div>

                  {/* Clickable Alliance Memberships */}
                  {alliances.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-0.5">
                        Alliances:
                      </span>
                      {alliances.map((bloc) => (
                        <button
                          key={bloc.id}
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectAlliance(bloc.id);
                          }}
                          className="px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 hover:text-blue-800 dark:hover:bg-blue-950/60 dark:hover:text-blue-200 rounded transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {bloc.shortName}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Overall Global Rank Anchor */}
              <div className="text-right shrink-0 hidden sm:block">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  Overall Power
                </div>
                <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100 leading-tight mt-0.5">
                  #{country.ranks.overall}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {country.overallStrength.toFixed(1)} / 100
                </div>
              </div>
            </div>
          </div>

          {/* Sticky 4-Tab Bar */}
          <div className="sticky top-0 z-10 px-4 sm:px-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-y border-slate-200 dark:border-slate-800">
            <div
              role="tablist"
              aria-label="Country profile sections"
              className="grid grid-cols-4 gap-1 py-1.5"
            >
              {PROFILE_TABS.map(({ id, label, shortLabel, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-2 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-200'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">{label}</span>
                    <span className="sm:hidden">{shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active Tab Body */}
          <div className="p-5 sm:p-6 space-y-6">
            {/* ============================================================== */}
            {/* TAB 1: OVERVIEW                                                */}
            {/* ============================================================== */}
            {activeTab === 'overview' && (
              <>
                {/* Plain-English "Why This Country Matters" 2-Line Summary */}
                <section className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
                    <span>Why {country.name} Matters</span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 font-normal">
                      {impactFootprint.primarySphere}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {whyItMatters}
                  </p>
                </section>

                {/* 4 Big Easy-to-Read Stat Cards: Economy, Military, Population, Average Income */}
                <section aria-label="Core national metrics" className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Economy */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium">Total Economy (GDP)</span>
                      <span className="font-mono tabular-nums">Rank #{country.ranks.gdp}</span>
                    </div>
                    <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {formatGdp(country.gdpBillions)}
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      Growing{' '}
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          country.gdpGrowth >= 0
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {country.gdpGrowth >= 0 ? '+' : ''}
                        {country.gdpGrowth.toFixed(1)}%
                      </span>{' '}
                      per year
                    </div>
                  </div>

                  {/* Military */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium">Military Power</span>
                      <span className="font-mono tabular-nums">Rank #{country.ranks.military}</span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-1.5">
                      <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {country.militaryScore.toFixed(1)}
                      </span>
                      <span className="text-xs font-mono text-slate-400">/ 100</span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      {formatBudget(country.defenseBudgetB)}/yr
                      {country.militaryBreakdown.nuclearTriad.isConfirmedTriad
                        ? ' · Nuclear Triad'
                        : country.nuclearCapable
                          ? ' · Nuclear Capable'
                          : ''}
                    </div>
                  </div>

                  {/* Population */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium">Population</span>
                      <span className="font-mono tabular-nums">
                        Median age {country.demographics.medianAge.toFixed(0)}
                      </span>
                    </div>
                    <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {formatPopulation(country.populationM)}
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {country.demographics.urbanPct.toFixed(0)}% live in cities ·{' '}
                      <span className="font-mono tabular-nums">
                        {country.demographics.populationGrowthPct >= 0 ? '+' : ''}
                        {country.demographics.populationGrowthPct.toFixed(1)}%/yr
                      </span>
                    </div>
                  </div>

                  {/* Average Income */}
                  <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium">Average Income (Per Person)</span>
                      <span className="font-mono tabular-nums">Rank #{country.ranks.perCapita}</span>
                    </div>
                    <div className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {formatPerCapita(country.perCapitaUsd)}
                    </div>
                    <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {getCostOfLivingLabel(country.livingStandards.costOfLivingIndex)} · Life exp.{' '}
                      <span className="font-mono tabular-nums">
                        {country.livingStandards.lifeExpectancy.toFixed(0)} yrs
                      </span>
                    </div>
                  </div>
                </section>

                {/* Similar Regional Neighbors */}
                {regionalPeers.length > 0 && (
                  <section className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        Similar Countries in {country.region}
                      </h3>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        Click to switch profile
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {regionalPeers.map((peer) => (
                        <button
                          key={peer.iso3}
                          type="button"
                          onClick={() => onSelectCountry(peer)}
                          className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 dark:hover:border-blue-500 transition-colors text-left cursor-pointer group"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-base leading-none shrink-0" aria-hidden="true">
                              {iso2ToFlag(peer.iso2)}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-300 truncate">
                                {peer.name}
                              </div>
                              <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                #{peer.ranks.overall} · {formatGdp(peer.gdpBillions)}
                              </div>
                            </div>
                          </div>
                          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </section>
                )}

                {/* Collapsible Deep-Dive Sections (Collapsed by Default — Zero Data Lost) */}
                <section className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Deep-Dive Details
                    </h3>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Expand any section for full data
                    </span>
                  </div>

                  <DeepDiveAccordion
                    id="overview-economy"
                    title="Economy & Key Drivers"
                    preview={`${formatGdp(country.gdpBillions)} GDP · ${country.influenceDrivers.slice(0, 2).join(', ')}`}
                    isOpen={Boolean(openAccordions['overview-economy'])}
                    onToggle={toggleAccordion}
                  >
                    <EconomyBasicsDeepDive country={country} totalNations={totalNations} />
                  </DeepDiveAccordion>

                  <DeepDiveAccordion
                    id="overview-leadership"
                    title="Leadership & Security Climate"
                    preview={`${country.leadership.leaderName} · ${country.leadership.politicalSystem} · ${country.leadership.conflictStatus}`}
                    isOpen={Boolean(openAccordions['overview-leadership'])}
                    onToggle={toggleAccordion}
                  >
                    <LeadershipDeepDive country={country} />
                  </DeepDiveAccordion>

                  <DeepDiveAccordion
                    id="overview-demographics"
                    title="People, Demographics & Society"
                    preview={`Median age ${country.demographics.medianAge.toFixed(1)} · ${country.demographics.urbanPct.toFixed(0)}% urban · ${country.demographics.lgbtqLegalStatus}`}
                    isOpen={Boolean(openAccordions['overview-demographics'])}
                    onToggle={toggleAccordion}
                  >
                    <DemographicsDeepDive country={country} totalNations={totalNations} />
                  </DeepDiveAccordion>

                  <DeepDiveAccordion
                    id="overview-living"
                    title="Quality of Life & Living Standards"
                    preview={`Life exp. ${country.livingStandards.lifeExpectancy.toFixed(1)} yrs · Safety #${country.livingStandards.peaceSafetyRank} · ${getCostOfLivingLabel(country.livingStandards.costOfLivingIndex)}`}
                    isOpen={Boolean(openAccordions['overview-living'])}
                    onToggle={toggleAccordion}
                  >
                    <LivingStandardsDeepDive country={country} totalNations={totalNations} />
                  </DeepDiveAccordion>
                </section>
              </>
            )}

            {/* ============================================================== */}
            {/* TAB 2: GLOBAL INDICES                                          */}
            {/* ============================================================== */}
            {activeTab === 'indices' && (
              <>
                {/* At-a-Glance Global Standing Summary */}
                <section className="p-4 sm:p-5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Global Benchmarks Across 14 Major Indices
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Every score is scaled 0–100 (higher is stronger) with plain-English world standing out of {totalNations} nations.
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Overall Average
                      </div>
                      <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {avgGlobalIndexScore.toFixed(1)}
                        <span className="text-xs font-normal text-slate-400"> / 100</span>
                      </div>
                    </div>
                  </div>

                  {/* Top 3 Highest Global Standings */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-3 border-t border-slate-200/80 dark:border-slate-800">
                    {top3Indices.map((idxKey: GlobalIndexKey) => {
                      const meta = GLOBAL_INDEX_META[idxKey];
                      const val = country.globalIndices[idxKey];
                      const rank = country.globalIndexRanks[idxKey];
                      const standing = getPercentileStanding(rank, totalNations);
                      return (
                        <div
                          key={idxKey}
                          className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800"
                        >
                          <div className="text-xs font-medium text-slate-700 dark:text-slate-300 truncate">
                            {meta.shortLabel}
                          </div>
                          <div className="mt-1 flex items-baseline justify-between gap-2">
                            <span className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                              {val.rawDisplay}
                            </span>
                            <span className="text-xs font-mono font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                              #{rank}
                            </span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
                            {standing.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>

                {/* Category Filter Buttons */}
                <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter global indices by domain">
                  <button
                    type="button"
                    onClick={() => setIndexCategoryFilter('all')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      indexCategoryFilter === 'all'
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                    }`}
                  >
                    All {GLOBAL_INDEX_KEYS.length} Indices
                  </button>
                  {GLOBAL_INDEX_CATEGORIES.map((cat) => {
                    const active = indexCategoryFilter === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setIndexCategoryFilter(cat.id)}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                {/* Categorized Visual Progress Bars */}
                <div className="space-y-4">
                  {visibleIndexCategories.map((category) => {
                    const CategoryIcon =
                      category.id === 'humanSocial'
                        ? HeartPulse
                        : category.id === 'governanceFreedom'
                          ? Scale
                          : category.id === 'innovationCyber'
                            ? Cpu
                            : Leaf;

                    return (
                      <section
                        key={category.id}
                        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
                      >
                        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <CategoryIcon className={`w-4 h-4 shrink-0 ${category.accentTextClass}`} />
                            <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {category.label}
                            </h4>
                          </div>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                            {category.indices.length} benchmarks
                          </span>
                        </div>

                        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
                          {category.indices.map((idxKey) => {
                            const meta = GLOBAL_INDEX_META[idxKey];
                            const val = country.globalIndices[idxKey];
                            const rank = country.globalIndexRanks[idxKey];
                            const isRiskMetric = idxKey === 'terrorismImpact';
                            const standing = getPercentileStanding(rank, totalNations);
                            const sec = country.securityRisk;

                            return (
                              <div key={idxKey} className="px-4 py-3.5 space-y-2">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                        {meta.label}
                                      </span>
                                      {isRiskMetric && (
                                        <span
                                          className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-md border ${getWatchlistStatusBadgeClasses(
                                            sec.watchlistStatus
                                          )}`}
                                        >
                                          {sec.watchlistStatus}
                                        </span>
                                      )}
                                    </div>
                                    <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                                      {isRiskMetric ? (
                                        <span
                                          className={
                                            sec.terrorismImpactScore >= 60
                                              ? 'font-semibold text-rose-700 dark:text-rose-400'
                                              : sec.terrorismImpactScore >= 35
                                                ? 'font-medium text-amber-700 dark:text-amber-400'
                                                : 'font-semibold text-emerald-700 dark:text-emerald-400'
                                          }
                                        >
                                          {sec.terrorismImpactScore >= 65
                                            ? 'High Severity Impact'
                                            : sec.terrorismImpactScore >= 42
                                              ? 'Elevated Exposure'
                                              : sec.terrorismImpactScore >= 22
                                                ? 'Moderate Exposure'
                                                : 'Low Impact / Secure'}
                                        </span>
                                      ) : (
                                        <span
                                          className={
                                            standing.isStrong
                                              ? 'font-semibold text-emerald-700 dark:text-emerald-400'
                                              : 'font-medium text-slate-600 dark:text-slate-300'
                                          }
                                        >
                                          {standing.label}
                                        </span>
                                      )}
                                      <span className="text-slate-400" aria-hidden="true">·</span>
                                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                        Rank #{rank} of {totalNations}
                                        {isRiskMetric ? ' (by severity)' : ''}
                                      </span>
                                    </div>
                                    {isRiskMetric && (
                                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                                        {sec.benchmarkNote}
                                      </p>
                                    )}
                                  </div>

                                  <div className="text-right shrink-0">
                                    <div className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                                      {val.rawDisplay}
                                    </div>
                                    <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                      {val.score.toFixed(0)} / 100
                                    </div>
                                  </div>
                                </div>

                                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${meta.barColorClass}`}
                                    style={{ width: `${Math.max(4, Math.min(100, val.score))}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                </div>

                {/* Collapsible Score Methodology Guide */}
                <DeepDiveAccordion
                  id="indices-guide"
                  title={`How These ${GLOBAL_INDEX_KEYS.length} Scores Work`}
                  preview="Sources & explanation of normalized 0–100 bars vs. raw values"
                  isOpen={Boolean(openAccordions['indices-guide'])}
                  onToggle={toggleAccordion}
                >
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Every index displays both its native benchmark value (for example, HDI on a 0–1 scale, Happiness out of 10, or Passport Mobility out of 197 destinations) and a normalized 0–100 bar so you can compare across domains at a glance. Higher bars always mean stronger performance or lower climate vulnerability.
                  </p>
                  <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Compiled from UNDP, World Happiness Report, WHO, UNESCO, Freedom House, Transparency International, WIPO, ITU, Yale EPI, and World Risk Index benchmarks.
                  </div>
                </DeepDiveAccordion>
              </>
            )}

            {/* ============================================================== */}
            {/* TAB 3: GLOBAL IMPACT                                           */}
            {/* ============================================================== */}
            {activeTab === 'impact' && (
              <>
                {/* Hero Impact Score + Prominent One-Click "Show Impact Arcs on Globe" CTA */}
                <section className="p-4 sm:p-5 rounded-xl border border-indigo-200 dark:border-indigo-900/70 bg-indigo-50/40 dark:bg-indigo-950/25 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-indigo-800 dark:text-indigo-300">
                        Global Impact Score · {impactFootprint.primarySphere}
                      </div>
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          {impactFootprint.globalImpactScore}
                        </span>
                        <span className="text-sm font-mono text-slate-500 dark:text-slate-400">
                          / 100
                        </span>
                      </div>
                    </div>

                    {onInspectGlobalImpact && (
                      <button
                        type="button"
                        onClick={() => onInspectGlobalImpact(country, 'all')}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Orbit className="w-4 h-4 shrink-0" />
                        <span>Show Impact Arcs on Globe</span>
                      </button>
                    )}
                  </div>

                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {impactFootprint.sphereSummary}
                  </p>
                </section>

                {/* 4 Visual Impact Pillar Cards (Click Any to Filter Globe Arcs) */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      How {country.name} Shapes the World (4 Pillars)
                    </h3>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Click any pillar to view arcs
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {IMPACT_PILLARS.map((pillar) => {
                      const score = impactFootprint.pillarScores[pillar.id];
                      const topLink = impactFootprint.linksByPillar[pillar.id][0];
                      const topPartner = topLink ? countryByIso.get(topLink.partnerIso3) : null;
                      return (
                        <button
                          key={pillar.id}
                          type="button"
                          onClick={() => onInspectGlobalImpact?.(country, pillar.id)}
                          className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors cursor-pointer group space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-700 dark:group-hover:text-indigo-300">
                              {pillar.shortLabel}
                            </span>
                            <span className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                              {score}
                              <span className="text-[11px] font-normal text-slate-400">/100</span>
                            </span>
                          </div>

                          <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${pillar.barClasses}`}
                              style={{ width: `${Math.max(4, Math.min(100, score))}%` }}
                            />
                          </div>

                          <div className="text-xs text-slate-500 dark:text-slate-400 leading-snug">
                            {topPartner && topLink
                              ? `Top link: ${iso2ToFlag(topPartner.iso2)} ${topPartner.name} — ${topLink.relationshipLabel}`
                              : pillar.description}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Top 5 Most Impacted Nations */}
                <section className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Top 5 Most Impacted Nations
                    </h3>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Click to jump to their profile
                    </span>
                  </div>

                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                    {impactFootprint.topImpactedNations.map((entry, idx) => {
                      const partner = countryByIso.get(entry.partnerIso3);
                      if (!partner) return null;
                      const primaryMeta = IMPACT_PILLAR_MAP[entry.primaryPillar];
                      return (
                        <button
                          key={entry.partnerIso3}
                          type="button"
                          onClick={() => onSelectCountry(partner)}
                          className="w-full px-4 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors text-left cursor-pointer group"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-xs font-mono tabular-nums text-slate-400 w-4 shrink-0">
                              {idx + 1}
                            </span>
                            <span className="text-lg leading-none shrink-0" aria-hidden="true">
                              {iso2ToFlag(partner.iso2)}
                            </span>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 truncate">
                                  {partner.name}
                                </span>
                                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                                  · {primaryMeta.shortLabel}
                                </span>
                              </div>
                              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {entry.reason}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-xs font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                              {entry.combinedIntensity}/100
                            </span>
                            <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* 5 Collapsible Deep-Dive Accordions (Preserving All Underlying Data) */}
                <section className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Deep-Dive Breakdown by Sector
                    </h3>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Expand any sector for full data
                    </span>
                  </div>

                  <DeepDiveAccordion
                    id="impact-trade"
                    title="Trade Flows, Exports & Imports"
                    preview={`Exports ${formatGdp(country.trade.exportsBillions)} · Balance ${formatSignedTrade(country.trade.tradeBalanceBillions)}`}
                    isOpen={Boolean(openAccordions['impact-trade'])}
                    onToggle={toggleAccordion}
                  >
                    <TradeDeepDive
                      country={country}
                      partnerCountries={partnerCountries}
                      onSelectCountry={onSelectCountry}
                    />
                  </DeepDiveAccordion>

                  <DeepDiveAccordion
                    id="impact-military"
                    title="Military Assets & Defense Breakdown"
                    preview={`Rank #${country.ranks.military} · ${formatBudget(country.defenseBudgetB)} budget · ${country.militaryBreakdown.nuclearStatus}`}
                    isOpen={Boolean(openAccordions['impact-military'])}
                    onToggle={toggleAccordion}
                  >
                    <MilitaryDeepDive country={country} totalNations={totalNations} />
                  </DeepDiveAccordion>

                  <DeepDiveAccordion
                    id="impact-tech-res"
                    title="Tech, Space, Cyber & Natural Resources"
                    preview={`AI ${country.spaceTech.aiTechScore.toFixed(0)}/100 · ${country.spaceTech.spaceAgency} · ${country.resources.energyIndependence}`}
                    isOpen={Boolean(openAccordions['impact-tech-res'])}
                    onToggle={toggleAccordion}
                  >
                    <TechAndResourcesDeepDive
                      country={country}
                      resourceRanks={resourceRanks}
                      totalNations={totalNations}
                    />
                  </DeepDiveAccordion>

                  <DeepDiveAccordion
                    id="impact-transport"
                    title="Aviation, High-Speed Rail & Highways"
                    preview={`Hub ${country.aviation.primaryHubIata} · Visa-free ${country.aviation.passportMobilityScore}/197 · Infra #${country.landTransport.infrastructureQualityRank}`}
                    isOpen={Boolean(openAccordions['impact-transport'])}
                    onToggle={toggleAccordion}
                  >
                    <TransportDeepDive country={country} totalNations={totalNations} />
                  </DeepDiveAccordion>

                  <DeepDiveAccordion
                    id="impact-culture"
                    title="Culture, Cinema, Tourism & Soft Power"
                    preview={`Soft Power #${country.ranks.softPower} · ${formatVisitors(country.softPowerBreakdown.tourismAppeal.annualVisitorsM)} visitors/yr`}
                    isOpen={Boolean(openAccordions['impact-culture'])}
                    onToggle={toggleAccordion}
                  >
                    <CultureSoftPowerDeepDive country={country} totalNations={totalNations} />
                  </DeepDiveAccordion>
                </section>
              </>
            )}

            {/* ============================================================== */}
            {/* TAB 4: 2000–2050 TRENDS                                        */}
            {/* ============================================================== */}
            {activeTab === 'trends' && (
              <DossierTrendsTab
                country={country}
                totalNations={totalNations}
                openAccordions={openAccordions}
                onToggleAccordion={toggleAccordion}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
