import React, { useMemo, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { ComputedCountry } from '../types';
import { iso2ToFlag } from '../utils/metrics';
import {
  getAppBaseUrl,
  RANKING_METRIC_MAP,
  RANKING_METRICS,
  RankingChartMetric,
  sortCountriesByMetric,
} from '../utils/shareAndChart';

interface EmbedRankingWidgetProps {
  countries: ComputedCountry[];
  initialMetric: RankingChartMetric;
  limit: 5 | 10 | 20;
  theme: 'light' | 'dark';
}

export const EmbedRankingWidget: React.FC<EmbedRankingWidgetProps> = ({
  countries,
  initialMetric,
  limit,
  theme,
}) => {
  const [metric, setMetric] = useState<RankingChartMetric>(initialMetric);
  const isDark = theme === 'dark';
  const metricCfg = RANKING_METRIC_MAP[metric];
  const fullAppUrl = useMemo(() => getAppBaseUrl(), []);

  const rows = useMemo(
    () => sortCountriesByMetric(countries, metric).slice(0, limit),
    [countries, metric, limit]
  );
  const maxVal = rows.length > 0 ? metricCfg.getVal(rows[0]) : 100;
  const barColor = isDark ? metricCfg.accentDark : metricCfg.accentLight;

  return (
    <div
      className={`min-h-screen w-full p-4 ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900'
      }`}
    >
      <div
        className={`max-w-3xl mx-auto rounded-xl border overflow-hidden ${
          isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <div
          className={`px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2 ${
            isDark ? 'border-slate-800' : 'border-slate-200'
          }`}
        >
          <div>
            <div className="text-sm font-bold tracking-tight">
              Top {rows.length} Countries · {metricCfg.label}
            </div>
            <div
              className={`text-[11px] ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              Sovereign Index · {countries.length} Sovereign Nations
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {RANKING_METRICS.map((m) => {
              const active = m.id === metric;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMetric(m.id)}
                  className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? isDark
                        ? 'bg-slate-100 text-slate-900'
                        : 'bg-slate-900 text-white'
                      : isDark
                        ? 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  {m.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className={isDark ? 'divide-y divide-slate-800/80' : 'divide-y divide-slate-100'}>
          {rows.map((country, idx) => {
            const pct = metricCfg.barPct(country, maxVal);
            return (
              <div key={country.iso3} className="flex items-center gap-3 px-4 py-2 text-xs">
                <span
                  className={`w-6 font-mono tabular-nums text-[11px] shrink-0 ${
                    isDark ? 'text-slate-500' : 'text-slate-400'
                  }`}
                >
                  #{idx + 1}
                </span>
                <span className="text-sm leading-none shrink-0" aria-hidden="true">
                  {iso2ToFlag(country.iso2)}
                </span>
                <span className="w-36 sm:w-44 truncate font-semibold shrink-0">
                  {country.name}
                </span>
                <div
                  className={`flex-1 h-2 rounded-full overflow-hidden ${
                    isDark ? 'bg-slate-800' : 'bg-slate-100'
                  }`}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: barColor }}
                  />
                </div>
                <span className="w-16 text-right font-mono tabular-nums font-semibold shrink-0">
                  {metricCfg.formatVal(country)}
                </span>
              </div>
            );
          })}
        </div>

        <div
          className={`px-4 py-2.5 border-t flex items-center justify-between gap-2 text-[11px] ${
            isDark
              ? 'border-slate-800 bg-slate-950/60 text-slate-400'
              : 'border-slate-200 bg-slate-50 text-slate-500'
          }`}
        >
          <span>Data: World Bank, IMF, SIPRI, UN (Dec 2026)</span>
          <a
            href={fullAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1 font-medium hover:underline ${
              isDark ? 'text-blue-400' : 'text-blue-700'
            }`}
          >
            Explore full 197-nation atlas
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </div>
    </div>
  );
};
