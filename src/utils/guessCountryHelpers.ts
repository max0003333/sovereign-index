import { geoCentroid } from 'd3-geo';
import type { Feature, Geometry } from 'geojson';
import { getCountryAlliances } from '../data/alliances';
import { computeGlobalImpactFootprint } from '../data/globalImpactData';
import {
  classifyPowerTier,
  getPrimaryStrategicPillar,
  POWER_TIER_MAP,
  PowerTierId,
} from '../data/powerTiersData';
import { ComputedCountry } from '../types';
import { formatGdp } from './metrics';
import { MICROSTATE_COORDS } from './visitorLocation';

export type GuessGameMode = 'map' | 'clues';

export interface GuessAttempt {
  country: ComputedCountry;
  isCorrect: boolean;
  distanceKm: number;
  direction: string;
  arrow: string;
}

export interface GuessRoundResult {
  roundNumber: number;
  target: ComputedCountry;
  solved: boolean;
  attemptsUsed: number;
  pointsEarned: number;
  guesses: GuessAttempt[];
}

export interface GuessGameStats {
  currentStreak: number;
  bestStreak: number;
  bestScore: number;
  totalSolved: number;
  totalRounds: number;
}

export interface CountryIntelligenceClues {
  clue1: {
    region: string;
    powerTierLabel: string;
    powerTierId: PowerTierId;
    alliancesLabel: string;
  };
  clue2: {
    gdpRank: number;
    gdpFormatted: string;
    militaryRank: number;
    globalImpactRank: number;
  };
  clue3: {
    topResource: string;
    strategicPillar: string;
    capital: string;
  };
}

export const TOTAL_ROUNDS = 5;
export const MAX_ATTEMPTS = 3;
export const POINTS_BY_ATTEMPT: Record<number, number> = {
  1: 300,
  2: 200,
  3: 100,
};

const STORAGE_KEY = 'sovereign_guess_country_stats_v1';

// Mainland anchor overrides so overseas territories don't skew centroids or distance hints
export const GAME_MAINLAND_COORDS: Record<string, [number, number]> = {
  USA: [-98.5, 39.8],
  CAN: [-100.0, 56.0],
  RUS: [90.0, 61.0],
  FRA: [2.2, 46.6],
  NLD: [5.3, 52.1],
  DNK: [9.5, 56.2],
  NOR: [8.5, 61.5],
  GBR: [-2.5, 54.2],
  ESP: [-3.7, 40.4],
  PRT: [-8.2, 39.5],
  IND: [79.0, 22.4],
  CHN: [104.2, 35.8],
  BRA: [-51.9, -14.2],
  AUS: [133.8, -25.3],
  IDN: [113.9, -0.8],
  JPN: [138.3, 36.2],
  NZL: [172.5, -41.5],
  CHL: [-71.5, -35.7],
  ZAF: [24.0, -29.0],
  MEX: [-102.5, 23.6],
  MYS: [109.5, 3.8],
  PHL: [122.0, 12.8],
  ITA: [12.6, 42.8],
  DEU: [10.4, 51.2],
  TUR: [35.2, 39.0],
  SAU: [45.1, 23.9],
  ARG: [-64.0, -34.6],
  EGY: [30.8, 26.8],
  KOR: [127.8, 36.5],
  IRN: [53.7, 32.4],
  PAK: [69.3, 30.4],
  NGA: [8.7, 9.1],
  UKR: [31.2, 48.4],
  POL: [19.1, 52.1],
  VNM: [106.3, 16.0],
  THA: [100.9, 15.8],
  SWE: [16.5, 62.0],
  FIN: [25.7, 62.9],
  KAZ: [66.9, 48.0],
};

const DEFAULT_STATS: GuessGameStats = {
  currentStreak: 0,
  bestStreak: 0,
  bestScore: 0,
  totalSolved: 0,
  totalRounds: 0,
};

export function loadGuessStats(): GuessGameStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<GuessGameStats>;
    return {
      currentStreak: Number.isFinite(parsed.currentStreak) ? Math.max(0, parsed.currentStreak!) : 0,
      bestStreak: Number.isFinite(parsed.bestStreak) ? Math.max(0, parsed.bestStreak!) : 0,
      bestScore: Number.isFinite(parsed.bestScore) ? Math.max(0, parsed.bestScore!) : 0,
      totalSolved: Number.isFinite(parsed.totalSolved) ? Math.max(0, parsed.totalSolved!) : 0,
      totalRounds: Number.isFinite(parsed.totalRounds) ? Math.max(0, parsed.totalRounds!) : 0,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveGuessStats(stats: GuessGameStats): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage restrictions
  }
}

export function buildCoordsLookup(
  countries: ComputedCountry[],
  geoFeatures: Feature<Geometry>[]
): Map<string, [number, number]> {
  const featByNumeric = new Map<string, Feature<Geometry>>();
  for (const f of geoFeatures) {
    const rawId = String(f.id ?? '').padStart(3, '0');
    featByNumeric.set(rawId, f);
    featByNumeric.set(String(f.id ?? ''), f);
  }

  const map = new Map<string, [number, number]>();
  for (const c of countries) {
    const override = GAME_MAINLAND_COORDS[c.iso3] ?? MICROSTATE_COORDS[c.iso3];
    if (override) {
      map.set(c.iso3, override);
      continue;
    }
    const feat = featByNumeric.get(c.numericId) ?? featByNumeric.get(String(Number(c.numericId)));
    if (feat) {
      const centroid = geoCentroid(feat);
      if (Number.isFinite(centroid[0]) && Number.isFinite(centroid[1])) {
        map.set(c.iso3, [centroid[0], centroid[1]]);
        continue;
      }
    }
    map.set(c.iso3, [15, 20]);
  }
  return map;
}

const COMPASS_DIRECTIONS: { label: string; arrow: string }[] = [
  { label: 'North', arrow: '↑' },
  { label: 'Northeast', arrow: '↗' },
  { label: 'East', arrow: '→' },
  { label: 'Southeast', arrow: '↘' },
  { label: 'South', arrow: '↓' },
  { label: 'Southwest', arrow: '↙' },
  { label: 'West', arrow: '←' },
  { label: 'Northwest', arrow: '↖' },
];

/**
 * Great-circle Haversine distance (km) and compass bearing from `fromCoords` (guess) -> `toCoords` (target).
 */
export function computeDistanceAndDirection(
  fromCoords: [number, number],
  toCoords: [number, number]
): { distanceKm: number; direction: string; arrow: string } {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const lon1 = toRad(fromCoords[0]);
  const lat1 = toRad(fromCoords[1]);
  const lon2 = toRad(toCoords[0]);
  const lat2 = toRad(toCoords[1]);

  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(Math.max(0, 1 - a)));
  const rawKm = 6371 * c;
  const distanceKm = rawKm < 100 ? Math.round(rawKm / 10) * 10 : Math.round(rawKm / 50) * 50;

  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
  const bearing = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const sector = Math.round(bearing / 45) % 8;
  const compass = COMPASS_DIRECTIONS[sector];

  return {
    distanceKm,
    direction: compass.label,
    arrow: compass.arrow,
  };
}

/**
 * Computes Global Impact ranks (1..197) across the full dataset once per modal session.
 */
export function buildGlobalImpactRankMap(countries: ComputedCountry[]): Map<string, number> {
  const scored = countries.map((c) => ({
    iso3: c.iso3,
    score: computeGlobalImpactFootprint(c, countries).globalImpactScore,
    overall: c.overallStrength,
  }));
  scored.sort((a, b) => b.score - a.score || b.overall - a.overall);
  const map = new Map<string, number>();
  scored.forEach((item, idx) => map.set(item.iso3, idx + 1));
  return map;
}

function sanitizeClueText(text: string, countryName: string): string {
  if (!text) return 'Diversified Regional Economy';
  // Prevent accidental giveaway if a curated string contains the exact nation name
  const escaped = countryName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
  return text.replace(regex, 'this nation').trim();
}

export function buildIntelligenceClues(
  country: ComputedCountry,
  allCountries: ComputedCountry[],
  impactRankMap: Map<string, number>
): CountryIntelligenceClues {
  const tierId = classifyPowerTier(country);
  const tierMeta = POWER_TIER_MAP[tierId];
  const alliances = getCountryAlliances(country.iso3);
  const footprint = computeGlobalImpactFootprint(country, allCountries);
  const strategicPillar = sanitizeClueText(
    getPrimaryStrategicPillar(country, tierId, footprint),
    country.name
  );

  const alliancesLabel =
    alliances.length > 0
      ? alliances.map((a) => a.shortName).join(' · ')
      : `Independent / Regional ${country.region} Bloc`;

  const rawTopResource =
    country.resources.primaryResources[0] ||
    country.trade.topExports[0] ||
    `${country.resources.energyIndependence} Economy`;

  return {
    clue1: {
      region: country.region,
      powerTierLabel: tierMeta.shortLabel,
      powerTierId: tierId,
      alliancesLabel,
    },
    clue2: {
      gdpRank: country.ranks.gdp,
      gdpFormatted: formatGdp(country.gdpBillions),
      militaryRank: country.ranks.military,
      globalImpactRank: impactRankMap.get(country.iso3) ?? country.ranks.overall,
    },
    clue3: {
      topResource: sanitizeClueText(rawTopResource, country.name),
      strategicPillar,
      capital: country.capital,
    },
  };
}

/**
 * Picks 5 distinct, varied mystery nations for a fun 5-round run.
 * In Map & Silhouette mode, only picks nations that have a clear polygon in `world-atlas`.
 */
export function pickRoundCountries(
  countries: ComputedCountry[],
  mode: GuessGameMode,
  mappedNumericIds: Set<string>,
  excludeIsos: Set<string> = new Set()
): ComputedCountry[] {
  const eligible = countries.filter((c) => {
    if (excludeIsos.has(c.iso3)) return false;
    if (mode === 'map') {
      return (
        mappedNumericIds.has(c.numericId) || mappedNumericIds.has(String(Number(c.numericId)))
      );
    }
    return true;
  });

  const pool = eligible.length >= TOTAL_ROUNDS ? eligible : countries;

  // Balanced challenge mix: 2 top-45 major/regional powers + 2 mid-tier (46–115) + 1 wildcard from full pool
  const sorted = [...pool].sort((a, b) => a.ranks.overall - b.ranks.overall);
  const tierA = sorted.slice(0, Math.min(48, sorted.length));
  const tierB = sorted.slice(Math.min(48, sorted.length), Math.min(120, sorted.length));
  const tierC = sorted;

  const picked: ComputedCountry[] = [];
  const usedIsos = new Set<string>();
  const usedRegions = new Map<string, number>();

  const pickFrom = (candidates: ComputedCountry[], count: number) => {
    const shuffled = [...candidates].sort(() => Math.random() - 0.5);
    for (const c of shuffled) {
      if (picked.length >= TOTAL_ROUNDS || count <= 0) break;
      if (usedIsos.has(c.iso3)) continue;
      // Avoid picking >2 nations from the same region in a 5-round run for better variety
      if ((usedRegions.get(c.region) ?? 0) >= 2 && shuffled.length > 10) continue;
      picked.push(c);
      usedIsos.add(c.iso3);
      usedRegions.set(c.region, (usedRegions.get(c.region) ?? 0) + 1);
      count -= 1;
    }
  };

  pickFrom(tierA, 2);
  pickFrom(tierB, 2);
  pickFrom(tierC, TOTAL_ROUNDS - picked.length);

  // Shuffle final round order so difficulty varies naturally across rounds 1–5
  return picked.sort(() => Math.random() - 0.5);
}

export function buildShareableScoreText(
  mode: GuessGameMode,
  results: GuessRoundResult[],
  totalScore: number,
  stats: GuessGameStats
): string {
  const modeLabel = mode === 'map' ? 'Full World Map' : '3-Clue Mode';
  const solvedCount = results.filter((r) => r.solved).length;
  const maxScore = TOTAL_ROUNDS * POINTS_BY_ATTEMPT[1];

  const rows = results.map((r) => {
    const square = !r.solved
      ? '🟥'
      : r.pointsEarned >= POINTS_BY_ATTEMPT[1]
        ? '🟩'
        : r.pointsEarned >= POINTS_BY_ATTEMPT[2]
          ? '🟨'
          : '🟧';
    const detail = !r.solved
      ? 'Missed'
      : r.pointsEarned >= POINTS_BY_ATTEMPT[1]
        ? 'Clean'
        : r.pointsEarned >= POINTS_BY_ATTEMPT[2]
          ? 'With Hint'
          : 'Clue 3';
    return `${r.roundNumber}. ${square} ${r.pointsEarned} pts (${detail})`;
  });

  return [
    `Sovereign Index — Guess the Country (${modeLabel})`,
    `Score: ${totalScore.toLocaleString()} / ${maxScore.toLocaleString()} · ${solvedCount}/${results.length} Solved · Streak: ${stats.currentStreak} (Best: ${stats.bestStreak})`,
    ...rows,
  ].join('\n');
}

// Optional subtle Web Audio feedback (zero external audio dependencies)
export function playFeedbackTone(type: 'correct' | 'wrong' | 'finish', muted: boolean): void {
  if (muted || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playNote = (freq: number, start: number, duration: number, gainPeak: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    };

    if (type === 'correct') {
      playNote(523.25, now, 0.14, 0.08); // C5
      playNote(659.25, now + 0.08, 0.2, 0.09); // E5
    } else if (type === 'wrong') {
      playNote(240, now, 0.14, 0.06);
      playNote(196, now + 0.08, 0.16, 0.06);
    } else {
      playNote(523.25, now, 0.14, 0.07);
      playNote(659.25, now + 0.09, 0.14, 0.08);
      playNote(783.99, now + 0.18, 0.28, 0.09);
    }
    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, 650);
  } catch {
    // ignore Web Audio restrictions
  }
}

/**
 * Generates 4 multiple-choice options (1 mystery country + 3 plausible nearby/regional countries)
 * shuffled randomly so the correct answer appears unpredictably across A, B, C, and D.
 */
export function buildQuickPickOptions(
  target: ComputedCountry,
  allCountries: ComputedCountry[],
  coordsLookup: Map<string, [number, number]>
): ComputedCountry[] {
  const targetCoords = coordsLookup.get(target.iso3) ?? [0, 0];

  const shuffleArray = <T,>(items: T[]): T[] => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  // Rank same-region neighbors by geographic proximity & recognizability
  const sameRegion = allCountries
    .filter((c) => c.iso3 !== target.iso3 && c.region === target.region)
    .map((c) => {
      const coords = coordsLookup.get(c.iso3) ?? [0, 0];
      const { distanceKm } = computeDistanceAndDirection(targetCoords, coords);
      return { country: c, score: distanceKm + c.ranks.overall * 10 };
    })
    .sort((a, b) => a.score - b.score)
    .map((item) => item.country);

  // Fallback to closest countries outside the region if needed
  const nearbyOtherRegion = allCountries
    .filter((c) => c.iso3 !== target.iso3 && c.region !== target.region)
    .map((c) => {
      const coords = coordsLookup.get(c.iso3) ?? [0, 0];
      const { distanceKm } = computeDistanceAndDirection(targetCoords, coords);
      return { country: c, score: distanceKm + c.ranks.overall * 10 };
    })
    .sort((a, b) => a.score - b.score)
    .map((item) => item.country);

  // Randomly sample from the top 8 closest regional neighbors so options stay plausible yet varied
  const regionalPool = shuffleArray(sameRegion.slice(0, 8));
  const distractors: ComputedCountry[] = [];

  for (const candidate of [...regionalPool, ...sameRegion.slice(8), ...nearbyOtherRegion]) {
    if (distractors.length >= 3) break;
    if (!distractors.some((d) => d.iso3 === candidate.iso3)) {
      distractors.push(candidate);
    }
  }

  return shuffleArray([target, ...distractors.slice(0, 3)]);
}

/**
 * Generates a concise, factual 1-line strategic summary for the Post-Guess Country Snapshot Card.
 */
export function buildStrategicFact(
  country: ComputedCountry,
  allCountries: ComputedCountry[]
): string {
  const tierId = classifyPowerTier(country);
  const footprint = computeGlobalImpactFootprint(country, allCountries);
  const pillar = getPrimaryStrategicPillar(country, tierId, footprint);
  const alliances = getCountryAlliances(country.iso3);
  const topResource = country.resources.primaryResources[0];

  if (alliances.length > 0 && topResource) {
    return `${pillar} · Key member of ${alliances
      .slice(0, 2)
      .map((a) => a.shortName)
      .join(' & ')} with notable strength in ${topResource.toLowerCase()}.`;
  }
  if (topResource) {
    return `${pillar} · Known globally for ${topResource.toLowerCase()} and ranked #${country.ranks.overall} overall.`;
  }
  if (alliances.length > 0) {
    return `${pillar} · Plays an active role in ${alliances
      .slice(0, 2)
      .map((a) => a.shortName)
      .join(' & ')} within ${country.region}.`;
  }
  return `${pillar} · Ranked #${country.ranks.gdp} in nominal GDP and #${country.ranks.military} in defense strength globally.`;
}
