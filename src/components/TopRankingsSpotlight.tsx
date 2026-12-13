import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, Code2, Image as ImageIcon, Plus } from 'lucide-react';
import { ComputedCountry } from '../types';
import { iso2ToFlag } from '../utils/metrics';
import {
  copyRankingChartImage,
  RANKING_METRIC_MAP,
  RANKING_METRICS,
  RankingChartMetric,
  sortCountriesByMetric,
} from '../utils/shareAndChart';

interface TopRankingsSpotlightProps {
  countries: ComputedCountry[];
  totalCountryCount: number;
  scopeLabel: string;
  metric: RankingChartMetric;
  onMetricChange: (metric: RankingChartMetric) => void;
  limit: 10 | 20;
  onLimitChange: (limit: 10 | 20) => void;
  compareIsos: string[];
  onToggleCompare: (iso3: string) => void;
  onSelectCountry: (country: ComputedCountry) => void;
  onViewAllClick: () => void;
  onOpenEmbedModal: () => void;
  visitorIso3: string;
  isDark: boolean;
}

export const TopRankingsSpotlight: React.FC<TopRankingsSpotlightProps> = ({
  countries,
  totalCountryCount,
  scopeLabel,
  metric,
  onMetricChange,
  limit,
  onLimitChange,
  compareIsos,
  onToggleCompare,
  onSelectCountry,
  onViewAllClick,
  onOpenEmbedModal,
  visitorIso3,
  isDark,
}) => {
  const [chartFeedback, setChartFeedback] = useState<'idle' | 'copied' | 'downloaded'>('idle');

  const metricCfg = RANKING_METRIC_MAP[metric];

  const ranked = useMemo(
    () => sortCountriesByMetric(countries, metric).slice(0, limit),
    [countries, metric, limit]
  );

  const maxVal = ranked.length > 0 ? metricCfg.getVal(ranked[0]) : 100;

  const half = Math.ceil(ranked.length / 2);
  const leftColumn = ranked.slice(0, half);
  const rightColumn = ranked.slice(half);

  const handleCopyChart = async () => {
    try {
      const result = await copyRankingChartImage({
        countries,
        metric,
        limit,
        isDark,
        scopeLabel,
      });
      setChartFeedback(result);
      window.setTimeout(() => setChartFeedback('idle'), 2400);
    } catch {
      // ignore
    }
  };

  const renderRow = (country: ComputedCountry, rankIndex: number) => {
    const isCompared = compareIsos.includes(country.iso3);
    const isVisitor = country.iso3 === visitorIso3;
    const pct = metricCfg.barPct(country, maxVal);
    const barColor = isDark ? metricCfg.accentDark : metricCfg.accentLight;

    return (
      <div
        key={country.iso3}
        className={`group flex items-center gap-2.5 px-3 py-2 border-b border-slate-100 dark:border-slate-800/80 last:border-b-0 transition-colors ${
          isVisitor
            ? 'bg-blue-50/50 dark:bg-blue-950/20'
            : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
        }`}
      >
        <span className="w-6 text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500 shrink-0">
          #{rankIndex + 1}
        </span>

        <button
          type="button"
          onClick={() => onSelectCountry(country)}
          className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer"
        >
          <span className="text-base leading-none shrink-0" aria-hidden="true">
            {iso2ToFlag(country.iso2)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="flex items-center gap-1.5">
              <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-blue-400 truncate transition-colors">
                {country.name}
              </span>
              {isVisitor && (
                <span className="text-[10px] font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap shrink-0">
                  · Your Country
                </span>
              )}
            </span>
            <span className="mt-1 block w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <span
                className="block h-full rounded-full transition-all duration-300"
                style={{ width: `${pct}%`, backgroundColor: barColor }}
              />
            </span>
          </span>
        </button>

        <span className="text-xs sm:text-sm font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 shrink-0 text-right min-w-[62px]">
          {metricCfg.formatVal(country)}
        </span>

        <button
          type="button"
          onClick={() => onToggleCompare(country.iso3)}
          disabled={!isCompared && compareIsos.length >= 4}
          title={
            isCompared
              ? `Remove ${country.name} from comparison`
              : compareIsos.length >= 4
                ? 'Maximum 4 countries in comparator'
                : `Compare ${country.name}`
          }
          className={`inline-flex items-center justify-center w-6 h-6 rounded-md border text-xs transition-colors shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            isCompared
              ? 'bg-blue-700 dark:bg-blue-500 text-white border-blue-700 dark:border-blue-500'
              : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
          aria-label={isCompared ? `Remove ${country.name} from comparison` : `Add ${country.name} to comparison`}
        >
          {isCompared ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
        </button>
      </div>
    );
  };

  return (
    <section
      aria-label={`Top ${limit} global rankings`}
      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
    >
      {/* Top Toolbar: Heading, Top 10/20 Toggle, Metric Tabs, Copy Chart & Embed */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100">
              Global Rankings ({scopeLabel})
            </h2>

            {/* Top 10 / Top 20 Switcher */}
            <div
              className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg"
              role="group"
              aria-label="Number of ranked countries"
            >
              {([10, 20] as const).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onLimitChange(n)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    limit === n
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Top {n}
                </button>
              ))}
            </div>
          </div>

          {/* Action Controls: Copy Chart, Embed Ranking, View All */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyChart}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {chartFeedback === 'copied' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">Chart Copied</span>
                </>
              ) : chartFeedback === 'downloaded' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span className="text-emerald-700 dark:text-emerald-400">PNG Saved</span>
                </>
              ) : (
                <>
                  <ImageIcon className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                  Copy Chart
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onOpenEmbedModal}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
              Embed Ranking
            </button>

            <button
              type="button"
              onClick={onViewAllClick}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              All {totalCountryCount} nations
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Metric Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Ranking metric">
            {RANKING_METRICS.map((m) => {
              const active = m.id === metric;
              return (
                <button
                  key={m.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onMetricChange(m.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-slate-50 dark:bg-slate-950/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  {m.label}
                </button>
              );
            })}
          </div>
          <span className="text-[11px] text-slate-500 dark:text-slate-400 hidden lg:inline">
            Click any nation for its full dossier, or + to compare side-by-side
          </span>
        </div>
      </div>

      {/* Compact 2-Column Ranked Grid (fits Top 10 completely above the fold on desktop) */}
      {ranked.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 lg:divide-x divide-slate-200 dark:divide-slate-800">
          <div>{leftColumn.map((c, i) => renderRow(c, i))}</div>
          <div className="border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
            {rightColumn.map((c, i) => renderRow(c, half + i))}
          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          No nations match the active filters.
        </div>
      )}
    </section>
  );
};
