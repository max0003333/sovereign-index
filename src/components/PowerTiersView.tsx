import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronRight,
  Crown,
  Globe2,
  Layers,
  Search,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import { ComputedCountry, Region } from '../types';
import { REGIONS } from '../data/countries';
import { computeGlobalImpactFootprint } from '../data/globalImpactData';
import { getGovStabilityTier } from '../data/globalIndicesData';
import {
  classifyPowerTier,
  computeStrategicPowerScore,
  getPrimaryStrategicPillar,
  POWER_TIER_MAP,
  POWER_TIERS,
  PowerTierId,
} from '../data/powerTiersData';
import { formatGdp, iso2ToFlag } from '../utils/metrics';

type TierFilter = 'all' | PowerTierId;

type SortField =
  | 'strategicScore'
  | 'name'
  | 'gdpBillions'
  | 'militaryScore'
  | 'softPowerScore'
  | 'globalImpactScore'
  | 'govStability';

interface PowerTierRow {
  country: ComputedCountry;
  tier: PowerTierId;
  strategicScore: number;
  strategicRank: number;
  globalImpactScore: number;
  govStabilityScore: number;
  strategicPillar: string;
}

interface PowerTiersViewProps {
  countries: ComputedCountry[];
  selectedRegion: Region | 'All';
  onRegionChange: (region: Region | 'All') => void;
  onSelectCountry: (country: ComputedCountry) => void;
  selectedIso3: string | null;
}

function formatGdpTrillions(gdpBillions: number): string {
  if (gdpBillions >= 1000) {
    return `$${(gdpBillions / 1000).toFixed(2)}T`;
  }
  return formatGdp(gdpBillions);
}

const TIER_ICONS: Record<PowerTierId, React.ComponentType<{ className?: string }>> = {
  superpower: Crown,
  greatPower: Shield,
  middleRegional: Globe2,
  emergingDeveloping: Sparkles,
};

export const PowerTiersView: React.FC<PowerTiersViewProps> = ({
  countries,
  selectedRegion,
  onRegionChange,
  onSelectCountry,
  selectedIso3,
}) => {
  const [activeTier, setActiveTier] = useState<TierFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('strategicScore');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [visibleLimit, setVisibleLimit] = useState<number>(40);

  // Precompute Power Tier, Strategic Scale Score, Global Impact Score, and Strategic Pillar for all 197 nations
  const enrichedRows = useMemo<PowerTierRow[]>(() => {
    const base = countries.map((country) => {
      const tier = classifyPowerTier(country);
      const impact = computeGlobalImpactFootprint(country, countries);
      const strategicScore = computeStrategicPowerScore(country, impact.globalImpactScore);
      const strategicPillar = getPrimaryStrategicPillar(country, tier, impact);
      return {
        country,
        tier,
        strategicScore,
        strategicRank: 0,
        globalImpactScore: impact.globalImpactScore,
        govStabilityScore: country.globalIndices.govStability.score,
        strategicPillar,
      };
    });

    // Assign global strategic hierarchy rank (1..197) honoring Tier -> Strategic Scale Score
    const ordered = [...base].sort((a, b) => {
      const tierDiff = POWER_TIER_MAP[a.tier].rankOrder - POWER_TIER_MAP[b.tier].rankOrder;
      if (tierDiff !== 0) return tierDiff;
      if (b.strategicScore !== a.strategicScore) return b.strategicScore - a.strategicScore;
      return b.country.gdpBillions - a.country.gdpBillions;
    });
    ordered.forEach((row, index) => {
      row.strategicRank = index + 1;
    });

    return base;
  }, [countries]);

  const totalWorldGdp = useMemo(
    () => countries.reduce((sum, c) => sum + c.gdpBillions, 0),
    [countries]
  );

  // Summary metrics per tier (computed across all 197 nations so cards always reflect the full hierarchy)
  const tierSummaries = useMemo(() => {
    const grouped: Record<PowerTierId, PowerTierRow[]> = {
      superpower: [],
      greatPower: [],
      middleRegional: [],
      emergingDeveloping: [],
    };
    enrichedRows.forEach((row) => {
      grouped[row.tier].push(row);
    });
    (Object.keys(grouped) as PowerTierId[]).forEach((id) => {
      grouped[id].sort((a, b) => b.strategicScore - a.strategicScore);
    });

    return POWER_TIERS.map((meta) => {
      const members = grouped[meta.id];
      const combinedGdp = members.reduce((sum, r) => sum + r.country.gdpBillions, 0);
      const gdpSharePct = totalWorldGdp > 0 ? (combinedGdp / totalWorldGdp) * 100 : 0;
      const avgImpact =
        members.length > 0
          ? members.reduce((sum, r) => sum + r.globalImpactScore, 0) / members.length
          : 0;
      return {
        meta,
        count: members.length,
        combinedGdp,
        gdpSharePct,
        avgImpact,
        flagship: members.slice(0, 6),
      };
    });
  }, [enrichedRows, totalWorldGdp]);

  const tierCountMap = useMemo(() => {
    const map: Record<PowerTierId, number> = {
      superpower: 0,
      greatPower: 0,
      middleRegional: 0,
      emergingDeveloping: 0,
    };
    tierSummaries.forEach((s) => {
      map[s.meta.id] = s.count;
    });
    return map;
  }, [tierSummaries]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = enrichedRows.filter((row) => {
      if (activeTier !== 'all' && row.tier !== activeTier) return false;
      if (selectedRegion !== 'All' && row.country.region !== selectedRegion) return false;
      if (q) {
        const tierLabel = POWER_TIER_MAP[row.tier].label.toLowerCase();
        const matches =
          row.country.name.toLowerCase().includes(q) ||
          row.country.iso3.toLowerCase().includes(q) ||
          row.country.region.toLowerCase().includes(q) ||
          row.strategicPillar.toLowerCase().includes(q) ||
          tierLabel.includes(q);
        if (!matches) return false;
      }
      return true;
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortField === 'name') {
        const cmp = a.country.name.localeCompare(b.country.name);
        return sortDir === 'asc' ? cmp : -cmp;
      }

      let aVal = 0;
      let bVal = 0;
      if (sortField === 'strategicScore') {
        const tierDiff =
          POWER_TIER_MAP[a.tier].rankOrder - POWER_TIER_MAP[b.tier].rankOrder;
        if (tierDiff !== 0) {
          return sortDir === 'desc' ? tierDiff : -tierDiff;
        }
        aVal = a.strategicScore;
        bVal = b.strategicScore;
      } else if (sortField === 'gdpBillions') {
        aVal = a.country.gdpBillions;
        bVal = b.country.gdpBillions;
      } else if (sortField === 'militaryScore') {
        aVal = a.country.militaryScore;
        bVal = b.country.militaryScore;
      } else if (sortField === 'softPowerScore') {
        aVal = a.country.softPowerScore;
        bVal = b.country.softPowerScore;
      } else if (sortField === 'globalImpactScore') {
        aVal = a.globalImpactScore;
        bVal = b.globalImpactScore;
      } else if (sortField === 'govStability') {
        aVal = a.govStabilityScore;
        bVal = b.govStabilityScore;
      }

      if (aVal !== bVal) {
        return sortDir === 'desc' ? bVal - aVal : aVal - bVal;
      }
      return b.strategicScore - a.strategicScore;
    });

    return sorted;
  }, [enrichedRows, activeTier, selectedRegion, searchQuery, sortField, sortDir]);

  const displayedRows = useMemo(() => {
    if (activeTier !== 'all' && activeTier !== 'emergingDeveloping') {
      return filteredAndSorted;
    }
    return filteredAndSorted.slice(0, visibleLimit);
  }, [filteredAndSorted, activeTier, visibleLimit]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  };

  const handleSelectTier = (tier: TierFilter) => {
    setActiveTier(tier);
    setVisibleLimit(40);
  };

  const handleToggleCardTier = (tierId: PowerTierId) => {
    setActiveTier((prev) => (prev === tierId ? 'all' : tierId));
    setVisibleLimit(40);
  };

  const hasActiveFilters =
    activeTier !== 'all' || selectedRegion !== 'All' || searchQuery.trim().length > 0;

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3 h-3 text-slate-400 shrink-0" />;
    }
    return sortDir === 'desc' ? (
      <ArrowDown className="w-3 h-3 text-blue-700 dark:text-blue-400 shrink-0" />
    ) : (
      <ArrowUp className="w-3 h-3 text-blue-700 dark:text-blue-400 shrink-0" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
              <Layers className="w-3.5 h-3.5 shrink-0" />
              Global Power Hierarchy · {countries.length} Sovereign Nations
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Power Tiers
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Every nation classified across four strategic power tiers weighted by Strategic Scale (GDP, military strength, global impact, population, soft power, and government stability). Click any row to open its full Country Profile.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="relative flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleLimit(40);
                }}
                placeholder="Search country or strategic pillar..."
                className="w-full sm:w-64 pl-8 pr-8 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <select
              aria-label="Filter by region"
              value={selectedRegion}
              onChange={(e) => {
                onRegionChange(e.target.value as Region | 'All');
                setVisibleLimit(40);
              }}
              className="px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-700 dark:text-slate-200 focus:outline-none focus:border-blue-600 dark:focus:border-blue-400 cursor-pointer"
            >
              <option value="All">All Regions</option>
              {REGIONS.map((region) => (
                <option key={region} value={region}>
                  {region}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* 4 Interactive Tier Summary Cards */}
      <section aria-label="Power tier summary cards" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {tierSummaries.map(({ meta, count, combinedGdp, gdpSharePct, avgImpact, flagship }) => {
          const isSelected = activeTier === meta.id;
          const Icon = TIER_ICONS[meta.id];
          return (
            <button
              key={meta.id}
              type="button"
              onClick={() => handleToggleCardTier(meta.id)}
              aria-pressed={isSelected}
              className={`text-left bg-white dark:bg-slate-900 border rounded-xl p-4 sm:p-5 transition-colors flex flex-col justify-between gap-4 cursor-pointer ${
                isSelected
                  ? meta.cardBorderActiveClasses
                  : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${meta.accentTextClasses}`} />
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                      {meta.label}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 text-xs font-mono font-semibold tabular-nums rounded-md border shrink-0 ${meta.badgeClasses}`}
                  >
                    {count}
                  </span>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {meta.tagline}
                </p>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      Combined GDP
                    </div>
                    <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                      {formatGdpTrillions(combinedGdp)}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {gdpSharePct.toFixed(1)}% of world
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                      Avg Impact
                    </div>
                    <div className="text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                      {avgImpact.toFixed(1)}
                      <span className="text-[11px] font-normal text-slate-400"> / 100</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${meta.barClasses}`}
                        style={{ width: `${Math.min(100, Math.round(avgImpact))}%` }}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 flex-wrap">
                    {flagship.map((item) => (
                      <span
                        key={item.country.iso3}
                        title={item.country.name}
                        className="text-base leading-none"
                      >
                        {iso2ToFlag(item.country.iso2)}
                      </span>
                    ))}
                    {count > flagship.length && (
                      <span className="text-[11px] font-mono tabular-nums text-slate-400 ml-0.5">
                        +{count - flagship.length}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-medium whitespace-nowrap ${
                      isSelected ? meta.accentTextClasses : 'text-slate-400'
                    }`}
                  >
                    {isSelected ? 'Filtered ✓' : 'Filter tier'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Filter Pills + Structured Table Card */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {/* Tier Filter Pills Bar */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Filter table by power tier"
            className="flex items-center gap-1.5 flex-wrap"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTier === 'all'}
              onClick={() => handleSelectTier('all')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTier === 'all'
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
              }`}
            >
              <span>All Nations</span>
              <span
                className={`font-mono tabular-nums text-[11px] px-1.5 py-0.2 rounded ${
                  activeTier === 'all'
                    ? 'bg-white/15 dark:bg-slate-900/15'
                    : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                }`}
              >
                {countries.length}
              </span>
            </button>

            {POWER_TIERS.map((tier) => {
              const active = activeTier === tier.id;
              return (
                <button
                  key={tier.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectTier(tier.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? tier.activePillClasses
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500'
                  }`}
                >
                  <span>{tier.label}</span>
                  <span
                    className={`font-mono tabular-nums text-[11px] px-1.5 py-0.2 rounded ${
                      active
                        ? 'bg-white/20 dark:bg-black/20'
                        : 'bg-slate-200/70 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {tierCountMap[tier.id]}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 shrink-0">
            <span className="font-mono tabular-nums">
              Showing {displayedRows.length} of {filteredAndSorted.length}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setActiveTier('all');
                  onRegionChange('All');
                  setSearchQuery('');
                  setVisibleLimit(40);
                }}
                className="text-blue-700 dark:text-blue-400 hover:underline font-medium whitespace-nowrap cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>
        </div>

        {/* Clean Structured Hierarchy Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1090px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/60 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <th className="py-3 pl-4 sm:pl-5 pr-2 w-14">Rank</th>
                <th className="py-3 px-3 min-w-[200px]">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
                  >
                    <span>Country</span>
                    {renderSortIcon('name')}
                  </button>
                </th>
                <th className="py-3 px-3 whitespace-nowrap">Power Tier</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('strategicScore')}
                    title="Strategic Scale Score: 28% GDP · 24% Military · 18% Global Impact · 15% Population · 8% Soft Power · 7% Gov Stability"
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer ml-auto"
                  >
                    <span>Composite</span>
                    {renderSortIcon('strategicScore')}
                  </button>
                </th>
                <th className="py-3 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('gdpBillions')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer ml-auto"
                  >
                    <span>Nominal GDP</span>
                    {renderSortIcon('gdpBillions')}
                  </button>
                </th>
                <th className="py-3 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('militaryScore')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer ml-auto"
                  >
                    <span>Military</span>
                    {renderSortIcon('militaryScore')}
                  </button>
                </th>
                <th className="py-3 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('softPowerScore')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer ml-auto"
                  >
                    <span>Soft Power</span>
                    {renderSortIcon('softPowerScore')}
                  </button>
                </th>
                <th className="py-3 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('globalImpactScore')}
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer ml-auto"
                  >
                    <span>Global Impact</span>
                    {renderSortIcon('globalImpactScore')}
                  </button>
                </th>
                <th className="py-3 px-3 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSort('govStability')}
                    title="Government Stability & Political Resilience Index (0–100)"
                    className="inline-flex items-center justify-end gap-1 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer ml-auto"
                  >
                    <span>Gov Stability</span>
                    {renderSortIcon('govStability')}
                  </button>
                </th>
                <th className="py-3 pl-3 pr-4 sm:pr-5 min-w-[220px]">
                  Primary Strategic Pillar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {displayedRows.map((row) => {
                const {
                  country,
                  tier,
                  strategicScore,
                  strategicRank,
                  globalImpactScore,
                  govStabilityScore,
                  strategicPillar,
                } = row;
                const tierMeta = POWER_TIER_MAP[tier];
                const stabilityMeta = getGovStabilityTier(govStabilityScore);
                const isSelected = selectedIso3 === country.iso3;
                const isIndiaHighlight = country.iso3 === 'IND';

                return (
                  <tr
                    key={country.iso3}
                    onClick={() => onSelectCountry(country)}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectCountry(country);
                      }
                    }}
                    className={`group transition-colors cursor-pointer focus:outline-none focus-visible:bg-blue-50/70 dark:focus-visible:bg-blue-950/40 ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/30'
                        : isIndiaHighlight
                        ? 'bg-blue-50/55 dark:bg-blue-950/25 ring-1 ring-inset ring-blue-300/80 dark:ring-blue-700/70 hover:bg-blue-50/90 dark:hover:bg-blue-950/40'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    {/* Rank */}
                    <td
                      className={`py-3 pl-4 sm:pl-5 pr-2 font-mono text-xs font-semibold tabular-nums ${
                        isIndiaHighlight
                          ? 'text-blue-700 dark:text-blue-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      #{strategicRank}
                    </td>

                    {/* Flag & Name */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-lg leading-none shrink-0" aria-hidden="true">
                          {iso2ToFlag(country.iso2)}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors truncate">
                              {country.name}
                            </span>
                            {isIndiaHighlight && (
                              <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold rounded bg-amber-100/90 dark:bg-amber-950/70 text-amber-900 dark:text-amber-300 border border-amber-300/80 dark:border-amber-700/80 whitespace-nowrap shrink-0">
                                Top Rising Power
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {country.region}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Color-Coded Power Tier Badge */}
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-md border ${tierMeta.badgeClasses}`}
                      >
                        {tierMeta.shortLabel}
                      </span>
                    </td>

                    {/* Composite Strategic Scale Score */}
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex flex-col items-end gap-1">
                        <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                          {strategicScore.toFixed(1)}
                        </span>
                        <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${tierMeta.barClasses}`}
                            style={{ width: `${Math.min(100, Math.round(strategicScore))}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Nominal GDP */}
                    <td className="py-3 px-3 text-right font-mono text-xs font-medium tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                      {formatGdpTrillions(country.gdpBillions)}
                    </td>

                    {/* Military Score */}
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {country.militaryScore.toFixed(1)}
                    </td>

                    {/* Soft Power Score */}
                    <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {country.softPowerScore.toFixed(1)}
                    </td>

                    {/* Global Impact Score */}
                    <td className="py-3 px-3 text-right">
                      <span className="inline-flex items-center justify-end font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                        {globalImpactScore}
                        <span className="text-[10px] font-normal text-slate-400 ml-0.5">/100</span>
                      </span>
                    </td>

                    {/* Government Stability Badge */}
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <span
                        title={`Government Stability Rank #${country.globalIndexRanks.govStability} of 197`}
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded-md border ${stabilityMeta.badgeClasses}`}
                      >
                        <span className="font-mono font-semibold tabular-nums">
                          {govStabilityScore.toFixed(0)}
                        </span>
                        <span>{stabilityMeta.label}</span>
                      </span>
                    </td>

                    {/* Primary Strategic Pillar */}
                    <td className="py-3 pl-3 pr-4 sm:pr-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {strategicPillar}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-blue-700 dark:group-hover:text-blue-400 shrink-0 transition-colors" />
                      </div>
                    </td>
                  </tr>
                );
              })}

              {displayedRows.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-12 px-6 text-center">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      No nations match your current filters
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      Try clearing your search query or switching back to All Nations.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTier('all');
                        onRegionChange('All');
                        setSearchQuery('');
                      }}
                      className="mt-3 inline-flex items-center px-3.5 py-2 text-xs font-medium text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Expand / Show All Footer */}
        {displayedRows.length < filteredAndSorted.length && (
          <div className="px-4 sm:px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              Showing {displayedRows.length} of {filteredAndSorted.length} nations
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 50)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-400 dark:hover:border-slate-500 transition-colors cursor-pointer"
              >
                Load 50 More
              </button>
              <button
                type="button"
                onClick={() => setVisibleLimit(filteredAndSorted.length)}
                className="px-3.5 py-1.5 text-xs font-medium text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Show All ({filteredAndSorted.length})
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
