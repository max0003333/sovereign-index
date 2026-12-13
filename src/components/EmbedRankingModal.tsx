import React, { useEffect, useMemo, useState } from 'react';
import { Check, Code2, Copy, Download, ExternalLink, Image as ImageIcon, X } from 'lucide-react';
import { ComputedCountry } from '../types';
import { iso2ToFlag } from '../utils/metrics';
import {
  buildEmbedSnippet,
  buildEmbedUrl,
  copyRankingChartImage,
  downloadRankingChartPng,
  RANKING_METRIC_MAP,
  RANKING_METRICS,
  RankingChartMetric,
  sortCountriesByMetric,
} from '../utils/shareAndChart';

interface EmbedRankingModalProps {
  isOpen: boolean;
  onClose: () => void;
  countries: ComputedCountry[];
  initialMetric: RankingChartMetric;
  initialLimit: 10 | 20;
  isDarkApp: boolean;
  scopeLabel?: string;
}

export const EmbedRankingModal: React.FC<EmbedRankingModalProps> = ({
  isOpen,
  onClose,
  countries,
  initialMetric,
  initialLimit,
  isDarkApp,
  scopeLabel = 'World',
}) => {
  const [metric, setMetric] = useState<RankingChartMetric>(initialMetric);
  const [limit, setLimit] = useState<5 | 10 | 20>(initialLimit);
  const [theme, setTheme] = useState<'light' | 'dark'>(isDarkApp ? 'dark' : 'light');
  const [copiedCode, setCopiedCode] = useState(false);
  const [chartStatus, setChartStatus] = useState<'idle' | 'copied' | 'downloaded'>('idle');
  const [ogImageFailed, setOgImageFailed] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMetric(initialMetric);
      setLimit(initialLimit);
      setTheme(isDarkApp ? 'dark' : 'light');
    }
  }, [isOpen, initialMetric, initialLimit, isDarkApp]);

  const metricCfg = RANKING_METRIC_MAP[metric];
  const embedSnippet = useMemo(
    () => buildEmbedSnippet({ metric, limit, theme }),
    [metric, limit, theme]
  );
  const embedPreviewUrl = useMemo(
    () => buildEmbedUrl({ metric, limit, theme }),
    [metric, limit, theme]
  );

  const previewRows = useMemo(
    () => sortCountriesByMetric(countries, metric).slice(0, Math.min(limit, 5)),
    [countries, metric, limit]
  );
  const maxVal = previewRows.length > 0 ? metricCfg.getVal(previewRows[0]) : 100;

  if (!isOpen) return null;

  const handleCopyEmbed = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(embedSnippet);
      } else {
        const ta = document.createElement('textarea');
        ta.value = embedSnippet;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 2200);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleCopyChart = async () => {
    try {
      const result = await copyRankingChartImage({
        countries,
        metric,
        limit,
        isDark: theme === 'dark',
        scopeLabel,
      });
      setChartStatus(result);
      window.setTimeout(() => setChartStatus('idle'), 2600);
    } catch {
      // ignore
    }
  };

  const handleDownloadPng = async () => {
    try {
      await downloadRankingChartPng({
        countries,
        metric,
        limit,
        isDark: theme === 'dark',
        scopeLabel,
      });
      setChartStatus('downloaded');
      window.setTimeout(() => setChartStatus('idle'), 2600);
    } catch {
      // ignore
    }
  };

  const isPreviewDark = theme === 'dark';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="embed-ranking-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5 min-w-0">
            <Code2 className="w-5 h-5 text-blue-700 dark:text-blue-400 shrink-0" />
            <div>
              <h2
                id="embed-ranking-modal-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                Embed Ranking &amp; Copy Chart
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Drop a live ranking table into any blog, article, or slide deck — or copy a crisp PNG chart.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close embed modal"
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
          >
            <span>Close</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Configuration Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Ranking Metric
              </label>
              <select
                value={metric}
                onChange={(e) => setMetric(e.target.value as RankingChartMetric)}
                className="w-full px-3 py-2 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer"
              >
                {RANKING_METRICS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Countries Shown
              </label>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                {([5, 10, 20] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setLimit(n)}
                    className={`py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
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

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Widget &amp; Chart Theme
              </label>
              <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                {(['light', 'dark'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTheme(t)}
                    className={`py-1 text-xs font-medium capitalize rounded-md transition-colors cursor-pointer ${
                      theme === t
                        ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Copy Chart Action Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                High-Resolution Ranking Chart (PNG)
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Generates a clean 2400px chart of Top {limit} countries by {metricCfg.label} for posts or slides.
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleCopyChart}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {chartStatus === 'copied' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    Chart Copied
                  </>
                ) : chartStatus === 'downloaded' ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    PNG Saved
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-3.5 h-3.5" />
                    Copy Chart
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleDownloadPng}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download PNG
              </button>
            </div>
          </div>

          {/* Live Widget Preview */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Embed Preview (showing Top {Math.min(limit, 5)} of {limit})
              </span>
              <a
                href={embedPreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
              >
                Open standalone widget
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div
              className={`rounded-xl border p-4 ${
                isPreviewDark
                  ? 'bg-slate-950 border-slate-800 text-slate-100'
                  : 'bg-white border-slate-200 text-slate-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-current/10">
                <div>
                  <div className="text-xs font-bold">
                    Top {limit} Countries · {metricCfg.label}
                  </div>
                  <div
                    className={`text-[11px] ${
                      isPreviewDark ? 'text-slate-400' : 'text-slate-500'
                    }`}
                  >
                    Sovereign Index · Live 197-Nation Atlas
                  </div>
                </div>
                <span
                  className={`text-[11px] font-mono tabular-nums ${
                    isPreviewDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Dec 2026
                </span>
              </div>

              <div className="space-y-2">
                {previewRows.map((country, idx) => {
                  const pct = metricCfg.barPct(country, maxVal);
                  return (
                    <div key={country.iso3} className="flex items-center gap-3 text-xs">
                      <span
                        className={`w-5 font-mono tabular-nums text-[11px] ${
                          isPreviewDark ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <span aria-hidden="true">{iso2ToFlag(country.iso2)}</span>
                      <span className="w-32 truncate font-medium">{country.name}</span>
                      <div
                        className={`flex-1 h-2 rounded-full overflow-hidden ${
                          isPreviewDark ? 'bg-slate-800' : 'bg-slate-100'
                        }`}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: isPreviewDark
                              ? metricCfg.accentDark
                              : metricCfg.accentLight,
                          }}
                        />
                      </div>
                      <span className="w-16 text-right font-mono tabular-nums font-semibold">
                        {metricCfg.formatVal(country)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* HTML Iframe Snippet */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label
                htmlFor="embed-iframe-code"
                className="text-xs font-semibold text-slate-900 dark:text-slate-100"
              >
                HTML Embed Code
              </label>
              <button
                type="button"
                onClick={handleCopyEmbed}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-700" />
                    Embed Code Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    Copy Embed Code
                  </>
                )}
              </button>
            </div>
            <textarea
              id="embed-iframe-code"
              readOnly
              value={embedSnippet}
              rows={3}
              onFocus={(e) => e.currentTarget.select()}
              className="w-full p-3 font-mono text-[11px] leading-relaxed bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            />
          </div>

          {/* Social Share Card (Open Graph) Preview */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
              Social Link Preview (Open Graph / X Card)
            </div>
            <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 grid grid-cols-1 sm:grid-cols-5">
              <div className="sm:col-span-2 aspect-video sm:aspect-auto bg-slate-900 relative overflow-hidden">
                {!ogImageFailed ? (
                  <img
                    src="/og-image.jpg"
                    alt="Sovereign Index Open Graph preview card"
                    referrerPolicy="no-referrer"
                    onError={() => setOgImageFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center p-4 bg-slate-900 text-slate-300 text-xs font-medium">
                    Sovereign Index · 197 Nations
                  </div>
                )}
              </div>
              <div className="sm:col-span-3 p-3.5 flex flex-col justify-center">
                <div className="text-[11px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Sovereign Index
                </div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                  Compare Countries by GDP, Military &amp; Soft Power
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                  Compare 197 countries by GDP, military strength, per capita income, alliances, trade, and soft power in one interactive 3D globe and live rankings atlas.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Close Bar for Phone & Tablet */}
        <div className="sticky bottom-0 bg-white dark:bg-slate-900 px-6 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
