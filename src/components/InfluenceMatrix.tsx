import React, { useMemo, useState } from 'react';
import { ComputedCountry, InfluenceType, Region } from '../types';
import {
  formatGdp,
  formatPerCapita,
  INFLUENCE_COLORS,
  INFLUENCE_DESCRIPTIONS,
  iso2ToFlag,
} from '../utils/metrics';
import { INFLUENCE_TYPES } from '../data/countries';

interface InfluenceMatrixProps {
  countries: ComputedCountry[];
  selectedRegion: Region | 'All';
  selectedInfluence: InfluenceType | 'All';
  onInfluenceChange: (type: InfluenceType | 'All') => void;
  onSelectCountry: (country: ComputedCountry) => void;
  isDark: boolean;
}

const LABELED_ISOS = new Set([
  'USA', 'CHN', 'IND', 'RUS', 'GBR', 'FRA', 'DEU', 'JPN',
  'KOR', 'BRA', 'CHE', 'SGP', 'ARE', 'SAU', 'ISR', 'TUR',
  'CAN', 'AUS', 'ITA', 'NOR', 'PRK', 'PAK', 'NGA', 'IDN',
]);

export const InfluenceMatrix: React.FC<InfluenceMatrixProps> = ({
  countries,
  selectedRegion,
  selectedInfluence,
  onInfluenceChange,
  onSelectCountry,
  isDark,
}) => {
  const [hovered, setHovered] = useState<ComputedCountry | null>(null);

  const visibleCountries = useMemo(() => {
    return countries.filter((c) => {
      const regionOk = selectedRegion === 'All' || c.region === selectedRegion;
      const influenceOk = selectedInfluence === 'All' || c.influenceType === selectedInfluence;
      return regionOk && influenceOk;
    });
  }, [countries, selectedRegion, selectedInfluence]);

  const archetypeSummary = useMemo(() => {
    return INFLUENCE_TYPES.map((type) => {
      const group = countries.filter(
        (c) => c.influenceType === type && (selectedRegion === 'All' || c.region === selectedRegion)
      );
      const totalGdp = group.reduce((sum, c) => sum + c.gdpBillions, 0);
      const avgSoft = group.length
        ? group.reduce((sum, c) => sum + c.softPowerScore, 0) / group.length
        : 0;
      const topExamples = [...group]
        .sort((a, b) => b.overallStrength - a.overallStrength)
        .slice(0, 3)
        .map((c) => c.name);
      return {
        type,
        count: group.length,
        totalGdp,
        avgSoft,
        topExamples,
      };
    });
  }, [countries, selectedRegion]);

  // SVG chart dimensions
  const width = 820;
  const height = 440;
  const pad = { top: 28, right: 32, bottom: 48, left: 54 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xScale = (val: number) => pad.left + (Math.max(0, Math.min(100, val)) / 100) * plotW;
  const yScale = (val: number) => pad.top + plotH - (Math.max(0, Math.min(100, val)) / 100) * plotH;
  const radiusScale = (gdpBillions: number) => {
    const norm = Math.log10(Math.max(gdpBillions, 1) + 1) / Math.log10(30000);
    return 3.5 + norm * 14;
  };

  const ticks = [0, 25, 50, 75, 100];

  return (
    <div className="space-y-8">
      {/* Main Quadrant Scatter Plot */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Hard Power vs. Soft Power Influence Matrix
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Bubble size reflects nominal GDP. Color indicates geopolitical influence archetype. Click any nation to inspect details.
            </p>
          </div>
          {selectedInfluence !== 'All' && (
            <button
              type="button"
              onClick={() => onInfluenceChange('All')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clear archetype filter ({selectedInfluence})
            </button>
          )}
        </div>

        <div className="relative p-4 sm:p-6">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-auto block"
            role="img"
            aria-label="Scatter plot comparing Hard Power and Soft Power across nations"
          >
            {/* Grid Lines */}
            {ticks.map((t) => (
              <g key={`grid-${t}`}>
                <line
                  x1={xScale(t)}
                  y1={pad.top}
                  x2={xScale(t)}
                  y2={pad.top + plotH}
                  stroke={t === 50 ? (isDark ? '#475569' : '#94A3B8') : isDark ? '#1E293B' : '#F1F5F9'}
                  strokeDasharray={t === 50 ? '4 4' : undefined}
                  strokeWidth={t === 50 ? 1.2 : 1}
                />
                <line
                  x1={pad.left}
                  y1={yScale(t)}
                  x2={pad.left + plotW}
                  y2={yScale(t)}
                  stroke={t === 50 ? (isDark ? '#475569' : '#94A3B8') : isDark ? '#1E293B' : '#F1F5F9'}
                  strokeDasharray={t === 50 ? '4 4' : undefined}
                  strokeWidth={t === 50 ? 1.2 : 1}
                />
                <text
                  x={xScale(t)}
                  y={height - 20}
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
                >
                  {t}
                </text>
                <text
                  x={pad.left - 12}
                  y={yScale(t) + 4}
                  textAnchor="end"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px] font-mono"
                >
                  {t}
                </text>
              </g>
            ))}

            {/* Quadrant Annotations */}
            <text
              x={xScale(75)}
              y={pad.top + 18}
              textAnchor="middle"
              className="fill-slate-400 dark:fill-slate-500 text-[11px] font-medium"
            >
              Full-Spectrum Powers
            </text>
            <text
              x={xScale(25)}
              y={pad.top + 18}
              textAnchor="middle"
              className="fill-slate-400 dark:fill-slate-500 text-[11px] font-medium"
            >
              Soft Power & Prosperity Leaders
            </text>
            <text
              x={xScale(75)}
              y={pad.top + plotH - 10}
              textAnchor="middle"
              className="fill-slate-400 dark:fill-slate-500 text-[11px] font-medium"
            >
              Hard Power Anchors
            </text>
            <text
              x={xScale(25)}
              y={pad.top + plotH - 10}
              textAnchor="middle"
              className="fill-slate-400 dark:fill-slate-500 text-[11px] font-medium"
            >
              Emerging & Developing States
            </text>

            {/* Axis Titles */}
            <text
              x={pad.left + plotW / 2}
              y={height - 3}
              textAnchor="middle"
              className="fill-slate-700 dark:fill-slate-300 text-xs font-medium"
            >
              Hard Power Index (Military Capability + Economic Scale) →
            </text>
            <text
              x={16}
              y={pad.top + plotH / 2}
              textAnchor="middle"
              transform={`rotate(-90, 16, ${pad.top + plotH / 2})`}
              className="fill-slate-700 dark:fill-slate-300 text-xs font-medium"
            >
              Soft Power & Cultural Influence →
            </text>

            {/* Country Bubbles */}
            {[...visibleCountries]
              .sort((a, b) => b.gdpBillions - a.gdpBillions)
              .map((c) => {
                const cx = xScale(c.hardPowerScore);
                const cy = yScale(c.softPowerScore);
                const r = radiusScale(c.gdpBillions);
                const isHovered = hovered?.iso3 === c.iso3;
                const color = INFLUENCE_COLORS[c.influenceType];

                return (
                  <g
                    key={c.iso3}
                    className="cursor-pointer"
                    onMouseEnter={() => setHovered(c)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => onSelectCountry(c)}
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? r + 2.5 : r}
                      fill={color}
                      fillOpacity={isHovered ? 0.95 : 0.72}
                      stroke={isHovered ? (isDark ? '#FFFFFF' : '#0F172A') : isDark ? '#0F172A' : '#FFFFFF'}
                      strokeWidth={isHovered ? 2 : 1}
                    />
                    {(LABELED_ISOS.has(c.iso3) || isHovered || visibleCountries.length <= 20) && (
                      <text
                        x={cx}
                        y={cy - r - 4}
                        textAnchor="middle"
                        className="fill-slate-800 dark:fill-slate-200 text-[10px] font-medium pointer-events-none"
                      >
                        {c.iso3}
                      </text>
                    )}
                  </g>
                );
              })}
          </svg>

          {/* Active Hovered Strip */}
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 min-h-[44px]">
            {hovered ? (
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
                <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100 text-sm">
                  <span aria-hidden="true">{iso2ToFlag(hovered.iso2)}</span>
                  <span>{hovered.name}</span>
                  <span className="text-slate-400 font-normal">·</span>
                  <span className="font-normal text-slate-600 dark:text-slate-400">
                    {hovered.influenceType}
                  </span>
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  Hard Power:{' '}
                  <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                    {hovered.hardPowerScore.toFixed(1)}
                  </span>
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  Soft Power:{' '}
                  <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                    {hovered.softPowerScore.toFixed(1)}
                  </span>
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  GDP:{' '}
                  <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                    {formatGdp(hovered.gdpBillions)}
                  </span>
                </div>
                <div className="text-slate-600 dark:text-slate-400">
                  Per Capita:{' '}
                  <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                    {formatPerCapita(hovered.perCapitaUsd)}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hover over any nation bubble to preview its hard power vs. soft power balance, or click to open its full dossier.
              </p>
            )}
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Showing {visibleCountries.length} of {countries.length} nations
            </span>
          </div>
        </div>
      </section>

      {/* Influence Type Taxonomy Breakdown */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Geopolitical Influence Archetypes
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            How nations project strength globally. Click any archetype to filter the scatter plot above.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:gap-px bg-slate-200 dark:bg-slate-800">
          {archetypeSummary.map((item) => {
            const isSelected = selectedInfluence === item.type;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => onInfluenceChange(isSelected ? 'All' : item.type)}
                className={`text-left p-5 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-slate-100 dark:bg-slate-800'
                    : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-xs shrink-0"
                      style={{ backgroundColor: INFLUENCE_COLORS[item.type] }}
                    />
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.type}
                    </span>
                  </div>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                    {item.count}
                  </span>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                  {INFLUENCE_DESCRIPTIONS[item.type]}
                </p>

                <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Combined GDP{' '}
                    <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                      {formatGdp(item.totalGdp)}
                    </span>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Avg Soft{' '}
                    <span className="font-mono font-medium tabular-nums text-slate-900 dark:text-slate-100">
                      {item.avgSoft.toFixed(1)}
                    </span>
                  </span>
                </div>

                {item.topExamples.length > 0 && (
                  <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    Leaders: {item.topExamples.join(', ')}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
