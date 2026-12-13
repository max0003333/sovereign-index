import React from 'react';
import { Anchor, ArrowRight, Atom, Plane, Shield, Users, Wallet, X } from 'lucide-react';
import { AllianceAggregateStats } from '../data/alliances';
import {
  formatBudget,
  formatCount,
  formatGdp,
  formatPerCapita,
  formatPersonnel,
  formatPopulation,
} from '../utils/metrics';

interface AllianceBannerProps {
  stats: AllianceAggregateStats;
  onClear: () => void;
  onCompareTopMembers: (isos: string[]) => void;
  onOpenAlliancesView?: () => void;
}

export const AllianceBanner: React.FC<AllianceBannerProps> = ({
  stats,
  onClear,
  onCompareTopMembers,
  onOpenAlliancesView,
}) => {
  const { alliance } = stats;
  const topFourIsos = stats.members.slice(0, 4).map((m) => m.iso3);

  return (
    <section
      aria-label={`${alliance.name} aggregate statistics`}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      {/* Header Row */}
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-xs shrink-0"
              style={{ backgroundColor: alliance.color }}
            />
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
              {alliance.shortName} — {alliance.name}
            </h3>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {alliance.category} · Est. {alliance.founded} · {stats.members.length} members
            </span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-3xl leading-relaxed">
            {alliance.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onCompareTopMembers(topFourIsos)}
            className="px-3 py-1.5 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer whitespace-nowrap"
          >
            Compare Top {topFourIsos.length}
          </button>
          {onOpenAlliancesView && (
            <button
              type="button"
              onClick={onOpenAlliancesView}
              className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
            >
              Bloc Details <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear alliance filter"
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Combined Economy + Population + Military Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-px bg-slate-200 dark:bg-slate-800">
        <div className="bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Combined GDP</div>
          <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {formatGdp(stats.totalGdpBillions)}
          </div>
          <div className="mt-0.5 text-[11px] font-mono tabular-nums text-blue-700 dark:text-blue-400 font-medium">
            {stats.worldGdpSharePct.toFixed(1)}% of world
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4">
          <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Population</div>
          <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {formatPopulation(stats.totalPopulationM)}
          </div>
          <div className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {stats.worldPopSharePct.toFixed(1)}% · {formatPerCapita(stats.weightedPerCapita)}/cap
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Wallet className="w-3 h-3 text-slate-400 shrink-0" />
            <span>Defense Budget</span>
          </div>
          <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {formatBudget(stats.totalDefenseBudgetB)}
          </div>
          <div className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {stats.worldDefenseSharePct.toFixed(1)}% of global
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Users className="w-3 h-3 text-slate-400 shrink-0" />
            <span>Active Troops</span>
          </div>
          <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {formatPersonnel(stats.totalActivePersonnelK)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Combined forces
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Shield className="w-3 h-3 text-slate-400 shrink-0" />
            <span>Total Tanks</span>
          </div>
          <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {formatCount(stats.totalTanks)}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
            Armored fleet
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Plane className="w-3 h-3 text-slate-400 shrink-0" />
            <span>Total Aircraft</span>
          </div>
          <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {formatCount(stats.totalAircraft)}
          </div>
          <div className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {formatCount(stats.totalFighters)} fighters
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-4 col-span-2 sm:col-span-4 lg:col-span-1">
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
            <Anchor className="w-3 h-3 text-slate-400 shrink-0" />
            <span>Naval & Nuclear</span>
          </div>
          <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {formatCount(stats.totalNavalFleet)} ships
          </div>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <Atom className="w-3 h-3 text-slate-400 shrink-0" />
            <span>
              {stats.nuclearMemberCount}{' '}
              {stats.nuclearMemberCount === 1 ? 'nuclear state' : 'nuclear states'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
