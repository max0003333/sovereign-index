import React, { useState } from 'react';
import { ChevronDown, TrendingUp } from 'lucide-react';
import { ComputedCountry, EnergyIndependence } from '../../types';
import { GlobalImpactFootprint } from '../../data/globalImpactData';
import {
  formatGdp,
  formatPerCapita,
  formatPopulation,
} from '../../utils/metrics';

export function getCostOfLivingLabel(index: number): string {
  if (index >= 75) return 'Very High Cost';
  if (index >= 55) return 'High Cost';
  if (index >= 35) return 'Moderate Cost';
  return 'Affordable';
}

export function getEnergyStatusTextClass(status: EnergyIndependence): string {
  switch (status) {
    case 'Net Exporter':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Self-Sufficient':
      return 'text-sky-700 dark:text-sky-400';
    case 'Partial Importer':
      return 'text-amber-700 dark:text-amber-400';
    case 'Heavy Importer':
      return 'text-rose-700 dark:text-rose-400';
  }
}

export function getPercentileStanding(
  rank: number,
  totalNations: number
): { label: string; isStrong: boolean } {
  const pct = (rank / Math.max(totalNations, 1)) * 100;
  if (pct <= 5) return { label: 'Top 5% Globally', isStrong: true };
  if (pct <= 10) return { label: 'Top 10% Globally', isStrong: true };
  if (pct <= 25) return { label: 'Top 25% Globally', isStrong: true };
  if (pct <= 50) return { label: 'Upper Half Globally', isStrong: false };
  return { label: `Rank #${rank} of ${totalNations}`, isStrong: false };
}

export function buildWhyCountryMatters(
  country: ComputedCountry,
  impact: GlobalImpactFootprint,
  totalNations: number
): string {
  const gdpOrdinal =
    country.ranks.gdp === 1
      ? 'the world’s largest economy'
      : country.ranks.gdp <= 10
        ? `the #${country.ranks.gdp} largest economy globally`
        : country.ranks.gdp <= 30
          ? `a top-30 global economy (#${country.ranks.gdp})`
          : `a ${country.region} economy (${formatGdp(country.gdpBillions)} GDP)`;

  const topExport = country.trade.topExports[0]?.toLowerCase() ?? 'regional commerce';
  const driverPhrase =
    country.spaceTech.isSemiconductorHub
      ? 'global semiconductor supply chains'
      : country.resources.energyIndependence === 'Net Exporter' &&
          country.resources.primaryResources[0]
        ? `global ${country.resources.primaryResources[0].toLowerCase()} exports`
        : country.softPowerBreakdown.isCulturalCinemaHub
          ? 'worldwide culture, media, and tourism'
          : topExport;

  const secondSentence =
    country.ranks.overall <= 15
      ? `Ranked #${country.ranks.overall} of ${totalNations} overall, it shapes global trade, defense, and ${driverPhrase}.`
      : country.perCapitaUsd >= 45000
        ? `With high average income (${formatPerCapita(country.perCapitaUsd)} per person), it stands out as a ${impact.primarySphere.toLowerCase()} anchored by ${driverPhrase}.`
        : `Home to ${formatPopulation(country.populationM)} people, it acts as a ${impact.primarySphere.toLowerCase()} driven by ${driverPhrase}.`;

  return `${country.name} is ${gdpOrdinal} in ${country.region}. ${secondSentence}`;
}

interface DeepDiveAccordionProps {
  id: string;
  title: string;
  preview: string;
  isOpen: boolean;
  onToggle: (id: string) => void;
  children: React.ReactNode;
}

export const DeepDiveAccordion: React.FC<DeepDiveAccordionProps> = ({
  id,
  title,
  preview,
  isOpen,
  onToggle,
  children,
}) => {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={`deep-dive-${id}`}
        onClick={() => onToggle(id)}
        className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
      >
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
            {preview}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 shrink-0">
          <span className="hidden sm:inline">{isOpen ? 'Hide' : 'Details'}</span>
          <ChevronDown
            className={`w-4 h-4 text-slate-500 dark:text-slate-400 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </span>
      </button>

      {isOpen && (
        <div
          id={`deep-dive-${id}`}
          className="px-4 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800/90 space-y-4"
        >
          {children}
        </div>
      )}
    </div>
  );
};

interface DossierTrendsTabProps {
  country: ComputedCountry;
  totalNations: number;
  openAccordions: Record<string, boolean>;
  onToggleAccordion: (id: string) => void;
}

export const DossierTrendsTab: React.FC<DossierTrendsTabProps> = ({
  country,
  totalNations,
  openAccordions,
  onToggleAccordion,
}) => {
  const [trendMetric, setTrendMetric] = useState<'gdp' | 'population'>('gdp');
  const [selectedTrendYear, setSelectedTrendYear] = useState<number>(2050);

  const proj = country.projections;
  const series = proj.series;
  const values = series.map((pt) =>
    trendMetric === 'gdp' ? pt.gdpBillions : pt.populationM
  );
  const maxVal = Math.max(...values, 0.1) * 1.12;

  const W = 540;
  const H = 215;
  const padL = 58;
  const padR = 18;
  const padT = 18;
  const padB = 32;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const xForYear = (yr: number) => padL + ((yr - 2000) / (2050 - 2000)) * plotW;
  const yForVal = (val: number) =>
    padT + plotH - (val / (maxVal || 1)) * plotH;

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
  const point2000 = series[0];
  const point2026 = series.find((p) => p.year === 2026) ?? series[series.length - 1];
  const point2030 = series.find((p) => p.year === 2030) ?? series[series.length - 1];
  const point2050 = series[series.length - 1];

  const delta2050 = proj.rank2026 - proj.rank2050;
  const popDeltaPct =
    point2026.populationM > 0
      ? ((point2050.populationM - point2026.populationM) / point2026.populationM) * 100
      : 0;
  const gdpMultiple =
    point2026.gdpBillions > 0 ? point2050.gdpBillions / point2026.gdpBillions : 1;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => maxVal * t);
  const strokeColor = trendMetric === 'gdp' ? '#2563EB' : '#0D9488';

  const rankTrajectoryTakeaway =
    delta2050 > 0
      ? `Projected to climb ${delta2050} spot${delta2050 === 1 ? '' : 's'} to #${proj.rank2050} of ${totalNations} in global GDP by 2050.`
      : delta2050 < 0
        ? `Expected to shift ${Math.abs(delta2050)} spot${Math.abs(delta2050) === 1 ? '' : 's'} to #${proj.rank2050} globally by 2050 as emerging economies expand faster.`
        : `Expected to hold steady at #${proj.rank2050} globally in total economic size through 2050.`;

  const popTrajectoryTakeaway =
    popDeltaPct >= 15
      ? `Population is forecast to grow +${popDeltaPct.toFixed(0)}% by 2050 (to ${formatPopulation(point2050.populationM)}), adding workforce scale.`
      : popDeltaPct <= -5
        ? `Population is projected to shrink ${popDeltaPct.toFixed(0)}% by 2050 (to ${formatPopulation(point2050.populationM)}), pointing to an aging society.`
        : `Population stays relatively stable (${popDeltaPct >= 0 ? '+' : ''}${popDeltaPct.toFixed(0)}%) around ${formatPopulation(point2050.populationM)} through 2050.`;

  return (
    <div className="space-y-6">
      {/* Clear Plain-English Takeaways */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400">
          <TrendingUp className="w-3.5 h-3.5 shrink-0" />
          <span>Key 2000–2050 Takeaways</span>
        </div>
        <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          <li>
            • <strong className="font-semibold text-slate-900 dark:text-slate-100">Economic trajectory:</strong>{' '}
            {gdpMultiple >= 1.15
              ? `Economy is projected to grow roughly ${gdpMultiple.toFixed(1)}× by 2050 (${proj.cagr2026to2050.toFixed(1)}% avg/year).`
              : `Mature growth trajectory averaging ${proj.cagr2026to2050.toFixed(1)}% per year through 2050.`}{' '}
            {rankTrajectoryTakeaway}
          </li>
          <li>
            • <strong className="font-semibold text-slate-900 dark:text-slate-100">Population outlook:</strong>{' '}
            {popTrajectoryTakeaway}
          </li>
        </ul>
      </div>

      {/* Interactive Chart Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {trendMetric === 'gdp' ? 'Economy Size (Nominal GDP)' : 'Total Population'} · 2000–2050
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Solid line = actual history (2000–2026) · Dashed line = forecast (2030–2050). Click any year point below.
            </p>
          </div>
          <div
            role="tablist"
            aria-label="Trend chart metric"
            className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={trendMetric === 'gdp'}
              onClick={() => setTrendMetric('gdp')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                trendMetric === 'gdp'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Economy (GDP)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={trendMetric === 'population'}
              onClick={() => setTrendMetric('population')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                trendMetric === 'population'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              Population
            </button>
          </div>
        </div>

        {/* Selected Year Snapshot Strip */}
        <div className="px-3.5 py-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-sm tabular-nums text-slate-900 dark:text-slate-100">
              Year {activePoint.year}
            </span>
            <span className="text-slate-400" aria-hidden="true">·</span>
            <span className="text-slate-600 dark:text-slate-300 font-medium">
              {activePoint.isProjected
                ? 'Projected Forecast'
                : activePoint.year === 2026
                  ? 'Current Estimate'
                  : 'Historical Record'}
            </span>
          </div>
          <div className="flex items-center gap-4 font-mono tabular-nums">
            <span>
              <span className="text-slate-500 dark:text-slate-400">GDP </span>
              <strong className="text-slate-900 dark:text-slate-100">
                {formatGdp(activePoint.gdpBillions)}
              </strong>
            </span>
            <span>
              <span className="text-slate-500 dark:text-slate-400">Pop </span>
              <strong className="text-slate-900 dark:text-slate-100">
                {formatPopulation(activePoint.populationM)}
              </strong>
            </span>
          </div>
        </div>

        {/* Clean Responsive SVG Line Chart */}
        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto min-w-[340px]"
            role="img"
            aria-label={`${country.name} ${trendMetric === 'gdp' ? 'GDP' : 'population'} trend from 2000 to 2050`}
          >
            <defs>
              <linearGradient id="dossier-trend-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={strokeColor} stopOpacity="0.18" />
                <stop offset="100%" stopColor={strokeColor} stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {/* Horizontal grid lines */}
            {yTicks.map((tick, idx) => {
              const y = yForVal(tick);
              return (
                <g key={idx}>
                  <line
                    x1={padL}
                    x2={W - padR}
                    y1={y}
                    y2={y}
                    stroke="currentColor"
                    className="text-slate-200 dark:text-slate-800"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-slate-500 dark:fill-slate-400 font-mono text-[9.5px]"
                  >
                    {trendMetric === 'gdp'
                      ? tick >= 1000
                        ? `$${(tick / 1000).toFixed(1)}T`
                        : `$${Math.round(tick)}B`
                      : tick >= 1000
                        ? `${(tick / 1000).toFixed(1)}B`
                        : `${Math.round(tick)}M`}
                  </text>
                </g>
              );
            })}

            {/* 2026 Today Divider */}
            <line
              x1={xForYear(2026)}
              x2={xForYear(2026)}
              y1={padT}
              y2={padT + plotH}
              stroke="currentColor"
              className="text-slate-300 dark:text-slate-700"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            <text
              x={xForYear(2026)}
              y={padT - 5}
              textAnchor="middle"
              className="fill-slate-500 dark:fill-slate-400 font-mono text-[9px] font-semibold"
            >
              2026
            </text>

            {/* Historical area + line */}
            <path d={histArea} fill="url(#dossier-trend-fill)" />
            <path
              d={histLine}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Projected dashed line */}
            <path
              d={projLine}
              fill="none"
              stroke={strokeColor}
              strokeWidth="2.4"
              strokeDasharray="5 4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Clickable Year Nodes */}
            {series.map((pt) => {
              const cx = xForYear(pt.year);
              const cy = yForVal(trendMetric === 'gdp' ? pt.gdpBillions : pt.populationM);
              const isSelected = pt.year === activePoint.year;
              return (
                <g
                  key={pt.year}
                  className="cursor-pointer"
                  onClick={() => setSelectedTrendYear(pt.year)}
                >
                  <circle cx={cx} cy={cy} r={12} fill="transparent" />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected ? 5.5 : 3.5}
                    fill={isSelected ? strokeColor : '#FFFFFF'}
                    stroke={strokeColor}
                    strokeWidth={isSelected ? 2.4 : 1.8}
                  />
                  {[2000, 2010, 2020, 2030, 2040, 2050].includes(pt.year) && (
                    <text
                      x={cx}
                      y={H - 10}
                      textAnchor="middle"
                      className={`font-mono text-[9.5px] ${
                        isSelected
                          ? 'fill-slate-900 dark:fill-slate-100 font-bold'
                          : 'fill-slate-500 dark:fill-slate-400'
                      }`}
                    >
                      {pt.year}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* 4 Milestone Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: '2000 (Past)', pt: point2000, sub: `Hist. ${proj.cagr2000to2026.toFixed(1)}%/yr` },
          { label: '2026 (Now)', pt: point2026, sub: `Rank #${proj.rank2026}` },
          { label: '2030 (Near)', pt: point2030, sub: `Est. Rank #${proj.rank2030}` },
          { label: '2050 (Long)', pt: point2050, sub: `Est. Rank #${proj.rank2050}` },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => setSelectedTrendYear(item.pt.year)}
            className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
              selectedTrendYear === item.pt.year
                ? 'border-blue-600 dark:border-blue-400 bg-blue-50/40 dark:bg-blue-950/25'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              {item.label}
            </div>
            <div className="mt-1 text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {trendMetric === 'gdp'
                ? formatGdp(item.pt.gdpBillions)
                : formatPopulation(item.pt.populationM)}
            </div>
            <div className="mt-0.5 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {item.sub}
            </div>
          </button>
        ))}
      </div>

      {/* Collapsible Full Year-by-Year Table */}
      <DeepDiveAccordion
        id="trends-table"
        title="Full 2000–2050 Milestone Table"
        preview={`${series.length} snapshots · GDP, population & annual growth pace`}
        isOpen={Boolean(openAccordions['trends-table'])}
        onToggle={onToggleAccordion}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2 text-left font-medium">Year</th>
                <th className="py-2 text-left font-medium">Period</th>
                <th className="py-2 text-right font-medium">Economy (GDP)</th>
                <th className="py-2 text-right font-medium">Population</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 font-mono tabular-nums">
              {series.map((pt) => (
                <tr key={pt.year} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="py-2 font-semibold text-slate-900 dark:text-slate-100">
                    {pt.year}
                  </td>
                  <td className="py-2 font-sans text-slate-500 dark:text-slate-400">
                    {pt.isProjected ? 'Forecast' : pt.year === 2026 ? 'Current' : 'Historical'}
                  </td>
                  <td className="py-2 text-right text-slate-900 dark:text-slate-100">
                    {formatGdp(pt.gdpBillions)}
                  </td>
                  <td className="py-2 text-right text-slate-700 dark:text-slate-300">
                    {formatPopulation(pt.populationM)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DeepDiveAccordion>
    </div>
  );
};
