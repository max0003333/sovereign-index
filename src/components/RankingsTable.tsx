import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Check, Layers, Plus, Search, X } from 'lucide-react';
import {
  AllianceId,
  ComputedCountry,
  ConflictStatus,
  GlobalIndexCategory,
  GlobalIndexKey,
  InfluenceType,
  Region,
} from '../types';
import { INFLUENCE_TYPES, REGIONS } from '../data/countries';
import { ALLIANCE_MAP, ALLIANCES } from '../data/alliances';
import { CONFLICT_COLORS, CONFLICT_STATUSES } from '../data/countryProfiles';
import { getLgbtqBadgeClasses } from '../data/demographicsData';
import {
  getGovStabilityTier,
  GLOBAL_INDEX_CATEGORIES,
  GLOBAL_INDEX_KEYS,
  GLOBAL_INDEX_META,
  GovStabilityTierId,
} from '../data/globalIndicesData';
import { getTerrorismBarColorClass } from '../data/securityWatchlistData';
import {
  formatGdp,
  formatPerCapita,
  formatPopulation,
  getConflictBadgeClasses,
  iso2ToFlag,
} from '../utils/metrics';

type TableMode = 'power' | 'demographics' | 'indices';

type SortField =
  | 'overallStrength'
  | 'name'
  | 'gdpBillions'
  | 'perCapitaUsd'
  | 'militaryScore'
  | 'softPowerScore'
  | 'populationM'
  | 'medianAge'
  | 'singleAdultPct'
  | 'urbanPct'
  | 'lgbtqEqualityScore'
  | GlobalIndexKey;

interface RankingsTableProps {
  countries: ComputedCountry[];
  selectedRegion: Region | 'All';
  onRegionChange: (region: Region | 'All') => void;
  selectedAlliance: AllianceId | 'All';
  onAllianceChange: (alliance: AllianceId | 'All') => void;
  selectedConflict: ConflictStatus | 'All';
  onConflictChange: (status: ConflictStatus | 'All') => void;
  selectedInfluence: InfluenceType | 'All';
  onInfluenceChange: (influence: InfluenceType | 'All') => void;
  compareIsos: string[];
  onToggleCompare: (iso3: string) => void;
  onSelectCountry: (country: ComputedCountry) => void;
  selectedIso3: string | null;
  compactLimit?: number;
  onViewAllClick?: () => void;
}

export const RankingsTable: React.FC<RankingsTableProps> = ({
  countries,
  selectedRegion,
  onRegionChange,
  selectedAlliance,
  onAllianceChange,
  selectedConflict,
  onConflictChange,
  selectedInfluence,
  onInfluenceChange,
  compareIsos,
  onToggleCompare,
  onSelectCountry,
  selectedIso3,
  compactLimit,
  onViewAllClick,
}) => {
  const [tableMode, setTableMode] = useState<TableMode>('power');
  const [activeIndexCategory, setActiveIndexCategory] = useState<GlobalIndexCategory>('humanSocial');
  const [selectedStabilityTier, setSelectedStabilityTier] = useState<GovStabilityTierId | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('overallStrength');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [pageSize, setPageSize] = useState<number>(compactLimit ?? 30);

  const activeCategoryMeta = useMemo(
    () =>
      GLOBAL_INDEX_CATEGORIES.find((cat) => cat.id === activeIndexCategory) ??
      GLOBAL_INDEX_CATEGORIES[0],
    [activeIndexCategory]
  );

  const handleModeSwitch = (nextMode: TableMode) => {
    setTableMode(nextMode);
    if (nextMode === 'demographics') {
      if (
        !['populationM', 'medianAge', 'singleAdultPct', 'urbanPct', 'lgbtqEqualityScore', 'name'].includes(
          sortField
        )
      ) {
        setSortField('singleAdultPct');
        setSortDir('desc');
      }
    } else if (nextMode === 'indices') {
      if (!activeCategoryMeta.indices.includes(sortField as GlobalIndexKey) && sortField !== 'name') {
        setSortField(activeCategoryMeta.indices[0]);
        setSortDir('desc');
      }
    } else {
      if (
        ![
          'overallStrength',
          'gdpBillions',
          'perCapitaUsd',
          'militaryScore',
          'softPowerScore',
          'govStability',
          'terrorismImpact',
          'name',
        ].includes(sortField)
      ) {
        setSortField('overallStrength');
        setSortDir('desc');
      }
    }
  };

  const handleCategorySwitch = (catId: GlobalIndexCategory) => {
    setActiveIndexCategory(catId);
    const cat = GLOBAL_INDEX_CATEGORIES.find((c) => c.id === catId);
    if (cat && !cat.indices.includes(sortField as GlobalIndexKey)) {
      setSortField(cat.indices[0]);
      setSortDir('desc');
    }
  };

  const handleDirectIndexSelect = (idxKey: GlobalIndexKey) => {
    const meta = GLOBAL_INDEX_META[idxKey];
    setTableMode('indices');
    setActiveIndexCategory(meta.category);
    setSortField(idxKey);
    setSortDir('desc');
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortField(field);
      setSortDir(field === 'name' ? 'asc' : 'desc');
    }
  };

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const allianceMembers =
      selectedAlliance !== 'All' ? new Set(ALLIANCE_MAP[selectedAlliance].members) : null;

    const filtered = countries.filter((c) => {
      if (selectedRegion !== 'All' && c.region !== selectedRegion) return false;
      if (allianceMembers && !allianceMembers.has(c.iso3)) return false;
      if (selectedConflict !== 'All' && c.leadership.conflictStatus !== selectedConflict) return false;
      if (selectedInfluence !== 'All' && c.influenceType !== selectedInfluence) return false;
      if (
        selectedStabilityTier !== 'All' &&
        getGovStabilityTier(c.globalIndices.govStability.score).id !== selectedStabilityTier
      ) {
        return false;
      }
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.capital.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q) ||
        c.leadership.leaderName.toLowerCase().includes(q) ||
        c.influenceType.toLowerCase().includes(q)
      );
    });

    const getNumericVal = (c: ComputedCountry, field: Exclude<SortField, 'name'>): number => {
      if ((GLOBAL_INDEX_KEYS as string[]).includes(field)) {
        return c.globalIndices[field as GlobalIndexKey].score;
      }
      switch (field) {
        case 'medianAge':
          return c.demographics.medianAge;
        case 'singleAdultPct':
          return c.demographics.singleAdultPct;
        case 'urbanPct':
          return c.demographics.urbanPct;
        case 'lgbtqEqualityScore':
          return c.demographics.lgbtqEqualityScore;
        case 'overallStrength':
          return c.overallStrength;
        case 'gdpBillions':
          return c.gdpBillions;
        case 'perCapitaUsd':
          return c.perCapitaUsd;
        case 'militaryScore':
          return c.militaryScore;
        case 'softPowerScore':
          return c.softPowerScore;
        case 'populationM':
          return c.populationM;
        default:
          return c.overallStrength;
      }
    };

    return [...filtered].sort((a, b) => {
      const mul = sortDir === 'desc' ? -1 : 1;
      if (sortField === 'name') {
        return a.name.localeCompare(b.name) * mul;
      }
      return (getNumericVal(a, sortField) - getNumericVal(b, sortField)) * mul;
    });
  }, [
    countries,
    searchQuery,
    selectedRegion,
    selectedAlliance,
    selectedConflict,
    selectedInfluence,
    selectedStabilityTier,
    sortField,
    sortDir,
  ]);

  const effectiveLimit = compactLimit ?? pageSize;
  const displayedRows = filteredAndSorted.slice(0, effectiveLimit);
  const hasFilters =
    searchQuery.trim() !== '' ||
    selectedRegion !== 'All' ||
    selectedAlliance !== 'All' ||
    selectedConflict !== 'All' ||
    selectedInfluence !== 'All' ||
    selectedStabilityTier !== 'All';

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedStabilityTier('All');
    onRegionChange('All');
    onAllianceChange('All');
    onConflictChange('All');
    onInfluenceChange('All');
  };

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />;
    }
    return sortDir === 'desc' ? (
      <ArrowDown className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
    ) : (
      <ArrowUp className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
    );
  };

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      {/* Table Header & Filter Bar */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Global Sovereign Rankings
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Showing {displayedRows.length} of {filteredAndSorted.length} matching nations ({countries.length} total)
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Rankings table columns"
              className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tableMode === 'power'}
                onClick={() => handleModeSwitch('power')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tableMode === 'power'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Core Power
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tableMode === 'demographics'}
                onClick={() => handleModeSwitch('demographics')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tableMode === 'demographics'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Demographics &amp; Society
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tableMode === 'indices'}
                onClick={() => handleModeSwitch('indices')}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tableMode === 'indices'
                    ? 'bg-blue-700 dark:bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>Global Indices ({GLOBAL_INDEX_KEYS.length})</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country, capital, ISO..."
                aria-label="Search countries"
                className="w-full pl-9 pr-8 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Region Dropdown */}
            <select
              value={selectedRegion}
              onChange={(e) => onRegionChange(e.target.value as Region | 'All')}
              aria-label="Filter by region"
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 cursor-pointer"
            >
              <option value="All">All Regions</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>

            {/* Alliance Dropdown */}
            <select
              value={selectedAlliance}
              onChange={(e) => onAllianceChange(e.target.value as AllianceId | 'All')}
              aria-label="Filter by global alliance"
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 cursor-pointer"
            >
              <option value="All">All Alliances</option>
              {ALLIANCES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.shortName} ({a.members.length})
                </option>
              ))}
            </select>

            {/* Influence Type Dropdown */}
            <select
              value={selectedInfluence}
              onChange={(e) => onInfluenceChange(e.target.value as InfluenceType | 'All')}
              aria-label="Filter by influence type"
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 cursor-pointer"
            >
              <option value="All">All Influence Types</option>
              {INFLUENCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            {/* Government Stability Filter Dropdown */}
            <select
              value={selectedStabilityTier}
              onChange={(e) =>
                setSelectedStabilityTier(e.target.value as GovStabilityTierId | 'All')
              }
              aria-label="Filter by government stability"
              className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 cursor-pointer"
            >
              <option value="All">All Gov Stability</option>
              <option value="veryStable">Very Stable (82+)</option>
              <option value="stable">Stable (68–81)</option>
              <option value="moderate">Moderate (50–67)</option>
              <option value="fragile">Fragile (&lt;50)</option>
            </select>

            {hasFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Conflict Status Filter Pills */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
            Conflict Status:
          </span>
          <button
            type="button"
            onClick={() => onConflictChange('All')}
            className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedConflict === 'All'
                ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
            }`}
          >
            All
          </button>
          {CONFLICT_STATUSES.map((status) => {
            const active = selectedConflict === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => onConflictChange(active ? 'All' : status)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? getConflictBadgeClasses(status)
                    : 'bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-xs shrink-0"
                  style={{ backgroundColor: CONFLICT_COLORS[status] }}
                />
                <span>{status}</span>
              </button>
            );
          })}
        </div>

        {/* Global Indices Category & Quick Index Switcher */}
        {tableMode === 'indices' && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                Index Category:
              </span>
              {GLOBAL_INDEX_CATEGORIES.map((cat) => {
                const active = activeIndexCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategorySwitch(cat.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                        : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label
                htmlFor="rankings-global-index-jump"
                className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap"
              >
                Rank by:
              </label>
              <select
                id="rankings-global-index-jump"
                value={
                  (GLOBAL_INDEX_KEYS as string[]).includes(sortField)
                    ? sortField
                    : activeCategoryMeta.indices[0]
                }
                onChange={(e) => handleDirectIndexSelect(e.target.value as GlobalIndexKey)}
                className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer"
              >
                {GLOBAL_INDEX_CATEGORIES.map((cat) => (
                  <optgroup key={cat.id} label={cat.label}>
                    {cat.indices.map((idxKey) => (
                      <option key={idxKey} value={idxKey}>
                        {GLOBAL_INDEX_META[idxKey].label}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Data Table */}
      {displayedRows.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
            No countries match your current filters
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Try adjusting your search query, region, or influence archetype filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 px-4 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 pl-5 pr-2 w-12 font-mono">#</th>
                <th className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('name')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap"
                  >
                    Country {renderSortIcon('name')}
                  </button>
                </th>
                {tableMode === 'power' ? (
                  <>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('gdpBillions')}
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Nominal GDP {renderSortIcon('gdpBillions')}
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('perCapitaUsd')}
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Per Capita {renderSortIcon('perCapitaUsd')}
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('militaryScore')}
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Military {renderSortIcon('militaryScore')}
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('softPowerScore')}
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Soft Power {renderSortIcon('softPowerScore')}
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('govStability')}
                        title="Government Stability & Political Resilience Index (0–100)"
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Gov Stability {renderSortIcon('govStability')}
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('terrorismImpact')}
                        title="Global Terrorism Index Impact Score (0–100, higher = greater impact)"
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Terrorism {renderSortIcon('terrorismImpact')}
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('overallStrength')}
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Strength {renderSortIcon('overallStrength')}
                      </button>
                    </th>
                    <th className="py-3 px-3 hidden lg:table-cell whitespace-nowrap">Influence Type</th>
                    <th className="py-3 px-3 hidden xl:table-cell whitespace-nowrap">Status</th>
                  </>
                ) : tableMode === 'demographics' ? (
                  <>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('populationM')}
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Population {renderSortIcon('populationM')}
                      </button>
                    </th>
                    <th className="py-3 px-3 whitespace-nowrap">Male / Female</th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('medianAge')}
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Median Age {renderSortIcon('medianAge')}
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleSort('singleAdultPct')}
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Single Adults {renderSortIcon('singleAdultPct')}
                      </button>
                    </th>
                    <th className="py-3 px-3 text-right hidden md:table-cell">
                      <button
                        type="button"
                        onClick={() => handleSort('urbanPct')}
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Urban % {renderSortIcon('urbanPct')}
                      </button>
                    </th>
                    <th className="py-3 px-3 hidden lg:table-cell">
                      <button
                        type="button"
                        onClick={() => handleSort('lgbtqEqualityScore')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap"
                      >
                        LGBTQ+ Legal &amp; Equality {renderSortIcon('lgbtqEqualityScore')}
                      </button>
                    </th>
                  </>
                ) : (
                  <>
                    {activeCategoryMeta.indices.map((idxKey) => {
                      const meta = GLOBAL_INDEX_META[idxKey];
                      return (
                        <th key={idxKey} className="py-3 px-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleSort(idxKey)}
                            className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                            title={`${meta.label} (${meta.source})`}
                          >
                            {meta.shortLabel} {renderSortIcon(idxKey)}
                          </button>
                        </th>
                      );
                    })}
                    <th className="py-3 px-3 text-right hidden lg:table-cell">
                      <button
                        type="button"
                        onClick={() => handleSort('overallStrength')}
                        className="inline-flex items-center justify-end gap-1.5 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer whitespace-nowrap ml-auto"
                      >
                        Overall Power {renderSortIcon('overallStrength')}
                      </button>
                    </th>
                  </>
                )}
                <th className="py-3 pl-2 pr-5 text-right w-24 whitespace-nowrap">Compare</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
              {displayedRows.map((c, index) => {
                const isCompared = compareIsos.includes(c.iso3);
                const isSelected = selectedIso3 === c.iso3;
                const displayRank =
                  tableMode === 'power' &&
                  sortField === 'overallStrength' &&
                  sortDir === 'desc' &&
                  !hasFilters
                    ? c.ranks.overall
                    : tableMode === 'indices' &&
                        (GLOBAL_INDEX_KEYS as string[]).includes(sortField) &&
                        sortDir === 'desc' &&
                        !hasFilters
                      ? c.globalIndexRanks[sortField as GlobalIndexKey]
                      : index + 1;

                return (
                  <tr
                    key={c.iso3}
                    onClick={() => onSelectCountry(c)}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-3 pl-5 pr-2 font-mono text-xs tabular-nums text-slate-400 dark:text-slate-500">
                      {displayRank}
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5 min-w-[165px]">
                        <span className="text-base leading-none shrink-0" aria-hidden="true">
                          {iso2ToFlag(c.iso2)}
                        </span>
                        <div className="min-w-0">
                          <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                            {c.name}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {c.region} · Pop. {formatPopulation(c.populationM)}
                          </div>
                        </div>
                      </div>
                    </td>

                    {tableMode === 'power' ? (
                      <>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                            {formatGdp(c.gdpBillions)}
                          </div>
                          <div
                            className={`font-mono text-[11px] tabular-nums ${
                              c.gdpGrowth >= 0
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {c.gdpGrowth >= 0 ? '+' : ''}
                            {c.gdpGrowth.toFixed(1)}%
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          {formatPerCapita(c.perCapitaUsd)}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex flex-col items-end gap-1">
                            <span className="font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
                              {c.militaryScore.toFixed(1)}
                            </span>
                            <div className="w-14 h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-rose-600 dark:bg-rose-500"
                                style={{ width: `${Math.min(100, c.militaryScore)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex flex-col items-end gap-1">
                            <span className="font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
                              {c.softPowerScore.toFixed(1)}
                            </span>
                            <div className="w-14 h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-violet-600 dark:bg-violet-400"
                                style={{ width: `${Math.min(100, c.softPowerScore)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          {(() => {
                            const stabScore = c.globalIndices.govStability.score;
                            const stabMeta = getGovStabilityTier(stabScore);
                            return (
                              <div className="inline-flex flex-col items-end gap-1">
                                <span className="font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
                                  {stabScore.toFixed(1)}
                                </span>
                                <div className="w-14 h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full ${stabMeta.barClasses}`}
                                    style={{ width: `${Math.min(100, stabScore)}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })()}
                        </td>
                        <td
                          className="py-3 px-3 text-right whitespace-nowrap"
                          title={`GTI ${c.securityRisk.gtiRawScore.toFixed(2)}/10 · ${c.securityRisk.watchlistStatus}`}
                        >
                          <div className="inline-flex flex-col items-end gap-1">
                            <span className="font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
                              {c.securityRisk.terrorismImpactScore.toFixed(1)}
                            </span>
                            <div className="w-14 h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full ${getTerrorismBarColorClass(c.securityRisk.terrorismImpactScore)}`}
                                style={{
                                  width: `${Math.min(100, c.securityRisk.terrorismImpactScore)}%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex flex-col items-end gap-1">
                            <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                              {c.overallStrength.toFixed(1)}
                            </span>
                            <div className="w-16 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-700 dark:bg-blue-400"
                                style={{ width: `${Math.min(100, c.overallStrength)}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600 dark:text-slate-400 hidden lg:table-cell whitespace-nowrap">
                          {c.influenceType}
                        </td>
                        <td className="py-3 px-3 text-xs hidden xl:table-cell whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded border ${getConflictBadgeClasses(
                              c.leadership.conflictStatus
                            )}`}
                          >
                            {c.leadership.conflictStatus}
                          </span>
                        </td>
                      </>
                    ) : tableMode === 'demographics' ? (
                      <>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="font-mono text-xs font-medium tabular-nums text-slate-900 dark:text-slate-100">
                            {formatPopulation(c.populationM)}
                          </div>
                          <div
                            className={`font-mono text-[11px] tabular-nums ${
                              c.demographics.populationGrowthPct >= 0
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {c.demographics.populationGrowthPct >= 0 ? '+' : ''}
                            {c.demographics.populationGrowthPct.toFixed(1)}%/yr
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="w-28 space-y-1">
                            <div className="flex justify-between font-mono text-[11px] tabular-nums text-slate-600 dark:text-slate-300">
                              <span>{c.demographics.malePct.toFixed(0)}% M</span>
                              <span>{c.demographics.femalePct.toFixed(0)}% F</span>
                            </div>
                            <div className="w-full h-1.5 bg-rose-500 dark:bg-rose-400 rounded-full overflow-hidden flex">
                              <div
                                className="h-full bg-blue-600 dark:bg-blue-400"
                                style={{ width: `${c.demographics.malePct}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 whitespace-nowrap">
                          {c.demographics.medianAge.toFixed(1)} yrs
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                            {c.demographics.singleAdultPct.toFixed(1)}%
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                            1st mar. {c.demographics.avgAgeFirstMarriage.toFixed(0)}y · HH {c.demographics.avgHouseholdSize.toFixed(1)}
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200 hidden md:table-cell whitespace-nowrap">
                          {c.demographics.urbanPct}%
                        </td>
                        <td className="py-3 px-3 text-xs hidden lg:table-cell whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded border ${getLgbtqBadgeClasses(
                                c.demographics.lgbtqLegalStatus
                              )}`}
                            >
                              {c.demographics.lgbtqLegalStatus}
                            </span>
                            <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                              #{c.demographics.lgbtqEqualityRank}
                            </span>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        {activeCategoryMeta.indices.map((idxKey) => {
                          const val = c.globalIndices[idxKey];
                          const rank = c.globalIndexRanks[idxKey];
                          const meta = GLOBAL_INDEX_META[idxKey];
                          const isPrimarySort = sortField === idxKey;
                          return (
                            <td
                              key={idxKey}
                              className={`py-3 px-3 text-right whitespace-nowrap ${
                                isPrimarySort ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                              }`}
                            >
                              <div className="inline-flex flex-col items-end gap-1">
                                <div className="flex items-baseline gap-1.5">
                                  <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                    {val.rawDisplay}
                                  </span>
                                  <span className="font-mono text-[10px] tabular-nums text-slate-400 dark:text-slate-500">
                                    #{rank}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                  <div className="w-14 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div
                                      className={`h-full ${meta.barColorClass}`}
                                      style={{ width: `${Math.min(100, val.score)}%` }}
                                    />
                                  </div>
                                  <span className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-slate-400 w-6 text-right">
                                    {val.score.toFixed(0)}
                                  </span>
                                </div>
                              </div>
                            </td>
                          );
                        })}
                        <td className="py-3 px-3 text-right font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300 hidden lg:table-cell whitespace-nowrap">
                          {c.overallStrength.toFixed(1)}{' '}
                          <span className="text-[11px] text-slate-400">(#{c.ranks.overall})</span>
                        </td>
                      </>
                    )}

                    <td
                      className="py-3 pl-2 pr-5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onToggleCompare(c.iso3)}
                        disabled={!isCompared && compareIsos.length >= 4}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                          isCompared
                            ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900'
                            : 'text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {isCompared ? (
                          <>
                            <Check className="w-3 h-3" /> Added
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" /> Compare
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Footer Pagination / Expand */}
      {filteredAndSorted.length > displayedRows.length && (
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30 flex items-center justify-between gap-4">
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
            {filteredAndSorted.length - displayedRows.length} more nations available
          </span>
          {compactLimit && onViewAllClick ? (
            <button
              type="button"
              onClick={onViewAllClick}
              className="px-3.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Open Full {countries.length}-Nation Rankings
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPageSize((p) => p + 40)}
                className="px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-700 rounded-lg hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
              >
                Load 40 More
              </button>
              <button
                type="button"
                onClick={() => setPageSize(filteredAndSorted.length)}
                className="px-3.5 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
              >
                Show All {filteredAndSorted.length}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
