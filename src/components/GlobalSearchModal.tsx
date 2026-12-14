import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Anchor,
  ArrowRight,
  Atom,
  Cpu,
  FileText,
  Globe,
  Globe2,
  MapPin,
  Plane,
  Search,
  Shield,
  ShieldAlert,
  TrendingUp,
  X,
} from 'lucide-react';
import { AllianceDefinition, AviationHub, ComputedCountry, TradeChokepoint } from '../types';
import { ALLIANCES } from '../data/alliances';
import { TRADE_CHOKEPOINTS } from '../data/tradeData';
import { TOP_AVIATION_HUBS } from '../data/aviationData';
import {
  DISCOVERY_PRESETS,
  DISCOVERY_PRESET_MAP,
  DiscoveryPresetId,
} from '../utils/discoveryPresets';
import { formatGdp, iso2ToFlag } from '../utils/metrics';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  countries: ComputedCountry[];
  activeDiscoveryPreset: DiscoveryPresetId | null;
  onFocusCountryOnGlobe: (country: ComputedCountry) => void;
  onOpenCountryDossier: (country: ComputedCountry) => void;
  onSelectAlliance: (alliance: AllianceDefinition) => void;
  onFocusChokepoint: (chokepoint: TradeChokepoint) => void;
  onFocusAirHub: (hub: AviationHub) => void;
  onApplyDiscoveryPreset: (presetId: DiscoveryPresetId) => void;
  onClearDiscoveryPreset: () => void;
}

const PRESET_ICONS: Record<DiscoveryPresetId, React.ComponentType<{ className?: string }>> = {
  nuclearTriad: Atom,
  nuclearPowers: Atom,
  fastestGrowing: TrendingUp,
  topInnovation: Cpu,
  strongestPassports: Globe2,
  highTerrorismRisk: ShieldAlert,
};

const QUICK_JUMP_ISOS = ['USA', 'CHN', 'IND', 'DEU', 'JPN', 'GBR', 'CHE', 'SGP'];

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  countries,
  activeDiscoveryPreset,
  onFocusCountryOnGlobe,
  onOpenCountryDossier,
  onSelectAlliance,
  onFocusChokepoint,
  onFocusAirHub,
  onApplyDiscoveryPreset,
  onClearDiscoveryPreset,
}) => {
  const [query, setQuery] = useState('');
  const [previewPresetId, setPreviewPresetId] = useState<DiscoveryPresetId | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setPreviewPresetId(activeDiscoveryPreset);
    const raf = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeDiscoveryPreset, onClose]);

  const trimmedQuery = query.trim().toLowerCase();

  const searchResults = useMemo(() => {
    if (!trimmedQuery) {
      return {
        countries: [] as ComputedCountry[],
        alliances: [] as AllianceDefinition[],
        chokepoints: [] as TradeChokepoint[],
        airHubs: [] as AviationHub[],
      };
    }

    const matchedCountries = countries
      .filter((c) => {
        const hay = `${c.name} ${c.iso3} ${c.iso2} ${c.capital} ${c.region} ${c.leadership.leaderName}`.toLowerCase();
        return hay.includes(trimmedQuery);
      })
      .sort((a, b) => {
        const aExact =
          a.name.toLowerCase().startsWith(trimmedQuery) ||
          a.iso3.toLowerCase() === trimmedQuery ||
          a.iso2.toLowerCase() === trimmedQuery;
        const bExact =
          b.name.toLowerCase().startsWith(trimmedQuery) ||
          b.iso3.toLowerCase() === trimmedQuery ||
          b.iso2.toLowerCase() === trimmedQuery;
        if (aExact !== bExact) return aExact ? -1 : 1;
        return a.ranks.overall - b.ranks.overall;
      })
      .slice(0, 8);

    const matchedAlliances = ALLIANCES.filter((a) => {
      const hay = `${a.id} ${a.name} ${a.shortName} ${a.category} ${a.headquarters} ${a.description}`.toLowerCase();
      return hay.includes(trimmedQuery);
    }).slice(0, 4);

    const matchedChokepoints = TRADE_CHOKEPOINTS.filter((cp) => {
      const hay = `${cp.name} ${cp.region} ${cp.keyCommodities.join(' ')} ${cp.strategicImportance}`.toLowerCase();
      return hay.includes(trimmedQuery);
    }).slice(0, 4);

    const matchedAirHubs = TOP_AVIATION_HUBS.filter((hub) => {
      const hay = `${hub.iata} ${hub.name} ${hub.city} ${hub.iso3} ${hub.flagCarriers.join(' ')}`.toLowerCase();
      return hay.includes(trimmedQuery);
    }).slice(0, 5);

    return {
      countries: matchedCountries,
      alliances: matchedAlliances,
      chokepoints: matchedChokepoints,
      airHubs: matchedAirHubs,
    };
  }, [trimmedQuery, countries]);

  const totalSearchHits =
    searchResults.countries.length +
    searchResults.alliances.length +
    searchResults.chokepoints.length +
    searchResults.airHubs.length;

  const activePresetDef = previewPresetId ? DISCOVERY_PRESET_MAP[previewPresetId] : null;
  const presetCountries = useMemo(() => {
    if (!activePresetDef) return [];
    return activePresetDef.getMatches(countries);
  }, [activePresetDef, countries]);

  const quickJumpCountries = useMemo(() => {
    const byIso = new Map(countries.map((c) => [c.iso3, c]));
    return QUICK_JUMP_ISOS.map((iso) => byIso.get(iso)).filter((c): c is ComputedCountry =>
      Boolean(c)
    );
  }, [countries]);

  const handleEnterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (trimmedQuery) {
      if (searchResults.countries[0]) {
        onFocusCountryOnGlobe(searchResults.countries[0]);
        onClose();
      } else if (searchResults.alliances[0]) {
        onSelectAlliance(searchResults.alliances[0]);
        onClose();
      } else if (searchResults.airHubs[0]) {
        onFocusAirHub(searchResults.airHubs[0]);
        onClose();
      } else if (searchResults.chokepoints[0]) {
        onFocusChokepoint(searchResults.chokepoints[0]);
        onClose();
      }
    } else if (activePresetDef) {
      onApplyDiscoveryPreset(activePresetDef.id);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/50 backdrop-blur-xs p-3 sm:p-6 pt-6 sm:pt-14"
      role="dialog"
      aria-modal="true"
      aria-label="Global Search and Discovery Presets"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Search Input Row */}
        <form
          onSubmit={handleEnterSubmit}
          className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3"
        >
          <Search className="w-4 h-4 text-blue-700 dark:text-blue-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (e.target.value.trim()) setPreviewPresetId(null);
            }}
            placeholder="Search 197 countries, capitals, alliances, Suez, DXB, LHR..."
            aria-label="Search countries, alliances, trade chokepoints, and aviation hubs"
            className="flex-1 min-w-0 bg-transparent text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close global search"
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close</span>
          </button>
        </form>

        {/* 4 Quick-Filter Discovery Preset Chips Directly Below Search Input */}
        <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Quick Discovery Presets
            </span>
            {activeDiscoveryPreset && (
              <button
                type="button"
                onClick={() => {
                  onClearDiscoveryPreset();
                  setPreviewPresetId(null);
                }}
                className="text-[11px] font-medium text-blue-700 dark:text-blue-400 hover:underline cursor-pointer"
              >
                Clear active globe filter
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {DISCOVERY_PRESETS.map((preset) => {
              const Icon = PRESET_ICONS[preset.id];
              const isSelected = previewPresetId === preset.id && !trimmedQuery;
              const isLiveOnMap = activeDiscoveryPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setPreviewPresetId((prev) => (prev === preset.id ? null : preset.id));
                  }}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 border-slate-900 dark:border-slate-100'
                      : isLiveOnMap
                        ? preset.badgeClasses
                        : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{preset.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Body: Search Results OR Preset Preview OR Quick Jumps */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {trimmedQuery ? (
            totalSearchHits === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  No matches found for “{query}”
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Try searching a country name, ISO code (IND, USA, JPN), alliance (NATO, BRICS+), chokepoint (Suez, Malacca), or airport code (DXB, LHR, DEL).
                </p>
              </div>
            ) : (
              <>
                {/* Countries */}
                {searchResults.countries.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Sovereign Nations ({searchResults.countries.length})
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                      {searchResults.countries.map((c) => (
                        <div
                          key={c.iso3}
                          className="flex items-center justify-between gap-3 px-3 py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              onFocusCountryOnGlobe(c);
                              onClose();
                            }}
                            className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                          >
                            <span className="text-lg leading-none shrink-0" aria-hidden="true">
                              {iso2ToFlag(c.iso2)}
                            </span>
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {c.name}{' '}
                                <span className="font-mono font-normal text-slate-400">
                                  {c.iso3}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {c.capital} · {c.region} · Rank #{c.ranks.overall} · GDP {formatGdp(c.gdpBillions)}
                              </div>
                            </div>
                          </button>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                onFocusCountryOnGlobe(c);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-md hover:bg-blue-100 dark:hover:bg-blue-950 cursor-pointer whitespace-nowrap"
                            >
                              <Globe className="w-3 h-3 shrink-0" />
                              <span>Globe</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onOpenCountryDossier(c);
                                onClose();
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:border-slate-400 cursor-pointer whitespace-nowrap"
                            >
                              <FileText className="w-3 h-3 shrink-0" />
                              <span>Dossier</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Global Alliances */}
                {searchResults.alliances.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Global Alliances ({searchResults.alliances.length})
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {searchResults.alliances.map((alliance) => (
                        <button
                          key={alliance.id}
                          type="button"
                          onClick={() => {
                            onSelectAlliance(alliance);
                            onClose();
                          }}
                          className="flex items-center justify-between gap-2 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 dark:hover:border-blue-400 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Shield
                              className="w-4 h-4 shrink-0"
                              style={{ color: alliance.color }}
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {alliance.shortName} · {alliance.members.length} members
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {alliance.name}
                              </div>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Aviation Mega-Hubs */}
                {searchResults.airHubs.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Aviation Mega-Hubs ({searchResults.airHubs.length})
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                      {searchResults.airHubs.map((hub) => (
                        <button
                          key={hub.iata}
                          type="button"
                          onClick={() => {
                            onFocusAirHub(hub);
                            onClose();
                          }}
                          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Plane className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                <span className="font-mono text-sky-700 dark:text-sky-400 mr-1.5">
                                  {hub.iata}
                                </span>
                                {hub.name}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {hub.city} · {hub.annualPassengersM.toFixed(1)}M pax/yr · Rank #{hub.globalRank}
                              </div>
                            </div>
                          </div>
                          <span className="text-[11px] font-medium text-sky-700 dark:text-sky-400 whitespace-nowrap shrink-0">
                            Locate Hub
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Maritime Trade Chokepoints */}
                {searchResults.chokepoints.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Maritime Trade Chokepoints ({searchResults.chokepoints.length})
                    </div>
                    <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                      {searchResults.chokepoints.map((cp) => (
                        <button
                          key={cp.id}
                          type="button"
                          onClick={() => {
                            onFocusChokepoint(cp);
                            onClose();
                          }}
                          className="w-full flex items-center justify-between gap-3 px-3 py-2.5 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Anchor className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0" />
                            <div className="min-w-0">
                              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                                {cp.name}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {cp.region} · {cp.globalShare} · {cp.dailyTradeVolume}
                              </div>
                            </div>
                          </div>
                          <span className="text-[11px] font-medium text-teal-700 dark:text-teal-400 whitespace-nowrap shrink-0">
                            Show Corridor
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )
          ) : activePresetDef ? (
            /* Selected Quick-Filter Preset Results View */
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 p-3 rounded-lg bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800">
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {activePresetDef.label} ({presetCountries.length} nations)
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {activePresetDef.shortDescription}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onApplyDiscoveryPreset(activePresetDef.id);
                    onClose();
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5 shrink-0" />
                  <span>Highlight All on 3D Globe</span>
                </button>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                {presetCountries.map((c, idx) => (
                  <div
                    key={c.iso3}
                    className="flex items-center justify-between gap-3 px-3 py-2 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onFocusCountryOnGlobe(c);
                        onClose();
                      }}
                      className="flex-1 min-w-0 flex items-center gap-2.5 text-left cursor-pointer"
                    >
                      <span className="font-mono text-[11px] tabular-nums text-slate-400 w-5 shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="text-base leading-none shrink-0" aria-hidden="true">
                        {iso2ToFlag(c.iso2)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {c.name}
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 truncate">
                          {activePresetDef.formatHighlightMetric(c)} · {c.region}
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onFocusCountryOnGlobe(c);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 rounded-md hover:bg-blue-100 cursor-pointer whitespace-nowrap"
                      >
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>Globe</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onOpenCountryDossier(c);
                          onClose();
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md hover:border-slate-400 cursor-pointer whitespace-nowrap"
                      >
                        <span>Dossier</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Default Discovery Suggestions When Input Is Empty */
            <div className="space-y-5">
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Quick Jump to Major Nations
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {quickJumpCountries.map((c) => (
                    <button
                      key={c.iso3}
                      type="button"
                      onClick={() => {
                        onFocusCountryOnGlobe(c);
                        onClose();
                      }}
                      className="flex items-center gap-2 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500 dark:hover:border-blue-400 text-left transition-colors cursor-pointer"
                    >
                      <span className="text-base leading-none shrink-0" aria-hidden="true">
                        {iso2ToFlag(c.iso2)}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                          {c.name}
                        </div>
                        <div className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          #{c.ranks.overall} · {formatGdp(c.gdpBillions)}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Major Aviation Mega-Hubs
                  </div>
                  <div className="space-y-1.5">
                    {TOP_AVIATION_HUBS.slice(0, 4).map((hub) => (
                      <button
                        key={hub.iata}
                        type="button"
                        onClick={() => {
                          onFocusAirHub(hub);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-sky-500 text-left transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2 min-w-0 text-xs">
                          <Plane className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                          <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {hub.iata}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300 truncate">
                            {hub.city}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                          {hub.annualPassengersM.toFixed(0)}M pax
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Strategic Trade Chokepoints
                  </div>
                  <div className="space-y-1.5">
                    {TRADE_CHOKEPOINTS.slice(0, 4).map((cp) => (
                      <button
                        key={cp.id}
                        type="button"
                        onClick={() => {
                          onFocusChokepoint(cp);
                          onClose();
                        }}
                        className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500 text-left transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2 min-w-0 text-xs">
                          <Anchor className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                          <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                            {cp.name.replace(' (Dover Strait)', '').replace(' (Bosporus)', '')}
                          </span>
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-slate-400 shrink-0">
                          {cp.globalShare}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Quiet Keyboard Hint Footer */}
        <div className="px-4 py-2.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            Press <kbd className="font-mono px-1 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px]">Enter</kbd> to jump to top match · <kbd className="font-mono px-1 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px]">Esc</kbd> to close
          </span>
          <span className="font-mono tabular-nums hidden sm:inline">
            197 nations · {ALLIANCES.length} alliances · {TOP_AVIATION_HUBS.length} hubs
          </span>
        </div>
      </div>
    </div>
  );
};
