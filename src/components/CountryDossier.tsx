import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Atom,
  BatteryCharging,
  Check,
  Coins,
  Compass,
  Cpu,
  Droplet,
  Film,
  Flame,
  Gamepad2,
  Gauge,
  Gem,
  GraduationCap,
  HeartPulse,
  Landmark,
  Music,
  Plane,
  Plus,
  Rocket,
  Satellite,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  TrainFront,
  TrendingUp,
  Trophy,
  Users,
  UtensilsCrossed,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { AllianceId, ComputedCountry, EnergyIndependence, ResourceKey } from '../types';
import { getCountryAlliances } from '../data/alliances';
import {
  formatResourceValue,
  getResourceNumericValue,
} from '../data/resourcesAndTrends';
import { formatVisitors } from '../data/softPowerData';
import {
  formatAirPassengers,
  getCountryMegaHubs,
  getPassportMobilityTier,
} from '../data/aviationData';
import {
  formatDistanceKm,
  getCountryLandCorridors,
  getLandCorridorBadgeClasses,
} from '../data/landTransportData';
import { getLgbtqBadgeClasses } from '../data/demographicsData';
import { getCyberBadgeClasses, getSpaceBadgeClasses } from '../data/spaceTechData';
import {
  formatBudget,
  formatCount,
  formatGdp,
  formatPerCapita,
  formatPopulation,
  formatSignedTrade,
  getConflictBadgeClasses,
  INFLUENCE_COLORS,
  INFLUENCE_DESCRIPTIONS,
  iso2ToFlag,
} from '../utils/metrics';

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
}

type DossierTab =
  | 'overview'
  | 'economy'
  | 'softPower'
  | 'demographics'
  | 'trade'
  | 'aviation'
  | 'landTransport'
  | 'spaceTech'
  | 'resources'
  | 'trends'
  | 'military'
  | 'leadership'
  | 'living';

const DOSSIER_TABS: { id: DossierTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'economy', label: 'Economy' },
  { id: 'softPower', label: 'Soft Power & Culture' },
  { id: 'demographics', label: 'Demographics & Society' },
  { id: 'trade', label: 'Trade' },
  { id: 'aviation', label: 'Aviation' },
  { id: 'landTransport', label: 'Rail & Road' },
  { id: 'spaceTech', label: 'Space & Tech' },
  { id: 'resources', label: 'Resources' },
  { id: 'trends', label: 'Trends' },
  { id: 'military', label: 'Military' },
  { id: 'leadership', label: 'Leadership & War' },
  { id: 'living', label: 'Living Standards' },
];

function getCostOfLivingLabel(index: number): string {
  if (index >= 75) return 'Very High';
  if (index >= 55) return 'High';
  if (index >= 35) return 'Moderate';
  return 'Affordable';
}

function getEnergyBadgeClasses(status: EnergyIndependence): string {
  switch (status) {
    case 'Net Exporter':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800';
    case 'Self-Sufficient':
      return 'bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800';
    case 'Partial Importer':
      return 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800';
    case 'Heavy Importer':
      return 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800';
  }
}

function getEnergyDescription(status: EnergyIndependence): string {
  switch (status) {
    case 'Net Exporter':
      return 'Produces a structural surplus of hydrocarbons, electricity, or strategic energy commodities for global export.';
    case 'Self-Sufficient':
      return 'Domestic energy output broadly balances national consumption via hydrocarbons, nuclear, or renewables.';
    case 'Partial Importer':
      return 'Meets core energy needs through a mix of domestic production and diversified international imports.';
    case 'Heavy Importer':
      return 'Relies significantly on seaborne or pipeline energy imports to power industrial and domestic demand.';
  }
}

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
}) => {
  const [activeTab, setActiveTab] = useState<DossierTab>('overview');
  const [trendMetric, setTrendMetric] = useState<'gdp' | 'population'>('gdp');
  const [selectedTrendYear, setSelectedTrendYear] = useState<number>(2050);

  useEffect(() => {
    if (!country) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [country, onClose]);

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
    const byIso = new Map(allCountries.map((c) => [c.iso3, c]));
    return country.trade.topPartners
      .map((iso) => byIso.get(iso))
      .filter((c): c is ComputedCountry => Boolean(c));
  }, [country, allCountries]);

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

  if (!country) return null;

  const totalNations = allCountries.length;
  const mil = country.militaryBreakdown;
  const lead = country.leadership;
  const living = country.livingStandards;
  const demo = country.demographics;
  const trade = country.trade;
  const aviation = country.aviation;
  const countryMegaHubs = getCountryMegaHubs(country.iso3);
  const land = country.landTransport;
  const countryLandCorridors = getCountryLandCorridors(country.iso3);
  const spaceTech = country.spaceTech;
  const res = country.resources;
  const proj = country.projections;
  const soft = country.softPowerBreakdown;
  const alliances = getCountryAlliances(country.iso3);

  const softPillars = [
    { label: 'Diplomatic Reach', value: country.softPowerPillars.diplomacy },
    { label: 'Culture, Media & Heritage', value: country.softPowerPillars.culture },
    { label: 'Education & Science', value: country.softPowerPillars.education },
    { label: 'Trade & Global Brand', value: country.softPowerPillars.trade },
  ];

  const nuclearLabel =
    mil.nuclearStatus === 'Confirmed'
      ? mil.nuclearWarheads > 0
        ? `Confirmed (~${formatCount(mil.nuclearWarheads)} warheads)`
        : 'Confirmed Deterrent'
      : mil.nuclearStatus === 'NATO Sharing'
        ? 'NATO Nuclear Sharing'
        : 'Non-Nuclear State';

  const lifeExpectancyPct = Math.max(
    8,
    Math.min(100, ((living.lifeExpectancy - 50) / (86 - 50)) * 100)
  );
  const costBarPct = Math.max(8, Math.min(100, (living.costOfLivingIndex / 105) * 100));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${country.name} geopolitical dossier`}
    >
      <aside
        className="w-full max-w-xl bg-white dark:bg-slate-900 h-full overflow-y-auto border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header + Mobile/Tablet Back Bar + Tab Navigation */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800">
          {/* Clear Mobile & Tablet Exit / Back Bar */}
          <div className="px-4 sm:px-6 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3 bg-slate-50/90 dark:bg-slate-950/70">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:border-slate-500 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
              Back to Map
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close country dossier"
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Close</span>
              <X className="w-3.5 h-3.5 shrink-0" />
            </button>
          </div>

          <div className="px-4 sm:px-6 pt-4 pb-3 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-2xl leading-none" aria-hidden="true">
                  {iso2ToFlag(country.iso2)}
                </span>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 truncate">
                  {country.name}
                </h2>
                <span
                  className={`px-2 py-0.5 text-[11px] font-medium rounded border whitespace-nowrap ${getConflictBadgeClasses(
                    lead.conflictStatus
                  )}`}
                >
                  {lead.conflictStatus}
                </span>
                {soft.isCulturalCinemaHub && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border whitespace-nowrap bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/60 dark:text-violet-300 dark:border-violet-800">
                    <Film className="w-3 h-3 shrink-0" />
                    Cultural & Cinema Hub
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span>{country.region}</span>
                <span aria-hidden="true">·</span>
                <span>Capital: {country.capital}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  Pop. {formatPopulation(country.populationM)}
                </span>
              </div>
            </div>
          </div>

          {/* 5 Clean Single-Line Dossier Tabs */}
          <div
            role="tablist"
            aria-label="Country dossier sections"
            className="px-6 flex items-center gap-5 overflow-x-auto"
          >
            {DOSSIER_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 pt-1 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'text-slate-900 dark:text-slate-100 border-blue-700 dark:border-blue-400'
                      : 'text-slate-500 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Body */}
        <div className="p-6 space-y-6 flex-1">
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <>
              {/* Strength & Archetype */}
              <div className="flex items-end justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Composite National Strength
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-4xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {country.overallStrength.toFixed(1)}
                    </span>
                    <span className="text-sm font-mono tabular-nums text-slate-400">/ 100</span>
                  </div>
                  <div className="mt-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                    Global Rank #{country.ranks.overall} of {totalNations}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Influence Archetype
                  </div>
                  <div className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: INFLUENCE_COLORS[country.influenceType] }}
                    />
                    <span>{country.influenceType}</span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-[230px] ml-auto leading-snug">
                    {INFLUENCE_DESCRIPTIONS[country.influenceType]}
                  </p>
                </div>
              </div>

              {/* 4 Core Power Metrics */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-5 pb-6 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Nominal GDP</div>
                  <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatGdp(country.gdpBillions)}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Rank #{country.ranks.gdp} ·{' '}
                    <span
                      className={
                        country.gdpGrowth >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }
                    >
                      {country.gdpGrowth >= 0 ? '+' : ''}
                      {country.gdpGrowth.toFixed(1)}% YoY
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">GDP Per Capita</div>
                  <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatPerCapita(country.perCapitaUsd)}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Rank #{country.ranks.perCapita} globally
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Military Power</div>
                  <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {country.militaryScore.toFixed(1)}
                    <span className="text-xs font-normal text-slate-400"> / 100</span>
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Rank #{country.ranks.military} · {formatBudget(country.defenseBudgetB)}
                  </div>
                </div>

                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Soft Power Index</div>
                  <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {country.softPowerScore.toFixed(1)}
                    <span className="text-xs font-normal text-slate-400"> / 100</span>
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Rank #{country.ranks.softPower} globally
                  </div>
                </div>
              </div>

              {/* Global Alliance Memberships */}
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Global Alliance Memberships
                  </h3>
                  {alliances.length > 0 && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Click bloc to highlight on map
                    </span>
                  )}
                </div>

                {alliances.length > 0 ? (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {alliances.map((bloc) => (
                      <button
                        key={bloc.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectAlliance(bloc.id);
                        }}
                        className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md hover:border-slate-400 dark:hover:border-slate-500 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: bloc.color }}
                        />
                        <span>{bloc.shortName}</span>
                        <span className="text-[11px] text-slate-400 font-normal">
                          · {bloc.members.length}
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Independent / Non-Aligned across the 8 major tracked blocs.
                  </p>
                )}
              </div>

              {/* Quick Leader & Tension Preview */}
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Leadership & Geopolitical Posture
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('leadership')}
                    className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Full details
                  </button>
                </div>
                <div className="mt-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {lead.leaderName}
                  </span>{' '}
                  · {lead.leaderTitle} · {lead.politicalSystem}
                </div>
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {lead.conflictSummary}
                </p>
              </div>

              {/* Regional Peers */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Comparable {country.region} Peers
                </h3>
                <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800">
                  {regionalPeers.map((peer) => (
                    <button
                      key={peer.iso3}
                      type="button"
                      onClick={() => onSelectCountry(peer)}
                      className="w-full py-2.5 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer px-1 rounded"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span aria-hidden="true">{iso2ToFlag(peer.iso2)}</span>
                        <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                          {peer.name}
                        </span>
                        <span className="text-xs text-slate-400">· {peer.influenceType}</span>
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400 shrink-0">
                        {peer.overallStrength.toFixed(1)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: ECONOMY & SOFT POWER */}
          {activeTab === 'economy' && (
            <>
              <div className="grid grid-cols-2 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Nominal GDP</div>
                  <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatGdp(country.gdpBillions)}
                  </div>
                  <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Rank #{country.ranks.gdp} of {totalNations}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Real GDP Growth</div>
                  <div
                    className={`mt-1.5 text-xl font-bold font-mono tabular-nums ${
                      country.gdpGrowth >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {country.gdpGrowth >= 0 ? '+' : ''}
                    {country.gdpGrowth.toFixed(1)}%
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Annual output change
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">GDP Per Capita</div>
                  <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatPerCapita(country.perCapitaUsd)}
                  </div>
                  <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Rank #{country.ranks.perCapita} globally
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Population</div>
                  <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatPopulation(country.populationM)}
                  </div>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {country.region}
                  </div>
                </div>
              </div>

              {/* Soft Power Pillars */}
              <div className="pt-2 pb-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Soft Power & Influence Pillars
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('softPower')}
                    className="text-xs font-medium text-violet-700 dark:text-violet-400 hover:underline cursor-pointer"
                  >
                    Full Culture & Cinema breakdown
                  </button>
                </div>
                <div className="mt-4 space-y-3.5">
                  {softPillars.map((p) => (
                    <div key={p.label}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-700 dark:text-slate-300">{p.label}</span>
                        <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                          {p.value} / 100
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-violet-600 dark:bg-violet-400 rounded-full"
                          style={{ width: `${p.value}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Influence Drivers */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Primary Economic & Soft Power Drivers
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {country.influenceDrivers.map((driver) => (
                    <li key={driver} className="flex items-start gap-2">
                      <span className="text-slate-400 select-none">•</span>
                      <span>{driver}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {/* TAB 2B: SOFT POWER & CULTURE BREAKDOWN */}
          {activeTab === 'softPower' && (
            <>
              {/* Cultural Summary Strip */}
              <div className="grid grid-cols-3 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Global Soft Power
                  </div>
                  <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {country.softPowerScore.toFixed(1)}
                    <span className="text-xs font-normal text-slate-400"> / 100</span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Rank #{country.ranks.softPower} of {totalNations}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Annual Tourists
                  </div>
                  <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatVisitors(soft.tourismAppeal.annualVisitorsM).replace(' / yr', '')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Int&apos;l visitors / yr
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Cultural Reach
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {soft.isCulturalCinemaHub ? 'Global Hub' : 'Regional Profile'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {soft.hubLabel ?? `${country.region} Culture`}
                  </div>
                </div>
              </div>

              {/* Cultural & Cinema Hub Spotlight */}
              {soft.isCulturalCinemaHub && (
                <div className="border border-violet-200 dark:border-violet-800/80 bg-violet-50/60 dark:bg-violet-950/30 rounded-lg px-4 py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Film className="w-4 h-4 text-violet-700 dark:text-violet-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-violet-950 dark:text-violet-200">
                        Cultural &amp; Cinema Hub · {soft.hubLabel}
                      </div>
                      <p className="text-[11px] text-violet-800/90 dark:text-violet-300/90 mt-0.5">
                        Recognized among the world&apos;s top cultural exporters shaping global entertainment, media, and lifestyle.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* 6 Complete Soft Power & Culture Types */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Six Pillars of Cultural &amp; Soft Power
                  </h3>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    0–100 global influence scale
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                  {(
                    [
                      {
                        key: 'cinema',
                        title: 'Cinema & Entertainment Industry',
                        score: soft.cinemaEntertainment.score,
                        highlights: soft.cinemaEntertainment.highlights,
                        barClass: 'bg-violet-600 dark:bg-violet-400',
                        icon: <Film className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />,
                        meta: null as string | null,
                      },
                      {
                        key: 'music',
                        title: 'Music & Pop Culture',
                        score: soft.musicPopCulture.score,
                        highlights: soft.musicPopCulture.highlights,
                        barClass: 'bg-fuchsia-600 dark:bg-fuchsia-400',
                        icon: <Music className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400 shrink-0" />,
                        meta: null as string | null,
                      },
                      {
                        key: 'sports',
                        title: 'Global Sports Influence',
                        score: soft.globalSports.score,
                        highlights: soft.globalSports.highlights,
                        barClass: 'bg-emerald-600 dark:bg-emerald-400',
                        icon: <Trophy className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />,
                        meta: null as string | null,
                      },
                      {
                        key: 'tourism',
                        title: 'Tourism & Global Appeal',
                        score: soft.tourismAppeal.score,
                        highlights: soft.tourismAppeal.highlights,
                        barClass: 'bg-sky-600 dark:bg-sky-400',
                        icon: <Compass className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />,
                        meta: formatVisitors(soft.tourismAppeal.annualVisitorsM),
                      },
                      {
                        key: 'cuisine',
                        title: 'Cuisine, Language & Education',
                        score: soft.cuisineLanguageEdu.score,
                        highlights: soft.cuisineLanguageEdu.highlights,
                        barClass: 'bg-amber-600 dark:bg-amber-400',
                        icon: (
                          <UtensilsCrossed className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                        ),
                        meta: null as string | null,
                      },
                      {
                        key: 'digital',
                        title: 'Digital, Gaming & Global Brands',
                        score: soft.digitalGamingBrands.score,
                        highlights: soft.digitalGamingBrands.highlights,
                        barClass: 'bg-blue-600 dark:bg-blue-400',
                        icon: <Gamepad2 className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />,
                        meta: null as string | null,
                      },
                    ] as const
                  ).map((item) => (
                    <div key={item.key} className="bg-white dark:bg-slate-900 p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          {item.icon}
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                            {item.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {item.meta && (
                            <span className="text-[11px] font-mono tabular-nums text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 px-1.5 py-0.5 rounded">
                              {item.meta}
                            </span>
                          )}
                          <span className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                            {item.score} / 100
                          </span>
                        </div>
                      </div>

                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${item.barClass}`}
                          style={{ width: `${item.score}%` }}
                        />
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.highlights}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB 2C: DEMOGRAPHICS & SOCIETY */}
          {activeTab === 'demographics' && (
            <>
              {/* Section 1: Population & Gender Split */}
              <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                    Population &amp; Gender Split
                  </h3>
                  <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {demo.sexRatioMalePer100Female} M / 100 F
                  </span>
                </div>

                {/* 3-Column Population Snapshot */}
                <div className="grid grid-cols-3 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-white dark:bg-slate-900 p-4">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Total Population
                    </div>
                    <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {formatPopulation(country.populationM)}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {country.region}
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-4">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Pop. Growth Rate
                    </div>
                    <div
                      className={`mt-1.5 text-lg font-bold font-mono tabular-nums ${
                        demo.populationGrowthPct >= 0
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-rose-700 dark:text-rose-400'
                      }`}
                    >
                      {demo.populationGrowthPct >= 0 ? '+' : ''}
                      {demo.populationGrowthPct.toFixed(1)}%
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Annual change
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-4">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Median Age</div>
                    <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {demo.medianAge.toFixed(1)}
                      <span className="text-xs font-normal text-slate-400"> yrs</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {demo.medianAge >= 42
                        ? 'Aging society'
                        : demo.medianAge <= 24
                          ? 'Young workforce'
                          : 'Balanced profile'}
                    </div>
                  </div>
                </div>

                {/* Male vs Female Split Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-blue-700 dark:text-blue-400 font-mono tabular-nums">
                      Male {demo.malePct.toFixed(1)}%
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Gender Ratio ({demo.sexRatioMalePer100Female}:100)
                    </span>
                    <span className="font-medium text-rose-700 dark:text-rose-400 font-mono tabular-nums">
                      Female {demo.femalePct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-rose-500 dark:bg-rose-400 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-blue-600 dark:bg-blue-400"
                      style={{ width: `${demo.malePct}%` }}
                    />
                  </div>
                </div>

                {/* Urban vs Rural Split Bar */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-medium text-teal-700 dark:text-teal-400 font-mono tabular-nums">
                      Urban {demo.urbanPct}%
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      Urbanization Share
                    </span>
                    <span className="font-medium text-amber-700 dark:text-amber-400 font-mono tabular-nums">
                      Rural {demo.ruralPct}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-amber-500 dark:bg-amber-400 rounded-full overflow-hidden flex">
                    <div
                      className="h-full bg-teal-600 dark:bg-teal-400"
                      style={{ width: `${demo.urbanPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Marital & Household Trends (Single Population) */}
              <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Marital &amp; Household Trends
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-[11px] font-medium rounded border whitespace-nowrap ${
                      demo.householdProfileLabel === 'High Single-Adult Share'
                        ? 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800'
                        : demo.householdProfileLabel === 'Family-Centric Society'
                          ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                          : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {demo.householdProfileLabel}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-white dark:bg-slate-900 p-4">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Single Adults (Est.)
                    </div>
                    <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {demo.singleAdultPct.toFixed(1)}%
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Unmarried adult share
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-4">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      1st Marriage Age
                    </div>
                    <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {demo.avgAgeFirstMarriage.toFixed(1)}
                      <span className="text-xs font-normal text-slate-400"> yrs</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      National average
                    </div>
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-4">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Household Size
                    </div>
                    <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {demo.avgHouseholdSize.toFixed(1)}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Persons / home
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-600 dark:text-slate-300">
                      Estimated Adult Single / Unmarried Share
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {demo.singleAdultPct.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-violet-600 dark:bg-violet-400 rounded-full"
                      style={{ width: `${Math.min(100, demo.singleAdultPct * 1.65)}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {demo.householdProfileLabel === 'High Single-Adult Share'
                      ? 'Reflects later marriage ages, smaller solo/urban households, and a large independent adult population.'
                      : demo.householdProfileLabel === 'Family-Centric Society'
                        ? 'Reflects higher marriage rates, earlier family formation, and larger multi-generational households.'
                        : 'Reflects a moderate balance between urban solo living and traditional multi-person family households.'}
                  </p>
                </div>
              </div>

              {/* Section 3: LGBTQ+ Demographics & Legal Recognition */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                    <Scale className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
                    LGBTQ+ Demographics &amp; Legal Recognition
                  </h3>
                  <span
                    className={`px-2 py-0.5 text-[11px] font-semibold rounded border whitespace-nowrap ${getLgbtqBadgeClasses(
                      demo.lgbtqLegalStatus
                    )}`}
                  >
                    {demo.lgbtqLegalStatus}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-white dark:bg-slate-900 p-4">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Estimated Adult Share
                    </div>
                    {demo.lgbtqAdultSharePct !== null ? (
                      <>
                        <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          ~{demo.lgbtqAdultSharePct.toFixed(1)}%
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          Survey: {demo.lgbtqSurveySource ?? 'Public survey baseline'}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="mt-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 leading-snug">
                          Unreported / No Official Census Data
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                          No representative national survey available
                        </div>
                      </>
                    )}
                  </div>

                  <div className="bg-white dark:bg-slate-900 p-4">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Global Equality Rank
                    </div>
                    <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      #{demo.lgbtqEqualityRank}
                      <span className="text-xs font-normal text-slate-400"> of {totalNations}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      Legal &amp; Social Index {demo.lgbtqEqualityScore} / 100
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-600 dark:text-slate-300">
                      LGBTQ+ Legal &amp; Social Index
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {demo.lgbtqEqualityScore} / 100
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 dark:bg-emerald-400 rounded-full"
                      style={{ width: `${Math.max(5, demo.lgbtqEqualityScore)}%` }}
                    />
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Factual demographic baselines compiled from UN Population Division, World Bank, OECD, and Pew Research / public national surveys for informational purposes only.
                </p>
              </div>
            </>
          )}

          {/* TAB 3: TRADE & SUPPLY CHAINS */}
          {activeTab === 'trade' && (
            <>
              {/* 3-Column Trade Summary Strip */}
              <div className="grid grid-cols-3 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Total Exports</span>
                  </div>
                  <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatGdp(trade.exportsBillions)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Annual outbound
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    <ArrowDownLeft className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>Total Imports</span>
                  </div>
                  <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatGdp(trade.importsBillions)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Annual inbound
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">Trade Balance</div>
                  <div
                    className={`mt-1.5 text-lg font-bold font-mono tabular-nums ${
                      trade.tradeBalanceBillions >= 0
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {formatSignedTrade(trade.tradeBalanceBillions)}
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                    {trade.tradeBalanceBillions >= 0 ? 'Trade Surplus' : 'Trade Deficit'}
                  </div>
                </div>
              </div>

              {/* Exports vs Imports Share Visual Bar */}
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-slate-600 dark:text-slate-400">
                    Exports Share (
                    {(
                      (trade.exportsBillions /
                        Math.max(0.01, trade.exportsBillions + trade.importsBillions)) *
                      100
                    ).toFixed(0)}
                    %)
                  </span>
                  <span className="text-slate-600 dark:text-slate-400">
                    Imports Share (
                    {(
                      (trade.importsBillions /
                        Math.max(0.01, trade.exportsBillions + trade.importsBillions)) *
                      100
                    ).toFixed(0)}
                    %)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-sky-600 dark:bg-sky-500 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-emerald-600 dark:bg-emerald-400"
                    style={{
                      width: `${
                        (trade.exportsBillions /
                          Math.max(0.01, trade.exportsBillions + trade.importsBillions)) *
                        100
                      }%`,
                    }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  <span>
                    Total Trade Volume: {formatGdp(trade.exportsBillions + trade.importsBillions)}
                  </span>
                  <span>
                    Trade-to-GDP:{' '}
                    {(
                      ((trade.exportsBillions + trade.importsBillions) /
                        Math.max(0.01, country.gdpBillions)) *
                      100
                    ).toFixed(0)}
                    %
                  </span>
                </div>
              </div>

              {/* Top 3 Export & Top 3 Import Commodities */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    <ArrowUpRight className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span>Top 3 Export Commodities</span>
                  </div>
                  <ol className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    {trade.topExports.map((item, idx) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="font-mono text-[11px] text-slate-400 shrink-0">
                          0{idx + 1}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                    <ArrowDownLeft className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                    <span>Top 3 Import Commodities</span>
                  </div>
                  <ol className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    {trade.topImports.map((item, idx) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="font-mono text-[11px] text-slate-400 shrink-0">
                          0{idx + 1}.
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Top 5 Trading Partners (Clickable Chips) */}
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Top 5 Trading Partners
                  </h3>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Click partner to open dossier
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {partnerCountries.map((partner, idx) => (
                    <button
                      key={partner.iso3}
                      type="button"
                      onClick={() => onSelectCountry(partner)}
                      className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-blue-600 dark:hover:border-blue-400 hover:bg-white dark:hover:bg-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span className="font-mono text-[11px] text-slate-400">#{idx + 1}</span>
                      <span aria-hidden="true">{iso2ToFlag(partner.iso2)}</span>
                      <span>{partner.name}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TAB 3B: GLOBAL AIR TRAVEL & AVIATION HUBS */}
          {activeTab === 'aviation' &&
            (() => {
              const mobilityTier = getPassportMobilityTier(aviation.passportMobilityScore);
              const mobilityPct = Math.max(
                6,
                Math.min(100, (aviation.passportMobilityScore / 197) * 100)
              );

              return (
                <>
                  {/* Primary International Hub Airport Spotlight */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-slate-50/70 dark:bg-slate-950/60">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <Plane className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                          <span>Primary International Hub Airport</span>
                        </div>
                        <div className="mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100 leading-snug">
                          {aviation.primaryHubName}
                        </div>
                      </div>
                      <span className="px-2.5 py-1 text-sm font-mono font-bold tracking-wider rounded-md bg-sky-100 text-sky-900 border border-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-800 shrink-0">
                        {aviation.primaryHubIata}
                      </span>
                    </div>
                    {aviation.isMegaHubNation && (
                      <div className="mt-2.5 pt-2.5 border-t border-slate-200/80 dark:border-slate-800 text-[11px] font-medium text-sky-800 dark:text-sky-300">
                        Hosts {countryMegaHubs.length === 1 ? '1 of the world’s' : `${countryMegaHubs.length} of the world’s`} Top 25 busiest international aviation mega-hubs.
                      </div>
                    )}
                  </div>

                  {/* 2-Column Key Aviation KPIs */}
                  <div className="grid grid-cols-2 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                    <div className="bg-white dark:bg-slate-900 p-4">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Annual Air Passenger Traffic
                      </div>
                      <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {formatAirPassengers(aviation.annualPassengersM).replace(' / yr', '')}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        Total national passengers / yr
                      </div>
                    </div>

                    <div className="bg-white dark:bg-slate-900 p-4">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Direct Global Connectivity
                      </div>
                      <div className="mt-1.5 text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        #{aviation.connectivityRank}
                        <span className="text-xs font-normal text-slate-400"> of {totalNations}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        Index {aviation.connectivityScore} / 100
                      </div>
                    </div>
                  </div>

                  {/* Passport Mobility & Connectivity Bars */}
                  <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-slate-800">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Visa-Free / Passport Mobility Score
                        </span>
                        <span
                          className={`px-2 py-0.5 text-[10px] font-semibold rounded border whitespace-nowrap ${mobilityTier.badgeClass}`}
                        >
                          {mobilityTier.label}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-slate-500 dark:text-slate-400">
                          Visa-free or visa-on-arrival destinations
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {aviation.passportMobilityScore} / 197
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 dark:bg-emerald-400 rounded-full"
                          style={{ width: `${mobilityPct}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          Direct International Route Network Index
                        </span>
                        <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {aviation.connectivityScore} / 100
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-sky-600 dark:bg-sky-400 rounded-full"
                          style={{ width: `${aviation.connectivityScore}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Flag Carrier & Major Airlines */}
                  <div className="pb-6 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Flag Carrier &amp; Major Airlines
                    </h3>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {aviation.majorAirlines.map((airline, idx) => (
                        <span
                          key={airline}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md"
                        >
                          <Plane className="w-3 h-3 text-sky-600 dark:text-sky-400 shrink-0" />
                          <span>{airline}</span>
                          {idx === 0 && (
                            <span className="text-[10px] text-slate-400 font-normal">· Primary</span>
                          )}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Hosted Top 25 Global Aviation Mega-Hubs (if any) */}
                  {countryMegaHubs.length > 0 && (
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        Top 25 Global Mega-Hubs in {country.name}
                      </h3>
                      <div className="mt-3 grid grid-cols-1 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                        {countryMegaHubs.map((hub) => (
                          <div key={hub.iata} className="bg-white dark:bg-slate-900 p-4 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <span className="px-1.5 py-0.5 text-[11px] font-mono font-bold rounded bg-sky-50 text-sky-800 border border-sky-200 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800 shrink-0">
                                  {hub.iata}
                                </span>
                                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                  {hub.name}
                                </span>
                              </div>
                              <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                                #{hub.globalRank} Global
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                              <span>{formatAirPassengers(hub.annualPassengersM)}</span>
                              <span aria-hidden="true">·</span>
                              <span>{hub.directDestinations}+ direct cities</span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {hub.strategicRole}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              );
            })()}

          {/* TAB: INFRASTRUCTURE & LAND TRANSPORT (RAIL & ROAD) */}
          {activeTab === 'landTransport' && (
            <>
              {/* Infrastructure Quality Headline Banner */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <TrainFront className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span>Infrastructure &amp; Land Transport Quality</span>
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        #{land.infrastructureQualityRank}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        of {totalNations} nations globally
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Quality Index
                    </div>
                    <div className="text-sm font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400 mt-0.5">
                      {land.infrastructureQualityScore} / 100
                    </div>
                  </div>
                </div>
                <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-600 dark:bg-amber-400 rounded-full"
                    style={{ width: `${land.infrastructureQualityScore}%` }}
                  />
                </div>
              </div>

              {/* Core Rail, High-Speed Rail & Paved Road KPI Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Total Railway Network
                  </div>
                  <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {land.railNetworkKm > 0
                      ? formatDistanceKm(land.railNetworkKm)
                      : 'No National Rail'}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Total operational track
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <Gauge className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>High-Speed Rail</span>
                  </div>
                  <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {land.highSpeedRailKm > 0
                      ? formatDistanceKm(land.highSpeedRailKm)
                      : 'None Operational'}
                  </div>
                  <div className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {land.highSpeedRailKm > 0
                      ? `Top speed ${land.hsrTopSpeedKmh} km/h`
                      : land.hsrTopSpeedKmh > 0
                        ? `Max rail ${land.hsrTopSpeedKmh} km/h`
                        : 'Road-led transport'}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Paved Road &amp; Highways
                  </div>
                  <div className="mt-1.5 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatDistanceKm(land.pavedRoadNetworkKm)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Surfaced highways &amp; roads
                  </div>
                </div>
              </div>

              {land.hsrStatusNote && (
                <div className="pb-5 border-b border-slate-200 dark:border-slate-800">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    High-Speed &amp; Intercity Rail Status
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {land.hsrStatusNote}
                  </p>
                </div>
              )}

              {/* EV Adoption & Urban Metro Transit Score */}
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Electric Vehicle (EV) &amp; Metro Transit Score
                    </h3>
                  </div>
                  <span className="text-sm font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                    {land.evMetroTransitScore} / 100
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 dark:bg-emerald-400 rounded-full"
                    style={{ width: `${land.evMetroTransitScore}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {land.transitHighlights}
                </p>
              </div>

              {/* Connected Major Transcontinental Rail & Highway Corridors */}
              {countryLandCorridors.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Major Transcontinental Corridors Serving {country.name}
                  </h3>
                  <div className="mt-3 grid grid-cols-1 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                    {countryLandCorridors.map((corridor) => (
                      <div key={corridor.id} className="bg-white dark:bg-slate-900 p-4 space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                            {corridor.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-semibold rounded border whitespace-nowrap ${getLandCorridorBadgeClasses(
                              corridor.mode
                            )}`}
                          >
                            {corridor.mode}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                          <span>{formatDistanceKm(corridor.lengthKm)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans">{corridor.endpoints}</span>
                          {corridor.maxSpeedKmh && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span>Up to {corridor.maxSpeedKmh} km/h</span>
                            </>
                          )}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {corridor.strategicImportance}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* TAB: SPACE & TECH DOMINANCE */}
          {activeTab === 'spaceTech' && (
            <>
              {/* Space Agency & Mission Status Card */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-3.5">
                <div className="flex flex-wrap items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <Rocket className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                      <span>National Space Agency &amp; Orbital Program</span>
                    </div>
                    <div className="mt-1.5 text-base font-bold text-slate-900 dark:text-slate-100">
                      {spaceTech.spaceAgency}
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-[11px] font-semibold rounded border whitespace-nowrap shrink-0 ${getSpaceBadgeClasses(
                      spaceTech.spaceStatus
                    )}`}
                  >
                    {spaceTech.spaceStatus}
                  </span>
                </div>

                {/* Human Spaceflight, Lunar/Mars & Active Satellites */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                  <div className="bg-slate-50 dark:bg-slate-950 p-3">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Human Spaceflight
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
                      {spaceTech.hasHumanSpaceflight ? (
                        <span className="inline-flex items-center gap-1 text-blue-700 dark:text-blue-400">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          Active Capability
                        </span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400 font-medium">
                          No Crewed Program
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 p-3">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Lunar / Mars Missions
                    </div>
                    <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold">
                      {spaceTech.hasLunarMarsMissions ? (
                        <span className="inline-flex items-center gap-1 text-violet-700 dark:text-violet-400">
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          Deep Space Active
                        </span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400 font-medium">
                          Earth Orbit / None
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="bg-slate-50 dark:bg-slate-950 p-3">
                    <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <Satellite className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                      <span>Active Satellites</span>
                    </div>
                    <div className="mt-1 text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {spaceTech.activeSatellites > 0
                        ? formatCount(spaceTech.activeSatellites)
                        : '0'}
                      <span className="text-[11px] font-sans font-normal text-slate-500 dark:text-slate-400 ml-1">
                        in orbit
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {spaceTech.spaceHighlights}
                </p>
              </div>

              {/* AI & Tech Innovation Score */}
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      AI &amp; Tech Innovation Score
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      Rank #{spaceTech.aiTechRank} of {totalNations}
                    </span>
                    <span className="text-sm font-bold font-mono tabular-nums text-indigo-700 dark:text-indigo-400">
                      {spaceTech.aiTechScore} / 100
                    </span>
                  </div>
                </div>
                <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 dark:bg-indigo-400 rounded-full"
                    style={{ width: `${spaceTech.aiTechScore}%` }}
                  />
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {spaceTech.aiTechHighlights}
                </p>
              </div>

              {/* Semiconductor Manufacturing Hub */}
              <div className="pb-6 border-b border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Semiconductor Supply-Chain Role
                    </h3>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-[11px] font-semibold rounded border whitespace-nowrap ${
                      spaceTech.isSemiconductorHub
                        ? 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                        : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                    }`}
                  >
                    {spaceTech.isSemiconductorHub
                      ? 'Semiconductor Manufacturing Hub'
                      : 'Supply-Chain Participant'}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-600 dark:text-slate-400">
                      Global Chip Ecosystem Weight
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {spaceTech.semiconductorScore} / 100
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-600 dark:bg-amber-400 rounded-full"
                      style={{ width: `${spaceTech.semiconductorScore}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {spaceTech.semiconductorRole}
                </p>
              </div>

              {/* Cyber Warfare & Digital Defense */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Cyber Warfare &amp; Digital Defense
                    </h3>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-[11px] font-semibold rounded border whitespace-nowrap ${getCyberBadgeClasses(
                      spaceTech.cyberTier
                    )}`}
                  >
                    {spaceTech.cyberTier}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-600 dark:text-slate-400">
                      National Cyber Capability Index
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {spaceTech.cyberCapabilityScore} / 100
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-600 dark:bg-rose-400 rounded-full"
                      style={{ width: `${spaceTech.cyberCapabilityScore}%` }}
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {spaceTech.cyberHighlights}
                </p>
              </div>
            </>
          )}

          {/* TAB 4: NATURAL RESOURCES & ENERGY */}
          {activeTab === 'resources' && (
            <>
              {/* Energy Independence Banner */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Zap className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Energy Independence Status</span>
                  </div>
                  <span
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md border whitespace-nowrap ${getEnergyBadgeClasses(
                      res.energyIndependence
                    )}`}
                  >
                    {res.energyIndependence}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {getEnergyDescription(res.energyIndependence)}
                </p>
              </div>

              {/* 5-Resource Proven Reserves Grid */}
              <div className="grid grid-cols-2 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                {/* Crude Oil */}
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Droplet className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                      Crude Oil
                    </span>
                    {resourceRanks.oil && (
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        #{resourceRanks.oil}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatResourceValue(res, 'oil')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Proven reserves
                  </div>
                </div>

                {/* Natural Gas */}
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Flame className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                      Natural Gas
                    </span>
                    {resourceRanks.gas && (
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        #{resourceRanks.gas}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatResourceValue(res, 'gas')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Proven reserves
                  </div>
                </div>

                {/* Gold Reserves */}
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Gem className="w-3.5 h-3.5 text-yellow-600 dark:text-yellow-400 shrink-0" />
                      Gold Reserves
                    </span>
                    {resourceRanks.gold && (
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        #{resourceRanks.gold}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatResourceValue(res, 'gold')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Mine & bullion holdings
                  </div>
                </div>

                {/* Uranium */}
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Atom className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      Uranium
                    </span>
                    {resourceRanks.uranium && (
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        #{resourceRanks.uranium}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatResourceValue(res, 'uranium')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Recoverable resources
                  </div>
                </div>

                {/* Lithium & Rare Earths */}
                <div className="col-span-2 bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                      <BatteryCharging className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                      Lithium & Rare Earths Strategic Index
                    </span>
                    <span className="text-sm font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {res.lithiumRareEarthsScore} / 100
                      {resourceRanks.lithiumRareEarths && (
                        <span className="ml-1.5 text-xs font-normal text-slate-500 dark:text-slate-400">
                          (#{resourceRanks.lithiumRareEarths})
                        </span>
                      )}
                    </span>
                  </div>

                  <div className="mt-2.5 w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-violet-600 dark:bg-violet-400 rounded-full"
                      style={{ width: `${Math.max(4, res.lithiumRareEarthsScore)}%` }}
                    />
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Lithium Reserves
                      </div>
                      <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {res.lithiumMt > 0 ? `${res.lithiumMt.toFixed(1)} Mt` : 'Minimal'}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Rare Earth Oxides
                      </div>
                      <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {res.rareEarthsMt > 0 ? `${res.rareEarthsMt.toFixed(1)} Mt` : 'Minimal'}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Primary Natural Endowments */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Strategic Natural Endowments
                </h3>
                <ul className="mt-3 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {res.primaryResources.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="text-slate-400 select-none">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {/* TAB 5: HISTORICAL TRENDS & 2030/2050 PROJECTIONS */}
          {activeTab === 'trends' &&
            (() => {
              const series = proj.series;
              const values = series.map((pt) =>
                trendMetric === 'gdp' ? pt.gdpBillions : pt.populationM
              );
              const maxVal = Math.max(...values, 0.1) * 1.12;
              const minVal = 0;

              const W = 500;
              const H = 205;
              const padL = 56;
              const padR = 16;
              const padT = 18;
              const padB = 30;
              const plotW = W - padL - padR;
              const plotH = H - padT - padB;

              const xForYear = (yr: number) => padL + ((yr - 2000) / (2050 - 2000)) * plotW;
              const yForVal = (val: number) =>
                padT + plotH - ((val - minVal) / (maxVal - minVal || 1)) * plotH;

              const histPoints = series.filter((pt) => pt.year <= 2026);
              const projPoints = series.filter((pt) => pt.year >= 2026);

              const toPath = (pts: typeof series) =>
                pts
                  .map((pt, i) => {
                    const x = xForYear(pt.year).toFixed(1);
                    const y = yForVal(
                      trendMetric === 'gdp' ? pt.gdpBillions : pt.populationM
                    ).toFixed(1);
                    return `${i === 0 ? 'M' : 'L'}${x},${y}`;
                  })
                  .join(' ');

              const histLine = toPath(histPoints);
              const projLine = toPath(projPoints);
              const histArea = `${histLine} L${xForYear(2026).toFixed(1)},${(padT + plotH).toFixed(
                1
              )} L${xForYear(2000).toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

              const activePoint =
                series.find((pt) => pt.year === selectedTrendYear) ?? series[series.length - 1];

              const delta2030 = proj.rank2026 - proj.rank2030;
              const delta2050 = proj.rank2026 - proj.rank2050;
              const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => maxVal * t);
              const strokeColor = trendMetric === 'gdp' ? '#2563EB' : '#0D9488';

              const renderRankDelta = (delta: number) => {
                if (delta > 0) {
                  return (
                    <span className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      ▲ +{delta} {delta === 1 ? 'rank' : 'ranks'}
                    </span>
                  );
                }
                if (delta < 0) {
                  return (
                    <span className="text-rose-700 dark:text-rose-400 font-semibold">
                      ▼ {delta} {delta === -1 ? 'rank' : 'ranks'}
                    </span>
                  );
                }
                return <span className="text-slate-500 dark:text-slate-400">No change</span>;
              };

              return (
                <>
                  {/* Header + Metric Switcher */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center gap-1.5">
                        <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                        Historical Growth & 2050 Time Machine
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        2000–2026 actual trajectory (solid) and 2030–2050 forecast (dashed).
                      </p>
                    </div>
                    <div
                      role="tablist"
                      aria-label="Trend chart metric"
                      className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={trendMetric === 'gdp'}
                        onClick={() => setTrendMetric('gdp')}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          trendMetric === 'gdp'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Nominal GDP
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={trendMetric === 'population'}
                        onClick={() => setTrendMetric('population')}
                        className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                          trendMetric === 'population'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Population
                      </button>
                    </div>
                  </div>

                  {/* Interactive Year Readout Bar */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 bg-slate-50/70 dark:bg-slate-950/60 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-slate-900 dark:text-slate-100">
                        {activePoint.year}
                      </span>
                      <span
                        className={`px-2 py-0.5 text-[10px] font-semibold rounded border ${
                          activePoint.isProjected
                            ? 'bg-violet-50 text-violet-800 border-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:border-violet-800'
                            : activePoint.year === 2026
                              ? 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800'
                              : 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700'
                        }`}
                      >
                        {activePoint.isProjected
                          ? 'Projected'
                          : activePoint.year === 2026
                            ? 'Current Snapshot'
                            : 'Historical'}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 font-mono tabular-nums">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">GDP: </span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {formatGdp(activePoint.gdpBillions)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">Pop: </span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {formatPopulation(activePoint.populationM)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* SVG Line Chart */}
                  <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-white dark:bg-slate-950/50">
                    <svg
                      viewBox={`0 0 ${W} ${H}`}
                      className="w-full h-auto block"
                      role="img"
                      aria-label={`${country.name} ${trendMetric} historical and projected chart 2000 to 2050`}
                    >
                      {/* Horizontal gridlines & Y ticks */}
                      {yTicks.map((val, i) => {
                        const y = yForVal(val);
                        return (
                          <g key={i}>
                            <line
                              x1={padL}
                              x2={W - padR}
                              y1={y}
                              y2={y}
                              className="stroke-slate-200 dark:stroke-slate-800"
                              strokeWidth="0.8"
                            />
                            <text
                              x={padL - 8}
                              y={y + 3}
                              textAnchor="end"
                              className="fill-slate-400 dark:fill-slate-500 font-mono text-[9.5px]"
                            >
                              {trendMetric === 'gdp'
                                ? formatGdp(val)
                                : formatPopulation(val)}
                            </text>
                          </g>
                        );
                      })}

                      {/* 2026 Today Vertical Reference Line */}
                      <line
                        x1={xForYear(2026)}
                        x2={xForYear(2026)}
                        y1={padT}
                        y2={padT + plotH}
                        className="stroke-slate-400 dark:stroke-slate-600"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={xForYear(2026)}
                        y={padT - 5}
                        textAnchor="middle"
                        className="fill-slate-500 dark:fill-slate-400 font-mono text-[9px] font-semibold"
                      >
                        2026
                      </text>

                      {/* Historical area fill */}
                      <path d={histArea} fill={strokeColor} fillOpacity="0.1" />

                      {/* Historical solid line */}
                      <path
                        d={histLine}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Projected dashed line */}
                      <path
                        d={projLine}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="2.2"
                        strokeDasharray="5 4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Interactive data points */}
                      {series.map((pt) => {
                        const cx = xForYear(pt.year);
                        const cy = yForVal(
                          trendMetric === 'gdp' ? pt.gdpBillions : pt.populationM
                        );
                        const isSelected = pt.year === activePoint.year;
                        return (
                          <g
                            key={pt.year}
                            className="cursor-pointer"
                            onMouseEnter={() => setSelectedTrendYear(pt.year)}
                            onClick={() => setSelectedTrendYear(pt.year)}
                          >
                            <circle cx={cx} cy={cy} r={11} fill="transparent" />
                            {isSelected && (
                              <circle
                                cx={cx}
                                cy={cy}
                                r={6.5}
                                fill={strokeColor}
                                fillOpacity="0.22"
                              />
                            )}
                            <circle
                              cx={cx}
                              cy={cy}
                              r={isSelected ? 4 : 3}
                              fill={pt.isProjected ? '#FFFFFF' : strokeColor}
                              stroke={strokeColor}
                              strokeWidth="1.8"
                            />
                          </g>
                        );
                      })}

                      {/* X-axis year labels */}
                      {[2000, 2010, 2020, 2030, 2040, 2050].map((yr) => (
                        <text
                          key={yr}
                          x={xForYear(yr)}
                          y={H - 8}
                          textAnchor="middle"
                          className="fill-slate-500 dark:fill-slate-400 font-mono text-[10px]"
                        >
                          {yr}
                        </text>
                      ))}
                    </svg>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-1">
                      <span>Hover or tap any year marker to inspect exact values</span>
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-3.5 h-0.5 inline-block"
                            style={{ backgroundColor: strokeColor }}
                          />
                          Historical
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="w-3.5 h-0.5 inline-block border-t-2 border-dashed"
                            style={{ borderColor: strokeColor }}
                          />
                          Projected
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* 2026 -> 2030 -> 2050 Global Economic Ranking Trajectory */}
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Projected Global GDP Ranking Trajectory
                    </h4>
                    <div className="mt-3 grid grid-cols-3 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                      <div className="bg-white dark:bg-slate-900 p-3.5">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          2026 Current
                        </div>
                        <div className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          #{proj.rank2026}
                        </div>
                        <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {formatGdp(country.gdpBillions)}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-400">Baseline rank</div>
                      </div>

                      <div className="bg-white dark:bg-slate-900 p-3.5">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          2030 Forecast
                        </div>
                        <div className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          #{proj.rank2030}
                        </div>
                        <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {formatGdp(proj.gdp2030Billions)}
                        </div>
                        <div className="mt-1 text-[11px] font-mono tabular-nums">
                          {renderRankDelta(delta2030)}
                        </div>
                      </div>

                      <div className="bg-white dark:bg-slate-900 p-3.5">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          2050 Forecast
                        </div>
                        <div className="mt-1 text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                          #{proj.rank2050}
                        </div>
                        <div className="mt-0.5 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                          {formatGdp(proj.gdp2050Billions)}
                        </div>
                        <div className="mt-1 text-[11px] font-mono tabular-nums">
                          {renderRankDelta(delta2050)}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Compound Annual Growth Velocity */}
                  <div className="grid grid-cols-2 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                    <div className="bg-white dark:bg-slate-900 p-3.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Historical GDP CAGR (2000–2026)
                      </div>
                      <div className="mt-1 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {proj.cagr2000to2026 >= 0 ? '+' : ''}
                        {proj.cagr2000to2026.toFixed(1)}% / yr
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-3.5">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        Projected GDP CAGR (2026–2050)
                      </div>
                      <div className="mt-1 text-base font-semibold font-mono tabular-nums text-blue-700 dark:text-blue-400">
                        {proj.cagr2026to2050 >= 0 ? '+' : ''}
                        {proj.cagr2026to2050.toFixed(1)}% / yr
                      </div>
                    </div>
                  </div>
                </>
              );
            })()}

          {/* TAB 6: MILITARY */}
          {activeTab === 'military' && (
            <>
              <div className="flex items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Military Capability Index
                  </div>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {country.militaryScore.toFixed(1)}
                    </span>
                    <span className="text-xs font-mono text-slate-400">/ 100</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 dark:text-slate-400">Global Firepower Rank</div>
                  <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    #{country.ranks.military} of {totalNations}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                {/* Active Personnel */}
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Users className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>Active Personnel</span>
                  </div>
                  <div className="mt-1.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {mil.activePersonnelK > 0
                      ? formatCount(mil.activePersonnelK * 1000)
                      : 'No standing army'}
                  </div>
                </div>

                {/* Defense Budget */}
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Wallet className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>Defense Budget</span>
                  </div>
                  <div className="mt-1.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatBudget(mil.defenseBudgetB)}
                    {mil.defenseBudgetB > 0 && (
                      <span className="text-xs font-normal text-slate-400"> / yr</span>
                    )}
                  </div>
                </div>

                {/* Total Tanks */}
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Shield className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>Total Tanks</span>
                  </div>
                  <div className="mt-1.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatCount(mil.tanks)}
                  </div>
                </div>

                {/* Naval Fleet */}
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Anchor className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>Naval Fleet</span>
                  </div>
                  <div className="mt-1.5 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {mil.navalFleet > 0 ? `${formatCount(mil.navalFleet)} vessels` : '0 vessels'}
                  </div>
                </div>

                {/* Total Aircraft + Split */}
                <div className="col-span-2 bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <Plane className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                      <span>Total Aircraft Fleet</span>
                    </div>
                    <span className="text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {formatCount(mil.aircraft.total)}
                    </span>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-3 text-xs">
                    <div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Fighters</div>
                      <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatCount(mil.aircraft.fighters)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Helicopters</div>
                      <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatCount(mil.aircraft.helicopters)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Transport</div>
                      <div className="mt-0.5 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {formatCount(mil.aircraft.transport)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Nuclear Weapons Status */}
                <div className="col-span-2 bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Atom className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" />
                    <span>Nuclear Weapons Status</span>
                  </div>
                  <span
                    className={`text-xs font-medium font-mono tabular-nums ${
                      mil.nuclearStatus === 'Confirmed'
                        ? 'text-rose-700 dark:text-rose-400 font-semibold'
                        : mil.nuclearStatus === 'NATO Sharing'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {nuclearLabel}
                  </span>
                </div>
              </div>
            </>
          )}

          {/* TAB 4: LEADERSHIP & WAR */}
          {activeTab === 'leadership' && (
            <>
              {/* Current Head of State / Government */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-5">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <Landmark className="w-4 h-4 text-slate-400 shrink-0" />
                  <span>Current Head of State / Government</span>
                </div>

                <div className="mt-3 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2">
                  <div>
                    <div className="text-xl font-bold text-slate-900 dark:text-slate-100">
                      {lead.leaderName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {lead.leaderTitle} · {country.name}
                    </div>
                  </div>
                  <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {lead.politicalSystem}
                  </div>
                </div>
              </div>

              {/* Conflict & War Status */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <AlertTriangle className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>Conflict & War Status</span>
                  </div>
                  <span
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md border ${getConflictBadgeClasses(
                      lead.conflictStatus
                    )}`}
                  >
                    {lead.conflictStatus}
                  </span>
                </div>

                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {lead.conflictSummary}
                </p>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Peace Rank</div>
                    <div className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      #{living.peaceSafetyRank} of {totalNations}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Nuclear Status</div>
                    <div className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                      {mil.nuclearStatus}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500 dark:text-slate-400">Defense Spend</div>
                    <div className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {formatBudget(mil.defenseBudgetB)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Security & Diplomatic Blocs */}
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Strategic Alliances & Blocs
                </h3>
                {alliances.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {alliances.map((bloc) => (
                      <button
                        key={bloc.id}
                        type="button"
                        onClick={() => {
                          onClose();
                          onSelectAlliance(bloc.id);
                        }}
                        className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-md hover:border-slate-400 transition-colors cursor-pointer"
                      >
                        <span
                          className="w-2 h-2 rounded-xs shrink-0"
                          style={{ backgroundColor: bloc.color }}
                        />
                        <span>{bloc.shortName}</span>
                        <span className="text-slate-400 font-normal">· {bloc.category}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Not a formal member of NATO, BRICS+, EU, G7, G20, QUAD, ASEAN, or Arab League.
                  </p>
                )}
              </div>
            </>
          )}

          {/* TAB 5: LIVING STANDARDS */}
          {activeTab === 'living' && (
            <>
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Living Standards & Quality of Life
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Health, education, civic safety, and affordability benchmarks across {totalNations} nations.
                </p>
              </div>

              <div className="space-y-5">
                {/* Life Expectancy */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                      <HeartPulse className="w-4 h-4 text-slate-400 shrink-0" />
                      Life Expectancy
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {living.lifeExpectancy.toFixed(1)} years
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 dark:bg-emerald-400 rounded-full"
                      style={{ width: `${lifeExpectancyPct}%` }}
                    />
                  </div>
                </div>

                {/* Healthcare Index */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                      <Stethoscope className="w-4 h-4 text-slate-400 shrink-0" />
                      Healthcare Index
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {living.healthcareIndex} / 100
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-sky-600 dark:bg-sky-400 rounded-full"
                      style={{ width: `${living.healthcareIndex}%` }}
                    />
                  </div>
                </div>

                {/* Education Index */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                      <GraduationCap className="w-4 h-4 text-slate-400 shrink-0" />
                      Education Index
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {living.educationIndex} / 100
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 dark:bg-indigo-400 rounded-full"
                      style={{ width: `${living.educationIndex}%` }}
                    />
                  </div>
                </div>

                {/* Global Peace & Safety Rank */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                      <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0" />
                      Global Peace & Safety Rank
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      #{living.peaceSafetyRank} of {totalNations} ({living.peaceSafetyScore}/100)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 dark:bg-blue-400 rounded-full"
                      style={{ width: `${living.peaceSafetyScore}%` }}
                    />
                  </div>
                </div>

                {/* Cost of Living Index */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="inline-flex items-center gap-2 font-medium text-slate-800 dark:text-slate-200">
                      <Coins className="w-4 h-4 text-slate-400 shrink-0" />
                      Cost of Living Index
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                      {living.costOfLivingIndex} · {getCostOfLivingLabel(living.costOfLivingIndex)}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-600 dark:bg-amber-400 rounded-full"
                      style={{ width: `${costBarPct}%` }}
                    />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Indexed against New York City = 100. Lower index indicates more affordable everyday expenses.
                  </p>
                </div>
              </div>

              {/* Prosperity Summary Strip */}
              <div className="pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Nominal GDP Per Capita</div>
                  <div className="mt-1 text-base font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatPerCapita(country.perCapitaUsd)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 dark:text-slate-400">Conflict Environment</div>
                  <div className="mt-1">
                    <span
                      className={`inline-block px-2 py-0.5 text-xs font-medium rounded border ${getConflictBadgeClasses(
                        lead.conflictStatus
                      )}`}
                    >
                      {lead.conflictStatus}
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Bottom Action Bar */}
        <div className="sticky bottom-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Exit
            </button>
            <button
              type="button"
              onClick={() => onToggleCompare(country.iso3)}
              disabled={!isCompared && !canAddCompare}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap ${
                isCompared
                  ? 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100'
                  : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-200'
              }`}
            >
              {isCompared ? (
                <>
                  <Check className="w-3.5 h-3.5" /> In Comparison
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" /> Compare
                </>
              )}
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (!isCompared && canAddCompare) {
                onToggleCompare(country.iso3);
              }
              onClose();
              onOpenCompareView();
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
          >
            Head-to-Head <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>
    </div>
  );
};
