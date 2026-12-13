import { ComputedCountry } from '../types';
import { formatGdp, formatPerCapita } from './metrics';

export type RankingChartMetric =
  | 'overallStrength'
  | 'gdpBillions'
  | 'militaryScore'
  | 'softPowerScore'
  | 'perCapitaUsd';

export interface RankingMetricConfig {
  id: RankingChartMetric;
  label: string;
  shortLabel: string;
  subtitle: string;
  accentLight: string;
  accentDark: string;
  getVal: (c: ComputedCountry) => number;
  formatVal: (c: ComputedCountry) => string;
  barPct: (c: ComputedCountry, maxVal: number) => number;
}

export const RANKING_METRICS: RankingMetricConfig[] = [
  {
    id: 'overallStrength',
    label: 'Overall Strength',
    shortLabel: 'Overall',
    subtitle: 'Composite index combining GDP, Military Power, Per Capita & Soft Power',
    accentLight: '#1D4ED8',
    accentDark: '#60A5FA',
    getVal: (c) => c.overallStrength,
    formatVal: (c) => `${c.overallStrength.toFixed(1)}`,
    barPct: (c) => Math.max(4, Math.min(100, c.overallStrength)),
  },
  {
    id: 'gdpBillions',
    label: 'Nominal GDP',
    shortLabel: 'GDP',
    subtitle: 'Annual nominal Gross Domestic Product (USD)',
    accentLight: '#047857',
    accentDark: '#34D399',
    getVal: (c) => c.gdpBillions,
    formatVal: (c) => formatGdp(c.gdpBillions),
    barPct: (c, maxVal) => (maxVal > 0 ? Math.max(4, (c.gdpBillions / maxVal) * 100) : 0),
  },
  {
    id: 'militaryScore',
    label: 'Military Power',
    shortLabel: 'Military',
    subtitle: 'Defense budget, active forces, air/naval/armor & strategic deterrence',
    accentLight: '#B45309',
    accentDark: '#FBBF24',
    getVal: (c) => c.militaryScore,
    formatVal: (c) => `${c.militaryScore.toFixed(1)}`,
    barPct: (c) => Math.max(4, Math.min(100, c.militaryScore)),
  },
  {
    id: 'softPowerScore',
    label: 'Soft Power',
    shortLabel: 'Soft Power',
    subtitle: 'Cinema, music, sports, tourism, cuisine, global brands & cultural reach',
    accentLight: '#6D28D9',
    accentDark: '#A78BFA',
    getVal: (c) => c.softPowerScore,
    formatVal: (c) => `${c.softPowerScore.toFixed(1)}`,
    barPct: (c) => Math.max(4, Math.min(100, c.softPowerScore)),
  },
  {
    id: 'perCapitaUsd',
    label: 'Per Capita GDP',
    shortLabel: 'Per Capita',
    subtitle: 'Nominal economic output per resident (USD)',
    accentLight: '#0E7490',
    accentDark: '#22D3EE',
    getVal: (c) => c.perCapitaUsd,
    formatVal: (c) => formatPerCapita(c.perCapitaUsd),
    barPct: (c, maxVal) => (maxVal > 0 ? Math.max(4, (c.perCapitaUsd / maxVal) * 100) : 0),
  },
];

export const RANKING_METRIC_MAP: Record<RankingChartMetric, RankingMetricConfig> =
  RANKING_METRICS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<RankingChartMetric, RankingMetricConfig>
  );

export function getAppBaseUrl(): string {
  if (typeof window === 'undefined') return 'https://sovereign-index.app';
  const cleanPath = window.location.pathname.replace(/\/+$/, '');
  return `${window.location.origin}${cleanPath}`;
}

export function buildEmbedUrl(options: {
  metric: RankingChartMetric;
  limit: 5 | 10 | 20;
  theme: 'light' | 'dark';
}): string {
  const base = getAppBaseUrl();
  const params = new URLSearchParams({
    embed: 'ranking',
    metric: options.metric,
    limit: String(options.limit),
    theme: options.theme,
  });
  return `${base}/?${params.toString()}`;
}

export function buildEmbedSnippet(options: {
  metric: RankingChartMetric;
  limit: 5 | 10 | 20;
  theme: 'light' | 'dark';
}): string {
  const src = buildEmbedUrl(options);
  const height = options.limit === 5 ? 360 : options.limit === 10 ? 520 : 760;
  const metricLabel = RANKING_METRIC_MAP[options.metric].label;
  return `<iframe src="${src}" title="Sovereign Index — Top ${options.limit} ${metricLabel}" width="100%" height="${height}" style="border:0;border-radius:12px;overflow:hidden;max-width:760px;" loading="lazy"></iframe>`;
}

export interface SocialShareLinks {
  x: string;
  reddit: string;
  linkedin: string;
}

export function buildSocialShareLinks(message: string, url: string): SocialShareLinks {
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(message);
  return {
    x: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    reddit: `https://www.reddit.com/submit?url=${encodedUrl}&title=${encodedText}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
  };
}

export function sortCountriesByMetric(
  countries: ComputedCountry[],
  metric: RankingChartMetric
): ComputedCountry[] {
  const cfg = RANKING_METRIC_MAP[metric];
  return [...countries].sort((a, b) => cfg.getVal(b) - cfg.getVal(a));
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export async function renderRankingChartToBlob(options: {
  countries: ComputedCountry[];
  metric: RankingChartMetric;
  limit: 5 | 10 | 20;
  isDark: boolean;
  scopeLabel?: string;
}): Promise<Blob> {
  const { countries, metric, limit, isDark, scopeLabel = 'World' } = options;
  const cfg = RANKING_METRIC_MAP[metric];
  const rows = sortCountriesByMetric(countries, metric).slice(0, limit);
  const maxVal = rows.length > 0 ? cfg.getVal(rows[0]) : 100;

  const isTwoCol = limit === 20;
  const width = 1200;
  const height = limit === 5 ? 540 : limit === 10 ? 740 : 780;
  const scale = 2;

  const canvas = document.createElement('canvas');
  canvas.width = width * scale;
  canvas.height = height * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');
  ctx.scale(scale, scale);

  // Background
  const bg = isDark ? '#0B1220' : '#FFFFFF';
  const cardBg = isDark ? '#111A2E' : '#F8FAFC';
  const borderColor = isDark ? '#1E293B' : '#E2E8F0';
  const titleColor = isDark ? '#F8FAFC' : '#0F172A';
  const mutedColor = isDark ? '#94A3B8' : '#64748B';
  const trackBg = isDark ? '#1E293B' : '#E2E8F0';
  const barColor = isDark ? cfg.accentDark : cfg.accentLight;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle top accent rule
  ctx.fillStyle = barColor;
  ctx.fillRect(0, 0, width, 6);

  // Header
  ctx.fillStyle = barColor;
  ctx.font = '600 13px "Public Sans", system-ui, sans-serif';
  ctx.fillText(`SOVEREIGN INDEX · ${scopeLabel.toUpperCase()} RANKINGS`, 48, 52);

  ctx.fillStyle = titleColor;
  ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Top ${rows.length} Countries by ${cfg.label}`, 48, 92);

  ctx.fillStyle = mutedColor;
  ctx.font = '400 15px "Public Sans", system-ui, sans-serif';
  ctx.fillText(cfg.subtitle, 48, 120);

  // Inner panel
  const panelX = 48;
  const panelY = 148;
  const panelW = width - 96;
  const panelH = height - 214;

  drawRoundedRect(ctx, panelX, panelY, panelW, panelH, 14);
  ctx.fillStyle = cardBg;
  ctx.fill();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 1;
  ctx.stroke();

  // Render rows
  if (!isTwoCol) {
    const padX = 28;
    const padY = 22;
    const rowH = (panelH - padY * 2) / Math.max(1, rows.length);

    rows.forEach((country, idx) => {
      const yCenter = panelY + padY + idx * rowH + rowH / 2;
      const pct = cfg.barPct(country, maxVal);

      // Row divider
      if (idx > 0) {
        ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)';
        ctx.beginPath();
        ctx.moveTo(panelX + padX, panelY + padY + idx * rowH);
        ctx.lineTo(panelX + panelW - padX, panelY + padY + idx * rowH);
        ctx.stroke();
      }

      // Rank
      ctx.fillStyle = mutedColor;
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`#${idx + 1}`, panelX + padX, yCenter);

      // Country name
      ctx.fillStyle = titleColor;
      ctx.font = '600 16px "Public Sans", system-ui, sans-serif';
      const displayName =
        country.name.length > 24 ? `${country.name.slice(0, 23)}…` : country.name;
      ctx.fillText(displayName, panelX + padX + 48, yCenter);

      // Bar track
      const barX = panelX + padX + 290;
      const barW = panelW - padX * 2 - 425;
      const barH = 14;
      drawRoundedRect(ctx, barX, yCenter - barH / 2, barW, barH, 7);
      ctx.fillStyle = trackBg;
      ctx.fill();

      // Bar fill
      const fillW = Math.max(12, (pct / 100) * barW);
      drawRoundedRect(ctx, barX, yCenter - barH / 2, fillW, barH, 7);
      ctx.fillStyle = barColor;
      ctx.fill();

      // Value
      ctx.fillStyle = titleColor;
      ctx.font = '600 16px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(cfg.formatVal(country), panelX + panelW - padX, yCenter);
      ctx.textAlign = 'left';
    });
  } else {
    // 2 columns x 10 rows
    const colGap = 32;
    const padX = 24;
    const padY = 18;
    const colW = (panelW - padX * 2 - colGap) / 2;
    const perCol = 10;
    const rowH = (panelH - padY * 2) / perCol;

    // Vertical center divider
    ctx.strokeStyle = borderColor;
    ctx.beginPath();
    ctx.moveTo(panelX + panelW / 2, panelY + padY);
    ctx.lineTo(panelX + panelW / 2, panelY + panelH - padY);
    ctx.stroke();

    rows.forEach((country, idx) => {
      const col = idx < perCol ? 0 : 1;
      const row = idx % perCol;
      const colX = panelX + padX + col * (colW + colGap);
      const yCenter = panelY + padY + row * rowH + rowH / 2;
      const pct = cfg.barPct(country, maxVal);

      if (row > 0) {
        ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.1)' : 'rgba(15,23,42,0.05)';
        ctx.beginPath();
        ctx.moveTo(colX, panelY + padY + row * rowH);
        ctx.lineTo(colX + colW, panelY + padY + row * rowH);
        ctx.stroke();
      }

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';

      ctx.fillStyle = mutedColor;
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(`#${idx + 1}`, colX, yCenter);

      ctx.fillStyle = titleColor;
      ctx.font = '600 14px "Public Sans", system-ui, sans-serif';
      const displayName =
        country.name.length > 17 ? `${country.name.slice(0, 16)}…` : country.name;
      ctx.fillText(displayName, colX + 36, yCenter);

      const barX = colX + 195;
      const barW = colW - 292;
      const barH = 10;
      drawRoundedRect(ctx, barX, yCenter - barH / 2, barW, barH, 5);
      ctx.fillStyle = trackBg;
      ctx.fill();

      const fillW = Math.max(8, (pct / 100) * barW);
      drawRoundedRect(ctx, barX, yCenter - barH / 2, fillW, barH, 5);
      ctx.fillStyle = barColor;
      ctx.fill();

      ctx.fillStyle = titleColor;
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(cfg.formatVal(country), colX + colW, yCenter);
      ctx.textAlign = 'left';
    });
  }

  // Footer attribution
  ctx.fillStyle = mutedColor;
  ctx.font = '500 13px "Public Sans", system-ui, sans-serif';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(
    'Source: Sovereign Index (World Bank, IMF, SIPRI, UN public baselines · December 2026)',
    48,
    height - 26
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = barColor;
  ctx.font = '600 13px "JetBrains Mono", monospace';
  ctx.fillText('197 Nations · GDP + Military + Soft Power', width - 48, height - 26);
  ctx.textAlign = 'left';

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to encode chart PNG'));
    }, 'image/png');
  });
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyRankingChartImage(options: {
  countries: ComputedCountry[];
  metric: RankingChartMetric;
  limit: 5 | 10 | 20;
  isDark: boolean;
  scopeLabel?: string;
}): Promise<'copied' | 'downloaded'> {
  const blob = await renderRankingChartToBlob(options);
  const filename = `sovereign-index-top-${options.limit}-${options.metric}.png`;

  try {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.write === 'function' &&
      typeof ClipboardItem !== 'undefined'
    ) {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      return 'copied';
    }
  } catch {
    // Fallback to clean PNG download when iframe permissions block clipboard image writes
  }

  triggerBlobDownload(blob, filename);
  return 'downloaded';
}

export async function downloadRankingChartPng(options: {
  countries: ComputedCountry[];
  metric: RankingChartMetric;
  limit: 5 | 10 | 20;
  isDark: boolean;
  scopeLabel?: string;
}): Promise<void> {
  const blob = await renderRankingChartToBlob(options);
  const filename = `sovereign-index-top-${options.limit}-${options.metric}.png`;
  triggerBlobDownload(blob, filename);
}
