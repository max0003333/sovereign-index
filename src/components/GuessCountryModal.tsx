import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import type { Feature, Geometry } from 'geojson';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Compass,
  Copy,
  ExternalLink,
  Eye,
  FileSearch,
  Flame,
  Globe,
  Lightbulb,
  Lock,
  RotateCcw,
  Search,
  Trophy,
  Volume2,
  VolumeX,
  X,
  XCircle,
} from 'lucide-react';
import { ComputedCountry } from '../types';
import { formatGdp, formatPopulation, iso2ToFlag } from '../utils/metrics';
import { applyLocaleMapBoundaries } from '../utils/regionalMapBoundaries';
import { classifyPowerTier, POWER_TIER_MAP } from '../data/powerTiersData';
import {
  buildCoordsLookup,
  buildGlobalImpactRankMap,
  buildIntelligenceClues,
  buildQuickPickOptions,
  buildShareableScoreText,
  buildStrategicFact,
  computeDistanceAndDirection,
  GuessAttempt,
  GuessGameMode,
  GuessGameStats,
  GuessRoundResult,
  loadGuessStats,
  MAX_ATTEMPTS,
  pickRoundCountries,
  playFeedbackTone,
  POINTS_BY_ATTEMPT,
  saveGuessStats,
  TOTAL_ROUNDS,
} from '../utils/guessCountryHelpers';
import { GuessMiniMap } from './GuessMiniMap';

interface GuessCountryModalProps {
  isOpen: boolean;
  onClose: () => void;
  countries: ComputedCountry[];
  boundaryLocaleIso3: string;
  isDark: boolean;
  onOpenCountryProfile: (country: ComputedCountry) => void;
}

const CHOICE_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const GuessCountryModal: React.FC<GuessCountryModalProps> = ({
  isOpen,
  onClose,
  countries,
  boundaryLocaleIso3,
  isDark,
  onOpenCountryProfile,
}) => {
  const [mode, setMode] = useState<GuessGameMode>('map');
  const [stats, setStats] = useState<GuessGameStats>(() => loadGuessStats());
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Build world-atlas GeoJSON features once (locale-aware for official India borders)
  const geoFeatures = useMemo<Feature<Geometry, Record<string, unknown>>[]>(() => {
    const topology = worldAtlas as unknown as Topology<{ countries: GeometryCollection }>;
    const raw = feature(topology, topology.objects.countries).features as Feature<
      Geometry,
      Record<string, unknown>
    >[];
    return applyLocaleMapBoundaries(raw, boundaryLocaleIso3);
  }, [boundaryLocaleIso3]);

  const mappedNumericIds = useMemo(() => {
    const set = new Set<string>();
    for (const f of geoFeatures) {
      const rawId = String(f.id ?? '').padStart(3, '0');
      set.add(rawId);
      set.add(String(f.id ?? ''));
    }
    return set;
  }, [geoFeatures]);

  const coordsLookup = useMemo(
    () => buildCoordsLookup(countries, geoFeatures),
    [countries, geoFeatures]
  );

  const impactRankMap = useMemo(() => buildGlobalImpactRankMap(countries), [countries]);

  // Run state (5-round quick session)
  const [runSeed, setRunSeed] = useState<number>(0);
  const [roundQueue, setRoundQueue] = useState<ComputedCountry[]>([]);
  const [roundIndex, setRoundIndex] = useState<number>(0);
  const [attempts, setAttempts] = useState<GuessAttempt[]>([]);
  const [revealedClues, setRevealedClues] = useState<number>(1);
  const [showMapHint, setShowMapHint] = useState<boolean>(false);
  const [roundFinished, setRoundFinished] = useState<boolean>(false);
  const [roundSolved, setRoundSolved] = useState<boolean>(false);
  const [roundPoints, setRoundPoints] = useState<number>(0);
  const [selectedGuess, setSelectedGuess] = useState<ComputedCountry | null>(null);
  const [results, setResults] = useState<GuessRoundResult[]>([]);
  const [runFinished, setRunFinished] = useState<boolean>(false);
  const [copiedScore, setCopiedScore] = useState<boolean>(false);

  // Optional instant-search dropdown state
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [dropdownOpen, setDropdownOpen] = useState<boolean>(false);
  const [highlightedIdx, setHighlightedIdx] = useState<number>(0);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const dropdownContainerRef = useRef<HTMLDivElement | null>(null);
  const snapshotCardRef = useRef<HTMLDivElement | null>(null);
  const previousRunIsosRef = useRef<Set<string>>(new Set());

  const startNewRun = useCallback(
    (targetMode: GuessGameMode) => {
      const picked = pickRoundCountries(
        countries,
        targetMode,
        mappedNumericIds,
        previousRunIsosRef.current
      );
      previousRunIsosRef.current = new Set(picked.map((c) => c.iso3));
      setRunSeed((s) => s + 1);
      setRoundQueue(picked);
      setRoundIndex(0);
      setAttempts([]);
      setRevealedClues(1);
      setShowMapHint(false);
      setRoundFinished(false);
      setRoundSolved(false);
      setRoundPoints(0);
      setSelectedGuess(null);
      setResults([]);
      setRunFinished(false);
      setCopiedScore(false);
      setSearchQuery('');
      setDropdownOpen(false);
      setHighlightedIdx(0);
    },
    [countries, mappedNumericIds]
  );

  // Initialize first run when modal opens if queue is empty
  useEffect(() => {
    if (isOpen && roundQueue.length === 0 && countries.length > 0) {
      startNewRun(mode);
    }
  }, [isOpen, roundQueue.length, countries.length, mode, startNewRun]);

  // Close search dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [dropdownOpen]);

  // Smoothly keep the Post-Guess Country Snapshot Card in view when revealed
  useEffect(() => {
    if (roundFinished && snapshotCardRef.current) {
      window.setTimeout(() => {
        snapshotCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }, [roundFinished]);

  const targetCountry = roundQueue[roundIndex] ?? null;

  const targetCoords = useMemo<[number, number]>(() => {
    if (!targetCountry) return [15, 20];
    return coordsLookup.get(targetCountry.iso3) ?? [15, 20];
  }, [targetCountry, coordsLookup]);

  const intelligenceClues = useMemo(() => {
    if (!targetCountry) return null;
    return buildIntelligenceClues(targetCountry, countries, impactRankMap);
  }, [targetCountry, countries, impactRankMap]);

  // 4 ready-made shuffled A/B/C/D options generated freshly for every round
  const choiceOptions = useMemo(() => {
    if (!targetCountry) return [];
    // Include runSeed & roundIndex in deps so every round shuffles cleanly and stays stable while playing
    void runSeed;
    void roundIndex;
    return buildQuickPickOptions(targetCountry, countries, coordsLookup);
  }, [targetCountry, countries, coordsLookup, runSeed, roundIndex]);

  const targetStrategicFact = useMemo(() => {
    if (!targetCountry) return '';
    return buildStrategicFact(targetCountry, countries);
  }, [targetCountry, countries]);

  const targetPowerTierMeta = useMemo(() => {
    if (!targetCountry) return null;
    return POWER_TIER_MAP[classifyPowerTier(targetCountry)];
  }, [targetCountry]);

  const filteredCountryOptions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sorted = [...countries].sort((a, b) => a.name.localeCompare(b.name));
    if (!q) {
      return [...countries]
        .sort((a, b) => a.ranks.overall - b.ranks.overall)
        .slice(0, 12);
    }
    const startsWith: ComputedCountry[] = [];
    const includes: ComputedCountry[] = [];
    for (const c of sorted) {
      const nameLower = c.name.toLowerCase();
      const isoLower = c.iso3.toLowerCase();
      if (nameLower.startsWith(q) || isoLower === q) {
        startsWith.push(c);
      } else if (nameLower.includes(q)) {
        includes.push(c);
      }
    }
    return [...startsWith, ...includes].slice(0, 12);
  }, [countries, searchQuery]);

  // Potential points for current question (300 pts clean, 200 pts with Hint/Clue 2, 100 pts on Clue 3)
  const activeStepNumber = useMemo(() => {
    if (mode === 'clues') {
      return Math.min(MAX_ATTEMPTS, revealedClues);
    }
    return showMapHint ? 2 : 1;
  }, [mode, revealedClues, showMapHint]);

  const currentPossiblePoints = POINTS_BY_ATTEMPT[activeStepNumber] ?? 100;

  const totalRunScore = useMemo(
    () => results.reduce((sum, r) => sum + r.pointsEarned, 0),
    [results]
  );

  const commitRoundOutcome = useCallback(
    (
      solved: boolean,
      finalAttempts: GuessAttempt[],
      pointsEarned: number,
      pickedCountry: ComputedCountry | null
    ) => {
      if (!targetCountry) return;
      const roundRes: GuessRoundResult = {
        roundNumber: roundIndex + 1,
        target: targetCountry,
        solved,
        attemptsUsed: finalAttempts.length,
        pointsEarned,
        guesses: finalAttempts,
      };
      const nextResults = [...results, roundRes];
      const nextRunScore = nextResults.reduce((sum, r) => sum + r.pointsEarned, 0);

      setSelectedGuess(pickedCountry);
      setRoundFinished(true);
      setRoundSolved(solved);
      setRoundPoints(pointsEarned);
      setRevealedClues(3);
      setResults(nextResults);
      setDropdownOpen(false);
      setSearchQuery('');

      setStats((prev) => {
        const nextCurrentStreak = solved ? prev.currentStreak + 1 : 0;
        const nextBestStreak = Math.max(prev.bestStreak, nextCurrentStreak);
        const nextBestScore =
          nextResults.length >= TOTAL_ROUNDS
            ? Math.max(prev.bestScore, nextRunScore)
            : prev.bestScore;
        const updated: GuessGameStats = {
          currentStreak: nextCurrentStreak,
          bestStreak: nextBestStreak,
          bestScore: nextBestScore,
          totalSolved: prev.totalSolved + (solved ? 1 : 0),
          totalRounds: prev.totalRounds + 1,
        };
        saveGuessStats(updated);
        return updated;
      });

      playFeedbackTone(solved ? 'correct' : 'wrong', isMuted);
    },
    [targetCountry, roundIndex, results, isMuted]
  );

  // Instant 1-tap answer evaluation: immediately highlights green/red feedback & displays the Country Snapshot Card
  const handleGuessCountry = useCallback(
    (guessed: ComputedCountry) => {
      if (!targetCountry || roundFinished) return;

      const isCorrect = guessed.iso3 === targetCountry.iso3;
      const guessedCoords = coordsLookup.get(guessed.iso3) ?? [0, 0];
      const { distanceKm, direction, arrow } = isCorrect
        ? { distanceKm: 0, direction: 'Exact Match', arrow: '✓' }
        : computeDistanceAndDirection(guessedCoords, targetCoords);

      const newAttempt: GuessAttempt = {
        country: guessed,
        isCorrect,
        distanceKm,
        direction,
        arrow,
      };
      const nextAttempts = [...attempts, newAttempt];
      setAttempts(nextAttempts);

      const earned = isCorrect ? currentPossiblePoints : 0;
      commitRoundOutcome(isCorrect, nextAttempts, earned, guessed);
    },
    [
      targetCountry,
      roundFinished,
      coordsLookup,
      targetCoords,
      attempts,
      currentPossiblePoints,
      commitRoundOutcome,
    ]
  );

  const handleRevealAnswer = useCallback(() => {
    if (roundFinished || !targetCountry) return;
    commitRoundOutcome(false, attempts, 0, null);
  }, [roundFinished, targetCountry, commitRoundOutcome, attempts]);

  const handleNextRound = useCallback(() => {
    if (roundIndex + 1 >= TOTAL_ROUNDS) {
      setRunFinished(true);
      playFeedbackTone('finish', isMuted);
      return;
    }
    setRoundIndex((prev) => prev + 1);
    setAttempts([]);
    setRevealedClues(1);
    setShowMapHint(false);
    setRoundFinished(false);
    setRoundSolved(false);
    setRoundPoints(0);
    setSelectedGuess(null);
    setSearchQuery('');
    setDropdownOpen(false);
    setHighlightedIdx(0);
  }, [roundIndex, isMuted]);

  // Escape & optional A/B/C/D quick-select keyboard shortcuts when not typing in search input
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (dropdownOpen) {
          setDropdownOpen(false);
        } else {
          onClose();
        }
        return;
      }

      const activeTag = document.activeElement?.tagName.toLowerCase();
      const isTyping = activeTag === 'input' || activeTag === 'textarea';
      if (isTyping || runFinished || e.metaKey || e.ctrlKey || e.altKey) return;

      if (!roundFinished && choiceOptions.length === 4) {
        const keyLower = e.key.toLowerCase();
        const keyMap: Record<string, number> = {
          a: 0,
          '1': 0,
          b: 1,
          '2': 1,
          c: 2,
          '3': 2,
          d: 3,
          '4': 3,
        };
        if (keyLower in keyMap) {
          e.preventDefault();
          handleGuessCountry(choiceOptions[keyMap[keyLower]]);
        }
      } else if (roundFinished && e.key === 'Enter') {
        e.preventDefault();
        handleNextRound();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isOpen,
    dropdownOpen,
    onClose,
    runFinished,
    roundFinished,
    choiceOptions,
    handleGuessCountry,
    handleNextRound,
  ]);

  const handleSwitchMode = (nextMode: GuessGameMode) => {
    if (nextMode === mode) return;
    setMode(nextMode);
    startNewRun(nextMode);
  };

  const handleCopyScore = async () => {
    const shareText = buildShareableScoreText(mode, results, totalRunScore, stats);
    try {
      await navigator.clipboard.writeText(shareText);
      setCopiedScore(true);
      window.setTimeout(() => setCopiedScore(false), 2200);
    } catch {
      try {
        const el = document.createElement('textarea');
        el.value = shareText;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
        setCopiedScore(true);
        window.setTimeout(() => setCopiedScore(false), 2200);
      } catch {
        // ignore
      }
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setDropdownOpen(true);
      setHighlightedIdx((prev) =>
        filteredCountryOptions.length > 0 ? (prev + 1) % filteredCountryOptions.length : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setDropdownOpen(true);
      setHighlightedIdx((prev) =>
        filteredCountryOptions.length > 0
          ? (prev - 1 + filteredCountryOptions.length) % filteredCountryOptions.length
          : 0
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const candidate = filteredCountryOptions[highlightedIdx];
      if (candidate) {
        handleGuessCountry(candidate);
      }
    }
  };

  if (!isOpen) return null;

  const solvedCount = results.filter((r) => r.solved).length;
  const maxRunScore = TOTAL_ROUNDS * POINTS_BY_ATTEMPT[1];
  const latestSummaryCountry = results[results.length - 1]?.target ?? targetCountry;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-950/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guess-country-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[94vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        {/* Top Modal Header + Mode Switcher + Compact HUD */}
        <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center shrink-0">
                <Compass className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              </div>
              <div className="min-w-0">
                <h2
                  id="guess-country-modal-title"
                  className="text-base font-bold text-slate-900 dark:text-slate-100 leading-tight truncate"
                >
                  Guess the Country
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Tap one of the 4 choices below to identify the highlighted country
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? 'Unmute game sounds' : 'Mute game sounds'}
                title={isMuted ? 'Unmute sounds' : 'Mute sounds'}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Guess the Country challenge"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>
          </div>

          {/* Mode Switcher + Tabular Score & Streak HUD */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div
              role="tablist"
              aria-label="Challenge mode"
              className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'map'}
                onClick={() => handleSwitchMode('map')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'map'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>Full World Map</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'clues'}
                onClick={() => handleSwitchMode('clues')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mode === 'clues'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <FileSearch className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>3-Clue Mode</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
              <span>
                Question{' '}
                <strong className="text-slate-900 dark:text-slate-100">
                  {Math.min(roundIndex + 1, TOTAL_ROUNDS)}/{TOTAL_ROUNDS}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span>
                Score{' '}
                <strong className="text-blue-700 dark:text-blue-400">
                  {totalRunScore.toLocaleString()}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Streak</span>
                <strong className="text-slate-900 dark:text-slate-100">{stats.currentStreak}</strong>
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Best</span>
                <strong className="text-slate-900 dark:text-slate-100">{stats.bestStreak}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
          {runFinished ? (
            /* 5-Round Final Summary Card */
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {mode === 'map' ? 'Full World Map Run Complete' : '3-Clue Mode Run Complete'}
                  </div>
                  <h3 className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {totalRunScore.toLocaleString()} / {maxRunScore.toLocaleString()} pts
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {solvedCount === TOTAL_ROUNDS
                      ? 'Perfect 5/5 sweep — every single country identified!'
                      : solvedCount >= 3
                        ? `Great job — you identified ${solvedCount} of ${TOTAL_ROUNDS} countries.`
                        : `You identified ${solvedCount} of ${TOTAL_ROUNDS} countries. Open any profile below to explore more.`}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5 shrink-0">
                  <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Solved</div>
                    <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {solvedCount}/{TOTAL_ROUNDS}
                    </div>
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Streak</div>
                    <div className="text-base font-bold font-mono tabular-nums text-amber-700 dark:text-amber-400">
                      {stats.currentStreak}
                    </div>
                  </div>
                  <div className="px-3 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center">
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">Best</div>
                    <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                      {stats.bestStreak}
                    </div>
                  </div>
                </div>
              </div>

              {/* 5-Round Breakdown */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
                {results.map((r) => (
                  <div
                    key={`${r.roundNumber}-${r.target.iso3}`}
                    className="px-4 py-3 bg-white dark:bg-slate-900 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-mono tabular-nums text-slate-400 w-5 shrink-0">
                        #{r.roundNumber}
                      </span>
                      {r.solved ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                      )}
                      <span className="text-base leading-none shrink-0" aria-hidden="true">
                        {iso2ToFlag(r.target.iso2)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {r.target.name}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {r.target.capital} · {r.target.region} · {formatGdp(r.target.gdpBillions)} GDP
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-xs font-mono font-semibold tabular-nums ${
                          r.solved
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        +{r.pointsEarned} pts
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenCountryProfile(r.target)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 hover:border-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Profile</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Summary Footer Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  {latestSummaryCountry && (
                    <button
                      type="button"
                      onClick={() => onOpenCountryProfile(latestSummaryCountry)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-slate-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Open Full Country Profile</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopyScore}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedScore ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                        <span>Score Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Score</span>
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => startNewRun(mode)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Play Again</span>
                </button>
              </div>
            </div>
          ) : targetCountry ? (
            /* Active Question View */
            <div className="space-y-3.5">
              {mode === 'map' ? (
                /* Full Interactive World Map with Wide Centered Framing */
                <div className="space-y-2.5">
                  <GuessMiniMap
                    geoFeatures={geoFeatures}
                    targetCountry={targetCountry}
                    targetCoords={targetCoords}
                    coordsLookup={coordsLookup}
                    attempts={attempts}
                    isRevealed={roundFinished}
                    isDark={isDark}
                  />

                  {/* Optional 1-Click Hint Strip (Region, Capital City & Flag) */}
                  {!roundFinished && showMapHint && (
                    <div className="px-4 py-2.5 rounded-xl bg-amber-50/85 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/80 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-200">
                        <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                        <span>Hint:</span>
                      </span>
                      <span className="text-slate-700 dark:text-slate-300">
                        Region:{' '}
                        <strong className="text-slate-900 dark:text-slate-100">
                          {targetCountry.region}
                        </strong>
                      </span>
                      <span className="text-slate-700 dark:text-slate-300">
                        Capital:{' '}
                        <strong className="text-slate-900 dark:text-slate-100">
                          {targetCountry.capital}
                        </strong>
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                        Flag:
                        <span className="text-lg leading-none" aria-label="Mystery country flag">
                          {iso2ToFlag(targetCountry.iso2)}
                        </span>
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                /* Optional 3-Clue Mode */
                intelligenceClues && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        Answer early for bonus points —{' '}
                        <strong className="text-slate-900 dark:text-slate-100">
                          Clue 1: 300 pts · Clue 2: 200 pts · Clue 3: 100 pts
                        </strong>
                      </div>
                      {!roundFinished && revealedClues < 3 && (
                        <button
                          type="button"
                          onClick={() => setRevealedClues((prev) => Math.min(3, prev + 1))}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Reveal Clue {revealedClues + 1}</span>
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            Clue 1 · Geopolitics
                          </span>
                          <span className="text-[11px] font-mono font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                            300 pts
                          </span>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Region</div>
                            <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                              {intelligenceClues.clue1.region}
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Power Tier</div>
                            <div
                              className={`font-semibold mt-0.5 ${
                                POWER_TIER_MAP[intelligenceClues.clue1.powerTierId].accentTextClasses
                              }`}
                            >
                              {intelligenceClues.clue1.powerTierLabel}
                            </div>
                          </div>
                          <div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400">Alliances</div>
                            <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 leading-snug">
                              {intelligenceClues.clue1.alliancesLabel}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div
                        className={`p-4 rounded-xl border space-y-2.5 transition-opacity ${
                          revealedClues >= 2
                            ? 'bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800'
                            : 'bg-slate-50/40 dark:bg-slate-950/30 border-dashed border-slate-200 dark:border-slate-800 opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            Clue 2 · Global Ranks
                          </span>
                          <span className="text-[11px] font-mono font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                            200 pts
                          </span>
                        </div>
                        {revealedClues >= 2 ? (
                          <div className="space-y-2 text-xs">
                            <div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                Nominal GDP Rank
                              </div>
                              <div className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                                #{intelligenceClues.clue2.gdpRank} of {countries.length}{' '}
                                <span className="font-sans font-normal text-slate-500 dark:text-slate-400">
                                  ({intelligenceClues.clue2.gdpFormatted})
                                </span>
                              </div>
                            </div>
                            <div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                Military Power Rank
                              </div>
                              <div className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                                #{intelligenceClues.clue2.militaryRank} of {countries.length}
                              </div>
                            </div>
                            <div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                Global Impact Rank
                              </div>
                              <div className="font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                                #{intelligenceClues.clue2.globalImpactRank} of {countries.length}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="py-5 flex flex-col items-center justify-center text-center gap-1.5 text-slate-400 dark:text-slate-500">
                            <Lock className="w-4 h-4" />
                            <span className="text-xs">Click Reveal Clue 2 to unlock</span>
                          </div>
                        )}
                      </div>

                      <div
                        className={`p-4 rounded-xl border space-y-2.5 transition-opacity ${
                          revealedClues >= 3
                            ? 'bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800'
                            : 'bg-slate-50/40 dark:bg-slate-950/30 border-dashed border-slate-200 dark:border-slate-800 opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            Clue 3 · Key Intel
                          </span>
                          <span className="text-[11px] font-mono font-semibold tabular-nums text-slate-600 dark:text-slate-400">
                            100 pts
                          </span>
                        </div>
                        {revealedClues >= 3 ? (
                          <div className="space-y-2 text-xs">
                            <div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                Capital City
                              </div>
                              <div className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                                {intelligenceClues.clue3.capital}
                              </div>
                            </div>
                            <div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                Top Resource / Base
                              </div>
                              <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 leading-snug">
                                {intelligenceClues.clue3.topResource}
                              </div>
                            </div>
                            <div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                Strategic Pillar
                              </div>
                              <div className="font-medium text-slate-800 dark:text-slate-200 mt-0.5 leading-snug">
                                {intelligenceClues.clue3.strategicPillar}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="py-5 flex flex-col items-center justify-center text-center gap-1.5 text-slate-400 dark:text-slate-500">
                            <Lock className="w-4 h-4" />
                            <span className="text-xs">Click Reveal Clue 3 to unlock</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )
              )}

              {/* Always-Visible 4 Ready-to-Click Multiple-Choice Options (A, B, C, D) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {roundFinished
                      ? roundSolved
                        ? `Correct! You earned +${roundPoints} pts`
                        : selectedGuess
                          ? `You picked ${selectedGuess.name} — the highlighted country is ${targetCountry.name}`
                          : `Answer revealed: ${targetCountry.name}`
                      : 'Which country is this? Tap A, B, C, or D:'}
                  </span>
                  {!roundFinished && (
                    <span className="text-[11px] font-mono font-semibold tabular-nums text-blue-700 dark:text-blue-400">
                      +{currentPossiblePoints} pts
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {choiceOptions.map((option, idx) => {
                    const letter = CHOICE_LETTERS[idx] ?? String(idx + 1);
                    const isTarget = option.iso3 === targetCountry.iso3;
                    const isUserPick = selectedGuess?.iso3 === option.iso3;

                    let cardClasses =
                      'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50/60 dark:hover:bg-blue-950/35 cursor-pointer';
                    let badgeClasses =
                      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700';

                    if (roundFinished) {
                      if (isTarget) {
                        cardClasses =
                          'bg-emerald-50 dark:bg-emerald-950/45 border-emerald-500 dark:border-emerald-500 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-500/30 cursor-default';
                        badgeClasses =
                          'bg-emerald-600 text-white border-emerald-600';
                      } else if (isUserPick && !isTarget) {
                        cardClasses =
                          'bg-rose-50 dark:bg-rose-950/45 border-rose-500 dark:border-rose-500 text-rose-950 dark:text-rose-100 ring-1 ring-rose-500/30 cursor-default';
                        badgeClasses =
                          'bg-rose-600 text-white border-rose-600';
                      } else {
                        cardClasses =
                          'bg-slate-50/70 dark:bg-slate-950/40 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 opacity-55 cursor-default';
                        badgeClasses =
                          'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-500 border-slate-200 dark:border-slate-800';
                      }
                    }

                    return (
                      <button
                        key={option.iso3}
                        type="button"
                        disabled={roundFinished}
                        onClick={() => handleGuessCountry(option)}
                        className={`group flex items-center justify-between gap-3 px-3.5 py-3 rounded-xl border text-left transition-all ${cardClasses}`}
                      >
                        <span className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg border font-mono text-xs font-bold flex items-center justify-center shrink-0 transition-colors ${badgeClasses}`}
                          >
                            {letter}
                          </span>
                          <span className="text-2xl leading-none shrink-0" aria-hidden="true">
                            {iso2ToFlag(option.iso2)}
                          </span>
                          <span className="text-sm font-semibold truncate">{option.name}</span>
                        </span>

                        {roundFinished && isTarget && (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        )}
                        {roundFinished && isUserPick && !isTarget && (
                          <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Search Input + Hint & Reveal Controls (Active) OR Instant Country Snapshot Card (Answered) */}
              {!roundFinished ? (
                <div ref={dropdownContainerRef} className="relative pt-0.5">
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        value={searchQuery}
                        onFocus={() => setDropdownOpen(true)}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setDropdownOpen(true);
                          setHighlightedIdx(0);
                        }}
                        onKeyDown={handleInputKeyDown}
                        placeholder="Optional: type any country name instead..."
                        aria-label="Optional: type any country name to guess"
                        aria-expanded={dropdownOpen}
                        aria-autocomplete="list"
                        className="w-full pl-9 pr-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600 dark:focus:border-blue-400"
                      />
                    </div>

                    {mode === 'map' && (
                      <button
                        type="button"
                        onClick={() => setShowMapHint(true)}
                        disabled={showMapHint}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                          showMapHint
                            ? 'bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800 opacity-70 cursor-default'
                            : 'bg-amber-50 dark:bg-amber-950/50 text-amber-900 dark:text-amber-200 border-amber-200 dark:border-amber-800 hover:border-amber-500 cursor-pointer'
                        }`}
                      >
                        <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                        <span>{showMapHint ? 'Hint Shown' : 'Show Hint'}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={handleRevealAnswer}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>Reveal Answer</span>
                    </button>
                  </div>

                  {dropdownOpen && (
                    <div
                      role="listbox"
                      aria-label="Matching countries"
                      className="mt-1.5 max-h-48 overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl divide-y divide-slate-100 dark:divide-slate-800"
                    >
                      {filteredCountryOptions.length === 0 ? (
                        <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                          No matching country found. Try another spelling.
                        </div>
                      ) : (
                        filteredCountryOptions.map((option, idx) => {
                          const isActive = idx === highlightedIdx;
                          return (
                            <button
                              key={option.iso3}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onMouseEnter={() => setHighlightedIdx(idx)}
                              onClick={() => handleGuessCountry(option)}
                              className={`w-full px-3.5 py-2 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                                isActive
                                  ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-950 dark:text-blue-100'
                                  : 'text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                              }`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <span className="text-base leading-none shrink-0" aria-hidden="true">
                                  {iso2ToFlag(option.iso2)}
                                </span>
                                <span className="font-semibold truncate">{option.name}</span>
                                <span className="text-[11px] text-slate-400 shrink-0">
                                  {option.region}
                                </span>
                              </span>
                              <span className="text-[11px] font-mono text-slate-400 shrink-0">
                                {option.iso3}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              ) : (
                /* Instant Post-Answer Country Snapshot Card */
                <div
                  ref={snapshotCardRef}
                  className={`p-4 sm:p-5 rounded-xl border space-y-3.5 ${
                    roundSolved
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800'
                      : selectedGuess
                        ? 'bg-rose-50/45 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/70'
                        : 'bg-slate-50 dark:bg-slate-950/70 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {/* Snapshot Header: Flag, Name, Capital, Region & Result */}
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className="text-4xl leading-none shrink-0" aria-hidden="true">
                        {iso2ToFlag(targetCountry.iso2)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-xs font-semibold ${
                              roundSolved
                                ? 'text-emerald-800 dark:text-emerald-300'
                                : selectedGuess
                                  ? 'text-rose-700 dark:text-rose-300'
                                  : 'text-slate-600 dark:text-slate-400'
                            }`}
                          >
                            {roundSolved
                              ? `Correct! +${roundPoints} pts`
                              : selectedGuess
                                ? `Incorrect — You picked ${selectedGuess.name}`
                                : 'Answer Revealed'}
                          </span>
                          {roundSolved && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                              <Award className="w-3.5 h-3.5" />
                              <span>Streak {stats.currentStreak}</span>
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-tight truncate">
                          {targetCountry.name}
                        </h3>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                          Capital:{' '}
                          <strong className="text-slate-800 dark:text-slate-200">
                            {targetCountry.capital}
                          </strong>{' '}
                          · {targetCountry.region}
                        </div>
                      </div>
                    </div>

                    {targetPowerTierMeta && (
                      <span
                        className={`inline-flex items-center self-start px-2.5 py-1 text-[11px] font-semibold rounded-md border whitespace-nowrap shrink-0 ${targetPowerTierMeta.badgeClasses}`}
                      >
                        {targetPowerTierMeta.shortLabel}
                      </span>
                    )}
                  </div>

                  {/* 4 Key Snapshot Stats */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Nominal GDP</div>
                      <div className="mt-0.5 text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {formatGdp(targetCountry.gdpBillions)}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        Rank #{targetCountry.ranks.gdp} Global
                      </div>
                    </div>

                    <div className="px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Military Rank</div>
                      <div className="mt-0.5 text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        #{targetCountry.ranks.military} of {countries.length}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        Score {targetCountry.militaryScore.toFixed(1)}/100
                      </div>
                    </div>

                    <div className="px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Population</div>
                      <div className="mt-0.5 text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        {formatPopulation(targetCountry.populationM)}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">
                        {targetCountry.region}
                      </div>
                    </div>

                    <div className="px-3 py-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800">
                      <div className="text-[11px] text-slate-500 dark:text-slate-400">Overall Power</div>
                      <div className="mt-0.5 text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                        #{targetCountry.ranks.overall} of {countries.length}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {targetCountry.overallStrength.toFixed(1)} / 100
                      </div>
                    </div>
                  </div>

                  {/* 1-Line Strategic Fact */}
                  <div className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      Strategic Fact:{' '}
                    </span>
                    {targetStrategicFact}
                  </div>

                  {/* Two Clear Actions: Open Full Country Profile & Next Country -> */}
                  <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenCountryProfile(targetCountry)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      <span>Open Full Country Profile</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNextRound}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span>
                        {roundIndex + 1 >= TOTAL_ROUNDS ? 'See Final Score' : 'Next Country'}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};
