import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Code2,
  Compass,
  Download,
  Globe2,
  Info,
  Moon,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import { COUNTRIES, REGIONS } from './data/countries';
import { ALLIANCE_MAP, ALLIANCES, computeAllianceStats } from './data/alliances';
import {
  ActiveView,
  AllianceDefinition,
  AllianceId,
  AviationHub,
  ComputedCountry,
  ConflictStatus,
  GlobalIndexKey,
  InfluenceType,
  MapMetric,
  Region,
  StrengthWeights,
  TradeChokepoint,
} from './types';
import {
  computeCountryMetrics,
  DEFAULT_WEIGHTS,
  exportCountriesToCsv,
  formatBudget,
  formatGdp,
  formatPerCapita,
  iso2ToFlag,
} from './utils/metrics';
import { ImpactInspectRequest, MapFocusCommand, WorldMap } from './components/WorldMap';
import { ImpactPillar } from './data/globalImpactData';
import { RankingsTable } from './components/RankingsTable';
import { InfluenceMatrix } from './components/InfluenceMatrix';
import { NationComparator } from './components/NationComparator';
import { CountryDossier } from './components/CountryDossier';
import { WeightAdjuster } from './components/WeightAdjuster';
import { AllianceBanner } from './components/AllianceBanner';
import { AlliancesView } from './components/AlliancesView';
import { DataDisclaimerModal } from './components/DataDisclaimerModal';
import { MyLocationMenu } from './components/MyLocationMenu';
import { ShareBar } from './components/ShareBar';
import { TopRankingsSpotlight } from './components/TopRankingsSpotlight';
import { EmbedRankingModal } from './components/EmbedRankingModal';
import { EmbedRankingWidget } from './components/EmbedRankingWidget';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { GuessCountryModal } from './components/GuessCountryModal';
import { PowerTiersView } from './components/PowerTiersView';
import { RankingChartMetric } from './utils/shareAndChart';
import { DISCOVERY_PRESET_MAP, DiscoveryPresetId } from './utils/discoveryPresets';
import {
  buildPersonalizedCompareIsos,
  clearManualVisitorOverride,
  detectActualVisitorCountrySync,
  detectVisitorCountrySync,
  detectVisitorCountryViaIp,
  hasIndianBrowserSignal,
  saveManualVisitorIso3,
  VisitorLocationState,
} from './utils/visitorLocation';

const NAV_ITEMS: { id: ActiveView; label: string }[] = [
  { id: 'atlas', label: 'World Map' },
  { id: 'rankings', label: 'Rankings' },
  { id: 'alliances', label: 'Alliances' },
  { id: 'matrix', label: 'Influence Matrix' },
  { id: 'tiers', label: 'Power Tiers' },
  { id: 'compare', label: 'Compare' },
];

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('atlas');
  const [mapMetric, setMapMetric] = useState<MapMetric>('overallStrength');
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [selectedAlliance, setSelectedAlliance] = useState<AllianceId | 'All'>('All');
  const [selectedConflict, setSelectedConflict] = useState<ConflictStatus | 'All'>('All');
  const [selectedInfluence, setSelectedInfluence] = useState<InfluenceType | 'All'>('All');
  const [selectedCountryIso, setSelectedCountryIso] = useState<string | null>(null);
  const [showWeights, setShowWeights] = useState(false);
  const [showDisclaimer, setShowDisclaimer] = useState(false);
  const [showEmbedModal, setShowEmbedModal] = useState(false);
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);
  const [showGuessGame, setShowGuessGame] = useState(false);
  const [activeDiscoveryPreset, setActiveDiscoveryPreset] = useState<DiscoveryPresetId | null>(null);
  const [externalGlobalIndex, setExternalGlobalIndex] = useState<GlobalIndexKey | null>(null);
  const [mapFocusCommand, setMapFocusCommand] = useState<MapFocusCommand | null>(null);
  const [spotlightMetric, setSpotlightMetric] = useState<RankingChartMetric>('overallStrength');
  const [spotlightLimit, setSpotlightLimit] = useState<10 | 20>(10);

  const embedConfig = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') !== 'ranking') return null;

    const rawMetric = params.get('metric');
    const validMetrics: RankingChartMetric[] = [
      'overallStrength',
      'gdpBillions',
      'militaryScore',
      'softPowerScore',
      'perCapitaUsd',
    ];
    const metric: RankingChartMetric = validMetrics.includes(rawMetric as RankingChartMetric)
      ? (rawMetric as RankingChartMetric)
      : 'overallStrength';

    const rawLimit = Number(params.get('limit'));
    const limit: 5 | 10 | 20 = rawLimit === 5 || rawLimit === 20 ? rawLimit : 10;
    const theme: 'light' | 'dark' = params.get('theme') === 'dark' ? 'dark' : 'light';
    return { metric, limit, theme };
  }, []);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('sovereign_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
    } catch {
      // ignore storage errors
    }
    return false;
  });

  const [weights, setWeights] = useState<StrengthWeights>(() => {
    try {
      const saved = localStorage.getItem('sovereign_weights');
      if (saved) return JSON.parse(saved) as StrengthWeights;
    } catch {
      // ignore storage errors
    }
    return DEFAULT_WEIGHTS;
  });

  // Selected 'My Location' country (starts auto-detected; user can switch in top bar to preview/compare)
  const [visitorLocation, setVisitorLocation] = useState<VisitorLocationState>(() =>
    detectVisitorCountrySync(COUNTRIES)
  );
  // Visitor's actual physical region (strictly locked to IP / timezone / locale — never changed by manual dropdown)
  const [actualVisitorRegionIso3, setActualVisitorRegionIso3] = useState<string>(() => {
    if (hasIndianBrowserSignal()) return 'IND';
    return detectActualVisitorCountrySync(COUNTRIES).iso3;
  });
  const [focusVisitorSignal, setFocusVisitorSignal] = useState(0);

  const [hasCustomCompare, setHasCustomCompare] = useState<boolean>(() => {
    try {
      return localStorage.getItem('sovereign_compare_custom') === 'true';
    } catch {
      return false;
    }
  });

  const [compareIsos, setCompareIsos] = useState<string[]>(() => {
    try {
      const isCustom = localStorage.getItem('sovereign_compare_custom') === 'true';
      const saved = localStorage.getItem('sovereign_compare');
      if (isCustom && saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 4);
      }
    } catch {
      // ignore storage errors
    }
    const initialVisitor = detectVisitorCountrySync(COUNTRIES);
    const initialComputed = computeCountryMetrics(COUNTRIES, DEFAULT_WEIGHTS);
    return buildPersonalizedCompareIsos(initialVisitor.iso3, initialComputed);
  });

  const [customBlocName, setCustomBlocName] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('sovereign_custom_bloc_name');
      if (saved) return saved;
    } catch {
      // ignore
    }
    return 'Indo-Pacific Trio';
  });

  const [customBlocIsos, setCustomBlocIsos] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('sovereign_custom_bloc_isos');
      if (saved) {
        const parsed = JSON.parse(saved) as string[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed.slice(0, 6);
      }
    } catch {
      // ignore
    }
    return ['IND', 'JPN', 'FRA'];
  });

  const [isCustomBlocMapActive, setIsCustomBlocMapActive] = useState(false);
  const [impactInspectRequest, setImpactInspectRequest] = useState<ImpactInspectRequest | null>(null);

  useEffect(() => {
    if (embedConfig) {
      document.documentElement.classList.toggle('dark', embedConfig.theme === 'dark');
      return;
    }
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('sovereign_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark, embedConfig]);

  // Hydrate absolute canonical, og:url, og:image, and twitter:image URLs for rich social previews
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${window.location.pathname}`;
    const absoluteOgImage = `${origin}/og-image.jpg`;

    const upsertMeta = (attr: 'property' | 'name', key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', absoluteOgImage);
    upsertMeta('name', 'twitter:image', absoluteOgImage);

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', canonicalUrl);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('sovereign_weights', JSON.stringify(weights));
    } catch {
      // ignore
    }
  }, [weights]);

  useEffect(() => {
    try {
      localStorage.setItem('sovereign_compare', JSON.stringify(compareIsos));
      localStorage.setItem('sovereign_compare_custom', hasCustomCompare ? 'true' : 'false');
    } catch {
      // ignore
    }
  }, [compareIsos, hasCustomCompare]);

  useEffect(() => {
    try {
      localStorage.setItem('sovereign_custom_bloc_name', customBlocName);
    } catch {
      // ignore
    }
  }, [customBlocName]);

  useEffect(() => {
    try {
      localStorage.setItem('sovereign_custom_bloc_isos', JSON.stringify(customBlocIsos));
    } catch {
      // ignore
    }
  }, [customBlocIsos]);

  const computedCountries = useMemo(
    () => computeCountryMetrics(COUNTRIES, weights),
    [weights]
  );

  // Global keyboard shortcuts (Cmd/Ctrl+K or / outside inputs) to open Instant Global Search
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setShowGuessGame(false);
        setShowGlobalSearch((prev) => !prev);
      } else if (event.key === '/' && !isEditable && !showGlobalSearch && !showGuessGame) {
        event.preventDefault();
        setShowGlobalSearch(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showGlobalSearch, showGuessGame]);

  // Lightweight non-blocking IP geolocation check on mount:
  // 1) Always locks actualVisitorRegionIso3 for locale-aware India boundaries (even if user has a manual 'My Location' override).
  // 2) Refines visitorLocation only when not manually overridden.
  useEffect(() => {
    let active = true;
    detectVisitorCountryViaIp(COUNTRIES).then((ipIso3) => {
      if (!active || !ipIso3) return;
      setActualVisitorRegionIso3((prev) => {
        // If IP confirms India OR browser timezone/locale already confirms India, lock to 'IND'
        if (ipIso3 === 'IND' || hasIndianBrowserSignal()) return 'IND';
        return prev === 'IND' ? prev : ipIso3;
      });
      setVisitorLocation((prev) => {
        if (prev.source === 'manual') return prev;
        if (prev.iso3 === ipIso3 && prev.source === 'ip') return prev;
        return { iso3: ipIso3, source: 'ip' };
      });
    });
    return () => {
      active = false;
    };
  }, []);

  // Keep default comparator synced to [Visitor's Country] + Top 2 Global Powers until user customizes it
  useEffect(() => {
    if (hasCustomCompare) return;
    setCompareIsos(buildPersonalizedCompareIsos(visitorLocation.iso3, computedCountries));
  }, [visitorLocation.iso3, computedCountries, hasCustomCompare]);

  const activeAllianceStats = useMemo(() => {
    if (selectedAlliance === 'All') return null;
    return computeAllianceStats(ALLIANCE_MAP[selectedAlliance], computedCountries);
  }, [selectedAlliance, computedCountries]);

  const hasActiveFilters =
    selectedRegion !== 'All' ||
    selectedAlliance !== 'All' ||
    selectedConflict !== 'All' ||
    selectedInfluence !== 'All' ||
    isCustomBlocMapActive ||
    activeDiscoveryPreset !== null;

  const handleResetAllFilters = () => {
    setSelectedRegion('All');
    setSelectedAlliance('All');
    setSelectedConflict('All');
    setSelectedInfluence('All');
    setIsCustomBlocMapActive(false);
    setActiveDiscoveryPreset(null);
  };

  const scopedCountries = useMemo(() => {
    const allianceMembers =
      selectedAlliance !== 'All' ? new Set(ALLIANCE_MAP[selectedAlliance].members) : null;
    const customMembers =
      !allianceMembers && isCustomBlocMapActive && customBlocIsos.length >= 2
        ? new Set(customBlocIsos)
        : null;
    const presetMembers = activeDiscoveryPreset
      ? new Set(
          DISCOVERY_PRESET_MAP[activeDiscoveryPreset]
            .getMatches(computedCountries)
            .map((c) => c.iso3)
        )
      : null;

    return computedCountries.filter(
      (c) =>
        (selectedRegion === 'All' || c.region === selectedRegion) &&
        (!allianceMembers || allianceMembers.has(c.iso3)) &&
        (!customMembers || customMembers.has(c.iso3)) &&
        (!presetMembers || presetMembers.has(c.iso3)) &&
        (selectedConflict === 'All' || c.leadership.conflictStatus === selectedConflict) &&
        (selectedInfluence === 'All' || c.influenceType === selectedInfluence)
    );
  }, [
    computedCountries,
    selectedRegion,
    selectedAlliance,
    isCustomBlocMapActive,
    customBlocIsos,
    activeDiscoveryPreset,
    selectedConflict,
    selectedInfluence,
  ]);

  const selectedCountry = useMemo(() => {
    if (!selectedCountryIso) return null;
    return computedCountries.find((c) => c.iso3 === selectedCountryIso) ?? null;
  }, [computedCountries, selectedCountryIso]);

  const summaryKpis = useMemo(() => {
    const scope = scopedCountries;
    const totalGdp = scope.reduce((acc, c) => acc + c.gdpBillions, 0);
    const totalDefense = scope.reduce((acc, c) => acc + c.defenseBudgetB, 0);
    const totalPop = scope.reduce((acc, c) => acc + c.populationM, 0);
    const weightedPerCapita = totalPop > 0 ? (totalGdp * 1000) / totalPop : 0;
    const topPower =
      scope.length > 0
        ? [...scope].sort((a, b) => b.overallStrength - a.overallStrength)[0]
        : null;

    const filterParts: string[] = [];
    if (activeDiscoveryPreset) filterParts.push(DISCOVERY_PRESET_MAP[activeDiscoveryPreset].label);
    if (selectedAlliance !== 'All') filterParts.push(selectedAlliance);
    else if (isCustomBlocMapActive) filterParts.push(customBlocName.trim() || 'Custom Bloc');
    if (selectedRegion !== 'All') filterParts.push(selectedRegion);
    if (selectedConflict !== 'All') filterParts.push(selectedConflict);
    if (selectedInfluence !== 'All') filterParts.push(selectedInfluence);

    const scopeLabel = filterParts.length > 0 ? filterParts.join(' · ') : 'World';

    return {
      count: scope.length,
      totalCount: computedCountries.length,
      scopeLabel,
      totalGdp,
      totalDefense,
      weightedPerCapita,
      topPower,
    };
  }, [
    scopedCountries,
    computedCountries.length,
    activeDiscoveryPreset,
    selectedAlliance,
    isCustomBlocMapActive,
    customBlocName,
    selectedRegion,
    selectedConflict,
    selectedInfluence,
  ]);

  const leaderboards = useMemo(() => {
    const scope = scopedCountries.length > 0 ? scopedCountries : computedCountries;
    return [
      {
        title: 'Largest Economies (GDP)',
        metric: 'gdpBillions' as MapMetric,
        items: [...scope].sort((a, b) => b.gdpBillions - a.gdpBillions).slice(0, 5),
        formatVal: (c: ComputedCountry) => formatGdp(c.gdpBillions),
      },
      {
        title: 'Top Military Powers',
        metric: 'militaryScore' as MapMetric,
        items: [...scope].sort((a, b) => b.militaryScore - a.militaryScore).slice(0, 5),
        formatVal: (c: ComputedCountry) => `${c.militaryScore.toFixed(1)}`,
      },
      {
        title: 'Highest Per Capita Income',
        metric: 'perCapitaUsd' as MapMetric,
        items: [...scope].sort((a, b) => b.perCapitaUsd - a.perCapitaUsd).slice(0, 5),
        formatVal: (c: ComputedCountry) => formatPerCapita(c.perCapitaUsd),
      },
      {
        title: 'Soft Power Leaders',
        metric: 'softPowerScore' as MapMetric,
        items: [...scope].sort((a, b) => b.softPowerScore - a.softPowerScore).slice(0, 5),
        formatVal: (c: ComputedCountry) => `${c.softPowerScore.toFixed(1)}`,
      },
    ];
  }, [scopedCountries, computedCountries]);

  const handleToggleCompare = (iso3: string) => {
    setHasCustomCompare(true);
    setCompareIsos((prev) => {
      if (prev.includes(iso3)) {
        return prev.filter((id) => id !== iso3);
      }
      if (prev.length >= 4) return prev;
      return [...prev, iso3];
    });
  };

  const handleSetCompareIsosCustom = (isos: string[]) => {
    setHasCustomCompare(true);
    setCompareIsos(isos.slice(0, 4));
  };

  const handleApplyMyCountryCompare = () => {
    setHasCustomCompare(false);
    setCompareIsos(buildPersonalizedCompareIsos(visitorLocation.iso3, computedCountries));
  };

  const handleSelectVisitorLocation = (iso3: string) => {
    saveManualVisitorIso3(iso3);
    setVisitorLocation({ iso3, source: 'manual' });
    // Refresh personalized default comparator so switching locations immediately demonstrates the personalized matchup
    setHasCustomCompare(false);
    setCompareIsos(buildPersonalizedCompareIsos(iso3, computedCountries));
  };

  const handleResetAutoDetectLocation = () => {
    clearManualVisitorOverride();
    const detected = detectVisitorCountrySync(COUNTRIES);
    setVisitorLocation(detected);
    setHasCustomCompare(false);
    setCompareIsos(buildPersonalizedCompareIsos(detected.iso3, computedCountries));
  };

  const scrollToGlobeSection = () => {
    window.setTimeout(() => {
      const el = document.getElementById('world-globe-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const handleFocusMyCountryFromMenu = () => {
    setActiveView('atlas');
    setFocusVisitorSignal((s) => s + 1);
    scrollToGlobeSection();
  };

  const handleCompareMyCountryFromMap = () => {
    handleApplyMyCountryCompare();
    setActiveView('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCountry = (country: ComputedCountry) => {
    setSelectedCountryIso(country.iso3);
  };

  const handleSelectOfficialAlliance = (alliance: AllianceId | 'All') => {
    setSelectedAlliance(alliance);
    if (alliance !== 'All') {
      setIsCustomBlocMapActive(false);
    }
  };

  const handleHighlightAllianceOnMap = (id: AllianceId) => {
    setSelectedAlliance(id);
    setIsCustomBlocMapActive(false);
    setSelectedRegion('All');
    setActiveView('atlas');
    scrollToGlobeSection();
  };

  const handleHighlightCustomBlocOnMap = () => {
    setSelectedAlliance('All');
    setSelectedRegion('All');
    setSelectedConflict('All');
    setSelectedInfluence('All');
    setIsCustomBlocMapActive(true);
    setActiveView('atlas');
    scrollToGlobeSection();
  };

  const handleCompareMembers = (isos: string[]) => {
    setHasCustomCompare(true);
    setCompareIsos(isos.slice(0, 4));
    setActiveView('compare');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visitorCountry = useMemo(
    () => computedCountries.find((c) => c.iso3 === visitorLocation.iso3) ?? null,
    [computedCountries, visitorLocation.iso3]
  );

  const handleScrollToGlobe = () => {
    setActiveView('atlas');
    scrollToGlobeSection();
  };

  const handleFocusCountryFromSearch = (country: ComputedCountry) => {
    setActiveView('atlas');
    setSelectedCountryIso(null);
    setMapFocusCommand({ nonce: Date.now(), type: 'country', iso3: country.iso3 });
    scrollToGlobeSection();
  };

  const handleInspectGlobalImpact = (
    country: ComputedCountry,
    pillar: ImpactPillar | 'all' = 'all'
  ) => {
    setSelectedCountryIso(null);
    setActiveView('atlas');
    setImpactInspectRequest({ nonce: Date.now(), iso3: country.iso3, pillar });
    scrollToGlobeSection();
  };

  const handleFocusChokepointFromSearch = (chokepoint: TradeChokepoint) => {
    setActiveView('atlas');
    setSelectedCountryIso(null);
    setMapFocusCommand({ nonce: Date.now(), type: 'chokepoint', chokepointId: chokepoint.id });
    scrollToGlobeSection();
  };

  const handleFocusAirHubFromSearch = (hub: AviationHub) => {
    setActiveView('atlas');
    setSelectedCountryIso(null);
    setMapFocusCommand({ nonce: Date.now(), type: 'airHub', iata: hub.iata });
    scrollToGlobeSection();
  };

  const handleSelectAllianceFromSearch = (alliance: AllianceDefinition) => {
    setActiveDiscoveryPreset(null);
    handleHighlightAllianceOnMap(alliance.id);
    scrollToGlobeSection();
  };

  const handleApplyDiscoveryPreset = (presetId: DiscoveryPresetId) => {
    const preset = DISCOVERY_PRESET_MAP[presetId];
    setSelectedRegion('All');
    setSelectedAlliance('All');
    setSelectedConflict('All');
    setSelectedInfluence('All');
    setIsCustomBlocMapActive(false);
    setActiveDiscoveryPreset(presetId);
    setMapMetric(preset.mapMetric);
    if (preset.globalIndexKey) {
      setExternalGlobalIndex(preset.globalIndexKey);
    }
    setActiveView('atlas');
    scrollToGlobeSection();
  };

  // Standalone embeddable ranking widget mode (?embed=ranking&metric=...&limit=...&theme=...)
  if (embedConfig) {
    return (
      <EmbedRankingWidget
        countries={computedCountries}
        initialMetric={embedConfig.metric}
        limit={embedConfig.limit}
        theme={embedConfig.theme}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 lg:gap-6">
          {/* Zone 1: Single text wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('atlas')}
            className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sovereign Index
          </button>

          {/* Zone 2: Concise single-line nav links */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-4 lg:gap-5 xl:gap-6">
            {NAV_ITEMS.map((item) => {
              const active = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    active
                      ? 'text-slate-900 dark:text-slate-100 border-blue-700 dark:border-blue-400'
                      : 'text-slate-600 dark:text-slate-400 border-transparent hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Instant Search + My Location Selector + Data & Disclaimer + Primary Export Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowGlobalSearch(true)}
              aria-label="Open Global Search and Discovery Presets"
              className="inline-flex items-center justify-between gap-2 px-2.5 lg:px-3 py-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer lg:w-44 xl:w-48"
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <Search className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
                <span className="hidden lg:inline truncate">Search nations...</span>
                <span className="sr-only lg:hidden">Search</span>
              </span>
              <kbd className="hidden xl:inline-flex items-center font-mono text-[10px] text-slate-400 px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shrink-0">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setShowGuessGame(true)}
              aria-label="Open Guess the Country challenge mode"
              className="inline-flex items-center gap-1.5 px-2.5 lg:px-3 py-2 text-xs font-semibold text-blue-800 dark:text-blue-200 bg-blue-50/90 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 hover:border-blue-500 dark:hover:border-blue-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
              <span className="hidden xl:inline">Guess the Country</span>
              <span className="hidden sm:inline xl:hidden">Guess</span>
            </button>

            <MyLocationMenu
              countries={computedCountries}
              visitorIso3={visitorLocation.iso3}
              detectionSource={visitorLocation.source}
              onSelectLocation={handleSelectVisitorLocation}
              onResetAutoDetect={handleResetAutoDetectLocation}
              onFocusOnMap={handleFocusMyCountryFromMenu}
            />
            <button
              type="button"
              onClick={() => setShowDisclaimer(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Info className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
              <span className="hidden xl:inline">Data &amp; Disclaimer</span>
              <span className="xl:hidden">Data</span>
            </button>
            <button
              type="button"
              onClick={() =>
                exportCountriesToCsv(
                  scopedCountries.length > 0 ? scopedCountries : computedCountries
                )
              }
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 rounded-lg hover:bg-slate-800 dark:hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Mobile Navigation Tabs (non-sticky to preserve mobile viewport) */}
        <nav
          aria-label="Mobile view switcher"
          className="flex md:hidden items-center gap-1 p-1 bg-slate-200/70 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                className={`flex-1 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Hero Section (Visible on World Map Section) */}
        {activeView === 'atlas' ? (
          <section
            aria-label="Sovereign Index overview"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
          >
            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
              <div className="max-w-3xl">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  197 Sovereign Nations · Live 3D Globe &amp; Comparative Atlas
                </div>
                <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
                  Compare countries by GDP + Military + Soft Power in one place
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                  Explore economic output, defense capability, cultural reach, trade corridors, natural resources, and alliances side-by-side.
                </p>
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-2 shrink-0 lg:pt-1">
                <button
                  type="button"
                  onClick={handleCompareMyCountryFromMap}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ArrowLeftRight className="w-3.5 h-3.5" />
                  {visitorCountry
                    ? `Compare ${visitorCountry.name} vs. Top Powers`
                    : 'Compare Countries'}
                </button>
                <button
                  type="button"
                  onClick={handleScrollToGlobe}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Globe2 className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                  Explore 3D Globe
                </button>
              </div>
            </div>

            {/* Share Bar + Workspace Filter & Theme Strip */}
            <div className="pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <ShareBar compact />
                <button
                  type="button"
                  onClick={() => setShowEmbedModal(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Code2 className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400" />
                  Embed / Copy Chart
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value as Region | 'All')}
                  aria-label="Global region scope"
                  className="px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer"
                >
                  <option value="All">All Regions</option>
                  {REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedAlliance}
                  onChange={(e) => handleSelectOfficialAlliance(e.target.value as AllianceId | 'All')}
                  aria-label="Global alliance scope"
                  className="px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer"
                >
                  <option value="All">All Alliances</option>
                  {ALLIANCES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.shortName} ({a.members.length})
                    </option>
                  ))}
                </select>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset ({summaryKpis.count}/{summaryKpis.totalCount})
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setShowWeights((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showWeights
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  Formula
                </button>

                <button
                  type="button"
                  onClick={() => setIsDark((d) => !d)}
                  aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  {isDark ? 'Light' : 'Dark'}
                </button>
              </div>
            </div>
          </section>
        ) : (
          /* Compact Sub-View Bar with Prominent Back to World Map Button */
          <section
            aria-label="Section controls"
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-4 py-3 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3"
          >
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setActiveView('atlas');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to World Map
              </button>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {activeView === 'rankings'
                  ? `All ${computedCountries.length} Nations Rankings`
                  : activeView === 'alliances'
                    ? 'Global Alliances & Custom Bloc Simulator'
                    : activeView === 'matrix'
                      ? 'Global Influence Matrix'
                      : 'Side-by-Side Country Comparator'}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedRegion}
                onChange={(e) => setSelectedRegion(e.target.value as Region | 'All')}
                aria-label="Global region scope"
                className="px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer"
              >
                <option value="All">All Regions</option>
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>

              <select
                value={selectedAlliance}
                onChange={(e) => handleSelectOfficialAlliance(e.target.value as AllianceId | 'All')}
                aria-label="Global alliance scope"
                className="px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer"
              >
                <option value="All">All Alliances</option>
                {ALLIANCES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.shortName} ({a.members.length})
                  </option>
                ))}
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-950 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset ({summaryKpis.count}/{summaryKpis.totalCount})
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowWeights((s) => !s)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showWeights
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Formula
              </button>

              <button
                type="button"
                onClick={() => setIsDark((d) => !d)}
                aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                {isDark ? 'Light' : 'Dark'}
              </button>
            </div>
          </section>
        )}

        {/* Collapsible Strength Formula Customizer */}
        {showWeights && <WeightAdjuster weights={weights} onChange={setWeights} />}

        {/* Above-the-Fold Top 10 / Top 20 Rankings Spotlight on Homepage */}
        {activeView === 'atlas' && (
          <TopRankingsSpotlight
            countries={scopedCountries}
            totalCountryCount={computedCountries.length}
            scopeLabel={summaryKpis.scopeLabel}
            metric={spotlightMetric}
            onMetricChange={setSpotlightMetric}
            limit={spotlightLimit}
            onLimitChange={setSpotlightLimit}
            compareIsos={compareIsos}
            onToggleCompare={handleToggleCompare}
            onSelectCountry={handleSelectCountry}
            onViewAllClick={() => {
              setActiveView('rankings');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenEmbedModal={() => setShowEmbedModal(true)}
            visitorIso3={visitorLocation.iso3}
            isDark={isDark}
          />
        )}

        {/* Full-Width 4-Column Summary KPI Strip (World Map view only) */}
        {activeView === 'atlas' && (
          <section
            aria-label="Global summary indicators"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
          >
            <div className="bg-white dark:bg-slate-900 p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Combined Nominal GDP ({summaryKpis.scopeLabel})
              </div>
              <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {formatGdp(summaryKpis.totalGdp)}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
                <span>
                  {hasActiveFilters
                    ? `Filtered: ${summaryKpis.count} of ${summaryKpis.totalCount} nations`
                    : `Across all ${summaryKpis.totalCount} sovereign nations`}
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="text-blue-700 dark:text-blue-400 hover:underline font-medium shrink-0 cursor-pointer"
                  >
                    Show all
                  </button>
                )}
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Aggregate Defense Expenditure
              </div>
              <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {formatBudget(summaryKpis.totalDefense)}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Annual military & security budgets
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Weighted Per Capita Output
              </div>
              <div className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {formatPerCapita(summaryKpis.weightedPerCapita)}
              </div>
              <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Population-weighted nominal average
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 p-5">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Top Composite Power
              </div>
              {summaryKpis.topPower ? (
                <>
                  <button
                    type="button"
                    onClick={() => handleSelectCountry(summaryKpis.topPower!)}
                    className="mt-1.5 flex items-center gap-2 text-2xl font-bold text-slate-900 dark:text-slate-100 hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer text-left truncate max-w-full"
                  >
                    <span aria-hidden="true">{iso2ToFlag(summaryKpis.topPower.iso2)}</span>
                    <span className="truncate">{summaryKpis.topPower.name}</span>
                  </button>
                  <div className="mt-1 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    Strength {summaryKpis.topPower.overallStrength.toFixed(1)} · Soft Power{' '}
                    {summaryKpis.topPower.softPowerScore.toFixed(1)}
                  </div>
                </>
              ) : (
                <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  No nations match the current combination of filters.{' '}
                  <button
                    type="button"
                    onClick={handleResetAllFilters}
                    className="text-blue-700 dark:text-blue-400 underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Active Alliance Aggregate Banner (visible on World Map & Rankings when a bloc is selected) */}
        {activeAllianceStats && (activeView === 'atlas' || activeView === 'rankings') && (
          <AllianceBanner
            stats={activeAllianceStats}
            onClear={() => setSelectedAlliance('All')}
            onCompareTopMembers={handleCompareMembers}
            onOpenAlliancesView={() => setActiveView('alliances')}
          />
        )}

        {/* Active View Content */}
        {activeView === 'atlas' && (
          <div className="space-y-8">
            <div id="world-globe-section" className="scroll-mt-20">
              <WorldMap
                countries={computedCountries}
                activeMetric={mapMetric}
                onMetricChange={setMapMetric}
                selectedRegion={selectedRegion}
                selectedAlliance={selectedAlliance}
                onAllianceChange={handleSelectOfficialAlliance}
                customBloc={
                  isCustomBlocMapActive && customBlocIsos.length >= 2
                    ? { name: customBlocName.trim() || 'Custom Coalition', members: customBlocIsos }
                    : null
                }
                onClearCustomBloc={() => setIsCustomBlocMapActive(false)}
                selectedConflict={selectedConflict}
                onConflictChange={setSelectedConflict}
                selectedInfluence={selectedInfluence}
                onInfluenceToggle={setSelectedInfluence}
                selectedIso3={selectedCountryIso}
                onSelectCountry={handleSelectCountry}
                visitorIso3={visitorLocation.iso3}
                boundaryLocaleIso3={actualVisitorRegionIso3}
                focusVisitorSignal={focusVisitorSignal}
                focusCommand={mapFocusCommand}
                activeDiscoveryPreset={activeDiscoveryPreset}
                onClearDiscoveryPreset={() => setActiveDiscoveryPreset(null)}
                externalGlobalIndex={externalGlobalIndex}
                impactInspectRequest={impactInspectRequest}
                onCompareMyCountry={handleCompareMyCountryFromMap}
                isDark={isDark}
              />
            </div>

            {/* 4-Column Dimension Leaderboards */}
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 dark:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {leaderboards.map((board) => (
                <div key={board.title} className="bg-white dark:bg-slate-900 p-5">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {board.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setMapMetric(board.metric)}
                      className="text-[11px] font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Map view
                    </button>
                  </div>

                  <ol className="mt-3 space-y-2.5">
                    {board.items.map((c, idx) => (
                      <li key={c.iso3}>
                        <button
                          type="button"
                          onClick={() => handleSelectCountry(c)}
                          className="w-full flex items-center justify-between gap-2 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded py-1 px-1 -mx-1 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-[11px] font-mono tabular-nums text-slate-400 w-3.5 shrink-0">
                              {idx + 1}
                            </span>
                            <span className="text-sm leading-none shrink-0" aria-hidden="true">
                              {iso2ToFlag(c.iso2)}
                            </span>
                            <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                              {c.name}
                            </span>
                          </div>
                          <span className="text-xs font-mono font-medium tabular-nums text-slate-700 dark:text-slate-300 shrink-0">
                            {board.formatVal(c)}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              ))}
            </section>
          </div>
        )}

        {activeView === 'rankings' && (
          <RankingsTable
            countries={computedCountries}
            selectedRegion={selectedRegion}
            onRegionChange={setSelectedRegion}
            selectedAlliance={selectedAlliance}
            onAllianceChange={setSelectedAlliance}
            selectedConflict={selectedConflict}
            onConflictChange={setSelectedConflict}
            selectedInfluence={selectedInfluence}
            onInfluenceChange={setSelectedInfluence}
            compareIsos={compareIsos}
            onToggleCompare={handleToggleCompare}
            onSelectCountry={handleSelectCountry}
            selectedIso3={selectedCountryIso}
          />
        )}

        {activeView === 'alliances' && (
          <AlliancesView
            allCountries={computedCountries}
            selectedAlliance={selectedAlliance}
            onSelectAlliance={handleSelectOfficialAlliance}
            onHighlightOnMap={handleHighlightAllianceOnMap}
            onCompareMembers={handleCompareMembers}
            onSelectCountry={handleSelectCountry}
            customBlocName={customBlocName}
            onCustomBlocNameChange={setCustomBlocName}
            customBlocIsos={customBlocIsos}
            onCustomBlocIsosChange={setCustomBlocIsos}
            onHighlightCustomBlocOnMap={handleHighlightCustomBlocOnMap}
          />
        )}

        {activeView === 'matrix' && (
          <InfluenceMatrix
            countries={computedCountries}
            selectedRegion={selectedRegion}
            selectedInfluence={selectedInfluence}
            onInfluenceChange={setSelectedInfluence}
            onSelectCountry={handleSelectCountry}
            isDark={isDark}
          />
        )}

        {activeView === 'tiers' && (
          <PowerTiersView
            countries={computedCountries}
            selectedRegion={selectedRegion}
            onRegionChange={setSelectedRegion}
            onSelectCountry={handleSelectCountry}
            selectedIso3={selectedCountryIso}
          />
        )}

        {activeView === 'compare' && (
          <NationComparator
            allCountries={computedCountries}
            compareIsos={compareIsos}
            onSetCompareIsos={handleSetCompareIsosCustom}
            onSelectCountry={handleSelectCountry}
            visitorIso3={visitorLocation.iso3}
            onApplyMyCountryPreset={handleApplyMyCountryCompare}
            isDark={isDark}
          />
        )}
      </main>

      {/* Editorial Footer with Permanent Data Sources & Legal Disclaimer Banner */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 mt-12">
        {/* Permanent Legal & Monthly Update Disclaimer Banner */}
        <div className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/60">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="space-y-1 max-w-4xl leading-relaxed">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-slate-900 dark:text-slate-100 font-medium">
                <span>Data Sources & Legal Disclaimer</span>
                <span aria-hidden="true" className="text-slate-400">·</span>
                <span className="font-mono tabular-nums text-[11px] text-blue-700 dark:text-blue-400">
                  Last Updated: December 2026 · Next Update: Monthly
                </span>
              </div>
              <p>
                All statistics are compiled for informational, educational, and analytical purposes only from publicly available international datasets (World Bank, IMF, SIPRI, UN, WTO, USGS) and should not be treated as official government or financial advice. No geopolitical boundaries or rankings represent political endorsement or legal claims.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowDisclaimer(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg hover:border-slate-400 dark:hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-center"
            >
              <Info className="w-3.5 h-3.5 text-blue-700 dark:text-blue-400 shrink-0" />
              Full Sources & Disclaimer
            </button>
          </div>
        </div>

        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            Sovereign Index · {computedCountries.length} Countries · 8 Global Alliances · GDP, Military & Soft Power Intelligence
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('atlas')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              World Map
            </button>
            <button
              type="button"
              onClick={() => setActiveView('rankings')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Full Rankings
            </button>
            <button
              type="button"
              onClick={() => setActiveView('alliances')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Alliances
            </button>
            <button
              type="button"
              onClick={() => setActiveView('matrix')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Influence Matrix
            </button>
            <button
              type="button"
              onClick={() => setActiveView('tiers')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Power Tiers
            </button>
            <button
              type="button"
              onClick={() => setActiveView('compare')}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Compare ({compareIsos.length})
            </button>
            <button
              type="button"
              onClick={() => setShowDisclaimer(true)}
              className="hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
            >
              Data & Disclaimer
            </button>
          </div>
        </div>
      </footer>

      {/* Country Detail Dossier Slide-Over */}
      <CountryDossier
        country={selectedCountry}
        allCountries={computedCountries}
        onClose={() => setSelectedCountryIso(null)}
        onSelectCountry={handleSelectCountry}
        onSelectAlliance={handleHighlightAllianceOnMap}
        isCompared={selectedCountry ? compareIsos.includes(selectedCountry.iso3) : false}
        canAddCompare={compareIsos.length < 4}
        onToggleCompare={handleToggleCompare}
        onOpenCompareView={() => setActiveView('compare')}
        onInspectGlobalImpact={handleInspectGlobalImpact}
      />

      {/* Data Sources, Monthly Update & Legal Disclaimer Modal */}
      <DataDisclaimerModal
        isOpen={showDisclaimer}
        onClose={() => setShowDisclaimer(false)}
        totalCountries={computedCountries.length}
      />

      {/* Floating Phone & Tablet Exit Button to return to World Map from any sub-view */}
      {activeView !== 'atlas' &&
        !selectedCountry &&
        !showDisclaimer &&
        !showEmbedModal &&
        !showGlobalSearch &&
        !showGuessGame && (
        <div className="lg:hidden fixed bottom-4 left-4 z-40">
          <button
            type="button"
            onClick={() => {
              setActiveView('atlas');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 rounded-xl shadow-lg border border-slate-700 dark:border-slate-300 active:scale-95 transition-transform whitespace-nowrap cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            Back to World Map
          </button>
        </div>
      )}

      {/* Embed Ranking & Copy Chart Modal */}
      <EmbedRankingModal
        isOpen={showEmbedModal}
        onClose={() => setShowEmbedModal(false)}
        countries={scopedCountries.length > 0 ? scopedCountries : computedCountries}
        initialMetric={spotlightMetric}
        initialLimit={spotlightLimit}
        isDarkApp={isDark}
        scopeLabel={summaryKpis.scopeLabel}
      />

      {/* Instant Global Search & Discovery Presets Modal */}
      <GlobalSearchModal
        isOpen={showGlobalSearch}
        onClose={() => setShowGlobalSearch(false)}
        countries={computedCountries}
        activeDiscoveryPreset={activeDiscoveryPreset}
        onFocusCountryOnGlobe={handleFocusCountryFromSearch}
        onOpenCountryDossier={handleSelectCountry}
        onSelectAlliance={handleSelectAllianceFromSearch}
        onFocusChokepoint={handleFocusChokepointFromSearch}
        onFocusAirHub={handleFocusAirHubFromSearch}
        onApplyDiscoveryPreset={handleApplyDiscoveryPreset}
        onClearDiscoveryPreset={() => setActiveDiscoveryPreset(null)}
      />

      {/* Optional Guess the Country Interactive Challenge Modal */}
      <GuessCountryModal
        isOpen={showGuessGame}
        onClose={() => setShowGuessGame(false)}
        countries={computedCountries}
        boundaryLocaleIso3={actualVisitorRegionIso3}
        isDark={isDark}
        onOpenCountryProfile={(country) => {
          setShowGuessGame(false);
          handleSelectCountry(country);
        }}
      />
    </div>
  );
}
