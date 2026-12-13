import React from 'react';
import { RotateCcw } from 'lucide-react';
import { StrengthWeights } from '../types';
import { DEFAULT_WEIGHTS } from '../utils/metrics';

interface WeightAdjusterProps {
  weights: StrengthWeights;
  onChange: (weights: StrengthWeights) => void;
}

const SLIDERS: { key: keyof StrengthWeights; label: string; desc: string }[] = [
  { key: 'gdp', label: 'Economic Scale (GDP)', desc: 'Nominal national output weight' },
  { key: 'military', label: 'Military Power', desc: 'Defense budget, troops & deterrence' },
  { key: 'perCapita', label: 'Per Capita Income', desc: 'Individual prosperity & productivity' },
  { key: 'softPower', label: 'Soft Power Influence', desc: 'Diplomacy, culture, education & trade' },
];

export const WeightAdjuster: React.FC<WeightAdjusterProps> = ({ weights, onChange }) => {
  const total = weights.gdp + weights.military + weights.perCapita + weights.softPower || 1;

  const handleSlider = (key: keyof StrengthWeights, value: number) => {
    onChange({ ...weights, [key]: value });
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Custom National Strength Formula
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Adjust pillar weights to recalculate Overall Strength scores and global ranks across all 197 nations in real time.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChange(DEFAULT_WEIGHTS)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Default
        </button>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {SLIDERS.map((s) => {
          const share = Math.round((weights[s.key] / total) * 100);
          return (
            <div key={s.key}>
              <div className="flex items-center justify-between text-xs mb-1">
                <label htmlFor={`weight-${s.key}`} className="font-medium text-slate-800 dark:text-slate-200">
                  {s.label}
                </label>
                <span className="font-mono font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                  {share}%
                </span>
              </div>
              <input
                id={`weight-${s.key}`}
                type="range"
                min={0}
                max={60}
                step={5}
                value={weights[s.key]}
                onChange={(e) => handleSlider(s.key, Number(e.target.value))}
                className="w-full accent-blue-700 dark:accent-blue-400 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{s.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
