import React, { useEffect } from 'react';
import { BookOpen, CalendarClock, Database, Scale, ShieldAlert, X } from 'lucide-react';

interface DataDisclaimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  totalCountries: number;
}

const DATA_SOURCES = [
  {
    category: 'Economy & Forecasts (GDP, Per Capita, 2000–2050)',
    sources: 'International Monetary Fund (IMF World Economic Outlook) & World Bank Open Data',
  },
  {
    category: 'Military Capability & Defense Spending',
    sources: 'Stockholm International Peace Research Institute (SIPRI) & public defense inventories',
  },
  {
    category: 'Global Trade, Supply Chains & Chokepoints',
    sources: 'World Trade Organization (WTO), UN Comtrade & UNCTAD Maritime Transport Reports',
  },
  {
    category: 'Natural Resources & Energy Reserves',
    sources: 'U.S. Geological Survey (USGS), Energy Institute Statistical Review & World Nuclear Association',
  },
  {
    category: 'Demographics, Living Standards & Safety',
    sources: 'United Nations Population Division (UN DESA), WHO, UNDP & public peace benchmarks',
  },
  {
    category: 'Alliances, Leadership & Geopolitical Posture',
    sources: 'Official multilateral rosters (NATO, EU, BRICS+, G7, G20, QUAD, ASEAN, Arab League) & public records',
  },
];

export const DataDisclaimerModal: React.FC<DataDisclaimerModalProps> = ({
  isOpen,
  onClose,
  totalCountries,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="data-disclaimer-title"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div>
            <h2
              id="data-disclaimer-title"
              className="text-lg font-bold text-slate-900 dark:text-slate-100"
            >
              Data Sources, Monthly Update Cycle & Legal Disclaimer
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-mono tabular-nums">
              Last Updated: December 2026 · Next Update: Monthly · Coverage: {totalCountries} Sovereign Nations
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close data sources and disclaimer modal"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <span>Close</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-6 space-y-6 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {/* Monthly Update Notice */}
          <section className="p-4 rounded-lg bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/70">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <CalendarClock className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
              <span>Monthly Review & Update Schedule</span>
            </div>
            <p className="mt-1.5 text-slate-700 dark:text-slate-300">
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                Last Updated: December 2026 · Next Update: Monthly.
              </strong>{' '}
              Economic baselines, defense expenditure estimates, alliance rosters, national leadership records, and geopolitical status summaries are reviewed and refreshed on a recurring monthly cycle as public international reports are released.
            </p>
          </section>

          {/* Informational & Educational Disclaimer */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>Informational & Educational Purpose Only</span>
            </div>
            <p>
              All statistics, composite strength scores, 2030/2050 economic projections, custom alliance simulations, and indicators on Sovereign Index are compiled strictly for{' '}
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                informational, educational, and analytical purposes only
              </strong>{' '}
              from publicly available international datasets (World Bank, IMF, SIPRI, UN, WTO, USGS, and related public research institutions). Nothing presented in this application should be treated as official government intelligence, diplomatic guidance, investment research, or financial advice.
            </p>
          </section>

          {/* Geopolitical Neutrality & Legal Notice */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Scale className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              <span>Geopolitical Neutrality & Boundaries Notice</span>
            </div>
            <p>
              No map borders, geographic projections (2D or 3D), conflict status labels, or composite national rankings represent political endorsement, sovereign recognition, or legal territorial claims. Map geometry follows standard Natural Earth public cartography for visualization clarity.
            </p>
          </section>

          {/* Primary Public Baseline Sources */}
          <section className="space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
              <Database className="w-4 h-4 text-slate-500 dark:text-slate-400 shrink-0" />
              <span>Primary Public International Datasets</span>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
              {DATA_SOURCES.map((item) => (
                <div
                  key={item.category}
                  className="px-4 py-3 bg-slate-50/50 dark:bg-slate-950/40 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1.5"
                >
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {item.category}
                  </span>
                  <span className="text-slate-600 dark:text-slate-400 sm:text-right">
                    {item.sources}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Methodology Note */}
          <section className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-start gap-2 text-[11px] text-slate-500 dark:text-slate-400">
            <BookOpen className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <p>
              Composite National Strength is calculated transparently on the client from GDP, Military Capability, GDP Per Capita, and Soft Power indices using adjustable formula weights. Long-range 2030 and 2050 figures are illustrative baseline forecasts and carry inherent macroeconomic uncertainty.
            </p>
          </section>
        </div>

        {/* Footer Action */}
        <div className="sticky bottom-0 bg-white dark:bg-slate-900 px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
