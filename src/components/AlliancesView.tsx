import React, { useMemo, useState } from 'react';
import {
  Anchor,
  ArrowLeftRight,
  Atom,
  Globe,
  Layers,
  Plane,
  Plus,
  Search,
  Shield,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { AllianceId, ComputedCountry } from '../types';
import { ALLIANCES, computeAllianceStats } from '../data/alliances';
import {
  formatBudget,
  formatCount,
  formatGdp,
  formatPerCapita,
  formatPersonnel,
  formatPopulation,
  iso2ToFlag,
} from '../utils/metrics';

interface AlliancesViewProps {
  allCountries: ComputedCountry[];
  selectedAlliance: AllianceId | 'All';
  onSelectAlliance: (id: AllianceId) => void;
  onHighlightOnMap: (id: AllianceId) => void;
  onCompareMembers: (isos: string[]) => void;
  onSelectCountry: (country: ComputedCountry) => void;
  customBlocName: string;
  onCustomBlocNameChange: (name: string) => void;
  customBlocIsos: string[];
  onCustomBlocIsosChange: (isos: string[]) => void;
  onHighlightCustomBlocOnMap: () => void;
}

const CUSTOM_BLOC_PRESETS: { name: string; isos: string[] }[] = [
  { name: 'Indo-Pacific Trio', isos: ['IND', 'JPN', 'FRA'] },
  { name: 'Eurasian Axis', isos: ['CHN', 'RUS', 'IRN'] },
  { name: 'Tech & Capital Pact', isos: ['USA', 'TWN', 'KOR', 'NLD', 'CHE'] },
  { name: 'Global South Core', isos: ['IND', 'BRA', 'IDN', 'ZAF', 'NGA'] },
];

export const AlliancesView: React.FC<AlliancesViewProps> = ({
  allCountries,
  selectedAlliance,
  onSelectAlliance,
  onHighlightOnMap,
  onCompareMembers,
  onSelectCountry,
  customBlocName,
  onCustomBlocNameChange,
  customBlocIsos,
  onCustomBlocIsosChange,
  onHighlightCustomBlocOnMap,
}) => {
  const [mode, setMode] = useState<'official' | 'custom'>('official');
  const [searchQuery, setSearchQuery] = useState('');

  const allStats = useMemo(
    () => ALLIANCES.map((a) => computeAllianceStats(a, allCountries)),
    [allCountries]
  );

  const activeId: AllianceId = selectedAlliance === 'All' ? 'NATO' : selectedAlliance;
  const activeStats = allStats.find((s) => s.alliance.id === activeId) ?? allStats[0];

  const maxDefense = Math.max(...allStats.map((s) => s.totalDefenseBudgetB), 1);

  const customBlocStats = useMemo(() => {
    const syntheticAlliance = {
      id: 'QUAD' as AllianceId,
      name: customBlocName.trim() || 'Custom Coalition',
      shortName: customBlocName.trim() || 'Custom Coalition',
      category: 'Economic & Geopolitical' as const,
      founded: 2026,
      headquarters: 'Simulated Bloc',
      color: '#0D9488',
      description: 'User-simulated custom geopolitical coalition.',
      members: customBlocIsos,
    };
    const base = computeAllianceStats(syntheticAlliance, allCountries);
    const worldTrade =
      allCountries.reduce(
        (sum, c) => sum + c.trade.exportsBillions + c.trade.importsBillions,
        0
      ) || 1;
    const totalTradeBillions = base.members.reduce(
      (sum, c) => sum + c.trade.exportsBillions + c.trade.importsBillions,
      0
    );
    const totalNuclearWarheads = base.members.reduce(
      (sum, c) => sum + c.militaryBreakdown.nuclearWarheads,
      0
    );
    const totalOilB = base.members.reduce((sum, c) => sum + c.resources.oilBillionBarrels, 0);
    return {
      ...base,
      totalTradeBillions,
      worldTradeSharePct: (totalTradeBillions / worldTrade) * 100,
      totalNuclearWarheads,
      totalOilB,
    };
  }, [allCountries, customBlocIsos, customBlocName]);

  const pickerResults = useMemo(() => {
    const selectedSet = new Set(customBlocIsos);
    const q = searchQuery.trim().toLowerCase();
    const candidates = allCountries.filter((c) => !selectedSet.has(c.iso3));
    if (!q) {
      return [...candidates]
        .sort((a, b) => b.overallStrength - a.overallStrength)
        .slice(0, 12);
    }
    return candidates
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.iso3.toLowerCase().includes(q) ||
          c.region.toLowerCase().includes(q)
      )
      .sort((a, b) => b.overallStrength - a.overallStrength)
      .slice(0, 12);
  }, [allCountries, customBlocIsos, searchQuery]);

  const handleAddCustomMember = (iso3: string) => {
    if (customBlocIsos.includes(iso3) || customBlocIsos.length >= 6) return;
    onCustomBlocIsosChange([...customBlocIsos, iso3]);
    setSearchQuery('');
  };

  const handleRemoveCustomMember = (iso3: string) => {
    onCustomBlocIsosChange(customBlocIsos.filter((id) => id !== iso3));
  };

  const benchmarkBlocs = useMemo(() => {
    const compareIds: AllianceId[] = ['NATO', 'BRICS+', 'EU', 'G7', 'QUAD', 'ASEAN'];
    const official = allStats
      .filter((s) => compareIds.includes(s.alliance.id))
      .map((s) => ({
        id: s.alliance.id,
        label: s.alliance.shortName,
        membersCount: s.members.length,
        color: s.alliance.color,
        gdpShare: s.worldGdpSharePct,
        gdpBillions: s.totalGdpBillions,
        defenseB: s.totalDefenseBudgetB,
        defenseShare: s.worldDefenseSharePct,
        isCustom: false,
      }));
    const customEntry = {
      id: 'CUSTOM',
      label: customBlocStats.alliance.shortName,
      membersCount: customBlocStats.members.length,
      color: '#0D9488',
      gdpShare: customBlocStats.worldGdpSharePct,
      gdpBillions: customBlocStats.totalGdpBillions,
      defenseB: customBlocStats.totalDefenseBudgetB,
      defenseShare: customBlocStats.worldDefenseSharePct,
      isCustom: true,
    };
    return [...official, customEntry];
  }, [allStats, customBlocStats]);

  const maxBenchmarkDefense = Math.max(...benchmarkBlocs.map((b) => b.defenseB), 1);

  return (
    <div className="space-y-6">
      {/* Mode Switcher: Official Blocs vs Custom Alliance Builder */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-5 py-3.5">
        <div
          role="tablist"
          aria-label="Alliance explorer mode"
          className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg w-fit"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'official'}
            onClick={() => setMode('official')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'official'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            Official Blocs (8)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'custom'}
            onClick={() => setMode('custom')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'custom'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            Custom Alliance Builder
          </button>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          {mode === 'official'
            ? 'Inspect NATO, BRICS+, EU, G7, G20, QUAD, ASEAN, and Arab League.'
            : 'Pick any 2 to 6 countries to simulate combined GDP, trade share, military, and nuclear power.'}
        </p>
      </div>

      {mode === 'official' && (
        <div className="space-y-8">
      {/* Bloc-vs-Bloc Comparison Matrix */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Global Alliances & Strategic Blocs
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Side-by-side economic weight, world GDP share, demographics, and combined military power across 8 major international blocs. Click any row to inspect its member roster.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 pl-5 pr-3 whitespace-nowrap">Alliance / Bloc</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Members</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Combined GDP</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">World Economy</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Population</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Defense Budget</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Active Troops</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Tanks</th>
                <th className="py-3 px-3 text-right whitespace-nowrap">Aircraft</th>
                <th className="py-3 pl-3 pr-5 text-right whitespace-nowrap">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {allStats.map((s) => {
                const isSelected = s.alliance.id === activeStats.alliance.id;
                return (
                  <tr
                    key={s.alliance.id}
                    onClick={() => onSelectAlliance(s.alliance.id)}
                    className={`transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/30'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <td className="py-3.5 pl-5 pr-3">
                      <div className="flex items-center gap-2.5 min-w-[175px]">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: s.alliance.color }}
                        />
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-slate-100">
                            {s.alliance.shortName}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {s.alliance.category}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {s.members.length}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatGdp(s.totalGdpBillions)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-semibold tabular-nums text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      {s.worldGdpSharePct.toFixed(1)}%
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatPopulation(s.totalPopulationM)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {formatBudget(s.totalDefenseBudgetB)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatPersonnel(s.totalActivePersonnelK)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatCount(s.totalTanks)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatCount(s.totalAircraft)}
                    </td>
                    <td
                      className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => onHighlightOnMap(s.alliance.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Globe className="w-3 h-3" /> Map
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Proportional Visual Comparison: World Economy Share vs Defense Weight */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Share of World Economy (Nominal GDP %)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Percentage of global nominal GDP held by each alliance (members may belong to multiple blocs).
          </p>

          <div className="mt-4 space-y-3">
            {[...allStats]
              .sort((a, b) => b.worldGdpSharePct - a.worldGdpSharePct)
              .map((s) => (
                <button
                  key={`gdp-${s.alliance.id}`}
                  type="button"
                  onClick={() => onSelectAlliance(s.alliance.id)}
                  className="w-full text-left group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-400">
                      {s.alliance.shortName}{' '}
                      <span className="text-slate-400 font-normal">({s.members.length})</span>
                    </span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {s.worldGdpSharePct.toFixed(1)}% · {formatGdp(s.totalGdpBillions)}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-opacity"
                      style={{
                        width: `${Math.min(100, s.worldGdpSharePct)}%`,
                        backgroundColor: s.alliance.color,
                      }}
                    />
                  </div>
                </button>
              ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Combined Annual Defense Budgets
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Aggregate military spending and share of global defense expenditure across alliances.
          </p>

          <div className="mt-4 space-y-3">
            {[...allStats]
              .sort((a, b) => b.totalDefenseBudgetB - a.totalDefenseBudgetB)
              .map((s) => (
                <button
                  key={`def-${s.alliance.id}`}
                  type="button"
                  onClick={() => onSelectAlliance(s.alliance.id)}
                  className="w-full text-left group cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-700 dark:group-hover:text-blue-400">
                      {s.alliance.shortName}{' '}
                      <span className="text-slate-400 font-normal">
                        ({formatPersonnel(s.totalActivePersonnelK)} troops)
                      </span>
                    </span>
                    <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {formatBudget(s.totalDefenseBudgetB)} ({s.worldDefenseSharePct.toFixed(1)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.max(2, (s.totalDefenseBudgetB / maxDefense) * 100)}%`,
                        backgroundColor: s.alliance.color,
                      }}
                    />
                  </div>
                </button>
              ))}
          </div>
        </div>
      </section>

      {/* Active Bloc Detailed Member Roster */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-xs shrink-0"
                style={{ backgroundColor: activeStats.alliance.color }}
              />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {activeStats.alliance.shortName} Member States ({activeStats.members.length})
              </h3>
              <span className="text-xs text-slate-400">·</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                HQ: {activeStats.alliance.headquarters} · Founded {activeStats.alliance.founded}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {activeStats.alliance.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onHighlightOnMap(activeStats.alliance.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5" /> Highlight on World Map
            </button>
            <button
              type="button"
              onClick={() =>
                onCompareMembers(activeStats.members.slice(0, 4).map((m) => m.iso3))
              }
              className="px-3.5 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              Compare Top {Math.min(4, activeStats.members.length)} Members
            </button>
          </div>
        </div>

        {/* Bloc Military & Economic Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-slate-200 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-800 text-xs">
          <div className="bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Wallet className="w-3.5 h-3.5 text-slate-400" /> Defense Budget
            </div>
            <div className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {formatBudget(activeStats.totalDefenseBudgetB)}
            </div>
          </div>
          <div className="bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Users className="w-3.5 h-3.5 text-slate-400" /> Active Personnel
            </div>
            <div className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {formatPersonnel(activeStats.totalActivePersonnelK)}
            </div>
          </div>
          <div className="bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Shield className="w-3.5 h-3.5 text-slate-400" /> Total Tanks
            </div>
            <div className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {formatCount(activeStats.totalTanks)}
            </div>
          </div>
          <div className="bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Plane className="w-3.5 h-3.5 text-slate-400" /> Total Aircraft
            </div>
            <div className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {formatCount(activeStats.totalAircraft)} ({formatCount(activeStats.totalFighters)}F)
            </div>
          </div>
          <div className="bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Anchor className="w-3.5 h-3.5 text-slate-400" /> Naval Fleet
            </div>
            <div className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {formatCount(activeStats.totalNavalFleet)} vessels
            </div>
          </div>
          <div className="bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
            <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
              <Atom className="w-3.5 h-3.5 text-slate-400" /> Nuclear Powers
            </div>
            <div className="mt-1 font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
              {activeStats.nuclearMemberCount} confirmed
            </div>
          </div>
        </div>

        {/* Member Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                <th className="py-3 pl-5 pr-3">Member Nation</th>
                <th className="py-3 px-3 text-right">GDP</th>
                <th className="py-3 px-3 text-right">Per Capita</th>
                <th className="py-3 px-3 text-right">Troops</th>
                <th className="py-3 px-3 text-right">Tanks</th>
                <th className="py-3 px-3 text-right">Aircraft</th>
                <th className="py-3 px-3 text-right">Soft Power</th>
                <th className="py-3 pl-3 pr-5 text-right">Strength</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {activeStats.members.map((m) => (
                <tr
                  key={m.iso3}
                  onClick={() => onSelectCountry(m)}
                  className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                >
                  <td className="py-3 pl-5 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="text-base leading-none" aria-hidden="true">
                        {iso2ToFlag(m.iso2)}
                      </span>
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {m.name}
                      </span>
                      <span className="text-slate-400 hidden sm:inline">· {m.influenceType}</span>
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatGdp(m.gdpBillions)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {formatPerCapita(m.perCapitaUsd)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {formatPersonnel(m.militaryBreakdown.activePersonnelK)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {formatCount(m.militaryBreakdown.tanks)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {formatCount(m.militaryBreakdown.aircraft.total)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {m.softPowerScore.toFixed(1)}
                  </td>
                  <td className="py-3 pl-3 pr-5 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {m.overallStrength.toFixed(1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
        </div>
      )}

      {mode === 'custom' && (
        <div className="space-y-6">
          {/* Custom Bloc Builder Card */}
          <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
              <div className="flex-1 min-w-0 max-w-md">
                <label
                  htmlFor="custom-bloc-name"
                  className="block text-xs font-medium text-slate-500 dark:text-slate-400"
                >
                  Simulated Bloc Name
                </label>
                <input
                  id="custom-bloc-name"
                  type="text"
                  value={customBlocName}
                  onChange={(e) => onCustomBlocNameChange(e.target.value)}
                  maxLength={42}
                  placeholder="Enter custom alliance name..."
                  className="mt-1.5 w-full px-3.5 py-2 text-sm font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={customBlocStats.members.length < 2}
                  onClick={onHighlightCustomBlocOnMap}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-teal-700 dark:bg-teal-600 text-white rounded-lg hover:bg-teal-800 dark:hover:bg-teal-500 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <Globe className="w-3.5 h-3.5" /> Highlight on World Map
                </button>
                <button
                  type="button"
                  disabled={customBlocStats.members.length < 2}
                  onClick={() =>
                    onCompareMembers(customBlocStats.members.slice(0, 4).map((m) => m.iso3))
                  }
                  className="px-3.5 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Compare Top {Math.min(4, Math.max(2, customBlocStats.members.length))} Head-to-Head
                </button>
              </div>
            </div>

            {/* Quick "What-If" Presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                What-If Presets:
              </span>
              {CUSTOM_BLOC_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    onCustomBlocNameChange(preset.name);
                    onCustomBlocIsosChange(preset.isos);
                  }}
                  className="px-2.5 py-1 text-xs font-medium bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-md hover:border-teal-600 dark:hover:border-teal-400 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {preset.name} ({preset.isos.join(' + ')})
                </button>
              ))}
            </div>

            {/* Selected Members Chips (2–6) */}
            <div>
              <div className="flex items-center justify-between text-xs mb-2.5">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  Selected Coalition Members ({customBlocIsos.length} / 6)
                </span>
                {customBlocIsos.length < 2 && (
                  <span className="text-amber-700 dark:text-amber-400 font-medium">
                    Select at least 2 countries to run simulation
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {customBlocStats.members.map((member) => (
                  <div
                    key={member.iso3}
                    className="inline-flex items-center gap-2 pl-3 pr-2 py-1.5 text-xs font-medium bg-teal-50 dark:bg-teal-950/40 text-teal-950 dark:text-teal-100 border border-teal-200 dark:border-teal-800 rounded-lg"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCountry(member)}
                      className="inline-flex items-center gap-1.5 hover:underline cursor-pointer"
                    >
                      <span aria-hidden="true">{iso2ToFlag(member.iso2)}</span>
                      <span>{member.name}</span>
                    </button>
                    <span className="font-mono text-[11px] text-teal-700 dark:text-teal-300">
                      {formatGdp(member.gdpBillions)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCustomMember(member.iso3)}
                      aria-label={`Remove ${member.name} from custom alliance`}
                      className="p-0.5 text-teal-700 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-900 rounded cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Search & Add Countries */}
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="relative max-w-md">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  disabled={customBlocIsos.length >= 6}
                  placeholder={
                    customBlocIsos.length >= 6
                      ? 'Maximum 6 countries selected (remove one to add another)'
                      : 'Search all 197 nations to add to your bloc...'
                  }
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-teal-600/30 disabled:opacity-50"
                />
              </div>

              {customBlocIsos.length < 6 && (
                <div className="flex flex-wrap gap-1.5">
                  {pickerResults.map((nation) => (
                    <button
                      key={nation.iso3}
                      type="button"
                      onClick={() => handleAddCustomMember(nation.iso3)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md hover:border-teal-600 dark:hover:border-teal-400 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Plus className="w-3 h-3 text-teal-600 dark:text-teal-400 shrink-0" />
                      <span aria-hidden="true">{iso2ToFlag(nation.iso2)}</span>
                      <span>{nation.name}</span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {formatGdp(nation.gdpBillions)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Simulated Bloc Results (Active when >= 2 members) */}
          {customBlocStats.members.length >= 2 && (
            <>
              {/* 4-Column Macro & Trade Share Strip */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="bg-white dark:bg-slate-900 p-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Combined Nominal GDP
                  </div>
                  <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatGdp(customBlocStats.totalGdpBillions)}
                  </div>
                  <div className="mt-1 text-xs font-mono tabular-nums text-teal-700 dark:text-teal-400 font-semibold">
                    {customBlocStats.worldGdpSharePct.toFixed(1)}% of World Economy
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-slate-400" />
                    Combined Trade Volume
                  </div>
                  <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatGdp(customBlocStats.totalTradeBillions)}
                  </div>
                  <div className="mt-1 text-xs font-mono tabular-nums text-teal-700 dark:text-teal-400 font-semibold">
                    {customBlocStats.worldTradeSharePct.toFixed(1)}% of Global Trade
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    Combined Population
                  </div>
                  <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatPopulation(customBlocStats.totalPopulationM)}
                  </div>
                  <div className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {customBlocStats.worldPopSharePct.toFixed(1)}% of world ·{' '}
                    {formatPerCapita(customBlocStats.weightedPerCapita)} / cap
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Atom className="w-3.5 h-3.5 text-rose-500" />
                    Nuclear Deterrence
                  </div>
                  <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {customBlocStats.totalNuclearWarheads > 0
                      ? `~${formatCount(customBlocStats.totalNuclearWarheads)}`
                      : 'Non-Nuclear'}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {customBlocStats.nuclearMemberCount > 0
                      ? `${customBlocStats.nuclearMemberCount} nuclear-armed ${
                          customBlocStats.nuclearMemberCount === 1 ? 'state' : 'states'
                        } · warheads`
                      : '0 confirmed nuclear powers'}
                  </div>
                </div>
              </section>

              {/* 6-Column Combined Military Strength Strip */}
              <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden text-xs">
                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Wallet className="w-3.5 h-3.5 text-slate-400" /> Defense Budget
                  </div>
                  <div className="mt-1 text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {formatBudget(customBlocStats.totalDefenseBudgetB)}
                  </div>
                  <div className="mt-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {customBlocStats.worldDefenseSharePct.toFixed(1)}% global spend
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Users className="w-3.5 h-3.5 text-slate-400" /> Active Troops
                  </div>
                  <div className="mt-1 text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {formatPersonnel(customBlocStats.totalActivePersonnelK)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Combined standing force
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Shield className="w-3.5 h-3.5 text-slate-400" /> Total Tanks
                  </div>
                  <div className="mt-1 text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {formatCount(customBlocStats.totalTanks)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Main battle tanks
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Plane className="w-3.5 h-3.5 text-slate-400" /> Total Aircraft
                  </div>
                  <div className="mt-1 text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {formatCount(customBlocStats.totalAircraft)}
                  </div>
                  <div className="mt-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    {formatCount(customBlocStats.totalFighters)} fighters
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <Anchor className="w-3.5 h-3.5 text-slate-400" /> Naval Fleet
                  </div>
                  <div className="mt-1 text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {formatCount(customBlocStats.totalNavalFleet)}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Combat & support vessels
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-4">
                  <div className="text-slate-500 dark:text-slate-400">Avg Power Profile</div>
                  <div className="mt-1 text-base font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {customBlocStats.avgStrength.toFixed(1)}
                  </div>
                  <div className="mt-0.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Soft Power {customBlocStats.avgSoftPower.toFixed(1)}
                  </div>
                </div>
              </section>

              {/* Benchmark vs Official Global Blocs */}
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    World Economy Share: Custom Bloc vs Major Alliances
                  </h3>
                  <div className="mt-4 space-y-3">
                    {[...benchmarkBlocs]
                      .sort((a, b) => b.gdpShare - a.gdpShare)
                      .map((b) => (
                        <div key={`bench-gdp-${b.id}`}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span
                              className={
                                b.isCustom
                                  ? 'font-bold text-teal-700 dark:text-teal-400'
                                  : 'font-medium text-slate-700 dark:text-slate-300'
                              }
                            >
                              {b.isCustom ? `★ ${b.label}` : b.label}{' '}
                              <span className="font-normal text-slate-400">
                                ({b.membersCount})
                              </span>
                            </span>
                            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                              {b.gdpShare.toFixed(1)}% · {formatGdp(b.gdpBillions)}
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(100, Math.max(2, b.gdpShare))}%`,
                                backgroundColor: b.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Defense Budget: Custom Bloc vs Major Alliances
                  </h3>
                  <div className="mt-4 space-y-3">
                    {[...benchmarkBlocs]
                      .sort((a, b) => b.defenseB - a.defenseB)
                      .map((b) => (
                        <div key={`bench-def-${b.id}`}>
                          <div className="flex items-center justify-between text-xs mb-1">
                            <span
                              className={
                                b.isCustom
                                  ? 'font-bold text-teal-700 dark:text-teal-400'
                                  : 'font-medium text-slate-700 dark:text-slate-300'
                              }
                            >
                              {b.isCustom ? `★ ${b.label}` : b.label}
                            </span>
                            <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                              {formatBudget(b.defenseB)} ({b.defenseShare.toFixed(1)}%)
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(2, (b.defenseB / maxBenchmarkDefense) * 100)}%`,
                                backgroundColor: b.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </section>

              {/* Member Contribution Table */}
              <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Member Contributions ({customBlocStats.members.length} Nations)
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-500 dark:text-slate-400">
                        <th className="py-3 pl-5 pr-3">Nation</th>
                        <th className="py-3 px-3 text-right">GDP</th>
                        <th className="py-3 px-3 text-right">Trade Vol.</th>
                        <th className="py-3 px-3 text-right">Troops</th>
                        <th className="py-3 px-3 text-right">Tanks</th>
                        <th className="py-3 px-3 text-right">Aircraft</th>
                        <th className="py-3 px-3 text-right">Warheads</th>
                        <th className="py-3 pl-3 pr-5 text-right">Strength</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                      {customBlocStats.members.map((m) => (
                        <tr
                          key={m.iso3}
                          onClick={() => onSelectCountry(m)}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                        >
                          <td className="py-3 pl-5 pr-3">
                            <div className="flex items-center gap-2">
                              <span aria-hidden="true">{iso2ToFlag(m.iso2)}</span>
                              <span className="font-medium text-slate-900 dark:text-slate-100">
                                {m.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-slate-100">
                            {formatGdp(m.gdpBillions)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {formatGdp(m.trade.exportsBillions + m.trade.importsBillions)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {formatPersonnel(m.militaryBreakdown.activePersonnelK)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {formatCount(m.militaryBreakdown.tanks)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {formatCount(m.militaryBreakdown.aircraft.total)}
                          </td>
                          <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                            {m.militaryBreakdown.nuclearWarheads > 0
                              ? `~${formatCount(m.militaryBreakdown.nuclearWarheads)}`
                              : '0'}
                          </td>
                          <td className="py-3 pl-3 pr-5 text-right font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                            {m.overallStrength.toFixed(1)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}
        </div>
      )}
    </div>
  );
};
