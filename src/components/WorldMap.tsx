import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  geoCentroid,
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
} from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  ArrowUpRight,
  Atom,
  BatteryCharging,
  Check,
  ChevronDown,
  Cpu,
  Droplet,
  Film,
  Flame,
  Gem,
  Globe,
  Layers,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  Minus,
  Orbit,
  Pause,
  Plane,
  Play,
  Plus,
  Rocket,
  RotateCcw,
  Satellite,
  Scale,
  ShieldAlert,
  Ship,
  TrainFront,
  Users,
  X,
} from 'lucide-react';
import {
  AllianceId,
  AviationHub,
  ComputedCountry,
  ConflictStatus,
  DemographicSubMetric,
  GlobalIndexKey,
  InfluenceType,
  LandCorridor,
  MapMetric,
  Region,
  ResourceKey,
  SpaceTechSubMetric,
  TradeChokepoint,
} from '../types';
import {
  formatGdp,
  formatPerCapita,
  getConflictBadgeClasses,
  INFLUENCE_COLORS,
  iso2ToFlag,
} from '../utils/metrics';
import { INFLUENCE_TYPES } from '../data/countries';
import { ALLIANCE_MAP, ALLIANCES } from '../data/alliances';
import { CONFLICT_COLORS, CONFLICT_STATUSES } from '../data/countryProfiles';
import { MARITIME_ROUTES, TRADE_CHOKEPOINTS } from '../data/tradeData';
import {
  FLIGHT_CORRIDORS,
  formatAirPassengers,
  TOP_AVIATION_HUBS,
} from '../data/aviationData';
import {
  formatDistanceKm,
  getLandCorridorBadgeClasses,
  LAND_CORRIDOR_MODE_COLORS,
  MAJOR_LAND_CORRIDORS,
} from '../data/landTransportData';
import {
  DEMOGRAPHIC_SUBMETRICS,
  formatDemographicValue,
  getDemographicNumericValue,
  LGBTQ_STATUS_COLORS,
  LGBTQ_STATUSES,
} from '../data/demographicsData';
import {
  formatSpaceTechValue,
  getSpaceTechNumericValue,
  SPACE_TECH_SUBMETRICS,
  SPACE_TIER_COLORS,
  SPACE_TIERS,
} from '../data/spaceTechData';
import {
  formatResourceValue,
  getResourceNumericValue,
  RESOURCE_META,
} from '../data/resourcesAndTrends';
import { MICROSTATE_COORDS } from '../utils/visitorLocation';
import { applyLocaleMapBoundaries } from '../utils/regionalMapBoundaries';
import {
  getGlobalIndexColor,
  GLOBAL_INDEX_CATEGORIES,
  GLOBAL_INDEX_KEYS,
  GLOBAL_INDEX_META,
} from '../data/globalIndicesData';
import {
  WATCHLIST_QUICK_FILTERS,
  WatchlistFilterKey,
} from '../data/securityWatchlistData';
import {
  DISCOVERY_PRESET_MAP,
  DiscoveryPresetId,
} from '../utils/discoveryPresets';
import {
  computeGlobalImpactFootprint,
  IMPACT_PILLAR_MAP,
  IMPACT_PILLARS,
  ImpactPartnerLink,
  ImpactPillar,
} from '../data/globalImpactData';

export type MapFocusCommand =
  | { nonce: number; type: 'country'; iso3: string }
  | { nonce: number; type: 'chokepoint'; chokepointId: string }
  | { nonce: number; type: 'airHub'; iata: string };

export interface ImpactInspectRequest {
  nonce: number;
  iso3: string;
  pillar?: ImpactPillar | 'all';
}

// Mainland centers for nations with overseas territories or wide spans so Focus My Country centers cleanly
const MAINLAND_CENTER_OVERRIDES: Record<string, [number, number]> = {
  USA: [-98.5, 39.8],
  CAN: [-100.0, 56.0],
  RUS: [90.0, 61.0],
  FRA: [2.2, 46.6],
  NLD: [5.3, 52.1],
  DNK: [9.5, 56.2],
  NOR: [8.5, 61.5],
  GBR: [-2.0, 54.0],
  IND: [79.0, 22.0],
  CHN: [104.0, 35.0],
  AUS: [134.0, -25.0],
  BRA: [-53.0, -14.0],
  JPN: [138.0, 36.2],
  IDN: [117.0, -2.0],
  CHL: [-71.0, -35.0],
  NZL: [173.0, -41.0],
  ESP: [-3.7, 40.4],
  PRT: [-8.2, 39.6],
};

interface WorldMapProps {
  countries: ComputedCountry[];
  activeMetric: MapMetric;
  onMetricChange: (metric: MapMetric) => void;
  selectedRegion: Region | 'All';
  selectedAlliance: AllianceId | 'All';
  onAllianceChange: (alliance: AllianceId | 'All') => void;
  customBloc?: { name: string; members: string[] } | null;
  onClearCustomBloc?: () => void;
  selectedConflict: ConflictStatus | 'All';
  onConflictChange: (status: ConflictStatus | 'All') => void;
  selectedInfluence: InfluenceType | 'All';
  onInfluenceToggle: (type: InfluenceType | 'All') => void;
  selectedIso3: string | null;
  onSelectCountry: (country: ComputedCountry) => void;
  visitorIso3: string;
  boundaryLocaleIso3: string;
  focusVisitorSignal: number;
  focusCommand?: MapFocusCommand | null;
  activeDiscoveryPreset?: DiscoveryPresetId | null;
  onClearDiscoveryPreset?: () => void;
  externalGlobalIndex?: GlobalIndexKey | null;
  impactInspectRequest?: ImpactInspectRequest | null;
  onCompareMyCountry: () => void;
  isDark: boolean;
}

const PRIMARY_METRIC_TABS: { id: MapMetric; label: string }[] = [
  { id: 'overallStrength', label: 'Overall Power' },
  { id: 'gdpBillions', label: 'GDP' },
  { id: 'militaryScore', label: 'Military' },
  { id: 'perCapitaUsd', label: 'Per Capita' },
  { id: 'softPowerScore', label: 'Soft Power' },
];

const SPECIALIZED_METRIC_TABS: { id: MapMetric; label: string; shortLabel: string; swatch: string }[] = [
  { id: 'spaceTech', label: 'Space, AI & Cyber', shortLabel: 'Space & AI', swatch: '#4F46E5' },
  { id: 'demographics', label: 'Demographics & Society', shortLabel: 'Demographics', swatch: '#0284C7' },
  { id: 'resources', label: 'Natural Resources & Energy', shortLabel: 'Resources', swatch: '#D97706' },
  { id: 'influenceType', label: 'Geopolitical Influence Type', shortLabel: 'Influence Type', swatch: '#7C3AED' },
  { id: 'conflictStatus', label: 'Conflict & Security Status', shortLabel: 'Conflict Status', swatch: '#DC2626' },
];

const METRIC_GUIDES: Record<MapMetric, string> = {
  overallStrength:
    'Higher score (darker blue) = stronger overall global power combining economy, military, income, and influence.',
  gdpBillions:
    'Darker green = larger total economy (annual value of all goods and services produced).',
  militaryScore:
    'Higher score (darker red) = stronger armed forces, defense spending, and strategic capabilities.',
  perCapitaUsd:
    'Darker ocean blue = higher average annual income per person.',
  softPowerScore:
    'Higher score (darker violet) = stronger global cultural, diplomatic, educational, and brand influence.',
  spaceTech:
    'Explore spaceflight & deep-space agencies, orbital satellite fleets, AI innovation, semiconductor hubs, and cyber warfare power.',
  demographics:
    'Explore global population age, single-adult household trends, urbanization, and factual LGBTQ+ legal recognition.',
  resources:
    'Darker shade = larger proven natural reserves for the selected resource below.',
  influenceType:
    'Colors group countries by how they shape the world. Click any category in the legend to filter.',
  conflictStatus:
    'Shows each country’s current security environment. Click any status pill to filter.',
  globalIndex:
    'Explore 16 major global development, governance, stability, security, innovation, and climate indices across all 197 nations.',
};

const SPACE_TECH_KEYS: SpaceTechSubMetric[] = [
  'aiTechScore',
  'spaceStatus',
  'activeSatellites',
  'semiconductorHubs',
  'cyberWarfare',
];

const SPACE_TECH_LEGEND_LABELS: Record<Exclude<SpaceTechSubMetric, 'spaceStatus'>, string[]> = {
  aiTechScore: ['0 (Low)', '25', '45', '65', '80', '95+ (Top)'],
  activeSatellites: ['0', '1–5', '20', '100', '500', '5,000+'],
  semiconductorHubs: ['Consumer', 'R&D', 'Packaging', 'Chip Hub', 'Fab Hub', 'Core Foundry'],
  cyberWarfare: ['0 (Low)', '25', '45', '65', '80', '95+ (Tier 1)'],
};

function getSpaceTechColor(
  country: ComputedCountry,
  key: SpaceTechSubMetric,
  isDark: boolean
): string {
  if (key === 'spaceStatus') {
    return SPACE_TIER_COLORS[country.spaceTech.spaceStatus];
  }
  const ramp = isDark
    ? SPACE_TECH_SUBMETRICS[key].colorRampDark
    : SPACE_TECH_SUBMETRICS[key].colorRampLight;

  if (key === 'activeSatellites') {
    const sats = country.spaceTech.activeSatellites;
    if (sats <= 0) return ramp[0];
    const ratio = Math.max(0, Math.min(1, Math.log10(sats + 1) / Math.log10(8000)));
    const idx = Math.min(ramp.length - 1, Math.max(1, Math.ceil(ratio * (ramp.length - 1))));
    return ramp[idx];
  }

  if (key === 'semiconductorHubs') {
    const score = country.spaceTech.semiconductorScore;
    if (country.spaceTech.isSemiconductorHub) {
      if (score >= 88) return ramp[5];
      if (score >= 76) return ramp[4];
      return ramp[3];
    }
    if (score >= 45) return ramp[2];
    if (score >= 22) return ramp[1];
    return ramp[0];
  }

  const val = getSpaceTechNumericValue(country.spaceTech, key);
  const ratio = Math.max(0, Math.min(1, val / 100));
  const idx = Math.min(ramp.length - 1, Math.floor(ratio * ramp.length));
  return ramp[idx];
}

const DEMO_KEYS: DemographicSubMetric[] = [
  'singleAdultPct',
  'medianAge',
  'urbanPct',
  'lgbtqEquality',
];

const DEMO_LEGEND_LABELS: Record<Exclude<DemographicSubMetric, 'lgbtqEquality'>, string[]> = {
  singleAdultPct: ['<24%', '30%', '36%', '42%', '46%', '50%+'],
  medianAge: ['<20 yrs', '25', '31', '37', '43', '47+ yrs'],
  urbanPct: ['<25%', '40%', '55%', '70%', '85%', '95%+'],
};

function getDemographicColor(
  country: ComputedCountry,
  key: DemographicSubMetric,
  isDark: boolean
): string {
  if (key === 'lgbtqEquality') {
    return LGBTQ_STATUS_COLORS[country.demographics.lgbtqLegalStatus];
  }
  const ramp = isDark
    ? DEMOGRAPHIC_SUBMETRICS[key].colorRampDark
    : DEMOGRAPHIC_SUBMETRICS[key].colorRampLight;
  const val = getDemographicNumericValue(country.demographics, key);
  let ratio = 0;
  if (key === 'singleAdultPct') {
    ratio = Math.max(0, Math.min(1, (val - 20) / (52 - 20)));
  } else if (key === 'medianAge') {
    ratio = Math.max(0, Math.min(1, (val - 16) / (49 - 16)));
  } else {
    ratio = Math.max(0, Math.min(1, (val - 15) / (98 - 15)));
  }
  const idx = Math.min(ramp.length - 1, Math.floor(ratio * ramp.length));
  return ramp[idx];
}

const RESOURCE_KEYS: ResourceKey[] = ['oil', 'gas', 'gold', 'uranium', 'lithiumRareEarths'];

const RESOURCE_MAX: Record<ResourceKey, number> = {
  oil: 310,
  gas: 40,
  gold: 12000,
  uranium: 1700,
  lithiumRareEarths: 100,
};

const RESOURCE_LEGEND_LABELS: Record<ResourceKey, string[]> = {
  oil: ['None', '<1B', '10B', '50B', '250B+ bbl'],
  gas: ['None', '<0.5T', '2T', '10T', '30T+ m³'],
  gold: ['None', '100t', '500t', '2,500t', '8,000t+'],
  uranium: ['None', '10Kt', '100Kt', '400Kt', '1,000Kt+'],
  lithiumRareEarths: ['0', '25', '50', '75', '95+ idx'],
};

function getResourceColor(value: number, resourceKey: ResourceKey, isDark: boolean): string {
  const ramp = isDark
    ? RESOURCE_META[resourceKey].colorRampDark
    : RESOURCE_META[resourceKey].colorRampLight;
  if (value <= 0) return ramp[0];

  let ratio = 0;
  if (resourceKey === 'lithiumRareEarths') {
    ratio = Math.max(0, Math.min(1, value / 100));
  } else {
    const maxVal = RESOURCE_MAX[resourceKey];
    ratio = Math.max(0, Math.min(1, Math.log10(value + 1) / Math.log10(maxVal + 1)));
  }

  const idx = Math.min(ramp.length - 1, Math.max(1, Math.ceil(ratio * (ramp.length - 1))));
  return ramp[idx];
}

type SequentialMetric = Exclude<
  MapMetric,
  'influenceType' | 'conflictStatus' | 'resources' | 'demographics' | 'spaceTech' | 'globalIndex'
>;

function getSequentialColor(value: number, metric: SequentialMetric, isDark: boolean): string {
  const ramps: Record<SequentialMetric, string[]> = {
    overallStrength: isDark
      ? ['#1E293B', '#1E3A5F', '#1D4ED8', '#3B82F6', '#60A5FA', '#93C5FD']
      : ['#E2E8F0', '#BFDBFE', '#93C5FD', '#3B82F6', '#1D4ED8', '#1E3A8A'],
    gdpBillions: isDark
      ? ['#1E293B', '#064E3B', '#047857', '#10B981', '#34D399', '#6EE7B7']
      : ['#E2E8F0', '#A7F3D0', '#6EE7B7', '#10B981', '#047857', '#064E3B'],
    militaryScore: isDark
      ? ['#1E293B', '#4C0519', '#881337', '#BE123C', '#F43F5E', '#FDA4AF']
      : ['#E2E8F0', '#FECDD3', '#FDA4AF', '#E11D48', '#9F1239', '#4C0519'],
    perCapitaUsd: isDark
      ? ['#1E293B', '#0C4A6E', '#0369A1', '#0284C7', '#38BDF8', '#7DD3FC']
      : ['#E2E8F0', '#BAE6FD', '#7DD3FC', '#0284C7', '#0369A1', '#0C4A6E'],
    softPowerScore: isDark
      ? ['#1E293B', '#3B0764', '#5B21B6', '#7C3AED', '#A78BFA', '#C4B5FD']
      : ['#E2E8F0', '#DDD6FE', '#C4B5FD', '#7C3AED', '#5B21B6', '#3B0764'],
  };

  const scale = ramps[metric];
  let ratio = 0;

  if (metric === 'gdpBillions') {
    ratio = Math.min(1, Math.log10(Math.max(value, 0.5) + 1) / Math.log10(30000));
  } else if (metric === 'perCapitaUsd') {
    const minL = Math.log10(300);
    const maxL = Math.log10(120000);
    ratio = Math.max(0, Math.min(1, (Math.log10(Math.max(value, 300)) - minL) / (maxL - minL)));
  } else {
    ratio = Math.max(0, Math.min(1, value / 100));
  }

  const idx = Math.min(scale.length - 1, Math.floor(ratio * scale.length));
  return scale[idx];
}

const REGION_ROTATIONS: Record<Region | 'All', [number, number]> = {
  All: [-20, -18],
  Asia: [-95, -24],
  Europe: [-15, -48],
  'North America': [98, -36],
  'South America': [60, 16],
  'Middle East': [-45, -25],
  Africa: [-20, -4],
  Oceania: [-140, 22],
};

export const WorldMap: React.FC<WorldMapProps> = ({
  countries,
  activeMetric,
  onMetricChange,
  selectedRegion,
  selectedAlliance,
  onAllianceChange,
  customBloc,
  onClearCustomBloc,
  selectedConflict,
  onConflictChange,
  selectedInfluence,
  onInfluenceToggle,
  selectedIso3,
  onSelectCountry,
  visitorIso3,
  boundaryLocaleIso3,
  focusVisitorSignal,
  focusCommand,
  activeDiscoveryPreset,
  onClearDiscoveryPreset,
  externalGlobalIndex,
  impactInspectRequest,
  onCompareMyCountry,
  isDark,
}) => {
  const activeAllianceDef = selectedAlliance !== 'All' ? ALLIANCE_MAP[selectedAlliance] : null;
  const allianceMemberSet = useMemo(
    () => (activeAllianceDef ? new Set(activeAllianceDef.members) : null),
    [activeAllianceDef]
  );
  const customBlocMemberSet = useMemo(
    () =>
      !activeAllianceDef && customBloc && customBloc.members.length > 0
        ? new Set(customBloc.members)
        : null,
    [activeAllianceDef, customBloc]
  );
  const activePresetDef = activeDiscoveryPreset
    ? DISCOVERY_PRESET_MAP[activeDiscoveryPreset]
    : null;
  const { presetMatches, presetMemberSet } = useMemo(() => {
    if (!activePresetDef) {
      return { presetMatches: [] as ComputedCountry[], presetMemberSet: null as Set<string> | null };
    }
    const matches = activePresetDef.getMatches(countries);
    return {
      presetMatches: matches,
      presetMemberSet: new Set(matches.map((c) => c.iso3)),
    };
  }, [activePresetDef, countries]);

  const [viewMode, setViewMode] = useState<'globe' | 'flat'>('globe');
  const [activeResource, setActiveResource] = useState<ResourceKey>('oil');
  const [activeDemoMetric, setActiveDemoMetric] = useState<DemographicSubMetric>('singleAdultPct');
  const [activeSpaceTechMetric, setActiveSpaceTechMetric] = useState<SpaceTechSubMetric>('aiTechScore');
  const [activeGlobalIndex, setActiveGlobalIndex] = useState<GlobalIndexKey>('hdi');
  const [activeWatchlistFilter, setActiveWatchlistFilter] = useState<WatchlistFilterKey | 'All'>('All');
  const [showMoreIndicesMenu, setShowMoreIndicesMenu] = useState(false);
  const [showQuickFilterPills, setShowQuickFilterPills] = useState(false);
  const moreIndicesRef = useRef<HTMLDivElement | null>(null);
  const [onlyCulturalHubs, setOnlyCulturalHubs] = useState(false);
  const [highlightNuclearTriad, setHighlightNuclearTriad] = useState(false);

  const { watchlistCounts, watchlistMemberSet } = useMemo(() => {
    const counts: Record<WatchlistFilterKey, number> = {
      highTerrorism: 0,
      fatfMonitored: 0,
      sanctionedWatchlist: 0,
    };
    const activeFilterDef =
      activeWatchlistFilter === 'All'
        ? null
        : WATCHLIST_QUICK_FILTERS.find((f) => f.id === activeWatchlistFilter) ?? null;
    const members = activeFilterDef ? new Set<string>() : null;

    countries.forEach((c) => {
      WATCHLIST_QUICK_FILTERS.forEach((f) => {
        if (f.matches(c.securityRisk)) {
          counts[f.id] += 1;
        }
      });
      if (activeFilterDef && members && activeFilterDef.matches(c.securityRisk)) {
        members.add(c.iso3);
      }
    });

    return { watchlistCounts: counts, watchlistMemberSet: members };
  }, [countries, activeWatchlistFilter]);
  const [hoveredCountry, setHoveredCountry] = useState<ComputedCountry | null>(null);
  const [showTradeRoutes, setShowTradeRoutes] = useState(false);
  const [selectedChokepoint, setSelectedChokepoint] = useState<TradeChokepoint | null>(null);
  const [showAirRoutes, setShowAirRoutes] = useState(false);
  const [selectedAirHub, setSelectedAirHub] = useState<AviationHub | null>(null);
  const [showLandRoutes, setShowLandRoutes] = useState(false);
  const [selectedLandCorridor, setSelectedLandCorridor] = useState<LandCorridor | null>(null);
  const [showImpactArcs, setShowImpactArcs] = useState(false);
  const [impactOriginIso3, setImpactOriginIso3] = useState<string>(visitorIso3 || 'USA');
  const [activeImpactPillar, setActiveImpactPillar] = useState<ImpactPillar | 'all'>('all');
  const [selectedImpactLink, setSelectedImpactLink] = useState<ImpactPartnerLink | null>(null);
  const [visitorCardMode, setVisitorCardMode] = useState<'expanded' | 'hidden'>('hidden');
  const [showHomeHighlight, setShowHomeHighlight] = useState<boolean>(true);
  const [pinHomeHighlight, setPinHomeHighlight] = useState<boolean>(false);
  const userDismissedHighlightRef = useRef<boolean>(false);
  const [zoom, setZoom] = useState(1.12);
  const zoomRef = useRef<number>(zoom);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<[number, number]>(() => {
    const initialCoord =
      MAINLAND_CENTER_OVERRIDES[visitorIso3] ?? MICROSTATE_COORDS[visitorIso3];
    if (initialCoord) {
      return [-initialCoord[0], Math.max(-68, Math.min(68, -initialCoord[1]))];
    }
    return [-20, -18];
  });
  const rotationRef = useRef<[number, number]>(rotation);
  const focusAnimRef = useRef<number | null>(null);
  const lastFocusSignalRef = useRef<number>(focusVisitorSignal);
  const lastFocusCommandNonceRef = useRef<number>(0);
  const lastImpactRequestNonceRef = useRef<number>(0);
  const lastAutoCenteredIsoRef = useRef<string | null>(null);
  const prevRegionRef = useRef<Region | 'All'>(selectedRegion);
  const [focusedSearchIso3, setFocusedSearchIso3] = useState<string | null>(null);
  const [isAutoRotating, setIsAutoRotating] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragMovedRef = useRef<number>(0);

  useEffect(() => {
    rotationRef.current = rotation;
  }, [rotation]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    if (!isDragging) return;
    const handleGlobalPointerEnd = () => setIsDragging(false);
    window.addEventListener('pointerup', handleGlobalPointerEnd);
    window.addEventListener('pointercancel', handleGlobalPointerEnd);
    return () => {
      window.removeEventListener('pointerup', handleGlobalPointerEnd);
      window.removeEventListener('pointercancel', handleGlobalPointerEnd);
    };
  }, [isDragging]);

  useEffect(() => {
    return () => {
      if (focusAnimRef.current !== null) cancelAnimationFrame(focusAnimRef.current);
    };
  }, []);

  // Dismiss More Indices dropdown on outside click or Escape
  useEffect(() => {
    if (!showMoreIndicesMenu) return;
    const handlePointerDownOutside = (event: MouseEvent) => {
      if (moreIndicesRef.current && !moreIndicesRef.current.contains(event.target as Node)) {
        setShowMoreIndicesMenu(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowMoreIndicesMenu(false);
    };
    document.addEventListener('mousedown', handlePointerDownOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDownOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showMoreIndicesMenu]);

  // Smoothly focus the 3D globe only when the user changes the region filter
  useEffect(() => {
    if (prevRegionRef.current === selectedRegion) return;
    prevRegionRef.current = selectedRegion;
    if (viewMode === 'globe') {
      setRotation(REGION_ROTATIONS[selectedRegion]);
    }
  }, [selectedRegion, viewMode]);

  // Gentle auto-rotation in 3D Globe mode (pauses when dragging or hovering a country)
  useEffect(() => {
    if (viewMode !== 'globe' || !isAutoRotating || isDragging || hoveredCountry) return;
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(60, now - lastTime);
      lastTime = now;
      setRotation(([lon, lat]) => [((lon + dt * 0.008 + 540) % 360) - 180, lat]);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [viewMode, isAutoRotating, isDragging, hoveredCountry]);

  const countryByIso3 = useMemo(() => {
    const map = new Map<string, ComputedCountry>();
    countries.forEach((c) => map.set(c.iso3, c));
    return map;
  }, [countries]);

  const topResourceProducers = useMemo(() => {
    return [...countries]
      .sort(
        (a, b) =>
          getResourceNumericValue(b.resources, activeResource) -
          getResourceNumericValue(a.resources, activeResource)
      )
      .slice(0, 5);
  }, [countries, activeResource]);

  const culturalHubs = useMemo(
    () =>
      countries
        .filter((c) => c.softPowerBreakdown.isCulturalCinemaHub)
        .sort((a, b) => b.softPowerScore - a.softPowerScore),
    [countries]
  );

  const { nuclearTriadNations, assessedTriadNations } = useMemo(() => {
    const confirmed = countries
      .filter((c) => c.militaryBreakdown.nuclearTriad.isConfirmedTriad)
      .sort(
        (a, b) =>
          b.militaryBreakdown.nuclearWarheads - a.militaryBreakdown.nuclearWarheads ||
          b.militaryScore - a.militaryScore
      );
    const assessed = countries.filter(
      (c) => c.militaryBreakdown.nuclearTriad.status === 'Assessed / Undeclared Triad'
    );
    return { nuclearTriadNations: confirmed, assessedTriadNations: assessed };
  }, [countries]);

  const topDemoNations = useMemo(() => {
    return [...countries]
      .sort(
        (a, b) =>
          getDemographicNumericValue(b.demographics, activeDemoMetric) -
          getDemographicNumericValue(a.demographics, activeDemoMetric)
      )
      .slice(0, 5);
  }, [countries, activeDemoMetric]);

  const topSpaceTechNations = useMemo(() => {
    return [...countries]
      .sort(
        (a, b) =>
          getSpaceTechNumericValue(b.spaceTech, activeSpaceTechMetric) -
            getSpaceTechNumericValue(a.spaceTech, activeSpaceTechMetric) ||
          b.spaceTech.aiTechScore - a.spaceTech.aiTechScore
      )
      .slice(0, 5);
  }, [countries, activeSpaceTechMetric]);

  const topGlobalIndexNations = useMemo(() => {
    return [...countries]
      .sort((a, b) => a.globalIndexRanks[activeGlobalIndex] - b.globalIndexRanks[activeGlobalIndex])
      .slice(0, 5);
  }, [countries, activeGlobalIndex]);

  const conflictCounts = useMemo(() => {
    const counts: Record<ConflictStatus, number> = {
      Peaceful: 0,
      'Border Tension': 0,
      'Proxy Involvement': 0,
      'Active Conflict': 0,
    };
    countries.forEach((c) => {
      counts[c.leadership.conflictStatus] += 1;
    });
    return counts;
  }, [countries]);

  const countryByNumericId = useMemo(() => {
    const map = new Map<string, ComputedCountry>();
    countries.forEach((c) => {
      map.set(c.numericId, c);
      map.set(String(Number(c.numericId)), c);
    });
    return map;
  }, [countries]);

  const baseGeoFeatures = useMemo(() => {
    const topology = worldAtlas as unknown as Topology<{
      countries: GeometryCollection<{ name: string }>;
    }>;
    const fc = feature(topology, topology.objects.countries);
    return fc.features.filter((f) => String(f.id) !== '010');
  }, []);

  const geoFeatures = useMemo(
    () => applyLocaleMapBoundaries(baseGeoFeatures, boundaryLocaleIso3),
    [baseGeoFeatures, boundaryLocaleIso3]
  );

  const graticuleGeo = useMemo(() => geoGraticule10(), []);

  // Flat 2D Projection
  const flatProjection = useMemo(
    () => geoNaturalEarth1().scale(178).translate([480, 268]),
    []
  );
  const flatPathGenerator = useMemo(() => geoPath().projection(flatProjection), [flatProjection]);

  // 3D Orthographic Globe Projection
  const globeRadius = 212 * Math.min(2.2, zoom);
  const globeProjection = useMemo(
    () =>
      geoOrthographic()
        .scale(globeRadius)
        .translate([480, 244])
        .clipAngle(90)
        .rotate([rotation[0], rotation[1], 0]),
    [globeRadius, rotation]
  );
  const globePathGenerator = useMemo(
    () => geoPath().projection(globeProjection),
    [globeProjection]
  );

  // Projected Maritime Shipping Routes (works for both 2D Flat and 3D Great-Circle Arcs)
  const projectedRoutes = useMemo(() => {
    if (!showTradeRoutes) return [];
    if (viewMode === 'globe') {
      return MARITIME_ROUTES.map((route) => {
        const d =
          globePathGenerator({
            type: 'LineString',
            coordinates: route.coordinates,
          }) || '';
        if (!d) return null;
        return { route, d };
      }).filter(
        (item): item is { route: (typeof MARITIME_ROUTES)[number]; d: string } => Boolean(item)
      );
    }

    return MARITIME_ROUTES.map((route) => {
      const pts = route.coordinates
        .map((coord) => flatProjection(coord))
        .filter((p): p is [number, number] => Boolean(p));
      if (pts.length < 2) return null;
      const d = pts
        .map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
        .join(' ');
      return { route, d };
    }).filter(
      (item): item is { route: (typeof MARITIME_ROUTES)[number]; d: string } => Boolean(item)
    );
  }, [showTradeRoutes, viewMode, globePathGenerator, flatProjection]);

  // Projected Chokepoints (only visible hemisphere in 3D Globe mode)
  const projectedChokepoints = useMemo(() => {
    if (!showTradeRoutes) return [];
    const centerGeo: [number, number] = [-rotation[0], -rotation[1]];
    return TRADE_CHOKEPOINTS.map((cp) => {
      if (viewMode === 'globe') {
        if (geoDistance(cp.coordinates, centerGeo) > Math.PI / 2 - 0.04) {
          return null;
        }
        const pt = globeProjection(cp.coordinates);
        return pt ? { cp, x: pt[0], y: pt[1] } : null;
      }
      const pt = flatProjection(cp.coordinates);
      return pt ? { cp, x: pt[0], y: pt[1] } : null;
    }).filter((item): item is { cp: TradeChokepoint; x: number; y: number } => Boolean(item));
  }, [showTradeRoutes, viewMode, globeProjection, flatProjection, rotation]);

  // Projected Curved Flight Corridor Arcs (spherical great-circles on 3D Globe, graceful curved arcs on 2D Flat Map)
  const projectedFlightCorridors = useMemo(() => {
    if (!showAirRoutes) return [];
    if (viewMode === 'globe') {
      return FLIGHT_CORRIDORS.map((corridor) => {
        const d =
          globePathGenerator({
            type: 'LineString',
            coordinates: [corridor.fromCoords, corridor.toCoords],
          }) || '';
        if (!d) return null;
        return { corridor, d };
      }).filter(
        (item): item is { corridor: (typeof FLIGHT_CORRIDORS)[number]; d: string } => Boolean(item)
      );
    }

    return FLIGHT_CORRIDORS.map((corridor) => {
      const lonDiff = Math.abs(corridor.fromCoords[0] - corridor.toCoords[0]);
      if (lonDiff > 175) {
        const d =
          flatPathGenerator({
            type: 'LineString',
            coordinates: [corridor.fromCoords, corridor.toCoords],
          }) || '';
        return d ? { corridor, d } : null;
      }
      const p1 = flatProjection(corridor.fromCoords);
      const p2 = flatProjection(corridor.toCoords);
      if (!p1 || !p2) return null;
      const midX = (p1[0] + p2[0]) / 2;
      const midY = (p1[1] + p2[1]) / 2;
      const dist = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
      const lift = Math.min(68, dist * 0.22);
      const d = `M${p1[0].toFixed(1)},${p1[1].toFixed(1)} Q${midX.toFixed(1)},${(
        midY - lift
      ).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
      return { corridor, d };
    }).filter(
      (item): item is { corridor: (typeof FLIGHT_CORRIDORS)[number]; d: string } => Boolean(item)
    );
  }, [showAirRoutes, viewMode, globePathGenerator, flatPathGenerator, flatProjection]);

  // Projected Top 25 Aviation Mega-Hubs (hemisphere-culled in 3D Globe mode)
  const projectedAirHubs = useMemo(() => {
    if (!showAirRoutes) return [];
    const centerGeo: [number, number] = [-rotation[0], -rotation[1]];
    return TOP_AVIATION_HUBS.map((hub) => {
      if (viewMode === 'globe') {
        if (geoDistance(hub.coordinates, centerGeo) > Math.PI / 2 - 0.04) {
          return null;
        }
        const pt = globeProjection(hub.coordinates);
        return pt ? { hub, x: pt[0], y: pt[1] } : null;
      }
      const pt = flatProjection(hub.coordinates);
      return pt ? { hub, x: pt[0], y: pt[1] } : null;
    }).filter((item): item is { hub: AviationHub; x: number; y: number } => Boolean(item));
  }, [showAirRoutes, viewMode, globeProjection, flatProjection, rotation]);

  // Projected Transcontinental Rail & Highway Corridors (works on 3D Globe & 2D Flat Map)
  const projectedLandCorridors = useMemo(() => {
    if (!showLandRoutes) return [];
    const centerGeo: [number, number] = [-rotation[0], -rotation[1]];
    return MAJOR_LAND_CORRIDORS.map((corridor) => {
      let d = '';
      if (viewMode === 'globe') {
        d =
          globePathGenerator({
            type: 'LineString',
            coordinates: corridor.coordinates,
          }) || '';
      } else {
        const pts = corridor.coordinates
          .map((coord) => flatProjection(coord))
          .filter((p): p is [number, number] => Boolean(p));
        if (pts.length >= 2) {
          d = pts
            .map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`)
            .join(' ');
        }
      }
      if (!d) return null;

      let marker: { x: number; y: number } | null = null;
      if (viewMode === 'globe') {
        if (geoDistance(corridor.focusCoords, centerGeo) <= Math.PI / 2 - 0.04) {
          const pt = globeProjection(corridor.focusCoords);
          if (pt) marker = { x: pt[0], y: pt[1] };
        }
      } else {
        const pt = flatProjection(corridor.focusCoords);
        if (pt) marker = { x: pt[0], y: pt[1] };
      }

      return { corridor, d, marker };
    }).filter(
      (
        item
      ): item is { corridor: LandCorridor; d: string; marker: { x: number; y: number } | null } =>
        Boolean(item)
    );
  }, [showLandRoutes, viewMode, globePathGenerator, globeProjection, flatProjection, rotation]);

  const visitorCountry = useMemo(
    () => countryByIso3.get(visitorIso3) ?? null,
    [countryByIso3, visitorIso3]
  );

  const visitorGeoFeature = useMemo(() => {
    if (!visitorCountry) return null;
    return (
      geoFeatures.find((geo) => {
        const rawId = String(geo.id ?? '').padStart(3, '0');
        return (
          rawId === visitorCountry.numericId ||
          String(geo.id) === String(Number(visitorCountry.numericId))
        );
      }) ?? null
    );
  }, [visitorCountry, geoFeatures]);

  // Resolve [lon, lat] center for the visitor's country (supports all 197 nations)
  const visitorCoords = useMemo<[number, number] | null>(() => {
    if (!visitorCountry) return null;
    if (MAINLAND_CENTER_OVERRIDES[visitorCountry.iso3]) {
      return MAINLAND_CENTER_OVERRIDES[visitorCountry.iso3];
    }
    if (MICROSTATE_COORDS[visitorCountry.iso3]) {
      return MICROSTATE_COORDS[visitorCountry.iso3];
    }
    if (visitorGeoFeature) {
      const centroid = geoCentroid(visitorGeoFeature);
      if (Number.isFinite(centroid[0]) && Number.isFinite(centroid[1])) {
        return [centroid[0], centroid[1]];
      }
    }
    const fallbackRot = REGION_ROTATIONS[visitorCountry.region];
    return [-fallbackRot[0], -fallbackRot[1]];
  }, [visitorCountry, visitorGeoFeature]);

  // Projected beacon pin for the visitor's home country (rendered only when home highlight is active)
  const projectedVisitorPin = useMemo(() => {
    if (!showHomeHighlight || !visitorCoords) return null;
    if (viewMode === 'globe') {
      const centerGeo: [number, number] = [-rotation[0], -rotation[1]];
      if (geoDistance(visitorCoords, centerGeo) > Math.PI / 2 - 0.04) return null;
      const pt = globeProjection(visitorCoords);
      return pt ? { x: pt[0], y: pt[1] } : null;
    }
    const pt = flatProjection(visitorCoords);
    return pt ? { x: pt[0], y: pt[1] } : null;
  }, [showHomeHighlight, visitorCoords, viewMode, globeProjection, flatProjection, rotation]);

  const animateGlobeToCoords = useCallback((coords: [number, number], targetZoom?: number) => {
    const targetLon = -coords[0];
    const targetLat = Math.max(-68, Math.min(68, -coords[1]));
    const [startLon, startLat] = rotationRef.current;
    const deltaLon = ((targetLon - startLon + 540) % 360) - 180;
    const deltaLat = targetLat - startLat;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (focusAnimRef.current !== null) {
      cancelAnimationFrame(focusAnimRef.current);
      focusAnimRef.current = null;
    }

    if (reducedMotion || (Math.abs(deltaLon) < 0.25 && Math.abs(deltaLat) < 0.25)) {
      setRotation([targetLon, targetLat]);
      if (typeof targetZoom === 'number') {
        setZoom(targetZoom);
      }
      return;
    }

    const startTime = performance.now();
    const duration = 680;
    const startZoom = zoomRef.current;
    const resolvedTargetZoom = typeof targetZoom === 'number' ? targetZoom : startZoom;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const nextLon = ((startLon + deltaLon * eased + 540) % 360) - 180;
      const nextLat = startLat + deltaLat * eased;
      setRotation([nextLon, nextLat]);
      if (typeof targetZoom === 'number') {
        setZoom(Number((startZoom + (resolvedTargetZoom - startZoom) * eased).toFixed(3)));
      }
      if (t < 1) {
        focusAnimRef.current = requestAnimationFrame(step);
      } else {
        focusAnimRef.current = null;
      }
    };

    focusAnimRef.current = requestAnimationFrame(step);
  }, []);

  // Automatically center the 3D Globe on the visitor's detected country on initial load & location updates
  useEffect(() => {
    if (!visitorCountry || !visitorCoords) return;
    if (lastAutoCenteredIsoRef.current === visitorCountry.iso3) return;

    const isFirstCenter = lastAutoCenteredIsoRef.current === null;
    lastAutoCenteredIsoRef.current = visitorCountry.iso3;

    // Briefly highlight on initial load (or before first manual dismissal)
    if (!userDismissedHighlightRef.current || pinHomeHighlight) {
      setShowHomeHighlight(true);
    }

    if (viewMode === 'globe') {
      if (isFirstCenter) {
        // Snap cleanly to exact centroid (handles nations without override coordinates on mount)
        const targetLon = -visitorCoords[0];
        const targetLat = Math.max(-68, Math.min(68, -visitorCoords[1]));
        setRotation([targetLon, targetLat]);
      } else {
        setIsAutoRotating(false);
        animateGlobeToCoords(visitorCoords, Math.max(zoomRef.current, 1.15));
      }
    }
  }, [visitorCountry, visitorCoords, viewMode, animateGlobeToCoords, pinHomeHighlight]);

  const handleFocusMyCountry = useCallback(() => {
    if (!visitorCountry || !visitorCoords) return;

    setSelectedChokepoint(null);
    setSelectedAirHub(null);
    setSelectedLandCorridor(null);
    setSelectedImpactLink(null);
    setFocusedSearchIso3(null);
    setVisitorCardMode('expanded');
    setShowHomeHighlight(true);
    setIsAutoRotating(false);

    if (viewMode === 'globe') {
      animateGlobeToCoords(visitorCoords, Math.max(zoomRef.current, 1.4));
    } else {
      const pt = flatProjection(visitorCoords);
      if (pt) {
        const targetZoom = 2.0;
        setZoom(targetZoom);
        setPan({
          x: Math.max(-320, Math.min(320, 480 - pt[0])),
          y: Math.max(-180, Math.min(180, 244 - pt[1])),
        });
      }
    }
  }, [visitorCountry, visitorCoords, viewMode, flatProjection, animateGlobeToCoords]);

  // Sync external Global Index selection when triggered by Discovery Presets
  useEffect(() => {
    if (externalGlobalIndex) {
      setActiveGlobalIndex(externalGlobalIndex);
    }
  }, [externalGlobalIndex]);

  // Execute external focus commands from Instant Global Search (country, chokepoint, or aviation hub)
  useEffect(() => {
    if (!focusCommand || focusCommand.nonce <= lastFocusCommandNonceRef.current) return;
    lastFocusCommandNonceRef.current = focusCommand.nonce;

    setIsAutoRotating(false);
    setVisitorCardMode('hidden');

    if (focusCommand.type === 'country') {
      const target = countryByIso3.get(focusCommand.iso3);
      if (!target) return;
      if (target.iso3 !== visitorIso3 && !pinHomeHighlight) {
        setShowHomeHighlight(false);
        userDismissedHighlightRef.current = true;
      }
      setSelectedChokepoint(null);
      setSelectedAirHub(null);
      setSelectedLandCorridor(null);
      setSelectedImpactLink(null);
      setFocusedSearchIso3(target.iso3);

      let coords: [number, number] | null =
        MAINLAND_CENTER_OVERRIDES[target.iso3] ?? MICROSTATE_COORDS[target.iso3] ?? null;

      if (!coords) {
        const feat = geoFeatures.find((geo) => {
          const rawId = String(geo.id ?? '').padStart(3, '0');
          return rawId === target.numericId || String(geo.id) === String(Number(target.numericId));
        });
        if (feat) {
          const centroid = geoCentroid(feat);
          if (Number.isFinite(centroid[0]) && Number.isFinite(centroid[1])) {
            coords = [centroid[0], centroid[1]];
          }
        }
      }
      if (!coords) {
        const fallbackRot = REGION_ROTATIONS[target.region];
        coords = [-fallbackRot[0], -fallbackRot[1]];
      }

      if (viewMode === 'globe') {
        animateGlobeToCoords(coords, Math.max(zoom, 1.38));
      } else {
        const pt = flatProjection(coords);
        if (pt) {
          setZoom(2.0);
          setPan({
            x: Math.max(-320, Math.min(320, 480 - pt[0])),
            y: Math.max(-180, Math.min(180, 244 - pt[1])),
          });
        }
      }
    } else if (focusCommand.type === 'chokepoint') {
      const cp = TRADE_CHOKEPOINTS.find((item) => item.id === focusCommand.chokepointId);
      if (!cp) return;
      setShowTradeRoutes(true);
      setSelectedAirHub(null);
      setSelectedLandCorridor(null);
      setSelectedImpactLink(null);
      setSelectedChokepoint(cp);
      if (viewMode === 'globe') {
        animateGlobeToCoords(cp.coordinates, Math.max(zoom, 1.4));
      } else {
        const pt = flatProjection(cp.coordinates);
        if (pt) {
          setZoom(2.1);
          setPan({
            x: Math.max(-320, Math.min(320, 480 - pt[0])),
            y: Math.max(-180, Math.min(180, 244 - pt[1])),
          });
        }
      }
    } else if (focusCommand.type === 'airHub') {
      const hub = TOP_AVIATION_HUBS.find((item) => item.iata === focusCommand.iata);
      if (!hub) return;
      setShowAirRoutes(true);
      setSelectedChokepoint(null);
      setSelectedLandCorridor(null);
      setSelectedImpactLink(null);
      setSelectedAirHub(hub);
      if (viewMode === 'globe') {
        animateGlobeToCoords(hub.coordinates, Math.max(zoom, 1.4));
      } else {
        const pt = flatProjection(hub.coordinates);
        if (pt) {
          setZoom(2.1);
          setPan({
            x: Math.max(-320, Math.min(320, 480 - pt[0])),
            y: Math.max(-180, Math.min(180, 244 - pt[1])),
          });
        }
      }
    }
  }, [focusCommand, countryByIso3, geoFeatures, viewMode, animateGlobeToCoords, flatProjection, zoom, visitorIso3, pinHomeHighlight]);

  // Precomputed [lon, lat] anchor coordinates for all 197 nations (used by Impact Arcs & globe centering)
  const coordsByIso3 = useMemo(() => {
    const map = new Map<string, [number, number]>();
    const featByNumericId = new Map<string, (typeof geoFeatures)[number]>();
    for (const f of geoFeatures) {
      const rawId = String(f.id ?? '').padStart(3, '0');
      featByNumericId.set(rawId, f);
      featByNumericId.set(String(f.id ?? ''), f);
    }

    for (const c of countries) {
      const override = MAINLAND_CENTER_OVERRIDES[c.iso3] ?? MICROSTATE_COORDS[c.iso3];
      if (override) {
        map.set(c.iso3, override);
        continue;
      }
      const feat =
        featByNumericId.get(c.numericId) ?? featByNumericId.get(String(Number(c.numericId)));
      if (feat) {
        const centroid = geoCentroid(feat);
        if (Number.isFinite(centroid[0]) && Number.isFinite(centroid[1])) {
          map.set(c.iso3, [centroid[0], centroid[1]]);
          continue;
        }
      }
      const fallbackRot = REGION_ROTATIONS[c.region];
      map.set(c.iso3, [-fallbackRot[0], -fallbackRot[1]]);
    }
    return map;
  }, [countries, geoFeatures]);

  const impactOriginCountry = useMemo(
    () => countryByIso3.get(impactOriginIso3) ?? visitorCountry ?? countries[0] ?? null,
    [countryByIso3, impactOriginIso3, visitorCountry, countries]
  );

  const impactFootprint = useMemo(() => {
    if (!showImpactArcs || !impactOriginCountry) return null;
    return computeGlobalImpactFootprint(impactOriginCountry, countries);
  }, [showImpactArcs, impactOriginCountry, countries]);

  const visibleImpactLinks = useMemo(() => {
    if (!impactFootprint) return [] as ImpactPartnerLink[];
    if (activeImpactPillar !== 'all') {
      return impactFootprint.linksByPillar[activeImpactPillar];
    }
    // In "All Pillars" mode, show the highest-intensity link per unique partner (up to 10 global arcs)
    const bestByPartner = new Map<string, ImpactPartnerLink>();
    for (const link of impactFootprint.allLinks) {
      const existing = bestByPartner.get(link.partnerIso3);
      if (!existing || link.intensity > existing.intensity) {
        bestByPartner.set(link.partnerIso3, link);
      }
    }
    return Array.from(bestByPartner.values())
      .sort((a, b) => b.intensity - a.intensity)
      .slice(0, 10);
  }, [impactFootprint, activeImpactPillar]);

  const projectedImpactData = useMemo(() => {
    if (!showImpactArcs || !impactOriginCountry || visibleImpactLinks.length === 0) {
      return {
        originPoint: null as { x: number; y: number } | null,
        arcs: [] as {
          link: ImpactPartnerLink;
          partner: ComputedCountry;
          d: string;
          targetPoint: { x: number; y: number; angleDeg: number } | null;
        }[],
      };
    }

    const originCoords = coordsByIso3.get(impactOriginCountry.iso3);
    if (!originCoords) {
      return { originPoint: null, arcs: [] };
    }

    const centerGeo: [number, number] = [-rotation[0], -rotation[1]];
    let originPoint: { x: number; y: number } | null = null;
    if (viewMode === 'globe') {
      if (geoDistance(originCoords, centerGeo) <= Math.PI / 2 - 0.03) {
        const pt = globeProjection(originCoords);
        if (pt) originPoint = { x: pt[0], y: pt[1] };
      }
    } else {
      const pt = flatProjection(originCoords);
      if (pt) originPoint = { x: pt[0], y: pt[1] };
    }

    const arcs = visibleImpactLinks
      .map((link) => {
        const partner = countryByIso3.get(link.partnerIso3);
        const partnerCoords = coordsByIso3.get(link.partnerIso3);
        if (!partner || !partnerCoords) return null;

        let d = '';
        let targetPoint: { x: number; y: number; angleDeg: number } | null = null;

        if (viewMode === 'globe') {
          const interp = geoInterpolate(originCoords, partnerCoords);
          const steps = 28;
          const sampled: [number, number][] = [];
          for (let i = 0; i <= steps; i += 1) {
            sampled.push(interp(i / steps));
          }
          d =
            globePathGenerator({
              type: 'LineString',
              coordinates: sampled,
            }) || '';

          if (geoDistance(partnerCoords, centerGeo) <= Math.PI / 2 - 0.04) {
            const pEnd = globeProjection(partnerCoords);
            const pPrev = globeProjection(interp(0.92));
            if (pEnd) {
              const angleDeg = pPrev
                ? (Math.atan2(pEnd[1] - pPrev[1], pEnd[0] - pPrev[0]) * 180) / Math.PI
                : 0;
              targetPoint = { x: pEnd[0], y: pEnd[1], angleDeg };
            }
          }
        } else {
          const lonDiff = Math.abs(originCoords[0] - partnerCoords[0]);
          const p1 = flatProjection(originCoords);
          const p2 = flatProjection(partnerCoords);
          if (!p1 || !p2) return null;

          if (lonDiff > 175) {
            const interp = geoInterpolate(originCoords, partnerCoords);
            const sampled: [number, number][] = [];
            for (let i = 0; i <= 24; i += 1) sampled.push(interp(i / 24));
            d =
              flatPathGenerator({
                type: 'LineString',
                coordinates: sampled,
              }) || '';
            const pPrev = flatProjection(interp(0.92));
            const angleDeg = pPrev
              ? (Math.atan2(p2[1] - pPrev[1], p2[0] - pPrev[0]) * 180) / Math.PI
              : 0;
            targetPoint = { x: p2[0], y: p2[1], angleDeg };
          } else {
            const midX = (p1[0] + p2[0]) / 2;
            const midY = (p1[1] + p2[1]) / 2;
            const dx = p2[0] - p1[0];
            const dy = p2[1] - p1[1];
            const dist = Math.hypot(dx, dy);
            const lift = Math.min(76, Math.max(18, dist * 0.24));
            const ctrlX = midX;
            const ctrlY = midY - lift;
            d = `M${p1[0].toFixed(1)},${p1[1].toFixed(1)} Q${ctrlX.toFixed(1)},${ctrlY.toFixed(
              1
            )} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
            const angleDeg = (Math.atan2(p2[1] - ctrlY, p2[0] - ctrlX) * 180) / Math.PI;
            targetPoint = { x: p2[0], y: p2[1], angleDeg };
          }
        }

        if (!d && !targetPoint) return null;
        return { link, partner, d, targetPoint };
      })
      .filter(
        (
          item
        ): item is {
          link: ImpactPartnerLink;
          partner: ComputedCountry;
          d: string;
          targetPoint: { x: number; y: number; angleDeg: number } | null;
        } => Boolean(item)
      );

    return { originPoint, arcs };
  }, [
    showImpactArcs,
    impactOriginCountry,
    visibleImpactLinks,
    coordsByIso3,
    countryByIso3,
    rotation,
    viewMode,
    globeProjection,
    globePathGenerator,
    flatProjection,
    flatPathGenerator,
  ]);

  const activateImpactArcsForCountry = useCallback(
    (iso3: string, pillar: ImpactPillar | 'all' = 'all') => {
      const target = countryByIso3.get(iso3);
      if (!target) return;
      setShowImpactArcs(true);
      setImpactOriginIso3(target.iso3);
      setActiveImpactPillar(pillar);
      setSelectedImpactLink(null);
      setSelectedChokepoint(null);
      setSelectedAirHub(null);
      setSelectedLandCorridor(null);
      setVisitorCardMode('hidden');
      setIsAutoRotating(false);
      if (target.iso3 !== visitorIso3 && !pinHomeHighlight) {
        setShowHomeHighlight(false);
        userDismissedHighlightRef.current = true;
      }

      const coords = coordsByIso3.get(target.iso3);
      if (!coords) return;
      if (viewMode === 'globe') {
        animateGlobeToCoords(coords, 1.15);
      } else {
        setZoom(1);
        setPan({ x: 0, y: 0 });
      }
    },
    [countryByIso3, coordsByIso3, viewMode, animateGlobeToCoords, visitorIso3, pinHomeHighlight]
  );

  // Trigger Impact Arcs when requested from Country Dossier ("Inspect Global Impact")
  useEffect(() => {
    if (!impactInspectRequest || impactInspectRequest.nonce <= lastImpactRequestNonceRef.current) {
      return;
    }
    lastImpactRequestNonceRef.current = impactInspectRequest.nonce;
    activateImpactArcsForCountry(
      impactInspectRequest.iso3,
      impactInspectRequest.pillar ?? 'all'
    );
  }, [impactInspectRequest, activateImpactArcsForCountry]);

  // Trigger smooth focus when requested from Top Bar's "Focus on Globe" action
  useEffect(() => {
    if (focusVisitorSignal > lastFocusSignalRef.current) {
      lastFocusSignalRef.current = focusVisitorSignal;
      handleFocusMyCountry();
    }
  }, [focusVisitorSignal, handleFocusMyCountry]);

  // Auto-clear initial home-country highlight if user selects any other nation (unless pinned Yes)
  useEffect(() => {
    if (selectedIso3 && selectedIso3 !== visitorIso3 && !pinHomeHighlight) {
      setShowHomeHighlight(false);
      userDismissedHighlightRef.current = true;
    }
  }, [selectedIso3, visitorIso3, pinHomeHighlight]);

  // Close spotlight card if user opens a chokepoint, air hub, land corridor, or impact link card
  useEffect(() => {
    if (selectedChokepoint || selectedAirHub || selectedLandCorridor || selectedImpactLink) {
      setVisitorCardMode('hidden');
    }
  }, [selectedChokepoint, selectedAirHub, selectedLandCorridor, selectedImpactLink]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Always reset drag distance on pointer down so clicks in 2D Flat Map (zoom <= 1) are never blocked after 3D dragging
    dragMovedRef.current = 0;

    // Ignore pointer interactions originating from floating UI cards, controls dock, or interactive buttons
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('button, a, select, input, [data-map-overlay="true"]')) {
      return;
    }

    if (focusAnimRef.current !== null) {
      cancelAnimationFrame(focusAnimRef.current);
      focusAnimRef.current = null;
    }
    if (viewMode === 'flat' && zoom <= 1) return;
    setIsDragging(true);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;

    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    dragMovedRef.current += Math.hypot(dx, dy);
    dragStartRef.current = { x: e.clientX, y: e.clientY };

    // Auto-clear initial home-country glow as soon as the user drags/spins the globe or pans the map
    if (dragMovedRef.current >= 4 && !pinHomeHighlight && showHomeHighlight) {
      setShowHomeHighlight(false);
      userDismissedHighlightRef.current = true;
    }

    if (viewMode === 'globe') {
      const sensitivity = 0.34 / Math.sqrt(zoom);
      setRotation(([lon, lat]) => [
        ((lon + dx * sensitivity + 540) % 360) - 180,
        Math.max(-68, Math.min(68, lat - dy * sensitivity)),
      ]);
    } else {
      setPan((prev) => ({
        x: Math.max(-320, Math.min(320, prev.x + dx / zoom)),
        y: Math.max(-180, Math.min(180, prev.y + dy / zoom)),
      }));
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  const handleZoomIn = () =>
    setZoom((z) => Math.min(viewMode === 'globe' ? 2.2 : 3.5, Number((z + 0.35).toFixed(2))));

  const handleZoomOut = () => {
    setZoom((z) => {
      const next = Math.max(1, Number((z - 0.35).toFixed(2)));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleReset = () => {
    if (focusAnimRef.current !== null) {
      cancelAnimationFrame(focusAnimRef.current);
      focusAnimRef.current = null;
    }
    setIsAutoRotating(false);
    setZoom(viewMode === 'globe' ? 1.12 : 1);
    setPan({ x: 0, y: 0 });
    setVisitorCardMode('hidden');
    setFocusedSearchIso3(null);
    setSelectedChokepoint(null);
    setSelectedAirHub(null);
    setSelectedLandCorridor(null);
    setSelectedImpactLink(null);
    if (selectedRegion === 'All' && visitorCoords) {
      setRotation([-visitorCoords[0], Math.max(-68, Math.min(68, -visitorCoords[1]))]);
    } else {
      setRotation(REGION_ROTATIONS[selectedRegion]);
    }
  };

  const legendStops = useMemo(() => {
    if (activeMetric === 'influenceType' || activeMetric === 'conflictStatus') return null;
    if (activeMetric === 'spaceTech') {
      if (activeSpaceTechMetric === 'spaceStatus') return null;
      const ramp = isDark
        ? SPACE_TECH_SUBMETRICS[activeSpaceTechMetric].colorRampDark
        : SPACE_TECH_SUBMETRICS[activeSpaceTechMetric].colorRampLight;
      return SPACE_TECH_LEGEND_LABELS[activeSpaceTechMetric].map((text, idx) => ({
        text,
        color: ramp[idx],
      }));
    }
    if (activeMetric === 'demographics') {
      if (activeDemoMetric === 'lgbtqEquality') return null;
      const ramp = isDark
        ? DEMOGRAPHIC_SUBMETRICS[activeDemoMetric].colorRampDark
        : DEMOGRAPHIC_SUBMETRICS[activeDemoMetric].colorRampLight;
      return DEMO_LEGEND_LABELS[activeDemoMetric].map((text, idx) => ({
        text,
        color: ramp[idx],
      }));
    }
    if (activeMetric === 'resources') {
      const ramp = isDark
        ? RESOURCE_META[activeResource].colorRampDark
        : RESOURCE_META[activeResource].colorRampLight;
      return RESOURCE_LEGEND_LABELS[activeResource].map((text, idx) => ({
        text,
        color: ramp[idx],
      }));
    }
    if (activeMetric === 'globalIndex') {
      const meta = GLOBAL_INDEX_META[activeGlobalIndex];
      const ramp = isDark ? meta.colorRampDark : meta.colorRampLight;
      return meta.legendLabels.map((text, idx) => ({
        text,
        color: ramp[idx],
      }));
    }
    const labels: Record<SequentialMetric, string[]> = {
      overallStrength: ['0 (Low)', '20', '40', '60', '80', '100 (Top)'],
      gdpBillions: ['$1B', '$15B', '$100B', '$500B', '$3T', '$29T'],
      militaryScore: ['0 (Low)', '20', '40', '60', '80', '100 (Top)'],
      perCapitaUsd: ['$500', '$2K', '$6K', '$18K', '$45K', '$100K+'],
      softPowerScore: ['0 (Low)', '20', '40', '60', '80', '100 (Top)'],
    };
    const sampleValues: Record<SequentialMetric, number[]> = {
      overallStrength: [5, 25, 45, 65, 82, 95],
      gdpBillions: [1, 15, 100, 500, 3000, 25000],
      militaryScore: [5, 25, 45, 65, 82, 95],
      perCapitaUsd: [400, 2000, 6000, 18000, 45000, 110000],
      softPowerScore: [5, 25, 45, 65, 82, 95],
    };
    return labels[activeMetric].map((text, idx) => ({
      text,
      color: getSequentialColor(sampleValues[activeMetric][idx], activeMetric, isDark),
    }));
  }, [activeMetric, activeResource, activeDemoMetric, activeSpaceTechMetric, activeGlobalIndex, isDark]);

  const activePathGenerator = viewMode === 'globe' ? globePathGenerator : flatPathGenerator;

  const activeSpecializedTab = SPECIALIZED_METRIC_TABS.find((t) => t.id === activeMetric);
  const isMoreMenuMetricActive = activeMetric === 'globalIndex' || Boolean(activeSpecializedTab);
  const moreMenuButtonLabel =
    activeMetric === 'globalIndex'
      ? GLOBAL_INDEX_META[activeGlobalIndex].shortLabel
      : activeSpecializedTab
        ? activeSpecializedTab.shortLabel
        : 'More Indices';
  const hasActiveFilterChips = Boolean(
    activePresetDef || onlyCulturalHubs || highlightNuclearTriad || (customBlocMemberSet && customBloc)
  );

  return (
    <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl">
      {/* Compact Primary Toolbar */}
      <div className="flex flex-col gap-2.5 px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800">
        {/* Row 1: Title + View Mode & Layer Overlays */}
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-2.5">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-tight">
              {viewMode === 'globe'
                ? 'Interactive 3D Earth & Global Power Globe'
                : 'Global Power, Alliances & Conflict World Map'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {viewMode === 'globe'
                ? 'Drag to spin the Earth and click any nation to open its full dossier.'
                : 'Click any nation to explore its complete geopolitical and economic profile.'}
            </p>
          </div>

          {/* Right Controls: 3D/2D Switcher + Overlays + Alliance Selector */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* 3D Globe / 2D Flat Map Toggle */}
            <div
              role="group"
              aria-label="Map view mode"
              className="flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-800/80 rounded-lg"
            >
              <button
                type="button"
                aria-pressed={viewMode === 'globe'}
                onClick={() => {
                  dragMovedRef.current = 0;
                  setIsDragging(false);
                  setViewMode('globe');
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'globe'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>3D Globe</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === 'flat'}
                onClick={() => {
                  dragMovedRef.current = 0;
                  setIsDragging(false);
                  setViewMode('flat');
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  viewMode === 'flat'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5 shrink-0" />
                <span>2D Map</span>
              </button>
            </div>

            {visitorCountry && (
              <>
                <button
                  type="button"
                  aria-pressed={visitorCardMode === 'expanded'}
                  onClick={handleFocusMyCountry}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    visitorCardMode === 'expanded'
                      ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600'
                      : 'bg-blue-50/80 dark:bg-blue-950/50 text-blue-800 dark:text-blue-200 border-blue-200 dark:border-blue-800 hover:border-blue-500'
                  }`}
                >
                  <LocateFixed className="w-3.5 h-3.5 shrink-0" />
                  <span aria-hidden="true">{iso2ToFlag(visitorCountry.iso2)}</span>
                  <span>Focus My Country</span>
                </button>

                <div
                  role="group"
                  aria-label="Highlight my country on map"
                  className="inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 whitespace-nowrap shrink-0"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>Highlight My Country:</span>
                  <div className="inline-flex items-center gap-0.5 p-0.5 bg-slate-200/80 dark:bg-slate-800 rounded-md">
                    <button
                      type="button"
                      aria-pressed={showHomeHighlight}
                      onClick={() => {
                        setShowHomeHighlight(true);
                        setPinHomeHighlight(true);
                        userDismissedHighlightRef.current = false;
                      }}
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        showHomeHighlight
                          ? 'bg-amber-600 dark:bg-amber-500 text-white dark:text-slate-950 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      type="button"
                      aria-pressed={!showHomeHighlight}
                      onClick={() => {
                        setShowHomeHighlight(false);
                        setPinHomeHighlight(false);
                        userDismissedHighlightRef.current = true;
                      }}
                      className={`px-2 py-0.5 text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        !showHomeHighlight
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              type="button"
              aria-pressed={showLandRoutes}
              onClick={() => {
                setShowLandRoutes((prev) => {
                  const next = !prev;
                  if (!next) setSelectedLandCorridor(null);
                  return next;
                });
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showLandRoutes
                  ? 'bg-amber-700 dark:bg-amber-600 text-white border-amber-700 dark:border-amber-600'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              <TrainFront className="w-3.5 h-3.5 shrink-0" />
              <span>Rail &amp; Road</span>
            </button>

            <button
              type="button"
              aria-pressed={showAirRoutes}
              onClick={() => {
                setShowAirRoutes((prev) => {
                  const next = !prev;
                  if (!next) setSelectedAirHub(null);
                  return next;
                });
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showAirRoutes
                  ? 'bg-sky-700 dark:bg-sky-600 text-white border-sky-700 dark:border-sky-600'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              <Plane className="w-3.5 h-3.5 shrink-0" />
              <span>Air Travel</span>
            </button>

            <button
              type="button"
              aria-pressed={showTradeRoutes}
              onClick={() => {
                setShowTradeRoutes((prev) => {
                  const next = !prev;
                  if (!next) setSelectedChokepoint(null);
                  return next;
                });
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showTradeRoutes
                  ? 'bg-teal-700 dark:bg-teal-600 text-white border-teal-700 dark:border-teal-600'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              <Ship className="w-3.5 h-3.5 shrink-0" />
              <span>Trade Routes</span>
            </button>

            <button
              type="button"
              aria-pressed={showImpactArcs}
              onClick={() => {
                if (showImpactArcs) {
                  setShowImpactArcs(false);
                  setSelectedImpactLink(null);
                } else {
                  const defaultIso = selectedIso3 || focusedSearchIso3 || visitorIso3 || 'USA';
                  activateImpactArcsForCountry(defaultIso, activeImpactPillar);
                }
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showImpactArcs
                  ? 'bg-indigo-700 dark:bg-indigo-600 text-white border-indigo-700 dark:border-indigo-600'
                  : 'bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              <Orbit className="w-3.5 h-3.5 shrink-0" />
              <span>Impact Arcs</span>
            </button>

            <select
              value={selectedAlliance}
              onChange={(e) => onAllianceChange(e.target.value as AllianceId | 'All')}
              aria-label="Highlight global alliance on map"
              className="px-2.5 py-1.5 text-xs font-medium bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer"
            >
              <option value="All">All Alliances</option>
              {ALLIANCES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.shortName} ({a.members.length})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: Wrapping Core Metric Tabs (Zero Horizontal Scrollbar) + More Indices Dropdown + Compact Inline Conflict & Watchlist Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="tablist"
              aria-label="Map data layer"
              className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg"
            >
              {PRIMARY_METRIC_TABS.map((tab) => {
                const active = activeMetric === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      onMetricChange(tab.id);
                      setShowMoreIndicesMenu(false);
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Categorized More Indices & Specialized Layers Dropdown */}
            <div ref={moreIndicesRef} className="relative shrink-0">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={showMoreIndicesMenu}
                onClick={() => setShowMoreIndicesMenu((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isMoreMenuMetricActive
                    ? 'bg-blue-700 dark:bg-blue-600 text-white border-blue-700 dark:border-blue-600 shadow-xs'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400'
                }`}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>{moreMenuButtonLabel}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                    showMoreIndicesMenu ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showMoreIndicesMenu && (
                <>
                  {/* Mobile / tablet backdrop */}
                  <div
                    className="fixed inset-0 bg-slate-950/35 z-40 sm:hidden"
                    onClick={() => setShowMoreIndicesMenu(false)}
                    aria-hidden="true"
                  />
                  <div
                    role="menu"
                    aria-label="More Map Layers and Global Indices Selector"
                    className="fixed inset-x-3 bottom-3 max-h-[82vh] sm:inset-auto sm:absolute sm:left-0 sm:top-full sm:mt-2 sm:w-[560px] lg:w-[620px] sm:max-h-[75vh] overflow-y-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 p-4"
                  >
                    <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                      <div>
                        <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Atlas Layers &amp; Global Indices ({SPECIALIZED_METRIC_TABS.length} Layers · {GLOBAL_INDEX_KEYS.length} Indices)
                        </h3>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Select any specialized atlas layer or global benchmark to shade the 3D Globe and 2D Map.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowMoreIndicesMenu(false)}
                        aria-label="Close More Indices menu"
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Close</span>
                      </button>
                    </div>

                    {/* Specialized Atlas Layers Group */}
                    <div className="mb-3.5 p-2.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800">
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 mb-2">
                        Specialized Atlas Layers
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                        {SPECIALIZED_METRIC_TABS.map((layer) => {
                          const isSelectedLayer = activeMetric === layer.id;
                          return (
                            <button
                              key={layer.id}
                              type="button"
                              role="menuitemradio"
                              aria-checked={isSelectedLayer}
                              onClick={() => {
                                onMetricChange(layer.id);
                                setShowMoreIndicesMenu(false);
                              }}
                              className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-left text-xs transition-colors cursor-pointer ${
                                isSelectedLayer
                                  ? 'bg-blue-700 dark:bg-blue-600 text-white font-medium'
                                  : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                              }`}
                            >
                              <span className="flex items-center gap-2 min-w-0">
                                <span
                                  className="w-2.5 h-2.5 rounded-xs shrink-0 border border-black/10 dark:border-white/20"
                                  style={{ backgroundColor: layer.swatch }}
                                />
                                <span className="truncate">{layer.label}</span>
                              </span>
                              {isSelectedLayer && <Check className="w-3.5 h-3.5 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 16 Categorized Global Indices */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {GLOBAL_INDEX_CATEGORIES.map((category) => (
                        <div
                          key={category.id}
                          className="p-2.5 rounded-lg bg-slate-50/80 dark:bg-slate-950/50 border border-slate-200/80 dark:border-slate-800"
                        >
                          <div className={`text-[11px] font-semibold uppercase tracking-wide mb-2 ${category.accentTextClass}`}>
                            {category.label}
                          </div>
                          <div className="space-y-1">
                            {category.indices.map((idxKey) => {
                              const meta = GLOBAL_INDEX_META[idxKey];
                              const isSelectedIdx =
                                activeMetric === 'globalIndex' && activeGlobalIndex === idxKey;
                              const swatchColor = isDark
                                ? meta.colorRampDark[4]
                                : meta.colorRampLight[4];
                              return (
                                <button
                                  key={idxKey}
                                  type="button"
                                  role="menuitemradio"
                                  aria-checked={isSelectedIdx}
                                  onClick={() => {
                                    setActiveGlobalIndex(idxKey);
                                    onMetricChange('globalIndex');
                                    setShowMoreIndicesMenu(false);
                                  }}
                                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-left text-xs transition-colors cursor-pointer ${
                                    isSelectedIdx
                                      ? 'bg-blue-700 dark:bg-blue-600 text-white font-medium'
                                      : 'text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800'
                                  }`}
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <span
                                      className="w-2.5 h-2.5 rounded-xs shrink-0 border border-black/10 dark:border-white/20"
                                      style={{ backgroundColor: swatchColor }}
                                    />
                                    <span className="truncate">{meta.label}</span>
                                  </span>
                                  {isSelectedIdx && <Check className="w-3.5 h-3.5 shrink-0" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Compact Inline Nuclear Triad, Conflict Status & Security Watchlist Filter Controls */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              aria-pressed={highlightNuclearTriad}
              onClick={() => {
                setHighlightNuclearTriad((prev) => {
                  const next = !prev;
                  if (next) {
                    setIsAutoRotating(false);
                  }
                  return next;
                });
              }}
              title="Highlight confirmed Land · Air · Sea Nuclear Triad countries on the map"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                highlightNuclearTriad
                  ? 'bg-rose-600 dark:bg-rose-600 text-white border-rose-600 dark:border-rose-500 shadow-xs'
                  : 'bg-rose-50/80 dark:bg-rose-950/40 text-rose-800 dark:text-rose-200 border-rose-200 dark:border-rose-800 hover:border-rose-500'
              }`}
            >
              <Atom className="w-3.5 h-3.5 shrink-0" />
              <span>Nuclear Triad ({nuclearTriadNations.length})</span>
            </button>

            <select
              value={selectedConflict}
              onChange={(e) => onConflictChange(e.target.value as ConflictStatus | 'All')}
              aria-label="Filter map by conflict status"
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer ${
                selectedConflict !== 'All'
                  ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-300 dark:border-rose-700 text-rose-900 dark:text-rose-200'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <option value="All">Conflict: All ({countries.length})</option>
              {CONFLICT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status} ({conflictCounts[status]})
                </option>
              ))}
            </select>

            <select
              value={activeWatchlistFilter}
              onChange={(e) => {
                const next = e.target.value as WatchlistFilterKey | 'All';
                setActiveWatchlistFilter(next);
                if (next !== 'All') {
                  setActiveGlobalIndex('terrorismImpact');
                  onMetricChange('globalIndex');
                }
              }}
              aria-label="Filter map by international security watchlist"
              className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer ${
                activeWatchlistFilter !== 'All'
                  ? 'bg-amber-50 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200'
                  : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
            >
              <option value="All">Watchlist: All Nations</option>
              {WATCHLIST_QUICK_FILTERS.map((wf) => (
                <option key={wf.id} value={wf.id}>
                  {wf.label} ({watchlistCounts[wf.id]})
                </option>
              ))}
            </select>

            {(selectedConflict !== 'All' || activeWatchlistFilter !== 'All' || highlightNuclearTriad) && (
              <button
                type="button"
                onClick={() => {
                  onConflictChange('All');
                  setActiveWatchlistFilter('All');
                  setHighlightNuclearTriad(false);
                }}
                aria-label="Reset map highlight filters"
                className="inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer whitespace-nowrap shrink-0"
              >
                <X className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              aria-expanded={showQuickFilterPills}
              onClick={() => setShowQuickFilterPills((prev) => !prev)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showQuickFilterPills
                  ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
              }`}
            >
              <span>Filter Pills</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showQuickFilterPills ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Conflict Status & Security Watchlist Quick-Filter Pills + Active Highlight Chips */}
      {(showQuickFilterPills || hasActiveFilterChips) && (
        <div className="px-4 sm:px-5 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex flex-wrap items-center justify-between gap-2">
          {showQuickFilterPills && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mr-0.5">
                Conflict:
              </span>
              <button
                type="button"
                onClick={() => onConflictChange('All')}
                className={`px-2 py-0.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedConflict === 'All'
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                }`}
              >
                All ({countries.length})
              </button>
              {CONFLICT_STATUSES.map((status) => {
                const active = selectedConflict === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => onConflictChange(active ? 'All' : status)}
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? getConflictBadgeClasses(status)
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: CONFLICT_COLORS[status] }}
                    />
                    <span>{status}</span>
                    <span className="font-mono text-[10px] opacity-75">{conflictCounts[status]}</span>
                  </button>
                );
              })}

              <span
                aria-hidden="true"
                className="hidden sm:inline-block h-3.5 w-px bg-slate-200 dark:bg-slate-700 mx-1"
              />

              <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mr-0.5">
                Watchlist:
              </span>
              {WATCHLIST_QUICK_FILTERS.map((wf) => {
                const active = activeWatchlistFilter === wf.id;
                return (
                  <button
                    key={wf.id}
                    type="button"
                    onClick={() => {
                      if (active) {
                        setActiveWatchlistFilter('All');
                      } else {
                        setActiveWatchlistFilter(wf.id);
                        setActiveGlobalIndex('terrorismImpact');
                        onMetricChange('globalIndex');
                      }
                    }}
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? wf.activeBadgeClasses
                        : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: wf.dotColor }}
                    />
                    <span>{wf.label}</span>
                    <span className="font-mono text-[10px] opacity-75">{watchlistCounts[wf.id]}</span>
                  </button>
                );
              })}
            </div>
          )}

          {hasActiveFilterChips && (
            <div className="flex flex-wrap items-center gap-2">
              {activePresetDef && (
                <div
                  className={`inline-flex items-center gap-2 px-2.5 py-1 text-xs font-medium border rounded-md ${activePresetDef.badgeClasses}`}
                >
                  <span
                    className="w-2 h-2 rounded-xs shrink-0"
                    style={{ backgroundColor: activePresetDef.accentColor }}
                  />
                  <span>
                    Preset: <strong>{activePresetDef.label}</strong> ({presetMatches.length})
                  </span>
                  {onClearDiscoveryPreset && (
                    <button
                      type="button"
                      onClick={onClearDiscoveryPreset}
                      aria-label="Clear discovery preset highlight"
                      className="p-0.5 hover:bg-black/5 dark:hover:bg-white/10 rounded cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {highlightNuclearTriad && (
                <div className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-medium bg-rose-50 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 border border-rose-300 dark:border-rose-700 rounded-md">
                  <Atom className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>
                    <strong>Nuclear Triad</strong> ({nuclearTriadNations.length} Confirmed · Land · Air · Sea)
                  </span>
                  <button
                    type="button"
                    onClick={() => setHighlightNuclearTriad(false)}
                    aria-label="Clear Nuclear Triad map highlight"
                    className="p-0.5 hover:bg-rose-100 dark:hover:bg-rose-900 rounded cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {onlyCulturalHubs && (
                <div className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-medium bg-violet-50 dark:bg-violet-950/50 text-violet-900 dark:text-violet-200 border border-violet-200 dark:border-violet-800 rounded-md">
                  <Film className="w-3.5 h-3.5 text-violet-600 dark:text-violet-400 shrink-0" />
                  <span>
                    Cultural &amp; Cinema Hubs ({culturalHubs.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setOnlyCulturalHubs(false)}
                    aria-label="Clear Cultural & Cinema Hubs highlight"
                    className="p-0.5 hover:bg-violet-100 dark:hover:bg-violet-900 rounded cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {customBlocMemberSet && customBloc && (
                <div className="inline-flex items-center gap-2 px-2.5 py-1 text-xs font-medium bg-teal-50 dark:bg-teal-950/50 text-teal-900 dark:text-teal-200 border border-teal-200 dark:border-teal-800 rounded-md">
                  <span className="w-2 h-2 rounded-xs bg-teal-600 shrink-0" />
                  <span>
                    Custom Bloc: <strong>{customBloc.name}</strong> ({customBloc.members.length})
                  </span>
                  {onClearCustomBloc && (
                    <button
                      type="button"
                      onClick={onClearCustomBloc}
                      aria-label="Clear custom bloc map highlight"
                      className="p-0.5 hover:bg-teal-100 dark:hover:bg-teal-900 rounded cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Nuclear Triad Spotlight Bar (shown when Nuclear Triad highlight is ON or on Military metric) */}
      {(highlightNuclearTriad || activeMetric === 'militaryScore') && (
        <div className="px-4 sm:px-5 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-rose-50/45 dark:bg-rose-950/20 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={highlightNuclearTriad}
              onClick={() => {
                setHighlightNuclearTriad((prev) => {
                  const next = !prev;
                  if (next) setIsAutoRotating(false);
                  return next;
                });
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                highlightNuclearTriad
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-white dark:bg-slate-950 text-rose-900 dark:text-rose-200 border-rose-200 dark:border-rose-800 hover:border-rose-500'
              }`}
            >
              <Atom className="w-3.5 h-3.5 shrink-0" />
              <span>
                {highlightNuclearTriad ? 'Highlighting' : 'Highlight'} Nuclear Triad ({nuclearTriadNations.length})
              </span>
            </button>
            <span className="text-[11px] text-slate-600 dark:text-slate-400">
              Land ICBMs · Air Bombers · Sea SSBNs
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 dark:text-slate-400 mr-0.5">
              <span className="w-2 h-2 rounded-xs bg-rose-600 inline-block" />
              Confirmed:
            </span>
            {nuclearTriadNations.map((nation) => (
              <button
                key={nation.iso3}
                type="button"
                onClick={() => onSelectCountry(nation)}
                title={nation.militaryBreakdown.nuclearTriad.summary}
                className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-semibold bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-rose-200 dark:border-rose-800/80 rounded-md hover:border-rose-600 dark:hover:border-rose-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span aria-hidden="true">{iso2ToFlag(nation.iso2)}</span>
                <span>{nation.name}</span>
                <span className="font-mono tabular-nums text-rose-700 dark:text-rose-400">
                  ~{nation.militaryBreakdown.nuclearWarheads.toLocaleString('en-US')}
                </span>
              </button>
            ))}
            {assessedTriadNations.map((nation) => (
              <button
                key={nation.iso3}
                type="button"
                onClick={() => onSelectCountry(nation)}
                title={nation.militaryBreakdown.nuclearTriad.summary}
                className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium bg-amber-50/90 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800 rounded-md hover:border-amber-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block shrink-0" />
                <span aria-hidden="true">{iso2ToFlag(nation.iso2)}</span>
                <span>{nation.name}</span>
                <span className="text-[10px] opacity-85">(Assessed)</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Soft Power & Cultural Cinema Hubs Bar */}
      {activeMetric === 'softPowerScore' && (
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-violet-50/40 dark:bg-slate-900/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-pressed={onlyCulturalHubs}
              onClick={() => setOnlyCulturalHubs((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                onlyCulturalHubs
                  ? 'bg-violet-700 dark:bg-violet-600 text-white border-violet-700 dark:border-violet-600'
                  : 'bg-white dark:bg-slate-950 text-violet-900 dark:text-violet-200 border-violet-200 dark:border-violet-800 hover:border-violet-500'
              }`}
            >
              <Film className="w-3.5 h-3.5 shrink-0" />
              <span>
                {onlyCulturalHubs ? 'Showing' : 'Highlight'} Cultural &amp; Cinema Hubs ({culturalHubs.length})
              </span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-0.5">
              Top Hubs:
            </span>
            {culturalHubs.slice(0, 7).map((nation) => (
              <button
                key={nation.iso3}
                type="button"
                onClick={() => onSelectCountry(nation)}
                className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md hover:border-violet-600 dark:hover:border-violet-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span aria-hidden="true">{iso2ToFlag(nation.iso2)}</span>
                <span>{nation.name}</span>
                <span className="font-mono tabular-nums text-violet-700 dark:text-violet-400">
                  {nation.softPowerScore.toFixed(0)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Space & Tech Sub-Selector & Top 5 Leaders Bar */}
      {activeMetric === 'spaceTech' && (
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-indigo-50/40 dark:bg-slate-900/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 mr-1">
              <Rocket className="w-3.5 h-3.5 shrink-0" />
              Space &amp; Tech Layer:
            </span>
            {SPACE_TECH_KEYS.map((key) => {
              const active = activeSpaceTechMetric === key;
              const Icon =
                key === 'aiTechScore'
                  ? Cpu
                  : key === 'spaceStatus'
                    ? Rocket
                    : key === 'activeSatellites'
                      ? Satellite
                      : key === 'semiconductorHubs'
                        ? Cpu
                        : ShieldAlert;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveSpaceTechMetric(key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{SPACE_TECH_SUBMETRICS[key].shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-0.5">
              Top 5:
            </span>
            {topSpaceTechNations.map((nation, idx) => (
              <button
                key={nation.iso3}
                type="button"
                onClick={() => onSelectCountry(nation)}
                className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md hover:border-indigo-600 dark:hover:border-indigo-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="font-mono text-slate-400">#{idx + 1}</span>
                <span aria-hidden="true">{iso2ToFlag(nation.iso2)}</span>
                <span>{nation.name}</span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {formatSpaceTechValue(nation.spaceTech, activeSpaceTechMetric)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Demographics Sub-Selector & Top 5 Highlights Bar */}
      {activeMetric === 'demographics' && (
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-sky-50/40 dark:bg-slate-900/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-400 mr-1">
              <Users className="w-3.5 h-3.5 shrink-0" />
              Demographic Layer:
            </span>
            {DEMO_KEYS.map((key) => {
              const active = activeDemoMetric === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveDemoMetric(key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  {key === 'lgbtqEquality' && <Scale className="w-3.5 h-3.5 shrink-0" />}
                  <span>{DEMOGRAPHIC_SUBMETRICS[key].shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-0.5">
              Highest 5:
            </span>
            {topDemoNations.map((nation, idx) => (
              <button
                key={nation.iso3}
                type="button"
                onClick={() => onSelectCountry(nation)}
                className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md hover:border-blue-600 dark:hover:border-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="font-mono text-slate-400">#{idx + 1}</span>
                <span aria-hidden="true">{iso2ToFlag(nation.iso2)}</span>
                <span>{nation.name}</span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {formatDemographicValue(nation.demographics, activeDemoMetric)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Natural Resources Sub-Selector & Top 5 Producers Bar */}
      {activeMetric === 'resources' && (
        <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-amber-50/40 dark:bg-slate-900/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400 mr-1">
              Resource Reserves:
            </span>
            {RESOURCE_KEYS.map((key) => {
              const active = activeResource === key;
              const Icon =
                key === 'oil'
                  ? Droplet
                  : key === 'gas'
                    ? Flame
                    : key === 'gold'
                      ? Gem
                      : key === 'uranium'
                        ? Atom
                        : BatteryCharging;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveResource(key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : 'bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{RESOURCE_META[key].label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-0.5">
              Top 5:
            </span>
            {topResourceProducers.map((nation, idx) => (
              <button
                key={nation.iso3}
                type="button"
                onClick={() => onSelectCountry(nation)}
                className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md hover:border-blue-600 dark:hover:border-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="font-mono text-slate-400">#{idx + 1}</span>
                <span aria-hidden="true">{iso2ToFlag(nation.iso2)}</span>
                <span>{nation.name}</span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {formatResourceValue(nation.resources, activeResource)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Active Global Index Context & Top 5 Leaders Bar */}
      {activeMetric === 'globalIndex' && (() => {
        const meta = GLOBAL_INDEX_META[activeGlobalIndex];
        const categoryMeta = GLOBAL_INDEX_CATEGORIES.find((c) => c.id === meta.category);
        return (
          <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-blue-50/40 dark:bg-slate-900/80 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded border border-slate-200/80 dark:border-slate-700 ${
                  categoryMeta?.accentBgClass ?? ''
                } ${categoryMeta?.accentTextClass ?? ''}`}
              >
                {categoryMeta?.label}
              </span>
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {meta.label}
              </span>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                · {meta.source}
              </span>
              <button
                type="button"
                onClick={() => setShowMoreIndicesMenu(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:text-blue-400 bg-white dark:bg-slate-950 border border-blue-200 dark:border-blue-800 rounded hover:border-blue-500 cursor-pointer whitespace-nowrap"
              >
                <span>Switch Index</span>
                <ChevronDown className="w-3 h-3" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-0.5">
                Top 5:
              </span>
              {topGlobalIndexNations.map((nation, idx) => (
                <button
                  key={nation.iso3}
                  type="button"
                  onClick={() => onSelectCountry(nation)}
                  className="inline-flex items-center gap-1.5 px-2 py-1 text-[11px] font-medium bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-md hover:border-blue-600 dark:hover:border-blue-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span className="font-mono text-slate-400">#{idx + 1}</span>
                  <span aria-hidden="true">{iso2ToFlag(nation.iso2)}</span>
                  <span>{nation.name}</span>
                  <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400">
                    {nation.globalIndices[activeGlobalIndex].rawDisplay}
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Interactive SVG Canvas (3D Globe OR 2D Flat Map) */}
      <div
        className={`relative select-none overflow-hidden touch-none ${
          viewMode === 'globe'
            ? isDark
              ? 'bg-slate-950'
              : 'bg-gradient-to-b from-slate-100 via-sky-50/40 to-slate-100'
            : 'bg-slate-50 dark:bg-slate-950/70'
        } ${
          viewMode === 'globe' || zoom > 1
            ? isDragging
              ? 'cursor-grabbing'
              : 'cursor-grab'
            : 'cursor-default'
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          setIsDragging(false);
          setHoveredCountry(null);
        }}
      >
        <svg
          viewBox="0 0 960 488"
          className="w-full h-auto block min-h-[320px] sm:min-h-[400px] max-h-[540px]"
          role="img"
          aria-label={
            viewMode === 'globe'
              ? 'Interactive 3D rotatable globe of country power metrics'
              : 'Interactive 2D world map of country power metrics'
          }
        >
          <defs>
            {/* Atmospheric outer glow for 3D Globe */}
            <radialGradient id="globe-atmosphere" cx="50%" cy="50%" r="54%">
              <stop offset="76%" stopColor={isDark ? '#38BDF8' : '#2563EB'} stopOpacity={isDark ? '0.22' : '0.16'} />
              <stop offset="92%" stopColor={isDark ? '#0284C7' : '#3B82F6'} stopOpacity="0.06" />
              <stop offset="100%" stopColor={isDark ? '#0284C7' : '#3B82F6'} stopOpacity="0" />
            </radialGradient>

            {/* 3D Ocean sphere shading */}
            <radialGradient id="globe-ocean" cx="38%" cy="34%" r="68%">
              <stop offset="0%" stopColor={isDark ? '#172554' : '#DBEAFE'} />
              <stop offset="55%" stopColor={isDark ? '#0F172A' : '#BFDBFE'} />
              <stop offset="100%" stopColor={isDark ? '#020617' : '#93C5FD'} />
            </radialGradient>

            {/* Subtle luminous glow for active borders in 3D Globe */}
            <filter id="border-glow" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="1.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Prominent luminous glow ring for the visitor's home country outline */}
            <filter id="visitor-glow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            {/* Directional glow for Global Impact Footprint arcs */}
            <filter id="impact-glow" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="2.2" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <g
            transform={
              viewMode === 'flat'
                ? `translate(${480 + pan.x * zoom}, ${244 + pan.y * zoom}) scale(${zoom}) translate(-480, -244)`
                : undefined
            }
          >
            {/* 3D Globe Sphere, Atmospheric Halo & Graticule */}
            {viewMode === 'globe' && (
              <g>
                <circle
                  cx={480}
                  cy={244}
                  r={globeRadius * 1.15}
                  fill="url(#globe-atmosphere)"
                  pointerEvents="none"
                />
                <circle
                  cx={480}
                  cy={244}
                  r={globeRadius}
                  fill="url(#globe-ocean)"
                  stroke={isDark ? '#38BDF8' : '#3B82F6'}
                  strokeOpacity={isDark ? 0.55 : 0.45}
                  strokeWidth={1.6}
                />
                <path
                  d={globePathGenerator(graticuleGeo) || ''}
                  fill="none"
                  stroke={isDark ? '#38BDF8' : '#1E40AF'}
                  strokeOpacity={isDark ? 0.12 : 0.12}
                  strokeWidth={0.6}
                  pointerEvents="none"
                />
              </g>
            )}

            {/* Sovereign Nations Polygons */}
            {geoFeatures.map((geo, idx) => {
              const rawId = String(geo.id ?? '').padStart(3, '0');
              const country = countryByNumericId.get(rawId) ?? countryByNumericId.get(String(geo.id));
              const d = activePathGenerator(geo) || '';
              if (!d) return null;

              const matchesRegion =
                !country || selectedRegion === 'All' || country.region === selectedRegion;
              const matchesInfluence =
                !country || selectedInfluence === 'All' || country.influenceType === selectedInfluence;
              const matchesAlliance =
                !country || !allianceMemberSet || allianceMemberSet.has(country.iso3);
              const matchesCustomBloc =
                !country || !customBlocMemberSet || customBlocMemberSet.has(country.iso3);
              const matchesConflict =
                !country ||
                selectedConflict === 'All' ||
                country.leadership.conflictStatus === selectedConflict;
              const matchesCulturalHub =
                !country || !onlyCulturalHubs || country.softPowerBreakdown.isCulturalCinemaHub;
              const isConfirmedTriad = Boolean(
                country?.militaryBreakdown.nuclearTriad.isConfirmedTriad
              );
              const isAssessedTriad = Boolean(
                country?.militaryBreakdown.nuclearTriad.status === 'Assessed / Undeclared Triad'
              );
              const matchesNuclearTriad =
                !country || !highlightNuclearTriad || isConfirmedTriad || isAssessedTriad;
              const matchesDiscoveryPreset =
                !country || !presetMemberSet || presetMemberSet.has(country.iso3);
              const matchesWatchlist =
                !country || !watchlistMemberSet || watchlistMemberSet.has(country.iso3);
              const isHighlighted =
                matchesRegion &&
                matchesInfluence &&
                matchesAlliance &&
                matchesCustomBloc &&
                matchesConflict &&
                matchesCulturalHub &&
                matchesNuclearTriad &&
                matchesDiscoveryPreset &&
                matchesWatchlist;
              const isSelected = Boolean(
                country && (selectedIso3 === country.iso3 || focusedSearchIso3 === country.iso3)
              );
              const isVisitorHighlighted = Boolean(
                showHomeHighlight && country && country.iso3 === visitorIso3
              );
              const isHovered = Boolean(country && hoveredCountry?.iso3 === country.iso3);
              const isAllianceMember = Boolean(country && allianceMemberSet?.has(country.iso3));
              const isCustomBlocMember = Boolean(
                country && customBlocMemberSet?.has(country.iso3)
              );
              const isPresetMember = Boolean(country && presetMemberSet?.has(country.iso3));
              const isHighlightedCulturalHub = Boolean(
                onlyCulturalHubs && country?.softPowerBreakdown.isCulturalCinemaHub
              );
              const isHighlightedTriad = Boolean(highlightNuclearTriad && isConfirmedTriad);
              const isHighlightedAssessedTriad = Boolean(highlightNuclearTriad && isAssessedTriad);

              let fill = isDark ? '#1E293B' : '#E2E8F0';
              if (country) {
                if (isHighlightedTriad) {
                  fill = isDark ? '#F43F5E' : '#E11D48';
                } else if (isHighlightedAssessedTriad) {
                  fill = isDark ? '#F59E0B' : '#D97706';
                } else if (activeMetric === 'influenceType') {
                  fill = INFLUENCE_COLORS[country.influenceType];
                } else if (activeMetric === 'conflictStatus') {
                  fill = CONFLICT_COLORS[country.leadership.conflictStatus];
                } else if (activeMetric === 'resources') {
                  fill = getResourceColor(
                    getResourceNumericValue(country.resources, activeResource),
                    activeResource,
                    isDark
                  );
                } else if (activeMetric === 'demographics') {
                  fill = getDemographicColor(country, activeDemoMetric, isDark);
                } else if (activeMetric === 'spaceTech') {
                  fill = getSpaceTechColor(country, activeSpaceTechMetric, isDark);
                } else if (activeMetric === 'globalIndex') {
                  fill = getGlobalIndexColor(
                    country.globalIndices[activeGlobalIndex].score,
                    activeGlobalIndex,
                    isDark
                  );
                } else {
                  fill = getSequentialColor(country[activeMetric], activeMetric, isDark);
                }
              }

              const strokeColor = isVisitorHighlighted
                ? isDark
                  ? '#FBBF24'
                  : '#D97706'
                : isHighlightedTriad
                  ? isDark
                    ? '#FDE047'
                    : '#9F1239'
                  : isHighlightedAssessedTriad
                    ? isDark
                      ? '#FEF08A'
                      : '#92400E'
                    : isSelected
                      ? isDark
                        ? '#F8FAFC'
                        : '#0F172A'
                      : isPresetMember && activePresetDef
                        ? activePresetDef.accentColor
                        : isHovered
                          ? viewMode === 'globe'
                            ? '#38BDF8'
                            : isDark
                              ? '#E2E8F0'
                              : '#1E293B'
                          : isHighlightedCulturalHub
                            ? isDark
                              ? '#A78BFA'
                              : '#7C3AED'
                            : isAllianceMember && activeAllianceDef
                              ? activeAllianceDef.color
                              : isCustomBlocMember
                                ? '#14B8A6'
                                : viewMode === 'globe'
                                  ? isDark
                                    ? '#38BDF8'
                                    : '#FFFFFF'
                                  : isDark
                                    ? '#0F172A'
                                    : '#FFFFFF';

              const strokeOpacity =
                isVisitorHighlighted ||
                isHighlightedTriad ||
                isHighlightedAssessedTriad ||
                isSelected ||
                isPresetMember ||
                isHovered ||
                isAllianceMember ||
                isCustomBlocMember ||
                isHighlightedCulturalHub
                  ? 1
                  : viewMode === 'globe'
                    ? isDark
                      ? 0.42
                      : 0.85
                    : 1;

              const baseStrokeWidth = isVisitorHighlighted
                ? 2.2
                : isHighlightedTriad
                  ? 2.0
                  : isHighlightedAssessedTriad
                    ? 1.7
                    : isSelected
                      ? 1.9
                      : isPresetMember
                        ? 1.45
                        : isHovered
                          ? 1.35
                          : isAllianceMember || isCustomBlocMember || isHighlightedCulturalHub
                            ? 1.1
                            : viewMode === 'globe'
                              ? 0.65
                              : 0.55;

              const scaledStrokeWidth =
                viewMode === 'flat' ? baseStrokeWidth / Math.sqrt(zoom) : baseStrokeWidth;

              return (
                <path
                  key={`${rawId}-${idx}`}
                  d={d}
                  fill={fill}
                  fillOpacity={country ? (isHighlighted || isVisitorHighlighted ? 0.96 : 0.14) : 0.25}
                  stroke={strokeColor}
                  strokeOpacity={strokeOpacity}
                  strokeWidth={scaledStrokeWidth}
                  filter={
                    viewMode === 'globe' &&
                    (isHovered ||
                      isSelected ||
                      isPresetMember ||
                      isHighlightedCulturalHub ||
                      isHighlightedTriad ||
                      isHighlightedAssessedTriad)
                      ? 'url(#border-glow)'
                      : undefined
                  }
                  className={country ? 'transition-opacity duration-150 cursor-pointer' : ''}
                  onMouseEnter={() => {
                    if (country) setHoveredCountry(country);
                  }}
                  onMouseLeave={() => {
                    if (country) setHoveredCountry(null);
                  }}
                  onClick={() => {
                    if (country && dragMovedRef.current < 6) {
                      setFocusedSearchIso3(null);
                      if (country.iso3 !== visitorIso3) {
                        setVisitorCardMode('hidden');
                        if (!pinHomeHighlight) {
                          setShowHomeHighlight(false);
                          userDismissedHighlightRef.current = true;
                        }
                      }
                      onSelectCountry(country);
                    }
                  }}
                />
              );
            })}

            {/* Optional Glowing Highlight Ring / Outline for Visitor's Home Country */}
            {showHomeHighlight && visitorGeoFeature && (() => {
              const visitorPath = activePathGenerator(visitorGeoFeature) || '';
              if (!visitorPath) return null;
              const factor = viewMode === 'flat' ? Math.sqrt(zoom) : 1;
              return (
                <g pointerEvents="none">
                  <path
                    d={visitorPath}
                    fill="none"
                    stroke={isDark ? '#FBBF24' : '#F59E0B'}
                    strokeOpacity={isDark ? 0.85 : 0.72}
                    strokeWidth={4.2 / factor}
                    strokeLinejoin="round"
                    filter="url(#visitor-glow)"
                  />
                  <path
                    d={visitorPath}
                    fill="none"
                    stroke={isDark ? '#FEF3C7' : '#B45309'}
                    strokeOpacity={0.98}
                    strokeWidth={1.65 / factor}
                    strokeLinejoin="round"
                  />
                </g>
              );
            })()}

            {/* Animated Maritime Shipping Lanes & Chokepoints Overlay */}
            {showTradeRoutes && (
              <g>
                {projectedRoutes.map(({ route, d }) => (
                  <g key={route.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke={isDark ? '#0D9488' : '#0F766E'}
                      strokeOpacity={0.32}
                      strokeWidth={viewMode === 'flat' ? 2.6 / Math.sqrt(zoom) : 2.6}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      pointerEvents="none"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={isDark ? '#2DD4BF' : '#0D9488'}
                      strokeWidth={viewMode === 'flat' ? 1.5 / Math.sqrt(zoom) : 1.7}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="trade-route-flow"
                      pointerEvents="none"
                    />
                  </g>
                ))}

                {projectedChokepoints.map(({ cp, x, y }) => {
                  const isActive = selectedChokepoint?.id === cp.id;
                  const pinColor =
                    cp.riskLevel === 'High'
                      ? '#BE123C'
                      : cp.riskLevel === 'Elevated'
                        ? '#D97706'
                        : '#0F766E';
                  const factor = viewMode === 'flat' ? Math.sqrt(zoom) : 1;
                  return (
                    <g
                      key={cp.id}
                      transform={`translate(${x}, ${y})`}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (dragMovedRef.current >= 6) return;
                        setSelectedAirHub(null);
                        setSelectedLandCorridor(null);
                        setSelectedImpactLink(null);
                        setSelectedChokepoint(isActive ? null : cp);
                      }}
                    >
                      <circle
                        r={(isActive ? 10 : 7.5) / factor}
                        fill={pinColor}
                        fillOpacity={isActive ? 0.34 : 0.22}
                      />
                      <circle
                        r={(isActive ? 5.2 : 4) / factor}
                        fill={pinColor}
                        stroke={isDark ? '#0F172A' : '#FFFFFF'}
                        strokeWidth={1.4 / factor}
                      />
                      <text
                        y={-9 / factor}
                        textAnchor="middle"
                        style={{ fontSize: `${9.5 / factor}px` }}
                        className="fill-slate-900 dark:fill-slate-100 font-semibold pointer-events-none select-none"
                      >
                        {cp.name.replace(' (Dover Strait)', '').replace(' (Bosporus)', '')}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Global Air Travel Corridors & Top 25 Aviation Mega-Hubs Overlay */}
            {showAirRoutes && (
              <g>
                {projectedFlightCorridors.map(({ corridor, d }) => {
                  const touchesSelected =
                    selectedAirHub &&
                    (corridor.fromIata === selectedAirHub.iata ||
                      corridor.toIata === selectedAirHub.iata);
                  return (
                    <g key={corridor.id}>
                      <path
                        d={d}
                        fill="none"
                        stroke={touchesSelected ? '#F59E0B' : isDark ? '#38BDF8' : '#0284C7'}
                        strokeOpacity={touchesSelected ? 0.55 : isDark ? 0.28 : 0.24}
                        strokeWidth={
                          (touchesSelected ? 3.2 : 2.1) / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)
                        }
                        strokeLinecap="round"
                        pointerEvents="none"
                      />
                      <path
                        d={d}
                        fill="none"
                        stroke={touchesSelected ? '#FBBF24' : isDark ? '#7DD3FC' : '#0369A1'}
                        strokeOpacity={touchesSelected ? 0.98 : 0.78}
                        strokeWidth={
                          (touchesSelected ? 1.8 : 1.25) /
                          (viewMode === 'flat' ? Math.sqrt(zoom) : 1)
                        }
                        strokeLinecap="round"
                        className="air-route-flow"
                        pointerEvents="none"
                      />
                    </g>
                  );
                })}

                {projectedAirHubs.map(({ hub, x, y }) => {
                  const isActive = selectedAirHub?.iata === hub.iata;
                  const factor = viewMode === 'flat' ? Math.sqrt(zoom) : 1;
                  const pinFill = isActive
                    ? '#F59E0B'
                    : isDark
                      ? '#38BDF8'
                      : '#0284C7';
                  return (
                    <g
                      key={hub.iata}
                      transform={`translate(${x}, ${y})`}
                      className="cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (dragMovedRef.current >= 6) return;
                        setSelectedChokepoint(null);
                        setSelectedLandCorridor(null);
                        setSelectedImpactLink(null);
                        setSelectedAirHub(isActive ? null : hub);
                      }}
                    >
                      <circle
                        r={(isActive ? 11.5 : 8.5) / factor}
                        fill={pinFill}
                        fillOpacity={isActive ? 0.36 : 0.24}
                        filter="url(#border-glow)"
                      />
                      <circle
                        r={(isActive ? 5.2 : 3.8) / factor}
                        fill={pinFill}
                        stroke={isDark ? '#0F172A' : '#FFFFFF'}
                        strokeWidth={1.3 / factor}
                      />
                      <text
                        y={-7.5 / factor}
                        textAnchor="middle"
                        style={{ fontSize: `${8.8 / factor}px` }}
                        className={`font-mono font-bold pointer-events-none select-none ${
                          isActive
                            ? 'fill-amber-600 dark:fill-amber-300'
                            : 'fill-sky-950 dark:fill-sky-100'
                        }`}
                      >
                        {hub.iata}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* Transcontinental Rail & Highway Corridors Overlay */}
            {showLandRoutes && (
              <g>
                {projectedLandCorridors.map(({ corridor, d, marker }) => {
                  const isActive = selectedLandCorridor?.id === corridor.id;
                  const factor = viewMode === 'flat' ? Math.sqrt(zoom) : 1;
                  const palette = LAND_CORRIDOR_MODE_COLORS[corridor.mode];
                  const baseColor = isDark ? palette.dark : palette.light;
                  return (
                    <g key={corridor.id}>
                      {/* Wide invisible click hit target */}
                      <path
                        d={d}
                        fill="none"
                        stroke="transparent"
                        strokeWidth={10 / factor}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="cursor-pointer"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (dragMovedRef.current >= 6) return;
                          setSelectedChokepoint(null);
                          setSelectedAirHub(null);
                          setSelectedImpactLink(null);
                          setSelectedLandCorridor(isActive ? null : corridor);
                        }}
                      />
                      {/* Glowing overland corridor halo */}
                      <path
                        d={d}
                        fill="none"
                        stroke={baseColor}
                        strokeOpacity={isActive ? 0.62 : isDark ? 0.34 : 0.3}
                        strokeWidth={(isActive ? 5.2 : 3.4) / factor}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        filter="url(#border-glow)"
                        pointerEvents="none"
                      />
                      {/* Animated directional overland rail/highway line */}
                      <path
                        d={d}
                        fill="none"
                        stroke={isActive ? (isDark ? '#FEF08A' : '#9A3412') : baseColor}
                        strokeOpacity={isActive ? 1 : 0.9}
                        strokeWidth={(isActive ? 2.4 : 1.75) / factor}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="land-route-flow"
                        pointerEvents="none"
                      />
                      {marker && (
                        <g
                          transform={`translate(${marker.x}, ${marker.y})`}
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (dragMovedRef.current >= 6) return;
                            setSelectedChokepoint(null);
                            setSelectedAirHub(null);
                            setSelectedImpactLink(null);
                            setSelectedLandCorridor(isActive ? null : corridor);
                          }}
                        >
                          <circle
                            r={(isActive ? 8.5 : 6) / factor}
                            fill={baseColor}
                            fillOpacity={isActive ? 0.36 : 0.22}
                          />
                          <circle
                            r={(isActive ? 4.4 : 3.2) / factor}
                            fill={baseColor}
                            stroke={isDark ? '#0F172A' : '#FFFFFF'}
                            strokeWidth={1.2 / factor}
                          />
                          <text
                            y={-7.5 / factor}
                            textAnchor="middle"
                            style={{ fontSize: `${8.6 / factor}px` }}
                            className={`font-semibold pointer-events-none select-none ${
                              isActive
                                ? 'fill-amber-900 dark:fill-amber-200'
                                : 'fill-slate-900 dark:fill-amber-100'
                            }`}
                          >
                            {corridor.shortName}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </g>
            )}

            {/* Global Impact & Influence Footprint Directional Arcs Overlay */}
            {showImpactArcs && impactOriginCountry && (
              <g>
                {projectedImpactData.arcs.map(({ link, partner, d, targetPoint }) => {
                  const pillarMeta = IMPACT_PILLAR_MAP[link.pillar];
                  const isActive =
                    selectedImpactLink?.partnerIso3 === link.partnerIso3 &&
                    selectedImpactLink?.pillar === link.pillar;
                  const factor = viewMode === 'flat' ? Math.sqrt(zoom) : 1;
                  const strokeColor = isDark ? pillarMeta.strokeDark : pillarMeta.strokeLight;
                  const glowColor = isDark ? pillarMeta.glowDark : pillarMeta.glowLight;
                  const strokeWidthBase =
                    (1.45 + (link.intensity / 100) * 1.15) * (isActive ? 1.45 : 1);

                  return (
                    <g key={`${link.pillar}-${link.partnerIso3}`}>
                      {d && (
                        <>
                          {/* Wide invisible click target along arc */}
                          <path
                            d={d}
                            fill="none"
                            stroke="transparent"
                            strokeWidth={10 / factor}
                            strokeLinecap="round"
                            className="cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              if (dragMovedRef.current >= 6) return;
                              setSelectedChokepoint(null);
                              setSelectedAirHub(null);
                              setSelectedLandCorridor(null);
                              setSelectedImpactLink(isActive ? null : link);
                            }}
                          />
                          {/* Soft luminous arc halo */}
                          <path
                            d={d}
                            fill="none"
                            stroke={glowColor}
                            strokeOpacity={isActive ? 0.72 : isDark ? 0.36 : 0.28}
                            strokeWidth={(strokeWidthBase * 2.15) / factor}
                            strokeLinecap="round"
                            filter="url(#impact-glow)"
                            pointerEvents="none"
                          />
                          {/* Directional core arc */}
                          <path
                            d={d}
                            fill="none"
                            stroke={strokeColor}
                            strokeOpacity={isActive ? 1 : 0.92}
                            strokeWidth={strokeWidthBase / factor}
                            strokeLinecap="round"
                            className="air-route-flow"
                            pointerEvents="none"
                          />
                        </>
                      )}

                      {targetPoint && (
                        <g
                          transform={`translate(${targetPoint.x}, ${targetPoint.y})`}
                          className="cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (dragMovedRef.current >= 6) return;
                            setSelectedChokepoint(null);
                            setSelectedAirHub(null);
                            setSelectedLandCorridor(null);
                            setSelectedImpactLink(isActive ? null : link);
                          }}
                        >
                          {/* Directional arrowhead oriented along arc arrival tangent */}
                          <polygon
                            points={`${-8.5 / factor},${-3.8 / factor} ${-1.5 / factor},0 ${-8.5 / factor},${3.8 / factor}`}
                            transform={`rotate(${targetPoint.angleDeg})`}
                            fill={strokeColor}
                            stroke={isDark ? '#0F172A' : '#FFFFFF'}
                            strokeWidth={0.75 / factor}
                          />
                          <circle
                            r={(isActive ? 9.5 : 6.8) / factor}
                            fill={glowColor}
                            fillOpacity={isActive ? 0.38 : 0.22}
                          />
                          <circle
                            r={(isActive ? 4.8 : 3.6) / factor}
                            fill={strokeColor}
                            stroke={isDark ? '#0F172A' : '#FFFFFF'}
                            strokeWidth={1.3 / factor}
                          />
                          <text
                            y={-8.5 / factor}
                            textAnchor="middle"
                            style={{ fontSize: `${8.6 / factor}px` }}
                            className="fill-slate-900 dark:fill-slate-100 font-semibold pointer-events-none select-none"
                          >
                            {partner.name}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}

                {/* Prominent Origin Pulse Beacon */}
                {projectedImpactData.originPoint && (
                  <g
                    transform={`translate(${projectedImpactData.originPoint.x}, ${projectedImpactData.originPoint.y})`}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (dragMovedRef.current >= 6) return;
                      onSelectCountry(impactOriginCountry);
                    }}
                  >
                    <circle
                      r={14 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                      fill={isDark ? '#818CF8' : '#4338CA'}
                      fillOpacity={0.28}
                      filter="url(#impact-glow)"
                    />
                    <circle
                      r={8 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                      fill="none"
                      stroke={isDark ? '#C7D2FE' : '#4338CA'}
                      strokeWidth={1.8 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                    />
                    <circle
                      r={4.4 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                      fill={isDark ? '#6366F1' : '#3730A3'}
                      stroke={isDark ? '#0F172A' : '#FFFFFF'}
                      strokeWidth={1.5 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                    />
                  </g>
                )}
              </g>
            )}

            {/* Optional Visitor "Your Country" Beacon Marker (initial load or when Highlight My Country is Yes) */}
            {showHomeHighlight && visitorCountry && projectedVisitorPin && (
              <g
                transform={`translate(${projectedVisitorPin.x}, ${projectedVisitorPin.y})`}
                className="cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragMovedRef.current >= 6) return;
                  onSelectCountry(visitorCountry);
                }}
              >
                <circle
                  r={13 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                  fill={isDark ? '#FBBF24' : '#F59E0B'}
                  fillOpacity={0.24}
                  filter="url(#visitor-glow)"
                />
                <circle
                  r={7.5 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                  fill="none"
                  stroke={isDark ? '#FDE68A' : '#D97706'}
                  strokeWidth={1.6 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                />
                <circle
                  r={3.8 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                  fill={isDark ? '#FBBF24' : '#D97706'}
                  stroke={isDark ? '#0F172A' : '#FFFFFF'}
                  strokeWidth={1.4 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                />
                <text
                  y={-11 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}
                  textAnchor="middle"
                  style={{ fontSize: `${9.2 / (viewMode === 'flat' ? Math.sqrt(zoom) : 1)}px` }}
                  className="fill-amber-950 dark:fill-amber-200 font-bold pointer-events-none select-none"
                >
                  {visitorCountry.name}
                </text>
              </g>
            )}
          </g>
        </svg>

        {/* Click-Triggered "Your Country" Spotlight Card (opens only when user clicks Focus My Country) */}
        {visitorCardMode === 'expanded' && visitorCountry && (
          <div
            data-map-overlay="true"
            className="absolute top-4 left-4 z-20 w-[335px] max-w-[calc(100%-2rem)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-amber-300 dark:border-amber-600/60 rounded-xl p-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold rounded border bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/60 dark:text-amber-200 dark:border-amber-800">
                  <MapPin className="w-3 h-3 shrink-0" />
                  <span>Your Country</span>
                </div>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-lg leading-none" aria-hidden="true">
                    {iso2ToFlag(visitorCountry.iso2)}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                    {visitorCountry.name}
                  </h3>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {visitorCountry.region} · #{visitorCountry.ranks.overall} Overall Global Power
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVisitorCardMode('hidden')}
                aria-label="Close Your Country spotlight"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer shrink-0"
              >
                <span>Close</span>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Nominal GDP</div>
                <div className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatGdp(visitorCountry.gdpBillions)}
                  <span className="text-[10px] text-slate-400 ml-1">#{visitorCountry.ranks.gdp}</span>
                </div>
              </div>
              <div className="py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Per Capita Income</div>
                <div className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatPerCapita(visitorCountry.perCapitaUsd)}
                </div>
              </div>
              <div className="py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Military Power</div>
                <div className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {visitorCountry.militaryScore.toFixed(1)} / 100
                  <span className="text-[10px] text-slate-400 ml-1">
                    #{visitorCountry.ranks.military}
                  </span>
                </div>
              </div>
              <div className="py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Soft Power</div>
                <div className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {visitorCountry.softPowerScore.toFixed(1)} / 100
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectCountry(visitorCountry)}
                  className="flex-1 px-3 py-1.5 text-xs font-medium text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Open Full Dossier
                </button>
                <button
                  type="button"
                  onClick={onCompareMyCountry}
                  className="flex-1 px-3 py-1.5 text-xs font-medium text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 hover:border-blue-500 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Compare vs. Top 2
                </button>
              </div>
              <button
                type="button"
                onClick={() => activateImpactArcsForCountry(visitorCountry.iso3, 'all')}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-indigo-800 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
              >
                <Orbit className="w-3.5 h-3.5 shrink-0" />
                <span>Inspect Global Impact Footprint</span>
              </button>
            </div>
          </div>
        )}

        {/* Click-Only Global Impact Partner Link Detail Card */}
        {showImpactArcs && selectedImpactLink && impactOriginCountry && (() => {
          const partner = countryByIso3.get(selectedImpactLink.partnerIso3);
          if (!partner) return null;
          const pillarMeta = IMPACT_PILLAR_MAP[selectedImpactLink.pillar];
          return (
            <div
              data-map-overlay="true"
              className="absolute top-4 left-4 z-20 w-[345px] max-w-[calc(100%-2rem)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-indigo-200 dark:border-indigo-800 rounded-xl p-4 shadow-xl"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className={`inline-block px-2 py-0.5 text-[10px] font-semibold rounded border ${pillarMeta.badgeClasses}`}
                  >
                    {pillarMeta.label}
                  </span>
                  <div className="mt-1.5 flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                    <span aria-hidden="true">{iso2ToFlag(impactOriginCountry.iso2)}</span>
                    <span className="truncate">{impactOriginCountry.name}</span>
                    <span className="text-slate-400" aria-hidden="true">→</span>
                    <span aria-hidden="true">{iso2ToFlag(partner.iso2)}</span>
                    <span className="truncate">{partner.name}</span>
                  </div>
                  <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mt-0.5">
                    {selectedImpactLink.relationshipLabel}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedImpactLink(null)}
                  aria-label="Close impact link detail"
                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer shrink-0"
                >
                  <span>Close</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mt-3 py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg flex items-center justify-between gap-3">
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Influence Intensity
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${pillarMeta.barClasses}`}
                      style={{ width: `${selectedImpactLink.intensity}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {selectedImpactLink.intensity}/100
                  </span>
                </div>
              </div>

              <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedImpactLink.channelSummary}
              </p>

              <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectCountry(partner)}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white dark:text-slate-900 bg-slate-900 dark:bg-slate-100 hover:bg-slate-800 dark:hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>Open Dossier</span>
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => activateImpactArcsForCountry(partner.iso3, activeImpactPillar)}
                  className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 text-xs font-medium text-indigo-800 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 hover:border-indigo-500 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Orbit className="w-3.5 h-3.5 shrink-0" />
                  <span>Inspect From Here</span>
                </button>
              </div>
            </div>
          );
        })()}

        {/* Clickable Rail & Highway Corridor Info Card Overlay */}
        {showLandRoutes && selectedLandCorridor && (
          <div
            data-map-overlay="true"
            className="absolute top-4 left-4 z-20 w-[345px] max-w-[calc(100%-2rem)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span
                  className={`inline-block px-2 py-0.5 text-[10px] font-semibold rounded border ${getLandCorridorBadgeClasses(
                    selectedLandCorridor.mode
                  )}`}
                >
                  {selectedLandCorridor.mode}
                </span>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1.5 leading-snug">
                  {selectedLandCorridor.name}
                </h3>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedLandCorridor.endpoints}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLandCorridor(null)}
                aria-label="Close rail and highway corridor card"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer shrink-0"
              >
                <span>Close</span>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Corridor Length</div>
                <div className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatDistanceKm(selectedLandCorridor.lengthKm)}
                </div>
              </div>
              <div className="py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {selectedLandCorridor.maxSpeedKmh ? 'Top Operating Speed' : 'Region'}
                </div>
                <div className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedLandCorridor.maxSpeedKmh
                    ? `${selectedLandCorridor.maxSpeedKmh} km/h`
                    : selectedLandCorridor.region}
                </div>
              </div>
            </div>

            <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedLandCorridor.strategicImportance}
            </p>

            <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-0.5">
                  Connected Nations:
                </span>
                {selectedLandCorridor.connectedIsos.slice(0, 6).map((iso) => {
                  const nation = countryByIso3.get(iso);
                  if (!nation) return null;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => onSelectCountry(nation)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded cursor-pointer"
                    >
                      <span aria-hidden="true">{iso2ToFlag(nation.iso2)}</span>
                      <span>{nation.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Clickable Aviation Mega-Hub Info Card Overlay */}
        {showAirRoutes && selectedAirHub && (
          <div
            data-map-overlay="true"
            className="absolute top-4 left-4 z-20 w-[335px] max-w-[calc(100%-2rem)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 text-[11px] font-mono font-bold rounded bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-300 border border-sky-200 dark:border-sky-800 shrink-0">
                    {selectedAirHub.iata}
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {selectedAirHub.city} Hub
                  </h3>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 shrink-0">
                    #{selectedAirHub.globalRank} Global
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {selectedAirHub.name}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAirHub(null)}
                aria-label="Close aviation hub card"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer shrink-0"
              >
                <span>Close</span>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Annual Passengers</div>
                <div className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {formatAirPassengers(selectedAirHub.annualPassengersM)}
                </div>
              </div>
              <div className="py-2 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Direct Routes</div>
                <div className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                  {selectedAirHub.directDestinations}+ cities
                </div>
              </div>
            </div>

            <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedAirHub.strategicRole}
            </p>

            <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Carriers: {selectedAirHub.flagCarriers.join(' · ')}
              </div>
              {(() => {
                const hostNation = countryByIso3.get(selectedAirHub.iso3);
                if (!hostNation) return null;
                return (
                  <button
                    type="button"
                    onClick={() => onSelectCountry(hostNation)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium bg-sky-50 dark:bg-sky-950/60 text-sky-900 dark:text-sky-200 border border-sky-200 dark:border-sky-800 hover:border-sky-500 rounded cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span aria-hidden="true">{iso2ToFlag(hostNation.iso2)}</span>
                    <span>Open Dossier</span>
                  </button>
                );
              })()}
            </div>
          </div>
        )}

        {/* Clickable Chokepoint Info Card Overlay */}
        {showTradeRoutes && selectedChokepoint && (
          <div
            data-map-overlay="true"
            className="absolute top-4 left-4 z-20 w-[330px] max-w-[calc(100%-2rem)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-xl"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {selectedChokepoint.name}
                  </h3>
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-semibold rounded border ${
                      selectedChokepoint.riskLevel === 'High'
                        ? 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800'
                        : selectedChokepoint.riskLevel === 'Elevated'
                          ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800'
                          : 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800'
                    }`}
                  >
                    {selectedChokepoint.riskLevel} Risk
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {selectedChokepoint.region} · {selectedChokepoint.globalShare}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedChokepoint(null)}
                aria-label="Close chokepoint card"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md cursor-pointer shrink-0"
              >
                <span>Close</span>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3 py-2.5 px-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Daily Trade Volume</div>
              <div className="text-xs font-mono font-semibold tabular-nums text-slate-900 dark:text-slate-100 mt-0.5">
                {selectedChokepoint.dailyTradeVolume}
              </div>
            </div>

            <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {selectedChokepoint.strategicImportance}
            </p>

            <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Key Cargo: {selectedChokepoint.keyCommodities.join(' · ')}
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mr-0.5">
                  Key States:
                </span>
                {selectedChokepoint.adjacentIsos.map((iso) => {
                  const nation = countryByIso3.get(iso);
                  if (!nation) return null;
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => onSelectCountry(nation)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 rounded cursor-pointer"
                    >
                      <span aria-hidden="true">{iso2ToFlag(nation.iso2)}</span>
                      <span>{nation.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Map / Globe Controls Dock */}
        <div
          data-map-overlay="true"
          className="absolute bottom-4 right-4 z-10 flex items-center gap-1 bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 rounded-lg p-1 shadow-xs"
        >
          {viewMode === 'globe' && (
            <button
              type="button"
              onClick={() => {
                setIsAutoRotating((prev) => {
                  const next = !prev;
                  if (next && !pinHomeHighlight) {
                    setShowHomeHighlight(false);
                    userDismissedHighlightRef.current = true;
                  }
                  return next;
                });
              }}
              aria-label={isAutoRotating ? 'Pause globe auto-rotation' : 'Start globe auto-rotation'}
              title={isAutoRotating ? 'Pause Spin' : 'Auto-Spin'}
              className={`inline-flex items-center gap-1 px-2 py-1.5 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                isAutoRotating
                  ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {isAutoRotating ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isAutoRotating ? 'Spinning' : 'Spin'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in"
            className="p-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out"
            className="p-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset map view"
            title="Reset View"
            className="p-1.5 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Interactive Global Impact & Influence Footprint Control Strip */}
      {showImpactArcs && impactFootprint && impactOriginCountry && (
        <div className="px-5 py-3.5 border-t border-indigo-200/80 dark:border-indigo-900/60 bg-indigo-50/45 dark:bg-indigo-950/25 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 min-w-0">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-900 dark:text-indigo-200">
                <Orbit className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>Global Impact Arcs:</span>
              </span>

              <select
                value={impactOriginCountry.iso3}
                onChange={(e) => activateImpactArcsForCountry(e.target.value, activeImpactPillar)}
                aria-label="Select country for Global Impact Arcs"
                className="px-2.5 py-1 text-xs font-semibold bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-800 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 cursor-pointer"
              >
                {[...countries]
                  .sort((a, b) => a.ranks.overall - b.ranks.overall)
                  .map((c) => (
                    <option key={c.iso3} value={c.iso3}>
                      {iso2ToFlag(c.iso2)} {c.name} (#{c.ranks.overall})
                    </option>
                  ))}
              </select>

              <span className="text-xs font-mono font-semibold tabular-nums text-indigo-800 dark:text-indigo-300">
                Impact Score {impactFootprint.globalImpactScore}/100
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                · {impactFootprint.primarySphere}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onSelectCountry(impactOriginCountry)}
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 rounded-md transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Open Dossier</span>
                <ArrowUpRight className="w-3 h-3 shrink-0" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowImpactArcs(false);
                  setSelectedImpactLink(null);
                }}
                aria-label="Turn off Global Impact Arcs"
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md cursor-pointer"
              >
                <span>Hide</span>
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* 4 Selectable Impact Pillars + All Pillars */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveImpactPillar('all');
                setSelectedImpactLink(null);
              }}
              className={`px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                activeImpactPillar === 'all'
                  ? 'bg-indigo-700 dark:bg-indigo-600 text-white border-indigo-700 dark:border-indigo-600'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
              }`}
            >
              All 4 Pillars ({visibleImpactLinks.length})
            </button>
            {IMPACT_PILLARS.map((pillar) => {
              const active = activeImpactPillar === pillar.id;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => {
                    setActiveImpactPillar(pillar.id);
                    setSelectedImpactLink(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? pillar.activeChipClasses
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-400'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: active
                        ? '#FFFFFF'
                        : isDark
                          ? pillar.strokeDark
                          : pillar.strokeLight,
                    }}
                  />
                  <span>{pillar.shortLabel}</span>
                  <span className="font-mono tabular-nums opacity-80">
                    {impactFootprint.pillarScores[pillar.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Clickable Partner Arc Chips */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mr-1">
              Click any partner arc or chip to inspect:
            </span>
            {visibleImpactLinks.map((link) => {
              const partner = countryByIso3.get(link.partnerIso3);
              if (!partner) return null;
              const isSelected =
                selectedImpactLink?.partnerIso3 === link.partnerIso3 &&
                selectedImpactLink?.pillar === link.pillar;
              const pMeta = IMPACT_PILLAR_MAP[link.pillar];
              return (
                <button
                  key={`${link.pillar}-${link.partnerIso3}`}
                  type="button"
                  onClick={() => {
                    setSelectedChokepoint(null);
                    setSelectedAirHub(null);
                    setSelectedLandCorridor(null);
                    setSelectedImpactLink(isSelected ? null : link);
                    setIsAutoRotating(false);
                    const targetCoords = coordsByIso3.get(partner.iso3);
                    if (targetCoords && viewMode === 'globe') {
                      animateGlobeToCoords(targetCoords, Math.max(zoom, 1.15));
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                    isSelected
                      ? pMeta.activeChipClasses
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  <span aria-hidden="true">{iso2ToFlag(partner.iso2)}</span>
                  <span>{partner.name}</span>
                  <span className="font-mono tabular-nums text-[10px] opacity-75">
                    {link.intensity}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Rail & Highway Corridors Selector Strip when Land Transport layer is active */}
      {showLandRoutes && (
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-amber-50/40 dark:bg-amber-950/20 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-900 dark:text-amber-300 mr-1">
            <TrainFront className="w-3.5 h-3.5 shrink-0" />
            Major Land Corridors:
          </span>
          {MAJOR_LAND_CORRIDORS.map((corridor) => {
            const active = selectedLandCorridor?.id === corridor.id;
            return (
              <button
                key={corridor.id}
                type="button"
                onClick={() => {
                  setSelectedChokepoint(null);
                  setSelectedAirHub(null);
                  setSelectedImpactLink(null);
                  setSelectedLandCorridor(active ? null : corridor);
                  if (!active && viewMode === 'globe') {
                    setIsAutoRotating(false);
                    animateGlobeToCoords(corridor.focusCoords, Math.max(zoom, 1.25));
                  }
                }}
                title={`${corridor.name} (${formatDistanceKm(corridor.lengthKm)})`}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-amber-700 dark:bg-amber-600 text-white border-amber-700 dark:border-amber-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-600'
                }`}
              >
                <span>{corridor.shortName}</span>
                <span className="font-mono tabular-nums opacity-75">
                  {formatDistanceKm(corridor.lengthKm)}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Quick Mega-Hub Selector Strip when Air Travel & Hubs layer is active */}
      {showAirRoutes && (
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-sky-50/40 dark:bg-sky-950/20 flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-900 dark:text-sky-300 mr-1">
            <Plane className="w-3.5 h-3.5 shrink-0" />
            Top 25 Mega-Hubs:
          </span>
          {TOP_AVIATION_HUBS.map((hub) => {
            const active = selectedAirHub?.iata === hub.iata;
            return (
              <button
                key={hub.iata}
                type="button"
                onClick={() => {
                  setSelectedChokepoint(null);
                  setSelectedLandCorridor(null);
                  setSelectedImpactLink(null);
                  setSelectedAirHub(active ? null : hub);
                  if (!active && viewMode === 'globe') {
                    setIsAutoRotating(false);
                    animateGlobeToCoords(hub.coordinates, Math.max(zoom, 1.3));
                  }
                }}
                title={`${hub.name} (${hub.annualPassengersM}M pax/yr)`}
                className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-sky-700 dark:bg-sky-600 text-white border-sky-700 dark:border-sky-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-sky-600'
                }`}
              >
                <span className="font-mono font-bold">{hub.iata}</span>
                <span className="hidden sm:inline opacity-80">{hub.city}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Quick Chokepoint Selector Strip when Trade Routes layer is active */}
      {showTradeRoutes && (
        <div className="px-5 py-3 border-t border-slate-200 dark:border-slate-800 bg-teal-50/40 dark:bg-teal-950/20 flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-teal-900 dark:text-teal-300 mr-1">
            Critical Chokepoints:
          </span>
          {TRADE_CHOKEPOINTS.map((cp) => {
            const active = selectedChokepoint?.id === cp.id;
            return (
              <button
                key={cp.id}
                type="button"
                onClick={() => {
                  setSelectedAirHub(null);
                  setSelectedLandCorridor(null);
                  setSelectedImpactLink(null);
                  setSelectedChokepoint(active ? null : cp);
                  if (!active && viewMode === 'globe') {
                    setIsAutoRotating(false);
                    animateGlobeToCoords(cp.coordinates, Math.max(zoom, 1.3));
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-teal-700 dark:bg-teal-600 text-white border-teal-700 dark:border-teal-600'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-teal-600'
                }`}
              >
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    backgroundColor: active
                      ? '#FFFFFF'
                      : cp.riskLevel === 'High'
                        ? '#BE123C'
                        : cp.riskLevel === 'Elevated'
                          ? '#D97706'
                          : '#0F766E',
                  }}
                />
                <span>{cp.name.replace(' (Dover Strait)', '').replace(' (Bosporus)', '')}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Beginner-Friendly Plain-English Legend Bar */}
      <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-b-xl space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="text-slate-700 dark:text-slate-300">
            <span className="font-semibold text-slate-900 dark:text-slate-100">How to read this map: </span>
            {activeMetric === 'resources'
              ? `Darker color = larger proven ${RESOURCE_META[activeResource].label.toLowerCase()} reserves (${RESOURCE_META[activeResource].unit}).`
              : activeMetric === 'demographics'
                ? DEMOGRAPHIC_SUBMETRICS[activeDemoMetric].guide
                : activeMetric === 'spaceTech'
                  ? SPACE_TECH_SUBMETRICS[activeSpaceTechMetric].guide
                  : activeMetric === 'globalIndex'
                    ? GLOBAL_INDEX_META[activeGlobalIndex].guide
                    : METRIC_GUIDES[activeMetric]}
          </p>
          <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums shrink-0">
            {countries.length} sovereign nations mapped
          </span>
        </div>

        {legendStops ? (
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-medium text-slate-800 dark:text-slate-200">Color Scale:</span>
            <div className="flex flex-wrap items-center gap-2.5">
              {legendStops.map((stop) => (
                <div key={stop.text} className="flex items-center gap-1.5">
                  <span
                    className="w-4 h-2.5 rounded-xs inline-block border border-black/10 dark:border-white/10"
                    style={{ backgroundColor: stop.color }}
                  />
                  <span className="font-mono tabular-nums text-[11px]">{stop.text}</span>
                </div>
              ))}
            </div>
          </div>
        ) : activeMetric === 'spaceTech' && activeSpaceTechMetric === 'spaceStatus' ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            {SPACE_TIERS.map((tier) => (
              <div key={tier} className="flex items-center gap-1.5 whitespace-nowrap">
                <span
                  className="w-2.5 h-2.5 rounded-xs inline-block shrink-0"
                  style={{ backgroundColor: SPACE_TIER_COLORS[tier] }}
                />
                <span className="text-slate-700 dark:text-slate-300">{tier}</span>
              </div>
            ))}
          </div>
        ) : activeMetric === 'demographics' && activeDemoMetric === 'lgbtqEquality' ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            {LGBTQ_STATUSES.map((status) => (
              <div key={status} className="flex items-center gap-1.5 whitespace-nowrap">
                <span
                  className="w-2.5 h-2.5 rounded-xs inline-block shrink-0"
                  style={{ backgroundColor: LGBTQ_STATUS_COLORS[status] }}
                />
                <span className="text-slate-700 dark:text-slate-300">{status}</span>
              </div>
            ))}
          </div>
        ) : activeMetric === 'conflictStatus' ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            {CONFLICT_STATUSES.map((status) => {
              const active = selectedConflict === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => onConflictChange(active ? 'All' : status)}
                  className={`flex items-center gap-1.5 transition-opacity cursor-pointer whitespace-nowrap ${
                    selectedConflict !== 'All' && !active ? 'opacity-40 hover:opacity-80' : 'opacity-100'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-xs inline-block shrink-0"
                    style={{ backgroundColor: CONFLICT_COLORS[status] }}
                  />
                  <span
                    className={
                      active
                        ? 'font-semibold text-slate-900 dark:text-slate-100 underline underline-offset-4'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                    }
                  >
                    {status}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
            {INFLUENCE_TYPES.map((type) => {
              const active = selectedInfluence === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => onInfluenceToggle(active ? 'All' : type)}
                  className={`flex items-center gap-1.5 transition-opacity cursor-pointer whitespace-nowrap ${
                    selectedInfluence !== 'All' && !active ? 'opacity-40 hover:opacity-80' : 'opacity-100'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-xs inline-block shrink-0"
                    style={{ backgroundColor: INFLUENCE_COLORS[type] }}
                  />
                  <span
                    className={
                      active
                        ? 'font-semibold text-slate-900 dark:text-slate-100 underline underline-offset-4'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                    }
                  >
                    {type}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
